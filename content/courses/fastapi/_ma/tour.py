"""⟦The API you write tests for in Lab 9: a driver's day at Sao Mai Express.|||API mà bạn viết test cho nó ở Lab 9: một ngày của tài xế Sao Mai Express.⟧

⟦It is correct. The contract with the rules R1 to R12 is in Lesson 9.5.|||Nó đúng. Hợp đồng với các luật từ R1 tới R12 nằm ở Bài 9.5.⟧
⟦The header x-person stands in for the login of Chapter 5.|||Header x-person đóng vai phần đăng nhập của Chương 5.⟧
"""

import asyncio
import time
from collections.abc import AsyncIterator, Callable, Iterator
from datetime import UTC, datetime
from typing import Annotated

import httpx2
from anyio import from_thread
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import DateTime, create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from pg import url


class Base(DeclarativeBase):
    pass


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    role: Mapped[str]
    depot: Mapped[str | None]


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str]
    receiver: Mapped[str]
    phone: Mapped[str]
    depot: Mapped[str]
    cod: Mapped[int]
    status: Mapped[str]
    driver: Mapped[str | None]


class Event(Base):
    __tablename__ = "events"
    id: Mapped[int] = mapped_column(primary_key=True)
    parcel: Mapped[str]
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    kind: Mapped[str]
    by: Mapped[str]


engine = create_engine(url())
app = FastAPI(title="A driver's day")
listeners: set[asyncio.Queue] = set()


def get_db() -> Iterator[Session]:
    with Session(engine) as db:
        yield db


def real_sms(phone: str, text: str) -> None:
    form = {"to": phone, "text": text}
    httpx2.post("https://sms.example/send", json=form).raise_for_status()


def get_sms() -> Callable[[str, str], None]:
    return real_sms


Db = Annotated[Session, Depends(get_db)]
Sms = Annotated[Callable[[str, str], None], Depends(get_sms)]


def current_person(db: Db, x_person: Annotated[str, Header()] = "") -> Person:
    person = db.get(Person, x_person)
    if person is None:
        raise HTTPException(401, "who are you?")
    return person


Me = Annotated[Person, Depends(current_person)]


def driver_only(me: Me) -> Person:
    if me.role != "driver":
        raise HTTPException(403, "only for drivers")
    return me


def office_only(me: Me) -> Person:
    if me.role not in ("dispatcher", "manager"):
        raise HTTPException(403, "only for the office")
    return me


Driver = Annotated[Person, Depends(driver_only)]


def happened(db: Session, parcel: Parcel, me: Person) -> None:
    now = datetime.now(UTC)
    event = Event(parcel=parcel.code, at=now, kind=parcel.status, by=me.id)
    db.add(event)


def tell(code: str, kind: str) -> None:
    for box in listeners:
        box.put_nowait({"code": code, "kind": kind})


@app.get("/v1/parcels/{code}")
def look(code: str, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    office = me.role in ("dispatcher", "manager")
    if parcel is None or not (office or me.id in (parcel.sender, parcel.driver)):
        raise HTTPException(404, "no such parcel")
    return {"code": code, "status": parcel.status, "cod": parcel.cod}


class Round(BaseModel):
    codes: list[str] = Field(min_length=1, max_length=6)

    @field_validator("codes")
    @classmethod
    def all_different(cls, codes: list[str]) -> list[str]:
        if len(set(codes)) != len(codes):
            raise ValueError("the same parcel twice")
        return codes


@app.post("/v1/rounds", status_code=201)
def take(round: Round, me: Driver, db: Db):
    query = select(Parcel).where(Parcel.code.in_(round.codes))
    query = query.order_by(Parcel.code).with_for_update()
    parcels = db.scalars(query).all()
    time.sleep(0.01)  # ⟦the label printer needs a moment|||máy in nhãn cần một lát⟧
    fine = [p for p in parcels if p.status == "waiting" and p.depot == me.depot]
    if len(fine) < len(round.codes):
        raise HTTPException(409, "not all of them are waiting in your depot")
    for parcel in parcels:
        parcel.status, parcel.driver = "on_truck", me.id
        happened(db, parcel, me)
    db.commit()
    for parcel in parcels:
        from_thread.run_sync(tell, parcel.code, "on_truck")
    return {"parcels": len(parcels), "cod": sum(p.cod for p in parcels)}


class HandedOver(BaseModel):
    cash: int


@app.post("/v1/parcels/{code}/delivered")
def delivered(code: str, paid: HandedOver, me: Driver, db: Db, sms: Sms):
    parcel = db.get(Parcel, code, with_for_update=True)
    if parcel is None or parcel.driver != me.id:
        raise HTTPException(404, "no such parcel")
    if parcel.status != "on_truck":
        raise HTTPException(409, f"this parcel is {parcel.status}")
    if paid.cash != parcel.cod:
        raise HTTPException(409, f"the receiver has to pay {parcel.cod}")
    parcel.status = "delivered"
    happened(db, parcel, me)
    db.commit()
    from_thread.run_sync(tell, code, "delivered")
    try:
        sms(parcel.phone, f"{code} has arrived")
        told = True
    except httpx2.HTTPError:
        told = False
    return {"code": code, "told": told}


@app.get("/v1/me/cash")
def cash(me: Driver, db: Db):
    query = select(func.coalesce(func.sum(Parcel.cod), 0))
    query = query.where(Parcel.driver == me.id, Parcel.status == "delivered")
    return {"cash": db.scalar(query)}


@app.get(
    "/v1/live",
    response_class=EventSourceResponse,
    dependencies=[Depends(office_only)],
)
async def live() -> AsyncIterator[ServerSentEvent]:
    box = asyncio.Queue()
    listeners.add(box)
    try:
        yield ServerSentEvent(data="hello", event="open")
        while True:
            yield ServerSentEvent(data=await box.get(), event="step")
    finally:
        listeners.discard(box)
