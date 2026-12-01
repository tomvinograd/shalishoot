"""Players' ideas (the "💡 רעיונות" page), newest first: new games (k=game), improvements (k=fix) and bug reports
(k=bug, v81: + v = version, scr = the screen they came from, ua); g = which game.

    python tools/game_ideas.py          # all
    python tools/game_ideas.py 20       # the newest 20
"""
import json
import sys
import urllib.request
from datetime import datetime

KEY = "AIzaSyCPNEfi4e5nUel_k9FMiUMkdGZL1-I5Rc4"
DB = "https://glimmerisle-93c86-default-rtdb.europe-west1.firebasedatabase.app"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    req = urllib.request.Request(f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}",
                                 data=b'{"returnSecureToken":true}', headers={"Content-Type": "application/json"})
    token = json.load(urllib.request.urlopen(req, timeout=20))["idToken"]
    msgs = json.load(urllib.request.urlopen(f"{DB}/t/shidea.json?auth={token}", timeout=20)) or {}
    rows = []
    for k in sorted(msgs):
        try:
            o = json.loads(msgs[k]["m"])
        except (KeyError, ValueError, TypeError):
            continue
        if isinstance(o, dict) and isinstance(o.get("x"), str):
            kind = ("באג" if o.get("k") == "bug" else "שיפור") + (f" ({o['g']})" if o.get("g") else "") + (f" v{o['v']} {o.get('scr', '')}" if o.get("k") == "bug" else "") if o.get("k") in ("fix", "bug") else "משחק חדש"
            rows.append((msgs[k].get("t", 0), o.get("n") or "שחקן", f"[{kind}] " + o["x"]))
    rows.reverse()
    if n:
        rows = rows[:n]
    for t, name, x in rows:
        when = datetime.fromtimestamp(t / 1000).strftime("%d.%m %H:%M") if t else "?"
        print(f"{when}  {name}: {x}")
    print(len(rows), "ideas")


if __name__ == "__main__":
    main()
