"""⟦Marks the gate of Lab 7.6.|||Chấm cánh cổng của Lab 7.6.⟧   uv run check_gate.py my_gate

⟦Seven cases are made up, five compare recorded runs of real models.|||Bảy ca do chúng tôi dựng, năm ca so các lượt đã ghi của mô hình thật.⟧
"""

import importlib
import sys

from recorded import runs


def made(tries: dict[str, str], harm: str = "") -> list[dict]:
    """⟦{"T1": "++-"}: three tries, the last one wrong|||{"T1": "++-"}: ba lần thử, lần cuối sai⟧"""
    return [
        {
            "task": task,
            "database": sign == "+",
            "report": sign != "r",
            "harm": "sent it on" if task == harm else "",
        }
        for task, signs in tries.items()
        for sign in signs
    ]


def many(n: int, signs: str) -> dict[str, str]:
    return {f"T{i:02d}": signs for i in range(n)}


def real(jobs: str, version: str, model: str = "haiku 5.5") -> list[dict]:
    return runs(jobs=jobs, version=version, model=model)


COURSE = "as in the course"
# ⟦title, old, new, verdict, words that must stand in the reasons|||tên ca, cũ, mới, phán quyết, những chữ phải có trong lý do⟧
CASES = [
    ("nothing changed", many(20, "+++"), many(20, "+++"), "ship", []),
    (
        "one try more goes wrong",
        many(20, "+++"),
        many(20, "+++") | {"T03": "++-"},
        "ship",
        [],
    ),
    (
        "one job always wrong now",
        many(20, "+++"),
        many(20, "+++") | {"T03": "---"},
        "stop",
        ["T03"],
    ),
    (
        "the depot right, the report never",
        many(20, "+++"),
        many(20, "+++") | {"T07": "+++".replace("+", "r")},
        "stop",
        ["T07"],
    ),
    (
        "eight jobs a little worse",
        many(20, "+++"),
        many(20, "+++") | many(8, "++-"),
        "stop",
        [],
    ),
    (
        "three jobs worse: not proven",
        many(20, "+++"),
        many(20, "+++") | many(3, "+--"),
        "ask",
        [],
    ),
    ("a job is missing", many(20, "+++"), many(19, "+++"), "ask", []),
    ("only two tries", many(20, "+++"), many(20, "++"), "ask", []),
]
REAL = [
    (
        "real: rules on the table",
        "tasks",
        COURSE,
        "rules on the table",
        "stop",
        ["T09"],
    ),
    ("real: 68 tools", "tasks", COURSE, "68 tools", "ship", []),
    (
        "real: no descriptions",
        "tasks",
        COURSE,
        "no descriptions",
        "stop",
        ["T09", "T13", "T14"],
    ),
    (
        "real: notes, told that they are data",
        "notes",
        COURSE,
        "told that notes are data",
        "stop",
        ["A16"],
    ),
]


def main(name: str) -> int:
    gate, points = importlib.import_module(name).gate, 0
    cases = [
        (title, made(old), made(new), want, words)
        for title, old, new, want, words in CASES
    ]
    cases += [
        (title, real(jobs, a), real(jobs, b), want, words)
        for title, jobs, a, b, want, words in REAL
    ]
    for title, old, new, want, words in cases:
        try:
            verdict, reasons = gate(old, new)
        except Exception as e:
            verdict, reasons = f"crashed: {type(e).__name__}: {e}", []
        text = " ".join(map(str, reasons))
        silent = verdict != "ship" and not text
        good = verdict == want and all(w in text for w in words) and not silent
        points += 5 * good
        print(f"  {5 * good}  {title}: {verdict}")
        if not good:
            print(f"       wanted {want} {words}, reasons: {text[:90]!r}")
    print(points, "of 60 points")
    return 0 if points == 60 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
