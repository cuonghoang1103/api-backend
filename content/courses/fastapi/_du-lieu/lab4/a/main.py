from datetime import UTC, date, datetime
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import create_engine, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload, selectinload

from pg import url
from tables import STATES, Event, Parcel, Person

FULL = 6
# a lock that lets others go on writing events of this person
GENTLY = {"key_share": True}
Depot = Literal["HN", "HUE", "SG"]
Status = Literal[STATES]
engine = create_engine(
    url(),
    pool_timeout=10,
    connect_args={"options": "-c statement_timeout=10000 -c timezone=UTC"},
)
app = FastAPI(title="Tra Đơn")


class Line(BaseModel):
    code: str
    receiver: str
    status: str
    shop: str
    last: str


class Happened(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    at: datetime
    kind: str


class Card(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    code: str
    receiver: str
    depot: str
    weight_kg: float
    fee: int
    status: str
    driver: str | None
    promised: date
    shop: str
    events: list[Happened]


class NewParcel(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(pattern=r"^SM-[0-9]{4}$")
    sender: str
    receiver: str = Field(min_length=1, max_length=80)
    depot: Depot
    weight_kg: float = Field(gt=0, le=30)
    promised: date


class Pickup(BaseModel):
    driver: str


class Round(BaseModel):
    codes: list[str] = Field(min_length=1, max_length=20)


def get_db():
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


def the_card(db: Session, code: str) -> Parcel:
    query = select(Parcel).where(Parcel.code == code)
    query = query.options(joinedload(Parcel.person), selectinload(Parcel.events))
    parcel = db.scalars(query).one_or_none()
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    return parcel


def happens(db: Session, code: str, kind: str, by: str) -> None:
    db.add(Event(parcel=code, at=datetime.now(UTC), kind=kind, by=by))


@app.get("/v1/health")
def health() -> dict[str, bool]:
    return {"ok": True}


@app.get("/v1/parcels", response_model=list[Line])
def some_parcels(
    db: Db,
    depot: Depot | None = None,
    status: Status | None = None,
    after: str = "",
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
):
    query = select(Parcel).where(Parcel.code > after)
    if depot:
        query = query.where(Parcel.depot == depot)
    if status:
        query = query.where(Parcel.status == status)
    query = query.options(joinedload(Parcel.person), selectinload(Parcel.events))
    return [
        {
            "code": parcel.code,
            "receiver": parcel.receiver,
            "status": parcel.status,
            "shop": parcel.shop,
            "last": parcel.events[-1].kind,
        }
        for parcel in db.scalars(query.order_by(Parcel.code).limit(limit))
    ]


@app.get("/v1/parcels/{code}", response_model=Card)
def card(code: str, db: Db):
    return the_card(db, code)


@app.get("/v1/depots/{depot}/numbers")
def numbers(depot: str, db: Db) -> dict[str, int]:
    query = select(Parcel.status, func.count(), func.sum(Parcel.fee))
    query = query.where(Parcel.depot == depot).group_by(Parcel.status)
    rows = db.execute(query).all()
    result = dict.fromkeys(STATES, 0) | {status: many for status, many, _ in rows}
    result["fees"] = sum(fees for status, _, fees in rows if status == "delivered")
    return result


@app.post("/v1/parcels", status_code=201, response_model=Card)
def new_parcel(form: NewParcel, db: Db):
    fee = 15_000 + 3_000 * int(form.weight_kg)
    db.add(Parcel(**form.model_dump(), fee=fee, status="waiting"))
    try:
        db.flush()
    except IntegrityError as error:
        if error.orig.diag.constraint_name == "parcels_pkey":
            raise HTTPException(409, f"{form.code} is taken") from None
        raise HTTPException(422, "no such sender") from None
    happens(db, form.code, "created", form.sender)
    db.commit()
    return the_card(db, form.code)


@app.post("/v1/parcels/{code}/pickup", response_model=Card)
def pickup(code: str, form: Pickup, db: Db):
    driver = db.get(Person, form.driver, with_for_update=GENTLY)
    if driver is None or driver.role != "driver":
        raise HTTPException(422, f"no driver {form.driver}")
    parcel = db.get(Parcel, code, with_for_update=True)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    if parcel.status != "waiting":
        raise HTTPException(409, f"{code} is {parcel.status}")
    mine = Parcel.driver == driver.id, Parcel.status == "on_truck"
    if db.scalar(select(func.count()).where(*mine)) >= FULL:
        raise HTTPException(409, "the truck is full")
    parcel.status, parcel.driver = "on_truck", driver.id
    happens(db, code, "on_truck", driver.id)
    db.commit()
    return the_card(db, code)


@app.post("/v1/deliveries")
def deliveries(form: Round, db: Db) -> dict[str, int]:
    codes = sorted(set(form.codes))
    if len(codes) < len(form.codes):
        raise HTTPException(422, "the same parcel twice")
    query = select(Parcel).where(Parcel.code.in_(codes))
    parcels = db.scalars(query.order_by(Parcel.code).with_for_update()).all()
    if len(parcels) < len(codes):
        raise HTTPException(404, "at least one parcel does not exist")
    for parcel in parcels:
        if parcel.status != "on_truck":
            raise HTTPException(409, f"{parcel.code} is {parcel.status}")
        parcel.status = "delivered"
        happens(db, parcel.code, "delivered", parcel.driver)
    db.commit()
    return {"delivered": len(parcels)}
