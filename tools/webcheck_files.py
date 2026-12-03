"""Batches 9+ (run as separate agents): copy webcheck/found-N.json (finder) into done-trivia-raw.json and
webcheck/checker-N.json (checker) into checked.json; print batches needing my review and the publishable ones."""
import json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
W = Path(r"D:/Tom'sStuff/OrGames/shalishoot-tests/webcheck")
rd = lambda p, d: json.loads(p.read_text(encoding='utf-8')) if p.exists() else d
c = rd(W / 'checked.json', {}); raw = rd(W / 'done-trivia-raw.json', {}); pub = rd(W / 'published.json', ['1']); my = rd(W / 'my-rejects.json', {})
for f in W.glob('found-*.json'):
    r = rd(f, None); n = f.stem.split('-')[1]
    raw[n] = {'additions': r['additions'], 'complete_lists': r.get('complete_lists', [])}
for f in W.glob('checker-*.json'):
    c[f.stem.split('-')[1]] = rd(f, None)['rejected']
(W / 'checked.json').write_text(json.dumps(c, ensure_ascii=False), encoding='utf-8')
(W / 'done-trivia-raw.json').write_text(json.dumps(raw, ensure_ascii=False), encoding='utf-8')
print('found, no checker yet:', ' '.join(n for n in sorted(raw, key=int) if n not in c))
print('NEEDS MY REVIEW:', ' '.join(n for n in sorted(c, key=int) if n not in pub and n not in my))
print('PUBLISHABLE:', ' '.join(n for n in sorted(c, key=int) if n not in pub and n in my))
