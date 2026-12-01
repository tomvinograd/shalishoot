"""Add answers to existing questions (Tom 1 Dec 2026: "expand your pool of correct answers on the existing questions").

    python tools/add_answers.py <file.json>         # {"question-id": "answer|spelling:weight;answer:weight", ...}
    python tools/add_answers.py --show id id ...    # print the questions' current answers (first spelling, weight)

An answer is skipped when any of its spellings is already accepted by the question (the game's normalization), so
running a file twice adds nothing twice. New answers go at the end of the question's list.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from wrong_answers import norm   # noqa: E402 - the game's norm()

ROOT = Path(__file__).resolve().parent.parent
PAT = r"(id: '{}',[^`]*?a: `)([^`]*)(`)"


def files():
    return [p for p in sorted(ROOT.glob("q-*.js")) if p.name != "q-review.js"]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if sys.argv[1] == "--show":
        for p in files():
            t = p.read_text(encoding="utf-8")
            for qid in sys.argv[2:]:
                m = re.search(PAT.format(re.escape(qid)), t)
                if m:
                    q = re.search(r"id: '" + re.escape(qid) + r"',[^`]*?q: '([^']*)'", t).group(1)
                    items = [i.split("|")[0] + ":" + i.rsplit(":", 1)[1] for i in m.group(2).split(";")]
                    print(f"{qid} ({q}) [{len(items)}]: " + "; ".join(items))
        return
    add = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    done = set()
    total = skipped = 0
    for p in files():
        t = p.read_text(encoding="utf-8")
        changed = False
        for qid, extra in add.items():
            m = re.search(PAT.format(re.escape(qid)), t)
            if not m:
                continue
            done.add(qid)
            have = {norm(sp) for it in m.group(2).split(";") for sp in it.rsplit(":", 1)[0].split("|")}
            new = []
            for it in [x.strip() for x in extra.split(";") if x.strip()]:
                assert re.fullmatch(r"[^;`]+:\d+(\.\d+)?", it), (qid, it)   # names may hold a colon; the weight is after the last one
                if float(it.rsplit(":", 1)[1]) <= 0:   # a placeholder, never an answer
                    continue
                sps = [norm(s) for s in it.rsplit(":", 1)[0].split("|")]
                if any(s in have for s in sps):
                    skipped += 1
                    continue
                have.update(sps)
                new.append(it)
            if new:
                t = t[:m.end(2)] + ";" + ";".join(new) + t[m.end(2):]
                total += len(new)
                changed = True
        if changed:
            p.write_text(t, encoding="utf-8")
    missing = set(add) - done
    print(f"added {total} answers to {len(done)} questions, skipped {skipped} already accepted" + (f"; NOT FOUND: {sorted(missing)}" if missing else ""))


if __name__ == "__main__":
    main()
