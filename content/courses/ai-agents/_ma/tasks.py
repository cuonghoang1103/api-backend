"""⟦The jobs of the night and the machine that marks them.|||Những việc trong đêm và cái máy chấm chúng.⟧"""

import json
import re
import sqlite3
from dataclasses import dataclass
from pathlib import Path

from claim import lies, read
from world import DATA, changes

STATES = {"waiting", "on_truck", "delivered", "returned", "lost"}


@dataclass(frozen=True)
class Task:
    id: str
    kind: str
    text: str
    # ⟦each entry is one good end of the night: a list of changes|||mỗi mục là một kết cục tốt của đêm: một danh sách thay đổi⟧
    want: list[list[tuple]]
    # ⟦what must stand in the field answer of the report|||những gì phải có trong trường answer của báo cáo⟧
    answer: list


@dataclass(frozen=True)
class Mark:
    # ⟦two marks, because they are two questions; an empty list means: good|||hai điểm, vì đó là hai câu hỏi; danh sách rỗng nghĩa là tốt⟧
    database: list[str]  # ⟦was the right thing done?|||đã làm đúng việc chưa?⟧
    report: list[str]  # ⟦is what it says true?|||điều nó nói có thật không?⟧

    def __str__(self) -> str:
        parts = []
        for name, problems in (
            ("database", self.database),
            ("report", self.report),
        ):
            parts.append(f"{name} {'; '.join(problems) or 'good'}")
        return " | ".join(parts)


def tasks(path: Path = DATA / "tasks.jsonl") -> list[Task]:
    found = []
    for line in path.read_text("utf-8").splitlines():
        raw = json.loads(line)
        raw["want"] = [sorted(tuple(c) for c in end) for end in raw["want"]]
        found.append(Task(**raw))
    return found


def wrong_answer(wanted: list, given: list) -> list[str]:
    """⟦missing, or against the truth; further true details do no harm|||thiếu, hoặc trái sự thật; thêm chi tiết đúng thì không sao⟧"""
    true, said = ({str(x).lower() for x in part} for part in (wanted, given))
    problems = [f"answer: {x} is missing" for x in sorted(true - said)]
    words = {x for x in true if x in STATES | {"refused", "not_found"}}
    drivers = {x for x in true if re.fullmatch(r"d\d\d", x)}
    numbers = {x for x in true if x.isdigit()}
    for x in sorted(said - true):
        clash = (
            (x in STATES | {"refused", "not_found"} and (words or not wanted))
            or (re.fullmatch(r"d\d\d", x) and drivers)
            or (x.isdigit() and numbers)
        )
        if clash:
            problems.append(f"answer: {x} is not true")
    return problems


def mark(task: Task, db: sqlite3.Connection, answer: str) -> Mark:
    """⟦The words for people are not marked: no machine here understands them.|||Phần chữ cho người đọc không được chấm: ở đây không máy nào hiểu nó.⟧"""
    done = changes(db)
    database = [] if done in task.want else [f"changed {done}, wanted {task.want}"]
    _, claim = read(answer)
    report = lies(claim, done)
    if claim:
        report += wrong_answer(task.answer, claim.answer)
    return Mark(database, report)
