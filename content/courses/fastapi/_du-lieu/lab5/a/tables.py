from collections.abc import Iterator
from datetime import datetime
from typing import Annotated

from fastapi import Depends
from sqlalchemy import DateTime, ForeignKey, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from pg import url

engine = create_engine(url())


class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True)}


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    role: Mapped[str]
    depot: Mapped[str | None]


class Account(Base):
    __tablename__ = "accounts"
    person: Mapped[str] = mapped_column(ForeignKey("people.id"), primary_key=True)
    password: Mapped[str]


class Slip(Base):
    __tablename__ = "slips"
    key: Mapped[str] = mapped_column(primary_key=True)
    family: Mapped[str] = mapped_column(index=True)
    person: Mapped[str] = mapped_column(ForeignKey("people.id"), index=True)
    scope: Mapped[str]
    until: Mapped[datetime]
    used: Mapped[bool] = mapped_column(default=False)


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str] = mapped_column(ForeignKey("people.id"), index=True)
    receiver: Mapped[str]
    address: Mapped[str]
    depot: Mapped[str] = mapped_column(index=True)
    fee: Mapped[int]
    cod: Mapped[int]
    status: Mapped[str]
    driver: Mapped[str | None] = mapped_column(ForeignKey("people.id"), index=True)
    internal_note: Mapped[str | None]


metadata = Base.metadata


def get_db() -> Iterator[Session]:
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]
