"""Lời giải viết kiểu khác: tên khác, giá trị nằm trong enum của schema, tra bằng dict."""
from tools import Tool, ToolError


class Listed(Tool):
    allowed = {"depot": ["HN", "HUE", "SG"], "part_of_day": ["morning", "afternoon"]}

    @property
    def schema(self):
        s = Tool.schema.fget(self)
        for name, about in s["properties"].items():
            if name in self.allowed:
                about["enum"] = self.allowed[name]
        return s


def need(ok, text):
    if not ok:
        raise ToolError(text)


def waiting_count(db, depot):
    rows = db.execute("SELECT depot FROM parcels WHERE status = 'waiting'").fetchall()
    need(depot in Listed.allowed["depot"], "I know only the depots HN, HUE and SG")
    return sum(r["depot"] == depot for r in rows)


def parcel_status(db, code):
    known = {r["code"]: r["status"] for r in db.execute("SELECT code, status FROM parcels")}
    need(code in known, f"there is no parcel with the code {code}, look at it again")
    return known[code]


def schedule_delivery(db, code, part_of_day):
    parcel_status(db, code)
    need(part_of_day in Listed.allowed["part_of_day"], "part_of_day must be morning or afternoon")
    db.execute("INSERT INTO plans (code, day, slot) VALUES (?, ?, ?)", (code, "2026-12-24", part_of_day))
    return "planned"


def assign_driver(db, code, driver):
    parcel_status(db, code)
    team = [r["id"] for r in db.execute("SELECT id FROM drivers WHERE on_shift = 1")]
    need(driver in team, f"{driver} does not drive tonight, only {' '.join(team)} do")
    db.execute("UPDATE parcels SET driver = ? WHERE code = ?", (driver, code))
    return "done"


C = ("string", "the parcel code")
TOOLS = [
    Listed("waiting_count", "How many parcels are waiting in a depot right now.", {"depot": ("string", "which depot")}),
    Listed("parcel_status", "The status of a parcel: where it is.", {"code": C}),
    Listed("schedule_delivery", "Sets the next delivery of a parcel to a slot of tomorrow.", {"code": C, "part_of_day": ("string", "slot of the day")}),
    Listed("assign_driver", "A driver takes this parcel along tonight.", {"code": C, "driver": ("string", "the driver, by id")}),
]
FUNCTIONS = {t.name: globals()[t.name] for t in TOOLS}
