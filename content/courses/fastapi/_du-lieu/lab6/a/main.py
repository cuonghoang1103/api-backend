import secrets
from collections.abc import Iterator
from datetime import UTC, datetime
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from tables import Event, Parcel, engine

app = FastAPI()


def get_db() -> Iterator[Session]:
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


@app.get("/v1/health")
def health():
    return {"ok": True}


def finish(db: Session, code: str, status: str) -> dict:
    parcel = db.get(Parcel, code, with_for_update=True)
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    if parcel.status == "on_truck":
        parcel.status = status
        now = datetime.now(UTC).isoformat()
        data = {"code": code, "kind": status, "cod": parcel.cod, "at": now}
        db.add(Event(key=secrets.token_hex(16), data=data))
        db.commit()  # ⟦the status and the message, together|||trạng thái và tin nhắn, cùng một lúc⟧
    elif parcel.status != status:
        raise HTTPException(409, f"this parcel is {parcel.status}")
    return {"code": code, "status": status}


@app.post("/v1/parcels/{code}/delivered")
def delivered(code: str, db: Db):
    return finish(db, code, "delivered")


@app.post("/v1/parcels/{code}/returned")
def returned(code: str, db: Db):
    return finish(db, code, "returned")


@app.get("/v1/events")
def events(db: Db, state: Literal["waiting", "done", "dead"] | None = None):
    query = select(Event).order_by(Event.id)
    if state:
        query = query.where(Event.state == state)
    return [
        {
            "id": event.id,
            "code": event.data["code"],
            "kind": event.data["kind"],
            "state": event.state,
            "tries": event.tries,
            "error": event.error,
        }
        for event in db.scalars(query)
    ]


@app.post("/v1/events/{number}/retry", status_code=202)
def retry(number: int, db: Db):
    if db.get(Event, number) is None:
        raise HTTPException(404, "no such event")
    change = update(Event).where(Event.id == number, Event.state == "dead")
    change = change.values(state="waiting", tries=0, due=datetime.now(UTC))
    if db.execute(change).rowcount == 0:
        raise HTTPException(409, "this event is not dead")
    db.commit()
    return {"id": number, "state": "waiting"}
