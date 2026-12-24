"""⟦Marks Lab 2 from the outside, over HTTP. Your server must be running.|||Chấm Lab 2 từ bên ngoài, qua HTTP. Máy chủ của bạn phải đang chạy.⟧

uv run check_lab2.py

⟦It asks only for what the contract in Lesson 2.5 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 2.5 có viết. Dựng thế nào là tuỳ bạn.⟧
"""

import os
import sys

import httpx2

from world import parcels

HOUSE = httpx2.Client(
    base_url=os.environ.get("API", "http://127.0.0.1:8000"), timeout=20
)
HOME = "/v1/parcels/"
DATA = parcels()
WAITING = [code for code, row in DATA.items() if row["status"] == "waiting"]
ONE, TWO = HOME + WAITING[0], HOME + WAITING[1]
FIELDS = "code status receiver phone cod toPay note window ifAbsent".split()
FORM = "receiver phone cod note window ifAbsent".split()
HOA = {"kind": "neighbour", "name": "Hoa", "house": "12A"}
# ⟦one good value for each field, and how it has to look afterwards|||mỗi trường một giá trị tốt, và sau đó nó phải trông thế nào⟧
GOOD = {
    "receiver": ("  Lan Anh ", "Lan Anh"),
    "phone": ("+84 912 345-678", "*******678"),
    "cod": (70_000, 70_000),
    "note": (" ring twice ", "ring twice"),
    "window": ({"begin": 9, "end": 12}, {"begin": 9, "end": 12}),
    "ifAbsent": (HOA, HOA),
}
FULL = {name: value for name, (value, _) in GOOD.items()}


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


def ask(method: str, path: str, status: int, **more) -> httpx2.Response:
    answer = HOUSE.request(method, path, **more)
    say = f"{method} {path} {more.get('json', more.get('content', ''))}"
    need(answer.status_code == status, f"{say}: {answer.status_code}, not {status}")
    return answer


def card(path: str = ONE) -> dict:
    return ask("GET", path, 200).json()


def fee(path: str) -> int:
    return DATA[path.removeprefix(HOME)]["fee"]


def patch(change: dict, path: str = ONE) -> dict:
    """⟦a change that has to work; the answer is what GET shows afterwards|||một lần sửa phải thành công; câu trả lời là thứ GET cho thấy sau đó⟧"""
    got = ask("PATCH", path, 200, json=change).json()
    need(got == card(path), f"PATCH {change} answers something else than GET")
    need(got["toPay"] == fee(path) + got["cod"], "`toPay` is fee plus cod")
    return got


def refused(change: dict, *names: str, path: str = ONE) -> None:
    """⟦a change that has to be refused, and that leaves everything as it was|||một lần sửa phải bị từ chối, và mọi thứ vẫn như cũ⟧"""
    before = card(path)
    errors = problem(ask("PATCH", path, 422, json=change)).get("errors")
    need(card(path) == before, f"{change} was refused but has changed something")
    need(isinstance(errors, list), "422 has a list `errors`")
    said = [str(e.get("field")) for e in errors]
    need(
        len(said) == len(names), f"{change}: {len(names)} mistakes, `errors` {said}"
    )
    for name in names:
        need(any(fits(f, name) for f in said), f"{change}: {name} not in {said}")


def fits(field: str, name: str) -> bool:
    """⟦for ifAbsent.house also ifAbsent.neighbour.house is right|||với ifAbsent.house thì ifAbsent.neighbour.house cũng đúng⟧"""
    way, right = field.split("."), name.split(".")
    return way[0] == right[0] and (len(right) == 1 or way[-1] == right[-1])


def problem(answer: httpx2.Response) -> dict:
    where = f"{answer.request.method} {answer.status_code}"
    kind = answer.headers.get("content-type", "")
    need(kind.startswith("application/problem+json"), f"{where}: type {kind!r}")
    body = answer.json()
    need(body.get("status") == answer.status_code, f"{where}: `status` in the body")
    for name in ("title", "detail"):
        text = body.get(name)
        need(isinstance(text, str) and text != "", f"{where}: `{name}` is missing")
    return body


def check_card():
    for code, row in DATA.items():
        got = card(HOME + code)
        need(set(got) == set(FIELDS), f"a card has the fields {sorted(got)}")
        need((got["code"], got["status"]) == (code, row["status"]), "code, status")
        need(got["toPay"] == row["fee"] + got["cod"], "`toPay` is fee plus cod")
        need(len(got["phone"]) == 10, "`phone`: seven stars, then three digits")
        if row["status"] != "waiting":
            shown = "*" * 7 + row["phone"][-3:]
            need(got["phone"] == shown, f"{code}: `phone` is {got['phone']!r}")
            need(got["receiver"] == row["receiver"], f"{code}: `receiver`")
            need(got["cod"] == row["cod"], f"{code}: `cod`")
            rest = [got[name] for name in ("note", "window", "ifAbsent")]
            need(rest == [None] * 3, f"{code}: nobody has written a note yet")


def check_one_field():
    other = card(TWO)
    for name, (value, after) in GOOD.items():
        patch({"receiver": "Bình", "phone": "0900000001", "cod": 1, "note": "x"})
        before = patch({"window": {"begin": 8, "end": 20}, "ifAbsent": None})
        got = patch({name: value})
        right = before | {name: after, "toPay": fee(ONE) + got["cod"]}
        need(got[name] == after, f"sent {name}={value!r}, got {got[name]!r}")
        need(got == right, f"only {name} was sent, but something else changed too")
    need(card(TWO) == other, "a change of one parcel shows in another one")


def check_nothing_and_all():
    full = patch(FULL)
    need(full | {n: v for n, (_, v) in GOOD.items()} == full, "all fields at once")
    need(patch({}) == full, "`{}` must not change anything")
    need(patch({"cod": 0})["cod"] == 0, "an amount of 0 is a value")


def check_delete():
    full = patch(FULL)
    for name in ("note", "window", "ifAbsent"):
        got = patch({name: None})
        need(got == full | {name: None}, f"null deletes {name}, and only that")
        need(patch({}) == got, f"{name} stays deleted")
        full = patch({name: GOOD[name][0]})
        need(full[name] == GOOD[name][1], f"{name} can be written again")
    need(patch({"note": "   "})["note"] is None, "a note of blanks is no note")


def check_no_null():
    for name in ("receiver", "phone", "cod"):
        refused({name: None}, name)


def check_people():
    for sent, end in (
        ("0900000123", "123"),
        ("(090) 000.0456", "456"),
        ("+84900000789", "789"),
    ):
        need(patch({"phone": sent})["phone"] == "*" * 7 + end, f"phone {sent!r}")
    for bad in ("", "12345", "9000000012", "09000000123", "090000000x", 900000001):
        refused({"phone": bad}, "phone")
    refused({"phone": "٠٩٠٠٠٠٠٠٠١"}, "phone")
    for good in ("L", "x" * 80, " " + "x" * 80 + " "):
        need(patch({"receiver": good})["receiver"] == good.strip(), "receiver")
    for bad in ("", "   ", "x" * 81, 7):
        refused({"receiver": bad}, "receiver")
    for good in ("x", "x" * 200, "x" * 200 + "  "):
        need(patch({"note": good})["note"] == good.strip(), "note")
    refused({"note": "x" * 201}, "note")
    refused({"note": 5}, "note")


def check_amount():
    for sent, kept in (
        (0, 0),
        (20_000_000, 20_000_000),
        ("250000", 250_000),
        ("1.200.000", 1_200_000),
        ("70 000", 70_000),
    ):
        need(patch({"cod": sent})["cod"] == kept, f"cod {sent!r} is {kept}")
    for bad in (
        -1,
        20_000_001,
        0.5,
        True,
        "2.5",
        "1.20",
        "-5",
        "",
        "x",
        "20.000.001",
    ):
        refused({"cod": bad}, "cod")


def check_window():
    for begin, end in ((7, 9), (19, 21), (7, 21)):
        window = {"begin": begin, "end": end}
        need(patch({"window": window})["window"] == window, f"window {window}")
    for begin, end in ((9, 10), (9, 9), (12, 9)):
        got = ask("PATCH", ONE, 422, json={"window": {"begin": begin, "end": end}})
        said = [str(e["field"]) for e in problem(got)["errors"]]
        need(any(fits(f, "window") for f in said), f"window named, not {said}")
    refused({"window": {"begin": 6, "end": 12}}, "window.begin")
    refused({"window": {"begin": 12, "end": 22}}, "window.end")
    refused({"window": {"begin": 9}}, "window.end")
    refused({"window": {"begin": 9, "end": 12, "day": 1}}, "window.day")
    refused({"window": "9-12"}, "window")


def check_absent():
    for way in ({"kind": "guard"}, {"kind": "tomorrow"}, HOA):
        need(patch({"ifAbsent": way})["ifAbsent"] == way, f"ifAbsent {way}")
    way = HOA | {"name": " Hoa ", "house": "1234567890"}
    got = patch({"ifAbsent": way})["ifAbsent"]
    need(got == way | {"name": "Hoa"}, f"ifAbsent {way}")
    refused({"ifAbsent": {"kind": "neighbour", "name": "Hoa"}}, "ifAbsent.house")
    refused({"ifAbsent": {"kind": "neighbour"}}, "ifAbsent.name", "ifAbsent.house")
    refused({"ifAbsent": HOA | {"house": "12345678901"}}, "ifAbsent.house")
    refused({"ifAbsent": HOA | {"name": "  "}}, "ifAbsent.name")
    refused({"ifAbsent": {"kind": "guard", "name": "Hoa"}}, "ifAbsent.name")
    refused({"ifAbsent": {"kind": "pigeon"}}, "ifAbsent")
    refused({"ifAbsent": {"name": "Hoa"}}, "ifAbsent")


def check_names():
    for name, value in (
        ("fee", 0),
        ("toPay", 0),
        ("status", "delivered"),
        ("code", "SM-9000"),
        ("driver", "D01"),
        ("internal_note", "x"),
        ("if_absent", {"kind": "guard"}),
        ("notes", "x"),
    ):
        refused({name: value}, name)


INNER = {"window": "window.begin", "ifAbsent": "ifAbsent.house"}


def check_all_or_nothing():
    patch(FULL | {"receiver": "Bình", "cod": 5, "note": "before"})
    for name, bad in (
        ("receiver", ""),
        ("phone", "1"),
        ("cod", -1),
        ("note", 1),
        ("window", {"begin": 1, "end": 21}),
        ("ifAbsent", {"kind": "neighbour", "name": "Hoa"}),
    ):
        inner = INNER.get(name, name)
        refused(FULL | {name: bad}, inner)
    refused({"receiver": "", "cod": -1, "gift": 1}, "receiver", "cod", "gift")


def check_refusals():
    for status in ("delivered", "on_truck", "returned", "lost"):
        code = next(c for c, row in DATA.items() if row["status"] == status)
        before = card(HOME + code)
        for change in ({}, {"receiver": "Lan"}):
            problem(ask("PATCH", HOME + code, 409, json=change))
        need(card(HOME + code) == before, f"{code} is {status} and was changed")
    for method, more in (("GET", {}), ("PATCH", {"json": {"note": "x"}})):
        problem(ask(method, HOME + "SM-0001", 404, **more))
        problem(ask(method, HOME + "2001", 422, **more))
    problem(ask("DELETE", ONE, 405))


def check_silence():
    """⟦no refusal repeats what was sent|||không lời từ chối nào nhắc lại thứ được gửi⟧"""
    secret, before = "meo-luoi", card()
    headers = {"content-type": "application/json"}
    for change in (
        {"phone": secret},
        {"cod": secret},
        {"receiver": secret * 11},
        {"window": {"begin": secret, "end": 9}},
        {"window": secret},
        {"ifAbsent": {"kind": secret}},
        {"ifAbsent": {"kind": "guard", "name": secret}},
        {"note": [secret]},
    ):
        answer = ask("PATCH", ONE, 422, json=change)
        problem(answer)
        need(secret not in answer.text, f"{change}: the refusal quotes it")
    for text in ('{"note": "meo-luoi"', '["meo-luoi"]', '"meo-luoi"'):
        answer = ask("PATCH", ONE, 422, content=text, headers=headers)
        problem(answer)
        need(secret not in answer.text, f"{text}: the refusal quotes it")
    need(card() == before, "a refused change has changed something")


def open_form(paper: dict, schema: dict) -> dict:
    while "$ref" in schema:
        schema = paper["components"]["schemas"][schema["$ref"].split("/")[-1]]
    return schema


def check_paper():
    paper = ask("GET", "/openapi.json", 200).json()
    paths = [p for p in paper["paths"] if p.startswith(HOME + "{")]
    need(len(paths) == 1, "paper: one path for a parcel")
    about = paper["paths"][paths[0]]
    need({"get", "patch"} <= set(about), "paper: GET and PATCH")
    for method, numbers in (("get", ["404"]), ("patch", ["404", "409"])):
        answers = about[method]["responses"]
        for number in numbers:
            need(number in answers, f"paper: {method.upper()} mentions {number}")
        good = answers["200"]["content"]["application/json"]["schema"]
        shown = open_form(paper, good).get("properties", {})
        need(set(shown) == set(FIELDS), f"paper: a card shows {sorted(shown)}")
    body = about["patch"]["requestBody"]["content"]["application/json"]["schema"]
    form = open_form(paper, body)
    need(set(form["properties"]) == set(FORM), "paper: the fields of the form")
    need(not form.get("required"), f"paper: required {form.get('required')}")
    need(form.get("additionalProperties") is False, "paper: no other fields")
    for name, schema in form["properties"].items():
        may_be_null = '"null"' in str(schema).replace("'", '"')
        right = name in ("note", "window", "ifAbsent")
        need(may_be_null == right, f"paper: may {name} be null? {may_be_null}")


CHECKS = [
    ("the card: nine fields, hidden phone, toPay", check_card),
    ("one field sent, one field changed", check_one_field),
    ("all fields, and none", check_nothing_and_all),
    ("null deletes", check_delete),
    ("null is refused where nothing can be deleted", check_no_null),
    ("receiver, phone, note: tidy, both ends", check_people),
    ("cod: numbers and texts", check_amount),
    ("window", check_window),
    ("ifAbsent: one error for one mistake", check_absent),
    ("fields that are none of the customer's business", check_names),
    ("one mistake, and nothing is changed", check_all_or_nothing),
    ("404, 405, 409, 422 in the same form", check_refusals),
    ("no refusal quotes what was sent", check_silence),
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
