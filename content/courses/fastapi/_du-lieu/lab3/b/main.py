from contextlib import asynccontextmanager
from dataclasses import dataclass

from fastapi import Depends, FastAPI, HTTPException, Request
from starlette.concurrency import run_in_threadpool

from desk import Archive, NoDesk

FIELDS = ("code", "receiver", "depot", "status", "driver")


def get_archive():
    return app.state.archive


def get_now():
    from world import TODAY

    return f"{TODAY}T18:00:00+07:00"


def refuse(number, words, **headers):
    return HTTPException(number, words, headers=headers or None)


@asynccontextmanager
async def seat(archive):
    try:
        desk = await run_in_threadpool(archive.desk)
    except NoDesk:
        raise refuse(503, "come back later", **{"Retry-After": "2"}) from None
    try:
        yield desk
    finally:
        desk.close()


@dataclass
class Visit:
    desk: object
    me: dict

    def parcel(self, code):
        row, me = self.desk.parcel(code), self.me
        key = {"customer": "sender", "driver": "driver", "dispatcher": "depot"}
        if row and me["role"] != "manager":
            own = me["depot"] if me["role"] == "dispatcher" else me["id"]
            row = row if row[key[me["role"]]] == own else None
        if not row:
            raise refuse(404, "there is no such parcel")
        return row

    def card(self, code):
        row = self.parcel(code)
        story = [{"at": e["at"], "kind": e["kind"]} for e in self.desk.events(code)]
        return {name: row[name] for name in FIELDS} | {"events": story}


class Door:
    """Một dependency dạng class: ai, vai nào, bàn nào, và có lưu hay không."""

    def __init__(self, *roles, saves=False):
        self.roles, self.saves = roles, saves

    async def __call__(self, request: Request, archive: Archive = Depends(get_archive)):
        name = request.headers.get("x-user")
        if not name:
            raise refuse(401, "who is there?")
        async with seat(archive) as desk:
            me = desk.person(name)
            if not me:
                raise refuse(401, "who is there?")
            if self.roles and me["role"] not in self.roles:
                raise refuse(403, "this is not your work")
            yield Visit(desk, me)
            if self.saves:
                desk.commit()


def door(*roles, saves=False):
    return Depends(Door(*roles, saves=saves), scope="function")


app = FastAPI()
app.state.archive = Archive()


@app.get("/v1/health")
async def health():
    return {"ok": True}


@app.get("/v1/me")
async def me(visit: Visit = door()):
    return {name: visit.me[name] for name in ("id", "name", "role", "depot")}


@app.get("/v1/parcels/{code}")
async def show(code: str, visit: Visit = door()):
    return visit.card(code)


async def leave(visit, code, kind, now):
    if visit.parcel(code)["status"] != "on_truck":
        raise refuse(409, "it is not on a truck")
    visit.desk.change(code, status=kind)
    visit.desk.add_event(code, kind, now, visit.me["id"])


@app.post("/v1/parcels/{code}/lost")
async def lost(
    code: str,
    visit: Visit = door("dispatcher", "manager", saves=True),
    now: str = Depends(get_now),
):
    await leave(visit, code, "lost", now)
    return visit.card(code)


@app.post("/v1/deliveries")
async def deliveries(
    request: Request,
    visit: Visit = door("driver", "dispatcher", "manager", saves=True),
    now: str = Depends(get_now),
):
    try:
        body = await request.json()
    except ValueError:
        raise refuse(422, "no JSON") from None
    codes = body.get("codes") if isinstance(body, dict) and len(body) == 1 else None
    if not isinstance(codes, list) or not 1 <= len(codes) <= 20:
        raise refuse(422, "1 to 20 codes")
    if len({c for c in codes if isinstance(c, str)}) < len(codes):
        raise refuse(422, "texts, and none of them twice")
    for code in codes:
        await leave(visit, code, "delivered", now)
    return {"delivered": len(codes)}
