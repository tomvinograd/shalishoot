"""Remove answers from questions (e.g. ones a checker rejected after they went live).

    python tools/remove_answers.py <file.json>    # [["question-id", "answer (any of its spellings)"], ...]
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from wrong_answers import norm   # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    todo = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    removed, missing = 0, []
    want = {}
    for qid, name in todo:
        want.setdefault(qid, set()).add(norm(name))
    seen = set()
    for p in sorted(ROOT.glob("q-*.js")):
        t = p.read_text(encoding="utf-8")
        changed = False
        for qid, names in want.items():
            m = re.search(r"(id: '" + re.escape(qid) + r"',[^`]*?a: `)([^`]*)(`)", t)
            if not m:
                continue
            items = m.group(2).split(";")
            keep = []
            for it in items:
                sps = {norm(s) for s in it.rsplit(":", 1)[0].split("|")}
                hit = sps & names
                if hit:
                    seen |= {(qid, h) for h in hit}
                    removed += 1
                else:
                    keep.append(it)
            if len(keep) != len(items):
                t = t[:m.start(2)] + ";".join(keep) + t[m.end(2):]
                changed = True
        if changed:
            p.write_text(t, encoding="utf-8")
    missing = [f"{q}/{n}" for q, n in todo if (q, norm(n)) not in seen]
    print(f"removed {removed} answers" + (f"; NOT FOUND: {missing}" if missing else ""))


if __name__ == "__main__":
    main()
