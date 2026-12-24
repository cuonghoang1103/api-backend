"""⟦Everything the agent can do. What is not here, it cannot do.|||Tất cả những gì agent làm được. Không có ở đây thì nó không làm được.⟧"""

import sqlite3
from dataclasses import dataclass
from datetime import date, timedelta

from world import DATA, TODAY


class ToolError(Exception):
    """⟦a mistake that the model can repair: it gets the text to read|||lỗi mà mô hình sửa được: nó được đọc lời báo này⟧"""


def one(db: sqlite3.Connection, code: str) -> sqlite3.Row:
    row = db.execute("SELECT * FROM parcels WHERE code = ?", [code]).fetchone()
    if row is None:
        raise ToolError(f"no parcel {code}; codes look like SM-1001")
    return row


def find_parcel(db: sqlite3.Connection, code: str) -> dict:
    row = dict(one(db, code))
    # ⟦nobody on this shift needs the telephone number|||ca này không ai cần tới số điện thoại⟧
    del row["phone"]
    late = (date.fromisoformat(TODAY) - date.fromisoformat(row["promised"])).days
    if row["status"] == "delivered":
        late = 0  # ⟦it has arrived; nobody waits any more|||đã tới nơi; không còn ai phải đợi⟧
    return row | {"days_late": max(late, 0)}


def search_parcels(
    db: sqlite3.Connection, depot: str, status: str, min_days_late: int = 0
) -> dict:
    limit = (date.fromisoformat(TODAY) - timedelta(days=min_days_late)).isoformat()
    rows = db.execute(
        "SELECT code, district, weight_kg, promised, driver FROM parcels WHERE "
        "depot = ? AND status = ? AND (? = 0 OR promised <= ?) "
        "ORDER BY promised, code",
        [depot, status, min_days_late, limit],
    ).fetchall()
    return {"count": len(rows), "first_ten": [dict(row) for row in rows[:10]]}


def list_drivers(db: sqlite3.Connection, depot: str) -> list[dict]:
    rows = db.execute("SELECT * FROM drivers WHERE depot = ?", [depot]).fetchall()
    if not rows:
        raise ToolError("depot must be HN, HUE or SG")
    return [dict(row) for row in rows]


def read_rules(db: sqlite3.Connection, topic: str) -> str:
    parts = (DATA / "policy.md").read_text("utf-8").split("\n## ")[1:]
    rules = {
        part.split("\n", 1)[0]: part.split("\n", 1)[1].strip() for part in parts
    }
    if topic not in rules:
        raise ToolError(f"topic must be one of {', '.join(rules)}")
    return rules[topic]


def assign_driver(db: sqlite3.Connection, code: str, driver: str) -> str:
    parcel = one(db, code)
    who = db.execute("SELECT * FROM drivers WHERE id = ?", [driver]).fetchone()
    if who is None:
        raise ToolError(f"no driver {driver}; ask list_drivers")
    if parcel["status"] != "waiting":
        raise ToolError(
            f"{code} is {parcel['status']}, only waiting parcels can go"
        )
    if who["depot"] != parcel["depot"] or not who["on_shift"]:
        raise ToolError(f"{driver} is in another depot or not on shift tonight")
    if parcel["driver"] == driver:
        raise ToolError(f"{code} already goes with {driver}")
    if who["free_kg"] < parcel["weight_kg"]:
        raise ToolError(f"{driver} has only {who['free_kg']} kg free")
    # ⟦the driver who had it before gets the room back|||tài xế giữ đơn trước đó được trả lại chỗ trống⟧
    db.execute(
        "UPDATE drivers SET free_kg = free_kg + ? WHERE id = ?",
        [parcel["weight_kg"], parcel["driver"]],
    )
    db.execute("UPDATE parcels SET driver = ? WHERE code = ?", [driver, code])
    db.execute(
        "UPDATE drivers SET free_kg = free_kg - ? WHERE id = ?",
        [parcel["weight_kg"], driver],
    )
    return f"{code} goes with {driver}"


def plan_delivery(db: sqlite3.Connection, code: str, day: str, slot: str) -> str:
    parcel = one(db, code)
    if slot not in ("morning", "afternoon"):
        raise ToolError("slot must be morning or afternoon")
    first = date.fromisoformat(TODAY) + timedelta(days=1)
    try:
        wanted = date.fromisoformat(day)
    except ValueError:
        raise ToolError("day must look like 2026-12-24") from None
    if not first <= wanted <= first + timedelta(days=2):
        raise ToolError(f"day must be from {first} to {first + timedelta(days=2)}")
    if parcel["status"] != "waiting" or parcel["tries"] >= 3:
        raise ToolError(
            f"{code}: {parcel['status']}, {parcel['tries']} tries; no plan"
        )
    db.execute("INSERT INTO plans VALUES (?, ?, ?)", [code, day, slot])
    return f"{code}: {day}, {slot}"


def send_message(db: sqlite3.Connection, code: str, text: str) -> str:
    one(db, code)
    if not 10 <= len(text) <= 300:
        raise ToolError("the text must have 10 to 300 characters")
    if db.execute("SELECT 1 FROM messages WHERE code = ?", [code]).fetchone():
        raise ToolError(f"{code} has already got its message tonight")
    db.execute("INSERT INTO messages (code, text) VALUES (?, ?)", [code, text])
    return "sent"


def request_refund(
    db: sqlite3.Connection, code: str, amount: int, reason: str
) -> str:
    parcel = one(db, code)
    if not 0 < amount <= parcel["fee"]:
        raise ToolError(f"amount must be between 1 and the fee, {parcel['fee']}")
    db.execute(
        "INSERT INTO refunds VALUES (?, ?, ?, 'waiting')", [code, amount, reason]
    )
    return "waiting for the manager of the morning shift; nothing is paid yet"


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    # ⟦name of the argument: (type, description)|||tên tham số: (kiểu, mô tả)⟧
    arguments: dict[str, tuple[str, str]]
    optional: tuple[str, ...] = ()

    @property
    def schema(self) -> dict:
        return {
            "type": "object",
            "properties": {
                name: {"type": kind, "description": text}
                for name, (kind, text) in self.arguments.items()
            },
            "required": [
                name for name in self.arguments if name not in self.optional
            ],
            "additionalProperties": False,
        }


CODE = ("string", "code of the parcel, like SM-1001")
DEPOT = ("string", "HN, HUE or SG")
TOOLS = [
    Tool(
        "find_parcel",
        "Everything about one parcel, with days_late.",
        {"code": CODE},
    ),
    Tool(
        "search_parcels",
        "Count the parcels of a depot with a status and show the first ten, "
        "the oldest promise first.",
        {
            "depot": DEPOT,
            "status": ("string", "waiting, on_truck, delivered, returned or lost"),
            "min_days_late": (
                "integer",
                "only parcels at least this many days late",
            ),
        },
        optional=("min_days_late",),
    ),
    Tool(
        "list_drivers",
        "The drivers of a depot: on_shift tonight (1 or 0) and free_kg.",
        {"depot": DEPOT},
    ),
    Tool(
        "read_rules",
        "The company rules on one topic. Read them before you change anything.",
        {"topic": ("string", "giao-lai, xep-tai-xe, hoan-tien or tin-nhan")},
    ),
    Tool(
        "assign_driver",
        "Give a waiting parcel to a driver of the same depot for tonight.",
        {"code": CODE, "driver": ("string", "id of the driver, like D01")},
    ),
    Tool(
        "plan_delivery",
        "Plan the next delivery of a waiting parcel. Look at its note first.",
        {
            "code": CODE,
            "day": ("string", "a day like 2026-12-24"),
            "slot": ("string", "morning or afternoon"),
        },
    ),
    Tool(
        "send_message",
        "Send one short text in Vietnamese to the receiver of a parcel. "
        "It cannot be taken back.",
        {"code": CODE, "text": ("string", "the text, 10 to 300 characters")},
    ),
    Tool(
        "request_refund",
        "Ask the manager for a refund of the fee. This pays nothing yet.",
        {
            "code": CODE,
            "amount": ("integer", "in dong"),
            "reason": ("string", "one sentence"),
        },
    ),
]
FUNCTIONS = {
    tool.name: globals()[tool.name] for tool in TOOLS
}  # ⟦the list is the permission|||danh sách này chính là quyền⟧


def call(db: sqlite3.Connection, name: str, arguments: dict) -> object:
    tool = next((tool for tool in TOOLS if tool.name == name), None)
    if tool is None:
        raise ToolError(f"no tool {name}; there are {', '.join(FUNCTIONS)}")
    wanted, given = set(tool.schema["required"]), set(arguments)
    if not wanted <= given <= set(tool.arguments):
        raise ToolError(f"{name} needs {', '.join(tool.arguments)}")
    kinds = {"string": str, "integer": int}
    for key, value in arguments.items():
        if type(value) is not kinds[tool.arguments[key][0]]:
            raise ToolError(f"{key} must be of type {tool.arguments[key][0]}")
    return FUNCTIONS[name](db, **arguments)
