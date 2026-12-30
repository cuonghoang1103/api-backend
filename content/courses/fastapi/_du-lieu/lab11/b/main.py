import asyncio
import base64
import json
from collections.abc import AsyncIterator
from contextlib import aclosing, asynccontextmanager
from datetime import UTC, datetime, timedelta
from typing import Annotated

import httpx2
import jwt
from fastapi import (
    Depends,
    FastAPI,
    Form,
    Header,
    HTTPException,
    Query,
    Request,
    Response,
)
from fastapi.security import OAuth2PasswordBearer
from fastapi.sse import EventSourceResponse
from pwdlib import PasswordHash
from pydantic import BaseModel, StringConstraints
from sqlalchemy import func, select, text, tuple_
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from settings import settings
from tables import Account, Chat, Message, Used, new_id
from writer import Desk, from_table, prompt, tidy_up

engine = create_async_engine(
    settings.place, pool_pre_ping=True, connect_args={"connect_timeout": 2}
)
sessions = async_sessionmaker(engine, expire_on_commit=False)
KEY = settings.key.get_secret_value()
keep = PasswordHash.recommended()
NOBODY = keep.hash("nobody has this password")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await tidy_up(sessions)
    clocks = httpx2.Timeout(5, read=2)
    async with httpx2.AsyncClient(
        base_url=settings.model, timeout=clocks
    ) as client:
        yield {"desk": Desk(client, sessions)}
    await engine.dispose()


app = FastAPI(lifespan=lifespan)


async def get_db() -> AsyncIterator[AsyncSession]:
    async with sessions() as db:
        yield db


# scope="function": an open stream must not keep a line to the database
Db = Annotated[AsyncSession, Depends(get_db, scope="function")]


def get_person(
    token: Annotated[str, Depends(OAuth2PasswordBearer("v1/token"))],
) -> str:
    try:
        return jwt.decode(
            token, KEY, algorithms=["HS256"], options={"require": ["exp", "sub"]}
        )["sub"]
    except jwt.PyJWTError:
        raise HTTPException(
            401, "please log in", {"WWW-Authenticate": "Bearer"}
        ) from None


Me = Annotated[str, Depends(get_person)]


async def get_chat(id: str, me: Me, db: Db) -> Chat:
    chat = await db.scalar(select(Chat).where(Chat.id == id, Chat.owner == me))
    if chat is None:
        raise HTTPException(404, "not found")
    return chat


async def get_answer(id: str, me: Me, db: Db) -> Message:
    query = select(Message).join(Chat, Chat.id == Message.chat)
    answer = await db.scalar(
        query.where(Message.id == id, Message.role == "assistant", Chat.owner == me)
    )
    if answer is None:
        raise HTTPException(404, "not found")
    return answer


MyChat = Annotated[Chat, Depends(get_chat)]
MyAnswer = Annotated[Message, Depends(get_answer)]


class NewChat(BaseModel):
    title: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)
    ] = "New chat"


class ChatOut(BaseModel):
    id: str
    title: str
    created: datetime


class Page(BaseModel):
    items: list[ChatOut]
    next: str | None


class MessageOut(BaseModel):
    id: str
    role: str
    text: str
    state: str
    reason: str | None


class WholeChat(ChatOut):
    messages: list[MessageOut]


class Question(BaseModel):
    text: Annotated[
        str, StringConstraints(min_length=1, max_length=1000, pattern=r"\S")
    ]


@app.get("/health/live")
async def live() -> dict:
    return {"ok": True}


@app.get("/health/ready")
async def ready() -> dict:
    try:
        async with engine.connect() as db:
            await db.execute(text("SELECT 1"))
    except (SQLAlchemyError, OSError, TimeoutError):
        raise HTTPException(503, "not ready") from None
    return {"ok": True}


@app.post("/v1/token")
async def token(
    username: Annotated[str, Form()], password: Annotated[str, Form()], db: Db
) -> dict:
    account = await db.get(Account, username)
    good = await asyncio.to_thread(
        keep.verify, password, account.password if account else NOBODY
    )
    if not (account and good):
        raise HTTPException(
            401, "wrong name or password", {"WWW-Authenticate": "Bearer"}
        )
    paper = {"sub": username, "exp": datetime.now(UTC) + timedelta(minutes=60)}
    return {
        "access_token": jwt.encode(paper, KEY, "HS256"),
        "token_type": "bearer",
        "expires_in": 3600,
    }


@app.post("/v1/chats", status_code=201, response_model=ChatOut)
async def new_chat(new: NewChat, me: Me, db: Db):
    chat = Chat(owner=me, title=new.title)
    db.add(chat)
    await db.commit()
    await db.refresh(chat)
    return chat


def wrap(chat: Chat) -> str:
    return base64.urlsafe_b64encode(
        json.dumps([chat.created.isoformat(), chat.id]).encode()
    ).decode()


def unwrap(cursor: str) -> tuple[datetime, str]:
    try:
        at, id = json.loads(base64.urlsafe_b64decode(cursor))
        return datetime.fromisoformat(at), str(id)
    except (ValueError, TypeError):
        raise HTTPException(422, "I did not write this page mark") from None


@app.get("/v1/chats", response_model=Page)
async def my_chats(
    me: Me,
    db: Db,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
    before: str | None = None,
):
    query = (
        select(Chat)
        .where(Chat.owner == me)
        .order_by(Chat.created.desc(), Chat.id.desc())
        .limit(limit + 1)
    )
    if before is not None:
        query = query.where(tuple_(Chat.created, Chat.id) < unwrap(before))
    found = list(await db.scalars(query))
    return {
        "items": found[:limit],
        "next": wrap(found[limit - 1]) if len(found) > limit else None,
    }


@app.get("/v1/chats/{id}", response_model=WholeChat)
async def whole_chat(chat: MyChat, db: Db, request: Request):
    rows = list(
        await db.scalars(
            select(Message).where(Message.chat == chat.id).order_by(Message.place)
        )
    )
    messages = [
        MessageOut.model_validate(row, from_attributes=True) for row in rows
    ]
    for message in messages:
        if message.state == "writing" and (
            now := request.state.desk.live.get(message.id)
        ):
            message.text = "".join(
                data for kind, data in now.events if kind == "word"
            )
        elif (
            message.state == "writing"
        ):  # it has come to its end between the two looks
            row = next(row for row in rows if row.id == message.id)
            await db.refresh(row)
            message.text, message.state, message.reason = (
                row.text,
                row.state,
                row.reason,
            )
    return {
        "id": chat.id,
        "title": chat.title,
        "created": chat.created,
        "messages": messages,
    }


@app.delete("/v1/chats/{id}", status_code=204)
async def forget(chat: MyChat, db: Db, request: Request) -> None:
    writing = select(Message.id).where(
        Message.chat == chat.id, Message.state == "writing"
    )
    ids = list(await db.scalars(writing))
    await db.commit()
    for id in ids:
        await request.state.desk.stop(id)
    await db.delete(chat)
    await db.commit()


@app.post("/v1/chats/{id}/messages", status_code=202)
async def ask(
    question: Question, chat: MyChat, me: Me, db: Db, request: Request
) -> dict[str, str]:
    today = select(Used.words).where(
        Used.person == me, Used.day == func.current_date()
    )
    if (await db.scalar(today) or 0) >= settings.daily:
        rest = await db.scalar(
            text(
                "SELECT ceil(extract(epoch FROM current_date + 1 - now()::timestamp))::int"
            )
        )
        raise HTTPException(
            429, "enough words for today", {"Retry-After": str(max(rest, 1))}
        )
    words = await prompt(db, chat.id, me, question.text)
    place = 1 + (
        await db.scalar(
            select(func.coalesce(func.max(Message.place), 0)).where(
                Message.chat == chat.id
            )
        )
    )
    asked, answer = new_id(), new_id()
    db.add(
        Message(
            id=asked, chat=chat.id, place=place, role="customer", text=question.text
        )
    )
    db.add(
        Message(
            id=answer,
            chat=chat.id,
            place=place + 1,
            role="assistant",
            state="writing",
        )
    )
    try:
        await db.commit()
    except IntegrityError:
        raise HTTPException(409, "an answer is still being written") from None
    request.state.desk.begin(answer, me, words)
    return {"question": asked, "answer": answer}


async def place_in(
    answer: MyAnswer,
    db: Db,
    request: Request,
    last_event_id: Annotated[int, Header(ge=0)] = 0,
):
    now = request.state.desk.live.get(answer.id)
    if now is None:
        await db.refresh(answer)  # it may have come to its end just now
        now = from_table(answer)
    if (
        now.events
        and now.events[-1][0] != "word"
        and last_event_id >= len(now.events)
    ):
        raise HTTPException(204)
    return now, last_event_id


@app.get("/v1/answers/{id}/events", response_class=EventSourceResponse)
async def events(place: Annotated[tuple, Depends(place_in, scope="function")]):
    now, after = place
    async with aclosing(now.read(after)) as news:
        async for event in news:
            yield event


@app.delete("/v1/answers/{id}", status_code=204)
async def stop(answer: MyAnswer, request: Request) -> Response:
    await request.state.desk.stop(answer.id)
    return Response(status_code=204)
