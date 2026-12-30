"""Second solution: everything async, a counter instead of a semaphore class, the report made by a task in the background."""

import asyncio
from contextlib import asynccontextmanager

import psycopg
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

import partner
import slow
from pg import url

engine = create_async_engine(
    url().replace("postgresql:", "postgresql+psycopg:", 1),
    pool_size=4,
    max_overflow=0,
)
LIST = """
SELECT p.code, p.weight, e.words AS last,
    (SELECT count(*) FROM big_events n WHERE n.parcel = p.code) AS events
FROM big_parcels p LEFT JOIN LATERAL (
    SELECT words FROM big_events WHERE parcel = p.code ORDER BY at DESC LIMIT 1) e ON true
WHERE p.depot = :depot ORDER BY p.code OFFSET :skip LIMIT 20
"""
REPORT = """
WITH missed AS (
    SELECT q.depot, count(*) AS n FROM big_events e JOIN big_parcels q ON q.code = e.parcel
    WHERE e.words = 'nobody at home' GROUP BY q.depot)
SELECT depot, count(*) AS parcels, sum(weight) AS weight, max(missed.n) AS missed
FROM big_parcels JOIN missed USING (depot) GROUP BY depot ORDER BY depot
"""
latest: dict = {}
at_partner = asyncio.Semaphore(partner.MOST)
inside = 0


async def ask(sql: str, **values) -> list[dict]:
    async with engine.connect() as db:
        return [
            dict(row) for row in (await db.execute(text(sql), values)).mappings()
        ]


async def make_report() -> None:
    for row in await ask(REPORT):
        depot = row.pop("depot")
        latest[depot] = row | {"weight": round(row["weight"], 1)}


async def every_two_seconds() -> None:
    while True:
        await asyncio.sleep(2)
        await make_report()


@asynccontextmanager
async def lifespan(app: FastAPI):
    slow.fill()
    slow.engine.dispose()
    with psycopg.connect(url()) as db:
        db.execute("CREATE INDEX IF NOT EXISTS i ON big_events (parcel, at DESC)")
    await make_report()
    task = asyncio.create_task(every_two_seconds())
    yield
    task.cancel()
    await engine.dispose()


app = FastAPI(lifespan=lifespan)


class Full(Exception): ...


@app.exception_handler(Full)
async def full(request: Request, error: Full):
    return JSONResponse({"detail": "full"}, 503, headers={"Retry-After": "2"})


class Change(BaseModel):
    weight: float = Field(gt=0, le=1000)


@app.get("/health")
async def health():
    return "ok"


@app.get("/v1/parcels")
async def parcels(depot: str = "D1", page: int = 1):
    return await ask(LIST, depot=depot, skip=(page - 1) * 20)


@app.get("/v1/parcels/{code}/price")
async def price(code: str):
    global inside
    if inside >= 45:
        raise Full
    inside += 1
    try:
        found = await ask(
            "SELECT weight FROM big_parcels WHERE code = :code", code=code
        )
        if not found:
            raise HTTPException(404, "there is no such parcel")
        async with at_partner:
            return {
                "code": code,
                "price": await partner.ask_async(found[0]["weight"]),
            }
    finally:
        inside -= 1


@app.patch("/v1/parcels/{code}")
async def change(code: str, new: Change):
    sql = "UPDATE big_parcels SET weight = :w WHERE code = :code RETURNING code, weight"
    async with engine.begin() as db:
        row = (
            (await db.execute(text(sql), {"w": new.weight, "code": code}))
            .mappings()
            .first()
        )
    if row is None:
        raise HTTPException(404, "there is no such parcel")
    return row


@app.get("/v1/report")
async def report():
    return latest
