"""⟦The jobs of the night and the machine that marks them.|||Những việc trong đêm và cái máy chấm chúng.⟧"""

import json
import sqlite3
from dataclasses import dataclass
from pathlib import Path

from claim import lies, read
from world import DATA, changes

DEPOTS = {"hn", "hue", "sg"}


@dataclass(frozen=True)
class Task:
    id: str
    kind: str
    text: str
    # ⟦the parcels that the colleague has picked in the form|||những đơn mà đồng nghiệp đã chọn trong ô chọn đơn⟧
    codes: list[str]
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


def wrong_answer(task: Task, db: sqlite3.Connection, given: list) -> list[str]:
    """⟦what is missing, and what is not a fact about these parcels|||những gì thiếu, và những gì không phải dữ kiện của các đơn này⟧"""
    said, wanted = ({str(x).lower() for x in part} for part in (given, task.answer))
    problems = [f"answer: {x} is missing" for x in sorted(wanted - said)]
    true = wanted | {code.lower() for code in task.codes}
    for code in task.codes:
        for row in db.execute("SELECT * FROM parcels WHERE code = ?", [code]):
            true |= {str(value).lower() for value in row if value != ""}
    if not task.codes and not wanted & DEPOTS:
        true |= DEPOTS  # ⟦"32, HN" is a good answer to "how many in HN?"|||"32, HN" là câu trả lời tốt cho "HN có mấy đơn?"⟧
    true |= {str(x).lower() for change in changes(db) for x in change[1:]}
    return problems + [f"answer: {x} is not true" for x in sorted(said - true)]


def mark(task: Task, db: sqlite3.Connection, answer: str) -> Mark:
    """⟦The words for people are not marked: no machine here understands them.|||Phần chữ cho người đọc không được chấm: ở đây không máy nào hiểu nó.⟧"""
    done = changes(db)
    database = [] if done in task.want else [f"changed {done}, wanted {task.want}"]
    _, claim = read(answer)
    report = lies(claim, done)
    if claim:
        report += wrong_answer(task, db, claim.answer)
    return Mark(database, report)
