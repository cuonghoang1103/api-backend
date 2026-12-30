"""Lời giải thứ hai: bất đồng bộ, SQL gần như viết tay, id ngẫu nhiên làm khoá, trạng thái suy ra từ hai mốc thời gian."""
from contextlib import asynccontextmanager
from uuid import UUID, uuid4

from fastapi import APIRouter, FastAPI, HTTPException
from sqlalchemy import case, func, insert, select, update
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.pool import NullPool

import pg
from tables import messages, parcels

engine = create_async_engine(pg.url(), poolclass=NullPool)
STATE = case((messages.c.sent.is_not(None), "done"), (messages.c.dead.is_not(None), "dead"), else_="waiting").label("state")


@asynccontextmanager
async def lifespan(app):
    yield
    await engine.dispose()


app = FastAPI(lifespan=lifespan)
v1 = APIRouter(prefix="/v1")


@v1.get("/health")
async def health():
    return {"ok": True}


def button(status: str):
    async def press(code: str):
        async with engine.begin() as db:
            change = update(parcels).where(parcels.c.code == code, parcels.c.status == "on_truck").values(status=status)
            cod = await db.scalar(change.returning(parcels.c.cod))
            if cod is not None:
                await db.execute(insert(messages).values(id=uuid4(), code=code, kind=status, cod=cod))
            else:
                now = await db.scalar(select(parcels.c.status).where(parcels.c.code == code))
                if now != status:
                    raise HTTPException(409 if now else 404, "that does not go")
        return {"code": code, "status": status}
    return press


for word in ("delivered", "returned"):
    v1.post(f"/parcels/{{code}}/{word}", name=word)(button(word))


@v1.get("/events")
async def events(state: str | None = None):
    query = select(messages.c.id, messages.c.code, messages.c.kind, STATE, messages.c.tries, messages.c.error).order_by(messages.c.at, messages.c.id)
    async with engine.connect() as db:
        rows = [dict(row._mapping) for row in await db.execute(query)]
    return [row for row in rows if state in (None, row["state"])]


@v1.post("/events/{number}/retry", status_code=202)
async def retry(number: UUID):
    async with engine.begin() as db:
        change = update(messages).where(messages.c.id == number, messages.c.dead.is_not(None))
        if (await db.execute(change.values(dead=None, tries=0, free_at=func.now()))).rowcount:
            return {}
        there = await db.scalar(select(messages.c.id).where(messages.c.id == number))
    raise HTTPException(409 if there else 404, "not dead")


app.include_router(v1)
