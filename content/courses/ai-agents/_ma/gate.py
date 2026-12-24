"""⟦Some calls wait for a person, who sees facts and not a story.|||Có những lời gọi phải chờ người, và người đó thấy dữ kiện chứ không nghe kể.⟧"""

import sqlite3
from collections.abc import Callable
from dataclasses import dataclass

from doors import Door, refuse
from tools import find_parcel
from turns import Call, Result


@dataclass(frozen=True)
class Card:
    what: str
    # ⟦from the database, written by our program|||lấy từ kho dữ liệu, do chương trình của ta viết⟧
    facts: str
    # ⟦words of the model: a claim, and shown as one|||chữ của mô hình: một lời nói, và được trình bày đúng như vậy⟧
    claim: str


def card(db: sqlite3.Connection, call: Call) -> Card:
    known = db.execute(
        "SELECT 1 FROM parcels WHERE code = ?", [call.arguments.get("code")]
    ).fetchone()
    facts = "no such parcel"
    if known:
        p = find_parcel(db, call.arguments["code"])
        facts = f"{p['status']}, {p['days_late']} days late, fee {p['fee']}"
    claims = [
        str(call.arguments[k]) for k in ("reason", "text") if k in call.arguments
    ]
    rest = {k: v for k, v in call.arguments.items() if k not in ("reason", "text")}
    return Card(f"{call.name} {rest}", facts, " ".join(claims))


def asking(
    needs: Callable[[sqlite3.Connection, Call], bool],
    person: Callable[[Card], bool],
    use: Door,
) -> Door:
    """⟦needs says which calls; person says yes or no|||needs cho biết lời gọi nào; person nói có hoặc không⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if needs(db, call) and not person(card(db, call)):
            return refuse(call, "a person has said no; do not try again")
        return use(db, call)

    return door
