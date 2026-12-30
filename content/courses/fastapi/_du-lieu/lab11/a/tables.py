import os
from datetime import datetime

from sqlalchemy import Column, DateTime, Index, create_engine, func, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel

import pg

engine = create_engine(
    os.environ.get("CHAT_DB") or pg.url(),
    pool_pre_ping=True,
    pool_size=20,
    connect_args={"connect_timeout": 2},
)


class Person(SQLModel, table=True):
    __tablename__ = "people"
    id: str = Field(primary_key=True)
    name: str
    password: str


class Parcel(SQLModel, table=True):
    __tablename__ = "parcels"
    code: str = Field(primary_key=True)
    sender: str
    status: str


class Login(SQLModel, table=True):
    digest: str = Field(primary_key=True)
    person: str = Field(foreign_key="people.id")
    until: datetime = Field(sa_type=DateTime(timezone=True))


class Chat(SQLModel, table=True):
    number: int | None = Field(default=None, primary_key=True)
    id: str = Field(unique=True)
    owner: str = Field(foreign_key="people.id", index=True)
    title: str
    created: datetime = Field(sa_type=DateTime(timezone=True))


class Round(SQLModel, table=True):
    """one question and its answer"""

    __table_args__ = (
        Index(
            "one_at_a_time",
            "chat",
            unique=True,
            postgresql_where=text("state = 'writing'"),
        ),
    )
    number: int | None = Field(default=None, primary_key=True)
    question_id: str = Field(unique=True)
    answer_id: str = Field(unique=True)
    chat: int = Field(foreign_key="chat.number", index=True, ondelete="CASCADE")
    question: str
    pieces: list[str] = Field(
        default_factory=list, sa_column=Column(JSONB, nullable=False)
    )
    state: str = "writing"
    reason: str | None = None


class Spent(SQLModel, table=True):
    """a diary of words; it stays when a chat is thrown away"""

    number: int | None = Field(default=None, primary_key=True)
    person: str = Field(foreign_key="people.id", index=True)
    at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    words: int
