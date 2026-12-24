"""⟦A question that may wait until the morning, while no program is running.|||Một câu hỏi có thể đợi tới sáng, trong lúc không chương trình nào chạy.⟧"""

import json
import sqlite3
from collections.abc import Callable
from dataclasses import asdict

from doors import Door, refuse
from durable import NotYet
from gate import card
from turns import Call, Result

TABLE = """CREATE TABLE IF NOT EXISTS questions
    (run TEXT, call TEXT, asked REAL, card TEXT, answer TEXT,
     PRIMARY KEY (run, call))"""


def overnight(
    run: str,
    needs: Callable[[sqlite3.Connection, Call], bool],
    now: Callable[[], float],
    use: Door,
    hours: float = 12,
    job: str = "",
) -> Door:
    def door(db: sqlite3.Connection, call: Call) -> Result:
        if not needs(db, call):
            return use(db, call)
        db.execute(TABLE)
        facts = json.dumps(asdict(card(db, call, job)), ensure_ascii=False)
        asked = db.execute(
            "SELECT asked, card, answer FROM questions WHERE run = ? AND call = ?",
            [run, call.id],
        ).fetchone()
        if asked and asked["answer"] == "no":
            return refuse(call, "a person has said no; do not try again")
        # ⟦a yes counts for these facts and these hours only|||tiếng "có" chỉ có giá trị cho dữ kiện này, trong chừng này giờ⟧
        fresh = asked and asked["card"] == facts
        # ⟦a clock that was set back must not make a yes young again|||đồng hồ bị vặn lùi không được làm tiếng "có" trẻ lại⟧
        fresh = fresh and 0 <= now() - asked["asked"] <= hours
        if fresh and asked["answer"] == "yes":
            return use(db, call)
        if not asked or asked["answer"]:
            db.execute(
                "INSERT OR REPLACE INTO questions VALUES (?, ?, ?, ?, NULL)",
                [run, call.id, now(), facts],
            )
        raise NotYet

    return door


def open_questions(db: sqlite3.Connection) -> list[dict]:
    db.execute(TABLE)
    rows = db.execute("SELECT * FROM questions WHERE answer IS NULL")
    return [dict(row) | {"card": json.loads(row["card"])} for row in rows]


def decide(db: sqlite3.Connection, question: dict, yes: bool) -> bool:
    """⟦only for the card the person has seen, and only once|||chỉ cho đúng tấm thẻ người đó đã thấy, và chỉ một lần⟧"""
    done = db.execute(
        "UPDATE questions SET answer = ? WHERE run = ? AND call = ?"
        " AND asked = ? AND card = ? AND answer IS NULL",
        [
            "yes" if yes else "no",
            question["run"],
            question["call"],
            question["asked"],
            json.dumps(question["card"], ensure_ascii=False),
        ],
    )
    db.commit()
    return done.rowcount == 1
