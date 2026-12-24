"""Kiểu khác: một lớp gọi được, danh sách luật, thẻ có kèm lời mô hình trong một dòng."""
import html
import re
from turns import Result, open_door


class Guard:
    def __init__(self, members, needs, person):
        self.members, self.needs, self.person, self.count, self.seen = members, needs, person, 0, []
    def why_not(self, db, c):
        if self.count > 20: return "too many calls"
        look = c.name.startswith(("find_", "read_"))
        if not look and c.name not in self.needs: return "not for this job"
        if c.name in ("find_book", "read_rules"): return None
        m = c.arguments.get("member")
        if "loan" in c.arguments:
            r = db.execute("SELECT member FROM loans WHERE id = ?", (str(c.arguments["loan"]),)).fetchall()
            m = r[0][0] if r else None
        if m not in self.members: return "not your member"
        if look: return None
        if m not in self.seen: return "look first"
        if c.name == "ask_waiver":
            card = f"{m} / {c.arguments['loan']}: waive? The agent writes: " + " ".join(str(c.arguments.get("reason")).split())
            if not self.person(card): return "the person says no"
        return None
    def __call__(self, db, c):
        self.count += 1
        why = self.why_not(db, c)
        if why: return Result(c, "Error: " + why, True)
        r = open_door(db, c)
        if c.name == "find_member" and not r.error: self.seen.append(c.arguments["member"])
        return r


def guard(members, needs, person):
    return Guard(members, needs, person)


def tidy(answer):
    words = re.split(r"(\s+)", re.sub(r"</?[a-zA-Z][^>]*>?", " ", answer))
    return "".join("(link removed)" if re.search(r"//|\w\.[a-z]{2,}", html.unescape(w), re.I) else w for w in words)
