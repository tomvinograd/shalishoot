"""Add one web-check trivia batch (from shalishoot-tests/webcheck/done-trivia-raw.json) to the q-*.js files.
    python tools/webcheck_publish.py N
Answers the checker rejected (shalishoot-tests/webcheck/checked.json: {N: [{id, name, reason}]}) are skipped;
a batch without a checker result is refused (Tom: upload only after all batch steps).
"""
import json, re, subprocess, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
n = sys.argv[1]
raw = json.load(open(r"D:/Tom'sStuff/OrGames/shalishoot-tests/webcheck/done-trivia-raw.json", encoding='utf-8'))[n]
chk = Path(r"D:/Tom'sStuff/OrGames/shalishoot-tests/webcheck/checked.json")
checked = json.load(open(chk, encoding='utf-8')) if chk.exists() else {}
if n not in checked:
    sys.exit(f'batch {n}: no checker result yet - not publishing')
bad = {(r['id'], r['name']) for r in checked[n]}
mine = Path(r"D:/Tom'sStuff/OrGames/shalishoot-tests/webcheck/my-rejects.json")
my = json.load(open(mine, encoding='utf-8')) if mine.exists() else {}
if n not in my:
    sys.exit(f'batch {n}: not reviewed by Claude yet (Tom: checker AND my review) - not publishing')
bad |= {tuple(x) for x in my[n]}
raw['additions'] = [a for a in raw['additions'] if (a['id'], a['name']) not in bad]
print(f'batch {n}: {len(bad)} rejected (checker + my review), {len(raw["additions"])} to add')
clean = lambda s: re.sub(r'[;|`:]', ' ', str(s)).strip()
out = {}
for a in raw['additions']:
    names = list(dict.fromkeys(x for x in [clean(a['name'])] + [clean(s) for s in a.get('spellings', [])] if x))
    if not names: continue
    w = max(0.1, min(float(a.get('weight', 0.3) or 0.3), 10))
    out.setdefault(a['id'], []).append('|'.join(names) + ':' + ('%g' % w))
p = Path(f'tools/answers-web-trivia-{n}.json')
p.write_text(json.dumps({k: ';'.join(v) for k, v in out.items()}, ensure_ascii=False, indent=0), encoding='utf-8')
subprocess.run([sys.executable, 'tools/add_answers.py', str(p)], check=True)
