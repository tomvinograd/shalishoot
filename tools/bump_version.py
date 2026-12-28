"""Before every publish: raise the version so players see the "new version" banner.

    python tools/bump_version.py "מה חדש, במשפט קצר בעברית"

Raises APP_V in index.html, v in version.json (with the note) and the service-worker cache name, and adds the note as
a new line at the top of news.js (the players' "מה חדש" page; add details to its "i" list by hand if useful).
--quiet: a technical publish - no line in news.js. --game=screen:cardId = a new game (popup); --info="a|b" = detail lines. Then commit + push.
v1.91: also writes HASH in sw.js - a fingerprint of every saved file (sha1 of the bytes the site serves: text files
with \n line ends, as git stores them), so a phone downloads only the files that changed.
"""
import hashlib, json, re, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
quiet = "--quiet" in sys.argv
opt = {k: next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith(f"--{k}=")), "") for k in ("game", "info")}
args = [a for a in sys.argv[1:] if not a.startswith("--")]
note = args[0] if args else ""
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
if note and not quiet:
    news = (ROOT / "news.js").read_text(encoding="utf-8")
    head = "window.NEWS = [\n"
    assert head in news, "news.js: window.NEWS line not found"
    line = "  " + json.dumps({"v": ver, "d": datetime.now().strftime("%Y-%m-%d"), "t": note, **(dict(zip("gc", opt["game"].split(":"))) if opt["game"] else {}), "i": [x for x in opt["info"].split("|") if x]}, ensure_ascii=False) + ",\n"
    (ROOT / "news.js").write_text(news.replace(head, head + line, 1), encoding="utf-8")
def fingerprint(f):
    d = (ROOT / f).read_bytes()
    if b"\0" not in d:
        d = d.replace(b"\r\n", b"\n")   # git stores text with \n (core.autocrlf); the site serves what git stores
    return hashlib.sha1(d).hexdigest()[:12]
sw = (ROOT / "sw.js").read_text(encoding="utf-8")
files = json.loads(re.search(r"const FILES = (\[[^\]]*\]);", sw).group(1).replace("'", '"'))
missing = [f for f in files if f != "./" and not (ROOT / f).is_file()]
assert not missing, f"sw.js FILES lists files that do not exist: {missing}"
hashes = {f: fingerprint("index.html" if f == "./" else f) for f in files}
line = "const HASH = " + json.dumps(hashes, separators=(",", ":")) + ";   // tools/bump_version.py writes it"
sw, n = re.subn(r"^const HASH = .*$", lambda m: line, sw, flags=re.M)
if not n:
    sw = re.sub(r"^(const FILES = .*)$", lambda m: m.group(1) + "\n" + line, sw, count=1, flags=re.M)
(ROOT / "sw.js").write_text(sw, encoding="utf-8")
print("version", f"{ver // 100}.{ver % 100:02d}", note, "(no news line)" if quiet or not note else "(+ news line)")
