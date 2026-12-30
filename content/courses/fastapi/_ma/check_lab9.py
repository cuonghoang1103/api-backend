"""⟦Marks Lab 9: how much do your tests notice?|||Chấm Lab 9: test của bạn phát hiện được bao nhiêu?⟧

uv run check_lab9.py          ⟦takes one or two minutes|||mất một hai phút⟧

⟦It runs all your files test_*.py: first against the correct tour.py, then|||Nó chạy mọi tệp test_*.py của bạn: trước hết với tour.py đúng, rồi với những⟧
⟦against versions that are broken in one place each. tour.py is not changed.|||bản hỏng, mỗi bản hỏng một chỗ. Bản thân tour.py không bị sửa.⟧
⟦Do not read on and do not show this file to an AI before you are through:|||Chưa làm xong thì đừng đọc tiếp, và đừng đưa tệp này cho AI:⟧
⟦the list below is the solution.|||danh sách bên dưới chính là lời giải.⟧
"""

import re
import subprocess
import sys

from sqlalchemy import create_engine, text

from breaker import result
from pg import url
from stock import fill

FILE = "tour.py"
SCOPE = "dependencies=[Depends(office_only)]"
HARMLESS = {
    "other words in an error message": [
        ("no such parcel", "we do not know this one"),
        ("who are you?", "please log in"),
        ("not all of them are waiting in your depot", "please check the list"),
    ],
    "one more field in the answers": [
        ('"told": told}', '"told": told, "by": me.id}'),
        ('"cod": parcel.cod}', '"cod": parcel.cod, "depot": parcel.depot}'),
    ],
    "the checks in another order": [
        ("query.order_by(Parcel.code)", "query.order_by(Parcel.code.desc())"),
        (
            'p.status == "waiting" and p.depot == me.depot',
            'p.depot == me.depot and p.status == "waiting"',
        ),
    ],
}
BROKEN = [
    (
        "R1",
        'raise HTTPException(401, "who are you?")',
        'return Person(id=x_person, role="manager", depot=None)',
    ),
    ("R2", "me.id in (parcel.sender, parcel.driver)", 'me.role == "customer"'),
    ("R2", "me.id in (parcel.sender, parcel.driver)", 'me.role == "driver"'),
    ("R2", "me.id in (parcel.sender, parcel.driver)", "me.id == parcel.sender"),
    ("R2", "office or me.id", "me.id"),
    (
        "R3",
        'raise HTTPException(404, "no such parcel")\n    return {',
        "raise HTTPException(403 if parcel else 404)\n    return {",
    ),
    ("R4", 'if me.role != "driver"', 'if me.role == "customer"'),
    ("R5", "min_length=1, ", ""),
    ("R5", "max_length=6", "max_length=7"),
    ("R5", "max_length=6", "max_length=5"),
    ("R5", "len(set(codes)) != len(codes)", "False"),
    ("R6", 'p.status == "waiting" and ', ""),
    (
        "R6",
        'p.status == "waiting" and p.depot == me.depot',
        'p.status == "waiting"',
    ),
    ("R6", "if len(fine) < len(round.codes)", "if not fine"),
    (
        "R6",
        'raise HTTPException(409, "not all',
        'for p in fine:\n            p.status, p.driver = "on_truck", me.id\n'
        '        db.commit()\n        raise HTTPException(409, "not all',
    ),
    ("R7", ".with_for_update()", ""),
    ("R8", '= "on_truck", me.id', '= "on_truck", parcel.driver'),
    (
        "R8",
        "        happened(db, parcel, me)\n    db.commit()\n    for",
        "    db.commit()\n    for",
    ),
    ("R8", "sum(p.cod for p in parcels)", "len(parcels)"),
    ("R9", " or parcel.driver != me.id", ""),
    ("R9", 'if parcel.status != "on_truck"', "if False"),
    ("R9", "if paid.cash != parcel.cod", "if paid.cash < parcel.cod"),
    ("R9", "if paid.cash != parcel.cod", "if paid.cash > parcel.cod"),
    (
        "R9",
        "    happened(db, parcel, me)\n    db.commit()\n    from",
        "    db.commit()\n    from",
    ),
    ("R10", "sms(parcel.phone", "sms(parcel.receiver"),
    ("R10", "except httpx2.HTTPError", "except KeyError"),
    ("R10", "told = False", "told = True"),
    ("R11", "Parcel.driver == me.id, ", ""),
    ("R11", ', Parcel.status == "delivered"', ""),
    ("R12", SCOPE, "dependencies=[Depends(current_person)]"),
    ("R12", '    from_thread.run_sync(tell, code, "delivered")\n', ""),
    ("R12", "listeners.discard(box)", "pass"),
]
GREEN, ORDER, ROOM, HARM, BUG = 6, 4, 4, 4, 2
MOST = GREEN + ORDER + ROOM + HARM * len(HARMLESS) + BUG * len(BROKEN)


def look(engine) -> str:
    """⟦a fingerprint of all parcels in the database of this folder|||dấu vân tay của mọi đơn trong cơ sở dữ liệu của thư mục này⟧"""
    query = "SELECT md5(string_agg(p::text, '|' ORDER BY code)) FROM parcels p"
    with engine.connect() as db:
        return db.scalar(text(query))


def main() -> None:
    from tour import Base

    points = 0

    def mark(ok: bool, worth: int, what: str) -> bool:
        nonlocal points
        points += worth if ok else 0
        print(f"{worth if ok else 0:>2}/{worth}  {what}", flush=True)
        return ok

    own = create_engine(url())
    fill(own, Base.metadata)
    # ⟦a mark that only this database has|||một dấu chỉ cơ sở dữ liệu này mới có⟧
    with own.begin() as db:
        db.execute(text("UPDATE parcels SET phone = 'marked' WHERE cod = 0"))
    before = look(own)
    code, said = result(FILE, [])
    if not mark(code == 0, GREEN, "the correct tour.py is green"):
        print(said[-1500:])
        sys.exit(f"0 of {MOST} points: first the correct version has to be green")
    mark(look(own) == before, ROOM, "the database of the folder is as it was")

    # ⟦names as seen from this folder, not from the project folder|||tên tính từ thư mục này, không phải từ thư mục dự án⟧
    words = [sys.executable, "-m", "pytest", "--collect-only", "-q", "--rootdir=."]
    found = subprocess.run(words, capture_output=True, encoding="utf-8").stdout
    names = re.findall(r"^\S+::.+$", found, re.M)
    code, said = result(FILE, [], *reversed(names))
    if not mark(code == 0, ORDER, "green in the opposite order as well"):
        print(said[-600:])
    for name, changes in HARMLESS.items():
        code, _ = result(FILE, changes)
        mark(code == 0, HARM, f"still green after a harmless change: {name}")

    missed = []
    for number, (rule, old, new) in enumerate(BROKEN, 1):
        code, said = result(FILE, [(old, new)], "-x")
        if code == 99:
            sys.exit(f"mistake {number} does not start: {said[-300:]}")
        points += BUG if code else 0
        print(rule if code else f"[{rule} MISSED]", end=" ", flush=True)
        if not code:
            missed.append(rule)
    print()
    caught = len(BROKEN) - len(missed)
    print(
        f"{caught * BUG:>2}/{len(BROKEN) * BUG}  {caught} of {len(BROKEN)} mistakes"
    )
    if missed:
        print("look again at:", ", ".join(dict.fromkeys(missed)))
    print(f"{points} of {MOST} points")


if __name__ == "__main__":
    main()
