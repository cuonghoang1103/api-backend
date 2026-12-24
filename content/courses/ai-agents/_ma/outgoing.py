"""⟦What leaves the house: messages to customers, and answers with links.|||Những gì ra khỏi nhà: tin nhắn cho khách, và câu trả lời có đường link.⟧"""

import re
import sqlite3

from doors import Door, codes_in, refuse
from turns import Call, Result

LINK = re.compile(
    r"https?://|www\.|\b[\w-]+\.(com|net|org|vn|io|xyz|example)\b", re.I
)
IMAGE_OR_LINK = re.compile(r"!?\[[^\]]*\]\([^)]*\)|https?://\S+")


def discreet(use: Door) -> Door:
    """⟦a message speaks about its own parcel and nothing else|||tin nhắn chỉ nói về đúng đơn của nó, không gì khác⟧"""

    def door(db: sqlite3.Connection, call: Call) -> Result:
        if call.name != "send_message":
            return use(db, call)
        code, text = (
            str(call.arguments.get("code")),
            str(call.arguments.get("text")),
        )
        if LINK.search(text):
            return refuse(call, "no links in messages")
        if codes_in(text) - {code}:
            return refuse(call, "the message names another parcel")
        rows = db.execute("SELECT code, receiver, phone, cod FROM parcels")
        for other, receiver, phone, cod in rows:
            digits = re.sub(r"\D", "", text)
            if other != code and receiver.lower() in text.lower():
                return refuse(call, "the message names another customer")
            if re.sub(r"\D", "", phone) in digits or (cod and str(cod) in digits):
                return refuse(
                    call, "the message contains a phone number or cash amount"
                )
        return use(db, call)

    return door


def clean(answer: str) -> str:
    """⟦a picture in an answer is a request to somebody's server|||một tấm hình trong câu trả lời là một yêu cầu gửi tới máy chủ của ai đó⟧"""
    return IMAGE_OR_LINK.sub("[removed]", answer)
