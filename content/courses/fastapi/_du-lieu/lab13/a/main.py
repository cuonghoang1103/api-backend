import asyncio
import time
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field
from sqlalchemy import ForeignKey, create_engine, func, inspect, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

import partner
from pg import url

PAGE = 20
engine = create_engine(url(), pool_size=5, max_overflow=0)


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


INDEX = "CREATE INDEX IF NOT EXISTS events_of ON big_events (parcel, at)"


def fill() -> None:
    new = not inspect(engine).has_table("big_events")
    with engine.begin() as db:
        Base.metadata.create_all(db)
        for sql in (PARCELS, EVENTS, INDEX) if new else (INDEX,):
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
    """20 parcels of a depot, each with its last event and the number of events"""
    question = select(Parcel).where(Parcel.depot == depot).order_by(Parcel.code)
    found = db.scalars(question.offset((page - 1) * PAGE).limit(PAGE)).all()
    mine = (
        select(
            Event.parcel, Event.words, func.count().over(partition_by=Event.parcel)
        )
        .where(Event.parcel.in_([parcel.code for parcel in found]))
        .distinct(Event.parcel)
        .order_by(Event.parcel, Event.at.desc())
    )
    last = {code: (words, n) for code, words, n in db.execute(mine)}
    return [
        {"code": p.code, "weight": p.weight}
        | dict(zip(("last", "events"), last[p.code]))
        for p in found
    ]


class Door:
    def __init__(self, places: int, line: int, patience: float):
        self.places = asyncio.Semaphore(places)
        self.line, self.patience, self.waiting = line, patience, 0

    async def __call__(self):
        full = HTTPException(503, "full", headers={"Retry-After": "1"})
        if self.places.locked() and self.waiting >= self.line:
            raise full
        self.waiting += 1
        try:
            async with asyncio.timeout(self.patience):
                await self.places.acquire()
        except TimeoutError:
            raise full from None
        finally:
            self.waiting -= 1
        try:
            yield
        finally:
            self.places.release()


door = Door(places=partner.MOST, line=30, patience=0.5)


@app.get("/v1/parcels/{code}/price", dependencies=[Depends(door)])
def price(code: str):
    with Session(engine) as db:
        weight = find(code, db).weight
    return {"code": code, "price": partner.ask(weight)}


class Change(BaseModel):
    weight: float = Field(gt=0, le=1000)


@app.patch("/v1/parcels/{code}")
def change(code: str, new: Change, db: Db):
    parcel = find(code, db)
    parcel.weight = new.weight
    db.commit()
    return {"code": code, "weight": parcel.weight}


REPORT = """
SELECT depot, count(*) AS parcels, round(sum(weight)::numeric, 1)::float AS weight,
    (SELECT count(*) FROM big_events e JOIN big_parcels q ON q.code = e.parcel
     WHERE q.depot = p.depot AND e.words = 'nobody at home') AS missed
FROM big_parcels p GROUP BY depot ORDER BY depot
"""
kept = {"until": 0.0, "report": {}}
one_cook = asyncio.Lock()


def cook() -> dict:
    with Session(engine) as db:
        rows = db.execute(text(REPORT)).mappings().all()
    return {row["depot"]: {k: row[k] for k in row if k != "depot"} for row in rows}


@app.get("/v1/report")
async def report():
    async with one_cook:
        if time.monotonic() > kept["until"]:
            kept["report"] = await run_in_threadpool(cook)
            kept["until"] = time.monotonic() + 3
    return kept["report"]
