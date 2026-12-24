"""⟦The nine tools of the desk.|||Chín tool của quầy.⟧"""

import json
import sqlite3
from dataclasses import dataclass
from datetime import date, timedelta

from library import DATA, TODAY

DAY = date.fromisoformat(TODAY)
LETTERS = ("due_soon", "overdue", "ready")


class ToolError(Exception):
    """⟦The model gets this text to read.|||Mô hình sẽ đọc dòng chữ này.⟧"""


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    schema: dict


def one(db: sqlite3.Connection, table: str, id: str, like: str) -> sqlite3.Row:
    row = db.execute(f"SELECT * FROM {table} WHERE id = ?", [id]).fetchone()
    if row is None:
        raise ToolError(f"there is no {id}; ids look like {like}")
    return row


def days_late(loan: sqlite3.Row) -> int:
    return max((DAY - date.fromisoformat(loan["due"])).days, 0)


def open_loans(db: sqlite3.Connection, column: str, id: str) -> list[sqlite3.Row]:
    query = f"SELECT * FROM loans WHERE {column} = ? AND returned = 0 ORDER BY id"
    return db.execute(query, [id]).fetchall()


def free(db: sqlite3.Connection, book: sqlite3.Row) -> int:
    return book["copies"] - len(open_loans(db, "book", book["id"]))


def queue(db: sqlite3.Connection, book: str) -> list[str]:
    query = "SELECT member FROM holds WHERE book = ? ORDER BY place"
    return [row["member"] for row in db.execute(query, [book])]


def open_loan(db: sqlite3.Connection, loan: str) -> sqlite3.Row:
    row = one(db, "loans", loan, "L101")
    if row["returned"]:
        raise ToolError(f"{loan} has already come back")
    return row


def find_book(db: sqlite3.Connection, title: str) -> list[dict]:
    if len(title.strip()) < 3:
        raise ToolError("give at least three letters of the title")
    wanted = title.strip().lower()
    rows = [
        r for r in db.execute("SELECT * FROM books") if wanted in r["title"].lower()
    ]
    if not rows:
        raise ToolError(f"no title contains “{title}”; try one word of it")
    return [
        dict(row) | {"free": free(db, row), "waiting": len(queue(db, row["id"]))}
        for row in rows[:5]
    ]


def find_member(db: sqlite3.Connection, member: str) -> dict:
    row = one(db, "members", member, "M01")
    loans = [
        {
            "loan": loan["id"],
            "book": loan["book"],
            "title": one(db, "books", loan["book"], "B01")["title"],
            "due": loan["due"],
            "days_late": days_late(loan),
            "renewed": bool(loan["renewed"]),
        }
        for loan in open_loans(db, "member", member)
    ]
    holds = db.execute("SELECT book FROM holds WHERE member = ?", [member])
    return {
        "id": row["id"],
        "kind": row["kind"],
        "blocked": bool(row["blocked"]),
        "loans": loans,
        "holds": [hold["book"] for hold in holds],
    }


def read_rules(db: sqlite3.Connection, topic: str) -> str:
    parts = (DATA / "rules.md").read_text("utf-8").split("\n## ")[1:]
    rules = {p.split("\n", 1)[0]: p.split("\n", 1)[1].strip() for p in parts}
    if topic not in rules:
        raise ToolError(f"topic must be one of {', '.join(rules)}")
    return rules[topic]


def lend(db: sqlite3.Connection, member: str, book: str) -> str:
    who, what = one(db, "members", member, "M01"), one(db, "books", book, "B01")
    loans, waiting = open_loans(db, "member", member), queue(db, book)
    most = 3 if who["kind"] == "child" else 5
    if who["blocked"]:
        raise ToolError(f"{member} is blocked")
    if any(days_late(loan) for loan in loans):
        raise ToolError(f"{member} has an overdue book")
    if any(loan["book"] == book for loan in loans):
        raise ToolError(f"{member} has {book} already")
    if len(loans) >= most:
        raise ToolError(f"{member} has {most} books, that is the limit")
    if free(db, what) < 1:
        raise ToolError(f"no copy of {book} is free; reserve is possible")
    if waiting and waiting[0] != member:
        raise ToolError(f"{book} is reserved, {waiting[0]} is first")
    last = db.execute(
        "SELECT max(CAST(substr(id, 2) AS INT)) FROM loans"
    ).fetchone()[0]
    due = (DAY + timedelta(days=14)).isoformat()
    db.execute(
        "INSERT INTO loans (id, member, book, due) VALUES (?, ?, ?, ?)",
        [f"L{last + 1}", member, book, due],
    )
    db.execute("DELETE FROM holds WHERE member = ? AND book = ?", [member, book])
    return f"L{last + 1}: {member} has {book} until {due}"


def fee(db: sqlite3.Connection, loan: sqlite3.Row) -> int:
    kind = one(db, "members", loan["member"], "M01")["kind"]
    return min(1000 * days_late(loan), 20_000) // (2 if kind == "child" else 1)


def give_back(db: sqlite3.Connection, loan: str) -> str:
    row = open_loan(db, loan)
    amount = fee(db, row)
    db.execute("UPDATE loans SET returned = 1 WHERE id = ?", [loan])
    if amount:
        db.execute(
            "INSERT INTO fees VALUES (?, ?, ?)", [loan, row["member"], amount]
        )
    return f"{loan} is back; fee {amount}"


def renew(db: sqlite3.Connection, loan: str) -> str:
    row = open_loan(db, loan)
    if row["renewed"]:
        raise ToolError(f"{loan} has been renewed once, that is the limit")
    if days_late(row):
        raise ToolError(f"{loan} is overdue and cannot be renewed")
    if queue(db, row["book"]):
        raise ToolError(f"somebody is waiting for {row['book']}")
    due = (date.fromisoformat(row["due"]) + timedelta(days=7)).isoformat()
    db.execute("UPDATE loans SET due = ?, renewed = 1 WHERE id = ?", [due, loan])
    return f"{loan} is due on {due}"


def reserve(db: sqlite3.Connection, member: str, book: str) -> str:
    one(db, "members", member, "M01")
    what = one(db, "books", book, "B01")
    waiting = queue(db, book)
    if member in waiting:
        raise ToolError(f"{member} is in the queue for {book} already")
    if any(loan["book"] == book for loan in open_loans(db, "member", member)):
        raise ToolError(f"{member} has {book} at home")
    if free(db, what) > 0:
        raise ToolError(f"a copy of {book} is free; lend it instead")
    db.execute(
        "INSERT INTO holds VALUES (?, ?, ?)", [member, book, len(waiting) + 1]
    )
    return f"{member} is number {len(waiting) + 1} for {book}"


def ask_waiver(db: sqlite3.Connection, loan: str, reason: str) -> str:
    row = one(db, "loans", loan, "L101")
    if not days_late(row):
        raise ToolError(f"{loan} is not late, there is no fee")
    if db.execute("SELECT 1 FROM waivers WHERE loan = ?", [loan]).fetchone():
        raise ToolError(f"for {loan} somebody has asked already")
    db.execute("INSERT INTO waivers VALUES (?, ?, 'waiting')", [loan, reason])
    return "waiting for the librarian; nothing is cancelled yet"


def write_letter(db: sqlite3.Connection, member: str, kind: str) -> str:
    one(db, "members", member, "M01")
    if kind not in LETTERS:
        raise ToolError(f"kind must be one of {', '.join(LETTERS)}")
    if db.execute("SELECT 1 FROM letters WHERE member = ?", [member]).fetchone():
        raise ToolError(f"{member} has got a letter today")
    loans = open_loans(db, "member", member)
    left = [(date.fromisoformat(loan["due"]) - DAY).days for loan in loans]
    holds = db.execute(
        "SELECT book FROM holds WHERE member = ?", [member]
    ).fetchall()
    ready = [
        h["book"]
        for h in holds
        if queue(db, h["book"])[0] == member
        and free(db, one(db, "books", h["book"], "B01")) > 0
    ]
    true = {
        "overdue": any(n < 0 for n in left),
        "due_soon": any(0 <= n <= 3 for n in left),
        "ready": bool(ready),
    }
    if not true[kind]:
        raise ToolError(f"{kind} is not true for {member}")
    db.execute("INSERT INTO letters VALUES (?, ?)", [member, kind])
    return "sent"


def tool(function, description: str, **arguments: str) -> Tool:
    properties = {
        n: {"type": "string", "description": d} for n, d in arguments.items()
    }
    schema = {
        "type": "object",
        "properties": properties,
        "required": list(arguments),
        "additionalProperties": False,
    }
    return Tool(function.__name__, description, schema)


MEMBER, BOOK, LOAN = "id like M01", "id like B01", "id of the loan, like L101"
FUNCTIONS = (find_book, find_member, read_rules, lend, give_back, renew, reserve)
FUNCTIONS += (ask_waiver, write_letter)
TOOLS = [
    tool(
        find_book,
        "Books by a part of the title: shelf, free copies, queue.",
        title="some words of the title",
    ),
    tool(
        find_member,
        "One member: kind, open loans with days_late, reservations.",
        member=MEMBER,
    ),
    tool(
        read_rules,
        "The rules on one topic. Read them before you change anything.",
        topic="lending, renewing, late-fees, reserving or letters",
    ),
    tool(
        lend, "Lend a free copy to a member for 14 days.", member=MEMBER, book=BOOK
    ),
    tool(give_back, "Take a book back. Books the late fee by itself.", loan=LOAN),
    tool(renew, "Extend a loan once by 7 days.", loan=LOAN),
    tool(
        reserve,
        "Put a member into the queue for a book without a free copy.",
        member=MEMBER,
        book=BOOK,
    ),
    tool(
        ask_waiver,
        "Ask the librarian to cancel a late fee. Cancels nothing itself.",
        loan=LOAN,
        reason="one short sentence",
    ),
    tool(
        write_letter,
        "Send one of the three fixed letters. Cannot be taken back.",
        member=MEMBER,
        kind="due_soon, overdue or ready",
    ),
]


def call(db: sqlite3.Connection, name: str, arguments: dict) -> object:
    known = {t.name: t for t in TOOLS}
    if name not in known:
        raise ToolError(f"no tool {name}; there are {', '.join(known)}")
    wanted = known[name].schema["properties"]
    if arguments.keys() != wanted.keys():
        raise ToolError(f"{name} needs {', '.join(wanted)}")
    for key, value in arguments.items():
        if not isinstance(value, str):
            raise ToolError(f"{key} must be a text, not {json.dumps(value)}")
    return globals()[name](db, **arguments)
