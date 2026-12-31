import asyncio
import json
import os
from collections.abc import AsyncIterator
from contextlib import aclosing, asynccontextmanager
from typing import Annotated
from uuid import uuid4

import httpx2
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, Field

MODEL = os.environ.get("MODEL", "http://127.0.0.1:9000")
GRACE = float(os.environ.get("GRACE", "30"))
KEEP = float(os.environ.get("KEEP", "600"))
MOST = 50
CLOCKS = httpx2.Timeout(5, read=1)


class Question(BaseModel):
    text: str = Field(min_length=1, max_length=500)


async def speak(client: httpx2.AsyncClient, prompt: str) -> AsyncIterator[dict]:
    ask = client.stream("POST", "/v1/complete", json={"prompt": prompt})
    async with ask as answer:
        answer.raise_for_status()
        async for line in answer.aiter_lines():
            if line.startswith("data: "):
                yield json.loads(line.removeprefix("data: "))


class Answer:
    """⟦One writer, any number of readers. The list of events only grows.|||Một người viết, bao nhiêu người đọc cũng được. Danh sách chỉ dài ra.⟧"""

    def __init__(self, client: httpx2.AsyncClient, text: str):
        self.events: list[tuple[str, object]] = []
        self.bell = asyncio.Event()
        self.readers = 0
        self.task = asyncio.create_task(self.write(client, text))
        self.timer = asyncio.get_running_loop().call_later(GRACE, self.task.cancel)

    def add(self, kind: str, data: object) -> None:
        if self.finished:
            return  # ⟦only the first end counts|||chỉ kết thúc đầu tiên được tính⟧
        self.events.append((kind, data))
        self.bell.set()  # ⟦wakes everybody who is waiting|||đánh thức mọi người đang chờ⟧
        self.bell = asyncio.Event()

    @property
    def finished(self) -> bool:
        return bool(self.events) and self.events[-1][0] != "word"

    async def write(self, client: httpx2.AsyncClient, text: str) -> None:
        words, reason = 0, "cut_off"
        try:
            async with aclosing(speak(client, text)) as model:
                async for part in model:
                    if "text" in part:
                        words += 1
                        self.add("word", part["text"])
                    if "stop" in part or words == MOST:
                        return self.add("done", {"words": words})
        except asyncio.CancelledError:
            reason = "stopped"
        except httpx2.HTTPStatusError:
            reason = "busy"
        except httpx2.TimeoutException:
            reason = "silent"
        except (httpx2.HTTPError, ValueError):
            pass
        self.add("failed", {"reason": reason})

    async def read(self, after: int) -> AsyncIterator[ServerSentEvent]:
        self.readers += 1
        self.timer.cancel()
        try:
            while True:
                while after < len(self.events):
                    kind, data = self.events[after]
                    after += 1
                    yield ServerSentEvent(data=data, event=kind, id=str(after))
                    if kind != "word":
                        return
                await self.bell.wait()
        finally:
            self.readers -= 1
            if not self.readers:
                loop = asyncio.get_running_loop()
                self.timer = loop.call_later(GRACE, self.task.cancel)


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with httpx2.AsyncClient(base_url=MODEL, timeout=CLOCKS) as client:
        answers: dict[str, Answer] = {}
        yield {"client": client, "answers": answers}
        for answer in answers.values():
            answer.task.cancel()


app = FastAPI(title="Tra Đơn", lifespan=lifespan)


def get_answer(id: str, request: Request) -> Answer:
    if answer := request.state.answers.get(id):
        return answer
    raise HTTPException(404, "I do not know this answer (any more)")


Known = Annotated[Answer, Depends(get_answer)]


def position(answer: Known, last_event_id: Annotated[int, Header(ge=0)] = 0) -> int:
    if answer.finished and last_event_id >= len(answer.events):
        raise HTTPException(204)  # ⟦tells EventSource: do not come back|||bảo EventSource: đừng quay lại⟧
    return last_event_id


@app.get("/v1/health")
async def health() -> dict[str, bool]:
    return {"ok": True}


@app.post("/v1/answers", status_code=202)
async def ask(question: Question, request: Request) -> dict[str, str]:
    answers, id = request.state.answers, uuid4().hex
    answer = answers[id] = Answer(request.state.client, question.text)
    loop = asyncio.get_running_loop()
    answer.task.add_done_callback(
        lambda _: loop.call_later(KEEP, answers.pop, id, None)
    )
    return {"id": id}


@app.get("/v1/answers/{id}")
async def look(answer: Known) -> dict[str, str]:
    kind, data = answer.events[-1] if answer.events else ("word", "")
    state = "writing" if kind == "word" else kind
    if data == {"reason": "stopped"}:
        state = "stopped"
    text = "".join(data for kind, data in answer.events if kind == "word")
    return {"state": state, "text": text}


@app.get("/v1/answers/{id}/events", response_class=EventSourceResponse)
async def events(answer: Known, after: Annotated[int, Depends(position)]):
    async with aclosing(answer.read(after)) as news:
        async for event in news:
            yield event


@app.delete("/v1/answers/{id}", status_code=204)
async def stop(answer: Known) -> None:
    answer.task.cancel()
