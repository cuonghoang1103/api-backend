from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

import keys
from gate import ROLES, Cashier, Me, Reader, Visitor, Writer, find, stop, visible
from tables import Account, Db, Parcel, Person, Slip

app = FastAPI(title="Tra Đơn")
CARD = "code sender receiver address depot fee cod status driver".split()


class Form(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Refresh(Form):
    refresh_token: str


class NewPassword(Form):
    old: str
    new: Annotated[str, Field(min_length=12, max_length=128)]


class NewParcel(Form):
    code: Annotated[str, Field(pattern=r"^SM-[0-9]{4}$")]
    sender: str
    receiver: Annotated[str, Field(min_length=1, max_length=80)]
    address: Annotated[str, Field(min_length=1, max_length=200)]
    depot: Literal["HN", "HUE", "SG"]
    cod: Annotated[int, Field(ge=0)]


class Money(Form):
    cod: Annotated[int, Field(ge=0)]


class Driver(Form):
    driver: str


def card(parcel: Parcel, me: Visitor) -> dict:
    fields = CARD if me.role == "customer" else [*CARD, "internal_note"]
    return {name: getattr(parcel, name) for name in fields}


def tickets(person: str, scope: str, slip: str) -> dict:
    letter, seconds = keys.write(person, scope), int(keys.LETTER.total_seconds())
    both = {"access_token": letter, "refresh_token": slip}
    return both | {"token_type": "bearer", "expires_in": seconds, "scope": scope}


@app.get("/v1/health")
def health():
    return {"ok": True}


@app.post("/v1/token")
def log_in(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: Db):
    account = db.get(Account, form.username)
    if not keys.right(form.password, account and account.password):
        raise stop("wrong name or password")
    allowed = ROLES[db.get(Person, account.person).role]
    asked = set(form.scopes) or allowed
    scope = " ".join(sorted(asked & allowed))
    slip = keys.new_slip(db, account.person, scope)
    db.commit()
    return tickets(form.username, scope, slip)


@app.post("/v1/token/refresh")
def refresh(form: Refresh, db: Db):
    try:
        old = keys.spend(db, form.refresh_token)
    except keys.Refused:
        raise stop("please log in") from None
    if db.get(Account, old.person) is None:
        raise stop("please log in")
    role = db.get(Person, old.person).role
    person = old.person
    scope = " ".join(sorted(set(old.scope.split()) & ROLES[role]))
    slip = keys.new_slip(db, person, scope, old.family)
    db.commit()
    return tickets(person, scope, slip)


@app.post("/v1/token/end", status_code=204)
def log_out(form: Refresh, db: Db):
    keys.end(db, form.refresh_token)
    db.commit()


@app.get("/v1/me")
def me(me: Me):
    return me


@app.post("/v1/me/password", status_code=204)
def password(form: NewPassword, me: Me, db: Db):
    account = db.get(Account, me.id)
    if not keys.right(form.old, account.password):
        raise HTTPException(403, "the old password is wrong")
    if me.id.lower() in form.new.lower():
        raise HTTPException(422, "your id must not be part of the password")
    account.password = keys.hasher.hash(form.new)
    keys.close(db, Slip.person == me.id)
    db.commit()


@app.get("/v1/parcels")
def every(me: Reader, db: Db):
    return [card(one, me) for one in db.scalars(visible(me).order_by(Parcel.code))]


@app.get("/v1/parcels/{code}")
def show(code: str, me: Reader, db: Db):
    return card(find(db, me, code), me)


@app.post("/v1/parcels", status_code=201)
def send(form: NewParcel, me: Writer, db: Db):
    mine = {
        "customer": form.sender == me.id,
        "dispatcher": form.depot == me.depot,
        "manager": True,
    }
    if not mine.get(me.role, False):
        raise HTTPException(403, "you cannot send this parcel")
    sender = db.get(Person, form.sender)
    if sender is None or sender.role != "customer":
        raise HTTPException(422, "no such customer")
    parcel = Parcel(**form.model_dump(), fee=15_000, status="waiting")
    db.add(parcel)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, f"{form.code} exists already") from None
    return card(parcel, me)


@app.patch("/v1/parcels/{code}")
def money(code: str, form: Money, me: Writer, db: Db):
    parcel = find(db, me, code, "manager")
    parcel.cod = form.cod
    db.commit()
    return card(parcel, me)


@app.put("/v1/parcels/{code}/driver")
def give(code: str, form: Driver, me: Writer, db: Db):
    parcel = find(db, me, code, "dispatcher", "manager")
    person = db.get(Person, form.driver)
    if not person or (person.role, person.depot) != ("driver", parcel.depot):
        raise HTTPException(422, "no such driver in this depot")
    if parcel.status != "waiting":
        raise HTTPException(409, f"{code} is {parcel.status}")
    parcel.driver, parcel.status = person.id, "on_truck"
    db.commit()
    return card(parcel, me)


@app.post("/v1/parcels/{code}/delivered")
def delivered(code: str, me: Writer, db: Db):
    parcel = find(db, me, code, "driver")
    if parcel.status != "on_truck":
        raise HTTPException(409, f"{code} is {parcel.status}")
    parcel.status = "delivered"
    db.commit()
    return card(parcel, me)


@app.get("/v1/depots/{depot}/takings")
def takings(depot: str, me: Cashier, db: Db):
    if me.role != "manager" and depot != me.depot:
        raise HTTPException(403, "not your depot")
    query = select(func.coalesce(func.sum(Parcel.fee), 0))
    query = query.where(Parcel.depot == depot, Parcel.status == "delivered")
    return {"depot": depot, "fees": db.scalar(query)}
