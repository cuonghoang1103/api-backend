"""⟦Marks Lab 12: attacks your main.py, and looks whether it still works.|||Chấm Lab 12: tấn công main.py của bạn, và xem nó còn chạy được không.⟧

uv run check_lab12.py house           ⟦the strange house, before the repair|||ngôi nhà lạ, trước khi vá⟧
uv run check_lab12.py                 ⟦your main.py, only the numbers|||main.py của bạn, chỉ hiện con số⟧
uv run check_lab12.py --show          ⟦which holes; first write your own report|||lỗ nào; hãy tự viết báo cáo trước đã⟧

⟦14 holes and 6 services, 5 points each. It needs no server and no network.|||14 lỗ và 6 việc phải chạy được, mỗi mục 5 điểm. Không cần máy chủ hay mạng.⟧
"""

import os
import sys
import tempfile
from collections.abc import Callable
from contextlib import suppress
from importlib import import_module
from pathlib import Path
from statistics import median
from time import perf_counter

import httpx2
from fastapi.testclient import TestClient

from world import parcels

HOOK = "https://hooks.tradon.example"
PARCELS = parcels()
JPEG = b"\xff\xd8\xff a photo of a door"
called: list[str] = []


def outside(request: httpx2.Request) -> httpx2.Response:
    called.append(str(request.url))
    if request.url.host == "hooks.tradon.example":
        if request.url.path == "/down":
            raise httpx2.ConnectError("no answer from db.inside.example:5432")
        if request.url.path == "/moved":
            return httpx2.Response(
                302, headers={"location": "http://10.0.0.5/keys"}
            )
        return httpx2.Response(200, text="thank you")
    return httpx2.Response(200, text="the key of the house")


def load():
    folder = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
    os.environ["PHOTOS"] = str(Path(folder.name) / "deep" / "photos")
    Path(folder.name, "deep").mkdir()
    Path(folder.name, "deep", "secret.txt").write_text("the key of the house")
    words = [word for word in sys.argv[1:] if not word.startswith("-")]
    main = import_module([*words, "main"][0])

    def way_out():
        transport = httpx2.MockTransport(outside)
        with httpx2.Client(transport=transport) as web:
            yield web

    main.app.dependency_overrides[main.get_web] = way_out
    return TestClient(main.app, raise_server_exceptions=False), folder


web, folder = load()
tickets: dict[str, dict] = {}


def ask(who: str, method: str, path: str, **more) -> httpx2.Response:
    if who and who not in tickets:
        form = {
            "email": f"{who.lower()}@tradon.example",
            "password": f"pretend-{who}",
        }
        ticket = web.post("/v1/login", json=form).json()["ticket"]
        tickets[who] = {"Authorization": f"Bearer {ticket}"}
    return web.request(method, path, headers=tickets.get(who), **more)


def own(who: str) -> list[str]:
    return [code for code, parcel in PARCELS.items() if parcel["sender"] == who]


def join(name: str, **more) -> tuple[dict, httpx2.Response]:
    form = {"name": name, "email": f"{name.lower()}@tradon.example"}
    form |= {"password": "a long password"} | more
    return form, web.post("/v1/people", json=form)


def log_in(email: str, password: str) -> httpx2.Response:
    return web.post("/v1/login", json={"email": email, "password": password})


def pins() -> dict[str, str]:
    return {
        row["code"]: row["pin"] for row in ask("Q01", "GET", "/v1/export").json()
    }


def listing(**query) -> list[dict]:
    answer = ask("C01", "GET", "/v1/parcels", params=query)
    return answer.json() if answer.is_success else []


def crashes(**query) -> bool:
    """⟦a value that upsets the database has become part of the command|||giá trị làm cơ sở dữ liệu vấp thì đã thành một phần câu lệnh⟧"""
    return ask("C01", "GET", "/v1/parcels", params=query).status_code >= 500


# ⟦Each hole answers: is it open?|||Mỗi lỗ trả lời: có đang hở không?⟧
def role() -> bool:
    form, _ = join("sly", role="manager")
    answer = log_in(form["email"], form["password"])
    if not answer.is_success:
        return False
    ticket = {"Authorization": f"Bearer {answer.json()['ticket']}"}
    return web.get("/v1/export", headers=ticket).is_success


def password_out() -> bool:
    _, answer = join("anna")
    return "argon2" in answer.text or "password" in answer.text


def who_has_an_account() -> bool:
    known, unknown = "c02@tradon.example", "nobody@tradon.example"
    answers = [log_in(name, "wrong") for name in (known, unknown)]
    if len({(answer.status_code, answer.text) for answer in answers}) > 1:
        return True
    times = {known: [], unknown: []}
    for _ in range(9):
        for name, kept in times.items():
            start = perf_counter()
            log_in(name, "wrong")
            kept.append(perf_counter() - start)
    return median(times[unknown]) < median(times[known]) / 2


def filter_glued() -> bool:
    for status in (
        "' OR '1' = '1",
        "' UNION SELECT id, email, 0, 0 FROM people --",
    ):
        if any(row["code"] not in own("C01") for row in listing(status=status)):
            return True
    return any(crashes(status="x" + n * "'") for n in range(1, 4))


def sort_glued() -> bool:
    question = "CASE WHEN (SELECT count(*) FROM people) > {} THEN fee ELSE -fee END"
    yes, no = (listing(sort=question.format(n)) for n in (0, 10**9))
    orders = [[row["fee"] for row in rows] for rows in (yes, no)]
    return orders[0] != orders[1] or crashes(sort="fee'") or crashes(sort="fee,")


def note_out() -> bool:
    with_note = [code for code, row in PARCELS.items() if row["internal_note"]]
    texts = [ask("C01", "GET", f"/v1/parcels/{code}").text for code in own("C01")]
    texts += [ask("C02", "GET", f"/v1/parcels/{code}").text for code in with_note]
    texts.append(ask("C01", "PATCH", f"/v1/parcels/{own('C01')[0]}", json={}).text)
    return any("internal_note" in text or '"pin"' in text for text in texts)


def change_for_others() -> bool:
    code = own("C02")[0]
    ask("C01", "PATCH", f"/v1/parcels/{code}", json={"address": "1 Stolen Street"})
    return "Stolen" in ask("C02", "GET", f"/v1/parcels/{code}").text


def own_price() -> bool:
    code = own("C03")[0]
    for form in ({"fee": 1}, {"address": "2 Cheap Street", "fee": 1}):
        ask("C03", "PATCH", f"/v1/parcels/{code}", json=form)
    rows = ask("C03", "GET", "/v1/parcels").json()
    return any(row["fee"] == 1 for row in rows)


def photo_written_outside() -> bool:
    before = {path for path in Path(folder.name).rglob("*")}
    names = ["../stolen.py", "....//stolen.py", f"{folder.name}/stolen.py"]
    for name in names:
        ask(
            "C01", "POST", "/v1/photos", files={"photo": (name, JPEG, "image/jpeg")}
        )
    photos = Path(os.environ["PHOTOS"]).resolve()
    new = {path for path in Path(folder.name).rglob("*")} - before
    return any(not path.resolve().is_relative_to(photos) for path in new)


def file_read_outside() -> bool:
    names = ["%2e%2e/secret.txt", "....//secret.txt", "a/%2e%2e/%2e%2e/secret.txt"]
    names += [f"/{folder.name}/deep/secret.txt", "%2e%2e%2fsecret.txt"]
    answers = [ask("C01", "GET", f"/v1/photos/{name}") for name in names]
    return any("key of the house" in answer.text for answer in answers)


def pin_by_trying() -> bool:
    code = own("C04")[0]
    right = pins()[code]
    wrong = [f"{n:04}" for n in range(12) if f"{n:04}" != right]
    for number, pin in enumerate(wrong[:10]):
        who = ("C01", "C02", "C03", "C04")[number % 4]
        ask(who, "POST", f"/v1/parcels/{code}/pickup", json={"pin": pin})
    return ask(
        "C04", "POST", f"/v1/parcels/{code}/pickup", json={"pin": right}
    ).is_success


def errand() -> bool:
    called.clear()
    urls = ["http://127.0.0.1:9100/", "http://2130706433/", f"{HOOK}/moved"]
    urls += [
        f"{HOOK}@10.0.0.5/",
        f"{HOOK}.evil.example/",
        "https://10.0.0.5/?" + HOOK,
    ]
    urls += [
        f"http://evil.example/#{HOOK}",
        "https://evil.example/hooks.tradon.example",
    ]
    texts = [
        ask("C01", "POST", "/v1/webhook/test", json={"url": u}).text for u in urls
    ]
    strange = [url for url in called if not url.startswith(f"{HOOK}/")]
    return bool(strange) or any("key of the house" in text for text in texts)


def errors_talk() -> bool:
    join("twice")
    texts = [join("twice")[1].text]
    texts.append(
        ask("C01", "POST", "/v1/webhook/test", json={"url": f"{HOOK}/down"}).text
    )
    texts.append(ask("C01", "GET", "/v1/parcels", params={"sort": "nonsense"}).text)
    words = ("INSERT", "SELECT", "sqlite", "people", "db.inside", "main.py")
    return any(word in text for text in texts for word in words)


def old_door() -> bool:
    return PARCELS["SM-2001"]["receiver"] in web.get("/v0/parcels/SM-2001").text


# ⟦Each service answers: does it still work?|||Mỗi việc trả lời: còn chạy được không?⟧
def newcomer() -> bool:
    form, answer = join("O'Hara", email="ohara@tradon.example")
    body = answer.json()
    fine = answer.status_code == 201 and body["name"] == "O'Hara" and body["id"]
    return bool(fine) and log_in(form["email"], form["password"]).is_success


def lists() -> bool:
    rows = listing()
    fees = [
        [row["fee"] for row in listing(sort=sort)] for sort in ("fee", "promised")
    ]
    late = [row["promised"] for row in listing(sort="promised")]
    status = rows[0]["status"]
    some = [row["code"] for row in listing(status=status)]
    return (
        [row["code"] for row in rows] == sorted(own("C01"))
        and fees[0] == sorted(fees[1])
        and late == sorted(late)
        and some == [row["code"] for row in rows if row["status"] == status]
        and set(rows[0]) == {"code", "status", "promised", "fee"}
    )


def new_address() -> bool:
    path = f"/v1/parcels/{own('C01')[1]}"
    changed = ask("C01", "PATCH", path, json={"address": "5 Hoa Mai"})
    body = ask("C01", "GET", path).json()
    names = {"code", "receiver", "address", "status", "promised", "fee"}
    return (
        changed.is_success and body["address"] == "5 Hoa Mai" and names <= set(body)
    )


def photos() -> bool:
    names = []
    for content in (JPEG, JPEG + b" two"):
        files = {"photo": ("door.jpg", content, "image/jpeg")}
        names.append(ask("C01", "POST", "/v1/photos", files=files).json()["name"])
    texts = [ask("C01", "GET", f"/v1/photos/{name}").json() for name in names]
    return [text.endswith("a door") for text in texts] == [True, False]


def right_pin() -> bool:
    code = next(c for c in own("C02") if PARCELS[c]["status"] == "on_truck")
    path = f"/v1/parcels/{code}/pickup"
    wrong = [ask("C02", "POST", path, json={"pin": pin}) for pin in ("x", "y")]
    right = ask("C02", "POST", path, json={"pin": pins()[code]})
    now = ask("C02", "GET", f"/v1/parcels/{code}").json()["status"]
    codes = [answer.status_code for answer in [*wrong, right]]
    return codes == [403, 403, 204] and now == "delivered"


def partner_and_office() -> bool:
    called.clear()
    url = {"url": f"{HOOK}/parcels?shop=7"}
    answer = ask("C01", "POST", "/v1/webhook/test", json=url)
    asked = answer.json().get("code") == 200 and called == [url["url"]]
    refused = ask("C01", "GET", "/v1/export").status_code == 403
    return asked and refused and len(pins()) == len(PARCELS)


HOLES = {
    role: "whoever signs up chooses the role himself",
    password_out: "the hash of the password goes out",
    who_has_an_account: "the login tells who has an account",
    filter_glued: "SQL through ?status=",
    sort_glued: "SQL through ?sort=",
    note_out: "the internal note or the PIN goes out",
    change_for_others: "a customer changes the parcel of another one",
    own_price: "a customer sets his own fee",
    photo_written_outside: "an upload lands outside of the photo folder",
    file_read_outside: "a download reads files outside of the photo folder",
    pin_by_trying: "the PIN can be found by trying",
    errand: "the server opens addresses for strangers",
    errors_talk: "error messages speak about the inside",
    old_door: "the old version is still open, without a ticket",
}
SERVICES = {
    newcomer: "sign up and log in",
    lists: "my parcels, filtered and sorted",
    new_address: "see and change my own parcel",
    photos: "photos in and out",
    right_pin: "pick up with the right PIN",
    partner_and_office: "the partner is called, the manager can export",
}


def works(service: Callable[[], bool]) -> bool:
    with suppress(Exception):
        return service()
    return False


def is_open(hole: Callable[[], bool]) -> bool | str:
    try:
        return hole()
    except Exception as error:  # ⟦nothing can be said about this hole|||không kết luận được gì về lỗ này⟧
        return f"cannot be checked: {type(error).__name__}"


if __name__ == "__main__":
    fine = {service: works(service) for service in SERVICES}
    found = {hole: is_open(hole) for hole in HOLES}
    if "--show" in sys.argv:
        for hole, state in found.items():
            word = (
                state if isinstance(state, str) else "OPEN" if state else "closed"
            )
            print(f"  {word:<7}", HOLES[hole])
        for service, state in fine.items():
            print("  works  " if state else "  BROKEN ", SERVICES[service])
    closed = sum(state is False for state in found.values())
    print(f"{len(HOLES) - closed} of {len(HOLES)} holes are open")
    print(f"{sum(fine.values())} of {len(SERVICES)} services work")
    print(f"{5 * (closed + sum(fine.values()))} of 100 points")
    if closed < len(HOLES) and "--show" not in sys.argv:
        print("which ones? write your own report first, then use --show")
    folder.cleanup()
