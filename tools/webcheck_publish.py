"""Add one web-check trivia batch (from shalishoot-tests/webcheck/done-trivia-raw.json) to the q-*.js files.
    python tools/webcheck_publish.py N
"""
import json, re, subprocess, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
n = sys.argv[1]
raw = json.load(open(r"D:/Tom'sStuff/OrGames/shalishoot-tests/webcheck/done-trivia-raw.json", encoding='utf-8'))[n]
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
