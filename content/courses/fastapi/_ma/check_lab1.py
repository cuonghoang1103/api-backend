"""⟦Marks Lab 1 from the outside, over HTTP. Your server must be running.|||Chấm Lab 1 từ bên ngoài, qua HTTP. Máy chủ của bạn phải đang chạy.⟧

uv run check_lab1.py

⟦It asks only for what the contract in Lesson 1.7 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 1.7 có viết. Dựng thế nào là tuỳ bạn.⟧
⟦Look into this file as much as you like, but do the task yourself first.|||Cứ xem tệp này thoải mái, nhưng hãy tự làm bài trước đã.⟧
"""

import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import httpx2

from world import events, parcels

HOUSE = httpx2.Client(
    base_url=os.environ.get("API", "http://127.0.0.1:8000"),
    timeout=20,
    limits=httpx2.Limits(max_connections=60),
)
LIST = "/v1/parcels"
FIELDS = ["code", "receiver", "district", "depot", "weight_kg", "fee", "cod"]
FIELDS += ["status", "promised"]
TRUTH = {code: {f: row[f] for f in FIELDS} for code, row in parcels().items()}
GOOD = {
    "receiver": "Lan",
    "phone": "0000 999000",
    "address": "12 phố Hoa Sữa",
    "district": "Cầu Giấy",
    "depot": "HN",
    "weight_kg": 2.5,
}


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


def ask(method: str, path: str, status: int, **more) -> httpx2.Response:
    answer = HOUSE.request(method, path, **more)
    say = f"{method} {path} {more.get('params') or more.get('json') or ''}"
    need(answer.status_code == status, f"{say}: {answer.status_code}, not {status}")
    return answer


def problem(answer: httpx2.Response) -> dict:
    where = (
        f"{answer.request.method} {answer.request.url.path} {answer.status_code}"
    )
    kind = answer.headers.get("content-type", "")
    need(kind.startswith("application/problem+json"), f"{where}: type {kind!r}")
    body = answer.json()
    need(body.get("status") == answer.status_code, f"{where}: `status` in the body")
    for name in ("title", "detail"):
        text = body.get(name)
        need(isinstance(text, str) and text != "", f"{where}: `{name}` is missing")
    return body


def search(**params) -> dict:
    return ask("GET", LIST, 200, params=params).json()


def new(**changes) -> dict:
    return ask("POST", LIST, 201, json=GOOD | changes).json()


def expected(depot: str, *status: str) -> list[dict]:
    rows = [p for _, p in sorted(TRUTH.items())]
    return [p for p in rows if p["depot"] == depot and p["status"] in status]


def check_list():
    page = search()
    need(set(page) == {"items", "total", "limit", "offset"}, "fields of the page")
    need(len(page["items"]) == 10, "without `limit` there are 10 lines")
    need((page["limit"], page["offset"]) == (10, 0), "`limit` and `offset`")
    need(page["total"] >= 100, "`total` counts all that fit, not the page")
    for line in page["items"]:
        need(set(line) == set(FIELDS), f"a line has the fields {sorted(line)}")


def check_filters():
    for depot, status in (
        ("HUE", ["on_truck", "returned", "delivered"]),
        ("SG", ["lost"]),
        ("HN", ["on_truck"]),
    ):
        right, got, offset = expected(depot, *status), [], 0
        while offset <= len(right):
            page = search(depot=depot, status=status, limit=7, offset=offset)
            need(page["total"] == len(right), f"total for {depot} {status}")
            got, offset = got + page["items"], offset + 7
        need(
            got == right, f"all pages of {depot} {status} together, sorted by code"
        )
    page = search(depot="SG", limit=50)
    need({p["depot"] for p in page["items"]} == {"SG"}, "depot alone")
    page = search(status="lost", offset=1000)
    need(
        (page["items"], page["total"]) == ([], 3), "a page behind the end is empty"
    )
    page = search(depot="HUE", status="lost")
    need((page["items"], page["total"]) == ([], 0), "nothing found: an empty page")


def check_filters_refused():
    for params in (
        {"limit": 0},
        {"limit": 51},
        {"limit": "many"},
        {"offset": -1},
        {"depot": "DN"},
        {"status": "asleep"},
        {"depott": "HUE"},
    ):
        ask("GET", LIST, 422, params=params)
    search(limit=1)
    search(limit=50)


def check_one():
    for code in ("SM-2001", "SM-2002", "SM-2120"):
        got = ask("GET", f"{LIST}/{code}", 200).json()
        story = got.pop("events", None)
        need(got == TRUTH[code], f"{code}: the fields or their values")
        right = [{"at": e["at"], "kind": e["kind"]} for e in events(code)]
        need(story == right, f"{code}: `events`, the oldest first, `at` and `kind`")
    ask("GET", f"{LIST}/SM-0001", 404)
    for bad in ("2001", "SM-20011", "sm-2001"):
        ask("GET", f"{LIST}/{bad}", 422)


def check_new():
    codes = []
    for weight, fee in ((0.4, 15000), (2.9, 21000), (3, 24000), (30, 105000)):
        answer = ask("POST", LIST, 201, json=GOOD | {"weight_kg": weight})
        got = answer.json()
        need(set(got) == set(FIELDS), f"a new parcel has the fields {sorted(got)}")
        need(got["fee"] == fee, f"fee for {weight} kg is {fee}, not {got['fee']}")
        need(got["promised"] == "2026-12-27", "`promised` is TODAY plus 3 days")
        need((got["status"], got["cod"]) == ("waiting", 0), "`status` or `cod`")
        for name in ("receiver", "district", "depot"):
            need(got[name] == GOOD[name], f"`{name}` is {got[name]!r}")
        need(re.fullmatch(r"SM-\d{4}", got["code"]) is not None, "the new code")
        home = answer.headers.get("location")
        need(home == f"{LIST}/{got['code']}", f"location is {home!r}")
        again = ask("GET", home, 200).json()
        need(again == got | {"events": []}, "GET at `location` shows the same")
        codes.append(got["code"])
    need(len(set(codes) - set(TRUTH)) == 4, "each parcel gets a code of its own")
    need(codes == sorted(codes), "the codes go upwards")
    need(new(cod=20_000_000)["cod"] == 20_000_000, "`cod` of 20 million")
    need(new(receiver="L" * 80)["receiver"] == "L" * 80, "a name with 80 letters")


def check_new_refused():
    before = search()["total"]
    for change in (
        {"receiver": ""},
        {"receiver": "L" * 81},
        {"phone": "113"},
        {"phone": "0" * 16},
        {"address": "x"},
        {"district": "x"},
        {"depot": "DN"},
        {"weight_kg": 0},
        {"weight_kg": 30.1},
        {"weight_kg": "2,5"},
        {"cod": -1},
        {"cod": 20_000_001},
        {"fee": 0},
        {"status": "delivered"},
    ):
        ask("POST", LIST, 422, json=GOOD | change)
    for name in GOOD:
        rest = {k: v for k, v in GOOD.items() if k != name}
        ask("POST", LIST, 422, json=rest)
    need(search()["total"] == before, "refused parcels must not be kept")


def check_cancel():
    before = search()["total"]
    first = new()["code"]
    need(search()["total"] == before + 1, "a new parcel is in the list")
    answer = ask("DELETE", f"{LIST}/{first}", 204)
    need(answer.content == b"", "204 has no body")
    ask("GET", f"{LIST}/{first}", 404)
    ask("DELETE", f"{LIST}/{first}", 404)
    need(search()["total"] == before, "a cancelled parcel is not in the list")
    need(new()["code"] > first, "the code of a cancelled parcel is not used again")


def check_cancel_refused():
    for status in ("delivered", "on_truck", "lost"):
        code = next(c for c, p in TRUTH.items() if p["status"] == status)
        ask("DELETE", f"{LIST}/{code}", 409)
        ask("GET", f"{LIST}/{code}", 200)
    ask("DELETE", f"{LIST}/SM-0001", 404)


def check_problems():
    for method, path, status in (
        ("GET", f"{LIST}/SM-0001", 404),
        ("GET", "/nothing-here", 404),
        ("DELETE", f"{LIST}/SM-2001", 409),
        ("GET", f"{LIST}/SM-0001/label", 404),
    ):
        problem(ask(method, path, status))
    answer = ask("PUT", LIST, 405)
    problem(answer)
    allowed = answer.headers.get("allow", "")
    need(
        "GET" in allowed or "POST" in allowed,
        "405 tells in `allow` what is possible",
    )


def check_bad_forms():
    form = GOOD | {"receiver": "", "depot": "meo-luoi", "weight_kg": "nang-lam"}
    answer = ask("POST", LIST, 422, json=form)
    errors = problem(answer).get("errors")
    need(isinstance(errors, list), "422 has a list `errors`")
    names = " ".join(str(e.get("field")) for e in errors)
    for name in ("receiver", "depot", "weight_kg"):
        need(name in names, f"`errors` does not name the field {name}")
    need(all(e.get("message") for e in errors), "every error has a `message`")
    for sent in ("meo-luoi", "nang-lam"):
        need(sent not in answer.text, "a refusal does not quote what was sent")
    headers = {"content-type": "application/json"}
    for text in ('{"weight_kg": 1e999}', "{broken", "[]"):
        problem(ask("POST", LIST, 422, content=text, headers=headers))
    problem(ask("GET", LIST, 422, params={"limit": 0}))


def check_label():
    path = f"{LIST}/SM-2001/label"
    label = {"code": "SM-2001", "label": "*SM-2001* SAO MAI EXPRESS"}
    need(ask("GET", path, 200).json() == label, "the label of SM-2001")
    with ThreadPoolExecutor(31) as people:
        start = time.perf_counter()
        printing = [people.submit(HOUSE.get, path) for _ in range(30)]
        time.sleep(0.15)
        asked = time.perf_counter()
        need(ask("GET", "/v1/health", 200).json() == {"ok": True}, "/v1/health")
        waited = time.perf_counter() - asked
        need(all(p.result().status_code == 200 for p in printing), "30 labels")
        total = time.perf_counter() - start
    need(waited < 1, f"while labels are printed, /v1/health takes {waited:.1f} s")
    need(total < 2, f"30 labels at the same time take {total:.1f} s")


def check_paper():
    paths = ask("GET", "/openapi.json", 200).json()["paths"]
    for path, method, good, more in (
        (LIST, "get", "200", []),
        (LIST, "post", "201", []),
        (LIST + "/{code}", "get", "200", ["404"]),
        (LIST + "/{code}", "delete", "204", ["404", "409"]),
        (LIST + "/{code}/label", "get", "200", ["404"]),
        ("/v1/health", "get", "200", []),
    ):
        path = next(
            (p for p in paths if re.sub(r"\{.*?\}", "{code}", p) == path), path
        )
        answers = paths.get(path, {}).get(method, {}).get("responses", {})
        where = f"/openapi.json: {method.upper()} {path}"
        for number in [good, *more]:
            need(number in answers, f"{where} does not mention {number}")
        kinds = answers[good].get("content", {}).values()
        need(
            good == "204" or any(k.get("schema") for k in kinds),
            f"{where} does not say what {good} looks like",
        )


CHECKS = [
    ("list: 10 lines, nine fields, nothing more", check_list),
    ("list: filters, pages, order", check_filters),
    ("list: refuses what makes no sense", check_filters_refused),
    ("one parcel with its events", check_one),
    ("new parcel: 201, location, fee", check_new),
    ("new parcel: refuses bad forms", check_new_refused),
    ("cancel: gone, and stays gone", check_cancel),
    ("cancel: 409 when it is too late", check_cancel_refused),
    ("every refusal has the same form", check_problems),
    ("422 names the fields, quotes nothing", check_bad_forms),
    ("labels do not hold up the others", check_label),
    ("/openapi.json tells the truth", check_paper),
]


def main() -> int:
    try:
        HOUSE.get("/")
    except httpx2.ConnectError:
        sys.exit(f"nobody answers at {HOUSE.base_url}; is your server running?")
    points = 0
    for title, check in CHECKS:
        try:
            check()
            points += 5
            print(f"  5  {title}")
        except Wrong as e:
            print(f"  0  {title}\n       {e}")
        except (
            httpx2.HTTPError,
            ValueError,
            TypeError,
            KeyError,
            AttributeError,
        ) as e:
            print(f"  0  {title}\n       {type(e).__name__}: {e}")
    print(f"{points} of {5 * len(CHECKS)} points")
    return 0 if points == 5 * len(CHECKS) else 1


if __name__ == "__main__":
    sys.exit(main())
