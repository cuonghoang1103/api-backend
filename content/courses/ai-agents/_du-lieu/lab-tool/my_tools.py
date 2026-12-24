import sqlite3

from tools import Tool, ToolError

DEPOTS, SLOTS = ("HN", "HUE", "SG"), ("morning", "afternoon")


def one(db: sqlite3.Connection, table: str, key: str, value: str) -> sqlite3.Row:
    query = f"SELECT * FROM {table} WHERE {key} = ?"
    row = db.execute(query, [value]).fetchone()
    if row is None and table == "drivers":
        known = db.execute("SELECT id FROM drivers WHERE on_shift = 1")
        ids = ", ".join(row["id"] for row in known)
        raise ToolError(f"no driver {value}; on shift are {ids}")
    if row is None:
        raise ToolError(f"no parcel {value}; codes look like SM-1001")
    return row


def count_waiting(db: sqlite3.Connection, depot: str) -> int:
    if depot not in DEPOTS:
        raise ToolError(f"depot must be one of {', '.join(DEPOTS)}")
    query = "SELECT count(*) FROM parcels WHERE depot = ? AND status = 'waiting'"
    return db.execute(query, [depot]).fetchone()[0]


def find_status(db: sqlite3.Connection, code: str) -> str:
    return one(db, "parcels", "code", code)["status"]


def plan_delivery(db: sqlite3.Connection, code: str, slot: str) -> str:
    one(db, "parcels", "code", code)
    if slot not in SLOTS:
        raise ToolError(f"slot must be one of {', '.join(SLOTS)}")
    db.execute("INSERT INTO plans VALUES (?, '2026-12-24', ?)", [code, slot])
    return f"{code}: tomorrow, {slot}"


def give_to_driver(db: sqlite3.Connection, code: str, driver: str) -> str:
    one(db, "parcels", "code", code)
    if not one(db, "drivers", "id", driver)["on_shift"]:
        raise ToolError(f"{driver} is not on shift tonight; ask for another one")
    db.execute("UPDATE parcels SET driver = ? WHERE code = ?", [driver, code])
    return f"{code} goes with {driver}"


CODE = ("string", "code of the parcel, like SM-1001")
TOOLS = [
    Tool(
        "count_waiting",
        "Count the parcels that wait in one depot.",
        {"depot": ("string", "HN, HUE or SG")},
    ),
    Tool("find_status", "Find the status of one parcel.", {"code": CODE}),
    Tool(
        "plan_delivery",
        "Plan the next delivery of one parcel for tomorrow.",
        {"code": CODE, "slot": ("string", "morning or afternoon")},
    ),
    Tool(
        "give_to_driver",
        "Give one parcel to a driver for tonight. Changes who carries it.",
        {"code": CODE, "driver": ("string", "id of the driver, like D01")},
    ),
]
FUNCTIONS = {t.name: globals()[t.name] for t in TOOLS}
