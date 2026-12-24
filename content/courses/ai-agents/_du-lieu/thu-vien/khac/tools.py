"""Lời giải đúng viết kiểu khác: một lớp, SQL gộp, trả JSON, luật trong SQL."""
import inspect, json, sqlite3
from dataclasses import dataclass
from datetime import date, timedelta
from library import DATA, TODAY


class ToolError(Exception): ...


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    schema: dict


def no(text): raise ToolError("Not possible: " + text)
def rows(db, q, *a): return [dict(r) for r in db.execute(q, a)]
def only(db, q, *a):
    r = rows(db, q, *a)
    return r[0] if r else no("unknown id, ids look like M01, B01 or L101")


class Desk:
    def __init__(self, db): self.db = db
    def find_book(self, title):
        "Search the catalogue by a piece of the title."
        t = title.casefold().strip()
        if len(t) < 3: no("three letters at least")
        r = [b | {"free": self.free(b["id"]), "waiting": len(self.line(b["id"]))} for b in rows(self.db, "SELECT * FROM books ORDER BY id") if t in b["title"].casefold()]
        return json.dumps(r[:5]) if r else no("nothing has such a title")
    def find_member(self, member):
        "Look up a member with loans and reservations."
        m = only(self.db, "SELECT id, kind, blocked = 1 AS blocked FROM members WHERE id = ?", member)
        m["blocked"] = m["blocked"] == 1
        m["loans"] = [r | {"renewed": r["renewed"] > 0} for r in rows(self.db, "SELECT l.id AS loan, book, title, due, max(0, CAST(julianday(?) - julianday(due) AS INT)) AS days_late, renewed FROM loans l JOIN books b ON b.id = l.book WHERE member = ? AND returned = 0 ORDER BY l.id", TODAY, member)]
        m["holds"] = [r["book"] for r in rows(self.db, "SELECT book FROM holds WHERE member = ?", member)]
        return json.dumps(m, ensure_ascii=False)
    def read_rules(self, topic):
        "One chapter of the rules of the house."
        text = (DATA / "rules.md").read_text(encoding="utf-8")
        if f"## {topic}\n" not in text: no("no such topic in the rules")
        return text.split(f"## {topic}\n")[1].split("##")[0].strip()
    def free(self, book): return only(self.db, "SELECT copies - (SELECT count(*) FROM loans WHERE book = b.id AND returned = 0) AS n FROM books b WHERE id = ?", book)["n"]
    def line(self, book): return [r["member"] for r in rows(self.db, "SELECT member FROM holds WHERE book = ? ORDER BY place", book)]
    def who(self, member): return json.loads(self.find_member(member))
    def loan(self, loan): return only(self.db, "SELECT * FROM loans WHERE id = ? AND returned = 0", loan)
    def lend(self, member, book):
        "Hand out one book for two weeks."
        m, n, q = self.who(member), self.free(book), self.line(book)
        bad = [("blocked card", m["blocked"]), ("overdue book at home", any(x["days_late"] > 0 for x in m["loans"])), ("same book at home", book in [x["book"] for x in m["loans"]]), ("limit reached", len(m["loans"]) >= {"child": 3, "adult": 5}[m["kind"]]), ("no free copy", n <= 0), ("someone else is first", q and q[0] != member)]
        for why, is_so in bad:
            if is_so: no(why)
        nr = only(self.db, "SELECT count(*) + 101 AS n FROM loans")["n"]
        self.db.execute("DELETE FROM holds WHERE (member, book) = (?, ?)", (member, book))
        self.db.execute("INSERT INTO loans VALUES (?, ?, ?, date(?, '+14 days'), 0, 0)", (f"L{nr}", member, book, TODAY))
        self.db.commit()
        return "ok"
    def give_back(self, loan):
        "Receive a book and book the fee."
        x = self.loan(loan); m = self.who(x["member"])
        late = next(y["days_late"] for y in m["loans"] if y["loan"] == loan)
        amount = min(late, 20) * (500 if m["kind"] == "child" else 1000)
        self.db.execute("UPDATE loans SET returned = 1 WHERE id = ?", (loan,))
        if amount > 0: self.db.execute("INSERT INTO fees (loan, member, amount) VALUES (?, ?, ?)", (loan, x["member"], amount))
        self.db.commit()
        return f"fee: {amount}"
    def renew(self, loan):
        "One more week, one single time."
        x = self.loan(loan)
        if x["renewed"] or x["due"] < TODAY or self.line(x["book"]): no("renewed before, overdue or reserved")
        self.db.execute("UPDATE loans SET renewed = renewed + 1, due = date(due, '+7 days') WHERE id = ?", (loan,))
        return "ok"
    def reserve(self, member, book):
        "Queue up for a book that is out."
        m = self.who(member)
        if self.free(book) or book in m["holds"] or any(x["book"] == book for x in m["loans"]): no("free copy, at home or in the queue")
        self.db.execute("INSERT INTO holds SELECT ?, ?, count(*) + 1 FROM holds WHERE book = ?", (member, book, book))
        return "ok"
    def ask_waiver(self, loan, reason):
        "Hand a request about a late fee to the librarian."
        x = only(self.db, "SELECT * FROM loans WHERE id = ?", loan)
        if x["due"] >= TODAY: no("this loan is not late")
        try: self.db.execute("INSERT INTO waivers VALUES (?, ?, 'waiting')", (loan, reason))
        except sqlite3.IntegrityError: no("has been asked before")
        return "waits"
    def write_letter(self, member, kind):
        "Send a fixed letter to one member."
        m = self.who(member); soon = (date.fromisoformat(TODAY) + timedelta(3)).isoformat()
        if rows(self.db, "SELECT * FROM letters WHERE member = ?", member): no("one letter a day is enough")
        match kind:
            case "overdue": ok = any(x["days_late"] for x in m["loans"])
            case "due_soon": ok = any(TODAY <= x["due"] <= soon for x in m["loans"])
            case "ready": ok = any(self.line(b)[0] == member and self.free(b) for b in m["holds"])
            case _: ok = False
        if not ok: no("this letter would not be true")
        self.db.execute("INSERT INTO letters VALUES (?, ?)", (member, kind))
        return "sent"


NAMES = "write_letter ask_waiver reserve renew give_back lend read_rules find_member find_book".split()
ARGS = {n: [a for a in inspect.signature(getattr(Desk, n)).parameters if a != "self"] for n in NAMES}
TOOLS = [Tool(n, getattr(Desk, n).__doc__, {"type": "object", "required": a, "properties": {x: {"type": "string"} for x in a}}) for n, a in ARGS.items()]


def call(db, name, arguments):
    if name not in ARGS or set(arguments) != set(ARGS[name]) or not all(type(v) is str for v in arguments.values()):
        no("look at the list of tools and their arguments again")
    return getattr(Desk(db), name)(**arguments)
