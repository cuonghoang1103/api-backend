"""⟦Somebody else's project, for Lab 12. It is full of holes ON PURPOSE.|||Dự án của người khác, dành cho Lab 12. Nó đầy lỗ, và là CỐ Ý.⟧

⟦Never let it out of your machine. First attack it from outside, then read it.|||Đừng bao giờ đưa nó ra khỏi máy bạn. Tấn công từ bên ngoài trước, rồi mới đọc mã.⟧

cp house.py main.py                   ⟦your copy; this one you may repair|||bản của bạn; bản này được sửa⟧
uv run fastapi dev                    ⟦http://127.0.0.1:8000/docs|||http://127.0.0.1:8000/docs⟧
"""

import os
import secrets
from datetime import date
from pathlib import Path
from typing import Annotated

import httpx2
from fastapi import (
    Body,
    Depends,
    FastAPI,
    Header,
    HTTPException,
    Request,
    UploadFile,
)
from fastapi.responses import JSONResponse
from pwdlib import PasswordHash
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine, select, text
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


engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
hasher = PasswordHash.recommended()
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
    """⟦the way to the outside; the marker puts its own in here|||đường ra bên ngoài; bộ chấm sẽ thay bằng đường của nó⟧"""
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


@app.exception_handler(Exception)
def trouble(request: Request, error: Exception):
    return JSONResponse({"detail": str(error)}, 500)


class NewPerson(BaseModel):
    model_config = ConfigDict(extra="allow")
    name: str
    email: str
    password: str


@app.post("/v1/people", status_code=201)
def join(new: NewPerson, db: Db):
    row = {"id": f"N{secrets.randbelow(10**6):06}", "role": "customer"}
    row |= new.model_dump() | {"password": hasher.hash(new.password)}
    person = Person(**row)
    db.add(person)
    db.commit()
    db.refresh(person)
    return person


@app.post("/v1/login")
def login(db: Db, email: Annotated[str, Body()], password: Annotated[str, Body()]):
    person = db.scalar(select(Person).where(Person.email == email))
    if person is None or person.password is None:
        raise HTTPException(401, "nobody here has this e-mail address")
    if not hasher.verify(password, person.password):
        raise HTTPException(401, "this password is wrong")
    ticket = secrets.token_urlsafe(32)
    TICKETS[ticket] = person.id
    return {"ticket": ticket}


@app.get("/v1/parcels")
def my_parcels(me: Me, db: Db, status: str = "", sort: str = "code"):
    sql = (
        f"SELECT code, status, promised, fee FROM parcels WHERE sender = '{me.id}'"
    )
    if status:
        sql += f" AND status = '{status}'"
    return [
        dict(row) for row in db.execute(text(f"{sql} ORDER BY {sort}")).mappings()
    ]


@app.get("/v1/parcels/{code}")
def one(code: str, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None or parcel.sender != me.id:
        raise HTTPException(404, "there is no such parcel")
    return parcel


class Change(BaseModel):
    address: str | None = None
    fee: int | None = None  # ⟦for the office|||cho văn phòng⟧


@app.patch("/v1/parcels/{code}")
def change(code: str, new: Change, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, "there is no such parcel")
    for name, value in new.model_dump(exclude_unset=True).items():
        setattr(parcel, name, value)
    db.commit()
    return {"code": parcel.code, "address": parcel.address, "fee": parcel.fee}


@app.post("/v1/photos", status_code=201)
def keep(photo: UploadFile, me: Me):
    (PHOTOS / photo.filename).write_bytes(photo.file.read())
    return {"name": photo.filename}


@app.get("/v1/photos/{name:path}")
def show(name: str, me: Me):
    try:
        content = (PHOTOS / name).read_bytes()
    except OSError:
        raise HTTPException(404, "there is no such photo") from None
    return JSONResponse(content.decode("latin-1"))


@app.post("/v1/parcels/{code}/pickup", status_code=204)
def pickup(code: str, pin: Annotated[str, Body(embed=True)], me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None or parcel.pin != pin:
        raise HTTPException(403, "this is not the right number")
    parcel.status = "delivered"
    db.commit()


@app.post("/v1/webhook/test")
def test(url: Annotated[str, Body(embed=True)], me: Me, web: Web):
    answer = web.get(url, follow_redirects=True)
    return {"code": answer.status_code, "text": answer.text[:200]}


@app.get("/v1/export")
def export(me: Me, db: Db):
    if me.role != "manager":
        raise HTTPException(403, "only for the manager")
    return [
        {"code": parcel.code, "sender": parcel.sender, "pin": parcel.pin}
        for parcel in db.scalars(select(Parcel))
    ]


@app.get("/v0/parcels/{code}", include_in_schema=False)
def old(code: str, db: Db):
    return db.get(Parcel, code)
