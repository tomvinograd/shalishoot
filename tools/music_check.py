"""ציר השירים: check that every song's Spotify clip still plays (music-q.js). Prints the dead ones.
Run: python tools/music_check.py   (about 1 request a second)"""
import json, re, sys, time, urllib.request
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
src = (Path(__file__).resolve().parent.parent / "music-q.js").read_text(encoding="utf-8")
rows = [json.loads(l.rstrip(",")) for l in src.splitlines() if l.startswith("[")]
dead = []
for r in rows:
    url = "https://p.scdn.co/mp3-preview/" + r[1]
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Range": "bytes=0-1023"}), timeout=20) as x:
            ok = x.status in (200, 206) and "audio" in x.headers.get("Content-Type", "")
    except Exception:
        ok = False
    if not ok:
        dead.append(r); print("DEAD", r[2], r[4], "-", r[3], "https://open.spotify.com/track/" + r[0])
    time.sleep(0.5)
print(len(rows), "songs,", len(dead), "dead clips")
