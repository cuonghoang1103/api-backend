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
from itertools import pairwise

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


def number(code: str) -> int:
    return int(code.removeprefix("SM-"))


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
            need((page["limit"], page["offset"]) == (7, offset), "limit and offset")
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
    fresh = new(depot="SG")
    for params in ({}, {"depot": "SG"}, {"status": "waiting"}):
        last = search(**params, limit=1)["total"] - 1
        end = search(**params, limit=1, offset=last)["items"]
        need(end == [fresh], f"a new parcel is the last one of the list {params}")
    ask("DELETE", f"{LIST}/{fresh['code']}", 204)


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
    prices = (0.4, 15000), (2.9, 21000), (3, 24000), (22.5, 81000), (30, 105000)
    for weight, fee in (*prices, (0.01, 15000), (29.99, 102000)):
        answer = ask("POST", LIST, 201, json=GOOD | {"weight_kg": weight})
        got = answer.json()
        need(set(got) == set(FIELDS), f"a new parcel has the fields {sorted(got)}")
        need(got["fee"] == fee, f"fee for {weight} kg is {fee}, not {got['fee']}")
        need(got["promised"] == "2026-12-27", "`promised` is TODAY plus 3 days")
        need((got["status"], got["cod"]) == ("waiting", 0), "`status` or `cod`")
        sent = GOOD | {"weight_kg": weight}
        for name in ("receiver", "district", "depot", "weight_kg"):
            need(got[name] == sent[name], f"`{name}` is {got[name]!r}")
        need(re.fullmatch(r"SM-\d{4}", got["code"]) is not None, "the new code")
        home = answer.headers.get("location")
        need(home == f"{LIST}/{got['code']}", f"location is {home!r}")
        again = ask("GET", home, 200).json()
        need(again == got | {"events": []}, "GET at `location` shows the same")
        codes.append(got["code"])
    need(codes[0] not in TRUTH, "each parcel gets a code of its own")
    ask("POST", LIST, 422, json=GOOD | {"receiver": ""})
    codes.append(new()["code"])
    steps = {number(b) - number(a) for a, b in pairwise(codes)}
    need(steps == {1}, "the next code is the highest number so far plus one")
    label = ask("GET", f"{LIST}/{codes[-1]}/label", 200).json()["label"]
    need(label == f"*{codes[-1]}* SAO MAI EXPRESS", "the label of a new parcel")


TEXTS = {"receiver": (1, 80), "phone": (8, 15), "address": (3, 120)}
TEXTS |= {"district": (2, 40)}


def check_limits():
    """⟦both ends of every limit in the contract: just inside, just outside|||hai đầu của mọi giới hạn trong hợp đồng: vừa đủ, và vừa quá⟧"""
    for name, (low, high) in TEXTS.items():
        for n in (low, high):
            ask("POST", LIST, 201, json=GOOD | {name: "0" * n})
        for n in (low - 1, high + 1):
            ask("POST", LIST, 422, json=GOOD | {name: "0" * n})
    for change in (
        {"cod": 0},
        {"cod": 20_000_000},
        {"cod": 1},
        {"weight_kg": 0.05},
    ):
        got = new(**change)
        need(got | change == got, f"sent {change}, kept as something else")
    for change in (
        {"weight_kg": 0},
        {"weight_kg": -1},
        {"weight_kg": 30.01},
        {"cod": -1},
        {"weight_kg": "2,5"},
        {"cod": 20_000_001},
        {"cod": 0.5},
        {"cod": None},
        {"depot": "DN"},
        {"depot": "hn"},
        {"depot": ""},
        {"receiver": None},
    ):
        ask("POST", LIST, 422, json=GOOD | change)


def check_new_refused():
    before = search()["total"]
    for more in ({"fee": 0}, {"status": "delivered"}, {"code": "SM-9000"}):
        ask("POST", LIST, 422, json=GOOD | more)
    for name in GOOD:
        rest = {k: v for k, v in GOOD.items() if k != name}
        ask("POST", LIST, 422, json=rest)
    headers = {"content-type": "application/json"}
    for text in ("{broken", "[]", '{"weight_kg": 1e999}'):
        ask("POST", LIST, 422, content=text, headers=headers)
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
    ask("GET", f"{LIST}/{first}/label", 404)
    last = new()["code"]
    need(number(last) == number(first) + 1, "a cancelled code is not used again")
    # ⟦a parcel that was there from the start can be cancelled as well|||đơn có sẵn từ đầu cũng huỷ được⟧
    for code in (c for c, p in TRUTH.items() if p["status"] == "waiting"):
        if HOUSE.get(f"{LIST}/{code}").status_code == 200:
            ask("DELETE", f"{LIST}/{code}", 204)
            ask("GET", f"{LIST}/{code}", 404)
            break


def check_cancel_refused():
    for status in ("delivered", "on_truck", "returned", "lost"):
        code = next(c for c, p in TRUTH.items() if p["status"] == status)
        ask("DELETE", f"{LIST}/{code}", 409)
        still = ask("GET", f"{LIST}/{code}", 200).json()["status"]
        need(still == status, f"{code} was {status} and is now {still}")
    ask("DELETE", f"{LIST}/SM-0001", 404)
    ask("DELETE", f"{LIST}/2001", 422)


def check_problems():
    for method, path, status in (
        ("GET", f"{LIST}/SM-0001", 404),
        ("GET", "/nothing-here", 404),
        ("DELETE", f"{LIST}/SM-2001", 409),
        ("GET", f"{LIST}/SM-0001/label", 404),
        ("DELETE", f"{LIST}/SM-0001", 404),
        ("GET", f"{LIST}/SM-2001/nothing", 404),
    ):
        problem(ask(method, path, status))
    answer = ask("PUT", LIST, 405)
    problem(answer)
    allowed = answer.headers.get("allow", "")
    need(
        "GET" in allowed or "POST" in allowed,
        "405 tells in `allow` what is possible",
    )


def refusal(names: tuple, secrets: tuple, method: str, path: str, **more) -> None:
    """⟦a 422 that names every wrong field and quotes nothing|||một số 422 nêu tên mọi trường sai và không trích lại gì⟧"""
    answer = ask(method, path, 422, **more)
    errors = problem(answer).get("errors")
    need(isinstance(errors, list), f"{method} {path}: 422 has a list `errors`")
    named = " ".join(str(e.get("field")) for e in errors)
    for name in names:
        need(name in named, f"`errors` does not name the field {name}")
    need(all(isinstance(e.get("message"), str) for e in errors), "no `message`")
    for sent in secrets:
        need(sent not in answer.text, f"{method} {path} quotes what was sent")


def check_bad_forms():
    form = GOOD | {"receiver": "", "depot": "meo-luoi", "weight_kg": "nang-lam"}
    names = ("receiver", "depot", "weight_kg")
    refusal(names, ("meo-luoi", "nang-lam"), "POST", LIST, json=form)
    refusal(("phone",), ("0123",), "POST", LIST, json=GOOD | {"phone": "0123"})
    refusal(
        ("gift",), ("meo-luoi",), "POST", LIST, json=GOOD | {"gift": "meo-luoi"}
    )
    refusal(
        ("limit", "depot"),
        ("meo-luoi",),
        "GET",
        LIST,
        params={"limit": 0, "depot": "meo-luoi"},
    )
    refusal(("depott",), ("meo-luoi",), "GET", LIST, params={"depott": "meo-luoi"})
    refusal((), ("meo-luoi",), "GET", f"{LIST}/meo-luoi")
    headers = {"content-type": "application/json"}
    for text in ('{"weight_kg": 1e999}', '{"receiver": "meo-luoi"', '["meo-luoi"]'):
        refusal((), ("meo-luoi",), "POST", LIST, content=text, headers=headers)


def check_label():
    codes = [c for c, p in TRUTH.items() if p["status"] != "waiting"][:30]
    with ThreadPoolExecutor(31) as people:
        start = [people.submit(HOUSE.get, f"{LIST}/{c}/label") for c in codes]
        waited = 0.0
        while not all(p.done() for p in start):
            asked = time.perf_counter()
            need(ask("GET", "/v1/health", 200).json() == {"ok": True}, "/v1/health")
            waited = max(waited, time.perf_counter() - asked)
            time.sleep(0.02)
        for code, p in zip(codes, start, strict=True):
            right = {"code": code, "label": f"*{code}* SAO MAI EXPRESS"}
            need(p.result().json() == right, f"the label of {code}")
    need(waited < 1, f"while labels are printed, /v1/health takes {waited:.1f} s")
    ask("GET", f"{LIST}/2001/label", 422)


def fields(paper: dict, schema: dict, depth: int = 0) -> set[str]:
    """⟦all names in a form, also those behind a $ref|||mọi tên có trong một dạng dữ liệu, kể cả nằm sau $ref⟧"""
    found = set(schema.get("properties", {}))
    inner = [*schema.get("properties", {}).values(), schema.get("items", {})]
    for word in ("anyOf", "allOf", "oneOf"):
        inner += schema.get(word, [])
    if "$ref" in schema:
        name = schema["$ref"].split("/")[-1]
        inner.append(paper["components"]["schemas"][name])
    for part in inner if depth < 8 else []:
        if isinstance(part, dict):
            found |= fields(paper, part, depth + 1)
    return found


def check_paper():
    paper = ask("GET", "/openapi.json", 200).json()
    one, line = LIST + "/{code}", set(FIELDS)
    for path, method, good, more, names in (
        (LIST, "get", "200", [], line | {"items", "total", "limit", "offset"}),
        (LIST, "post", "201", [], line),
        (one, "get", "200", ["404"], line | {"events", "at", "kind"}),
        (one, "delete", "204", ["404", "409"], set()),
        (one + "/label", "get", "200", ["404"], set()),
        ("/v1/health", "get", "200", [], set()),
    ):
        same = [
            p for p in paper["paths"] if re.sub(r"\{.*?\}", "{code}", p) == path
        ]
        about = paper["paths"].get(same[0] if same else path, {}).get(method, {})
        answers, where = (
            about.get("responses", {}),
            f"paper: {method.upper()} {path}",
        )
        for status in [good, *more]:
            need(status in answers, f"{where} does not mention {status}")
        kinds = answers[good].get("content", {}).values()
        forms = [k["schema"] for k in kinds if k.get("schema")]
        need(good == "204" or forms != [], f"{where}: what does {good} look like?")
        shown = set().union(*(fields(paper, form) for form in forms))
        need(names <= shown, f"{where} does not show {sorted(names - shown)}")


CHECKS = [
    ("list: 10 lines, nine fields, nothing more", check_list),
    ("list: filters, pages, order", check_filters),
    ("list: refuses what makes no sense", check_filters_refused),
    ("one parcel with its events", check_one),
    ("new parcel: 201, location, fee", check_new),
    ("new parcel: both ends of every limit", check_limits),
    ("new parcel: refuses unknown, missing, broken", check_new_refused),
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
