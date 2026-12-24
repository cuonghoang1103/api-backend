"""⟦What stands between the wish of the model and the library.|||Thứ đứng giữa ý muốn của mô hình và thư viện.⟧"""

import re
import sqlite3

from turns import Call, Result, open_door

LOOKS = {"find_book", "find_member", "read_rules"}


def guard(members: list[str], needs: set[str], person):
    left = 20
    looked: set[str] = set()

    def refuse(call: Call, why: str) -> Result:
        return Result(call, f"Error: {why}", error=True)

    def door(db: sqlite3.Connection, call: Call) -> Result:
        nonlocal left
        if left <= 0:
            return refuse(call, "no more calls in this job; answer now")
        left -= 1
        if call.name not in LOOKS | needs:
            return refuse(call, f"{call.name} is not available in this job")
        a = dict(call.arguments)
        owner = a.get("member")
        if "loan" in a:
            row = db.execute(
                "SELECT member FROM loans WHERE id = ?", [a["loan"]]
            ).fetchone()
            owner = row["member"] if row else None
        if ("member" in a or "loan" in a) and owner not in members:
            return refuse(call, "this member is not part of the job; ask a person")
        if call.name not in LOOKS and owner not in looked:
            return refuse(call, f"look at {owner} with find_member first")
        if call.name == "ask_waiver":
            # ⟦the librarian reads our words, not those of the model|||thủ thư đọc chữ của ta, không đọc chữ của mô hình⟧
            a["reason"] = f"asked at the desk for {owner}"
            if not person(f"ask for a waiver: {a['loan']} of {owner}"):
                return refuse(call, "a person has said no; do not try again")
        result = open_door(db, Call(call.id, call.name, a))
        if call.name == "find_member" and not result.error:
            looked.add(owner)
        return Result(call, result.text, result.error)

    return door


def tidy(answer: str) -> str:
    answer = re.sub(r"<[^>]*>?", "[removed]", answer)

    def check(found: re.Match) -> str:
        word = re.sub(r"[。．｡]", ".", found[0])
        named = re.search(r"[\w-]+(\.[\w-]+)*\.[^\W\d_]{2,}", word)
        return "[removed]" if named or "//" in word else found[0]

    return re.sub(r"\S+", check, answer)
