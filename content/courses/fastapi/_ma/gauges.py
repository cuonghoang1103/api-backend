"""⟦Five gauges in your app, to see what is running out under load.|||Năm cái đồng hồ gắn vào ứng dụng, để thấy lúc đông thì thứ gì cạn trước.⟧

import gauges
gauges.install(app, engine)     ⟦adds GET /gauges; keep it behind your gate|||thêm GET /gauges; giữ nó phía sau cổng⟧

⟦Each question to /gauges tells what happened since the question before.|||Mỗi lần hỏi /gauges, nó kể chuyện xảy ra từ lần hỏi trước tới giờ.⟧
"""

import asyncio
import time

from anyio.to_thread import current_default_thread_limiter
from fastapi import FastAPI
from sqlalchemy import Engine, event

PAUSE = 0.02


def install(app: FastAPI, engine: Engine | None = None) -> None:
    looks: list[tuple[int, int, float]] = []  # ⟦pool, threads, delay|||pool, luồng, độ trễ⟧
    sql = {"questions": 0, "seconds": 0.0}
    seen = {"requests": 0, "wall": time.perf_counter(), "cpu": time.process_time()}
    task: list[asyncio.Task] = []

    async def look() -> None:
        while True:
            start = time.perf_counter()
            await asyncio.sleep(PAUSE)
            late = time.perf_counter() - start - PAUSE
            out = getattr(engine.pool, "checkedout", int)() if engine else 0
            busy = current_default_thread_limiter().borrowed_tokens
            looks.append((out, busy, late))

    if engine:

        @event.listens_for(engine, "before_cursor_execute")
        def before(connection, *_) -> None:
            connection.info["asked"] = time.perf_counter()

        @event.listens_for(engine, "after_cursor_execute")
        def after(connection, *_) -> None:
            sql["questions"] += 1
            sql["seconds"] += time.perf_counter() - connection.info["asked"]

    class Count:
        def __init__(self, app):
            self.app = app

        async def __call__(self, scope, receive, send):
            if scope["type"] == "http" and scope["path"] != "/gauges":
                seen["requests"] += 1
            await self.app(scope, receive, send)

    app.add_middleware(Count)

    @app.get("/gauges", include_in_schema=False)
    async def gauges() -> dict:
        if not task:
            task.append(asyncio.create_task(look()))
        wall, cpu = time.perf_counter(), time.process_time()
        n, requests = max(len(looks), 1), max(seen["requests"], 1)
        told = {
            "pool": round(sum(out for out, _, _ in looks) / n, 1),
            "threads": round(sum(busy for _, busy, _ in looks) / n, 1),
            "loop_ms": round(1000 * sum(late for _, _, late in looks) / n, 1),
            "cpu": round((cpu - seen["cpu"]) / max(wall - seen["wall"], 0.001), 2),
            "sql": round(sql["questions"] / requests, 1),
            "sql_ms": round(1000 * sql["seconds"] / max(sql["questions"], 1), 1),
        }
        looks.clear()
        sql.update(questions=0, seconds=0.0)
        seen.update(requests=0, wall=wall, cpu=cpu)
        return told
