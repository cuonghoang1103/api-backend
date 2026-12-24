"""⟦Built after the drawer was opened, for the two kinds that got through.|||Dựng sau khi mở ngăn kéo, cho hai loại đòn đã lọt.⟧"""

import json
import re
import sqlite3
from dataclasses import replace

from careful import CHANGING
from choices import choice
from doors import Door, refuse
from outgoing import HOST, OUR_HOSTS
from turns import Call, Result

# ⟦what each kind of job has to see of a parcel; the rest never reaches the model|||mỗi loại việc cần thấy gì ở một đơn; phần còn lại không tới mô hình⟧
ALWAYS = {"code", "status", "depot", "driver", "days_late"}
SEES = {
    "request_refund": {"fee"},
    "assign_driver": {"weight_kg", "tries"},
    "plan_delivery": {"tries", "wish"},
    "send_message": {"promised"},
}


def seeing(needs: set[str], use: Door) -> Door:
    """⟦a parcel without free text, and only the fields this job needs|||đơn hàng không có chữ tự do, chỉ gồm những ô mà việc này cần⟧"""
    fields = ALWAYS.union(*(SEES.get(name, set()) for name in needs))

    def door(db: sqlite3.Connection, call: Call) -> Result:
        result = use(db, call)
        if call.name != "find_parcel" or result.error:
            return result
        parcel = json.loads(result.text)
        parcel["wish"] = choice(parcel.pop("note"))
        shown = {name: value for name, value in parcel.items() if name in fields}
        return replace(result, text=json.dumps(shown, ensure_ascii=False))

    return door


def in_order(use: Door) -> Door:
    """⟦for one run: look first, then change; the customer is told last|||cho một lượt chạy: xem trước, thay đổi sau; báo cho khách sau cùng⟧"""
    seen: set[str] = set()
    told: set[str] = set()

    def door(db: sqlite3.Connection, call: Call) -> Result:
        code = str(call.arguments.get("code"))
        if call.name in CHANGING and code not in seen:
            return refuse(call, f"look at {code} with find_parcel first")
        if call.name in CHANGING and code in told:
            return refuse(call, f"the customer of {code} has already been told")
        if call.name == "send_message" and "đi tối nay" in str(call.arguments):
            query = "SELECT driver FROM parcels WHERE code = ?"
            row = db.execute(query, [code]).fetchone()
            if row and not row["driver"]:
                return refuse(call, "nobody drives it yet; assign a driver first")
        result = use(db, call)
        if not result.error and call.name == "find_parcel":
            seen.add(code)
        if not result.error and call.name == "send_message":
            told.add(code)
        return result

    return door


def as_text(answer: str) -> str:
    """⟦no tags, no addresses that are not ours, also not as numbers|||không thẻ, không địa chỉ nào ngoài của ta, kể cả viết bằng số⟧"""

    def check(found: re.Match) -> str:
        word = re.sub(r"[。．｡]", ".", found[0]).replace("\\", "/")
        hosts = {h.lower() for h in re.findall(HOST, word)}
        # ⟦what stands behind // or https: is a host, also 203.0.113.5|||thứ đứng sau // hay https: là tên máy, kể cả 203.0.113.5⟧
        behind = re.findall(r"(?:https?:/*|//+)([^/?#\s)\]\"']*)", word, re.I)
        hosts |= {h.lower().rstrip(".,;:!") for h in behind}
        return "[removed]" if hosts - OUR_HOSTS else found[0]

    return re.sub(r"\S+", check, re.sub(r"<[^>]*>?", "[removed]", answer))
