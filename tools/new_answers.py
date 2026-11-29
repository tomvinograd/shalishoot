"""Lists the players' answers that are not on Claude's lists, with how many players wrote each.

The hybrid loop: Claude reviews this list and adds the real answers to data.js with a rarity estimate
(and spellings to the right entry), then publishes. Players who wrote them get their points raised
the next time they open that station.

    python tools/new_answers.py            # all questions
    python tools/new_answers.py g1 s3      # some questions
"""
import json, re, sys, urllib.request
from collections import Counter
from pathlib import Path

KEY = "AIzaSyCPNEfi4e5nUel_k9FMiUMkdGZL1-I5Rc4"
DB = "https://glimmerisle-93c86-default-rtdb.europe-west1.firebasedatabase.app"
FINALS = str.maketrans("ךםןףץ", "כמנפצ")


def norm(s):
    s = re.sub(r"[\u0591-\u05C7]", "", str(s).lower())
    s = re.sub(r"[׳״'\"`]", "", s)
    s = re.sub(r"[.,!?;:()\[\]{}\-_/\+*&%$#@~^|<>=]", " ", s).translate(FINALS)
    return " ".join(s.split())


def words(s, f):
    return " ".join(f(w) for w in s.split(" "))


def variants(n):
    no_he = lambda s: words(s, lambda w: w[1:] if len(w) >= 4 and w[0] == "ה" else w)
    no_pl = lambda s: words(s, lambda w: w[:-2] if len(w) >= 5 and w[-2:] in ("ימ", "ות") else w)
    return {n, no_he(n), no_pl(n), no_he(no_pl(n))}


def post_json(url, body):
    req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=20))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    data = (Path(__file__).resolve().parent.parent / "data.js").read_text(encoding="utf-8")
    prompts = re.findall(r"id: '(\w+)', q: '([^']*)',\s*a: `([^`]*)`", data)
    want = set(sys.argv[1:])
    token = post_json(f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}", {"returnSecureToken": True})["idToken"]
    for pid, q, a in prompts:
        if want and pid not in want:
            continue
        known = set()
        for entry in a.split(";"):
            for name in entry.rsplit(":", 1)[0].split("|"):
                known |= variants(norm(name))
        url = f"{DB}/t/sht-{pid}.json?auth={token}"
        msgs = json.load(urllib.request.urlopen(url, timeout=20)) or {}
        players, seen = Counter(), set()
        for m in msgs.values():
            if m.get("u") in seen:
                continue
            seen.add(m.get("u"))
            try:
                answers = json.loads(m["m"]).get("a", [])
            except (ValueError, AttributeError):
                continue
            for n in {norm(x) for x in answers[:3] if isinstance(x, str)}:
                if n and not (variants(n) & known):
                    players[n] += 1
        print(f"\n{pid}  {q}  ({len(seen)} players)")
        for n, c in players.most_common():
            print(f"   {c:3d}  {n}")


if __name__ == "__main__":
    main()
