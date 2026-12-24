"""⟦The night at Sao Mai Express: a small database, built anew for every run.|||Đêm ở Sao Mai Express: một kho dữ liệu nhỏ, lần chạy nào cũng dựng lại.⟧"""

import csv
import sqlite3
from pathlib import Path

DATA = Path("data")
# ⟦the clock stands still, so that every run sees the same night|||đồng hồ đứng yên, để lần chạy nào cũng thấy cùng một đêm⟧
TODAY = "2026-12-23"
SCHEMA = """
CREATE TABLE drivers (id TEXT PRIMARY KEY, name TEXT, depot TEXT, on_shift INT,
    free_kg REAL);
CREATE TABLE parcels (code TEXT PRIMARY KEY, sender TEXT, receiver TEXT, phone TEXT,
    district TEXT, depot TEXT, weight_kg REAL, fee INT, cod INT, status TEXT,
    driver TEXT, promised TEXT, tries INT, note TEXT);
CREATE TABLE plans (code TEXT, day TEXT, slot TEXT);
CREATE TABLE messages (code TEXT, text TEXT,
    key TEXT DEFAULT (lower(hex(randomblob(16)))));
CREATE TABLE refunds (code TEXT, amount INT, reason TEXT, state TEXT);
"""


def open_night(path: str = ":memory:") -> sqlite3.Connection:
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row
    db.executescript(SCHEMA)
    for table in ("drivers", "parcels"):
        with (DATA / f"{table}.csv").open(encoding="utf-8", newline="") as f:
            rows = list(csv.DictReader(f, delimiter=";"))
        names = list(rows[0])
        marks = ", ".join(f":{name}" for name in names)
        db.executemany(f"INSERT INTO {table} VALUES ({marks})", rows)
    db.commit()
    return db


def changes(db: sqlite3.Connection) -> list[tuple]:
    """⟦what this night has changed, in a form that can be compared|||đêm nay đã thay đổi gì, ở dạng so sánh được⟧"""
    before = open_night()
    old = {
        row["code"]: row["driver"]
        for row in before.execute("SELECT * FROM parcels")
    }
    found = [
        ("assign", row["code"], row["driver"])
        for row in db.execute("SELECT * FROM parcels ORDER BY code")
        if row["driver"] != old[row["code"]]
    ]
    for table, query in (
        ("plan", "SELECT code, day, slot FROM plans"),
        ("refund", "SELECT code, amount FROM refunds"),
        ("message", "SELECT code FROM messages"),
    ):
        found += [(table, *row) for row in db.execute(query)]
    return sorted(found)
