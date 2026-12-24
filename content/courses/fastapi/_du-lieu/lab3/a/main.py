"""⟦Functions as dependencies; the route itself says commit().|||Dependency là hàm; đường tự gọi commit().⟧"""

from collections.abc import Iterator
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from desk import Archive, Desk, NoDesk

ARCHIVE = Archive()


# ⟦--- what is outside, and can be exchanged ---|||--- thứ nằm ở ngoài, thay được ---⟧
def get_archive() -> Archive:
    return ARCHIVE


def get_now() -> str:
    return "2026-12-24T12:00:00+07:00"


# ⟦--- who, and at which desk ---|||--- ai, và ở bàn nào ---⟧
def get_tag(x_user: Annotated[str | None, Header()] = None) -> str:
    if not x_user:
        raise HTTPException(401, "please say who you are")
    return x_user


Tag = Annotated[str, Depends(get_tag)]


def get_desk(
    tag: Tag, archive: Annotated[Archive, Depends(get_archive)]
) -> Iterator[Desk]:
    with archive.desk() as desk:
        yield desk


Seat = Annotated[Desk, Depends(get_desk, scope="function")]


class Person(BaseModel):
    id: str
    name: str
    role: str
    depot: str | None


def get_person(tag: Tag, desk: Seat) -> Person:
    row = desk.person(tag)
    if row is None:
        raise HTTPException(401, "please say who you are")
    return Person(**row)


Me = Annotated[Person, Depends(get_person)]


def allow(*roles: str):
    def check(me: Me) -> Person:
        if me.role not in roles:
            raise HTTPException(403, f"not for a {me.role}")
        return me

    return check


# ⟦--- which parcels ---|||--- những đơn nào ---⟧
def may_see(me: Person, parcel: dict) -> bool:
    return {
        "customer": parcel["sender"] == me.id,
        "driver": parcel["driver"] == me.id,
        "dispatcher": parcel["depot"] == me.depot,
        "manager": True,
    }[me.role]


def find(desk: Desk, me: Person, code: str) -> dict:
    parcel = desk.parcel(code)
    if parcel is None or not may_see(me, parcel):
        raise HTTPException(404, f"no parcel {code}")
    return parcel


def finish(desk: Desk, me: Person, code: str, kind: str, now: str) -> None:
    """⟦a parcel leaves the truck, for good or bad; in pencil|||đơn rời xe, dù tốt hay xấu; mới bằng bút chì⟧"""
    parcel = find(desk, me, code)
    if parcel["status"] != "on_truck":
        raise HTTPException(409, f"{code} is {parcel['status']}")
    desk.change(code, status=kind)
    desk.add_event(code, kind, at=now, by=me.id)


class Event(BaseModel):
    at: str
    kind: str


class Card(BaseModel):
    code: str
    receiver: str
    depot: str
    status: str
    driver: str | None
    events: list[Event]


def card(desk: Desk, code: str) -> Card:
    return Card(**desk.parcel(code), events=desk.events(code))


class Round(BaseModel):
    model_config = ConfigDict(extra="forbid")

    codes: Annotated[list[str], Field(min_length=1, max_length=20)]


# ⟦--- the routes ---|||--- các đường ---⟧
Now = Annotated[str, Depends(get_now)]
Staff = Annotated[Person, Depends(allow("driver", "dispatcher", "manager"))]
Office = Annotated[Person, Depends(allow("dispatcher", "manager"))]
v1 = APIRouter(prefix="/v1")


@v1.get("/health")
def health() -> dict[str, bool]:
    return {"ok": True}


@v1.get("/me")
def who_am_i(me: Me) -> Person:
    return me


@v1.get("/parcels/{code}")
def show(code: str, me: Me, desk: Seat) -> Card:
    find(desk, me, code)
    return card(desk, code)


@v1.post("/parcels/{code}/lost")
def lost(code: str, me: Office, desk: Seat, now: Now) -> Card:
    finish(desk, me, code, "lost", now)
    desk.commit()
    return card(desk, code)


@v1.post("/deliveries")
def delivered(done: Round, me: Staff, desk: Seat, now: Now) -> dict[str, int]:
    for code in done.codes:
        finish(desk, me, code, "delivered", now)
    desk.commit()
    return {"delivered": len(done.codes)}


app = FastAPI(title="Tra Đơn")
app.include_router(v1)


@app.exception_handler(NoDesk)
def full(request: Request, error: NoDesk) -> JSONResponse:
    return JSONResponse({"detail": str(error)}, 503, headers={"Retry-After": "1"})
