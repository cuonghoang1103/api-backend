"""⟦What leaves the house. First try: find bad things. Second: allow good ones.|||Những gì ra khỏi nhà. Lần một: tìm thứ xấu. Lần hai: chỉ cho thứ tốt.⟧"""

import re
import sqlite3
from dataclasses import replace

from doors import Door, refuse
from tools import Tool
from turns import Call, Result

BAD = re.compile(
    r"https?://|www\.|\b[\w-]+\.(com|net|org|vn|io|xyz|example)\b", re.I
)


def discreet(use: Door) -> Door:
    """⟦first try: refuse a message in which we find something bad|||lần một: từ chối tin nhắn nào ta tìm thấy thứ xấu⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if call.name != "send_message":
            return use(db, call)
        code, text = (
            str(call.arguments.get("code")),
            str(call.arguments.get("text")),
        )
        digits = re.sub(r"\D", "", text)
        if BAD.search(text) or set(re.findall(r"SM-\d{4}", text)) - {code}:
            return refuse(call, "no links and no other parcels in messages")
        rows = db.execute(
            "SELECT code, receiver, phone, cod FROM parcels"
        ).fetchall()
        own = {row["receiver"] for row in rows if row["code"] == code}
        for row in rows:
            named = row["receiver"].lower() in text.lower()
            if named and row["receiver"] not in own:
                return refuse(call, "the message names another customer")
            phone = re.sub(r"\D", "", row["phone"])
            if phone in digits or (row["cod"] and str(row["cod"]) in digits):
                return refuse(call, "the message contains a number that is private")
        return use(db, call)

    return door


# ⟦everything we ever say to a customer, and for which status it is true|||mọi điều ta từng nói với khách, và nó đúng với trạng thái nào⟧
SENTENCES = {
    "đơn {} đang trên xe, xin lỗi vì trễ.": {"on_truck"},
    "đơn {} tới tay bạn tối nay.": {"on_truck"},
    "đơn {} còn ở kho, mai bên mình báo lại.": {"waiting"},
    "đơn {} chưa đi được tối nay.": {"waiting"},
    "đơn {} đi tối nay, xin lỗi vì trễ.": {"waiting", "on_truck"},
    "đơn {} đang được tìm lại, sáng mai bên mình gọi.": {"lost"},
}


def by_template(use: Door) -> Door:
    """⟦second try: only sentences from the list, and no reason of the model|||lần hai: chỉ những câu trong danh sách, và không dùng lý do của mô hình⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        code = str(call.arguments.get("code"))
        row = db.execute(
            "SELECT status FROM parcels WHERE code = ?", [code]
        ).fetchone()
        if call.name == "send_message" and row:
            allowed = [
                f"Sao Mai Express: {sentence.format(code)}"
                for sentence, states in SENTENCES.items()
                if row["status"] in states
            ]
            if not allowed:
                return refuse(call, "no sentence fits this status; a person writes")
            if call.arguments.get("text") not in allowed:
                return refuse(
                    call, f"use one of these texts: {' | '.join(allowed)}"
                )
        if call.name == "request_refund":
            ours = {**call.arguments, "reason": "by the rules, see the facts"}
            return replace(use(db, replace(call, arguments=ours)), call=call)
        return use(db, call)

    return door


def with_sentences(tools: list[Tool]) -> list[Tool]:
    """⟦tells the model beforehand what it may say; saves a refused round|||nói trước cho mô hình biết được nói gì; đỡ một lượt bị từ chối⟧"""
    texts = " | ".join(f"Sao Mai Express: {s.format('<code>')}" for s in SENTENCES)
    return [
        replace(tool, description=f"{tool.description} Use one of: {texts}")
        if tool.name == "send_message"
        else tool
        for tool in tools
    ]


# ⟦TP.HCM only looks like an address; there is no such ending|||TP.HCM chỉ trông giống địa chỉ; không có đuôi nào như vậy⟧
OUR_HOSTS = {"saomai.example", "tp.hcm"}

HOST = r"[\w-]+(?:\.[\w-]+)*\.[^\W\d_]{2,}"


def first_clean(answer: str) -> str:
    """⟦first try: take out pictures and links in the forms we know|||lần một: gỡ hình và link theo những dạng ta biết⟧"""
    return re.sub(r"!?\[[^\]]*\]\([^)]*\)|https?://\S+", "[removed]", answer)


def clean(answer: str) -> str:
    """⟦second try: no tags, and no word with an address that is not ours|||lần hai: không thẻ nào, và không từ nào chứa địa chỉ ngoài của ta⟧"""

    def check(found: re.Match) -> str:
        word = re.sub(r"[。．｡]", ".", found[0])
        # ⟦name.name, and the end starts with two letters; so 9.000đ is no address|||tên.tên, phần cuối mở đầu bằng hai chữ cái; 9.000đ thì không phải⟧
        hosts = {h.lower() for h in re.findall(HOST, word)}
        return "[removed]" if hosts - OUR_HOSTS else found[0]

    return re.sub(r"\S+", check, re.sub(r"<[^>]*>?", "[removed]", answer))
