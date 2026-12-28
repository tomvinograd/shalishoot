'use strict';
// One engine for games played in a room (29 Dec 2026): opening, joining by code / link / invitation, the lobby, sending,
// reading, leaving, being removed by an admin, a rematch. A game brings only its own rules:
//   roomGame({ gm: 2-3 letters of its invitations, scr: the prefix of its screens, key: its presence name, name, ic, tp: topic prefix,
//     min, max, inv: text of an invitation, title, note(host): the lobby line, host(): more fields of the host message,
//     start(players) -> start message, init(start, players) -> g, take(g, m): one message changes g, show(v): draw, tick(v) })
// All phones work out the same game from the same messages in key (server time) order, like music.js. g always has
// players [{u, n}] and gone (Set); the leader = the first player who is still here (the host, or whoever is next).
const RGAMES = {};
const rgRace = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(false), ms))]);
const rgNow = () => Date.now() + (CLK.off || 0);
const rgLead = (g) => { const p = g.players.find((x) => !g.gone.has(x.u)); return p ? p.u : ''; };
const rgHere = (g) => g.players.filter((p) => !g.gone.has(p.u));
function roomGame(o) {
  const G = Object.assign(o, { v: null }), W = o.scr + 'Wait', id = (x) => o.scr + x;
  RGAMES[o.gm] = G;
  document.body.insertAdjacentHTML('beforeend', `<section id="${W}" class="screen rgwait" hidden>
  <div class="top"><button class="small" id="${W}Back">✖ ביטול</button></div>
  <h2 id="${W}T" style="text-align:center"></h2>
  <p id="${W}P" style="text-align:center"></p>
  <div class="code" id="${W}Code" hidden></div>
  <button id="${W}Share" hidden>📤 שליחת קישור</button>
  <button class="big" id="${W}Inv" hidden>📨 הזמנת חברים שמחוברים עכשיו</button>
  <div class="list" id="${W}L" hidden></div>
  <button class="big" id="${W}Go" hidden></button>
</section>`);
  const w = (x) => $(W + x), name = () => (S.name || '').trim() || 'שחקן ' + (S.fb.u || 'xyz').slice(-3).toUpperCase();
  const isHost = (v) => !!(v && v.st.host && v.st.host.u === v.me);
  function drop() { const v = G.v; if (!v) return; v.dead = true; clearTimeout(v.poll); clearInterval(v.iv); G.v = null; }
  function take(v, k, m) {
    if (v !== G.v || v.msgs.has(k) || !m || typeof m.m !== 'string') return false;
    let x; try { x = JSON.parse(m.m); } catch (e) { return false; }
    if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
    x.u = m.u; x.t = +m.t || 0; v.msgs.set(k, x);
    if (x.ty === 'kick') kickOk(v.topic, x).then((ok) => { if (ok && G.v === v && !v.kicked.has(x.who)) { v.kicked.add(x.who); v.sig = ''; calc(v); shown(v); } });
    return true;
  }
  function calc(v) {
    const st = { host: null, joins: [], start: null, next: '' }; let g = null;
    for (const k of [...v.msgs.keys()].sort()) {
      const m = v.msgs.get(k);
      if (m.ty === 'host') { if (!st.host) st.host = m; }
      else if (!st.host) continue;
      else if (m.ty === 'join') { if (!st.start && m.u !== st.host.u && !st.joins.some((x) => x.u === m.u) && st.joins.length < o.max - 1 && !v.kicked.has(m.u)) st.joins.push(m); }
      else if (m.ty === 'start') {
        if (st.start || m.u !== st.host.u || !Array.isArray(m.players)) continue;
        const pl = m.players.slice(0, o.max).map((p) => ({ u: String(p && p.u || ''), n: nm16(p && p.n) })).filter((p) => p.u);
        g = o.init(m, pl); if (!g) continue;
        st.start = m; g.players = pl; g.gone = g.gone || new Set();
      } else if (m.ty === 'next') { if (/^[A-Z0-9]{5}$/.test(String(m.code)) && (m.u === st.host.u || (g && m.u === rgLead(g)))) st.next = m.code; }
      else if (m.ty === 'bye' || (m.ty === 'kick' && v.kicked.has(m.who))) {
        const u = m.ty === 'bye' ? m.u : m.who;
        if (g) { if (g.players.some((p) => p.u === u) && !g.gone.has(u)) { g.gone.add(u); o.take(g, { ty: 'gone', u, t: m.t }); } }
        else if (u === st.host.u) st.closed = true; else st.joins = st.joins.filter((x) => x.u !== u);
      } else if (g && g.players.some((p) => p.u === m.u)) o.take(g, m);
    }
    v.st = st; v.g = g; v.over = !!(g && g.over);
  }
  function shown(v) {
    if (v !== G.v || v.dead) return;
    if (v.kicked.has(v.me)) return msg('🥾 מנהל/ת הוציא/ה אותך מהמשחק');
    if (!v.g) { if (v.st.closed && !isHost(v)) return msg('החדר ' + v.code + ' נסגר'); return lobby(v); }
    if (!v.g.players.some((p) => p.u === v.me)) return msg('המשחק בחדר ' + v.code + ' כבר התחיל בלעדיך');
    o.show(v);
  }
  async function send(m) {
    const v = G.v; if (!v || v.dead) return false;
    for (let k = 0; k < 4 && !v.dead; k++) {   // a request can hang when a screen locks: give up after a while and try again
      const t0 = Date.now(), key = await rgRace(post(v.topic, m), 6000);
      if (key) { if (typeof key === 'string') { clockFrom(key, t0, Date.now()); if (take(v, key, { u: v.me, t: keyTime(key), m: JSON.stringify(m) })) { calc(v); shown(v); } } return true; }
      await new Promise((r) => setTimeout(r, 600));
    }
    if (!v.dead) toast('אין חיבור לאינטרנט - נסו שוב');
    return false;
  }
  function open(code) {
    drop();
    const v = G.v = { code, topic: o.tp + code, me: S.fb.u || 'me', grp: true, msgs: new Map(), pk: '', st: { host: null, joins: [], start: null }, g: null, view: '', sig: '', kicked: new Set(), dead: false, over: false };
    const poll = async () => {
      if (v.dead) return;
      try {
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
        const r = await fbCall('/t/' + v.topic + '.json?orderBy=%22%24key%22' + (v.pk ? '&startAt=%22' + encodeURIComponent(v.pk) + '%22' : ''), { cache: 'no-store', signal: ac.signal });
        clearTimeout(tm);
        if (r.ok) { const j = (await r.json()) || {}; let ch = false; for (const k of Object.keys(j).sort()) { if (take(v, k, j[k])) ch = true; if (k > v.pk) v.pk = k; } if (ch && G.v === v) { calc(v); shown(v); } }
      } catch (e) { /* next round */ }
      v.poll = setTimeout(poll, window.SHAL_FETCH ? 250 : 900);
    };
    poll();
    v.iv = setInterval(() => { if (!v.dead && v.g && o.tick) o.tick(v); }, 300);
    return v;
  }
  function wait(title, text, code) {
    w('T').textContent = title; w('P').textContent = text; w('Code').hidden = !code; w('Code').textContent = code || '';
    w('Share').hidden = !code; w('Inv').hidden = true; w('L').hidden = true; w('Go').hidden = true; show(W);
  }
  function msg(t) { drop(); go(o.scr); $(id('Msg')).textContent = t; }
  function lobby(v) {
    const st = v.st; if (!st.host) return;
    const L = [st.host].concat(st.joins), host = isHost(v);
    if (!host && L.length >= o.max && !L.some((m) => m.u === v.me)) return msg('החדר ' + v.code + ' מלא (' + o.max + ' שחקנים)');
    const sig = L.map((m) => m.u).join() + host; if (v.view === 'lobby' && v.sig === sig) return;
    v.view = 'lobby'; v.sig = sig;
    wait(o.ic + ' חדר ' + o.name, host ? 'שלחו לחברים את הקוד או את הקישור. כשכולם בפנים - מתחילים.' : 'אתם בחדר! ממתינים ש' + nm16(st.host.n) + ' יתחיל/תתחיל.', v.code);
    w('Inv').hidden = !host || L.length >= o.max; w('L').hidden = false;
    const me = (m) => (m.u === v.me ? ' (אתם)' : '');
    w('L').innerHTML = `<div class="it"><span class="t"><b>בחדר: ${L.length}/${o.max}</b><small>${esc(o.note ? o.note(st.host) : '')}</small></span></div><div class="mslob">${L.map((m) => `<span class="msfoe${m.u === v.me ? ' me' : ''}">${esc(nm16(m.n))}${me(m)}</span>`).join('')}</div>`;
    const need = o.min - L.length; w('Go').hidden = !host; w('Go').disabled = need > 0;
    w('Go').textContent = need > 1 ? 'חסרים עוד ' + need + ' שחקנים...' : need === 1 ? 'ממתינים לשחקן נוסף...' : '▶ התחלת המשחק (' + L.length + ' שחקנים)';
  }
  w('Go').onclick = () => { const v = G.v; if (!v || v.starting || !isHost(v)) return; const L = [v.st.host].concat(v.st.joins); if (L.length < o.min) return;
    v.starting = true; w('Go').disabled = true; send(Object.assign({ ty: 'start', players: L.map((m) => ({ u: m.u, n: nm16(m.n) })) }, o.start(L, v))).then((ok) => { v.starting = false; if (!ok) w('Go').disabled = false; }); };
  w('Inv').onclick = () => { if (!S.name) return toast('קודם בוחרים שם'); chatOpen('on'); };
  w('Share').onclick = async () => {
    const code = w('Code').textContent, link = location.origin + location.pathname + '#' + o.gm + '=' + code, text = o.ic + ' בואו לשחק ' + o.name + '! קוד החדר: ' + code + '\n' + link;
    try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('הקישור הועתק'); } catch (e) { prompt('העתיקו:', text); }
  };
  async function host(code) {
    try { await fbTok(); } catch (e) { msg('אין חיבור לאינטרנט'); return null; }
    const v = open(code || rid(5)); wait(o.ic + ' חדר ' + o.name, 'פותחים חדר...', v.code);
    await send(Object.assign({ ty: 'host', n: name() }, o.host ? o.host() : {}));
    return G.v === v ? v : null;
  }
  function tryJoin(code) {
    return new Promise(async (res) => {
      try { await fbTok(); } catch (e) { return res(false); }
      const v = open(code), t0 = Date.now(); let sent = false, done = false;
      const end = (ok) => { if (done) return; done = true; clearInterval(chk); res(ok); };
      const chk = setInterval(() => {
        if (G.v !== v || v.dead) return end(!!G.v || !$(id('Msg')).textContent);   // shown() already said why
        const st = v.st; if (st.host && st.host.u === v.me) return end(true);
        if (v.g) return end(v.g.players.some((p) => p.u === v.me));
        if (st.host && !sent) { sent = true; send({ ty: 'join', n: name() }); }
        if (sent && st.joins.some((m) => m.u === v.me)) return end(true);
        if (Date.now() - t0 > 8000) { drop(); end(false); }
      }, 150);
    });
  }
  async function join(code) {
    code = String(code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(code)) { go(o.scr); $(id('Msg')).textContent = 'הקוד הוא 5 תווים'; return; }
    wait(o.ic + ' מצטרפים...', 'מתחברים לחדר ' + code, '');
    if (!(await tryJoin(code)) && !(G.v && G.v.code !== code)) { if (!$(id('Msg')).textContent || !$(W).hidden) msg('החדר ' + code + ' לא נמצא, כבר מלא, או שהמשחק כבר התחיל'); }
  }
  function leave() { const v = G.v; if (v) post(v.topic, { ty: 'bye' }); drop(); }
  w('Back').onclick = () => { leave(); go(o.scr); };
  async function again() {   // the leader opens the next room, the others follow
    const v = G.v; if (!v) return;
    if (v.st.next) return join(v.st.next);
    if (isHost(v) || (v.g && rgLead(v.g) === v.me)) { const code = rid(5); await send({ ty: 'next', code }); host(code); }
  }
  async function invite(u, n) {   // from the online list: open a room and invite them
    if (!S.name) return toast('קודם בוחרים שם');
    if (typeof chatClose === 'function') chatClose();
    const v = await host(); if (!v) return;
    const ok = await post('shin-' + u, { ty: 'inv', gm: o.gm, g: 1, n: S.name, code: v.code });
    toast(ok ? '📨 ההזמנה נשלחה ל' + nm16(n) : 'ההזמנה לא נשלחה - בדקו את האינטרנט');
  }
  const needName = (inp) => { if (S.name) return false; toast('קודם כותבים שם'); if (inp) inp.focus(); return true; };
  return Object.assign(G, { host1: host, join, leave, again, invite, send, isHost, needName, drop,
    busy: () => !!(G.v && !G.v.dead && G.v.g && !G.v.over),
    alive: () => !!(G.v && !G.v.dead && scrOn([W, id('Play'), id('End')])),
    inviteRoom: () => { const v = G.v; return v && !v.dead && v.st.host && !v.st.start ? { code: v.code, gm: o.gm, g: 1 } : null; },
    kickList: () => { const v = G.v; if (!v || v.over || !v.st.host) return null; const l = v.g ? rgHere(v.g) : [v.st.host].concat(v.st.joins).map((m) => ({ u: m.u, n: nm16(m.n) }));
      return { topic: v.topic, send, list: l.filter((x) => x.u !== v.me && !v.kicked.has(x.u)) }; } });
}
const rgBusy = () => Object.values(RGAMES).some((G) => G.busy());
const rgOf = (scr) => Object.values(RGAMES).find((G) => String(scr).startsWith(G.scr));
