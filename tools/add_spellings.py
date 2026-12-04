"""Add other spellings to EXISTING answers (add_answers.py can only add new answers).

    python tools/add_spellings.py <file.json>    # [["question-id", "the answer's first spelling", ["new spelling", ...]], ...]

A spelling the question already accepts (the game's normalization) is skipped, so running a file twice adds nothing twice.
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
    added, missing = 0, []
    files = [p for p in sorted(ROOT.glob("q-*.js")) if p.name != "q-review.js"]
    found = set()
    for p in files:
        t = p.read_text(encoding="utf-8")
        changed = False
        for k, (qid, first, new) in enumerate(todo):
            m = re.search(r"(id: '" + re.escape(qid) + r"',[^`]*?a: `)([^`]*)(`)", t)
            if not m:
                continue
            items = m.group(2).split(";")
            idx = [i for i, it in enumerate(items) if norm(first) in {norm(s) for s in it.rsplit(":", 1)[0].split("|")}]   # any spelling of the answer
            if not idx:
                missing.append(f"{qid}/{first}")
                found.add(k)
                continue
            found.add(k)
            have = {norm(s) for it in items for s in it.rsplit(":", 1)[0].split("|")}
            add = [s for s in new if norm(s) not in have]
            if not add:
                continue
            name, w = items[idx[0]].rsplit(":", 1)
            items[idx[0]] = name + "|" + "|".join(add) + ":" + w
            t = t[:m.start(2)] + ";".join(items) + t[m.end(2):]
            added += len(add)
            changed = True
        if changed:
            p.write_text(t, encoding="utf-8")
    missing += [f"{todo[k][0]} (no question)" for k in range(len(todo)) if k not in found]
    print(f"added {added} spellings" + (f"; NOT FOUND: {missing}" if missing else ""))


if __name__ == "__main__":
    main()
