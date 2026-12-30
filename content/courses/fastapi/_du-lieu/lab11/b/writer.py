import asyncio
import json
import logging
import re
from collections.abc import AsyncIterator
from contextlib import aclosing

import httpx2
from fastapi.sse import ServerSentEvent
from sqlalchemy import delete, func, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from tables import Message, Parcel, Used

MOST = 60
SAVE_EVERY = 0.5
log = logging.getLogger("chat")


def one_line(text: str) -> str:
    return " ".join(text.split())


async def prompt(db: AsyncSession, chat: str, person: str, text: str) -> str:
    codes = list(dict.fromkeys(re.findall(r"SM-\d{4}", text)))
    lines = []
    if codes:
        query = select(Parcel.code, Parcel.status).where(
            Parcel.code.in_(codes), Parcel.sender == person
        )
        known = dict((await db.execute(query)).tuples().all())
        lines = [
            "facts: "
            + ", ".join(f"{code} {known.get(code, 'unknown')}" for code in codes)
        ]
    before = select(Message.role, Message.text).where(
        Message.chat == chat, Message.text != ""
    )
    rows = (await db.execute(before.order_by(Message.place.desc()).limit(6))).all()
    lines += [f"{role}: {one_line(said)}" for role, said in reversed(rows)]
    return "\n".join([*lines, f"customer: {one_line(text)}"])


async def speak(client: httpx2.AsyncClient, words: str) -> AsyncIterator[dict]:
    async with client.stream(
        "POST", "/v1/complete", json={"prompt": words}
    ) as answer:
        answer.raise_for_status()
        async for line in answer.aiter_lines():
            if line.startswith("data: "):
                yield json.loads(line.removeprefix("data: "))


class Live:
    def __init__(self) -> None:
        self.events: list[tuple[str, object]] = []
        self.bell = asyncio.Event()
        self.task: asyncio.Task | None = None
        self.ending = (
            False  # from here on nobody may cancel: the last line is being written
        )

    def add(self, kind: str, data: object) -> None:
        self.events.append((kind, data))
        self.bell.set()
        self.bell = asyncio.Event()

    async def read(self, after: int) -> AsyncIterator[ServerSentEvent]:
        while True:
            while after < len(self.events):
                kind, data = self.events[after]
                after += 1
                yield ServerSentEvent(data=data, event=kind, id=str(after))
                if kind != "word":
                    return
            await self.bell.wait()


def from_table(message: Message) -> Live:
    live = Live()
    words = re.findall(r"\S+\s*", message.text)
    for word in words:
        live.add("word", word)
    if message.state == "done":
        live.add("done", {"words": len(words)})
    else:
        live.add("failed", {"reason": message.reason})
    return live


class Desk:
    def __init__(
        self, client: httpx2.AsyncClient, sessions: async_sessionmaker
    ) -> None:
        self.client, self.sessions = client, sessions
        self.live: dict[str, Live] = {}

    def begin(self, id: str, person: str, words: str) -> None:
        live = self.live[id] = Live()
        live.task = asyncio.create_task(self.write(live, id, person, words))

    async def save(
        self, id: str, person: str, live: Live, already: int, **end
    ) -> int:
        words = [data for kind, data in live.events if kind == "word"]
        async with self.sessions.begin() as db:
            await db.execute(
                update(Message)
                .where(Message.id == id)
                .values(text="".join(words), **end)
            )
            if new := len(words) - already:
                row = insert(Used).values(
                    person=person, day=func.current_date(), words=new
                )
                await db.execute(
                    row.on_conflict_do_update(
                        index_elements=["person", "day"],
                        set_={"words": Used.words + new},
                    )
                )
        return len(words)

    async def write(self, live: Live, id: str, person: str, words: str) -> None:
        saved, reason, state = 0, "cut_off", "failed"
        clock = asyncio.get_running_loop().time
        last = clock()
        try:
            async with aclosing(speak(self.client, words)) as model:
                async for part in model:
                    if "text" in part:
                        live.add("word", part["text"])
                        if clock() - last > SAVE_EVERY:
                            saved = await self.save(id, person, live, saved)
                            last = clock()
                    if "stop" in part or len(live.events) == MOST:
                        state, reason = "done", None
                        break
        except asyncio.CancelledError:
            reason = "stopped"
        except httpx2.HTTPStatusError:
            reason = "busy"
        except httpx2.TimeoutException:
            reason = "silent"
        except (httpx2.HTTPError, ValueError):
            reason = "cut_off"
        live.ending = True
        count = len(live.events)
        await self.save(id, person, live, saved, state=state, reason=reason)
        live.add(
            *(
                ("done", {"words": count})
                if state == "done"
                else ("failed", {"reason": reason})
            )
        )
        self.live.pop(id, None)

    async def stop(self, id: str) -> None:
        if live := self.live.get(id):
            if not live.ending:
                live.task.cancel()
            await asyncio.wait({live.task})


async def tidy_up(sessions: async_sessionmaker) -> None:
    """whatever was still being written when the plug was pulled"""
    async with sessions.begin() as db:
        await db.execute(
            update(Message)
            .where(Message.state == "writing")
            .values(state="failed", reason="interrupted")
        )
