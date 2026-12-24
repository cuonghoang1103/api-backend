"""⟦Limits for the whole night, over all runs, and a switch that stops everything.|||Trần cho cả đêm, tính qua mọi lượt chạy, và một công tắc dừng tất cả.⟧"""

import sqlite3
from pathlib import Path

from doors import Door, refuse
from turns import Call, Result
from world import TODAY

STOP = Path("STOP")


class Night:
    def __init__(self, path: str, most: dict[str, int]) -> None:
        self.db, self.most = sqlite3.connect(path), most
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS used"
            " (day TEXT, what TEXT, n INT, PRIMARY KEY (day, what))"
        )

    def take(self, what: str, n: int) -> bool:
        """⟦checks and counts in one step: only one run gets the last piece|||kiểm và đếm trong một bước: chỉ một lượt lấy được phần cuối⟧"""
        # ⟦a negative number would fill the pot up again|||số âm sẽ làm cái hũ đầy trở lại⟧
        if n <= 0 or n > self.most[what]:
            return False
        done = self.db.execute(
            "INSERT INTO used VALUES (?, ?, ?) ON CONFLICT (day, what)"
            " DO UPDATE SET n = n + excluded.n WHERE n + excluded.n <= ?",
            [TODAY, what, n, self.most[what]],
        )
        self.db.commit()
        return done.rowcount == 1


def counted(night: Night, use: Door) -> Door:
    def door(db: sqlite3.Connection, call: Call) -> Result:
        if STOP.exists():
            return refuse(call, "the night shift is switched off; answer now")
        if call.name == "request_refund":
            amount = call.arguments.get("amount")
            if not isinstance(amount, int) or not night.take("refunds", amount):
                return refuse(call, "tonight's money for refunds is used up")
        if call.name == "send_message" and not night.take("messages", 1):
            return refuse(call, "no more messages tonight")
        return use(db, call)

    return door
