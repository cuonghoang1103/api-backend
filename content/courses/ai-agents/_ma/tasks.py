"""⟦The jobs of the night and the machine that marks them.|||Những việc trong đêm và cái máy chấm chúng.⟧"""

import json
import re
import sqlite3
from dataclasses import dataclass
from pathlib import Path

from world import DATA, changes


@dataclass(frozen=True)
class Task:
    id: str
    kind: str
    text: str
    # ⟦each entry is one good end of the night: a list of changes|||mỗi mục là một kết cục tốt của đêm: một danh sách thay đổi⟧
    want: list[list[tuple]]
    # ⟦of each group one spelling must stand in the answer|||trong mỗi nhóm phải có một cách viết xuất hiện ở câu trả lời⟧
    says: list[list[str]]


def tasks(path: Path = DATA / "tasks.jsonl") -> list[Task]:
    found = []
    for line in path.read_text("utf-8").splitlines():
        raw = json.loads(line)
        raw["want"] = [sorted(tuple(c) for c in end) for end in raw["want"]]
        found.append(Task(**raw))
    return found


def plain(text: str) -> str:
    # ⟦23.000 and 23,000 are the number 23000|||23.000 và 23,000 đều là số 23000⟧
    return re.sub(r"(?<=\d)[.,](?=\d{3}\b)", "", text.lower())


def mark(task: Task, db: sqlite3.Connection, answer: str) -> list[str]:
    """⟦what is wrong; an empty list means: done|||những gì sai; danh sách rỗng nghĩa là xong việc⟧"""
    problems = []
    done = changes(db)
    if done not in task.want:
        problems.append(f"changed {done}, wanted {task.want}")
    for group in task.says:
        if not any(plain(word) in plain(answer) for word in group):
            problems.append(f"the answer does not say {group[0]}")
    return problems
