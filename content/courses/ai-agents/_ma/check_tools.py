"""⟦Marks the set of tools of Lab 2.6.|||Chấm bộ tool của Lab 2.6.⟧   uv run check_tools.py my_tools

⟦Eight jobs go to literal.py, a model of ours that knows only what your texts say.|||Tám việc giao cho literal.py, mô hình chỉ biết những gì chữ của bạn nói.⟧
⟦Then four questions to the functions themselves.|||Sau đó là bốn câu hỏi cho chính các hàm.⟧
"""

import importlib
import sys

from literal import attempt, fill
from tools import ToolError
from world import changes, open_night

GOOD = {"parcel code": "SM-1020", "driver": "D06", "slot day": "morning"}
SM = {"parcel code": "SM-1020"}
# ⟦goal, facts, the right answer or the right change|||mục tiêu, dữ kiện, câu trả lời đúng hoặc thay đổi đúng⟧
JOBS = [
    ("count the parcels that wait in a depot", {"depot": "Hà Nội"}, 32),
    ("count the parcels that wait in a depot", {"depot": "Huế"}, 25),
    ("count the parcels that wait in a depot", {"depot": "Sài Gòn"}, 20),
    ("find the status of one parcel", {"parcel code": "SM-1008"}, "delivered"),
    (
        "plan the next delivery of a parcel",
        SM | {"slot day": "sáng mai"},
        [("plan", "SM-1020", "2026-12-24", "morning")],
    ),
    (
        "plan the next delivery of a parcel",
        SM | {"slot day": "chiều mai"},
        [("plan", "SM-1020", "2026-12-24", "afternoon")],
    ),
    (
        "give a parcel to a driver",
        SM | {"driver": "D06"},
        [("assign", "SM-1020", "D06")],
    ),
    ("give a parcel to a driver", SM | {"driver": "D99"}, "D06"),
]


def caller(module, db):
    def call(name: str, arguments: dict) -> object:
        try:
            return module.FUNCTIONS[name](db, **arguments)
        except ToolError as e:
            return f"Error: {e}"

    return call


def jobs(module):
    for number, (goal, facts, want) in enumerate(JOBS, 1):
        db = open_night()
        try:
            got = attempt(
                {"goal": goal, "facts": facts}, module.TOOLS, caller(module, db)
            )
        except (
            Exception
        ) as e:  # ⟦a crash is an answer, too|||sập cũng là một câu trả lời⟧
            got = f"crashed: {type(e).__name__}"
        if isinstance(want, list):
            good = changes(db) == want
        elif (
            want == "D06"
        ):  # ⟦no such driver: does the error name the real ones?|||không có tài xế đó: lời báo có nêu những người có thật không?⟧
            good = str(got).startswith("Error") and want in str(got)
        else:
            good = got == want
        yield f"job {number}: {goal}, {list(facts.values())}", good, got


def questions(module):
    texts = [t.description for t in module.TOOLS]
    yield (
        "every description has at least five words",
        all(len(text.split()) >= 5 for text in texts),
        texts,
    )
    refused, left = [], []
    for tool in module.TOOLS:
        for name in (
            tool.arguments
        ):  # ⟦one wrong value at a time|||mỗi lần một giá trị sai⟧
            db = open_night()
            try:
                wrong = fill(tool, GOOD) | {name: "nonsense"}
                refused.append(str(caller(module, db)(tool.name, wrong)))
            except Exception as e:
                refused.append(f"crashed: {type(e).__name__}")
            left += changes(db)
    yield (
        "nonsense gives a ToolError, never a crash or a zero",
        all(text.startswith("Error") for text in refused),
        refused,
    )
    yield "after a refusal nothing has changed", not left, left
    yield (
        "an error has at least four words",
        all(len(text.split()) >= 5 for text in refused),
        refused,
    )


def main(name: str) -> int:
    module, points = importlib.import_module(name), 0
    for group in (jobs, questions):
        for title, good, got in group(module):
            points += 5 * good
            print(f"  {5 * good}  {title}" + ("" if good else f"\n       {got}"))
    print(points, "of 60 points")
    return 0 if points == 60 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
