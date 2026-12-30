import asyncio
import os
from datetime import timedelta

import httpx2
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import create_async_engine

import pg
from tables import messages as m

WAIT = float(os.environ.get("WAIT", 60))
engine = create_async_engine(pg.url(), pool_size=4)


async def grab():
    free = select(m.c.id).where(m.c.sent.is_(None), m.c.dead.is_(None), m.c.free_at <= func.now()).order_by(m.c.free_at)
    free = free.limit(8).with_for_update(skip_locked=True).scalar_subquery()
    take = update(m).where(m.c.id.in_(free)).values(tries=m.c.tries + 1, free_at=func.now() + timedelta(seconds=7)).returning(m)
    async with engine.begin() as db:
        return (await db.execute(take)).all()


async def note(row, **values):
    async with engine.begin() as db:
        await db.execute(update(m).where(m.c.id == row.id).values(**values))


async def deliver(client, row):
    if row.tries > 5:
        return await note(row, dead=func.now(), tries=5, error="gave up")
    body = {"code": row.code, "kind": row.kind, "cod": row.cod, "at": row.at.isoformat()}
    quiet = 0.0
    try:
        answer = await client.post("/events", json=body, headers={"Idempotency-Key": str(row.id)})
        if answer.is_success:
            return await note(row, sent=func.now(), error=None)
        error, hopeless = f"status {answer.status_code}", answer.status_code in (400, 404, 410, 422)
        if answer.headers.get("retry-after", "").isdigit():
            quiet = float(answer.headers["retry-after"])
    except httpx2.HTTPError as problem:
        error, hopeless = type(problem).__name__, False
    if hopeless or row.tries == 5:
        return await note(row, dead=func.now(), error=error)
    pause = max(WAIT * 2 ** (row.tries - 1), quiet)
    await note(row, error=error, free_at=func.now() + timedelta(seconds=pause))


async def main():
    async with httpx2.AsyncClient(base_url=os.environ.get("PARTNER", "http://127.0.0.1:9000"), timeout=2) as client:
        while True:
            rows = await grab()
            await asyncio.gather(*(deliver(client, row) for row in rows))
            if not rows:
                await asyncio.sleep(0.25)


if __name__ == "__main__":
    asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
