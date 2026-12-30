from contextlib import asynccontextmanager
from datetime import UTC, datetime
from enum import StrEnum
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Query
from pydantic import AfterValidator, AwareDatetime, BaseModel, Field
from sqlalchemy import case, func, insert, literal, select, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from pg import url
from tables import Event, Parcel, ParcelBase, Person

engine = create_async_engine(url(), pool_size=8, max_overflow=4)
new_session = async_sessionmaker(engine, expire_on_commit=False)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()


class Depot(StrEnum):
    HN = "HN"
    HUE = "HUE"
    SG = "SG"


class Status(StrEnum):
    waiting = "waiting"
    on_truck = "on_truck"
    delivered = "delivered"
    returned = "returned"
    lost = "lost"


class Happened(BaseModel):
    at: AwareDatetime
    kind: str


class Card(ParcelBase):
    fee: int
    status: str
    driver: str | None
    shop: str
    events: list[Happened]


class ParcelIn(ParcelBase):
    model_config = {"extra": "forbid"}
    sender: str
    depot: Depot


class Pickup(BaseModel):
    driver: str


def different(codes: list[str]) -> list[str]:
    if len(set(codes)) < len(codes):
        raise ValueError("the same parcel twice")
    return sorted(codes)


Codes = Annotated[
    list[str], Field(min_length=1, max_length=20), AfterValidator(different)
]


class Round(BaseModel):
    codes: Codes


async def get_db():
    """one transaction per request: saved if all went well, else withdrawn"""
    async with new_session.begin() as db:
        yield db


Db = Annotated[AsyncSession, Depends(get_db, scope="function")]
api = APIRouter(prefix="/v1")


async def the_card(db: AsyncSession, code: str) -> Card:
    query = select(Parcel, Person.name).join(Person, Person.id == Parcel.sender)
    found = (await db.execute(query.where(Parcel.code == code))).one_or_none()
    if found is None:
        raise HTTPException(404, f"no parcel {code}")
    parcel, shop = found
    story = select(Event).where(Event.parcel == code).order_by(Event.at, Event.id)
    events = [event.model_dump() for event in await db.scalars(story)]
    return Card(**parcel.model_dump(), shop=shop, events=events)


@api.get("/health")
async def health():
    return {"ok": True}


@api.get("/parcels")
async def some_parcels(
    db: Db,
    depot: Depot | None = None,
    status: Status | None = None,
    after: str | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
):
    last = select(Event.kind).where(Event.parcel == Parcel.code)
    last = last.order_by(Event.at.desc(), Event.id.desc()).limit(1).scalar_subquery()
    query = select(
        Parcel.code,
        Parcel.receiver,
        Parcel.status,
        Person.name.label("shop"),
        last.label("last"),
    ).join(Person, Person.id == Parcel.sender)
    for column, value in ((Parcel.depot, depot), (Parcel.status, status)):
        if value is not None:
            query = query.where(column == value.value)
    if after:
        query = query.where(Parcel.code > after)
    rows = await db.execute(query.order_by(Parcel.code).limit(limit))
    return [dict(row) for row in rows.mappings()]


@api.get("/parcels/{code}")
async def card(code: str, db: Db) -> Card:
    return await the_card(db, code)


@api.get("/depots/{depot}/numbers")
async def numbers(depot: str, db: Db) -> dict[str, int]:
    many = [
        func.count().filter(Parcel.status == status.value).label(status.value)
        for status in Status
    ]
    money = case((Parcel.status == "delivered", Parcel.fee), else_=0)
    fees = func.coalesce(func.sum(money), 0).label("fees")
    query = select(*many, fees).where(Parcel.depot == depot)
    return dict((await db.execute(query)).mappings().one())


@api.post("/parcels", status_code=201)
async def new_parcel(form: ParcelIn, db: Db) -> Card:
    if await db.get(Person, form.sender) is None:
        raise HTTPException(422, "no such sender")
    fee = 15_000 + 3_000 * int(form.weight_kg)
    values = form.model_dump() | {"depot": form.depot.value, "fee": fee}
    line = pg_insert(Parcel).values(**values, status="waiting")
    line = line.on_conflict_do_nothing().returning(Parcel.code)
    if await db.scalar(line) is None:
        raise HTTPException(409, f"{form.code} is taken")
    now = datetime.now(UTC)
    db.add(Event(parcel=form.code, at=now, kind="created", by=form.sender))
    await db.flush()
    return await the_card(db, form.code)


@api.post("/parcels/{code}/pickup")
async def pickup(code: str, form: Pickup, db: Db) -> Card:
    driver = select(Person).where(Person.id == form.driver, Person.role == "driver")
    if await db.scalar(driver.with_for_update(key_share=True)) is None:
        raise HTTPException(422, f"no driver {form.driver}")
    load = select(func.count()).select_from(Parcel)
    load = load.where(Parcel.driver == form.driver, Parcel.status == "on_truck")
    if await db.scalar(load) >= 6:
        raise HTTPException(409, "the truck is full")
    change = update(Parcel).where(Parcel.code == code, Parcel.status == "waiting")
    change = change.values(status="on_truck", driver=form.driver)
    if (await db.execute(change)).rowcount == 0:
        await the_card(db, code)  # 404, if there is no such parcel
        raise HTTPException(409, f"{code} is not waiting")
    now = datetime.now(UTC)
    db.add(Event(parcel=code, at=now, kind="on_truck", by=form.driver))
    await db.flush()
    return await the_card(db, code)


@api.post("/deliveries")
async def deliveries(form: Round, db: Db):
    these = Parcel.code.in_(form.codes)
    query = select(Parcel.code, Parcel.status).where(these).order_by(Parcel.code)
    found = dict((await db.execute(query.with_for_update())).tuples().all())
    if len(found) < len(form.codes):
        raise HTTPException(404, "at least one parcel does not exist")
    if set(found.values()) != {"on_truck"}:
        raise HTTPException(409, "at least one parcel is not on a truck")
    await db.execute(update(Parcel).where(these).values(status="delivered"))
    kind = literal("delivered")
    lines = select(Parcel.code, func.now(), kind, Parcel.driver).where(these)
    columns = ["parcel", "at", "kind", "by"]
    await db.execute(insert(Event).from_select(columns, lines))
    return {"delivered": len(form.codes)}


app = FastAPI(title="Tra Đơn", lifespan=lifespan)
app.include_router(api)
