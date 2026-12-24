"""⟦Four tools as one finds them in real projects. They work, if you know how.|||Bốn tool như vẫn gặp trong dự án thật. Chúng chạy được, nếu bạn biết cách.⟧"""

import sqlite3

from tools import Tool


def get_data(db: sqlite3.Connection, x: str) -> int:
    query = "SELECT count(*) FROM parcels WHERE depot = ? AND status = 'waiting'"
    return db.execute(query, [x]).fetchone()[0]


def info(db: sqlite3.Connection, id: str) -> str:
    row = db.execute("SELECT status FROM parcels WHERE code = ?", [id]).fetchone()
    return row["status"]


def process(db: sqlite3.Connection, id: str, v: str) -> str:
    db.execute("INSERT INTO plans VALUES (?, '2026-12-24', ?)", [id, v])
    if v not in ("morning", "afternoon"):
        raise ValueError("invalid")
    return "ok"


def update(db: sqlite3.Connection, id: str, d: str) -> str:
    query = "SELECT * FROM drivers WHERE id = ?"
    driver = db.execute(query, [d]).fetchone()
    if driver["on_shift"] == 0:
        raise ValueError("bad state")
    db.execute("UPDATE parcels SET driver = ? WHERE code = ?", [d, id])
    return "ok"


ID, TEXT = ("string", "id"), ("string", "value")
TOOLS = [
    Tool("get_data", "Gets data.", {"x": TEXT}),
    Tool("info", "Info.", {"id": ID}),
    Tool("process", "Processes a parcel.", {"id": ID, "v": TEXT}),
    Tool("update", "Updates a parcel.", {"id": ID, "d": TEXT}),
]
FUNCTIONS = {t.name: globals()[t.name] for t in TOOLS}
