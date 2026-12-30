from datetime import date, datetime
from typing import Annotated

from pydantic import StringConstraints
from sqlalchemy import CheckConstraint, Column, DateTime
from sqlmodel import Field, SQLModel


class Person(SQLModel, table=True):
    __tablename__ = "people"
    id: str = Field(primary_key=True)
    name: str
    role: str
    depot: str | None = None
    email: str


class ParcelBase(SQLModel):
    code: Annotated[str, StringConstraints(pattern=r"^SM-[0-9]{4}$")]
    receiver: str = Field(min_length=1, max_length=80)
    depot: str
    weight_kg: float = Field(gt=0, le=30)
    promised: date


class Parcel(ParcelBase, table=True):
    __tablename__ = "parcels"
    __table_args__ = (
        CheckConstraint("weight_kg > 0"),
        CheckConstraint("fee >= 0"),
        CheckConstraint("status = ANY ('{waiting,on_truck,delivered,returned,lost}')"),
    )
    code: str = Field(primary_key=True)
    receiver: str
    sender: str = Field(foreign_key="people.id")
    fee: int
    status: str = "waiting"
    driver: str | None = Field(default=None, foreign_key="people.id")


class Event(SQLModel, table=True):
    __tablename__ = "events"
    id: int | None = Field(default=None, primary_key=True)
    parcel: str = Field(foreign_key="parcels.code", index=True)
    at: datetime = Field(sa_column=Column(DateTime(timezone=True), nullable=False))
    kind: str
    by: str = Field(foreign_key="people.id")


metadata = SQLModel.metadata
