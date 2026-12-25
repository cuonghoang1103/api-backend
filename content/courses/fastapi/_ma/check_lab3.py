"""⟦Marks Lab 3. It loads your main.py and hands in its own archive.|||Chấm Lab 3. Nó nạp main.py của bạn rồi đưa phòng lưu trữ của nó vào.⟧

uv run check_lab3.py

⟦It asks only for what the contract in Lesson 3.5 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 3.5 có viết. Dựng thế nào là tuỳ bạn.⟧
"""

import sys
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager

from fastapi.testclient import TestClient

from desk import Archive
from world import events, parcels, people

try:
    from main import app, get_archive, get_now
except ImportError as e:
    sys.exit(f"main.py needs app, get_archive and get_now: {e}")

PEOPLE, PARCELS = people(), parcels()
FIELDS = {"code", "receiver", "depot", "status", "driver", "events"}
NOW = "2026-12-24T21:17:43+07:00"
BOSS = next(p["id"] for p in PEOPLE.values() if p["role"] == "manager")
CARDS, ROUND = "/v1/parcels/", "/v1/deliveries"
ON_TRUCK = sorted(c for c, p in PARCELS.items() if p["status"] == "on_truck")


NEW = {"id": "C77", "name": "New", "role": "customer", "depot": None}


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


class Watched(Archive):
    """⟦an archive that counts desks and commits, and can break on purpose|||phòng lưu trữ biết đếm bàn và commit, và biết hỏng theo ý muốn⟧"""

    def __init__(self, crash_at: int = 0, **more):
        super().__init__(**more)
        self.taken = self.commits = self.written = 0
        self.crash_at = crash_at
        self._people[NEW["id"]] = (
            NEW  # ⟦somebody who only stands in this archive|||người chỉ có tên trong phòng này⟧
        )

    def desk(self):
        desk = super().desk()
        self.taken += 1
        commit, add_event = desk.commit, desk.add_event

        def counted():
            self.commits += 1
            commit()

        def fragile(*args, **kwargs):
            self.written += 1
            if self.written == self.crash_at:
                raise RuntimeError("the pencil breaks")
            add_event(*args, **kwargs)

        desk.commit, desk.add_event = counted, fragile
        return desk


class House:
    def __init__(self, client: TestClient, archive: Watched, desks: int):
        self.client, self.archive, self.desks = client, archive, desks

    def ask(self, who: str | None, method: str, path: str, status=None, **more):
        """⟦one request; afterwards every desk has to be back|||một yêu cầu; xong thì bàn nào cũng phải về chỗ⟧"""
        taken, headers = self.archive.taken, {"X-User": who} if who else {}
        answer = self.client.request(method, path, headers=headers, **more)
        say = (
            f"{method} {path} as {who} {more.get('json', more.get('content', ''))}"
        )
        if status is not None:
            right = status if isinstance(status, tuple) else (status,)
            need(
                answer.status_code in right,
                f"{say}: {answer.status_code}, not {status}",
            )
        used, free = self.archive.taken - taken, self.archive.free
        need(used <= 1, f"{say}: {used} desks for one request")
        need(free == self.desks, f"{say}: {free} of {self.desks} desks are free")
        return answer

    def state(self) -> dict:
        """⟦the truth, read directly in the archive|||sự thật, đọc thẳng trong phòng lưu trữ⟧"""
        with Archive.desk(self.archive) as desk:
            return {
                p["code"]: (
                    p["status"],
                    [e["kind"] for e in desk.events(p["code"])],
                )
                for p in desk.parcels()
                if p["code"] in ON_TRUCK or p["code"] < "SM-2030"
            }


@contextmanager
def house(desks: int = 3, **more):
    archive = Watched(desks=desks, **more)
    app.dependency_overrides = {get_archive: lambda: archive, get_now: lambda: NOW}
    try:
        with TestClient(app, raise_server_exceptions=False) as client:
            yield House(client, archive, desks)
    finally:
        app.dependency_overrides = {}


def sees(who: dict, parcel: dict) -> bool:
    if who["role"] == "customer":
        return parcel["sender"] == who["id"]
    if who["role"] == "driver":
        return parcel["driver"] == who["id"]
    return who["role"] == "manager" or parcel["depot"] == who["depot"]


def check_health():
    own = get_archive()
    if isinstance(own, Archive):
        need(own is get_archive(), "get_archive builds a new archive each time")
    with house() as h:
        body = h.ask(None, "GET", "/v1/health", 200).json()
        need(body == {"ok": True}, f"/v1/health says {body}")
        need(h.archive.taken == 0, "/v1/health takes a desk")


def check_me():
    with house() as h:
        for number, row in [*PEOPLE.items(), (NEW["id"], NEW)]:
            got = h.ask(number, "GET", "/v1/me", 200).json()
            right = {name: row[name] for name in ("id", "name", "role", "depot")}
            need(got == right, f"/v1/me for {number}: {got}")
        need(h.archive.taken == len(PEOPLE) + 1, "/v1/me does not ask the archive")


def check_strangers():
    with house() as h:
        for method, path in (
            ("GET", "/v1/me"),
            ("GET", CARDS + "SM-2001"),
            ("GET", CARDS + "SM-0001"),
            ("POST", f"{CARDS}{ON_TRUCK[0]}/lost"),
            ("POST", ROUND),
        ):
            h.ask(None, method, path, 401)
            need(h.archive.taken == 0, f"{method} {path}: a desk without a tag")
        for tag in ("X99", "c01", "C1"):
            h.ask(tag, "GET", "/v1/me", 401)
            h.ask(tag, "GET", CARDS + "SM-2001", 401)
            h.ask(tag, "GET", CARDS + "SM-0001", 401)
            h.ask(tag, "POST", CARDS + "SM-0001/lost", 401)
            h.ask(tag, "POST", ROUND, 401, content="{broken")
            h.ask(tag, "POST", ROUND, 401, json={"codes": [ON_TRUCK[0]]})
        need(h.archive.commits == 0, "a stranger has made you commit")


def check_card():
    with house() as h:
        for code in ("SM-2001", "SM-2006", ON_TRUCK[0]):
            row, got = PARCELS[code], h.ask(BOSS, "GET", CARDS + code, 200).json()
            need(set(got) == FIELDS, f"a card has the fields {sorted(got)}")
            for name in FIELDS - {"events"}:
                need(got[name] == row[name], f"{code}: `{name}` is {got[name]!r}")
            story = [{"at": e["at"], "kind": e["kind"]} for e in events(code)]
            need(got["events"] == story, f"{code}: `events`, `at` and `kind` only")


def check_eyes():
    """⟦everybody, in front of 24 parcels|||mọi người, trước 24 đơn⟧"""
    codes = sorted(PARCELS)[::5]
    with house() as h:
        for number, who in PEOPLE.items():
            nothing = h.ask(number, "GET", CARDS + "SM-0001", 404).text
            for code in codes:
                right = 200 if sees(who, PARCELS[code]) else 404
                answer = h.ask(number, "GET", CARDS + code, right)
                if right == 404:
                    same = answer.text.replace(code, "SM-0001") == nothing
                    need(same, f"{number} can tell {code} from an unknown one")


def check_roles():
    code = ON_TRUCK[0]
    row = PARCELS[code]
    with house() as h:
        before = h.state()
        h.ask(row["sender"], "POST", ROUND, 403, json={"codes": [code]})
        h.ask(row["sender"], "POST", f"{CARDS}{code}/lost", 403)
        h.ask(row["driver"], "POST", f"{CARDS}{code}/lost", 403)
        h.ask(row["driver"], "POST", CARDS + "SM-0001/lost", 403)
        h.ask(row["sender"], "POST", ROUND, 403, content="{broken")
        h.ask(row["sender"], "POST", ROUND, 403, json={"codes": []})
        need(h.state() == before, "a refused person has changed something")


def office_of(code: str) -> str:
    depot = PARCELS[code]["depot"]
    return next(
        p["id"]
        for p in PEOPLE.values()
        if p["role"] == "dispatcher" and p["depot"] == depot
    )


def check_lost():
    with house() as h:
        for code, who in (
            (ON_TRUCK[0], BOSS),
            (ON_TRUCK[1], office_of(ON_TRUCK[1])),
        ):
            old = [{"at": e["at"], "kind": e["kind"]} for e in events(code)]
            got = h.ask(who, "POST", f"{CARDS}{code}/lost", 200).json()
            need(set(got) == FIELDS, "the answer is the card")
            need(got["status"] == "lost", f"status {got['status']!r}, not lost")
            right = [*old, {"at": NOW, "kind": "lost"}]
            need(got["events"] == right, f"events {got['events'][len(old) :]}")
            sender = PARCELS[code]["sender"]
            shown = h.ask(sender, "GET", CARDS + code, 200).json()
            need(shown == got, "the next request sees something else")
            with Archive.desk(h.archive) as desk:
                by = desk.events(code)[-1]["by"]
            need(by == who, f"`by` of the event is {by}, not {who}")
            h.ask(who, "POST", f"{CARDS}{code}/lost", 409)
        for code in ("SM-2001", "SM-2006"):
            h.ask(BOSS, "POST", f"{CARDS}{code}/lost", 409)
        h.ask(BOSS, "POST", CARDS + "SM-0001/lost", 404)
        other = next(p["id"] for p in PEOPLE.values() if p["role"] == "dispatcher")
        far = next(
            c for c in ON_TRUCK if PARCELS[c]["depot"] != PEOPLE[other]["depot"]
        )
        h.ask(other, "POST", f"{CARDS}{far}/lost", 404)


def round_of(least: int) -> tuple[str, list[str]]:
    """⟦a driver with enough parcels on his truck|||một tài xế có đủ đơn trên xe⟧"""
    trucks = Counter(PARCELS[code]["driver"] for code in ON_TRUCK)
    driver, many = trucks.most_common(1)[0]
    need(many >= least, "the data has changed")
    return driver, [c for c in ON_TRUCK if PARCELS[c]["driver"] == driver]


def check_round():
    driver, codes = round_of(3)
    with house() as h:
        first, rest = codes[:1], codes[1:]
        for who, part in ((driver, first), (driver, rest)):
            got = h.ask(who, "POST", ROUND, 200, json={"codes": part}).json()
            need(got == {"delivered": len(part)}, f"the answer to {part} is {got}")
        for code in codes:
            got = h.ask(driver, "GET", CARDS + code, 200).json()
            need(got["status"] == "delivered", f"{code} is {got['status']}")
            last = [e for e in got["events"] if e["kind"] == "delivered"]
            need(last == [{"at": NOW, "kind": "delivered"}], f"{code}: {last}")
        h.ask(driver, "POST", ROUND, 409, json={"codes": first})
        left = [c for c in ON_TRUCK if c not in codes]
        h.ask(BOSS, "POST", ROUND, 200, json={"codes": left})
        still = [c for c, (status, _) in h.state().items() if status == "on_truck"]
        need(still == [], f"still on the truck: {still}")
    with house() as h:
        need(len(ON_TRUCK) == 20, "the data has changed")
        got = h.ask(BOSS, "POST", ROUND, 200, json={"codes": ON_TRUCK}).json()
        need(got == {"delivered": 20}, f"twenty at once: {got}")


def check_forms():
    driver, codes = round_of(2)
    with house() as h:
        before = h.state()
        for form in (
            {"codes": []},
            {"codes": ["SM-9999"] * 21},
            {"codes": codes[0]},
            {"codes": [1]},
            {"codes": None},
            {},
            {"codes": codes, "status": "lost"},
            [],
        ):
            h.ask(driver, "POST", ROUND, 422, json=form)
        for text in ("{broken", "", '"x"'):
            h.ask(driver, "POST", ROUND, 422, content=text)
        need(h.state() == before, "a refused form has changed something")


def check_all_or_nothing():
    driver, codes = round_of(3)
    foreign = next(c for c in ON_TRUCK if PARCELS[c]["driver"] != driver)
    done = next(
        c
        for c, p in PARCELS.items()
        if p["driver"] == driver and p["status"] == "delivered"
    )
    with house() as h:
        before = h.state()
        for bad, status in (
            ([*codes, "SM-0001"], 404),
            ([*codes, foreign], 404),
            ([*codes, done], 409),
            ([codes[0], done, codes[1]], 409),
            ([*codes, codes[0]], (409, 422)),
        ):
            h.ask(driver, "POST", ROUND, status, json={"codes": bad})
            need(h.state() == before, f"{bad} was refused, but part of it is saved")
        h.ask(driver, "POST", ROUND, 200, json={"codes": codes})


def check_commits():
    driver, codes = round_of(3)
    with house() as h:
        for who, method, path, more, commits in (
            (driver, "GET", "/v1/me", {}, 0),
            (driver, "GET", CARDS + codes[0], {}, 0),
            (driver, "POST", ROUND, {"json": {"codes": ["SM-0001"]}}, 0),
            (driver, "POST", ROUND, {"json": {"codes": []}}, 0),
            (BOSS, "POST", CARDS + "SM-2001/lost", {}, 0),
            (driver, "POST", ROUND, {"json": {"codes": codes}}, 1),
        ):
            old = h.archive.commits
            h.ask(who, method, path, **more)
            many = h.archive.commits - old
            need(many == commits, f"{method} {path}: {many} commits, not {commits}")


def check_broken():
    driver, codes = round_of(3)
    with house() as h:
        before, h.archive.broken = h.state(), True
        for who, path, more in (
            (driver, ROUND, {"json": {"codes": codes}}),
            (BOSS, f"{CARDS}{codes[0]}/lost", {}),
        ):
            answer = h.ask(who, "POST", path, **more)
            number = answer.status_code
            need(
                number >= 500, f"commit() has failed, and POST {path} says {number}"
            )
            need(h.state() == before, "commit() has failed, but something is saved")
        h.archive.broken = False
        h.ask(driver, "POST", ROUND, 200, json={"codes": codes})
    with house(crash_at=2) as h:
        answer = h.ask(driver, "POST", ROUND, json={"codes": codes})
        need(answer.status_code >= 500, "a crash in the middle is no success")
        need(h.state() == before, "a crash in the middle, and half is saved")


def check_crowd():
    with house(desks=1, wait=0.1) as h:
        with Archive.desk(h.archive):
            answer = h.client.get("/v1/me", headers={"X-User": BOSS})
        say = f"no desk is free: {answer.status_code}"
        need(answer.status_code == 503, f"{say}, not 503")
        later = answer.headers.get("retry-after", "")
        need(later.isdigit() and int(later) > 0, f"503 with Retry-After {later!r}")
        h.ask(BOSS, "GET", "/v1/me", 200)
    with house(desks=1, wait=1.5) as h, ThreadPoolExecutor(1) as waiting:
        with Archive.desk(h.archive):
            person = {"X-User": BOSS}
            other = waiting.submit(h.client.get, "/v1/me", headers=person)
            time.sleep(0.3)
            begin = time.perf_counter()
            h.client.get("/v1/health")
            took = time.perf_counter() - begin
        other.result()
        need(took < 0.8, f"one waits for a desk, and /v1/health takes {took:.1f} s")
    with house(desks=2, wait=3) as h, ThreadPoolExecutor(12) as people_at_once:
        path, headers = CARDS + "SM-2001", {"X-User": BOSS}
        many = people_at_once.map(
            lambda _: h.client.get(path, headers=headers).status_code, range(24)
        )
        found = dict(Counter(many))
        need(found == {200: 24}, f"24 requests at two desks: {found}")
        need(h.archive.free == 2, "afterwards not all desks are free")


CHECKS = [
    ("health needs nobody and no desk", check_health),
    ("/v1/me for everybody", check_me),
    ("401 without a tag, with a wrong one, before all else", check_strangers),
    ("the card", check_card),
    ("everybody sees his own parcels, nothing betrays the others", check_eyes),
    ("403 for the wrong role, before the form is read", check_roles),
    ("lost: status, event, time, name", check_lost),
    ("a round of deliveries", check_round),
    ("forms that make no sense", check_forms),
    ("all or nothing", check_all_or_nothing),
    ("one commit, and only when something was done", check_commits),
    ("the stamp is missing, the pencil breaks", check_broken),
    ("no desk free: 503; a crowd at two desks", check_crowd),
]


def main() -> int:
    points = 0
    for title, check in CHECKS:
        try:
            check()
            points += 5
            print(f"  5  {title}")
        except Wrong as e:
            print(f"  0  {title}\n       {e}")
        except Exception as e:
            print(f"  0  {title}\n       {type(e).__name__}: {str(e)[:200]}")
    print(f"{points} of {5 * len(CHECKS)} points")
    return 0 if points == 5 * len(CHECKS) else 1


if __name__ == "__main__":
    sys.exit(main())
