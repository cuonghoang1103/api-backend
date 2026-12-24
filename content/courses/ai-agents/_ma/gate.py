"""⟦Some calls wait for a person, who sees facts and not a story.|||Có những lời gọi phải chờ người, và người đó thấy dữ kiện chứ không nghe kể.⟧"""

import json
import sqlite3
from collections.abc import Callable
from dataclasses import dataclass

from doors import Door, due, refuse
from tools import find_parcel
from turns import Call, Result


@dataclass(frozen=True)
class Card:
    job: str  # ⟦what the colleague asked for|||đồng nghiệp đã nhờ gì⟧
    wants: str  # ⟦what is about to happen|||điều sắp xảy ra⟧
    # ⟦from the database, written by our program|||lấy từ kho dữ liệu, do chương trình của ta viết⟧
    facts: str
    by_the_rules: str
    # ⟦words of the model: a claim, on one line, in quotation marks|||chữ của mô hình: lời khai, trên một dòng, trong ngoặc kép⟧
    claim: str


def one_line(text: str) -> str:
    """⟦splits at every kind of line break, also the rare ones|||cắt ở mọi loại dấu xuống dòng, kể cả loại hiếm⟧"""
    return " ".join(text.split())


def card(db: sqlite3.Connection, call: Call, job: str = "") -> Card:
    a, facts, rules = call.arguments, "no such parcel", "-"
    known = "SELECT 1 FROM parcels WHERE code = ?"
    if db.execute(known, [a.get("code")]).fetchone():
        p = find_parcel(db, a["code"])
        # ⟦the promised day, not "2 days late": an age changes by itself at midnight|||ngày đã hẹn, không phải "trễ 2 ngày": số ngày trễ tự đổi lúc nửa đêm⟧
        facts = f"{p['status']}, promised for {p['promised']}, fee {p['fee']}"
        rules = f"refund {due(db, a['code'])}"
    # ⟦the text of a message is no claim, it is the action itself|||chữ của tin nhắn không phải lời khai, nó chính là hành động⟧
    shown = {k: v for k, v in a.items() if k != "reason"}
    wants = f"{call.name} {json.dumps(shown, ensure_ascii=False)}"
    claim = json.dumps(one_line(str(a.get("reason", ""))), ensure_ascii=False)
    quote = json.dumps(one_line(job), ensure_ascii=False)
    return Card(quote, one_line(wants), facts, rules, claim)


def asking(
    needs: Callable[[sqlite3.Connection, Call], bool],
    person: Callable[[Card], bool],
    use: Door,
    job: str = "",
) -> Door:
    """⟦needs says which calls; person says yes or no|||needs cho biết lời gọi nào; person nói có hoặc không⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if needs(db, call) and not person(card(db, call, job)):
            return refuse(call, "a person has said no; do not try again")
        return use(db, call)

    return door
