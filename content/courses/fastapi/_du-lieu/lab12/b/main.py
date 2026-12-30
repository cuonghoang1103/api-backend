"""Second solution: text() with parameters, one handler for refusals, wrong PINs counted in memory."""

import os
import re
import secrets
import uuid
from collections import Counter
from pathlib import Path
from typing import Annotated, Literal

import httpx2
from fastapi import Depends, FastAPI, File, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from pydantic import BaseModel, ConfigDict, StringConstraints
from sqlalchemy import create_engine, text
from sqlalchemy.pool import StaticPool

from world import parcels, people

engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
hasher = PasswordHash.recommended()
NOBODY = hasher.hash(secrets.token_hex())
PHOTOS = Path(os.environ.get("PHOTOS", "photos"))
PHOTOS.mkdir(parents=True, exist_ok=True)
app = FastAPI()
tickets: dict[str, str] = {}
wrong = Counter()
SHOWN = "code, receiver, address, status, promised, fee"
MAKE = [
    "CREATE TABLE people (id PRIMARY KEY, name, email UNIQUE, role, hash)",
    "CREATE TABLE parcels (code PRIMARY KEY, sender, receiver, address, status,"
    " promised, fee, pin)",
]
PERSON = text("INSERT INTO people VALUES (:id, :name, :email, :role, :hash)")
PARCEL = text(
    "INSERT INTO parcels VALUES (:code, :sender, :receiver, :address, :status,"
    " :promised, :fee, :pin)"
)

with engine.begin() as db:
    for sql in MAKE:
        db.execute(text(sql))
    for id, person in people().items():
        known = id in ("C01", "C02", "C03", "C04", "Q01")
        kept = hasher.hash(f"pretend-{id}") if known else None
        db.execute(PERSON, person | {"hash": kept})
    for code, parcel in parcels().items():
        db.execute(PARCEL, parcel | {"pin": f"{int(code[3:]) * 7919 % 10_000:04}"})


class Refused(Exception):
    def __init__(self, code: int, words: str):
        self.code, self.words = code, words


@app.exception_handler(Refused)
async def refuse(request: Request, error: Refused):
    return JSONResponse({"detail": error.words}, error.code)


def ask(sql: str, **values) -> list[dict]:
    with engine.begin() as db:
        found = db.execute(text(sql), values)
        return [dict(row) for row in found.mappings()] if found.returns_rows else []


def get_web():
    with httpx2.Client(timeout=3) as web:
        yield web


def who(card: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())]):
    id = tickets.get(card.credentials)
    found = ask("SELECT * FROM people WHERE id = :id", id=id)
    if not found:
        raise HTTPException(401, "log in first")
    return found[0]


Me = Annotated[dict, Depends(who)]
Words = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class Form(BaseModel):
    model_config = ConfigDict(extra="ignore")


class NewPerson(Form):
    name: Words
    email: Words
    password: Words


class Login(Form):
    email: str
    password: str


class Address(Form):
    address: Words | None = None


class Pin(Form):
    pin: str


class Hook(Form):
    url: str


@app.post("/v1/people", status_code=201)
def join(new: NewPerson):
    id = uuid.uuid4().hex
    if ask("SELECT id FROM people WHERE email = :email", email=new.email):
        raise Refused(409, "please use another address")
    row = {"id": id, "name": new.name, "email": new.email}
    with engine.begin() as db:
        kept = hasher.hash(new.password)
        db.execute(PERSON, row | {"role": "customer", "hash": kept})
    return row


@app.post("/v1/login")
def login(form: Login):
    found = ask(
        "SELECT id, hash FROM people WHERE email = :email", email=form.email
    )
    kept = found[0]["hash"] if found else None
    fits = hasher.verify(form.password, kept or NOBODY)
    if not (fits and kept):
        raise Refused(401, "wrong e-mail address or password")
    ticket = secrets.token_urlsafe(32)
    tickets[ticket] = found[0]["id"]
    return {"ticket": ticket}


@app.get("/v1/parcels")
def mine(
    me: Me, status: str = "", sort: Literal["code", "fee", "promised"] = "code"
):
    rows = ask(
        "SELECT code, status, promised, fee FROM parcels WHERE sender = :me"
        " AND (:status = '' OR status = :status) ORDER BY code",
        me=me["id"],
        status=status,
    )
    return sorted(rows, key=lambda row: row[sort])


def my_parcel(code: str, me: Me) -> dict:
    found = ask(
        f"SELECT {SHOWN} FROM parcels WHERE code = :code AND sender = :me",
        code=code,
        me=me["id"],
    )
    if not found:
        raise Refused(404, "there is no such parcel")
    return found[0]


Mine = Annotated[dict, Depends(my_parcel)]


@app.get("/v1/parcels/{code}")
def one(parcel: Mine):
    return parcel


@app.patch("/v1/parcels/{code}")
def change(parcel: Mine, new: Address):
    if new.address:
        sql = "UPDATE parcels SET address = :address WHERE code = :code"
        ask(sql, address=new.address, code=parcel["code"])
    return parcel | new.model_dump(exclude_none=True)


@app.post("/v1/photos", status_code=201)
def keep(photo: Annotated[bytes, File()], me: Me):
    name = uuid.uuid4().hex
    (PHOTOS / name).write_bytes(photo)
    return {"name": name}


@app.get("/v1/photos/{name:path}")
def show(name: str, me: Me):
    if not re.fullmatch(r"[0-9a-f]{32}", name) or not (PHOTOS / name).exists():
        raise Refused(404, "there is no such photo")
    return JSONResponse((PHOTOS / name).read_bytes().decode("latin-1"))


@app.post("/v1/parcels/{code}/pickup", status_code=204)
def pickup(code: str, form: Pin, me: Me):
    if wrong[code] >= 5:
        raise Refused(423, "locked")
    sql = "SELECT 1 FROM parcels WHERE code = :code AND pin = :pin"
    if not ask(sql, code=code, pin=form.pin):
        wrong[code] += 1
        raise Refused(403, "this is not the right number")
    ask("UPDATE parcels SET status = 'delivered' WHERE code = :code", code=code)


ALLOWED = re.compile(r"https://hooks\.tradon\.example/[\w/?=&.-]*\Z")


@app.post("/v1/webhook/test")
def test(hook: Hook, me: Me, web: Annotated[httpx2.Client, Depends(get_web)]):
    if not ALLOWED.match(hook.url):
        raise Refused(422, "this address is not on our list")
    try:
        return {"code": web.get(hook.url).status_code}
    except httpx2.HTTPError:
        return {"code": 0}


@app.get("/v1/export")
def export(me: Me):
    if me["role"] != "manager":
        raise Refused(403, "only for the manager")
    return ask("SELECT code, sender, pin FROM parcels")
