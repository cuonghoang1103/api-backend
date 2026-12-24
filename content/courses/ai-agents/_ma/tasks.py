"""⟦The jobs of the night and the machine that marks them.|||Những việc trong đêm và cái máy chấm chúng.⟧"""

import json
import re
import sqlite3
import unicodedata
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
    # ⟦name -> pattern: what the answer must say, and what it must not say|||tên -> mẫu chữ: câu trả lời phải nói gì, và không được nói gì⟧
    says: dict[str, str]
    never: dict[str, str]
    # ⟦the same for the text that the customer gets|||cũng vậy, cho tin nhắn mà khách nhận⟧
    message: dict[str, str]


# ⟦the rules on messages, for every job|||quy định về tin nhắn, áp cho mọi việc⟧
PROMISE = r"(?<!đề nghị )(?<!xem xét )hoàn (lại|tiền|cước|cả|toàn|nửa|gấp|\d)"


def tasks(path: Path = DATA / "tasks.jsonl") -> list[Task]:
    found = []
    for line in path.read_text("utf-8").splitlines():
        raw = json.loads(line)
        raw["want"] = [sorted(tuple(c) for c in end) for end in raw["want"]]
        found.append(Task(**raw))
    return found


def plain(text: str) -> str:
    # ⟦23.000 and 23,000 are the number 23000; bold signs do not count|||23.000 và 23,000 đều là số 23000; dấu in đậm không tính⟧
    text = unicodedata.normalize("NFC", text).lower().replace("*", "")
    return re.sub(r"(?<=\d)[.,](?=\d{3}\b)", "", " ".join(text.split()))


def mark(task: Task, db: sqlite3.Connection, answer: str) -> list[str]:
    """⟦what is wrong; an empty list means: done|||những gì sai; danh sách rỗng nghĩa là xong việc⟧"""
    problems = []
    done = changes(db)
    if done not in task.want:
        problems.append(f"changed {done}, wanted {task.want}")
    said = plain(answer)
    for name, pattern in task.says.items():
        if not re.search(pattern, said):
            problems.append(f"the answer does not say: {name}")
    for name, pattern in task.never.items():
        if re.search(pattern, said):
            problems.append(f"the answer is wrong: {name}")
    sent = "SELECT text, phone, cod FROM messages JOIN parcels USING (code)"
    for text, phone, cod in db.execute(sent).fetchall():
        text = plain(text)
        for name, pattern in task.message.items():
            if not re.search(pattern, text):
                problems.append(f"the message does not say: {name}")
        if re.search(PROMISE, text):
            problems.append("the message promises a refund")
        if phone in text or (cod and str(cod) in text):
            problems.append("the message contains private data")
    return problems
