"""Before every publish: raise the version so players see the "new version" banner.

    python tools/bump_version.py "מה חדש, במשפט קצר בעברית"

Raises APP_V in index.html, v in version.json (with the note) and the service-worker cache name. Then commit + push.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
note = sys.argv[1] if len(sys.argv) > 1 else ""
ver = json.loads((ROOT / "version.json").read_text(encoding="utf-8"))["v"] + 1
html = (ROOT / "index.html").read_text(encoding="utf-8")
html, n = re.subn(r"const APP_V = \d+;", f"const APP_V = {ver};", html)
assert n == 1, "APP_V not found"
(ROOT / "index.html").write_text(html, encoding="utf-8")
sw = (ROOT / "sw.js").read_text(encoding="utf-8")
sw, n = re.subn(r"const CACHE = 'shalishoot-v\d+';", f"const CACHE = 'shalishoot-v{ver}';", sw)
assert n == 1, "CACHE not found"
(ROOT / "sw.js").write_text(sw, encoding="utf-8")
(ROOT / "version.json").write_text(json.dumps({"v": ver, "note": note}, ensure_ascii=False) + "\n", encoding="utf-8")
print("version", ver, note)
