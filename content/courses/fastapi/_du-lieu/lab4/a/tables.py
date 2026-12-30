from datetime import date, datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

STATES = ("waiting", "on_truck", "delivered", "returned", "lost")


class Base(DeclarativeBase):
    pass


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    role: Mapped[str]
    depot: Mapped[str | None]
    email: Mapped[str]


class Parcel(Base):
    __tablename__ = "parcels"
    __table_args__ = (
        CheckConstraint("weight_kg > 0", name="parcels_weight"),
        CheckConstraint("fee >= 0", name="parcels_fee"),
        CheckConstraint(f"status IN {STATES}", name="parcels_status"),
    )
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str] = mapped_column(ForeignKey("people.id"))
    receiver: Mapped[str]
    depot: Mapped[str]
    weight_kg: Mapped[float]
    fee: Mapped[int]
    status: Mapped[str]
    driver: Mapped[str | None] = mapped_column(ForeignKey("people.id"), index=True)
    promised: Mapped[date]

    person: Mapped[Person] = relationship(foreign_keys=[sender], lazy="raise")
    events: Mapped[list[Event]] = relationship(
        order_by="Event.at, Event.id", lazy="raise"
    )

    @property
    def shop(self) -> str:
        return self.person.name


class Event(Base):
    __tablename__ = "events"
    id: Mapped[int] = mapped_column(primary_key=True)
    parcel: Mapped[str] = mapped_column(ForeignKey("parcels.code"), index=True)
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    kind: Mapped[str]
    by: Mapped[str] = mapped_column(ForeignKey("people.id"))


metadata = Base.metadata
