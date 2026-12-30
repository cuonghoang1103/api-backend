"""Lời giải thứ hai, dựng khác: mỗi người đọc một hàng đợi, một vòng dọn dẹp chung thay cho hẹn giờ, tự ghép byte SSE."""
import asyncio
import json
import os
import secrets
import time
from contextlib import asynccontextmanager
from dataclasses import dataclass, field

import httpx2
from fastapi import FastAPI, Header, HTTPException, Response
from fastapi.responses import StreamingResponse
from fastapi.sse import format_sse_event
from pydantic import BaseModel, StringConstraints
from typing import Annotated

MODEL, GRACE, KEEP = os.environ.get("MODEL", "http://127.0.0.1:9000"), float(os.environ.get("GRACE", 30)), float(os.environ.get("KEEP", 600))


@dataclass
class Entry:
    text: str
    pages: list[bytes] = field(default_factory=list)
    words: list[str] = field(default_factory=list)
    boxes: set[asyncio.Queue] = field(default_factory=set)
    state: str = "writing"
    quiet_since: float = field(default_factory=time.monotonic)
    ended: float | None = None
    job: asyncio.Task | None = None

    def say(self, kind, data):
        page = format_sse_event(event=kind, data_str=json.dumps(data, ensure_ascii=False), id=str(len(self.pages) + 1))
        self.pages.append(page)
        if kind != "word":
            self.ended = time.monotonic()
        for box in self.boxes:
            box.put_nowait(page)
            if self.ended:
                box.put_nowait(None)


book: dict[str, Entry] = {}


async def dictate(entry: Entry):
    clocks = httpx2.Timeout(4, read=1)
    try:
        async with httpx2.AsyncClient(timeout=clocks) as client, client.stream("POST", f"{MODEL}/v1/complete", json={"prompt": entry.text}) as answer:
            if answer.status_code != 200:
                raise BlockingIOError
            async for line in answer.aiter_lines():
                if not line.startswith("data:"):
                    continue
                part = json.loads(line[5:])
                if "stop" in part:
                    break
                entry.words.append(part["text"])
                entry.say("word", part["text"])
                if len(entry.words) >= 50:
                    break
            else:
                raise ConnectionError
        entry.state = "done"
        entry.say("done", {"words": len(entry.words)})
        return
    except asyncio.CancelledError:
        entry.state, reason = "stopped", "stopped"
    except BlockingIOError:
        entry.state, reason = "failed", "busy"
    except httpx2.TimeoutException:
        entry.state, reason = "failed", "silent"
    except (httpx2.HTTPError, ConnectionError):
        entry.state, reason = "failed", "cut_off"
    entry.say("failed", {"reason": reason})


async def housekeeping():
    while True:
        await asyncio.sleep(0.1)
        now = time.monotonic()
        for name, entry in list(book.items()):
            if entry.ended and now - entry.ended > KEEP:
                del book[name]
            elif not entry.ended and not entry.boxes and now - entry.quiet_since > GRACE:
                entry.job.cancel()


@asynccontextmanager
async def lifespan(app):
    keeper = asyncio.create_task(housekeeping())
    yield
    keeper.cancel()


app = FastAPI(lifespan=lifespan)


def find(name: str) -> Entry:
    if name not in book:
        raise HTTPException(404, "unknown")
    return book[name]


class Question(BaseModel):
    text: Annotated[str, StringConstraints(min_length=1, max_length=500)]


@app.get("/v1/health")
async def health():
    return {"ok": True}


@app.post("/v1/answers", status_code=202)
async def ask(question: Question):
    name = secrets.token_urlsafe(12)
    entry = book[name] = Entry(question.text)
    entry.job = asyncio.create_task(dictate(entry))
    return {"id": name}


@app.get("/v1/answers/{name}")
async def look(name: str):
    entry = find(name)
    return {"state": entry.state, "text": "".join(entry.words)}


@app.get("/v1/answers/{name}/events")
async def events(name: str, last_event_id: Annotated[int, Header(ge=0)] = 0):
    entry = find(name)
    if entry.ended and last_event_id >= len(entry.pages):
        return Response(status_code=204)

    async def pages():
        box = asyncio.Queue()
        for page in entry.pages[last_event_id:]:
            box.put_nowait(page)
        if entry.ended:
            box.put_nowait(None)
        entry.boxes.add(box)
        try:
            while page := await box.get():
                yield page
        finally:
            entry.boxes.discard(box)
            entry.quiet_since = time.monotonic()

    return StreamingResponse(pages(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


@app.delete("/v1/answers/{name}", status_code=204)
async def stop(name: str):
    find(name).job.cancel()
