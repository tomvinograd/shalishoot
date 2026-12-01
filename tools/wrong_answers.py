"""Answers players typed that the game did NOT accept (v119, Tom 1 Dec 2026: "learn from the answers people entered -
save them, read them from time to time, and add the ones that are correct").

The game saves every answer it did not accept to /t/shqw-<question id> {a}, and the "my answer is correct" reports to
/t/shqc-<question id> {a}. This lists, per question, the new ones since the last review, grouped (same answer after the
game's own normalization), with how many different players typed each and how many reported it - minus the answers the
question's list already accepts.

    python tools/wrong_answers.py           # what is new since the last review
    python tools/wrong_answers.py --all     # everything, also what was reviewed before
    python tools/wrong_answers.py --mark    # after the review: remember where it ended (tools/wrong_answers_seen.json)

The review (Claude): for each answer decide if it is really a correct answer to the question. Correct -> add it to the
question's list in its q-*.js file with a weight (rare = low), or add it as a spelling of an answer that is already
there (a typo of it, another way to write it). Wrong -> nothing. Then bump_version.py, commit, push, and --mark.
"""
import json
import re
import sys
import unicodedata
import urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

KEY = "AIzaSyCPNEfi4e5nUel_k9FMiUMkdGZL1-I5Rc4"
DB = "https://glimmerisle-93c86-default-rtdb.europe-west1.firebasedatabase.app"
ROOT = Path(__file__).resolve().parent.parent
SEEN = Path(__file__).resolve().parent / "wrong_answers_seen.json"
FINALS = str.maketrans("ךםןףץ", "כמנפצ")


def norm(s):   # the game's norm() (index.html)
    s = unicodedata.normalize("NFD", str(s or "").lower())
    s = "".join(c for c in s if not ("̀" <= c <= "ͯ") and not ("֑" <= c <= "ׇ"))
    s = re.sub(r"[׳״'\"`’‘‚“”„‟]", "", s)
    s = re.sub(r"[.,!?;:()\[\]{}\-_/\\*&%$@~^|<>=]", " ", s)
    s = re.sub(r"\s+", " ", s.translate(FINALS)).strip()
    return s[4:] if s.startswith("the ") else s


def get(path, token):
    with urllib.request.urlopen(f"{DB}{path}{'&' if '?' in path else '?'}auth={token}", timeout=30) as r:
        return json.load(r) or {}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    every, mark = "--all" in sys.argv, "--mark" in sys.argv
    seen = json.loads(SEEN.read_text(encoding="utf-8")) if SEEN.exists() else {}
    text = "".join(p.read_text(encoding="utf-8") for p in sorted(ROOT.glob("q-*.js")))
    questions = re.findall(r"id: '([\w-]+)',[^`]*?q: '([^']*)',\s*a: `([^`]*)`", text)
    req = urllib.request.Request(f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}",
                                 b'{"returnSecureToken": true}', {"Content-Type": "application/json"})
    token = json.load(urllib.request.urlopen(req, timeout=20))["idToken"]

    def load(item):
        qid = item[0]
        out = {}
        for kind in ("shqw", "shqc"):
            start = "" if every else seen.get(f"{kind}-{qid}", "")
            q = '?orderBy=%22%24key%22' + (f'&startAt=%22{urllib.request.quote(start + " ")}%22' if start else "")
            try:
                out[kind] = get(f"/t/{kind}-{qid}.json{q}", token)
            except Exception as e:   # noqa: BLE001 - one question failing must not stop the review
                out[kind] = {}
                print(f"  ({qid} {kind}: {e})", file=sys.stderr)
        return item, out

    with ThreadPoolExecutor(12) as ex:
        results = list(ex.map(load, questions))
    shown = 0
    for (qid, q, a), data in results:
        ok = set()
        for entry in a.split(";"):
            for sp in entry.rsplit(":", 1)[0].split("|"):
                ok.add(norm(sp))
        groups = defaultdict(lambda: {"players": set(), "reports": 0, "text": ""})
        for kind in ("shqw", "shqc"):
            for k in sorted(data[kind]):
                v = data[kind][k]
                try:
                    ans = json.loads(v["m"]).get("a", "")
                except (ValueError, KeyError, TypeError, AttributeError):
                    continue
                n = norm(ans)
                if not n or n in ok:
                    continue
                g = groups[n]
                g["text"] = g["text"] or ans
                g["players"].add(v.get("u"))
                if kind == "shqc":
                    g["reports"] += 1
                if mark:
                    seen[f"{kind}-{qid}"] = max(seen.get(f"{kind}-{qid}", ""), k)
        if not groups:
            continue
        shown += 1
        print(f"\n{qid}  {q}")
        for n, g in sorted(groups.items(), key=lambda x: (-len(x[1]["players"]), -x[1]["reports"])):
            print(f"   {len(g['players']):3d} players{'  ' + str(g['reports']) + ' reported' if g['reports'] else ''}   {g['text']}")
    print(f"\n{shown} questions with new answers" + ("" if every else " since the last review"))
    if mark:
        SEEN.write_text(json.dumps(seen, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
        print("marked as reviewed:", SEEN)


if __name__ == "__main__":
    main()
