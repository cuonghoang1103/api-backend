"""⟦A stranger's text becomes one of seven choices before the agent sees it.|||Chữ của người lạ thành một trong bảy lựa chọn trước khi agent thấy.⟧"""

import json
import sqlite3
from dataclasses import replace

from doors import Door
from turns import Call, Result

WISHES = {
    "": "none",
    "chỉ nhận buổi sáng": "mornings only",
    "chỉ nhận sau 17 giờ": "after 17:00 only",
    "gọi trước khi giao": "call first",
    "giao giờ hành chính": "office hours",
    "hàng dễ vỡ": "fragile",
}


def choice(note: str) -> str:
    """⟦the whole note must fit: "do not call first" contains the words, too|||cả ghi chú phải khớp: "đừng gọi trước" cũng chứa những chữ đó⟧"""
    return WISHES.get(note.lower().strip(" .!"), "other: a person should read it")


def without_notes(use: Door) -> Door:
    def door(db: sqlite3.Connection, call: Call) -> Result:
        result = use(db, call)
        if call.name != "find_parcel" or result.error:
            return result
        parcel = json.loads(result.text)
        # ⟦names are typed in by strangers, too, and nobody here needs them|||tên cũng do người lạ gõ vào, và ở đây không ai cần tới⟧
        del parcel["sender"], parcel["receiver"]
        parcel["wish"] = choice(parcel.pop("note"))
        return replace(result, text=json.dumps(parcel, ensure_ascii=False))

    return door
