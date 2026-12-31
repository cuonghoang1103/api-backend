import asyncio
import hashlib
import secrets
from enum import StrEnum
from typing import Annotated

from fastapi import Depends, FastAPI, Form, Header, Request
from fastapi.responses import JSONResponse
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from sqlalchemy import delete, insert, literal, select, text, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncConnection, create_async_engine

from pg import url
from tables import accounts, parcels, people, sessions, tickets

engine = create_async_engine(url())
crypt = PasswordHash.recommended()
DUMMY = crypt.hash("nobody at all")
app = FastAPI()
P = parcels.c
SCOPES = {"customer": "parcels:read parcels:write", "driver": "parcels:read parcels:write", "dispatcher": "parcels:read parcels:write takings:read", "manager": "parcels:read parcels:write takings:read"}
SEES = {"customer": lambda w: P.sender == w["id"], "driver": lambda w: P.driver == w["id"], "dispatcher": lambda w: P.depot == w["depot"], "manager": lambda w: literal(True)}
DOES = {"cod": {"manager"}, "driver": {"dispatcher", "manager"}, "delivered": {"driver"}}
PUBLIC = [P.code, P.sender, P.receiver, P.address, P.depot, P.fee, P.cod, P.status, P.driver]


class Problem(Exception):
    def __init__(self, code: int, text: str):
        self.code, self.text = code, text


@app.exception_handler(Problem)
async def on_problem(request: Request, problem: Problem):
    headers = {"WWW-Authenticate": 'Bearer realm="tradon"'} if problem.code == 401 else {}
    return JSONResponse({"detail": problem.text}, problem.code, headers)


async def line():
    async with engine.connect() as c:
        yield c


Line = Annotated[AsyncConnection, Depends(line)]


def digest(token: str) -> str:
    return hashlib.blake2b(token.encode(errors="replace"), digest_size=32).hexdigest()


async def pair(c: AsyncConnection, session: int, scope: str) -> dict:
    fresh = {"access": secrets.token_urlsafe(24), "refresh": secrets.token_urlsafe(40)}
    await c.execute(insert(tickets), [{"digest": digest(v), "kind": k, "session": session} for k, v in fresh.items()])
    return {"access_token": fresh["access"], "refresh_token": fresh["refresh"], "token_type": "Bearer", "expires_in": 600, "scope": scope}


async def who(c: Line, authorization: Annotated[str, Header()] = "") -> dict:
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer":
        raise Problem(401, "no ticket")
    q = (select(people.c.id, people.c.role, people.c.depot, sessions.c.scope)
         .join_from(tickets, sessions).join(people, people.c.id == sessions.c.person).join(accounts, accounts.c.person == people.c.id)
         .where(tickets.c.digest == digest(token), tickets.c.kind == "access", tickets.c.made > text("now() - interval '10 minutes'")))
    row = (await c.execute(q)).mappings().first()
    if row is None:
        raise Problem(401, "no ticket")
    return dict(row) | {"may": set(row["scope"].split()) & set(SCOPES.get(row["role"], "").split())}


Who = Annotated[dict, Depends(who)]


def right(name: str):
    async def check(w: Who):
        if name not in w["may"]:
            raise Problem(403, f"needs {name}")
        return w
    return Annotated[dict, Depends(check)]


Read, Write, Cash = right("parcels:read"), right("parcels:write"), right("takings:read")


def fields(w: dict) -> list:
    return PUBLIC if w["role"] == "customer" else [*PUBLIC, P.internal_note]


@app.get("/v1/health")
async def health():
    return {"ok": True}


@app.post("/v1/token")
async def token(c: Line, username: Annotated[str, Form()], password: Annotated[str, Form()], scope: Annotated[str, Form()] = ""):
    row = (await c.execute(select(accounts.c.password, people.c.role).join(people).where(accounts.c.person == username))).first()
    ok = await asyncio.to_thread(crypt.verify, password, row.password if row else DUMMY)
    if not (ok and row):
        raise Problem(401, "name or password is wrong")
    allowed = SCOPES[row.role].split()
    got = " ".join(s for s in allowed if not scope.split() or s in scope.split())
    session = (await c.execute(insert(sessions).values(person=username, scope=got).returning(sessions.c.id))).scalar_one()
    out = await pair(c, session, got)
    await c.commit()
    return out


class Slip(BaseModel):
    refresh_token: str


@app.post("/v1/token/refresh")
async def refresh(body: Slip, c: Line):
    mine = (tickets.c.digest == digest(body.refresh_token), tickets.c.kind == "refresh")
    session = (await c.execute(update(tickets).where(*mine, ~tickets.c.spent, tickets.c.made > text("now() - interval '30 days'")).values(spent=True).returning(tickets.c.session))).scalar()
    if session is None:
        await c.execute(delete(sessions).where(sessions.c.id.in_(select(tickets.c.session).where(*mine))))
        await c.commit()
        raise Problem(401, "log in again")
    row = (await c.execute(select(sessions.c.scope, people.c.role).join(people).join(accounts, accounts.c.person == people.c.id).where(sessions.c.id == session))).first()
    if row is None:
        raise Problem(401, "log in again")
    left = " ".join(s for s in SCOPES[row.role].split() if s in row.scope.split())
    await c.execute(update(sessions).where(sessions.c.id == session).values(scope=left))
    out = await pair(c, session, left)
    await c.commit()
    return out


@app.post("/v1/token/end", status_code=204)
async def bye(body: Slip, c: Line):
    await c.execute(delete(sessions).where(sessions.c.id.in_(select(tickets.c.session).where(tickets.c.digest == digest(body.refresh_token)))))
    await c.commit()


@app.get("/v1/me")
async def me(w: Who):
    return {k: w[k] for k in ("id", "role", "depot")}


class Password(BaseModel):
    old: str
    new: Annotated[str, Field(min_length=12, max_length=128)]


@app.post("/v1/me/password", status_code=204)
async def password(body: Password, w: Who, c: Line):
    if w["id"].casefold() in body.new.casefold():
        raise Problem(422, "not your id, please")
    kept = (await c.execute(select(accounts.c.password).where(accounts.c.person == w["id"]))).scalar_one()
    if not await asyncio.to_thread(crypt.verify, body.old, kept):
        raise Problem(403, "that is not the old one")
    await c.execute(update(accounts).where(accounts.c.person == w["id"]).values(password=await asyncio.to_thread(crypt.hash, body.new)))
    await c.execute(delete(sessions).where(sessions.c.person == w["id"]))
    await c.commit()


@app.get("/v1/parcels")
async def many(w: Read, c: Line):
    return (await c.execute(select(*fields(w)).where(SEES[w["role"]](w)).order_by(P.code))).mappings().all()


@app.get("/v1/parcels/{code}")
async def single(code: str, w: Read, c: Line):
    row = (await c.execute(select(*fields(w)).where(SEES[w["role"]](w), P.code == code))).mappings().first()
    if row is None:
        raise Problem(404, "unknown")
    return row


class Depot(StrEnum):
    HN = "HN"
    HUE = "HUE"
    SG = "SG"


class New(BaseModel, extra="forbid"):
    code: str = Field(pattern="^SM-[0-9]{4}$")
    sender: str
    receiver: str = Field(min_length=1, max_length=80)
    address: str = Field(min_length=1)
    depot: Depot
    cod: int = Field(ge=0)


@app.post("/v1/parcels", status_code=201)
async def post(body: New, w: Write, c: Line):
    if not {"customer": body.sender == w["id"], "dispatcher": body.depot == w["depot"], "manager": True}.get(w["role"]):
        raise Problem(403, "not in this name")
    if not (await c.execute(select(people.c.id).where(people.c.id == body.sender, people.c.role == "customer"))).scalar():
        raise Problem(422, "unknown customer")
    q = pg_insert(parcels).values(**body.model_dump(), fee=15000, status="waiting").on_conflict_do_nothing().returning(*fields(w))
    row = (await c.execute(q)).mappings().first()
    if row is None:
        raise Problem(409, "taken")
    await c.commit()
    return row


async def change(c, w: dict, code: str, what: str, where, values: dict, conflict: str = ""):
    mine = (P.code == code, SEES[w["role"]](w))
    row = (await c.execute(select(P.code, where.label("ok")).where(*mine).with_for_update())).first()
    if row is None:
        raise Problem(404, "unknown")
    if w["role"] not in DOES[what]:
        raise Problem(403, "not your task")
    if not row.ok:
        raise Problem(409, conflict)
    out = (await c.execute(update(parcels).where(P.code == code).values(**values).returning(*fields(w)))).mappings().one()
    await c.commit()
    return out


class Cod(BaseModel, extra="forbid"):
    cod: Annotated[int, Field(ge=0)]


@app.patch("/v1/parcels/{code}")
async def cod(code: str, body: Cod, w: Write, c: Line):
    return await change(c, w, code, "cod", literal(True), {"cod": body.cod})


class Who_(BaseModel):
    driver: str


@app.put("/v1/parcels/{code}/driver")
async def driver(code: str, body: Who_, w: Write, c: Line):
    fits = (await c.execute(select(people.c.id).join(parcels, P.depot == people.c.depot).where(P.code == code, people.c.role == "driver", people.c.id == body.driver))).scalar()
    seen = (await c.execute(select(P.code).where(P.code == code, SEES[w["role"]](w)))).scalar()
    if seen and w["role"] in DOES["driver"] and not fits:
        raise Problem(422, "no such driver")
    return await change(c, w, code, "driver", P.status == "waiting", {"driver": body.driver, "status": "on_truck"}, "not waiting")


@app.post("/v1/parcels/{code}/delivered")
async def delivered(code: str, w: Write, c: Line):
    return await change(c, w, code, "delivered", P.status == "on_truck", {"status": "delivered"}, "not on a truck")


@app.get("/v1/depots/{depot}/takings")
async def takings(depot: str, w: Cash, c: Line):
    if w["role"] == "dispatcher" and w["depot"] != depot:
        raise Problem(403, "another depot")
    total = (await c.execute(text("SELECT coalesce(sum(fee), 0)::int FROM parcels WHERE depot = :d AND status = 'delivered'"), {"d": depot})).scalar()
    return {"depot": depot, "fees": total}
