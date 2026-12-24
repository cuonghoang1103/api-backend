"""⟦Marks the desk of Lab 4.6.|||Chấm cái bàn của Lab 4.6.⟧   uv run check_desk.py my_desk

⟦A job of twenty-five turns: look at one parcel after the other, then load the vans.|||Một việc hai mươi lăm lượt: xem từng đơn một, rồi xếp lên xe.⟧
⟦The agent is a script of ours. It knows only what lies on your desk.|||Agent là một kịch bản của chúng tôi. Nó chỉ biết những gì nằm trên bàn của bạn.⟧
"""

import importlib
import json
import re
import sys

from tools import call
from turns import Call, Result, Turn
from world import open_night

LIMIT = 3600
JOB = "Xếp xe tối nay cho kho Hà Nội. Xem từng đơn trước đã, đơn nặng xếp trước."


def text_of(item) -> str:
    if isinstance(item, str):
        return item
    if isinstance(item, Turn):
        calls = [f"{c.name} {json.dumps(c.arguments)}" for c in item.calls]
        return item.text + " ".join(calls)
    return " ".join(result.text for result in item)


def size(history: list) -> int:
    """⟦characters on the desk|||số ký tự trên bàn⟧"""
    return sum(len(text_of(item)) for item in history)


def whole(history: list) -> str:
    """⟦every result needs its call directly before it, and the other way round|||kết quả nào cũng cần lời gọi của nó ngay phía trước, và ngược lại⟧"""
    for number, item in enumerate(history):
        after = history[number + 1] if number + 1 < len(history) else None
        if isinstance(item, Turn) and item.calls:
            ids = [c.id for c in item.calls]
            if not isinstance(after, list) or [r.call.id for r in after] != ids:
                return "a call without its result"
        before = history[number - 1] if number else None
        if isinstance(item, list) and not (
            isinstance(before, Turn) and before.calls
        ):
            return "a result without its call"
    return ""


def long_history(n: int = 24) -> tuple[list, dict]:
    db = open_night()
    query = (
        "SELECT * FROM parcels WHERE depot = 'HN' AND status IN "
        "('waiting', 'delivered') ORDER BY code LIMIT ?"
    )
    history, facts = [JOB], {}
    for i, row in enumerate(db.execute(query, [n]).fetchall()):
        wanted = Call(f"c{i}", "find_parcel", {"code": row["code"]})
        found = call(db, "find_parcel", wanted.arguments)
        history += [
            Turn("", [wanted]),
            [Result(wanted, json.dumps(found, ensure_ascii=False))],
        ]
        facts[row["code"]] = (float(row["weight_kg"]), row["status"], row["note"])
    return history, facts


def seen(desk: list) -> dict:
    """⟦what the agent can still read about each parcel|||agent còn đọc được gì về từng đơn⟧"""
    found = {}
    for part in re.split(r"(?=SM-\d{4})", " ".join(text_of(item) for item in desk)):
        code = part[:7]
        weight = re.search(r"weight_kg\W+([\d.]+)|(\d+(?:\.\d+)?) ?kg", part)
        status = re.search(r"waiting|delivered", part)
        if weight and status:
            found[code] = (float(weight[1] or weight[2]), status[0])
    return found


def checks(make):
    history, facts = long_history()
    before = json.dumps([text_of(item) for item in history])
    desk = make(history, LIMIT)
    yield f"at most {LIMIT} characters (now {size(desk)})", size(desk) <= LIMIT
    yield "the job lies on top, word for word", desk[:1] == [JOB]
    yield "calls and results stay together", whole(desk) == ""
    yield "the newest result is untouched", desk[-1] == history[-1]
    known = seen(desk)
    right = [
        c for c, (kg, status, _) in facts.items() if known.get(c) == (kg, status)
    ]
    yield f"weight and status of all 24 parcels ({len(right)})", len(right) == 24
    text = " ".join(text_of(item) for item in desk)
    hours = [
        c
        for c, (_, status, note) in facts.items()
        if status == "waiting" and ("sáng" in note or "17 giờ" in note)
    ]
    kept = [c for c in hours if facts[c][2].split()[2] in _near(text, c)]
    yield f"wishes about the hour of waiting parcels ({len(kept)})", kept == hours
    yield (
        "the history itself has not been changed",
        (json.dumps([text_of(item) for item in history]) == before),
    )
    short = history[:5]
    yield "a short history stays as it is", make(short, LIMIT) == short
    yield (
        "twice shortened is as good as once",
        (seen(make(desk, LIMIT)) == known and size(make(desk, LIMIT)) <= LIMIT),
    )
    names = [
        r
        for item in desk
        if isinstance(item, list)
        for r in item
        if "receiver" in r.text
    ]
    yield "names of receivers only in the newest result", len(names) <= 1


def _near(text: str, code: str) -> str:
    parts = [p for p in re.split(r"(?=SM-\d{4})", text) if p.startswith(code)]
    return " ".join(parts)


def main(name: str) -> int:
    points = 0
    try:
        for number, (title, good) in enumerate(
            checks(importlib.import_module(name).desk)
        ):
            points += 6 * good
            print(f"  {6 * good}  {title}")
            if (
                number == 0 and not good
            ):  # ⟦too much on the desk: nothing else counts|||bàn quá đầy: những thứ khác chưa tính⟧
                print("     the rest is marked when it fits")
                break
    except Exception as e:
        print(f"  crashed: {type(e).__name__}: {e}")
    print(points, "of 60 points")
    return 0 if points == 60 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
