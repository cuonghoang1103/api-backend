"""⟦Marks Lab 13: your main.py against slow.py, in turns.|||Chấm Lab 13: main.py của bạn đấu với slow.py, lần lượt từng bên.⟧

uv run check_lab13.py                 ⟦about a minute; do nothing else meanwhile|||chừng một phút; trong lúc đó đừng làm gì khác⟧
uv run check_lab13.py slow            ⟦the first number: slow.py against itself|||con số đầu tiên: slow.py đấu với chính nó⟧

⟦It uses port 8000. Before slow.py is measured, all extra indexes are removed.|||Nó dùng cổng 8000. Trước khi đo slow.py, mọi index thêm vào đều bị gỡ.⟧
"""

import asyncio
import sys
import time

import httpx2
import psycopg

from load import Result, measure
from pg import url
from serve import serving

QUIET = ("--log-level", "error")
ROUNDS = 2
LINES = 5
points = 0


def mark(good: bool, worth: int, what: str, seen: object = "") -> None:
    global points
    points += worth if good else 0
    seen = f"   {seen}" if seen else ""
    print(f"{worth if good else 0:>3} of {worth:<2} {what}{seen}")


def ask_database(sql: str) -> list[tuple]:
    with psycopg.connect(url(), autocommit=True) as db:
        found = db.execute(sql)
        return found.fetchall() if found.description else []


def without_indexes() -> None:
    extra = """
    SELECT indexrelid::regclass FROM pg_index
    WHERE indrelid::regclass::text IN ('big_parcels', 'big_events')
    AND NOT indisprimary
    """
    if ask_database("SELECT to_regclass('big_events')")[0][0]:
        for (name,) in ask_database(extra):
            ask_database(f"DROP INDEX {name}")


async def loads(home: str) -> dict[str, Result]:
    """⟦the three routes one after the other, /health beside the report|||ba đường lần lượt, /health chạy cạnh báo cáo⟧"""
    lists = await measure(home + "/v1/parcels?depot=D2&page=3", users=8, seconds=2)
    prices = await measure(home + "/v1/parcels/BP-7/price", users=20, seconds=2)
    report, health = await asyncio.gather(
        measure(home + "/v1/report", users=2, seconds=2, patience=10),
        measure(home + "/health", rate=20, seconds=2, patience=10),
    )
    return {"list": lists, "price": prices, "report": report, "health": health}


ASK = [
    "/v1/parcels",
    "/v1/parcels?depot=D3&page=2",
    "/v1/parcels?depot=D4&page=63",
    "/v1/parcels?depot=D9",
    "/v1/parcels/BP-299/price",
    "/v1/parcels/BP-1/price",
    "/v1/parcels/NOBODY/price",
    "/v1/report",
]


SILENT = 599  # ⟦no answer at all|||không trả lời gì⟧


def content(answer: httpx2.Response) -> object:
    try:
        return answer.json()
    except ValueError:
        return answer.text


def ask(web: httpx2.Client, method: str, path: str, **more) -> httpx2.Response:
    try:
        return web.request(method, path, **more)
    except httpx2.HTTPError:
        return httpx2.Response(SILENT)


def answers(home: str) -> list[tuple]:
    """⟦what the API says, without any load|||API nói gì, khi không có tải⟧"""
    said = []
    with httpx2.Client(base_url=home, timeout=20) as web:
        for path in ASK:
            answer = ask(web, "GET", path)
            said.append((path, answer.status_code, content(answer)))
        for code, weight in (("BP-5", 77), ("NOBODY", 1), ("BP-6", -1)):
            change = {"weight": weight}
            answer = ask(web, "PATCH", f"/v1/parcels/{code}", json=change)
            body = content(answer) if answer.is_success else None
            said.append((f"PATCH {code}", answer.status_code, body))
        ask(web, "PATCH", "/v1/parcels/BP-5", json={"weight": 0.5})
    return said


def fresh(home: str) -> tuple[bool, bool]:
    """⟦a changed weight: list and price at once, the report within 5 s|||đổi cân nặng: danh sách và giá đổi ngay, báo cáo trong 5 giây⟧"""
    with httpx2.Client(base_url=home, timeout=20) as web:
        code = "/v1/parcels/BP-100"  # ⟦the first one of depot D1|||đơn đầu tiên của kho D1⟧
        web.patch(code, json={"weight": 1})
        first = web.get(f"{code}/price").json()["price"]
        web.get("/v1/parcels")
        old = web.get("/v1/report").json()["D1"]["weight"]
        web.patch(code, json={"weight": 101})
        at_once = web.get(f"{code}/price").json()["price"] - first == 900_000
        at_once &= web.get("/v1/parcels").json()[0]["weight"] == 101
        until = time.monotonic() + 5
        while web.get("/v1/report").json()["D1"]["weight"] != round(old + 100, 1):
            if time.monotonic() > until:
                break
            time.sleep(0.1)
        in_time = time.monotonic() <= until
        web.patch(code, json={"weight": 10})
    return at_once, in_time


async def crowd(home: str) -> tuple[list, list, int]:
    """⟦150 people want a price in the same moment|||150 người cùng hỏi giá trong một khoảnh khắc⟧"""
    limits = httpx2.Limits(max_connections=None)
    async with httpx2.AsyncClient(base_url=home, timeout=20, limits=limits) as web:

        async def one(path: str) -> tuple:
            start = time.perf_counter()
            try:
                answer = await web.get(path)
            except httpx2.HTTPError:
                answer = httpx2.Response(SILENT)
            return answer, time.perf_counter() - start

        ask = [one(f"/v1/parcels/BP-{n}/price") for n in range(1, 151)]
        beside = [one("/health") for _ in range(5)]
        both = await asyncio.gather(*ask, *beside)
    lines = """
    SELECT count(*) FROM pg_stat_activity WHERE datname = current_database()
    AND backend_type = 'client backend' AND pid <> pg_backend_pid()
    """
    return both[:150], both[150:], ask_database(lines)[0][0]


def refuses_well(both: tuple[list, list, int]) -> tuple[bool, str]:
    prices, beside, _ = both
    good = [wait for answer, wait in prices if answer.status_code == 200]
    no = [answer for answer, _ in prices if answer.status_code == 503]
    polite = all(answer.headers.get("retry-after", "").isdigit() for answer in no)
    slowest = max(wait for _, wait in prices)
    whole = len(good) + len(no) == len(prices)
    whole &= all(a.status_code == 200 for a, _ in beside)
    seen = f"{len(good)} served, {len(no)} refused, all done in {slowest:.1f} s"
    return whole and polite and slowest <= 1.2 and len(good) >= 20, seen


def main() -> None:
    yours = (sys.argv[1:] or ["main"])[0]
    before, after, right, same = [], [], [], []
    for turn in range(ROUNDS):
        without_indexes()
        with serving("slow:app", *QUIET) as house:
            right = right or answers(house.url)
            before.append(asyncio.run(loads(house.url)))
        with serving(f"{yours}:app", *QUIET) as house:
            if turn == 0:
                same = [a[0] for a, b in zip(right, answers(house.url)) if a != b]
            after.append(asyncio.run(loads(house.url)))
            if turn == 0:
                both = asyncio.run(crowd(house.url))
                try:
                    at_once, in_time = fresh(house.url)
                except (httpx2.HTTPError, ValueError, LookupError, TypeError):
                    at_once = in_time = False  # ⟦not even an answer|||câu trả lời cũng không có⟧

    def times(name: str) -> float:
        slow = max(one[name].rate for one in before)
        return min(one[name].rate for one in after) / max(slow, 0.1)

    mark(not same, 15, "the same answers as slow.py", ", ".join(same))
    limits = (("list", 5, 10), ("price", 3, 10), ("report", 3, 5))
    for name, enough, worth in limits:
        said = f"{min(times(name), 99):.1f} times"
        mark(times(name) >= enough, worth, f"{name}: at least {enough} times", said)
    calm = max(one["health"].p(95) for one in after)
    held = min(one["health"].p(95) for one in before)
    lost = sum(one["health"].bad for one in after)
    seen = f"p95 {calm:.0f} ms instead of {held:.0f}"
    calm = calm <= held / 4 and not lost
    mark(calm, 10, "/health does not notice the report", seen)
    well, seen = refuses_well(both)
    mark(well, 10, "150 at once: yes or a polite no", seen)
    mark(both[2] <= LINES, 5, f"at most {LINES} connections to PostgreSQL", both[2])
    mark(at_once and in_time, 5, "nothing old, except the report: at most 5 s")
    print(f"{points} of 70 points; the other 30 are for the report")


if __name__ == "__main__":
    main()
