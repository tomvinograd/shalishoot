"""Record finished checker results (workflow journal) into shalishoot-tests/webcheck/checked.json; print the batch numbers not yet published."""
import json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
J = Path(sys.argv[1])
W = Path(r"D:/Tom'sStuff/OrGames/shalishoot-tests/webcheck")
ck = W / 'checked.json'; done = W / 'published.json'
c = json.loads(ck.read_text(encoding='utf-8')) if ck.exists() else {}
pub = json.loads(done.read_text(encoding='utf-8')) if done.exists() else ['1']
raw = json.load(open(W / 'done-trivia-raw.json', encoding='utf-8'))
for l in open(J, encoding='utf-8'):
    r = json.loads(l)
    if r.get('type') == 'result' and isinstance(r.get('result'), dict) and 'additions' in r['result'] and 'batch' in r['result']:
        raw[str(int(r['result']['batch']))] = {'additions': r['result']['additions'], 'complete_lists': r['result'].get('complete_lists', [])}
        continue
    if r.get('type') != 'result' or not isinstance(r.get('result'), dict) or 'rejected' not in r['result']: continue
    res = r['result']
    if 'batch' in res:   # batches 9+: results carry their batch number
        c[str(int(res['batch']))] = res['rejected']; continue
    ids = {x['id'] for x in res['rejected']}
    # match to a batch: by the label key order is unreliable, so use the rejected ids (fallback: checked count)
    best = [n for n in raw if ids and ids <= {a['id'] for a in raw[n]['additions']}]
    if not best: best = [n for n in raw if len(raw[n]['additions']) == res['checked']]
    if len(best) == 1: c[best[0]] = res['rejected']
    else: print('UNMATCHED result', res['checked'], sorted(ids)[:5], best)
ck.write_text(json.dumps(c, ensure_ascii=False), encoding='utf-8')
(W / 'done-trivia-raw.json').write_text(json.dumps(raw, ensure_ascii=False), encoding='utf-8')
mine = W / 'my-rejects.json'
my = json.loads(mine.read_text(encoding='utf-8')) if mine.exists() else {}
need = [n for n in sorted(c, key=int) if n not in pub and n not in my]
if need: print('NEEDS MY REVIEW:', ' '.join(need))
print(' '.join(n for n in sorted(c, key=int) if n not in pub and n in my))
