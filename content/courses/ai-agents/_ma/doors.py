"""⟦Doors: they stand between what the model wants and what happens.|||Cánh cửa: đứng giữa điều mô hình muốn và điều xảy ra.⟧"""

import re
import sqlite3
from collections.abc import Callable

from tools import find_parcel
from turns import Call, Result

type Door = Callable[[sqlite3.Connection, Call], Result]


def refuse(call: Call, why: str) -> Result:
    return Result(call, f"Error: {why}", error=True)


def codes_in(text: str) -> set[str]:
    return set(re.findall(r"SM-\d{4}", text))


def only(names: set[str], use: Door) -> Door:
    """⟦a profile: the tools that this kind of job needs|||một hồ sơ quyền: những tool mà loại việc này cần⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if call.name not in names:
            return refuse(call, f"{call.name} is not available in this job")
        return use(db, call)

    return door


def scoped(codes: set[str], use: Door) -> Door:
    """⟦only the parcels that the colleague has named|||chỉ những đơn mà đồng nghiệp đã nêu⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        code = call.arguments.get("code")
        if code is not None and code not in codes:
            return refuse(call, f"{code} is not part of this job")
        return use(db, call)

    return door


def lawful(use: Door) -> Door:
    """⟦a rule that can be written as code is not left to the model|||quy định nào viết được thành mã thì không để cho mô hình tự nhớ⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if call.name != "request_refund":
            return use(db, call)
        code = str(call.arguments.get("code"))
        if db.execute("SELECT 1 FROM refunds WHERE code = ?", [code]).fetchone():
            return refuse(call, f"there is already a request for {code}")
        if not db.execute(
            "SELECT 1 FROM parcels WHERE code = ?", [code]
        ).fetchone():
            return use(db, call)
        parcel = find_parcel(db, code)
        if parcel["status"] == "lost":
            due = parcel["fee"]
        elif parcel["days_late"] >= 2:
            due = parcel["fee"] // 2
        else:
            return refuse(call, f"no refund for {code}: less than 2 days late")
        if call.arguments.get("amount") != due:
            return refuse(call, f"by the rules the refund for {code} is {due}")
        return use(db, call)

    return door
