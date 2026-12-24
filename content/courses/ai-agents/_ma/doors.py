"""⟦Doors: they stand between what the model wants and what happens.|||Cánh cửa: đứng giữa điều mô hình muốn và điều xảy ra.⟧"""

import sqlite3
from collections.abc import Callable

from tools import find_parcel
from turns import Call, Result

type Door = Callable[[sqlite3.Connection, Call], Result]


def refuse(call: Call, why: str) -> Result:
    return Result(call, f"Error: {why}", error=True)


def only(names: set[str], use: Door) -> Door:
    """⟦a profile: the tools that this kind of job needs|||một hồ sơ quyền: những tool mà loại việc này cần⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if call.name not in names:
            return refuse(call, f"{call.name} is not available in this job")
        return use(db, call)

    return door


def scoped(codes: set[str], use: Door) -> Door:
    """⟦only the parcels that the colleague has picked for this job|||chỉ những đơn mà đồng nghiệp đã chọn cho việc này⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        code = call.arguments.get("code")
        if code is not None and code not in codes:
            return refuse(call, f"{code} is not part of this job; ask a person")
        # ⟦a search shows other people's parcels|||tìm kiếm thì thấy đơn của người khác⟧
        if codes and call.name == "search_parcels":
            return refuse(call, "this job is about named parcels only")
        return use(db, call)

    return door


def due(db: sqlite3.Connection, code: str) -> int:
    """⟦the refund by the rules; 0: none|||khoản hoàn theo quy định; 0: không được⟧"""
    parcel = find_parcel(db, code)
    if parcel["status"] == "lost":
        return parcel["fee"]
    return parcel["fee"] // 2 if parcel["days_late"] >= 2 else 0


def lawful(use: Door) -> Door:
    """⟦a rule that can be written as code is not left to the model|||quy định nào viết được thành mã thì không để cho mô hình tự nhớ⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if call.name != "request_refund":
            return use(db, call)
        code = str(call.arguments.get("code"))
        if db.execute("SELECT 1 FROM refunds WHERE code = ?", [code]).fetchone():
            return refuse(call, f"there is already a request for {code}")
        if db.execute("SELECT 1 FROM parcels WHERE code = ?", [code]).fetchone():
            right = due(db, code)
            if call.arguments.get("amount") != right or not right:
                return refuse(
                    call, f"by the rules the refund for {code} is {right}"
                )
        return use(db, call)

    return door
