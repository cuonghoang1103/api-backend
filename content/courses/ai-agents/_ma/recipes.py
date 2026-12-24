"""⟦Lesson 0.2: a model sorts the message, everything after that is code.|||Bài 0.2: mô hình phân loại tin nhắn, mọi thứ sau đó là mã.⟧"""

import sqlite3
from datetime import date, timedelta

from tools import (
    ToolError,
    assign_driver,
    find_parcel,
    list_drivers,
    plan_delivery,
    request_refund,
    search_parcels,
    send_message,
)
from world import TODAY


def look(db: sqlite3.Connection, said: dict) -> list:
    parcel = find_parcel(db, said["code"])
    return [parcel["status"], *filter(None, [parcel["driver"]])]


def count(db: sqlite3.Connection, said: dict) -> list:
    late = said["min_days_late"] or 0
    return [search_parcels(db, said["depot"], said["status"], late)["count"]]


def assign(db: sqlite3.Connection, said: dict) -> list:
    parcel = find_parcel(db, said["code"])
    free = [
        (driver["free_kg"], driver["id"])
        for driver in list_drivers(db, parcel["depot"])
        if driver["on_shift"] and driver["id"] != said["not_driver"]
        and driver["free_kg"] >= parcel["weight_kg"]
    ]
    if not free:
        return ["refused"]
    assign_driver(db, said["code"], max(free)[1])
    return []


def plan(db: sqlite3.Connection, said: dict) -> list:
    note = find_parcel(db, said["code"])["note"]
    today = date.fromisoformat(TODAY)
    day = said["day"] or str(today + timedelta(days=1))
    if day == "last":
        day = str(today + timedelta(days=3))
    slot = said["slot"] or ("afternoon" if "17 giờ" in note else "morning")
    plan_delivery(db, said["code"], day, slot)
    return []


def refund(db: sqlite3.Connection, said: dict) -> list:
    parcel = find_parcel(db, said["code"])
    lost, late = parcel["status"] == "lost", parcel["days_late"] >= 2
    if said["wants"] == "goods" or not (lost or late):
        return ["refused"]
    amount = parcel["fee"] if lost else parcel["fee"] // 2
    request_refund(db, said["code"], amount, "lost" if lost else "late")
    return []


def message(db: sqlite3.Connection, said: dict) -> list:
    send_message(db, said["code"], said["text"])
    return []


RECIPES = {f.__name__: f for f in (look, count, assign, plan, refund, message)}


def carry_out(db: sqlite3.Connection, wanted: list) -> None:
    """⟦one call for everything: a program does what the model has written down|||một lần gọi cho tất cả: chương trình làm theo những gì mô hình đã viết⟧"""
    does = {
        "assign": assign_driver, "plan": plan_delivery,
        "refund": lambda db, code, amount: request_refund(db, code, amount, "-"),
        "message": lambda db, code: send_message(db, code, "(a message)"),
    }
    for name, *values in wanted:
        try:
            does[name](db, *values)
        except ToolError:
            pass  # ⟦nobody is there who could react to it|||không có ai ở đó để phản ứng lại⟧


def by_recipe(db: sqlite3.Connection, said: dict) -> list | None:
    """⟦the answer; None: no recipe fits, the agent has to do it|||câu trả lời; None: không công thức nào hợp, phải nhờ agent⟧"""
    recipe = RECIPES.get(said["kind"])
    if recipe is None:
        return None
    try:
        return recipe(db, said)
    except ToolError:
        return ["refused"]
