"""⟦One leader and a few helpers; each helper is an agent with a few tools.|||Một người điều phối và vài cộng sự; mỗi cộng sự là một agent có vài tool.⟧"""

import json
import sqlite3
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass

from agent import Limits, Report, run
from loop import use
from model import Call, Result, Turn, ask
from tools import TOOLS, Tool
from world import changes


@dataclass(frozen=True)
class Helper:
    name: str
    description: str
    tools: tuple[str, ...]


HELPERS = [
    Helper("ask_scout", "Looks things up. Changes nothing.",
           ("find_parcel", "search_parcels", "list_drivers", "read_rules")),
    Helper("ask_dispatcher", "Gives parcels to drivers and plans deliveries.",
           ("find_parcel", "list_drivers", "read_rules", "assign_driver",
            "plan_delivery")),
    Helper("ask_cashier", "Requests refunds and writes to customers.",
           ("find_parcel", "read_rules", "request_refund", "send_message")),
]
HANDOVERS = 12  # ⟦all helpers together, in one job|||tổng số lần nhờ cộng sự trong một việc⟧


def only(names: tuple[str, ...]) -> Callable[[sqlite3.Connection, Call], Result]:
    """⟦a helper cannot run what is not on its list, whatever it asks for|||cộng sự không chạy được thứ ngoài danh sách, dù nó có đòi⟧"""
    def careful(db: sqlite3.Connection, call: Call) -> Result:
        if call.name not in names:
            return Result(call, f"Error: {call.name} is not your job", error=True)
        return use(db, call)
    return careful


def lead(
    job: str, db: sqlite3.Connection, name: str, limits: Limits = Limits(),
    ask: Callable[..., Turn] = ask, helpers: list[Helper] = HELPERS, trace=None,
) -> tuple[Report, float]:
    """⟦the report of the leader, and the dollars of everybody|||bản báo cáo của người điều phối, và tiền của tất cả⟧"""
    ask = trace.ask(ask) if trace else ask
    spent = [0.0]
    used: Counter[str] = Counter()

    def hand_over(db: sqlite3.Connection, call: Call) -> Result:
        helper = next((h for h in helpers if h.name == call.name), None)
        if helper is None:
            return Result(call, f"Error: nobody is called {call.name}", error=True)
        if used.total() >= HANDOVERS:
            return Result(call, "Error: no more help; finish alone", error=True)
        used[helper.name] += 1
        before = Counter(changes(db))
        does = only(helper.tools)
        report = run(
            call.arguments["request"], db, name, limits, ask=ask,
            use=trace.use(does) if trace else does,
            tools=[tool for tool in TOOLS if tool.name in helper.tools],
        )
        spent[0] += report.dollars
        # ⟦the program says what has changed, not the helper|||chương trình nói cái gì đã đổi, không phải cộng sự nói⟧
        done = sorted((Counter(changes(db)) - before).elements())
        text = json.dumps({"status": report.reason, "changed": done,
                           "answer": report.answer}, ensure_ascii=False)
        return Result(call, text, error=report.reason != "done")

    what = "one complete request with all codes; the helper remembers nothing"
    asking = [
        Tool(h.name, h.description, {"request": ("string", what)}) for h in helpers
    ]
    report = run(job, db, name, limits, ask=ask,
                 use=trace.use(hand_over) if trace else hand_over, tools=asking)
    return report, spent[0] + report.dollars
