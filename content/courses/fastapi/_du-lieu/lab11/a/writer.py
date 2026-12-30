"""One thread per answer. Whoever reads waits at a Condition."""

import json
import os
import threading
import time

import httpx2
from sqlmodel import Session, select

from tables import Round, Spent, engine

MODEL = os.environ.get("CHAT_MODEL", "http://127.0.0.1:9000")
MOST = 60


class Book:
    def __init__(
        self, id: str, pieces: list[str], state: str, reason: str | None
    ) -> None:
        self.id, self.pieces, self.state, self.reason = id, pieces, state, reason
        self.news = threading.Condition()
        self.stop = threading.Event()

    def end(self) -> tuple[str, dict]:
        if self.state == "done":
            return "done", {"words": len(self.pieces)}
        return "failed", {"reason": self.reason}

    def lines(self, after: int):
        """SSE as text, from after this number"""
        while True:
            with self.news:
                self.news.wait_for(
                    lambda: len(self.pieces) > after or self.state != "writing", 15
                )
                fresh, over = self.pieces[after:], self.state != "writing"
            for piece in fresh:
                after += 1
                yield event(after, "word", piece)
            if over:
                if after == len(self.pieces):
                    yield event(after + 1, *self.end())
                return
            if not fresh:
                yield ": still here\n\n"


def event(number: int, kind: str, data: object) -> str:
    text = json.dumps(data, ensure_ascii=False)
    return f"id: {number}\nevent: {kind}\ndata: {text}\n\n"


open_books: dict[str, Book] = {}


def save(book: Book, person: str, already: int) -> int:
    with Session(engine) as db:
        row = db.exec(select(Round).where(Round.answer_id == book.id)).one()
        row.pieces, row.state, row.reason = (
            list(book.pieces),
            book.state,
            book.reason,
        )
        if len(book.pieces) > already:
            db.add(Spent(person=person, words=len(book.pieces) - already))
        db.commit()
    return len(book.pieces)


def ask_the_model(book: Book, prompt: str, tell) -> tuple[str, str | None]:
    try:
        with (
            httpx2.Client(timeout=httpx2.Timeout(5, read=2)) as web,
            web.stream(
                "POST", MODEL + "/v1/complete", json={"prompt": prompt}
            ) as answer,
        ):
            if answer.status_code != 200:
                return "failed", "busy"
            for line in answer.iter_lines():
                if book.stop.is_set():
                    return "failed", "stopped"
                if not line.startswith("data: "):
                    continue
                part = json.loads(line[6:])
                if "stop" in part:
                    return "done", None
                tell(part["text"])
                if len(book.pieces) == MOST:
                    return "done", None
    except httpx2.TimeoutException:
        return "failed", "stopped" if book.stop.is_set() else "silent"
    except (httpx2.HTTPError, ValueError, KeyError):
        pass
    return "failed", "cut_off"


def write(book: Book, person: str, prompt: str) -> None:
    saved, last = 0, time.monotonic()

    def tell(piece: str) -> None:
        nonlocal saved, last
        with book.news:
            book.pieces.append(piece)
            book.news.notify_all()
        if time.monotonic() - last > 0.5:
            saved, last = save(book, person, saved), time.monotonic()

    state, reason = ask_the_model(book, prompt, tell)
    final = Book(book.id, book.pieces, state, reason)
    save(final, person, saved)
    with book.news:
        book.state, book.reason = state, reason
        book.news.notify_all()
    open_books.pop(book.id, None)


def begin(id: str, person: str, prompt: str) -> None:
    book = open_books[id] = Book(id, [], "writing", None)
    threading.Thread(target=write, args=(book, person, prompt), daemon=True).start()


def stop(id: str) -> None:
    if book := open_books.get(id):
        book.stop.set()
        with book.news:
            book.news.wait_for(lambda: book.state != "writing", 3)
