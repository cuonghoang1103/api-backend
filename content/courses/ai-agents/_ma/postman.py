"""⟦Carries messages out of the house, and never the same one twice.|||Mang tin nhắn ra khỏi nhà, không bao giờ mang một tin hai lần.⟧"""

import sqlite3


class Provider:
    """⟦a pretended SMS company with a memory of its own|||một công ty tin nhắn giả, có bộ nhớ riêng⟧"""

    def __init__(self, path: str, knows_keys: bool = True) -> None:
        self.db, self.knows_keys = sqlite3.connect(path), knows_keys
        self.db.execute("CREATE TABLE IF NOT EXISTS phones (key TEXT, code TEXT)")

    def send(self, key: str, code: str, text: str) -> str:
        known = "SELECT 1 FROM phones WHERE key = ?"
        if self.knows_keys and self.db.execute(known, [key]).fetchone():
            return "already sent"
        self.db.execute("INSERT INTO phones VALUES (?, ?)", [key, code])
        self.db.commit()
        return "sent"


def deliver(db: sqlite3.Connection, provider: Provider) -> None:
    db.execute("CREATE TABLE IF NOT EXISTS delivered (message INTEGER PRIMARY KEY)")
    waiting = db.execute(
        "SELECT rowid, code, text FROM messages"
        " WHERE rowid NOT IN (SELECT message FROM delivered)"
    ).fetchall()
    for number, code, text in waiting:
        # ⟦the key belongs to the message, not to this attempt|||khoá thuộc về tin nhắn, không thuộc về lần thử này⟧
        provider.send(f"night-23-12-message-{number}", code, text)
        db.execute("INSERT INTO delivered VALUES (?)", [number])
        db.commit()
