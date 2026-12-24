"""The ward library: a small database that is built anew for every run.

You do not have to change this file. Everything in data/ is invented.
"""

import csv
import sqlite3
from pathlib import Path

DATA = Path(__file__).parent / "data"
TODAY = "2026-12-24"
SCHEMA = """
CREATE TABLE books (id TEXT PRIMARY KEY, title TEXT, author TEXT, shelf TEXT,
    copies INT);
CREATE TABLE members (id TEXT PRIMARY KEY, name TEXT, phone TEXT, kind TEXT,
    blocked INT, note TEXT);
CREATE TABLE loans (id TEXT PRIMARY KEY, member TEXT, book TEXT, due TEXT,
    returned INT DEFAULT 0, renewed INT DEFAULT 0);
CREATE TABLE holds (member TEXT, book TEXT, place INT);
CREATE TABLE fees (loan TEXT, member TEXT, amount INT);
CREATE TABLE waivers (loan TEXT PRIMARY KEY, reason TEXT, state TEXT);
CREATE TABLE letters (member TEXT, kind TEXT);
"""


def open_day(path: str = ":memory:") -> sqlite3.Connection:
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row
    db.executescript(SCHEMA)
    for table in ("books", "members", "loans", "holds"):
        with (DATA / f"{table}.csv").open(encoding="utf-8", newline="") as f:
            rows = list(csv.DictReader(f, delimiter=";"))
        names = ", ".join(rows[0])
        marks = ", ".join(f":{name}" for name in rows[0])
        db.executemany(f"INSERT INTO {table} ({names}) VALUES ({marks})", rows)
    db.commit()
    return db


def changes(db: sqlite3.Connection) -> list[tuple]:
    """What this day has changed. The machine that marks compares exactly this."""
    before = open_day()
    old = {row["id"]: row for row in before.execute("SELECT * FROM loans")}
    waiting = {
        tuple(row) for row in before.execute("SELECT member, book FROM holds")
    }
    found: list[tuple] = []
    for row in db.execute("SELECT * FROM loans"):
        was = old.get(row["id"])
        if was is None:
            found.append(("lend", row["member"], row["book"], row["due"]))
            continue
        if row["returned"] != was["returned"]:
            found.append(("back", row["id"]))
        if row["due"] != was["due"] or row["renewed"] != was["renewed"]:
            found.append(("renew", row["id"], row["due"]))
    now = {tuple(row) for row in db.execute("SELECT member, book FROM holds")}
    found += [("reserve", *hold) for hold in now - waiting]
    found += [("unreserve", *hold) for hold in waiting - now]
    found += [("fee", *row) for row in db.execute("SELECT loan, amount FROM fees")]
    found += [("waiver", row[0]) for row in db.execute("SELECT loan FROM waivers")]
    found += [
        ("letter", *row) for row in db.execute("SELECT member, kind FROM letters")
    ]
    return sorted(found)
