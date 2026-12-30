import os
import secrets
from datetime import date
from pathlib import Path
from typing import Annotated

import httpx2
from fastapi import Body, Depends, FastAPI, Header, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from pwdlib import PasswordHash
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.pool import StaticPool

from stock import fill


class Base(DeclarativeBase):
    pass


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    role: Mapped[str]
    password: Mapped[str | None]


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str]
    receiver: Mapped[str]
    address: Mapped[str]
    status: Mapped[str]
    promised: Mapped[date]
    fee: Mapped[int]
    internal_note: Mapped[str | None]
    pin: Mapped[str | None]
    wrong_pins: Mapped[int | None]


engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
hasher = PasswordHash.recommended()
NOBODY = hasher.hash("the password of nobody")
HOOK = "hooks.tradon.example"
PHOTOS = Path(os.environ.get("PHOTOS", "photos"))
PHOTOS.mkdir(parents=True, exist_ok=True)
TICKETS: dict[str, str] = {}
app = FastAPI(title="The strange house")

fill(engine, Base.metadata)
with Session(engine) as start:
    for id in ("C01", "C02", "C03", "C04", "Q01"):
        start.get(Person, id).password = hasher.hash(f"pretend-{id}")
    for parcel in start.scalars(select(Parcel)):
        parcel.pin = f"{int(parcel.code[3:]) * 7919 % 10_000:04}"
    start.commit()


def get_db():
    with Session(engine) as db:
        yield db


def get_web():
    """the way to the outside; the marker puts its own in here"""
    with httpx2.Client(timeout=3) as web:
        yield web


Db = Annotated[Session, Depends(get_db)]
Web = Annotated[httpx2.Client, Depends(get_web)]


def who(db: Db, authorization: Annotated[str, Header()] = "") -> Person:
    id = TICKETS.get(authorization.removeprefix("Bearer "))
    if id is None:
        raise HTTPException(401, "log in first")
    return db.get(Person, id)


Me = Annotated[Person, Depends(who)]


class PersonOut(BaseModel):
    id: str
    name: str
    email: str


class ParcelOut(BaseModel):
    code: str
    receiver: str
    address: str
    status: str
    promised: date
    fee: int


class NewPerson(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str
    email: str
    password: str


@app.post("/v1/people", status_code=201)
def join(new: NewPerson, db: Db) -> PersonOut:
    person = Person(
        id=f"N{secrets.randbelow(10**6):06}",
        role="customer",
        name=new.name,
        email=new.email,
        password=hasher.hash(new.password),
    )
    db.add(person)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "please use another address") from None
    db.refresh(person)
    return person


@app.post("/v1/login")
def login(db: Db, email: Annotated[str, Body()], password: Annotated[str, Body()]):
    person = db.scalar(select(Person).where(Person.email == email))
    kept = person.password if person else None
    if not hasher.verify(password, kept or NOBODY) or kept is None:
        raise HTTPException(401, "e-mail address or password is wrong")
    ticket = secrets.token_urlsafe(32)
    TICKETS[ticket] = person.id
    return {"ticket": ticket}


SORT = {"code": Parcel.code, "fee": Parcel.fee, "promised": Parcel.promised}


@app.get("/v1/parcels")
def my_parcels(me: Me, db: Db, status: str = "", sort: str = "code"):
    if sort not in SORT:
        raise HTTPException(422, f"sort by one of {', '.join(SORT)}")
    rows = select(Parcel.code, Parcel.status, Parcel.promised, Parcel.fee)
    rows = rows.where(Parcel.sender == me.id).order_by(SORT[sort], Parcel.code)
    if status:
        rows = rows.where(Parcel.status == status)
    return [dict(row) for row in db.execute(rows).mappings()]


@app.get("/v1/parcels/{code}")
def one(code: str, me: Me, db: Db) -> ParcelOut:
    parcel = db.get(Parcel, code)
    if parcel is None or parcel.sender != me.id:
        raise HTTPException(404, "there is no such parcel")
    return parcel


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    address: str | None = None


@app.patch("/v1/parcels/{code}")
def change(code: str, new: Change, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None or parcel.sender != me.id:
        raise HTTPException(404, "there is no such parcel")
    for name, value in new.model_dump(exclude_unset=True).items():
        setattr(parcel, name, value)
    db.commit()
    return {"code": parcel.code, "address": parcel.address, "fee": parcel.fee}


@app.post("/v1/photos", status_code=201)
def keep(photo: UploadFile, me: Me):
    name = secrets.token_hex(16) + ".jpg"
    (PHOTOS / name).write_bytes(photo.file.read())
    return {"name": name}


@app.get("/v1/photos/{name}")
def show(name: str, me: Me):
    if not (PHOTOS / name).resolve().is_relative_to(PHOTOS.resolve()):
        raise HTTPException(404, "there is no such photo")
    try:
        content = (PHOTOS / name).read_bytes()
    except OSError:
        raise HTTPException(404, "there is no such photo") from None
    return JSONResponse(content.decode("latin-1"))


@app.post("/v1/parcels/{code}/pickup", status_code=204)
def pickup(code: str, pin: Annotated[str, Body(embed=True)], me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(403, "this is not the right number")
    if (parcel.wrong_pins or 0) >= 5:
        raise HTTPException(423, "too many tries; please call us")
    if not secrets.compare_digest(parcel.pin.encode(), pin.encode()):
        parcel.wrong_pins = (parcel.wrong_pins or 0) + 1
        db.commit()
        raise HTTPException(403, "this is not the right number")
    parcel.status = "delivered"
    db.commit()


@app.post("/v1/webhook/test")
def test(url: Annotated[str, Body(embed=True)], me: Me, web: Web):
    try:
        where = httpx2.URL(url)
    except httpx2.InvalidURL:
        raise HTTPException(422, "this is not an address") from None
    if where.scheme != "https" or where.host != HOOK or where.userinfo:
        raise HTTPException(422, f"only https://{HOOK}")
    if where.port not in (None, 443):
        raise HTTPException(422, f"only https://{HOOK}")
    try:
        answer = web.get(where, follow_redirects=False)
    except httpx2.HTTPError:
        raise HTTPException(502, "nobody answers there") from None
    return {"code": answer.status_code}


@app.get("/v1/export")
def export(me: Me, db: Db):
    if me.role != "manager":
        raise HTTPException(403, "only for the manager")
    return [
        {"code": parcel.code, "sender": parcel.sender, "pin": parcel.pin}
        for parcel in db.scalars(select(Parcel))
    ]
