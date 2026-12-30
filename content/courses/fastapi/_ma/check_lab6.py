"""⟦Marks Lab 6: an awkward partner, and somebody who pulls plugs.|||Chấm Lab 6: một đối tác khó tính, và một kẻ thích rút phích.⟧

uv run check_lab6.py          ⟦takes about a minute|||mất chừng một phút⟧

⟦It EMPTIES the database of this folder, several times. The other folders are safe.|||Nó XOÁ SẠCH cơ sở dữ liệu của thư mục này, nhiều lần. Thư mục khác thì không sao.⟧
⟦It asks only for what the contract in Lesson 6.5 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 6.5 có viết. Dựng thế nào là tuỳ bạn.⟧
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
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from datetime import UTC, datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import httpx2
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.exc import OperationalError
from sqlalchemy.pool import NullPool

import pg
from stock import pour
from world import parcels

PARCELS = parcels()
CODES = sorted(PARCELS)
COLUMNS = "code sender depot cod status".split()
FIELDS = {"code", "kind", "cod", "at"}
WAIT = 0.4  # ⟦seconds; for real it would be a minute|||giây; ngoài đời thì là một phút⟧
SECRET = "teapot-4711"  # ⟦stands in the partner's error pages|||nằm trong trang lỗi của đối tác⟧
SITTING = (
    "SELECT count(*) FROM pg_stat_activity WHERE datname = current_database()"
    " AND state LIKE 'idle in transaction%'"
    " AND now() - state_change > interval '0.4 seconds'"
)
REFUSE = (
    "CREATE OR REPLACE FUNCTION marker_refuses() RETURNS trigger LANGUAGE plpgsql"
    " AS $$ BEGIN RAISE EXCEPTION 'the marker says no'; END $$"
)


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


def until(ready, seconds: float) -> bool:
    """⟦waits for something, but not for ever|||chờ một điều gì đó, nhưng không chờ mãi⟧"""
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if ready():
            return True
        time.sleep(0.05)
    return bool(ready())


class Partner:
    """⟦The other company. `mood(code, n)` decides about the n-th call for a parcel:
    a number, (429, seconds), "slow" or "hang".|||Công ty bên kia. `mood(code, n)` quyết định lần gọi thứ n của một đơn:
    một con số, (429, số giây), "slow" là chậm, "hang" là im lặng.⟧"""

    def __init__(self):
        self.lock = threading.Lock()
        self.reset()
        partner = self

        class Desk(BaseHTTPRequestHandler):
            def do_POST(self):
                partner.receive(self)

            def log_message(self, *_):
                pass

        class Server(ThreadingHTTPServer):
            daemon_threads = True
            request_queue_size = 128

            def handle_error(self, *_):
                pass  # ⟦the caller has been killed; that is the point|||bên gọi đã bị giết; đó chính là mục đích⟧

        self.server = Server(("127.0.0.1", 0), Desk)
        self.url = f"http://127.0.0.1:{self.server.server_port}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def reset(self, mood=lambda code, n: 200) -> None:
        with self.lock:
            self.mood = mood
            self.calls: dict[str, list] = defaultdict(list)
            self.strange: list[str] = []
            self.release = threading.Event()

    def receive(self, desk) -> None:
        raw = desk.rfile.read(int(desk.headers.get("Content-Length") or 0))
        try:
            body = json.loads(raw)
            code = str(body["code"])
        except (ValueError, KeyError, TypeError):
            body, code = None, "?"
        key = desk.headers.get("Idempotency-Key")
        with self.lock:
            calls, release = self.calls[code], self.release
            calls.append({"at": time.monotonic(), "key": key, "body": body})
            if desk.path != "/events" or body is None:
                self.strange.append(f"{desk.path} {raw[:60]!r}")
            answer = self.mood(code, len(calls))
        if answer == "hang":
            release.wait(20)
            answer = 200
        if answer == "slow":  # ⟦less than two seconds: allowed|||chưa tới hai giây: được phép⟧
            time.sleep(1.4)
            answer = 200
        status, quiet = answer if isinstance(answer, tuple) else (answer, None)
        page = json.dumps({"message": f"{SECRET} {code}"}).encode()
        desk.send_response(status)
        if quiet is not None:
            desk.send_header("Retry-After", str(quiet))
        desk.send_header("Content-Length", str(len(page)))
        desk.end_headers()
        desk.wfile.write(page)

    def total(self) -> int:
        with self.lock:
            return sum(len(calls) for calls in self.calls.values())

    def keys(self, code: str) -> list:
        with self.lock:
            return [call["key"] for call in self.calls[code]]

    def pauses(self, code: str) -> list[float]:
        with self.lock:
            times = [call["at"] for call in self.calls[code]]
        return [round(b - a, 2) for a, b in zip(times, times[1:], strict=False)]


class House:
    def __init__(self):
        limits = {"options": "-c lock_timeout=4000 -c statement_timeout=20000"}
        self.engine = create_engine(
            pg.url(), poolclass=NullPool, connect_args=limits
        )
        self.client: TestClient | None = None
        self.metadata = None
        self.running: list[subprocess.Popen] = []

    def sql(self, statement: str, **values) -> list[tuple]:
        with self.engine.begin() as connection:
            found = connection.execute(text(statement), values)
            return [tuple(row) for row in found] if found.returns_rows else []

    def fresh(self, mood=lambda code, n: 200) -> None:
        self.kill()
        PARTNER.reset(mood)
        names = inspect(self.engine).get_table_names()
        try:
            for name in names:
                for trap in ("marker_refuses", "marker_dawdles"):
                    self.sql(f'DROP TRIGGER IF EXISTS {trap} ON "{name}"')
            joined = ", ".join(f'"{name}"' for name in names)
            self.sql(f"TRUNCATE {joined} RESTART IDENTITY CASCADE")
        except OperationalError as error:
            raise Wrong("a transaction of your program is still open") from error
        pour(self.engine, self.metadata)
        self.sql("UPDATE parcels SET status = 'on_truck', cod = 1000")

    # ⟦---- programs|||---- các chương trình⟧
    def start(self, *words: str, wait: float = WAIT) -> subprocess.Popen:
        env = os.environ | {"PARTNER": PARTNER.url, "WAIT": str(wait)}
        err = tempfile.TemporaryFile()
        process = subprocess.Popen(
            [sys.executable, *words], env=env, stdout=err, stderr=err
        )
        process.err = err
        self.running.append(process)
        return process

    def worker(self, **more) -> subprocess.Popen:
        return self.start("worker.py", **more)

    def kill(self) -> None:
        for process in self.running:
            process.kill()
            process.wait()
            process.err.close()
        self.running.clear()

    def alive(self) -> None:
        for process in self.running:
            if process.poll() is not None:
                process.err.seek(0)
                last = process.err.read().decode(errors="replace").strip()
                line = last.splitlines()[-1][:150] if last else "without a word"
                raise Wrong(f"your {process.args[1]} has ended by itself: {line}")

    # ⟦---- your API|||---- API của bạn⟧
    def press(self, code: str, word: str = "delivered", want: int = 200):
        answer = self.client.post(f"/v1/parcels/{code}/{word}")
        got = answer.status_code
        need(got == want, f"POST {word} of {code}: {got} instead of {want}")
        return answer.json() if got == 200 else None

    def events(self, state: str = "") -> dict[str, dict]:
        tail = f"?state={state}" if state else ""
        answer = self.client.get(f"/v1/events{tail}")
        need(answer.status_code == 200, f"GET /v1/events: {answer.status_code}")
        need(SECRET not in answer.text, "the partner's page stands in your events")
        found = answer.json()
        twice = [c for c, n in Counter(e["code"] for e in found).items() if n > 1]
        need(not twice, f"two events for {', '.join(twice[:3])}")
        return {event["code"]: event for event in found}

    def finished(self, codes, seconds: float, state: str = "done") -> None:
        def ready() -> bool:
            self.alive()
            now = self.events()
            return all(now.get(code, {}).get("state") == state for code in codes)

        if not until(ready, seconds):
            now = self.events()
            open_ = [code for code in codes if now[code]["state"] != state]
            first = now[open_[0]]
            raise Wrong(
                f"after {seconds:g} s {len(open_)} of {len(codes)} not {state};"
                f" {first['code']}: {first['state']}, tries {first['tries']}"
            )


HOUSE = House()
PARTNER = Partner()


def two_buttons():
    HOUSE.fresh()
    need(HOUSE.client.get("/v1/health").json() == {"ok": True}, "GET /v1/health")
    for word, code in (("delivered", CODES[0]), ("returned", CODES[1])):
        got = HOUSE.press(code, word)
        need(got == {"code": code, "status": word}, f"POST {word}: {got}")
        [(status,)] = HOUSE.sql("SELECT status FROM parcels WHERE code=:c", c=code)
        need(status == word, f"after POST {word} the table says {status}")
        need(HOUSE.press(code, word) == got, f"{word}, pressed twice: other answer")
    HOUSE.press(CODES[0], "returned", 409)
    HOUSE.press(CODES[1], "delivered", 409)
    HOUSE.sql("UPDATE parcels SET status='waiting' WHERE code=:c", c=CODES[2])
    HOUSE.press(CODES[2], "delivered", 409)
    HOUSE.press("SM-9999", "delivered", 404)
    HOUSE.press("SM-9999", "returned", 404)
    found = HOUSE.events()
    need(set(found) == set(CODES[:2]), f"events after two parcels: {len(found)}")
    kinds = [found[code]["kind"] for code in CODES[:2]]
    need(kinds == ["delivered", "returned"], f"kinds: {kinds}")


def pressed_eight_times():
    HOUSE.fresh()
    with ThreadPoolExecutor(8) as crowd:
        for code in CODES[:5]:
            list(crowd.map(HOUSE.press, [code] * 8))
    found = HOUSE.events()  # ⟦complains about two events for one parcel|||tự kêu nếu một đơn có hai sự kiện⟧
    need(len(found) == 5, f"5 parcels, 8 presses each: {len(found)} events")
    time.sleep(0.3)
    need(PARTNER.total() == 0, "the API itself calls the partner; let the worker")


def both_or_neither():
    HOUSE.fresh()
    HOUSE.sql(REFUSE)
    own = set(inspect(HOUSE.engine).get_table_names()) - {"parcels"}
    need(bool(own), "besides parcels you have no table at all")
    for name in own:
        HOUSE.sql(
            f'CREATE TRIGGER marker_refuses BEFORE INSERT ON "{name}"'
            " FOR EACH ROW EXECUTE FUNCTION marker_refuses()"
        )
    answer = HOUSE.client.post(f"/v1/parcels/{CODES[0]}/delivered")
    need(answer.status_code >= 500, f"no event saved, answer {answer.status_code}")
    [(status,)] = HOUSE.sql("SELECT status FROM parcels WHERE code=:c", c=CODES[0])
    why = f"the event could not be saved, the parcel is {status}"
    need(status == "on_truck", why)
    HOUSE.fresh()
    HOUSE.sql(
        "CREATE CONSTRAINT TRIGGER marker_refuses AFTER UPDATE ON parcels"
        " DEFERRABLE INITIALLY DEFERRED"
        " FOR EACH ROW EXECUTE FUNCTION marker_refuses()"
    )
    answer = HOUSE.client.post(f"/v1/parcels/{CODES[0]}/delivered")
    need(answer.status_code >= 500, f"nothing saved, answer {answer.status_code}")
    need(not HOUSE.events(), "the parcel could not be saved, but there is an event")


def the_message():
    HOUSE.fresh()
    HOUSE.sql("UPDATE parcels SET cod = 45000 WHERE code = :c", c=CODES[0])
    before = datetime.now(UTC)
    HOUSE.press(CODES[0]), HOUSE.press(CODES[1], "returned")
    time.sleep(1.2)
    HOUSE.worker()
    HOUSE.finished(CODES[:2], 8)
    need(not PARTNER.strange, f"strange post: {PARTNER.strange[:1]}")
    both = (CODES[0], "delivered", 45000), (CODES[1], "returned", 1000)
    for code, kind, cod in both:
        [call] = PARTNER.calls[code]
        body = call["body"]
        need(set(body) == FIELDS, f"fields of the message: {sorted(body)}")
        need((body["kind"], body["cod"]) == (kind, cod), f"the message says {body}")
        at = datetime.fromisoformat(body["at"])
        need(at.tzinfo is not None, f"`at` without a time zone: {body['at']}")
        off = (at - before).total_seconds()
        need(-0.5 < off < 1, f"`at` is not the moment of the press ({off:.1f} s)")
    keys = {PARTNER.keys(code)[0] for code in CODES[:2]}
    need(None not in keys and len(keys) == 2, "each event needs its own key")


def twenty_events():
    HOUSE.fresh()
    HOUSE.worker()
    for code in CODES[:20]:
        HOUSE.press(code)
    HOUSE.finished(CODES[:20], 12)
    need(PARTNER.total() == 20, f"20 events, {PARTNER.total()} calls")
    found = HOUSE.events("done")
    need(len(found) == 20, f"?state=done: {len(found)} of 20")
    need(not HOUSE.events("waiting"), "?state=waiting shows what is done")
    need({e["tries"] for e in found.values()} == {1}, "tries is not 1")
    need({e["error"] for e in found.values()} == {None}, "done, but with an error")


def pauses_that_grow():
    HOUSE.fresh(lambda code, n: (500, 503, 502, 200)[n - 1] if n < 5 else 200)
    HOUSE.press(CODES[0])
    HOUSE.worker()
    HOUSE.finished(CODES[:1], 12)
    pauses = PARTNER.pauses(CODES[0])
    need(len(pauses) == 3, f"three failures, then 200: {len(pauses) + 1} calls")
    for number, pause in enumerate(pauses):
        least = WAIT * 2**number
        fits = least * 0.95 <= pause <= least + 1.2
        need(fits, f"pause {number + 1} is {pause} s, not about {least:g} s")
    need(len(set(PARTNER.keys(CODES[0]))) == 1, "another key for another attempt")
    ats = {call["body"]["at"] for call in PARTNER.calls[CODES[0]]}
    need(len(ats) == 1, "`at` changes from attempt to attempt")
    need(HOUSE.events()[CODES[0]]["tries"] == 4, "tries is not 4")


def hopeless():
    bad = dict(zip(CODES[:4], (400, 404, 410, 422), strict=True))
    HOUSE.fresh(lambda code, n: bad.get(code, 200))
    for code in CODES[:8]:
        HOUSE.press(code)
    HOUSE.worker()
    HOUSE.finished(CODES[4:8], 8)
    HOUSE.finished(CODES[:4], 4, "dead")
    time.sleep(3 * WAIT)
    for code, status in bad.items():
        calls = len(PARTNER.keys(code))
        need(calls == 1, f"{status} will never work, but {calls} calls")
        need(bool(HOUSE.events()[code]["error"]), "dead, and `error` is empty")


def five_and_no_more():
    HOUSE.fresh(lambda code, n: 503 if n <= 5 else 200)
    HOUSE.press(CODES[0]), HOUSE.press(CODES[1], "returned")
    before = HOUSE.events()[CODES[0]]["id"]
    retry = f"/v1/events/{before}/retry"
    need(HOUSE.client.post(retry).status_code == 409, "retry of a waiting event")
    HOUSE.worker(wait=0.1)
    HOUSE.finished(CODES[:2], 15, "dead")
    time.sleep(2)
    calls = len(PARTNER.keys(CODES[0]))
    need(calls == 5, f"always 503: {calls} calls instead of 5")
    event = HOUSE.events("dead")[CODES[0]]
    need(event["tries"] == 5 and event["error"], f"the dead event: {event}")
    got = HOUSE.client.post(retry).status_code
    need(got == 202, f"retry of a dead event: {got} instead of 202")
    HOUSE.finished(CODES[:1], 5)
    need(len(set(PARTNER.keys(CODES[0]))) == 1, "after the retry it has a new key")
    need(HOUSE.events()[CODES[1]]["state"] == "dead", "retry woke up all events")
    got = HOUSE.client.post(retry).status_code
    need(got == 409, f"retry of an event that is done: {got} instead of 409")
    ghost = before + 999 if isinstance(before, int) else str(before)[::-1]
    got = HOUSE.client.post(f"/v1/events/{ghost}/retry").status_code
    need(got in (404, 422), f"retry of an unknown event: {got}")


def please_be_quiet():
    HOUSE.fresh(lambda code, n: (429, 3) if code == CODES[0] and n == 1 else 200)
    HOUSE.press(CODES[0]), HOUSE.press(CODES[1])
    HOUSE.worker()
    HOUSE.finished(CODES[1:2], 5)
    HOUSE.finished(CODES[:1], 10)
    [pause] = PARTNER.pauses(CODES[0])
    need(2.95 <= pause <= 5, f"Retry-After: 3, but the next call after {pause} s")


def silence():
    HOUSE.fresh(lambda code, n: "hang" if code == CODES[0] and n == 1 else 200)
    HOUSE.press(CODES[0])
    HOUSE.worker()
    need(until(lambda: PARTNER.total() == 1, 6), "no call within 6 s")
    start = time.monotonic()
    for code in CODES[1:6]:
        HOUSE.press(code)
    need(time.monotonic() - start < 1, "the API waits for the worker")
    time.sleep(1)
    [(sitting,)] = HOUSE.sql(SITTING)
    need(sitting == 0, "a transaction is open while the worker waits for an answer")
    HOUSE.finished(CODES[:6], 9)
    pause = PARTNER.pauses(CODES[0])[0]
    need(2 <= pause <= 5, f"after silence the next call came after {pause} s")


def killed_in_the_middle():
    HOUSE.fresh(lambda code, n: "hang" if n == 1 else 200)
    HOUSE.press(CODES[0])
    HOUSE.worker()
    need(until(lambda: PARTNER.total() == 1, 6), "no call within 6 s")
    HOUSE.kill()
    HOUSE.worker()
    HOUSE.finished(CODES[:1], 13)
    keys = PARTNER.keys(CODES[0])
    need(len(set(keys)) == 1, "after the death of the worker: another key")
    tries = HOUSE.events()[CODES[0]]["tries"]
    need(tries == len(keys) == 2, f"{len(keys)} calls, but tries says {tries}")


# ⟦every change in your tables takes a moment longer|||mỗi thay đổi trong bảng của bạn lâu hơn một chút⟧
SLEEPY = """
CREATE OR REPLACE FUNCTION marker_dawdles() RETURNS trigger LANGUAGE plpgsql AS
$$ BEGIN PERFORM pg_sleep(0.03); RETURN NEW; END $$
"""


def two_workers():
    def slowly(code, n):
        time.sleep(0.05)
        return "slow" if code == CODES[40] else 200

    HOUSE.fresh(slowly)
    for code in CODES[:40]:
        HOUSE.press(code)
    HOUSE.sql(SLEEPY)
    for name in set(inspect(HOUSE.engine).get_table_names()) - {"parcels"}:
        HOUSE.sql(
            f'CREATE TRIGGER marker_dawdles BEFORE UPDATE ON "{name}"'
            " FOR EACH ROW EXECUTE FUNCTION marker_dawdles()"
        )
    HOUSE.worker(), HOUSE.worker()
    HOUSE.finished(CODES[:40], 15)
    HOUSE.press(CODES[40])
    HOUSE.finished(CODES[40:41], 5)
    time.sleep(0.3)
    double = [code for code in CODES[:41] if len(PARTNER.keys(code)) > 1]
    need(not double, f"two workers, {len(double)} of 41 events sent twice")


def big_night():
    dice = random.Random(24)
    HOUSE.fresh(lambda code, n: 503 if n == 1 and dice.random() < 0.2 else 200)
    with socket.socket() as free:
        free.bind(("127.0.0.1", 0))
        port = free.getsockname()[1]
    server = f"-m uvicorn main:app --log-level critical --port {port}".split()
    url, end = f"http://127.0.0.1:{port}/v1/parcels", time.monotonic() + 90
    todo, stop = list(CODES[:60]), threading.Event()

    def open_again() -> bool:
        with socket.socket() as line:
            line.settimeout(0.5)
            return line.connect_ex(("127.0.0.1", port)) == 0

    def plugs():
        """⟦every second somebody is killed, and comes back|||cứ mỗi giây có một kẻ bị giết, rồi quay lại⟧"""
        roles = [server, ["worker.py"], ["worker.py"]]
        crew = [HOUSE.start(*words, wait=0.1) for words in roles]
        until(open_again, 15)  # ⟦slow computers get their time, too|||máy chậm cũng được có thời gian⟧
        while not stop.wait(dice.uniform(0.7, 1.3)):
            who = dice.randrange(3)
            crew[who].kill()
            crew[who].wait()
            HOUSE.running.remove(crew[who])
            crew[who] = HOUSE.start(*roles[who], wait=0.1)
            until(open_again, 15)

    night = threading.Thread(target=plugs)
    night.start()
    try:
        with httpx2.Client(timeout=2) as driver:
            while todo and time.monotonic() < end:
                try:
                    if driver.post(f"{url}/{todo[0]}/delivered").is_success:
                        todo.pop(0)
                        time.sleep(0.1)
                except httpx2.HTTPError:
                    time.sleep(0.1)  # ⟦no answer: the driver presses again|||không có trả lời: tài xế bấm lại⟧
    finally:
        stop.set()
        night.join()
    need(not todo, f"{len(todo)} parcels could not be reported")
    HOUSE.kill()
    HOUSE.worker(wait=0.1)
    HOUSE.finished(CODES[:60], 30)
    lost = [code for code in CODES[:60] if not PARTNER.keys(code)]
    double = [code for code in CODES[:60] if len(set(PARTNER.keys(code))) > 1]
    need(not lost, f"{len(lost)} of 60 messages never arrived")
    need(not double, f"{len(double)} of 60 parcels with two different keys")
    return f"60 parcels, {PARTNER.total()} calls, lost 0, doubled 0"


CHECKS = [
    ("two buttons, 404 and 409", two_buttons),
    ("pressed eight times, one event", pressed_eight_times),
    ("status and event: both or neither", both_or_neither),
    ("the message: four fields and a key", the_message),
    ("twenty events, each of them once", twenty_events),
    ("the partner stumbles: growing pauses, same key", pauses_that_grow),
    ("what can never work is given up at once", hopeless),
    ("five attempts, then dead, then again by hand", five_and_no_more),
    ("the partner asks for quiet", please_be_quiet),
    ("the partner says nothing at all", silence),
    ("the worker dies in the middle of a call", killed_in_the_middle),
    ("two workers do not step on each other's toes", two_workers),
    ("the big night: somebody pulls plugs", big_night),
]


def main() -> int:
    trouble = open_the_app()
    points = 0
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
            print(f"  0  {title}\n       {type(e).__name__}: {str(e)[:200]}")
    HOUSE.kill()
    if HOUSE.client:
        HOUSE.client.__exit__(None, None, None)
    print(f"{points} of {5 * len(CHECKS)} points")
    return 0 if points == 5 * len(CHECKS) else 1


def open_the_app() -> str:
    pg.empty()
    try:
        from main import app
        from tables import metadata
    except Exception as e:
        return f"tables.py needs metadata, main.py needs app: {e}"
    metadata.create_all(HOUSE.engine)
    have = inspect(HOUSE.engine)
    if "parcels" not in have.get_table_names():
        return "there is no table parcels"
    found = {column["name"] for column in have.get_columns("parcels")}
    if missing := set(COLUMNS) - found:
        return f"parcels: no column {', '.join(sorted(missing))}"
    HOUSE.metadata = metadata
    loop = {"loop_factory": asyncio.SelectorEventLoop}  # ⟦for Windows|||cho Windows⟧
    HOUSE.client = TestClient(
        app, raise_server_exceptions=False, backend_options=loop
    )
    HOUSE.client.__enter__()
    return ""


if __name__ == "__main__":
    sys.exit(main())
