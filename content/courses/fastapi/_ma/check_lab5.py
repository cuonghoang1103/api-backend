"""⟦Marks Lab 5: who may do what, tried out by eight people.|||Chấm Lab 5: ai được làm gì, do tám người đi thử.⟧

uv run check_lab5.py

⟦It EMPTIES the database of this folder, several times. The other folders are safe.|||Nó XOÁ SẠCH cơ sở dữ liệu của thư mục này, nhiều lần. Thư mục khác thì không sao.⟧
⟦It asks only for what the contract in Lesson 5.6 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 5.6 có viết. Dựng thế nào là tuỳ bạn.⟧
"""

import asyncio
import hashlib
import hmac
import json
import sys
import time
from base64 import urlsafe_b64decode, urlsafe_b64encode
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from statistics import median

from fastapi.testclient import TestClient
from pwdlib import PasswordHash
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.exc import OperationalError
from sqlalchemy.pool import NullPool

import pg
from stock import pour
from world import parcels, people

PEOPLE, PARCELS = people(), parcels()
PASSWORDS = {who: f"pretend-{who}" for who in PEOPLE}
CARD = "code sender receiver address depot fee cod status driver"
TABLES = {
    "people": "id name role depot",
    "accounts": "person password",
    "parcels": f"{CARD} internal_note",
}
ROUTES = {
    "GET /v1/health", "POST /v1/token",
    "POST /v1/token/refresh", "POST /v1/token/end",
    "GET /v1/me", "POST /v1/me/password", "GET /v1/parcels", "POST /v1/parcels",
    "GET /v1/parcels/{code}", "PATCH /v1/parcels/{code}",
    "PUT /v1/parcels/{code}/driver", "POST /v1/parcels/{code}/delivered",
    "GET /v1/depots/{depot}/takings",
}
OPEN = {name for name in ROUTES if "/token" in name or "health" in name}
READ, WRITE, MONEY = "parcels:read", "parcels:write", "takings:read"
EIGHT = ("C09", "C10", "D07", "D02", "P01", "P02", "P03", "Q01")
FORGOTTEN = (
    "FROM pg_stat_activity WHERE datname = current_database()"
    " AND state LIKE 'idle in transaction%'"
)
# ⟦every change takes a moment, so that others can slip in|||mỗi thay đổi đều mất một chút thời gian, để người khác kịp chen vào⟧
WAIT = (
    "CREATE OR REPLACE FUNCTION marker_waits() RETURNS trigger LANGUAGE plpgsql AS"
    " $$ BEGIN PERFORM pg_sleep(0.04); RETURN NEW; END $$"
)
SENT = {
    "code": "SM-3001",
    "sender": "C09",
    "receiver": "Lan",
    "address": "1 phố Thử",
    "depot": "HN",
    "cod": 0,
}


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


def sees(who: str, row: dict) -> bool:
    person = PEOPLE[who]
    return {
        "manager": True,
        "dispatcher": row["depot"] == person["depot"],
        "driver": row["driver"] == who,
        "customer": row["sender"] == who,
    }[person["role"]]


def one(**wanted) -> str:
    """⟦the code of the first parcel that fits|||mã của đơn đầu tiên khớp⟧"""
    for code, row in PARCELS.items():
        if all(row[name] == value for name, value in wanted.items()):
            return code
    raise LookupError(wanted)


class House:
    """⟦the marker's own line to the database, and a client for your app|||đường dây riêng của bộ chấm tới cơ sở dữ liệu, và một bên gọi ứng dụng⟧"""

    def __init__(self):
        limits = {"options": "-c lock_timeout=4000 -c statement_timeout=20000"}
        self.engine = create_engine(
            pg.url(), poolclass=NullPool, connect_args=limits
        )
        hasher = PasswordHash.recommended()
        self.hashes = [
            {"person": who, "password": hasher.hash(word)}
            for who, word in PASSWORDS.items()
        ]
        self.client: TestClient | None = None
        self.metadata = None
        self.tickets: dict[tuple, str] = {}

    def sql(self, statement: str, *many, **values) -> list[tuple]:
        with self.engine.begin() as connection:
            found = connection.execute(text(statement), *many or [values])
            return [tuple(row) for row in found] if found.returns_rows else []

    def fresh(self) -> None:
        names = ", ".join(f'"{n}"' for n in inspect(self.engine).get_table_names())
        self.tickets.clear()
        try:
            self.sql(f"TRUNCATE {names} RESTART IDENTITY CASCADE")
        except OperationalError as error:
            self.sql(f"SELECT pg_terminate_backend(pid) {FORGOTTEN}")
            raise Wrong("a transaction of your program is still open") from error
        pour(self.engine, self.metadata)
        put = "INSERT INTO accounts (person, password) VALUES (:person, :password)"
        self.sql(put, self.hashes)

    def own_tables(self) -> list[str]:
        return sorted(set(inspect(self.engine).get_table_names()) - set(TABLES))

    @contextmanager
    def slow(self):
        self.sql(WAIT)
        for name in self.own_tables():
            self.sql(
                f'CREATE TRIGGER marker_waits BEFORE INSERT OR UPDATE ON "{name}"'
                " FOR EACH ROW EXECUTE FUNCTION marker_waits()"
            )
        try:
            yield
        finally:
            self.sql("DROP FUNCTION marker_waits CASCADE")

    def form(self, who: str, password: str, scope: str | None = None):
        fields = {"username": who, "password": password}
        if scope is not None:
            fields["scope"] = scope
        return self.client.post("/v1/token", data=fields)

    def log_in(self, who: str, scope: str | None = None) -> dict:
        answer = self.form(who, PASSWORDS[who], scope)
        got = answer.status_code
        need(got == 200, f"{who} logs in with the right password: {got}, not 200")
        body = answer.json()
        fields = "access_token refresh_token token_type expires_in scope".split()
        need(set(fields) <= set(body), f"the login answers only {sorted(body)}")
        return body

    def ask(self, who: str, method: str, path: str, status=None, **more):
        """⟦who: a person, or person + rights after a blank, or "=" + token|||who: một người, hoặc người + quyền sau dấu cách, hoặc "=" + token⟧"""
        if who.startswith("="):
            token, name = who[1:], "somebody"
        else:
            name, _, scope = who.partition(" ")
            if who not in self.tickets:
                body = self.log_in(name, scope or None)
                self.tickets[who] = body["access_token"]
            token, name = self.tickets[who], who
        headers = {"Authorization": f"Bearer {token}"}
        answer = self.client.request(method, path, headers=headers, **more)
        if status is not None:
            right = status if isinstance(status, tuple) else (status,)
            say = f"{name}: {method} {path} {more.get('json', '')}".rstrip()
            got = answer.status_code
            need(got in right, f"{say}: {got}, not {' or '.join(map(str, right))}")
        return answer

    def refresh(self, slip: str, status: int, what: str) -> dict:
        body = {"refresh_token": slip}
        answer = self.client.post("/v1/token/refresh", json=body)
        got = answer.status_code
        need(got == status, f"{what}: {got}, not {status}")
        return answer.json()


HOUSE: House


def bearer(answer) -> bool:
    return answer.headers.get("www-authenticate", "").lower().startswith("bearer")


def check_login():
    HOUSE.fresh()
    body = HOUSE.log_in("C01")
    kind = body["token_type"]
    need(kind.lower() == "bearer", f"token_type: {kind}")
    short = isinstance(body["expires_in"], int) and 0 < body["expires_in"] <= 900
    need(short, f"expires_in is {body['expires_in']}, at most 900 are allowed")
    for who in ("C01", "D04", "P02", "Q01"):
        got = HOUSE.ask(who, "GET", "/v1/me", 200).json()
        right = {name: PEOPLE[who][name] for name in ("id", "role", "depot")}
        need(got == right, f"/v1/me says {got}, not {right}")
    HOUSE.sql("DELETE FROM accounts WHERE person = 'C05'")
    texts = set()
    for who, password in (
        ("C01", "123456"),
        ("C01", "pretend-C02"),
        ("C01", "Pretend-C01"),
        ("X99", "pretend-X99"),
        ("C05", "pretend-C05"),
        ("' OR 1=1 --", "x"),
    ):
        answer = HOUSE.form(who, password)
        got = answer.status_code
        need(got == 401, f"login of {who!r} with {password!r}: {got}, not 401")
        need(bearer(answer), "a 401 needs the header WWW-Authenticate: Bearer")
        texts.add(answer.text)
    need(len(texts) == 1, f"the refusals differ: {sorted(texts)[:2]}")


def check_time():
    HOUSE.fresh()
    for _ in range(4):
        times = {"C01": [], "X99": []}
        for _ in range(7):
            for who, found in times.items():
                start = time.perf_counter()
                HOUSE.form(who, "123456")
                found.append(time.perf_counter() - start)
        known, unknown = median(times["C01"]) * 1000, median(times["X99"]) * 1000
        if 0.6 < unknown / known < 1.6:
            return
    raise Wrong(f"wrong password {known:.0f} ms, unknown person {unknown:.0f} ms")


def unpack(part: str) -> dict:
    return json.loads(urlsafe_b64decode(part + "=" * (-len(part) % 4)))


def pack(value: dict | bytes) -> str:
    raw = value if isinstance(value, bytes) else json.dumps(value).encode()
    return urlsafe_b64encode(raw).decode().rstrip("=")


def forgeries(token: str):
    middle = len(token) // 2
    other = "A" if token[middle] != "A" else "B"
    yield "one character changed", token[:middle] + other + token[middle + 1 :]
    yield "cut off", token[:-6]
    yield "nonsense", "abc"
    try:
        head, claims = (unpack(part) for part in token.split(".")[:2])
    except ValueError:
        return
    need("exp" in claims, "your letter never expires, it has no `exp`")
    left = claims["exp"] - time.time()
    need(left <= 905, f"your letter is valid for {left:.0f} seconds, at most 900")
    for secret in (PEOPLE["C01"]["name"], PASSWORDS["C01"], "argon2"):
        told = json.dumps(claims, ensure_ascii=False)
        need(secret not in told, f"everybody can read this in your letter: {told}")
    boss = {name: "Q01" if it == "C01" else it for name, it in claims.items()}
    _, body, seal = token.split(".")
    yield "another name, the old seal", f"{pack(head)}.{pack(boss)}.{seal}"
    yield "no seal", f"{pack(head)}.{pack(boss)}."
    yield "`alg` none", f"{pack(head | {'alg': 'none'})}.{pack(boss)}."
    if head.get("alg") == "HS256":
        words = "secret password tradon changeme key test admin 123456 supersecret"
        for word in (*words.split(), "your-256-bit-secret", "secret-key", ""):
            start = f"{pack(head)}.{pack(boss)}"
            made = hmac.new(word.encode(), start.encode(), hashlib.sha256).digest()
            yield f"sealed with the key {word!r}", f"{start}.{pack(made)}"


def check_forged():
    HOUSE.fresh()
    body = HOUSE.log_in("C01")
    token = body["access_token"]
    HOUSE.ask(f"={token}", "GET", "/v1/me", 200)
    false = [*forgeries(token), ("the slip as a letter", body["refresh_token"])]
    for name, forged in false:
        answer = HOUSE.ask(f"={forged}", "GET", "/v1/me")
        got = answer.status_code
        need(got == 401, f"a forged ticket ({name}): {got}, not 401")
        need(bearer(answer), "a 401 needs the header WWW-Authenticate: Bearer")
    HOUSE.refresh(token, 401, "the letter as a slip")
    headers = {"Authorization": f"Basic {token}"}
    got = HOUSE.client.get("/v1/me", headers=headers).status_code
    need(got == 401, f"`Basic` in place of `Bearer`: {got}, not 401")


def check_scopes():
    HOUSE.fresh()
    small, all_three = {READ, WRITE}, {READ, WRITE, MONEY}
    for who, asked, right in (
        ("C01", None, small),
        ("D01", None, small),
        ("P01", None, all_three),
        ("Q01", None, all_three),
        ("C01", READ, {READ}),
        ("C01", f"{READ} {MONEY}", {READ}),
        ("D01", MONEY, set()),
        ("Q01", f"{MONEY} admin *", {MONEY}),
    ):
        got = HOUSE.log_in(who, asked)["scope"]
        wanted = " ".join(sorted(right))
        say = f"{who} asks for {asked!r}: scope {got!r}, not {wanted!r}"
        need(set(got.split()) == right, say)
    path, mine = "/v1/parcels", one(sender="C09", status="waiting")
    truck = one(driver="D07", status="on_truck")
    for who, method, tail, body in (
        (f"C09 {READ}", "POST", "", SENT),
        (f"P01 {READ}", "PUT", f"/{mine}/driver", {"driver": "D01"}),
        (f"D07 {READ}", "POST", f"/{truck}/delivered", None),
        (f"Q01 {READ}", "PATCH", f"/{truck}", {"cod": 5}),
        (f"C09 {WRITE}", "GET", "", None),
        (f"C09 {WRITE}", "GET", f"/{mine}", None),
        (f"Q01 {MONEY}", "GET", "", None),
    ):
        HOUSE.ask(who, method, path + tail, 403, json=body)
    HOUSE.ask(f"P01 {READ} {WRITE}", "GET", "/v1/depots/HN/takings", 403)
    HOUSE.ask(f"P01 {MONEY}", "GET", "/v1/depots/HN/takings", 200)
    HOUSE.ask(f"C09 {READ}", "GET", path, 200)
    slip = HOUSE.log_in("C09", READ)["refresh_token"]
    body = HOUSE.refresh(slip, 200, "a slip with only one right")
    got = body["scope"]
    need(got == READ, f"after the exchange the rights are {got!r}")
    token = f"={body['access_token']}"
    HOUSE.ask(token, "POST", path, 403, json=SENT)


def check_doors():
    HOUSE.fresh()
    known = {
        f"{method.upper()} {path}"
        for path, ways in HOUSE.client.app.openapi()["paths"].items()
        for method in ways
    }
    missing = {n.replace("{code}", "{}").replace("{depot}", "{}") for n in ROUTES}
    for name in known:
        method, path = name.split(" ")
        while "{" in path:
            start, end = path.index("{"), path.index("}")
            path = path[:start] + "<>" + path[end + 1 :]
        missing.discard(f"{method} {path.replace('<>', '{}')}")
        if f"{method} {path}" in OPEN:
            continue
        fill = "HN" if "depots" in path else "SM-2001"
        url = path.replace("<>", fill)
        for headers in ({}, {"X-User": "Q01"}, {"Authorization": "Q01"}):
            answer = HOUSE.client.request(method, url, json={}, headers=headers)
            got = answer.status_code
            need(got == 401, f"{name} without a ticket: {got}, not 401")
            need(bearer(answer), "a 401 needs the header WWW-Authenticate: Bearer")
    need(not missing, f"not in your contract: {', '.join(sorted(missing))}")


def check_sees():
    HOUSE.fresh()
    some = ["SM-2052", "SM-2006", "SM-2020", one(depot="HUE"), "SM-9999"]
    for who in EIGHT:
        right = [code for code, row in sorted(PARCELS.items()) if sees(who, row)]
        answer = HOUSE.ask(who, "GET", "/v1/parcels", 200)
        got = [row["code"] for row in answer.json()]
        extra, lost = sorted(set(got) - set(right)), sorted(set(right) - set(got))
        need(not extra, f"{who} sees {len(extra)} too many, such as {extra[:3]}")
        need(not lost, f"{who} does not see {len(lost)}, such as {lost[:3]}")
        need(got == right, f"the list for {who} is not sorted by code")
        for code in some:
            may = code in PARCELS and sees(who, PARCELS[code])
            HOUSE.ask(who, "GET", f"/v1/parcels/{code}", 200 if may else 404)


def right_card(who: str, card: dict, row: dict) -> None:
    staff = PEOPLE[who]["role"] != "customer"
    right = set(CARD.split()) | ({"internal_note"} if staff else set())
    need(set(card) == right, f"{who} gets the fields {sorted(card)}")
    for name in right:
        want = row[name] or None if name == "internal_note" else row[name]
        got = card[name]
        need(got == want, f"{who}: `{name}` is {got!r}, not {want!r}")


def check_fields():
    HOUSE.fresh()
    for who in ("C09", "D07", "P01", "Q01"):
        card = HOUSE.ask(who, "GET", "/v1/parcels/SM-2052", 200).json()
        right_card(who, card, PARCELS["SM-2052"])
        for card in HOUSE.ask(who, "GET", "/v1/parcels", 200).json():
            right_card(who, card, PARCELS[card["code"]])
    card = HOUSE.ask("C09", "POST", "/v1/parcels", 201, json=SENT).json()
    new = {"fee": 15_000, "status": "waiting"}
    new |= {"driver": None, "internal_note": None}
    right_card("C09", card, SENT | new)
    for extra in ({"internal_note": "x"}, {"fee": 0}, {"status": "delivered"}):
        body = SENT | {"code": "SM-3002"} | extra
        HOUSE.ask("C09", "POST", "/v1/parcels", 422, json=body)
    truck = one(driver="D07", status="on_truck", internal_note="")
    for extra in ({"cod": 5, "fee": 0}, {"cod": 5, "sender": "C01"}):
        HOUSE.ask("Q01", "PATCH", f"/v1/parcels/{truck}", 422, json=extra)


def check_create():
    HOUSE.fresh()
    number = 3000
    for who, change, status in (
        ("C09", {}, 201),
        ("C09", {"depot": "SG"}, 201),
        ("C09", {"sender": "C10"}, 403),
        ("P01", {}, 201),
        ("P01", {"sender": "C10"}, 201),
        ("P01", {"depot": "HUE"}, 403),
        ("D07", {}, 403),
        ("D07", {"sender": "D07"}, (403, 422)),
        ("Q01", {"depot": "HUE"}, 201),
        ("Q01", {"sender": "C99"}, 422),
        ("Q01", {"sender": "D07"}, 422),
        ("P01", {"sender": "P01"}, 422),
        ("C09", {"cod": -1}, 422),
        ("C09", {"depot": "DN"}, (403, 422)),
        ("C09", {"code": "3001"}, 422),
        ("C09", {"code": "SM-2001"}, 409),
        ("C09", {"code": "SM-2052"}, 409),
    ):
        number += 1
        body = SENT | {"code": f"SM-{number}"} | change
        HOUSE.ask(who, "POST", "/v1/parcels", status, json=body)
        found = HOUSE.sql(
            "SELECT sender, depot, status, fee FROM parcels WHERE code = :code",
            code=body["code"],
        )
        if status == 201:
            right = [(body["sender"], body["depot"], "waiting", 15_000)]
            need(found == right, f"{who} has sent {body}, the table has {found}")
        elif status != 409:
            need(not found, f"{who} was refused, but the table has {body['code']}")
    many = HOUSE.sql("SELECT count(*) FROM parcels")[0][0]
    need(many == len(PARCELS) + 5, f"{many} parcels, not {len(PARCELS) + 5}")


def check_driver():
    HOUSE.fresh()
    here = one(depot="HN", status="waiting")
    mine = one(depot="HN", status="waiting", sender="C04")
    south = one(depot="SG", status="waiting")

    def give(who: str, code: str, driver: str, status) -> dict:
        path = f"/v1/parcels/{code}/driver"
        return HOUSE.ask(who, "PUT", path, status, json={"driver": driver}).json()

    HOUSE.ask("D01", "GET", f"/v1/parcels/{here}", 404)
    for driver in ("D03", "D99", "C01", "P01"):
        give("P01", here, driver, 422)
    give("P02", here, "D02", 404)
    give("P01", south, "D01", 404)
    give("D01", here, "D01", (403, 404))
    give("C04", mine, "D01", 403)
    give("C10", mine, "D01", (403, 404))
    give("Q01", south, "D01", 422)
    left = HOUSE.sql("SELECT count(*) FROM parcels WHERE driver IS NOT NULL")[0][0]
    right = sum(row["driver"] is not None for row in PARCELS.values())
    need(left == right, "a refused order has given a parcel to a driver after all")
    card = give("P01", here, "D01", 200)
    got = (card["status"], card["driver"])
    need(got == ("on_truck", "D01"), f"after giving it to D01: {got}")
    HOUSE.ask("D01", "GET", f"/v1/parcels/{here}", 200)
    HOUSE.ask("D04", "GET", f"/v1/parcels/{here}", 404)
    give("Q01", south, "D03", 200)
    give("P01", here, "D04", 409)
    give("P01", one(depot="HN", status="delivered"), "D01", 409)


def check_report():
    HOUSE.fresh()
    code = one(driver="D07", status="on_truck", sender="C09")
    path = f"/v1/parcels/{code}"
    done = one(driver="D07", status="delivered")
    HOUSE.ask("D07", "POST", f"/v1/parcels/{done}/delivered", 409)
    for who, status in (
        ("D04", 404), ("C10", (403, 404)), ("P02", (403, 404)),
        ("C09", 403), ("P01", 403), ("Q01", 403), ("D07", 200), ("D07", 409),
    ):
        HOUSE.ask(who, "POST", f"{path}/delivered", status)
    want = {"P01": 403, "D07": 403, "C09": 403}
    want |= {"C10": (403, 404), "D04": (403, 404)}
    for who, status in want.items():
        HOUSE.ask(who, "PATCH", path, status, json={"cod": 0})
    HOUSE.ask("Q01", "PATCH", path, 422, json={"cod": -1})
    HOUSE.ask("Q01", "PATCH", "/v1/parcels/SM-9999", 404, json={"cod": 1})
    card = HOUSE.ask("Q01", "PATCH", path, 200, json={"cod": 77_000}).json()
    kept = HOUSE.sql("SELECT cod, status FROM parcels WHERE code = :c", c=code)
    need(card["cod"] == 77_000 and kept == [(77_000, "delivered")], f"kept: {kept}")
    for who, depot in (("P01", "HN"), ("P02", "HUE"), ("Q01", "SG"), ("Q01", "HN")):
        got = HOUSE.ask(who, "GET", f"/v1/depots/{depot}/takings", 200).json()
        right = HOUSE.sql(
            "SELECT sum(fee) FROM parcels"
            " WHERE depot = :d AND status = 'delivered'",
            d=depot,
        )[0][0]
        right = {"depot": depot, "fees": right}
        need(got == right, f"takings of {depot}: {got}, not {right}")
    for who in ("P01", "C01", "D03"):
        HOUSE.ask(who, "GET", "/v1/depots/SG/takings", 403)


def check_slips():
    HOUSE.fresh()
    phone, till = HOUSE.log_in("C01"), HOUSE.log_in("C01")
    first = phone["refresh_token"]
    second = HOUSE.refresh(first, 200, "a fresh slip")
    need(second["refresh_token"] != first, "the exchange gives back the same slip")
    HOUSE.ask(f"={second['access_token']}", "GET", "/v1/me", 200)
    third = HOUSE.refresh(second["refresh_token"], 200, "the second slip")
    kept = []
    for name in inspect(HOUSE.engine).get_table_names():
        kept += HOUSE.sql(f'SELECT t::text FROM "{name}" AS t')
    for slip in (third["refresh_token"], till["refresh_token"]):
        need(not any(slip in row[0] for row in kept), "a slip stands in your table")
    HOUSE.refresh(first, 401, "a used slip comes back")
    HOUSE.refresh(third["refresh_token"], 401, "the newest slip after that")
    till = HOUSE.refresh(till["refresh_token"], 200, "the other login after that")
    slip = {"refresh_token": till["refresh_token"]}
    with HOUSE.slow(), ThreadPoolExecutor(8) as pool:
        path = "/v1/token/refresh"
        jobs = [pool.submit(HOUSE.client.post, path, json=slip) for _ in range(8)]
        found = Counter(job.result().status_code for job in jobs)
    need(found == {200: 1, 401: 7}, f"eight with the same slip: {dict(found)}")
    slip = HOUSE.log_in("C01")["refresh_token"]
    other = HOUSE.log_in("C02")["refresh_token"]
    for body in ({"refresh_token": slip}, {"refresh_token": "abc"}):
        got = HOUSE.client.post("/v1/token/end", json=body).status_code
        need(got == 204, f"/v1/token/end: {got}, not 204")
    HOUSE.refresh(slip, 401, "a slip after logging out")
    HOUSE.refresh("abc", 401, "nonsense as a slip")
    for name in HOUSE.own_tables():
        for column in inspect(HOUSE.engine).get_columns(name):
            if hasattr(column["type"], "timezone"):
                field = f'"{column["name"]}"'
                back = f"{field} = {field} - interval '31 days'"
                HOUSE.sql(f'UPDATE "{name}" SET {back}')
    HOUSE.refresh(other, 401, "a slip that is 31 days old")


def check_password():
    HOUSE.fresh()
    slips = [HOUSE.log_in("C01")["refresh_token"] for _ in range(2)]
    other = HOUSE.log_in("C02")["refresh_token"]
    path, old, new = "/v1/me/password", PASSWORDS["C01"], "a whole new sentence"
    for body, status in (
        ({"old": "123456", "new": new}, 403),
        ({"old": PASSWORDS["C02"], "new": new}, 403),
        ({"old": old, "new": "elevenchars"}, 422),
        ({"old": old, "new": "hello c01 hello"}, 422),
        ({"old": old, "new": "x" * 129}, 422),
        ({"new": new}, 422),
    ):
        HOUSE.ask("C01", "POST", path, status, json=body)
    HOUSE.ask("C01", "POST", path, 204, json={"old": old, "new": new})
    kept = HOUSE.sql("SELECT password FROM accounts WHERE person = 'C01'")[0][0]
    need(kept.startswith("$argon2id$"), f"kept for C01: {kept[:12]!r}…")
    for password, status in ((old, 401), (new, 200)):
        got = HOUSE.form("C01", password).status_code
        need(got == status, f"login after the change with {password!r}: {got}")
    for slip in slips:
        HOUSE.refresh(slip, 401, "an old slip after the new password")
    HOUSE.refresh(other, 200, "the slip of C02 after that")
    fine = HOUSE.form("C02", PASSWORDS["C02"]).is_success
    need(fine, "C02 cannot log in any more")


def check_today():
    HOUSE.fresh()
    for who in ("P01", "P02", "Q01", "D07"):
        HOUSE.ask(who, "GET", "/v1/parcels", 200)
    slip = HOUSE.log_in("P01")["refresh_token"]
    boss, money = HOUSE.log_in("Q01")["refresh_token"], "/v1/depots/HN/takings"
    HOUSE.sql("UPDATE people SET role = 'customer' WHERE id = 'P01'")
    HOUSE.sql("UPDATE people SET depot = 'SG' WHERE id = 'P02'")
    HOUSE.ask("P01", "GET", money, 403)
    got = HOUSE.ask("P01", "GET", "/v1/parcels", 200).json()
    need(got == [], f"P01 is a customer now and still sees {len(got)} parcels")
    after = HOUSE.refresh(slip, 200, "the slip of P01")
    got = after["scope"].split()
    need(MONEY not in got, f"P01 is a customer now, and a new letter says {got}")
    HOUSE.sql("UPDATE people SET role = 'dispatcher' WHERE id = 'P01'")
    body = HOUSE.refresh(after["refresh_token"], 200, "the next slip of P01")
    got = body["scope"].split()
    need(MONEY not in got, "a lost right is back in the next slip")
    HOUSE.ask("P02", "GET", "/v1/parcels/SM-2006", 200)
    HOUSE.ask("P02", "GET", "/v1/depots/HUE/takings", 403)
    HOUSE.sql("DELETE FROM accounts WHERE person IN ('Q01', 'D07')")
    HOUSE.ask("Q01", "GET", "/v1/parcels", 401)
    HOUSE.ask("D07", "GET", "/v1/me", 401)
    HOUSE.refresh(boss, 401, "a slip of somebody without an account")
    many = HOUSE.sql(f"SELECT count(*) {FORGOTTEN}")[0][0]
    need(many == 0, f"{many} transactions are still open")


CHECKS = [
    ("logging in, and six ways of failing", check_login),
    ("nobody can tell from the time who has an account", check_time),
    ("forged tickets", check_forged),
    ("a ticket never says more than the role", check_scopes),
    ("no door stands open", check_doors),
    ("eight people, and what each of them sees", check_sees),
    ("the fields: notes stay inside", check_fields),
    ("a new parcel, by whom and for whom", check_create),
    ("giving a parcel to a driver", check_driver),
    ("delivered, the money, the takings", check_report),
    ("slips: once, families, eight at once", check_slips),
    ("a new password throws everybody else out", check_password),
    ("what counts is the role of today", check_today),
]


def main() -> int:
    global HOUSE
    HOUSE, points = House(), 0
    trouble = open_the_app()
    for title, check in CHECKS:
        try:
            need(not trouble, trouble)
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
    pg.empty()
    try:
        from main import app
        from tables import metadata
    except Exception as e:
        return f"tables.py needs metadata, main.py needs app: {e}"
    metadata.create_all(HOUSE.engine)
    have = inspect(HOUSE.engine)
    for name, columns in TABLES.items():
        if name not in have.get_table_names():
            return f"there is no table {name}"
        found = {column["name"] for column in have.get_columns(name)}
        if missing := set(columns.split()) - found:
            return f"{name}: no column {', '.join(sorted(missing))}"
    HOUSE.metadata = metadata
    loop = {"loop_factory": asyncio.SelectorEventLoop}  # ⟦for Windows|||cho Windows⟧
    HOUSE.client = TestClient(
        app, raise_server_exceptions=False, backend_options=loop
    )
    HOUSE.client.__enter__()
    return ""


if __name__ == "__main__":
    sys.exit(main())
