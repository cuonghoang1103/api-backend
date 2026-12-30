from datetime import date, datetime
from uuid import uuid4

from sqlalchemy import DateTime, ForeignKey, Index, func
from sqlalchemy import text as sql
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

# Mỗi bảng một việc; không giữ gì trong bộ nhớ mà mất đi thì tiếc.


class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True)}


def new_id() -> str:
    return uuid4().hex


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]


class Account(Base):
    __tablename__ = "accounts"
    person: Mapped[str] = mapped_column(ForeignKey("people.id"), primary_key=True)
    password: Mapped[str]


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str] = mapped_column(ForeignKey("people.id"))
    status: Mapped[str]


class Chat(Base):
    __tablename__ = "chats"
    id: Mapped[str] = mapped_column(primary_key=True, default=new_id)
    owner: Mapped[str] = mapped_column(ForeignKey("people.id"))
    title: Mapped[str]
    created: Mapped[datetime] = mapped_column(server_default=func.clock_timestamp())
    __table_args__ = (Index("chats_of_one_person", "owner", "created", "id"),)


class Message(Base):
    __tablename__ = "messages"
    id: Mapped[str] = mapped_column(primary_key=True, default=new_id)
    chat: Mapped[str] = mapped_column(ForeignKey("chats.id", ondelete="CASCADE"))
    place: Mapped[int]
    role: Mapped[str]
    text: Mapped[str] = mapped_column(default="")
    state: Mapped[str] = mapped_column(default="done")
    reason: Mapped[str | None]
    __table_args__ = (
        Index("place_in_chat", "chat", "place", unique=True),
        Index(
            "one_answer_at_a_time",
            "chat",
            unique=True,
            postgresql_where=sql("state = 'writing'"),
        ),
    )


class Used(Base):
    __tablename__ = "used"
    person: Mapped[str] = mapped_column(ForeignKey("people.id"), primary_key=True)
    day: Mapped[date] = mapped_column(primary_key=True)
    words: Mapped[int]
