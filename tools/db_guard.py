"""DB guard: keeps Firebase's free plan from reaching its shutdown point. Runs every hour on GitHub Actions
(.github/workflows/db-guard.yml).

1. ESTIMATES the usage (Google lets a program read the real numbers only with billing on - Tom keeps the free plan):
   every phone on the site posts a who-is-online beat at most every 80 s, so beats x 80 s = hours of play this month;
   x MB_PER_HOUR (3 MB, cautious - measured ~1 MB) = downloads, against 8 GB (2 GB left for Glimmer Isle, not measured).
   + the קרב יריות co-op rooms (v92): each phone downloads the other's 5 news a second, ~180 bytes each with the live
   stream's framing (136 measured + framing); every finished room's messages are counted once, just before clean() deletes it.
   The month's tally is kept in /t/shguard { mo, tot: beats, upto: last minute counted, sc: co-op messages }. Connections = players online
   now. The real numbers: Firebase console -> Realtime Database -> Usage (free, by hand).
2. Decides a level: ok / save (>= 70% of the monthly downloads, >= 80% storage or >= 85 connections) /
   off (>= 88% of the monthly downloads or >= 95% storage). Free plan: 10 GB a month, 1 GB stored, 100 connections.
3. Posts a SIGNED status to /t/shstatus { lv, mo, at, tx: "lv|month|at|download %|storage %|connections", sig } when the level changes, and at least every 6
   hours. The site trusts only messages signed with SHAL_SIGN_KEY (ECDSA P-256; the public key is in index.html).
4. Cleans data nobody needs (the service account bypasses the database rules): who-is-online beats older than 2 hours,
   finished duel / room / Block Duel rooms quiet for a day, and lobby lists quiet for an hour. Never anything else.
5. Sends Tom an ntfy note when the level changes, and a daily report at 08:xx UTC.

Secrets: GCP_SA_KEY (service-account JSON: Monitoring Viewer + Firebase Realtime Database Admin), SHAL_SIGN_KEY
(PKCS8 PEM), NTFY_TOPIC. Without GCP_SA_KEY it only says so and stops (exit 0).
    python tools/db_guard.py            # needs the three secrets in the environment
"""
import base64, json, os, re, sys, time
from datetime import datetime, timezone

import requests
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, padding
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

PROJECT = 'glimmerisle-93c86'
DB = 'https://glimmerisle-93c86-default-rtdb.europe-west1.firebasedatabase.app'
FREE_DL, FREE_ST, FREE_CN = 8 * 1024 ** 3, 1024 ** 3, 100   # 8 of the 10 GB: the rest for Glimmer Isle
MB_PER_HOUR = 3.8   # v65: the online list is read every 20 s (was 40) - presence downloads x2; v74: invites inbox every 4 s (was 15)
SC_MSG_BYTES = 180   # one co-op message downloaded by the other phone (v92 test: 136 bytes + the stream's framing)
ROOM_PREFIXES = ('shv-', 'shvh-', 'shvq-', 'shvhq-', 'bdv-', 'shmv-', 'shav-', 'shwv-', 'shzv-', 'shsc-', 'shrc-', 'shms-', 'shcr-', 'shif-', 'shmr-', 'srund-')   # shrc- = group-room chats (v127); shmv- = מטווח duel rooms, shav- = עד מתי's
LOBBIES = ('shvlobby', 'shvlobbyq', 'shvhlobby', 'shvhlobbyq', 'bdlobby', 'shmlobby', 'shalobby', 'shwvlobby', 'shzvlobby')   # bdlobby = Block Duel's search list, shmlobby = מטווח's, shalobby = עד מתי's


TRIES, WAITS = 4, (2, 5, 12)   # tries for one request, seconds between them


def scrub(text):
    """The run log is public: no access key may ever be printed."""
    text = re.sub(r'(?i)((?:access_token|auth|assertion)=)[^&\s"\')]+', r'\1<hidden>', str(text))
    text = re.sub(r'(?i)(bearer\s+)[^\s"\',}]+', r'\1<hidden>', text)
    return re.sub(r'ya29\.[\w.-]+', '<hidden>', text)


def send(method, url, done=None, **kw):
    """One request to Google / Firebase, tried up to 4 times: a cut connection, a timeout or a busy server (408, 429, 5xx)
    must not fail the hourly run. Other answers (no permission...) come back at once. done(): asked before a repeat - did
    the server get the request after all? (so a repeated POST never adds the same line twice)"""
    what = method + ' ' + url.split('?')[0]
    for n in range(TRIES):
        try:
            r, why = requests.request(method, url, **kw), None
            if r.status_code not in (408, 429) and r.status_code < 500:
                return r
            why = f'answer {r.status_code}'
        except requests.RequestException as e:
            r, why = None, f'{type(e).__name__}: {e}'
        why = scrub(why)[:300]
        if n == TRIES - 1:
            if r is not None:
                return r   # the caller reports the server's answer
            raise RuntimeError(f'{what} failed {TRIES} times, last: {why}') from None   # from None: the raw error never reaches the log
        print(f'{what}: try {n + 1} failed ({why}), again in {WAITS[n]} s')
        time.sleep(WAITS[n])
        if done and done():
            return None


def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b'=').decode()


def google_token(sa):
    now = int(time.time())
    claims = {'iss': sa['client_email'], 'aud': 'https://oauth2.googleapis.com/token', 'iat': now, 'exp': now + 3000,
              'scope': 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email'}
    head = b64u(json.dumps({'alg': 'RS256', 'typ': 'JWT'}).encode()) + '.' + b64u(json.dumps(claims).encode())
    key = serialization.load_pem_private_key(sa['private_key'].encode(), password=None)
    jwt = head + '.' + b64u(key.sign(head.encode(), padding.PKCS1v15(), hashes.SHA256()))
    r = send('POST', 'https://oauth2.googleapis.com/token', data={'grant_type': 'urn:ietf:params:oauth:grant-type:jwt-bearer', 'assertion': jwt}, timeout=30)
    r.raise_for_status()
    return r.json()['access_token']


def series(tok, metric, start, aligner, reducer, period):
    r = send('GET', f'https://monitoring.googleapis.com/v3/projects/{PROJECT}/timeSeries', headers={'Authorization': 'Bearer ' + tok}, timeout=60, params={
        'filter': f'metric.type="firebasedatabase.googleapis.com/{metric}"',
        'interval.startTime': start.strftime('%Y-%m-%dT%H:%M:%SZ'), 'interval.endTime': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'aggregation.alignmentPeriod': f'{period}s', 'aggregation.perSeriesAligner': aligner, 'aggregation.crossSeriesReducer': reducer})
    if not r.ok:   # Google says why (API not enabled, missing role...) - print it
        t = r.text
        why = ('the Cloud Monitoring API is not enabled for the project' if 'has not been used' in t or 'SERVICE_DISABLED' in t or 'is disabled' in t
               else 'the service account lacks the Monitoring Viewer role' if 'PERMISSION_DENIED' in t or 'permission' in t.lower() else 'unknown')
        try:
            e = r.json().get('error', {})
            msg = f"{e.get('status')} | {e.get('message')} | " + ' '.join(str(d.get('reason', '')) for d in e.get('details', []) if isinstance(d, dict))
        except Exception:
            msg = t
        msg = re.sub(r'\d{6,}', '<num>', msg.replace(PROJECT, '<project>'))   # GitHub hides text that looks like the key
        raise RuntimeError(f'Monitoring {r.status_code}: {why} || {msg[:400]}')
    pts = [p for s in r.json().get('timeSeries', []) for p in s.get('points', [])]
    return [float(p['value'].get('int64Value', p['value'].get('doubleValue', 0))) for p in pts]


def usage(tok):
    now = datetime.now(timezone.utc)
    month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    dl = sum(series(tok, 'network/sent_bytes_count', month, 'ALIGN_SUM', 'REDUCE_SUM', 3600))
    st = max(series(tok, 'storage/total_bytes', now.replace(hour=0, minute=0, second=0, microsecond=0).replace(day=max(1, now.day - 1)), 'ALIGN_MAX', 'REDUCE_SUM', 3600) or [0])
    cn = max(series(tok, 'network/active_connections', datetime.fromtimestamp(time.time() - 3600, timezone.utc), 'ALIGN_MAX', 'REDUCE_SUM', 300) or [0])
    return dl, st, cn


def estimate(tok, keys):
    """Count this month's who-is-online beats (shallow reads: keys only) and the players online now."""
    mo = datetime.now(timezone.utc).strftime('%Y-%m')
    j = db(tok, 'GET', '/t/shguard.json', params={'orderBy': '"$key"', 'limitToLast': '1'}) or {}
    last = {}
    for v in j.values():
        try:
            last = json.loads(v['m'])
        except Exception:
            pass
    tot = int(last.get('tot', 0)) if last.get('mo') == mo else 0
    sc = int(last.get('sc', 0)) if last.get('mo') == mo else 0
    for k in keys:   # finished co-op rooms: counted now, deleted by clean() later in this run (same quiet-for-a-day rule)
        if k.startswith('shsc-') and room_quiet(tok, k, 24 * 3600 * 1000):
            sc += len(db(tok, 'GET', f'/t/{k}.json', params={'shallow': 'true'}) or {})
    upto = int(last.get('upto', 0))
    now_min = int(time.time() // 60)
    month_min = int(datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0).timestamp() // 60)
    mins = sorted(int(k[5:]) for k in keys if k.startswith('shon-') and k[5:].isdigit())
    for m in mins:
        if upto < m <= now_min - 3 and m >= month_min:
            tot += len(db(tok, 'GET', f'/t/shon-{m}.json', params={'shallow': 'true'}) or {})
    new_upto = max([upto] + [m for m in mins if m <= now_min - 3])
    db(tok, 'POST', '/t/shguard.json', data=json.dumps({'u': 'guard', 't': {'.sv': 'timestamp'}, 'm': json.dumps({'mo': mo, 'tot': tot, 'upto': new_upto, 'sc': sc})}))
    online = set()
    for m in range(now_min - 2, now_min + 1):
        for v in (db(tok, 'GET', f'/t/shon-{m}.json') or {}).values():
            online.add(v.get('u'))
    hours = tot * 80 / 3600
    return hours * MB_PER_HOUR * 1024 ** 2 + sc * SC_MSG_BYTES, 0.0, len(online), hours


def activity(tok, keys):
    """v120 (Tom: a page to watch the players' activity): before clean() deletes the who-is-online beats (kept 6 h), sum up
    every finished hour into /t/shact {h: hour number (UTC ms / 3600000), n: players, us: their ids (first 8 letters),
    g: {game: beats}} - one beat = up to 80 s on that game. The admins' activity page reads these."""
    now_min = int(time.time() // 60)
    last = db(tok, 'GET', '/t/shact.json', params={'orderBy': '"$key"', 'limitToLast': '1'}) or {}
    done_h = -1
    for v in last.values():
        try:
            done_h = int(json.loads(v['m']).get('h', -1))
        except Exception:
            pass
    mins = sorted(int(k[5:]) for k in keys if k.startswith('shon-') and k[5:].isdigit())
    hours = sorted({m // 60 for m in mins if m // 60 > done_h and (m // 60) * 60 + 59 <= now_min - 3})
    for h in hours:
        users, games = set(), {}
        for m in (m for m in mins if m // 60 == h):
            for v in (db(tok, 'GET', f'/t/shon-{m}.json') or {}).values():
                try:
                    g = json.loads(v.get('m') or '{}').get('g')
                except Exception:
                    continue
                if not v.get('u') or not isinstance(g, str) or g == 'off':
                    continue
                users.add(v['u'][:8])
                games[g[:12]] = games.get(g[:12], 0) + 1
        m = {'h': h, 'n': len(users), 'us': sorted(users), 'g': games}
        db(tok, 'POST', '/t/shact.json', data=json.dumps({'u': 'guard', 't': {'.sv': 'timestamp'}, 'm': json.dumps(m)}))
        print(f'activity hour {h}: {len(users)} players, {sum(games.values())} beats')


def room_quiet(tok, k, ms):
    last = db(tok, 'GET', f'/t/{k}.json', params={'orderBy': '"$key"', 'limitToLast': '1'}) or {}
    t = max([int(v.get('t') or 0) for v in last.values()] or [0])
    return time.time() * 1000 - t > ms


def level(dl, st, cn):
    if dl >= 0.88 * FREE_DL or st >= 0.95 * FREE_ST:
        return 'off'
    if dl >= 0.70 * FREE_DL or st >= 0.80 * FREE_ST or cn >= 85:
        return 'save'
    return 'ok'


def db(tok, method, path, **kw):
    kw = {'timeout': 45, 'headers': {'Authorization': 'Bearer ' + tok}, **kw}   # the key goes in a header, never in the address: errors print addresses

    def arrived():   # a POST whose answer was lost: is it already the last line there?
        last = db(tok, 'GET', path, params={'orderBy': '"$key"', 'limitToLast': '1'}) or {}
        return any(isinstance(v, dict) and v.get('m') == json.loads(kw['data'])['m'] for v in last.values())

    r = send(method, DB + path, done=arrived if method == 'POST' else None, **kw)
    if r is None:
        return None
    if not r.ok:
        raise RuntimeError(f'Database {method} {path.split("?")[0]} {r.status_code}: {scrub(r.text)[:300]}')
    return r.json() if r.content else None


def last_status(tok):
    j = db(tok, 'GET', '/t/shstatus.json', params={'orderBy': '"$key"', 'limitToLast': '5'}) or {}
    for k in sorted(j, reverse=True):
        try:
            m = json.loads(j[k]['m'])
            if j[k].get('u') == 'guard':
                return m
        except Exception:
            pass
    return None


def sign(text):
    key = serialization.load_pem_private_key(os.environ['SHAL_SIGN_KEY'].encode(), password=None)
    r, s = decode_dss_signature(key.sign(text.encode(), ec.ECDSA(hashes.SHA256())))
    return base64.b64encode(r.to_bytes(32, 'big') + s.to_bytes(32, 'big')).decode()   # WebCrypto wants raw r||s


def post_status(tok, lv, dl, st, cn):
    mo = datetime.now(timezone.utc).strftime('%Y-%m')
    at = int(time.time() * 1000)
    tx = f'{lv}|{mo}|{at}|{dl / FREE_DL * 100:.1f}|{st / FREE_ST * 100:.1f}|{int(cn)}'   # exactly what is signed; the site reads the values from it
    m = {'lv': lv, 'mo': mo, 'at': at, 'tx': tx, 'sig': sign(tx)}
    db(tok, 'POST', '/t/shstatus.json', data=json.dumps({'u': 'guard', 't': {'.sv': 'timestamp'}, 'm': json.dumps(m)}))
    return m


def clean(tok):
    """Delete what nobody needs: old who-is-online minutes, quiet rooms and lobbies. Only these prefixes."""
    keys = list((db(tok, 'GET', '/t.json', params={'shallow': 'true'}) or {}).keys())
    now_min, gone = int(time.time() // 60), []
    for k in keys:
        if k.startswith('shon-') and k[5:].isdigit() and int(k[5:]) < now_min - 360:   # counted first (estimate), kept 6 h
            gone.append(k)
    for k in [k for k in keys if k.startswith(ROOM_PREFIXES) or k in LOBBIES]:
        if room_quiet(tok, k, 3600 * 1000 if k in LOBBIES else 24 * 3600 * 1000):
            gone.append(k)
    for i in range(0, len(gone), 200):
        db(tok, 'PATCH', '/t.json', data=json.dumps({k: None for k in gone[i:i + 200]}))
    return len(gone)


def ntfy(text, title='Shalishoot DB guard'):
    topic = os.environ.get('NTFY_TOPIC')
    if topic:
        try:
            requests.post('https://ntfy.sh/' + topic, data=text.encode(), headers={'Title': title}, timeout=20)
        except Exception as e:
            print('ntfy failed', type(e).__name__)   # its error text holds the secret topic


def main():
    sa = os.environ.get('GCP_SA_KEY')
    if not sa:
        print('GCP_SA_KEY is not set yet - nothing to do (see tools/db_guard.py).')
        return
    tok = google_token(json.loads(sa))
    keys = list((db(tok, 'GET', '/t.json', params={'shallow': 'true'}) or {}).keys())
    dl, st, cn, hours = estimate(tok, keys)
    try:
        activity(tok, keys)
    except Exception as e:   # noqa: BLE001 - the history is nice to have; the guard's real work must go on
        print('activity summary failed:', scrub(e))
    lv = level(dl, st, cn)
    print(f'this month ~{hours:.1f} hours of play -> estimated downloads {dl / 1024 ** 3:.3f} GB ({dl / FREE_DL:.1%} of 8 GB), players online now {int(cn)} -> {lv}')
    prev = last_status(tok)
    stale = not prev or time.time() * 1000 - int(prev.get('at', 0)) > 6 * 3600 * 1000 or prev.get('mo') != datetime.now(timezone.utc).strftime('%Y-%m')
    if not prev or prev.get('lv') != lv or stale:
        m = post_status(tok, lv, dl, st, cn)
        print('status posted', m['lv'])
        if prev and prev.get('lv') != lv:
            ntfy({'ok': '✅ back to normal', 'save': '⚠️ SAVING mode (70%+): fewer background checks, max 40 players',
                  'off': '⛔ ONLINE PARTS CLOSED until the 1st (88%+): solo games still work'}[lv] +
                 f'\nEstimated downloads {dl / FREE_DL:.0%} of 8 GB · {int(cn)} online')
    removed = clean(tok)
    print('cleaned topics:', removed)
    if datetime.now(timezone.utc).hour == 8:
        ntfy(f'Daily: ~{hours:.0f} h of play this month -> est. {dl / 1024 ** 3:.2f} GB of 8 ({dl / FREE_DL:.0%}) · online now {int(cn)} · '
             f'level {lv} · cleaned {removed} old topics\nExact numbers: Firebase console -> Realtime Database -> Usage')


if __name__ == '__main__':
    try:
        main()
    except Exception as e:
        print('guard error:', scrub(e))
        ntfy('Guard error: ' + scrub(e)[:300])
        sys.exit(1)
