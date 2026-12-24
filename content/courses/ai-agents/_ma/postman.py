"""⟦Carries messages out of the house, and never the same one twice, if the other|||Mang tin nhắn ra khỏi nhà, không bao giờ mang một tin hai lần, với điều kiện⟧
⟦side remembers the keys.|||bên kia nhớ khoá.⟧"""

import sqlite3

MOST_TRIES = 5


class Provider:
    """⟦a pretended SMS company with a memory of its own|||một công ty tin nhắn giả, có bộ nhớ riêng⟧"""

    def __init__(self, path: str, knows_keys: bool = True) -> None:
        self.db, self.knows_keys = sqlite3.connect(path), knows_keys
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS phones (key TEXT UNIQUE, code TEXT)"
        )

    def send(self, key: str, code: str, text: str) -> str:
        # ⟦one single step: whoever looks first and writes later is too late|||chỉ một bước: ai xem trước rồi mới ghi thì đã muộn⟧
        done = self.db.execute(
            "INSERT OR IGNORE INTO phones VALUES (?, ?)",
            [key if self.knows_keys else None, code],
        )
        self.db.commit()
        return "sent" if done.rowcount else "already sent"


def deliver(db: sqlite3.Connection, provider: Provider) -> None:
    db.execute("CREATE TABLE IF NOT EXISTS delivered (key TEXT PRIMARY KEY)")
    db.execute("CREATE TABLE IF NOT EXISTS trouble (key TEXT, problem TEXT)")
    # ⟦the key was born with the message, in the same commit (world.py)|||khoá sinh ra cùng tin nhắn, trong cùng một commit (world.py)⟧
    waiting = db.execute(
        "SELECT key, code, text FROM messages"
        " WHERE key NOT IN (SELECT key FROM delivered) AND ? >"
        " (SELECT count(*) FROM trouble WHERE trouble.key = messages.key)",
        [MOST_TRIES],
    ).fetchall()
    for key, code, text in waiting:
        try:
            provider.send(key, code, text)
        except Exception as e:
            # ⟦one bad message does not hold up the others; after five, a person|||một tin hỏng không cản các tin khác; sau năm lần thì giao cho người⟧
            db.execute("INSERT INTO trouble VALUES (?, ?)", [key, str(e)])
        else:
            db.execute("INSERT OR IGNORE INTO delivered VALUES (?)", [key])
        db.commit()
