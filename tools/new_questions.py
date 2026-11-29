"""Players' suggested questions that are still waiting (not added to the game and not turned down).

    python tools/new_questions.py

For each one: add it to q-players.js with the full answer list and weights, src: ['<key>'], by: '<name>',
and its id to a NEW PLAN entry in index.html starting tomorrow or later; or turn it down in q-review.js
with a short Hebrew reason. Then push.
"""
import json, re, sys, urllib.request
from pathlib import Path

KEY = "AIzaSyCPNEfi4e5nUel_k9FMiUMkdGZL1-I5Rc4"
DB = "https://glimmerisle-93c86-default-rtdb.europe-west1.firebasedatabase.app"
ROOT = Path(__file__).resolve().parent.parent


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    handled = set()
    for f in ROOT.glob("q-*.js"):
        text = f.read_text(encoding="utf-8")
        handled |= set(re.findall(r"src: \[([^\]]*)\]", text) and re.findall(r"'(-[\w-]{10,})'", text))
    req = urllib.request.Request(f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}",
                                 b'{"returnSecureToken": true}', {"Content-Type": "application/json"})
    token = json.load(urllib.request.urlopen(req, timeout=20))["idToken"]
    msgs = json.load(urllib.request.urlopen(f"{DB}/t/shqs.json?auth={token}", timeout=20)) or {}
    waiting = 0
    for k in sorted(msgs):
        if k in handled:
            continue
        try:
            m = json.loads(msgs[k]["m"])
        except (ValueError, KeyError, TypeError):
            continue
        waiting += 1
        print(f"{k}  by={m.get('by', '')!r}  player={msgs[k].get('u', '')[:6]}  {m.get('q', '')}")
    print(f"\n{waiting} waiting, {len(handled)} handled")


if __name__ == "__main__":
    main()
