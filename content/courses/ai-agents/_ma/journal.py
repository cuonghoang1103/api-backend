"""⟦A diary of one run, written step by step, from which it can go on.|||Nhật ký của một lượt chạy, ghi từng bước, để từ đó chạy tiếp được.⟧"""

import json
import sqlite3
from dataclasses import asdict

from model import Call, History, Result, Turn

TABLE = """CREATE TABLE IF NOT EXISTS journal
    (run TEXT, n INT, kind TEXT, data TEXT, PRIMARY KEY (run, n))"""


class Journal:
    def __init__(self, db: sqlite3.Connection, run: str) -> None:
        self.db, self.run, self.known = db, run, 0
        db.execute(TABLE)

    def rows(self) -> list[tuple[str, dict]]:
        query = "SELECT kind, data FROM journal WHERE run = ? ORDER BY n"
        rows = [(k, json.loads(d)) for k, d in self.db.execute(query, [self.run])]
        self.known = len(rows)
        return rows

    def add(self, kind: str, data: dict) -> None:
        """⟦only added, never changed; the caller makes it final (commit)|||chỉ thêm, không bao giờ sửa; bên gọi chốt lại (commit)⟧"""
        # ⟦the step after the last one WE have read: a second program collides here|||bước sau bước cuối mà TA đã đọc: chương trình thứ hai sẽ va vào đây⟧
        row = [self.run, self.known, kind, json.dumps(data, ensure_ascii=False)]
        self.db.execute("INSERT INTO journal VALUES (?, ?, ?, ?)", row)
        self.known += 1

    def history(self) -> tuple[History, list[Call]]:
        """⟦what was said and seen, and the calls that still have no result|||những gì đã nói và đã thấy, và các lời gọi chưa có kết quả⟧"""
        history: History = []
        results: list[Result] = []
        for kind, data in self.rows():
            if kind == "job":
                history.append(data["text"])
            elif kind == "turn":
                calls = [Call(**call) for call in data.pop("calls")]
                history.append(Turn(calls=calls, **data))
                results = []
            elif kind == "result":
                results.append(Result(Call(**data.pop("call")), **data))
                if len(results) == len(history[-1].calls):
                    history.append(results)
        last = history[-1] if history else None
        if not isinstance(last, Turn):
            return history, []
        have = {result.call.id for result in results}
        return history, [call for call in last.calls if call.id not in have]


def plain(thing: Turn | Result) -> dict:
    return asdict(thing)
