"""Players' suggested questions that are still waiting (not added to the game and not turned down),
with the answers the player sent (a long list arrives in parts: same g, part p of n - joined here).

    python tools/new_questions.py            # list them
    python tools/new_questions.py --json F   # also save them (with all answers) to file F

Answers the player ranked show "(rank)". Combine the player's rank with my own estimate when setting the weight
(their rank is a hint about how common the answer is, not the final word).
For each one: research the full answer list (the player's answers are a start, not the whole list), add it to
q-players.js with weights, src: ['<key>'], by: '<name>', and its id to a NEW PLAN entry in index.html starting
tomorrow or later; or turn it down in q-review.js with a short Hebrew reason. Then bump_version.py, commit, push.
"""
import json
import re
import sys
import urllib.request
from pathlib import Path

KEY = "AIzaSyCPNEfi4e5nUel_k9FMiUMkdGZL1-I5Rc4"
RANKS = ["טוראי", "רב״ט", "סמל", "סגן", "סרן", "רס״ן", "אל״ם", "רא״ל"]   # the player's rarity per answer (r), 0 = most common
DB = "https://glimmerisle-93c86-default-rtdb.europe-west1.firebasedatabase.app"
ROOT = Path(__file__).resolve().parent.parent


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    handled = set()
    for f in ROOT.glob("q-*.js"):   # keys in src: [...] (added) and in q-review.js (turned down)
        handled |= set(re.findall(r"'(-[\w-]{10,})'", f.read_text(encoding="utf-8")))
    req = urllib.request.Request(f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}",
                                 b'{"returnSecureToken": true}', {"Content-Type": "application/json"})
    token = json.load(urllib.request.urlopen(req, timeout=20))["idToken"]
    msgs = json.load(urllib.request.urlopen(f"{DB}/t/shqs.json?auth={token}", timeout=20)) or {}

    items, groups = [], {}
    for k in sorted(msgs):
        try:
            m = json.loads(msgs[k]["m"])
        except (ValueError, KeyError, TypeError):
            continue
        ranks = m.get("r") if isinstance(m.get("r"), list) else []
        answers = []
        for i, a in enumerate(m.get("a", [])):
            if isinstance(a, str):
                r = ranks[i] if i < len(ranks) and isinstance(ranks[i], int) and 0 <= ranks[i] <= 7 else None
                answers.append(f"{a} ({RANKS[r]})" if r is not None else a)
        g = m.get("g")
        if g and (msgs[k].get("u"), g) in groups:   # a later part of a long list
            groups[(msgs[k].get("u"), g)]["answers"] += answers
            continue
        item = {"key": k, "q": str(m.get("q", "")), "by": str(m.get("by", "")), "player": msgs[k].get("u", ""),
                "answers": answers, "parts": m.get("n", 1)}
        if g:
            groups[(msgs[k].get("u"), g)] = item
        items.append(item)

    waiting = [it for it in items if it["key"] not in handled]
    for it in waiting:
        a = it["answers"]
        print(f"{it['key']}  by={it['by']!r}  {it['q']}")
        print(f"    {len(a)} answers{': ' + ', '.join(a[:25]) + (' ...' if len(a) > 25 else '') if a else ''}")
    print(f"\n{len(waiting)} waiting, {len(items) - len(waiting)} handled")
    if "--json" in sys.argv:
        out = Path(sys.argv[sys.argv.index("--json") + 1])
        out.write_text(json.dumps(waiting, ensure_ascii=False, indent=1), encoding="utf-8")
        print("saved", out)


if __name__ == "__main__":
    main()
