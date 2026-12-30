"""⟦Somebody else's API, for Lab 13. The answers are right, and slow.|||API của người khác, dành cho Lab 13. Trả lời thì đúng, mà chậm.⟧

⟦First measure it, then read it, then repair your copy:|||Đo trước, đọc sau, rồi sửa trên bản chép của bạn:⟧
cp slow.py main.py
"""

from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import ForeignKey, create_engine, func, inspect, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

import partner
from pg import url

PAGE = 20
engine = create_engine(url(), pool_size=2, max_overflow=0)


class Base(DeclarativeBase): ...


class Parcel(Base):
    __tablename__ = "big_parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    depot: Mapped[str]
    weight: Mapped[float]


class Event(Base):
    __tablename__ = "big_events"
    id: Mapped[int] = mapped_column(primary_key=True)
    parcel: Mapped[str] = mapped_column(ForeignKey("big_parcels.code"))
    at: Mapped[datetime]
    words: Mapped[str]


PARCELS = """
INSERT INTO big_parcels
SELECT 'BP-' || n, 'D' || n % 4 + 1, n % 300 / 10.0
FROM generate_series(1, 5000) n
"""
EVENTS = """
INSERT INTO big_events
SELECT n, 'BP-' || n % 5000 + 1,
    timestamp '2026-12-01' + n * interval '30 seconds',
    (ARRAY['collected', 'at the depot', 'on the truck', 'nobody at home'])[
        n / 5000 % 4 + 1]
FROM generate_series(1, 60000) n
"""


def fill() -> None:
    if inspect(engine).has_table("big_events"):
        return
    with engine.begin() as db:
        Base.metadata.create_all(db)
        for sql in (PARCELS, EVENTS):
            db.execute(text(sql))


@asynccontextmanager
async def lifespan(app: FastAPI):
    fill()
    yield


app = FastAPI(lifespan=lifespan)


def get_db():
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


def find(code: str, db: Session) -> Parcel:
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, "there is no such parcel")
    return parcel


@app.get("/health")
async def health():
    return "ok"


@app.get("/v1/parcels")
def parcels(db: Db, depot: str = "D1", page: int = 1):
    """⟦20 parcels of a depot, each with its last event and the number of events|||20 đơn của một kho, mỗi đơn kèm sự kiện cuối và số sự kiện⟧"""
    question = select(Parcel).where(Parcel.depot == depot).order_by(Parcel.code)
    answer = []
    for parcel in db.scalars(question.offset((page - 1) * PAGE).limit(PAGE)):
        mine = select(Event).where(Event.parcel == parcel.code)
        events = db.scalars(mine.order_by(Event.at)).all()
        answer.append(
            {
                "code": parcel.code,
                "weight": parcel.weight,
                "last": events[-1].words,
                "events": len(events),
            }
        )
    return answer


@app.get("/v1/parcels/{code}/price")
def price(code: str, db: Db):
    parcel = find(code, db)
    return {"code": code, "price": partner.ask(parcel.weight)}


class Change(BaseModel):
    weight: float = Field(gt=0, le=1000)


@app.patch("/v1/parcels/{code}")
def change(code: str, new: Change, db: Db):
    parcel = find(code, db)
    parcel.weight = new.weight
    db.commit()
    return {"code": code, "weight": parcel.weight}


@app.get("/v1/report")
async def report(db: Db):
    """⟦for each depot: parcels, weight, how often nobody was at home|||mỗi kho: số đơn, tổng cân nặng, bao nhiêu lần vắng nhà⟧"""
    depots: dict[str, str] = {}
    numbers: dict = defaultdict(lambda: {"parcels": 0, "weight": 0, "missed": 0})
    for parcel in db.scalars(select(Parcel)):
        depots[parcel.code] = parcel.depot
        numbers[parcel.depot]["parcels"] += 1
        numbers[parcel.depot]["weight"] += parcel.weight
    for event in db.scalars(select(Event)):
        if event.words == "nobody at home":
            numbers[depots[event.parcel]]["missed"] += 1
    return {
        depot: found | {"weight": round(found["weight"], 1)}
        for depot, found in sorted(numbers.items())
    }


if __name__ == "__main__":
    fill()
    with Session(engine) as db:
        print(db.scalar(select(func.count()).select_from(Event)), "events")
