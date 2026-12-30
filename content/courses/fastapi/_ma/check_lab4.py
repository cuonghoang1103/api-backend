"""⟦Marks Lab 4: your tables, your migration, your main.py.|||Chấm Lab 4: bảng, migration và main.py của bạn.⟧

uv run check_lab4.py

⟦It EMPTIES the database of this folder, several times. The other folders are safe.|||Nó XOÁ SẠCH cơ sở dữ liệu của thư mục này, nhiều lần. Thư mục khác thì không sao.⟧
⟦It asks only for what the contract in Lesson 4.6 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 4.6 có viết. Dựng thế nào là tuỳ bạn.⟧
"""

import asyncio
import subprocess
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from datetime import UTC, date, datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine, event, inspect, text
from sqlalchemy.exc import DBAPIError, OperationalError
from sqlalchemy.pool import NullPool

import pg
from stock import pour
from world import events, parcels, people

PEOPLE, PARCELS = people(), parcels()
STATES = ("waiting", "on_truck", "delivered", "returned", "lost")
CARD = "code receiver depot weight_kg fee status driver promised shop events"
LINE = "code receiver status shop last"
COLUMNS = {
    "people": "id name role depot email",
    "parcels": "code sender receiver depot weight_kg fee status driver promised",
    "events": "parcel at kind by",
}
NEW = {
    "code": "SM-3001",
    "sender": "C01",
    "receiver": "Lan",
    "depot": "HUE",
    "weight_kg": 4.7,
    "promised": "2026-12-28",
}
WAITING = sorted(c for c, p in PARCELS.items() if p["status"] == "waiting")
ON_TRUCK = sorted(c for c, p in PARCELS.items() if p["status"] == "on_truck")
DRIVERS = sorted(p["id"] for p in PEOPLE.values() if p["role"] == "driver")
FULL = 6

# ⟦every change takes a moment, so that others can slip in|||mỗi thay đổi đều mất một chút thời gian, để người khác kịp chen vào⟧
SLOW = (
    "CREATE FUNCTION marker_waits() RETURNS trigger LANGUAGE plpgsql AS"
    " $$ BEGIN PERFORM pg_sleep(0.04); RETURN NEW; END $$",
    "CREATE TRIGGER marker_waits BEFORE INSERT OR UPDATE ON parcels"
    " FOR EACH ROW EXECUTE FUNCTION marker_waits()",
)
FORGOTTEN = (
    "FROM pg_stat_activity WHERE datname = current_database()"
    " AND state LIKE 'idle in transaction%'"
)


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


def run(*words: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, *words], capture_output=True, encoding="utf-8", timeout=120
    )


def alembic(*words: str) -> None:
    done = run("-m", "alembic", *words)
    last = (done.stdout + done.stderr).strip().splitlines()[-1:] or ["no message"]
    need(done.returncode == 0, f"alembic {' '.join(words)}: {last[0][:300]}")


class House:
    """⟦the marker's own line to the database, and a client for your app|||đường dây riêng của bộ chấm tới cơ sở dữ liệu, và một bên gọi ứng dụng⟧"""

    def __init__(self):
        limits = {"options": "-c lock_timeout=4000 -c statement_timeout=20000"}
        self.engine = create_engine(
            pg.url(), poolclass=NullPool, connect_args=limits
        )
        self.client: TestClient | None = None
        self.metadata = None

    def sql(self, statement: str, **values) -> list[tuple]:
        with self.engine.begin() as connection:
            found = connection.execute(text(statement), values)
            return [tuple(row) for row in found] if found.returns_rows else []

    def tables(self) -> set[str]:
        return set(inspect(self.engine).get_table_names()) - {"alembic_version"}

    def fresh(self) -> None:
        names = ", ".join(f'"{name}"' for name in self.tables())
        try:
            self.sql("DROP TRIGGER IF EXISTS marker_waits ON parcels")
            self.sql("DROP FUNCTION IF EXISTS marker_waits")
            self.sql(f"TRUNCATE {names} RESTART IDENTITY CASCADE")
        except OperationalError as error:
            self.sql(f"SELECT pg_terminate_backend(pid) {FORGOTTEN}")
            raise Wrong("a transaction of your program is still open") from error
        pour(self.engine, self.metadata)

    def slow(self) -> None:
        for statement in SLOW:
            self.sql(statement)

    def ask(self, method: str, path: str, status=None, **more):
        answer = self.client.request(method, path, **more)
        if status is not None:
            right = status if isinstance(status, tuple) else (status,)
            say = f"{method} {path} {more.get('json', more.get('content', ''))}"
            got = answer.status_code
            need(got in right, f"{say}: {got}, not {' or '.join(map(str, right))}")
        return answer

    def state(self) -> list[tuple]:
        whole = self.sql("SELECT code, status, driver FROM parcels ORDER BY code")
        story = "SELECT parcel, kind, by, count(*) FROM events GROUP BY 1, 2, 3"
        return whole + sorted(self.sql(story))

    def crowd(self, jobs: list[tuple]) -> Counter:
        """⟦all at the same time|||tất cả cùng một lúc⟧"""
        with ThreadPoolExecutor(len(jobs)) as people_at_once:
            answers = people_at_once.map(
                lambda job: self.client.post(job[0], json=job[1]).status_code, jobs
            )
            return Counter(answers)


HOUSE: House


@contextmanager
def watched():
    """⟦counts the questions and the lines that come back, in every engine|||đếm câu hỏi và số dòng trả về, ở mọi engine⟧"""
    seen = Counter()

    def note(connection, cursor, statement, *rest):
        if not statement.lstrip().upper().startswith(("BEGIN", "SET", "SHOW")):
            seen["questions"] += 1
            seen["rows"] += max(cursor.rowcount, 0)

    event.listen(Engine, "after_cursor_execute", note)
    try:
        yield seen
    finally:
        event.remove(Engine, "after_cursor_execute", note)


def same_moment(one: str, other: str) -> bool:
    try:
        return datetime.fromisoformat(one) == datetime.fromisoformat(other)
    except (TypeError, ValueError):
        return False


def right_card(card: dict, row: dict, story: list[tuple[str, str]]) -> None:
    code = row["code"]
    need(set(card) == set(CARD.split()), f"the card has the fields {sorted(card)}")
    for name in set(CARD.split()) - {"shop", "events"}:
        need(card[name] == row[name], f"{code}: `{name}` is {card[name]!r}")
    shop = PEOPLE[row["sender"]]["name"]
    need(card["shop"] == shop, f"{code}: `shop` is {card['shop']!r}, not {shop!r}")
    got = card["events"]
    need(len(got) == len(story), f"{code}: {len(got)} events, not {len(story)}")
    for mine, (at, kind) in zip(got, story, strict=True):
        need(set(mine) == {"at", "kind"}, f"an event has the fields {sorted(mine)}")
        ok = mine["kind"] == kind and same_moment(mine["at"], at)
        need(ok, f"{code}: event {mine}, not {at} {kind}")


def story_of(code: str) -> list[tuple[str, str]]:
    return [(e["at"], e["kind"]) for e in events(code)]


def check_migration():
    pg.empty()
    start = "from fastapi.testclient import TestClient\nfrom main import app\n"
    done = run("-c", start + "with TestClient(app): pass")
    last = done.stderr.strip().splitlines()[-1:] or [""]
    need(done.returncode == 0, f"main.py does not start: {last[0][:300]}")
    made = HOUSE.tables()
    need(not made, f"starting main.py has made tables: {sorted(made)}")
    alembic("upgrade", "head")
    for name, columns in COLUMNS.items():
        need(name in HOUSE.tables(), f"no table {name} after alembic upgrade head")
        found = inspect(HOUSE.engine).get_columns(name)
        have = {column["name"] for column in found}
        missing = set(columns.split()) - have
        need(not missing, f"{name}: no column {', '.join(sorted(missing))}")
    found = inspect(HOUSE.engine).get_columns("events")
    kind = {column["name"]: column["type"] for column in found}
    need(getattr(kind["at"], "timezone", False), "events.at has no time zone")


def check_there_and_back():
    alembic("upgrade", "head")
    alembic("check")
    alembic("downgrade", "base")
    left = HOUSE.tables()
    need(not left, f"after alembic downgrade base there is still {sorted(left)}")
    alembic("upgrade", "head")


def check_rules():
    HOUSE.fresh()
    parcel = (
        "INSERT INTO parcels (code, sender, receiver, depot, weight_kg, fee,"
        " status, driver, promised) VALUES (:code, :sender, 'x', 'HN', :kg, :fee,"
        " :status, :driver, '2026-12-28')"
    )
    good = {"code": "SM-3001", "sender": "C01", "kg": 1, "fee": 1, "driver": None}
    good |= {"status": "waiting"}
    story = "INSERT INTO events (parcel, at, kind, by) VALUES (:p, now(), 'x', :b)"
    HOUSE.sql(parcel, **good)
    good["code"] = "SM-3002"
    for what, statement, values in (
        ("a code that exists", parcel, good | {"code": "SM-2001"}),
        ("an unknown sender", parcel, good | {"sender": "C99"}),
        ("an unknown driver", parcel, good | {"driver": "D99"}),
        ("a weight of 0", parcel, good | {"kg": 0}),
        ("a fee of -1", parcel, good | {"fee": -1}),
        ("the status `flying`", parcel, good | {"status": "flying"}),
        ("an event without a parcel", story, {"p": "SM-9999", "b": "C01"}),
        ("an event by nobody", story, {"p": "SM-2001", "b": "C99"}),
    ):
        try:
            HOUSE.sql(statement, **values)
        except DBAPIError as error:
            code = getattr(error.orig, "sqlstate", "") or ""
            need(code[:2] in ("22", "23"), f"{what}: {str(error.orig)[:200]}")
        else:
            raise Wrong(f"the database accepts {what}")


def check_card():
    HOUSE.fresh()
    with watched() as seen:
        body = HOUSE.ask("GET", "/v1/health", 200).json()
    need(body == {"ok": True}, f"/v1/health says {body}")
    need(seen["questions"] == 0, "/v1/health asks the database")
    late = "UPDATE events SET at = at + interval '3 days' WHERE parcel = 'SM-2001'"
    HOUSE.sql(late + " AND kind = 'created'")
    for code in ("SM-2006", ON_TRUCK[0], "SM-2033"):
        got = HOUSE.ask("GET", f"/v1/parcels/{code}", 200).json()
        right_card(got, PARCELS[code], story_of(code))
    got = HOUSE.ask("GET", "/v1/parcels/SM-2001", 200).json()["events"]
    kinds = [e["kind"] for e in got]
    need(kinds[-1:] == ["created"], f"events are to be sorted by `at`: {kinds}")
    HOUSE.ask("GET", "/v1/parcels/SM-9999", 404)


def newest(code: str) -> set[str]:
    story = story_of(code)
    top = max(at for at, _ in story)
    return {kind for at, kind in story if at == top}


def pages(**filters) -> list[str]:
    where = "&".join(f"{name}={value}" for name, value in filters.items())
    found, after = [], ""
    for _ in range(40):
        path = f"/v1/parcels?{where}&limit=7" + (after and f"&after={after}")
        part = [line["code"] for line in HOUSE.ask("GET", path, 200).json()]
        found += part
        if len(part) < 7:
            return found
        after = part[-1]
    raise Wrong("with `after` the list never ends")


def check_list():
    HOUSE.fresh()
    everything = sorted(PARCELS)
    got = HOUSE.ask("GET", "/v1/parcels", 200).json()
    codes = [line["code"] for line in got]
    need(codes == everything[:20], f"the first 20 by code, not {codes[:3]}… ")
    for line in HOUSE.ask("GET", "/v1/parcels?limit=100", 200).json():
        need(set(line) == set(LINE.split()), f"fields of a line: {sorted(line)}")
        row = PARCELS[line["code"]]
        right = {name: row[name] for name in ("code", "receiver", "status")}
        right |= {"shop": PEOPLE[row["sender"]]["name"], "last": line["last"]}
        need(line == right, f"the list says {line}, not {right}")
        need(line["last"] in newest(row["code"]), f"`last` is wrong: {line}")
    need(pages() == everything, "page after page with `after`: some are missing")
    for filters in (
        {"depot": "HUE"},
        {"status": "delivered"},
        {"depot": "SG", "status": "on_truck"},
        {"depot": "HN", "status": "lost"},
    ):
        right = [
            code
            for code in everything
            if all(PARCELS[code][name] == value for name, value in filters.items())
        ]
        need(pages(**filters) == right, f"the list for {filters} is wrong")
    for bad in ("limit=0", "limit=101", "status=flying", "depot=DN"):
        HOUSE.ask("GET", f"/v1/parcels?{bad}", 422)


def check_questions():
    HOUSE.fresh()
    HOUSE.ask("GET", "/v1/parcels", 200)
    for tail in ("?limit=2", "?limit=100", "/SM-2001"):
        path = f"/v1/parcels{tail}"
        with watched() as seen:
            HOUSE.ask("GET", path, 200)
        many = seen["questions"]
        need(0 < many <= 3, f"GET {path}: {many} questions, at most 3 are allowed")
    with watched() as seen:
        HOUSE.ask("GET", "/v1/parcels?limit=5", 200)
    need(seen["rows"] <= 40, f"5 lines, and {seen['rows']} rows fetched for them")


def check_numbers():
    HOUSE.fresh()
    for depot in ("HN", "HUE", "SG", "DN"):
        here = [p for p in PARCELS.values() if p["depot"] == depot]
        right = {state: 0 for state in STATES} | Counter(p["status"] for p in here)
        right["fees"] = sum(p["fee"] for p in here if p["status"] == "delivered")
        with watched() as seen:
            got = HOUSE.ask("GET", f"/v1/depots/{depot}/numbers", 200).json()
        need(got == right, f"the numbers of {depot}: {got}, not {right}")
        need(seen["questions"] <= 2, f"{seen['questions']} questions, at most 2")
        need(seen["rows"] <= 10, f"{seen['rows']} rows; let the database count")


def check_new():
    HOUSE.fresh()
    before = HOUSE.state()
    for change in (
        {"sender": "C99"},
        {"weight_kg": 0},
        {"weight_kg": 30.5},
        {"depot": "DN"},
        {"code": "SM-30011"},
        {"code": "sm-3001"},
        {"receiver": ""},
        {"receiver": "x" * 81},
        {"promised": "soon"},
        {"fee": 0},
        {"status": "delivered"},
    ):
        HOUSE.ask("POST", "/v1/parcels", 422, json=NEW | change)
    HOUSE.ask("POST", "/v1/parcels", 409, json=NEW | {"code": "SM-2001"})
    need(HOUSE.state() == before, "a refused parcel has left something behind")
    card = HOUSE.ask("POST", "/v1/parcels", 201, json=NEW).json()
    row = NEW | {"fee": 27_000, "status": "waiting", "driver": None}
    at = card["events"][0]["at"] if card.get("events") else None
    right_card(card, row, [(at, "created")])
    age = datetime.now(UTC) - datetime.fromisoformat(at)
    need(abs(age) < timedelta(minutes=2), f"the event `created` has the time {at}")
    shown = HOUSE.ask("GET", "/v1/parcels/SM-3001", 200).json()
    need(shown == card, f"the next request sees something else: {shown}")
    by = HOUSE.sql("SELECT by FROM events WHERE parcel = 'SM-3001'")
    need(by == [("C01",)], f"`created` is written by {by}, not by the sender")


def check_same_code():
    HOUSE.fresh()
    HOUSE.slow()
    found = HOUSE.crowd([("/v1/parcels", NEW)] * 12)
    need(found == {201: 1, 409: 11}, f"one code 12 times at once: {dict(found)}")
    many = HOUSE.sql("SELECT count(*) FROM events WHERE parcel = 'SM-3001'")
    need(many == [(1,)], f"one parcel, and {many[0][0]} events `created`")


def check_pickup():
    HOUSE.fresh()
    before, path = HOUSE.state(), f"/v1/parcels/{WAITING[0]}/pickup"
    HOUSE.ask("POST", path, 422, json={"driver": "D99"})
    HOUSE.ask("POST", path, 422, json={"driver": "P01"})
    HOUSE.ask("POST", path, 422, json={})
    HOUSE.ask("POST", "/v1/parcels/SM-9999/pickup", 404, json={"driver": "D01"})
    away = f"/v1/parcels/{ON_TRUCK[0]}/pickup"
    HOUSE.ask("POST", away, 409, json={"driver": "D01"})
    HOUSE.ask("POST", "/v1/parcels/SM-2001/pickup", 409, json={"driver": "D01"})
    need(HOUSE.state() == before, "a refused pickup has changed something")
    card = HOUSE.ask("POST", path, 200, json={"driver": "D02"}).json()
    row = PARCELS[WAITING[0]] | {"status": "on_truck", "driver": "D02"}
    at = card["events"][-1]["at"] if card.get("events") else None
    right_card(card, row, [*story_of(WAITING[0]), (at, "on_truck")])
    last = HOUSE.sql(
        "SELECT by FROM events WHERE parcel = :code AND kind = 'on_truck'",
        code=WAITING[0],
    )
    need(last == [("D02",)], f"the event is written by {last}, not by the driver")


def check_race():
    HOUSE.fresh()
    HOUSE.slow()
    path = f"/v1/parcels/{WAITING[0]}/pickup"
    found = HOUSE.crowd([(path, {"driver": driver}) for driver in DRIVERS])
    right = {200: 1, 409: len(DRIVERS) - 1}
    need(found == right, f"one parcel, nine drivers at once: {dict(found)}")
    many = HOUSE.sql(
        "SELECT count(*) FROM events WHERE parcel = :code AND kind = 'on_truck'",
        code=WAITING[0],
    )
    need(many == [(1,)], f"picked up once, but {many[0][0]} events")
    HOUSE.fresh()
    HOUSE.slow()
    loads = Counter(PARCELS[code]["driver"] for code in ON_TRUCK)
    driver, has = loads.most_common()[-1]
    jobs = [(f"/v1/parcels/{code}/pickup", {"driver": driver}) for code in WAITING]
    found = HOUSE.crowd(jobs)
    right = {200: FULL - has, 409: len(WAITING) - FULL + has}
    crowd = f"room for {FULL - has}, {len(jobs)} at once"
    need(found == right, f"{crowd}: {dict(found)}")
    count = "SELECT count(*) FROM parcels WHERE driver = :d AND status = 'on_truck'"
    load = HOUSE.sql(count, d=driver)[0][0]
    need(load == FULL, f"{load} parcels on one truck, {FULL} are allowed")


def check_round():
    HOUSE.fresh()
    before, path = HOUSE.state(), "/v1/deliveries"
    some = ON_TRUCK[:5]
    done = [c for c, p in PARCELS.items() if p["status"] == "delivered"]
    many = [f"SM-90{n:02}" for n in range(21)]
    for bad, status in (
        ([], 422),
        ([*some, "SM-9999"], 404),
        ([*some, min(done)], 409),
        ([*some, max(done)], 409),
        ([some[0], WAITING[0], some[1]], 409),
        ([some[0], some[0]], (409, 422)),
        (many, 422),
    ):
        HOUSE.ask("POST", path, status, json={"codes": bad})
        need(HOUSE.state() == before, f"{bad} was refused, but part of it is saved")
    got = HOUSE.ask("POST", path, 200, json={"codes": some}).json()
    need(got == {"delivered": 5}, f"five parcels: {got}")
    found = HOUSE.sql(
        "SELECT e.parcel, e.by FROM events e JOIN parcels p ON p.code = e.parcel"
        " WHERE p.status = 'delivered' AND e.kind = 'delivered'"
        " AND e.parcel = ANY(:codes) ORDER BY 1",
        codes=some,
    )
    right = [(code, PARCELS[code]["driver"]) for code in some]
    need(found == right, f"status and events afterwards: {found}, not {right}")
    HOUSE.ask("POST", path, 409, json={"codes": some[:1]})
    got = HOUSE.ask("POST", path, 200, json={"codes": ON_TRUCK[5:]}).json()
    need(got == {"delivered": 15}, f"fifteen parcels: {got}")


def check_crossed():
    path = "/v1/deliveries"
    for number in range(3):
        HOUSE.fresh()
        HOUSE.slow()
        part = ON_TRUCK[number * 6 : number * 6 + 6]
        there, back = {"codes": part}, {"codes": part[::-1]}
        found = HOUSE.crowd([(path, there), (path, back)] * 3)
        need(found == {200: 1, 409: 5}, f"six at once, crossed: {dict(found)}")
        many = HOUSE.sql(
            "SELECT count(*) FROM events WHERE kind = 'delivered'"
            " AND parcel = ANY(:codes)",
            codes=part,
        )
        need(many == [(6,)], f"6 parcels, {many[0][0]} events `delivered`")
    for _ in range(25):
        HOUSE.ask("GET", "/v1/parcels/SM-9999", 404)
        HOUSE.ask("POST", path, 409, json={"codes": ["SM-2001"]})
    open_ones = HOUSE.sql(f"SELECT count(*) {FORGOTTEN}")
    need(open_ones == [(0,)], f"{open_ones[0][0]} transactions are still open")


CHECKS = [
    ("the migration builds everything, main.py nothing", check_migration),
    ("alembic check, down to nothing and up again", check_there_and_back),
    ("the tables themselves refuse nonsense", check_rules),
    ("the card", check_card),
    ("the list: filters, pages", check_list),
    ("at most 3 questions, however long the list", check_questions),
    ("the numbers of a depot", check_numbers),
    ("a new parcel", check_new),
    ("the same code twelve times at once", check_same_code),
    ("a pickup", check_pickup),
    ("nine drivers, one parcel; a full truck", check_race),
    ("a round: all or nothing", check_round),
    ("crossed rounds, no transaction left open", check_crossed),
]


def main() -> int:
    global HOUSE
    HOUSE, points, trouble = House(), 0, ""
    for title, check in CHECKS:
        if check is check_rules:  # ⟦from here on the app is needed|||từ đây cần tới ứng dụng⟧
            trouble = open_the_app()
        try:
            alone = check in (check_migration, check_there_and_back)
            need(alone or not trouble, trouble)
            check()
            points += 5
            print(f"  5  {title}")
        except Wrong as e:
            print(f"  0  {title}\n       {e}")
        except Exception as e:
            print(f"  0  {title}\n       {type(e).__name__}: {str(e)[:200]}")
    if HOUSE.client:
        HOUSE.client.__exit__(None, None, None)
    print(f"{points} of {5 * len(CHECKS)} points")
    return 0 if points == 5 * len(CHECKS) else 1


def open_the_app() -> str:
    try:
        from main import app
        from tables import metadata
    except Exception as e:
        return f"tables.py needs metadata, main.py needs app: {e}"
    if missing := set(COLUMNS) - HOUSE.tables():
        return f"the tables {', '.join(sorted(missing))} are missing"
    HOUSE.metadata = metadata
    loop = {"loop_factory": asyncio.SelectorEventLoop}  # ⟦for Windows|||cho Windows⟧
    HOUSE.client = TestClient(
        app, raise_server_exceptions=False, backend_options=loop
    )
    HOUSE.client.__enter__()
    return ""


if __name__ == "__main__":
    sys.exit(main())
