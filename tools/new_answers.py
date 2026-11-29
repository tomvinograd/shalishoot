"""The hybrid loop's review list: what players reported as correct but was not on Claude's lists,
and how many players chose each listed answer (to compare with Claude's estimate).

    python tools/new_answers.py            # all questions
    python tools/new_answers.py fruit il-pm

Add real answers to the right q-*.js list with a weight (and spellings to the right entry), then push.
"""
import json, re, sys, urllib.request
from collections import Counter
from pathlib import Path

KEY = "AIzaSyCPNEfi4e5nUel_k9FMiUMkdGZL1-I5Rc4"
DB = "https://glimmerisle-93c86-default-rtdb.europe-west1.firebasedatabase.app"
ROOT = Path(__file__).resolve().parent.parent


def get(url):
    return json.load(urllib.request.urlopen(url, timeout=20)) or {}


def messages(topic, token):
    out, seen = [], set()
    for v in get(f"{DB}/t/{topic}.json?auth={token}").values():
        try:
            m = json.loads(v["m"])
        except (ValueError, KeyError, TypeError):
            continue
        out.append((v.get("u"), m.get("a")))
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    text = "".join(p.read_text(encoding="utf-8") for p in sorted(ROOT.glob("q-*.js")))
    questions = re.findall(r"id: '([\w-]+)',[^`]*?q: '([^']*)',\s*a: `([^`]*)`", text)
    want = set(sys.argv[1:])
    req = urllib.request.Request(f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}",
                                 b'{"returnSecureToken": true}', {"Content-Type": "application/json"})
    token = json.load(urllib.request.urlopen(req, timeout=20))["idToken"]
    for qid, q, a in questions:
        if want and qid not in want:
            continue
        weights = {e.rsplit(":", 1)[0].split("|")[0]: float(e.rsplit(":", 1)[1]) for e in a.split(";")}
        total = sum(weights.values())
        firsts = {}
        for u, ans in messages(f"shq-{qid}", token):
            firsts.setdefault(u, ans)
        counts = Counter(firsts.values())
        claims = Counter(ans for _, ans in messages(f"shqc-{qid}", token))
        n = sum(counts.values())
        print(f"\n{qid}  {q}  ({n} players)")
        for ans, c in counts.most_common(12):
            print(f"   {c:4d}  {100 * c / n:5.1f}% players   Claude {100 * weights.get(ans, 0) / total:5.1f}%  {ans}")
        for ans, c in claims.most_common():
            print(f"   CLAIM x{c}: {ans}")


if __name__ == "__main__":
    main()
