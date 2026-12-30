import hashlib
import hmac
import json
import os
import re
import secrets
import sys
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import Body, Depends, FastAPI, Form, Header, HTTPException, Query
from fastapi.responses import StreamingResponse
from fastapi.security import OAuth2PasswordBearer
from pwdlib import PasswordHash
from sqlalchemy import func, text, update
from sqlalchemy.exc import SQLAlchemyError
from sqlmodel import Session, desc, select

from tables import Chat, Login, Parcel, Person, Round, Spent, engine
from writer import Book, begin, open_books, stop

KEY = os.environ.get("CHAT_KEY", "").encode()
if len(KEY) < 32:
    sys.exit("CHAT_KEY is missing or too short")
DAILY = int(os.environ.get("CHAT_DAILY", "2000"))
keep = PasswordHash.recommended()
NOBODY = keep.hash(secrets.token_hex())


@asynccontextmanager
async def lifespan(app: FastAPI):
    with Session(engine) as db:
        db.exec(
            update(Round)
            .where(Round.state == "writing")
            .values(state="failed", reason="interrupted")
        )
        db.commit()
    yield


app = FastAPI(lifespan=lifespan, title="Sao Mai Express, the assistant")


def session():
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(session, scope="function")]


def digest(token: str) -> str:
    return hmac.new(KEY, token.encode(), hashlib.sha256).hexdigest()


def who(
    db: Db, token: Annotated[str, Depends(OAuth2PasswordBearer("/v1/token"))]
) -> str:
    login = db.get(Login, digest(token))
    if login is None or login.until < datetime.now(UTC):
        raise HTTPException(401, "please log in", {"WWW-Authenticate": "Bearer"})
    return login.person


Me = Annotated[str, Depends(who)]


def missing() -> HTTPException:
    return HTTPException(404, "there is no such thing")


def chat_of(db: Session, id: str, me: str, lock: bool = False) -> Chat:
    query = select(Chat).where(Chat.id == id, Chat.owner == me)
    chat = db.exec(query.with_for_update() if lock else query).first()
    if chat is None:
        raise missing()
    return chat


def round_of(db: Session, id: str, me: str) -> Round:
    found = db.exec(
        select(Round)
        .join(Chat, Chat.number == Round.chat)
        .where(Round.answer_id == id, Chat.owner == me)
    ).first()
    if found is None:
        raise missing()
    return found


@app.get("/health/live")
def live():
    return {"ok": True}


@app.get("/health/ready")
def ready(answer: Annotated[None, Depends(lambda: None)]):
    try:
        with engine.connect() as db:
            db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(503, "not ready") from None
    return {"ok": True}


@app.post("/v1/token")
def log_in(
    db: Db, username: Annotated[str, Form()], password: Annotated[str, Form()]
):
    person = db.get(Person, username)
    good = keep.verify(password, person.password if person else NOBODY)
    if not person or not good:
        raise HTTPException(
            401, "wrong name or password", {"WWW-Authenticate": "Bearer"}
        )
    token = secrets.token_urlsafe(32)
    db.add(
        Login(
            digest=digest(token),
            person=person.id,
            until=datetime.now(UTC) + timedelta(hours=1),
        )
    )
    db.commit()
    return {"access_token": token, "token_type": "bearer", "expires_in": 3600}


def card(chat: Chat) -> dict:
    return {"id": chat.id, "title": chat.title, "created": chat.created}


@app.post("/v1/chats", status_code=201)
def new_chat(db: Db, me: Me, title: Annotated[str, Body(embed=True)] = "New chat"):
    if not 1 <= len(title := title.strip()) <= 80:
        raise HTTPException(422, "a title has 1 to 80 characters")
    chat = Chat(
        id=secrets.token_urlsafe(12),
        owner=me,
        title=title,
        created=datetime.now(UTC),
    )
    db.add(chat)
    db.commit()
    return card(chat)


@app.get("/v1/chats")
def my_chats(
    db: Db,
    me: Me,
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
    before: Annotated[int | None, Query(ge=0)] = None,
):
    query = select(Chat).where(Chat.owner == me)
    if before is not None:
        query = query.where(Chat.number < before)
    found = db.exec(query.order_by(desc(Chat.number)).limit(limit + 1)).all()
    more = str(found[limit - 1].number) if len(found) > limit else None
    return {"items": [card(chat) for chat in found[:limit]], "next": more}


@app.get("/v1/chats/{id}")
def whole_chat(db: Db, me: Me, id: str):
    chat, messages = chat_of(db, id, me), []
    for one in db.exec(
        select(Round).where(Round.chat == chat.number).order_by(Round.number)
    ):
        if one.state == "writing" and one.answer_id not in open_books:
            db.refresh(one)
        now = open_books.get(one.answer_id) if one.state == "writing" else None
        messages.append(
            {
                "id": one.question_id,
                "role": "customer",
                "text": one.question,
                "state": "done",
                "reason": None,
            }
        )
        messages.append(
            {
                "id": one.answer_id,
                "role": "assistant",
                "text": "".join(now.pieces if now else one.pieces),
                "state": one.state,
                "reason": one.reason,
            }
        )
    return card(chat) | {"messages": messages}


@app.delete("/v1/chats/{id}", status_code=204)
def forget(db: Db, me: Me, id: str) -> None:
    chat = chat_of(db, id, me)
    writing = db.exec(
        select(Round.answer_id).where(
            Round.chat == chat.number, Round.state == "writing"
        )
    ).all()
    db.commit()
    for answer in writing:
        stop(answer)
    db.delete(chat)
    db.commit()


def prompt(db: Session, chat: Chat, me: str, question: str) -> str:
    flat = lambda words: re.sub(r"\s+", " ", words).strip()
    codes, lines = [], []
    for code in re.findall(r"SM-\d{4}", question):
        if code not in codes:
            codes.append(code)
    if codes:
        mine = {
            p.code: p.status
            for p in db.exec(select(Parcel).where(Parcel.sender == me))
        }
        lines.append(
            "facts: "
            + ", ".join(f"{code} {mine.get(code, 'unknown')}" for code in codes)
        )
    said = []
    for one in db.exec(
        select(Round).where(Round.chat == chat.number).order_by(Round.number)
    ):
        said.append(f"customer: {flat(one.question)}")
        if one.pieces:
            said.append(f"assistant: {flat(''.join(one.pieces))}")
    return "\n".join([*lines, *said[-6:], f"customer: {flat(question)}"])


@app.post("/v1/chats/{id}/messages", status_code=202)
def ask(
    db: Db, me: Me, id: str, text: Annotated[str, Body(embed=True, max_length=1000)]
):
    if not text.strip():
        raise HTTPException(422, "an empty question")
    chat = chat_of(db, id, me, lock=True)
    if db.exec(
        select(Round).where(Round.chat == chat.number, Round.state == "writing")
    ).first():
        raise HTTPException(409, "one after the other")
    now = datetime.now(UTC)
    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0)
    used = db.exec(
        select(func.coalesce(func.sum(Spent.words), 0)).where(
            Spent.person == me, Spent.at >= midnight
        )
    ).one()
    if used >= DAILY:
        wait = int((midnight + timedelta(days=1) - now).total_seconds()) + 1
        raise HTTPException(429, "enough for today", {"Retry-After": str(wait)})
    words = prompt(db, chat, me, text)
    new = Round(
        question_id=secrets.token_urlsafe(12),
        answer_id=secrets.token_urlsafe(12),
        chat=chat.number,
        question=text,
    )
    db.add(new)
    ids = {"question": new.question_id, "answer": new.answer_id}
    db.commit()
    begin(ids["answer"], me, words)
    return ids


@app.get("/v1/answers/{id}/events")
def events(
    db: Db, me: Me, id: str, last_event_id: Annotated[int, Header(ge=0)] = 0
):
    row = round_of(db, id, me)
    book = open_books.get(id)
    if book is None:
        db.refresh(row)
        book = Book(id, row.pieces, row.state, row.reason)
    if book.state != "writing" and last_event_id > len(book.pieces):
        raise HTTPException(204)
    head = {"X-Accel-Buffering": "no", "Cache-Control": "no-cache"}
    return StreamingResponse(
        book.lines(last_event_id), headers=head, media_type="text/event-stream"
    )


@app.delete("/v1/answers/{id}", status_code=204)
def stop_answer(db: Db, me: Me, id: str) -> None:
    round_of(db, id, me)
    db.commit()
    stop(id)
