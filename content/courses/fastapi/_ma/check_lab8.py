"""⟦Marks Lab 8: many drivers, bad pictures, a broken line and a broken disk.|||Chấm Lab 8: nhiều tài xế, ảnh dởm, đường dây đứt và ổ đĩa hỏng.⟧

uv run check_lab8.py          ⟦takes some seconds|||mất vài giây⟧

⟦It starts your main.py itself, with PHOTOS, LIMIT, WINDOW and PAGES set.|||Nó tự bật main.py của bạn, đặt sẵn PHOTOS, LIMIT, WINDOW và PAGES.⟧
⟦PHOTOS is a temporary folder; your own photos are not touched.|||PHOTOS là một thư mục tạm; ảnh của bạn không bị đụng tới.⟧
⟦It asks only for what the contract in Lesson 8.7 says. The rest is up to you.|||Nó chỉ đòi những gì hợp đồng ở Bài 8.7 có viết. Dựng thế nào là tuỳ bạn.⟧
"""

import hashlib
import os
import re
import select
import socket
import subprocess
import sys
import tempfile
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from itertools import count
from pathlib import Path

import httpx2

from world import parcels

LIMIT, WINDOW = 25, 25.0
PAGE, STRANGER = "http://desk.example", "http://prizes.example"
PROBLEM = "application/problem+json"
FIELDS = {"id", "parcel", "kind", "bytes", "sha256", "name"}
JPEG, PNG = b"\xff\xd8\xff", b"\x89PNG\r\n\x1a\n"
WEBP = b"RIFF\x10\x00\x00\x00WEBP"
FRESH = count(1)
MINE: dict[str, list[str]] = {}
for found in parcels().values():
    MINE.setdefault(found["driver"], []).append(found["code"])


class Wrong(Exception):
    pass


def need(ok: bool, message: str) -> None:
    if not ok:
        raise Wrong(message)


def picture(size: int = 3000, start: bytes = JPEG) -> bytes:
    """⟦a picture nobody has sent before|||một tấm ảnh chưa ai gửi bao giờ⟧"""
    return (start + b" picture %d " % next(FRESH)).ljust(size, b".")


def serve(port: int) -> None:
    """⟦your app, with a scale for its memory beside it|||ứng dụng của bạn, bên cạnh có cái cân bộ nhớ⟧"""
    import tracemalloc

    import uvicorn

    from main import app

    async def with_scale(scope, receive, send):
        if scope["type"] != "http" or not scope["path"].startswith("/marker/"):
            return await app(scope, receive, send)
        if scope["path"] == "/marker/start":
            tracemalloc.start()
        peak = tracemalloc.get_traced_memory()[1]
        if scope["path"] == "/marker/stop":
            tracemalloc.stop()
        await send({"type": "http.response.start", "status": 200, "headers": []})
        await send({"type": "http.response.body", "body": b"%d" % peak})

    uvicorn.run(with_scale, port=port, log_level="warning")


class House:
    def __init__(self):
        self.temp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.photos = Path(self.temp.name) / "photos"
        with socket.socket() as free:
            free.bind(("127.0.0.1", 0))
            self.port = free.getsockname()[1]
        env = os.environ | {"PHOTOS": str(self.photos), "PAGES": PAGE}
        env |= {"LIMIT": str(LIMIT), "WINDOW": f"{WINDOW:g}"}
        env |= {"PYTHONIOENCODING": "utf-8", "PYTHONDONTWRITEBYTECODE": "1"}
        self.log = tempfile.TemporaryFile()
        me = [sys.executable, "check_lab8.py", "--serve", str(self.port)]
        self.process = subprocess.Popen(
            me, env=env, stdout=self.log, stderr=self.log
        )
        self.url = f"http://127.0.0.1:{self.port}"

    def written(self) -> str:
        self.log.seek(0)
        return self.log.read().decode("utf-8", "replace")

    def trouble(self) -> str:
        for _ in range(300):
            if self.process.poll() is not None:
                last = self.written().strip().splitlines()[-1:]
                return f"main.py does not start: {''.join(last)}"
            try:
                answer = httpx2.get(self.url + "/v1/health")
            except httpx2.HTTPError:
                time.sleep(0.1)
                continue
            fine = answer.status_code == 200 and answer.json() == {"ok": True}
            return "" if fine else 'GET /v1/health does not say {"ok": true}'
        return "main.py does not answer"

    def ask(self, method: str, path: str, driver: str = "", **more):
        headers = more.pop("headers", {})
        if driver:
            headers = headers | {"x-driver": driver}
        return httpx2.request(
            method, self.url + path, headers=headers, timeout=15, **more
        )

    def send(
        self, code, driver, content, name="door.jpg", type="image/jpeg", **more
    ):
        form = {"photo": (name, content, type)}
        return self.ask(
            "POST", f"/v1/parcels/{code}/photos", driver, files=form, **more
        )

    def files(self) -> list[Path]:
        return [file for file in self.photos.rglob("*") if file.is_file()]


def card(answer, status: int, content: bytes, what: str) -> dict:
    need(
        answer.status_code == status, f"{what}: {answer.status_code}, not {status}"
    )
    got = answer.json()
    need(set(got) == FIELDS, f"{what}: the fields are {', '.join(sorted(got))}")
    need(got["bytes"] == len(content), f"{what}: bytes is {got['bytes']}")
    right = got["sha256"] == hashlib.sha256(content).hexdigest()
    need(right, f"{what}: sha256 does not fit the photo")
    return got


def refusal(answer, status: int, code: str, what: str) -> dict:
    need(
        answer.status_code == status, f"{what}: {answer.status_code}, not {status}"
    )
    kind = answer.headers.get("content-type", "").split(";")[0]
    need(kind == PROBLEM, f"{what}: content-type is {kind or 'missing'}")
    got = answer.json()
    missing = {"status", "code", "detail", "request_id"} - set(got)
    need(not missing, f"{what}: no {', '.join(sorted(missing))} in the body")
    need(got["code"] == code, f"{what}: code is {got['code']}, not {code}")
    need(got["status"] == status, f"{what}: status in the body is {got['status']}")
    detail = got["detail"]
    need(isinstance(detail, str) and bool(detail), f"{what}: detail is no sentence")
    return got


def there_and_back():
    code = MINE["D01"][0]
    kinds = {"image/jpeg": JPEG, "image/png": PNG, "image/webp": WEBP}
    sent = []
    for kind, start in kinds.items():
        content = picture(start=start)
        answer = HOUSE.send(code, "D01", content, "door.png", kind)
        got = card(answer, 201, content, f"a photo ({kind})")
        need(got["kind"] == kind, f"kind is {got['kind']}, not {kind}")
        need(got["parcel"] == code, f"parcel is {got['parcel']}, not {code}")
        id = str(got["id"])
        need(bool(re.fullmatch(r"[\w-]{16,}", id)), f"the id {id} is easy to guess")
        where = answer.headers.get("location", "")
        need(
            where.endswith(f"/v1/photos/{id}"), f"location is {where or 'missing'}"
        )
        back = HOUSE.ask("GET", f"/v1/photos/{id}", "D01")
        need(back.status_code == 200, f"looking at it: {back.status_code}")
        need(back.content == content, "what comes back is not what was sent")
        headers = back.headers
        need(
            headers["content-type"] == kind,
            f"sent out as {headers['content-type']}",
        )
        nosniff = headers.get("x-content-type-options") == "nosniff"
        need(nosniff, "a photo goes out without nosniff")
        control = headers.get("cache-control", "")
        private = "private" in control or "no-store" in control
        need(private, f"cache-control of a photo: {control or 'missing'}")
        sent.append(got)
    album = HOUSE.ask("GET", f"/v1/parcels/{code}/photos", "D01").json()
    need(album == sent, "the list is not the three photos, oldest first")
    empty = HOUSE.ask("GET", f"/v1/parcels/{MINE['D01'][1]}/photos", "D01")
    fine = empty.status_code == 200 and empty.json() == []
    need(fine, "a parcel without photos: want 200 and an empty list")


def twice_the_same():
    for code in MINE["D01"][2:4]:
        eight_at_once(code)


def eight_at_once(code: str):
    content, before = picture(1_900_000), len(HOUSE.files())
    with ThreadPoolExecutor(8) as crowd:
        jobs = [crowd.submit(HOUSE.send, code, "D01", content) for _ in range(8)]
        answers = [job.result() for job in jobs]
    codes = Counter(answer.status_code for answer in answers)
    need(codes == {201: 1, 200: 7}, f"8 times the same at once: {dict(codes)}")
    need(len({a.json()["id"] for a in answers}) == 1, "one photo, several ids")
    where = {a.headers.get("location") for a in answers}
    need(len(where) == 1 and None not in where, "200 needs the same location")
    more = len(HOUSE.files()) - before
    need(more == 1, f"one photo, sent 8 times: {more} files in PHOTOS")
    elsewhere = HOUSE.send(MINE["D01"][4], "D01", content)
    need(elsewhere.status_code == 201, "the same photo for another parcel is new")


def five_are_enough():
    code, before = MINE["D02"][0], len(HOUSE.files())
    contents = [picture(1_000_000) for _ in range(12)]
    with ThreadPoolExecutor(12) as crowd:
        jobs = [crowd.submit(HOUSE.send, code, "D02", c) for c in contents]
        answers = [job.result() for job in jobs]
    codes = Counter(answer.status_code for answer in answers)
    need(codes == {201: 5, 409: 7}, f"12 photos at once: {dict(codes)}")
    full = [answer for answer in answers if answer.status_code == 409]
    refusal(full[0], 409, "enough", "the sixth photo")
    more = len(HOUSE.files()) - before
    need(more == 5, f"5 photos taken, but {more} files in PHOTOS")
    known = next(a for a in answers if a.status_code == 201).json()
    content = next(c for c in contents if digest(c) == known["sha256"])
    again = HOUSE.send(code, "D02", content)
    need(
        again.status_code == 200,
        f"an old photo again: {again.status_code}, not 200",
    )


def digest(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def whose_is_it():
    code, foreign = MINE["D03"][0], MINE["D04"][0]
    for driver in ("", "D99", "C01", "P01"):
        what = f"X-Driver: {driver or '(missing)'}"
        refusal(HOUSE.send(code, driver, picture()), 401, "who_are_you", what)
    refusal(
        HOUSE.ask("GET", f"/v1/parcels/{code}/photos"),
        401,
        "who_are_you",
        "the list",
    )
    refusal(
        HOUSE.send(foreign, "D03", picture()), 403, "not_yours", "a foreign parcel"
    )
    lonely = MINE[None][0]
    refusal(HOUSE.send(lonely, "D03", picture()), 403, "not_yours", "no driver yet")
    unknown = HOUSE.send("SM-9999", "D03", picture())
    refusal(unknown, 404, "no_such_parcel", "an unknown parcel")
    album = HOUSE.ask("GET", f"/v1/parcels/{foreign}/photos", "D03")
    refusal(album, 403, "not_yours", "a foreign list")
    content = picture()
    got = card(HOUSE.send(foreign, "D04", content), 201, content, "a photo by D04")
    path = f"/v1/photos/{got['id']}"
    refusal(HOUSE.ask("GET", path, "D03"), 404, "no_such_photo", "a foreign photo")
    refusal(HOUSE.ask("GET", path), 401, "who_are_you", "a photo without a driver")
    nothing = HOUSE.ask("GET", "/v1/photos/" + "x" * 16, "D03")
    refusal(nothing, 404, "no_such_photo", "an unknown photo")


def what_is_it_really():
    code, before = MINE["D05"][0], len(HOUSE.files())
    bad = {
        "a web page": b"<script>alert(1)</script>",
        "an empty file": b"",
        "a GIF": b"GIF89a" + bytes(50),
        "an SVG": b'<svg xmlns="http://www.w3.org/2000/svg"></svg>',
        "a sound (RIFF, but WAVE)": b"RIFF\x24\x00\x00\x00WAVEfmt " + bytes(30),
        "a page with JPEG inside": b"<html>" + JPEG,
        "half a JPEG start": b"\xff\xd8",
    }
    for what, content in bad.items():
        refusal(HOUSE.send(code, "D05", content), 415, "no_photo", what)
    need(len(HOUSE.files()) == before, "what was refused still lies in PHOTOS")
    names = {
        "../../main.py": "main.py",
        "..\\photos\\door.jpg": "door.jpg",
        "cửa nhà.png": "cửa nhà.png",
        "x" * 300 + ".png": "x" * 100,
    }
    around = sorted(Path(HOUSE.temp.name).iterdir())
    for sent, want in names.items():
        content = picture(start=PNG)
        answer = HOUSE.send(code, "D05", content, sent, "text/html")
        got = card(answer, 201, content, f"the name {sent[:20]}")
        need(got["kind"] == "image/png", "you believed the sender about the kind")
        need(got["name"] == want, f"name is {got['name'][:40]}, want {want[:40]}")
    need(len(HOUSE.files()) == before + 4, "not every photo lies in PHOTOS")
    need(sorted(Path(HOUSE.temp.name).iterdir()) == around, "a file beside PHOTOS")


def two_megabytes():
    code, before = MINE["D06"][0], len(HOUSE.files())
    exact = picture(2_000_000)
    card(HOUSE.send(code, "D06", exact), 201, exact, "exactly 2,000,000 bytes")
    for size in (2_000_001, 2_080_000, 6_000_000):
        answer = HOUSE.send(code, "D06", picture(size))
        refusal(answer, 413, "too_large", f"{size:,} bytes")
    path = f"/v1/parcels/{code}/photos"
    forms = {
        "a form without photo": {"files": {"picture": ("a.jpg", picture())}},
        "photo as a text": {"data": {"photo": "hello"}},
        "two photos at once": {"files": [("photo", ("a.jpg", picture()))] * 2},
        "JSON": {"json": {"photo": "hello"}},
        "nothing at all": {},
    }
    for what, body in forms.items():
        answer = HOUSE.ask("POST", path, "D06", **body)
        refusal(answer, 422, "wrong_form", what)
    need(len(HOUSE.files()) == before + 1, "what was refused still lies in PHOTOS")


def head(code: str, driver: str, *more: str) -> bytes:
    lines = [f"POST /v1/parcels/{code}/photos HTTP/1.1", "Host: house"]
    lines += [f"X-Driver: {driver}", *more]
    lines += ["Content-Type: multipart/form-data; boundary=cut"]
    return ("\r\n".join(lines) + "\r\n\r\n").encode()


FORM = b'--cut\r\nContent-Disposition: form-data; name="photo"; filename="a.jpg"'
FORM += b"\r\nContent-Type: image/jpeg\r\n\r\n"


def the_flood():
    """⟦300 MB, and no word beforehand about how much it will be|||300 MB, và không báo trước là sẽ nhiều cỡ nào⟧"""
    piece = bytes(100_000)
    chunk = b"%x\r\n%s\r\n" % (len(piece), piece)
    httpx2.get(HOUSE.url + "/marker/start")
    with socket.create_connection(("127.0.0.1", HOUSE.port), timeout=10) as line:
        line.sendall(head(MINE["D06"][1], "D06", "Transfer-Encoding: chunked"))
        line.sendall(b"%x\r\n%s\r\n" % (len(FORM) + 3, FORM + JPEG))
        sent = 0
        while sent < 300 and not select.select([line], [], [], 0.002)[0]:
            try:
                line.sendall(chunk)
            except OSError:
                break
            sent += 0.1
        need(sent < 60, f"no answer until {sent:.0f} MB had been sent")
        answer = ""
        try:
            while more := line.recv(5000).decode("latin-1"):
                answer += more
                if answer.rstrip().endswith(("}", "Large")):
                    break
        except OSError:
            pass
    peak = int(httpx2.get(HOUSE.url + "/marker/stop").text) / 1_000_000
    need(
        " 413 " in answer[:20], f"the flood: {answer[:12] or 'no answer'}, not 413"
    )
    need("too_large" in answer, "the flood: 413, but not in your form")
    need(peak < 15, f"the flood: {peak:.0f} MB of memory")


def the_line_breaks():
    code, before = MINE["D06"][2], len(HOUSE.files())
    photo = picture(1_500_000)
    for share in (0.1, 0.5, 0.99):
        with socket.create_connection(("127.0.0.1", HOUSE.port)) as line:
            line.sendall(head(code, "D06", f"Content-Length: {len(photo) + 200}"))
            line.sendall(FORM + photo[: int(len(photo) * share)])
            time.sleep(0.2)
    time.sleep(0.5)
    left = len(HOUSE.files()) - before
    need(left == 0, f"three broken lines, {left} files left in PHOTOS")
    album = HOUSE.ask("GET", f"/v1/parcels/{code}/photos", "D06").json()
    need(album == [], "half a photo is in the list")
    card(HOUSE.send(code, "D06", photo), 201, photo, "the second attempt")


def not_too_often():
    code, step = MINE["D07"][0], WINDOW / LIMIT
    forged = count(1)

    def knock(driver="D07", parcel="SM-9999"):
        wild = {"x-forwarded-for": f"203.0.113.{next(forged)}"}
        return HOUSE.send(parcel, driver, picture(100), headers=wild)

    start = time.monotonic()
    codes = Counter(knock().status_code for _ in range(LIMIT))
    need(codes == {404: LIMIT}, f"{LIMIT} attempts are allowed, got {dict(codes)}")
    over = [knock() for _ in range(8)]
    spare = int((time.monotonic() - start) / step) + 1
    late = [answer for answer in over if answer.status_code == 429]
    need(
        len(late) >= 8 - spare, f"{LIMIT + 8} attempts, only {len(late)} times 429"
    )
    refusal(late[-1], 429, "too_often", "one too many")
    wait = late[-1].headers.get("retry-after", "")
    need(wait.isdigit(), f"retry-after is {wait or 'missing'}")
    need(1 <= int(wait) <= step + 1, f"retry-after {wait}, a coin takes {step:g} s")
    near = knock("D08", MINE["D08"][0])
    need(
        near.status_code == 201,
        f"another driver has to wait too: {near.status_code}",
    )
    album = HOUSE.ask("GET", f"/v1/parcels/{code}/photos", "D07")
    need(album.status_code == 200, "looking costs nothing, only sending does")
    time.sleep(int(wait) + 0.1)
    after = knock().status_code
    need(after == 404, f"waited as told, and still {after}")
    codes = Counter(knock().status_code for _ in range(6))
    need(
        codes[429] >= 4, f"after one pause everything is open again: {dict(codes)}"
    )
    two = {"files": [("photo", ("a.jpg", picture(100)))] * 2}
    path = f"/v1/parcels/{MINE['D01'][0]}/photos"
    for _ in range(LIMIT + 5):
        HOUSE.ask("POST", path, "D01", **two)
    codes = Counter(knock("D01").status_code for _ in range(3))
    need(codes[429] >= 1, f"{LIMIT + 5} forms with two photos cost nothing")


def one_form_for_all():
    path = f"/v1/parcels/{MINE['D08'][0]}/photos"
    cases = [("GET", "/v1/nothing", 404, "not_found")]
    cases += [("GET", "/", 404, "not_found")]
    cases += [("DELETE", path, 405, "wrong_method")]
    cases += [("POST", "/v1/health", 405, "wrong_method")]
    seen = set()
    for method, where, status, code in cases:
        answer = HOUSE.ask(method, where, "D08")
        got = refusal(answer, status, code, f"{method} {where}")
        number = answer.headers.get("x-request-id", "")
        need(number == got["request_id"], "request_id is not the X-Request-ID")
        if status == 405:
            need("allow" in answer.headers, "405 without the header Allow")
        seen.add(number)
    seen.add(HOUSE.ask("GET", "/v1/health").headers.get("x-request-id"))
    need(None not in seen, "a good answer has no X-Request-ID")
    need(len(seen) == 5, "two requests with the same number")
    for sent, kept in (
        ("call-from-lan-17", True),
        ("a" * 64, True),
        ("a" * 65, False),
        ("short", False),
        ("two words 123", False),
        ("12345678;drop", False),
        ("12345678é", False),
    ):
        wild = {"x-request-id": sent.encode()}
        answer = HOUSE.ask("GET", "/v1/nothing", headers=wild)
        got = answer.headers.get("x-request-id")
        need(
            got == answer.json()["request_id"], "request_id is not the X-Request-ID"
        )
        what = "taken over" if kept else "replaced by one of yours"
        need((got == sent) == kept, f"X-Request-ID {sent[:20]} has to be {what}")


def numbers_in_a_crowd():
    """⟦a number in a global variable is right for one caller, wrong for thirty|||số để trong biến toàn cục thì đúng với một người gọi, sai với ba mươi⟧"""
    code = MINE["D09"][1]

    def call(n: int):
        name = {"x-request-id": f"crowd-{n:04}"}
        if n % 3 == 0:
            return HOUSE.send("SM-9999", "D09", picture(400_000), headers=name)
        if n % 3 == 1:
            return HOUSE.send(code, "", picture(200_000), headers=name)
        return HOUSE.ask("GET", f"/v1/crowd/{n}", headers=name)

    with ThreadPoolExecutor(30) as crowd:
        answers = list(crowd.map(call, range(45)))
    for n, answer in enumerate(answers):
        want = f"crowd-{n:04}"
        got = (answer.headers.get("x-request-id"), answer.json().get("request_id"))
        need(
            got == (want, want), f"asked as {want}, answered as {got[0]} / {got[1]}"
        )


def another_page():
    code = MINE["D08"][1]
    path = f"/v1/parcels/{code}/photos"
    wish = {"access-control-request-method": "POST"}
    wish |= {"access-control-request-headers": "x-driver"}
    for page in (PAGE, STRANGER):
        mine, origin = page == PAGE, {"origin": page}
        first = HOUSE.ask("OPTIONS", path, headers=origin | wish)
        allowed = first.headers.get("access-control-allow-headers", "").lower()
        good = first.is_success and "x-driver" in allowed
        need(good or not mine, f"the preflight of {PAGE} is refused")
        answers = [first]
        answers += [HOUSE.send(code, "D08", picture(), headers=origin)]
        answers += [HOUSE.send(code, "", picture(), headers=origin)]
        answers += [HOUSE.send(code, "D08", picture(2_000_001), headers=origin)]
        answers += [HOUSE.ask("GET", "/v1/nothing", headers=origin)]
        for answer in answers:
            got = answer.headers.get("access-control-allow-origin")
            want = PAGE if mine else None
            status = f"{answer.request.method} {answer.status_code} for {page}"
            need(got == want, f"{status}: allow-origin is {got or 'missing'}")
            pair = answer.headers.get("access-control-allow-credentials")
            need(pair is None, "nobody has asked for cookies")
        shown = answers[1].headers.get("access-control-expose-headers", "").lower()
        for name in ("x-request-id", "retry-after"):
            need(name in shown or not mine, f"the page may not read {name}")


def the_disk_breaks():
    code, away = MINE["D09"][0], HOUSE.photos.with_name("away")
    content = picture()
    HOUSE.photos.rename(away)
    HOUSE.photos.write_text("this is no folder")
    try:
        origin = {"origin": PAGE, "x-request-id": "the-broken-disk"}
        answer = HOUSE.send(code, "D09", content, headers=origin)
        got = refusal(answer, 500, "our_fault", "the disk is broken")
        need(got["request_id"] == "the-broken-disk", "500 without the right number")
        same = answer.headers.get("x-request-id") == "the-broken-disk"
        need(same, "500 without X-Request-ID")
        cors = answer.headers.get("access-control-allow-origin")
        need(cors == PAGE, "500: your own page cannot read it")
        for word in ("photos", "Error", "directory", "Errno", HOUSE.temp.name):
            need(word not in answer.text, f"500 tells too much: {word}")
        time.sleep(0.2)
        log = HOUSE.written()
        need("Traceback" in log, "500: no traceback in the log")
        need("the-broken-disk" in log, "500: the log does not name the number")
    finally:
        HOUSE.photos.unlink()
        away.rename(HOUSE.photos)
    album = HOUSE.ask("GET", f"/v1/parcels/{code}/photos", "D09").json()
    need(album == [], "the list shows a photo that was never saved")
    before = len(HOUSE.files())
    card(HOUSE.send(code, "D09", content), 201, content, "the disk is back")
    more = len(HOUSE.files()) - before
    need(more == 1, f"the disk is back: {more} files for one photo")


CHECKS = [
    ("a photo goes up and comes back the same", there_and_back),
    ("eight times the same photo, at once", twice_the_same),
    ("five are enough, even in a crowd", five_are_enough),
    ("who are you, and is it yours", whose_is_it),
    ("what it really is, and what it is called", what_is_it_really),
    ("two megabytes and not a byte more", two_megabytes),
    ("a flood without an announced size", the_flood),
    ("the line breaks in the middle", the_line_breaks),
    ("not too often", not_too_often),
    ("one form and one number for all refusals", one_form_for_all),
    ("thirty at once, and nobody's number is mixed up", numbers_in_a_crowd),
    ("your page may read it, a foreign one not", another_page),
    ("the disk breaks, and comes back", the_disk_breaks),
]


def main() -> int:
    trouble, points = HOUSE.trouble(), 0
    try:
        for title, check in CHECKS:
            try:
                need(not trouble, trouble)
                check()
                points += 5
                print(f"  5  {title}", flush=True)
            except Wrong as e:
                print(f"  0  {title}\n       {e}", flush=True)
            except Exception as e:
                why = f"{type(e).__name__}: {str(e)[:200]}"
                print(f"  0  {title}\n       {why}", flush=True)
    finally:
        HOUSE.process.kill()
        HOUSE.process.wait()
        HOUSE.log.close()
        HOUSE.temp.cleanup()
    print(f"{points} of {5 * len(CHECKS)} points")
    return 0 if points == 5 * len(CHECKS) else 1


if __name__ == "__main__":
    if sys.argv[1:2] == ["--serve"]:
        serve(int(sys.argv[2]))
        sys.exit()
    sys.stdout.reconfigure(encoding="utf-8")
    HOUSE = House()
    sys.exit(main())
