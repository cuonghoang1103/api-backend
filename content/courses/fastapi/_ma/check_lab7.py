"""⟦Marks Lab 7: plays the model, and a phone that keeps losing its connection.|||Chấm Lab 7: đóng vai mô hình, và một chiếc điện thoại cứ mất sóng.⟧

uv run check_lab7.py          ⟦takes about half a minute|||mất chừng nửa phút⟧

⟦It starts your main.py itself, with MODEL, GRACE=1 and KEEP=2 in the environment.|||Nó tự bật main.py của bạn, đặt sẵn MODEL, GRACE=1 và KEEP=2 trong môi trường.⟧
⟦It asks only for what the contract in Lesson 7.6 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 7.6 có viết. Dựng thế nào là tuỳ bạn.⟧
"""

import asyncio
import json
import os
import random
import socket
import subprocess
import sys
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from itertools import count
from typing import NamedTuple

import httpx2

GRACE, KEEP = 1.0, 2.0
SECRET = "model-7.internal"
WORDS = "Đơn SM-2052 đang ở trên xe, tới Huế trước sáu giờ chiều nay nhé .".split()
NUMBER = count(1)


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


def until(ready, seconds: float) -> bool:
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if ready():
            return True
        time.sleep(0.03)
    return bool(ready())


class Model:
    """⟦The pretend model. The first word of the question is its mood.|||Mô hình giả. Từ đầu tiên của câu hỏi là tính khí của nó.⟧"""

    def __init__(self):
        self.asked: list[str] = []
        self.spoken: dict[str, int] = {}
        self.open: set[str] = set()
        ready = threading.Event()

        async def run():
            home = ("127.0.0.1", 0)
            server = await asyncio.start_server(self.desk, *home, backlog=200)
            self.url = "http://127.0.0.1:%d" % server.sockets[0].getsockname()[1]
            ready.set()
            await asyncio.Event().wait()

        threading.Thread(target=asyncio.run, args=(run(),), daemon=True).start()
        ready.wait()

    async def desk(self, reader, writer) -> None:
        try:
            await self.talk(reader, writer)
        except (OSError, asyncio.IncompleteReadError):
            pass
        finally:
            writer.close()

    async def talk(self, reader, writer) -> None:
        head = (await reader.readuntil(b"\r\n\r\n")).decode().lower()
        size = int(head.partition("content-length:")[2].split("\r\n")[0] or 0)
        try:
            prompt = str(json.loads(await reader.readexactly(size))["prompt"])
        except (ValueError, KeyError, TypeError):
            prompt = "?"
        self.asked.append(prompt)
        if not head.startswith("post /v1/complete "):
            prompt = "busy"
        mood = prompt.split()[0]
        if mood == "busy":
            page = f"{SECRET} is overloaded".encode()
            writer.write(b"HTTP/1.1 503 Busy\r\nConnection: close\r\n")
            writer.write(b"Content-Length: %d\r\n\r\n%s" % (len(page), page))
            return await writer.drain()
        writer.write(b"HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\n")
        writer.write(b"Connection: close\r\nTransfer-Encoding: chunked\r\n\r\n")
        left = asyncio.create_task(reader.read(1))
        self.open.add(prompt)
        self.spoken[prompt] = 0
        pace = {"slow": 0.15, "endless": 0.01, "quick": 0.002}.get(mood, 0.05)
        try:
            for number in count(1):
                silent = mood == "freeze" and number == 6
                if (await asyncio.wait({left}, timeout=30 if silent else pace))[0]:
                    return
                if number == 6 and mood in ("cut", "mute"):
                    writer.write(b"" if mood == "cut" else b"0\r\n\r\n")
                    return await writer.drain()
                last = number > len(WORDS) and mood not in ("endless", "slow")
                part = {"text": WORDS[(number - 1) % len(WORDS)] + " "}
                if last:
                    part = {"stop": "end", "tokens": len(WORDS)}
                line = f"data: {json.dumps(part, ensure_ascii=False)}\n\n".encode()
                writer.write(b"%x\r\n%s\r\n" % (len(line), line))
                await writer.drain()
                if last:
                    writer.write(b"0\r\n\r\n")
                    return await writer.drain()
                self.spoken[prompt] = number
        finally:
            left.cancel()
            self.open.discard(prompt)


MODEL = Model()


class House:
    """⟦your server|||máy chủ của bạn⟧"""

    def __init__(self):
        with socket.socket() as door:
            door.bind(("127.0.0.1", 0))
            port = door.getsockname()[1]
        self.url = f"http://127.0.0.1:{port}"
        self.said = tempfile.TemporaryFile()
        settings = {"MODEL": MODEL.url, "GRACE": str(GRACE), "KEEP": str(KEEP)}
        words = f"-m uvicorn main:app --port {port} --log-level warning"
        self.process = subprocess.Popen(
            [sys.executable, *words.split()],
            env=os.environ | settings,
            stdout=self.said,
            stderr=self.said,
        )
        self.client = httpx2.Client(base_url=self.url, timeout=10)

    def trouble(self) -> str:
        def up() -> bool:
            try:
                return self.client.get("/v1/health").status_code == 200
            except httpx2.HTTPError:
                return False

        if until(lambda: up() or self.process.poll() is not None, 15) and up():
            return ""
        return f"GET /v1/health does not say 200. The server says: {self.last()}"

    def last(self) -> str:
        self.said.seek(0)
        lines = self.said.read().decode(errors="replace").strip().splitlines()
        return lines[-1][:200] if lines else "nothing"


class Event(NamedTuple):
    id: int
    kind: str
    data: object


class Phone:
    """⟦A listener that can lose its connection.|||Một người nghe có thể mất sóng.⟧"""

    def __init__(self, id: str, after: int | None = None):
        headers = {} if after is None else {"Last-Event-ID": str(after)}
        self.call = HOUSE.client.stream(
            "GET", f"/v1/answers/{id}/events", headers=headers
        )
        self.answer = self.call.__enter__()
        self.status = self.answer.status_code
        self.lines = self.answer.iter_lines()
        if self.status == 200:
            kind = self.answer.headers.get("content-type", "")
            need(kind.startswith("text/event-stream"), f"content-type {kind!r}")

    def hang_up(self) -> None:
        self.call.__exit__(None, None, None)

    def events(self):
        kind, data, number = "message", None, None
        end = time.monotonic() + 15
        try:
            for line in self.lines:
                need(time.monotonic() < end, "after 15 seconds still no end")
                word, _, value = line.partition(":")
                value = value.removeprefix(" ")
                if word == "event":
                    kind = value
                elif word == "data":
                    data = value
                elif word == "id":
                    number = value
                elif not line and data is not None:
                    need(
                        str(number).isdigit(),
                        f"the event {kind} has id {number!r}, not a number",
                    )
                    yield Event(int(number), kind, json.loads(data))
                    kind, data = "message", None
        except httpx2.ReadTimeout:
            raise Wrong("10 seconds without a new event") from None
        except httpx2.HTTPError as e:
            raise Wrong(f"the stream broke: {type(e).__name__}") from None
        except json.JSONDecodeError:
            raise Wrong(f"data is not JSON: {data[:40]!r}") from None


def ask(mood: str) -> tuple[str, str]:
    text = f"{mood} question {next(NUMBER)}"
    answer = HOUSE.client.post("/v1/answers", json={"text": text})
    need(answer.status_code == 202, f"POST gives {answer.status_code}, not 202")
    id = answer.json().get("id")
    need(isinstance(id, str) and id != "", f"no id in {answer.text[:80]}")
    return id, text


def listen(id: str, after: int | None = None, most: int = 9999) -> list[Event]:
    phone, got = Phone(id, after), []
    need(phone.status == 200, f"events: {phone.status}, not 200")
    for event in phone.events():
        got.append(event)
        if len(got) == most:
            break
    phone.hang_up()
    return got


def look(id: str) -> dict:
    answer = HOUSE.client.get(f"/v1/answers/{id}")
    need(answer.status_code == 200, f"GET the answer: {answer.status_code}")
    return answer.json()


def complete(events: list[Event], n: int = len(WORDS)) -> None:
    """⟦all words, in order, numbered without a gap, and one end|||đủ từ, đúng thứ tự, đánh số không hở, và một kết thúc⟧"""
    said = [e.data for e in events if e.kind == "word"]
    want = [WORDS[k % len(WORDS)] + " " for k in range(n)]
    need(said == want, f"{len(said)} words instead of {n}, or in a wrong order")
    numbers = [e.id for e in events]
    need(numbers == list(range(1, n + 2)), f"the ids are {numbers[:20]}")
    need(events[-1].kind == "done", f"the last event is {events[-1].kind}")
    need(events[-1].data == {"words": n}, f"done says {events[-1].data}")


def asked_once(text: str) -> None:
    times = MODEL.asked.count(text)
    need(times == 1, f"the model was asked {times} times for one question")


def model_stops(text: str, seconds: float, why: str) -> None:
    stopped = until(lambda: text not in MODEL.open, seconds)
    need(stopped, f"{why}, and {seconds} s later the model still speaks")


def ask_and_listen():
    start = time.monotonic()
    id, text = ask("normal")
    took = time.monotonic() - start
    need(took < 0.4, f"POST took {took:.1f} s: it must not wait for the model")
    complete(listen(id))
    asked_once(text)
    state = look(id)
    need(state["state"] == "done", f"afterwards the state is {state['state']}")
    need(state["text"] == " ".join(WORDS) + " ", f"text: {state['text'][:50]!r}")


def word_by_word():
    id, text = ask("slow")
    phone, times = Phone(id), []
    for event in phone.events():
        times.append(MODEL.spoken[text] - event.id)
        if event.id == 6:
            break
    need(max(times) <= 1, f"word 1 to 6 arrive up to {max(times)} words late")
    need(look(id)["state"] == "writing", "meanwhile the state is not 'writing'")
    phone.hang_up()


def refusals():
    post = HOUSE.client.post
    for text in ("", "x" * 501):
        status = post("/v1/answers", json={"text": text}).status_code
        need(status == 422, f"a text of {len(text)} characters: {status}")
    for path in ("", "/events"):
        status = HOUSE.client.get(f"/v1/answers/nobody{path}").status_code
        need(status == 404, f"GET /v1/answers/nobody{path}: {status}")
    status = HOUSE.client.delete("/v1/answers/nobody").status_code
    need(status == 404, f"DELETE for an unknown id: {status}")
    id, _ = ask("normal")
    for value in ("abc", "-1"):
        header = {"Last-Event-ID": value}
        path = f"/v1/answers/{id}/events"
        with HOUSE.client.stream("GET", path, headers=header) as answer:
            status = answer.status_code
        need(status == 422, f"Last-Event-ID: {value} gives {status}")


def tunnel():
    id, text = ask("normal")
    first = listen(id, most=4)
    time.sleep(0.4)
    complete(first + listen(id, after=4))
    asked_once(text)


def tunnel_after_tunnel():
    id, text = ask("normal")
    got: list[Event] = []
    for _ in range(40):
        got += listen(id, after=len(got), most=random.choice((1, 1, 2, 3)))
        if got[-1].kind != "word":
            break
    complete(got)
    asked_once(text)


def too_late():
    id, text = ask("quick")
    listen(id, most=1)
    until(lambda: look(id)["state"] == "done", 3)
    everything = listen(id)
    complete(everything)
    complete(everything[:10] + listen(id, after=10))
    phone = Phone(id, after=len(everything))
    phone.hang_up()
    need(
        phone.status == 204,
        f"all is known already: {phone.status}; 204 tells EventSource to stop",
    )
    asked_once(text)


def two_screens():
    id, text = ask("normal")
    asleep = Phone(id)  # ⟦does not read|||không đọc gì⟧
    with ThreadPoolExecutor(3) as people:
        results = list(people.map(lambda _: listen(id), range(3)))
    for events in results:
        complete(events)
    asked_once(text)
    asleep.hang_up()


def nobody_listens():
    id, text = ask("slow")
    listen(id, most=3)
    time.sleep(GRACE * 0.6)
    need(text in MODEL.open, "somebody left, and the model was stopped at once")
    model_stops(text, GRACE * 0.4 + 1, "nobody has listened for GRACE seconds")
    unheard, silence = ask("slow")
    model_stops(silence, GRACE + 1, "nobody ever came to listen")
    need(look(id)["state"] == "stopped", f"the state is {look(id)['state']}")
    end = listen(id, after=3)
    need(end[-1].kind == "failed", f"whoever comes back sees {end[-1].kind}")
    need(end[-1].data == {"reason": "stopped"}, f"failed says {end[-1].data}")


def back_in_time():
    id, text = ask("slow")
    got = listen(id, most=2)
    for _ in range(3):
        time.sleep(GRACE * 0.7)
        got += listen(id, after=len(got), most=2)
    need(text in MODEL.open, "the model was stopped although people came back")
    phone, start = Phone(id, after=len(got)), time.monotonic()
    for event in phone.events():
        got.append(event)
        if time.monotonic() - start > GRACE * 1.5:
            break
    need(got[-1].kind == "word", "it stopped while somebody was listening")
    second = Phone(id, after=len(got))
    phone.hang_up()
    time.sleep(GRACE * 1.4)
    need(text in MODEL.open, "one of two left, and the other lost the answer")
    second.hang_up()
    need([e.id for e in got] == list(range(1, len(got) + 1)), "gaps in the ids")
    asked_once(text)


def stop_button():
    id, text = ask("slow")
    phone = Phone(id)
    events = phone.events()
    next(events)
    status = HOUSE.client.delete(f"/v1/answers/{id}").status_code
    need(status == 204, f"DELETE gives {status}")
    model_stops(text, 0.5, "the stop button was pressed")
    rest = list(events)
    end = rest[-1] if rest else None
    need(end and end[1:] == ("failed", {"reason": "stopped"}), f"the end is {end}")
    need(look(id)["state"] == "stopped", f"the state is {look(id)['state']}")
    again = HOUSE.client.delete(f"/v1/answers/{id}").status_code
    need(again == 204, f"pressing stop twice gives {again}")
    more = listen(id)
    need([e.kind for e in more].count("failed") == 1, "two ends for one answer")
    phone.hang_up()


def trouble_with_the_model():
    for mood, words, reason in (
        ("busy", 0, "busy"),
        ("freeze", 5, "silent"),
        ("cut", 5, "cut_off"),
        ("mute", 5, "cut_off"),
    ):
        id, text = ask(mood)
        start = time.monotonic()
        events = listen(id)
        took = time.monotonic() - start
        kinds = [e.kind for e in events]
        want = ["word"] * words + ["failed"]
        need(kinds == want, f"{mood}: the events are {kinds}")
        end = events[-1].data
        need(end == {"reason": reason}, f"{mood}: failed says {end}, not {reason}")
        need(took < 3, f"{mood}: that took {took:.1f} s")
        state = look(id)
        need(state["state"] == "failed", f"{mood}: the state is {state['state']}")
        hidden = SECRET not in str((events, state))
        need(hidden, f"{mood}: {SECRET} is visible outside")


def no_end():
    id, text = ask("endless")
    complete(listen(id), 50)
    model_stops(text, 0.5, "50 words are enough")


def spring_cleaning():
    many = [ask("slow") for _ in range(40)]
    quick, _ = ask("quick")
    complete(listen(quick))
    for id, _ in many[:20]:
        listen(id, most=1)
    for _, text in many:
        model_stops(text, GRACE + 1.5, "40 answers were left alone")
    time.sleep(KEEP + 0.7)
    left = 0
    for id in [quick, *(id for id, _ in many)]:
        left += HOUSE.client.get(f"/v1/answers/{id}").status_code != 404
    need(left == 0, f"{left} of 41 old answers are still in memory after KEEP")
    id, _ = ask("normal")
    complete(listen(id))
    return "40 left alone, 0 still speaking, 0 remembered"


CHECKS = [
    ("ask, listen, look", ask_and_listen),
    ("each word when it is spoken, not at the end", word_by_word),
    ("404 and 422 are real status codes", refusals),
    ("the tunnel: gone after word 4, back again", tunnel),
    ("one tunnel after the other", tunnel_after_tunnel),
    ("much too late, and 204 when there is nothing left", too_late),
    ("three screens and a sleeper, one model", two_screens),
    ("nobody listens: the model stops", nobody_listens),
    ("back in time: the model goes on", back_in_time),
    ("the stop button", stop_button),
    ("busy, silent, cut off", trouble_with_the_model),
    ("the model that never ends", no_end),
    ("spring cleaning", spring_cleaning),
]


def main() -> int:
    trouble, points = HOUSE.trouble(), 0
    try:
        for title, check in CHECKS:
            try:
                need(not trouble, trouble)
                more = check()
                points += 5
                more = f"\n       {more}" if more else ""
                print(f"  5  {title}{more}", flush=True)
            except Wrong as e:
                print(f"  0  {title}\n       {e}", flush=True)
            except Exception as e:
                why = f"{type(e).__name__}: {str(e)[:200]}"
                print(f"  0  {title}\n       {why}", flush=True)
    finally:
        HOUSE.process.kill()
    print(f"{points} of {5 * len(CHECKS)} points")
    return 0 if points == 5 * len(CHECKS) else 1


if __name__ == "__main__":
    HOUSE = House()
    sys.exit(main())
