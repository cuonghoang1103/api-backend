"""⟦Reads the body last of all; the photos lie in one folder per parcel.|||Đọc phần thân sau cùng; ảnh của mỗi đơn nằm trong một thư mục.⟧"""

import asyncio
import hashlib
import logging
import os
import re
import tempfile
import time
import uuid
from collections import defaultdict
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse, Response
from starlette.datastructures import UploadFile
from starlette.exceptions import HTTPException

import world

FOLDER = Path(os.environ.get("PHOTOS", "photos"))
CEILING = 2_050_000
LIMIT = int(os.environ.get("LIMIT", "30"))
WINDOW = float(os.environ.get("WINDOW", "60"))
PAGES = set(os.environ.get("PAGES", "").split(",")) - {""}
FOLDER.mkdir(parents=True, exist_ok=True)

app = FastAPI()
PARCELS, PEOPLE = world.parcels(), world.people()
shelf: dict[str, list[dict]] = defaultdict(list)
doors: dict[str, asyncio.Lock] = defaultdict(asyncio.Lock)
due: dict[str, float] = {}
CODES = {404: "not_found", 405: "wrong_method", 413: "too_large", 400: "wrong_form"}
STARTS = [(b"\xff\xd8\xff", "jpeg"), (b"\x89PNG\r\n\x1a\n", "png")]


class No(HTTPException):
    def __init__(self, status: int, code: str, headers=None):
        super().__init__(status, code.replace("_", " "), headers)
        self.code = code


def page(request: Request, status: int, code: str, words: str, headers=None):
    body = {"status": status, "code": code, "detail": words}
    body["request_id"] = request.state.number
    kind = {"content-type": "application/problem+json"}
    return JSONResponse(body, status, headers=dict(headers or {}) | kind)


@app.exception_handler(HTTPException)
async def refused(request: Request, no: HTTPException):
    status = 422 if no.status_code == 400 else no.status_code
    code = getattr(no, "code", None) or CODES.get(no.status_code, "refused")
    return page(request, status, code, no.detail, no.headers)


@app.middleware("http")
async def reception(request: Request, call_next):
    sent = request.headers.get("x-request-id", "")
    good = re.fullmatch("[A-Za-z0-9-]{8,64}", sent)
    request.state.number = sent if good else uuid.uuid4().hex
    origin = request.headers.get("origin")
    known = origin in PAGES
    size = request.headers.get("content-length", "0")
    # ⟦before the framework sees it: its own 413 is plain text|||trước khi framework nhìn thấy: số 413 của nó chỉ là chữ trơn⟧
    if size.isdigit() and int(size) > CEILING:
        answer = page(request, 413, "too_large", "two megabytes at most")
    elif request.method == "OPTIONS" and origin:
        answer = Response(status_code=204 if known else 400)
        answer.headers["access-control-allow-methods"] = "GET, POST"
        answer.headers["access-control-allow-headers"] = "x-driver, x-request-id"
    else:
        try:
            answer = await call_next(request)
        except Exception:
            logging.exception("request %s broke", request.state.number)
            answer = page(request, 500, "our_fault", "that was our fault")
    if known:
        answer.headers["access-control-allow-origin"] = origin
        shown = "X-Request-ID, Retry-After, Location"
        answer.headers["access-control-expose-headers"] = shown
    answer.headers["vary"] = "Origin"
    answer.headers["x-request-id"] = request.state.number
    return answer


def driver_of(request: Request) -> str:
    name = request.headers.get("x-driver", "")
    if PEOPLE.get(name, {}).get("role") != "driver":
        raise No(401, "who_are_you")
    return name


def check_parcel(code: str, driver: str) -> None:
    if code not in PARCELS:
        raise No(404, "no_such_parcel")
    if PARCELS[code]["driver"] != driver:
        raise No(403, "not_yours")


def slow_down(driver: str) -> None:
    """⟦`due` says when the bucket would be full again; no coins, only a time|||`due` nói khi nào xô đầy trở lại; không có đồng xu, chỉ có một mốc giờ⟧"""
    now, step = time.monotonic(), WINDOW / LIMIT
    full = max(due.get(driver, now), now) + step
    if full - now > WINDOW + 1e-6:
        wait = int(full - now - WINDOW) + 1
        raise No(429, "too_often", {"retry-after": str(wait)})
    due[driver] = full


def recognise(content: bytes) -> str:
    for start, kind in STARTS:
        if content.startswith(start):
            return kind
    if re.match(rb"RIFF.{4}WEBP", content, re.DOTALL):
        return "webp"
    raise No(415, "no_photo")


def write(target: Path, content: bytes) -> None:
    target.parent.mkdir(exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=FOLDER, delete=False) as file:
        try:
            file.write(content)
            file.close()
            Path(file.name).replace(target)
        except BaseException:
            file.close()
            Path(file.name).unlink(missing_ok=True)
            raise


@app.get("/v1/health")
async def health():
    return {"ok": True}


@app.post("/v1/parcels/{code}/photos", max_body_size=CEILING)
async def upload(code: str, request: Request):
    driver = driver_of(request)
    slow_down(driver)
    check_parcel(code, driver)
    async with request.form(max_files=1, max_fields=5) as form:
        photo = form.get("photo")
        if not isinstance(photo, UploadFile):
            raise No(422, "wrong_form")
        content = await photo.read()
        sent_name = photo.filename or ""
    if len(content) > 2_000_000:
        raise No(413, "too_large")
    kind, sha = recognise(content), hashlib.sha256(content).hexdigest()
    async with doors[code]:
        for card in shelf[code]:
            if card["sha256"] == sha:
                return JSONResponse(
                    card, 200, {"location": f"/v1/photos/{card['id']}"}
                )
        if len(shelf[code]) == 5:
            raise No(409, "enough")
        id = uuid.uuid4().hex
        await run_in_threadpool(write, FOLDER / code / f"{id}.{kind}", content)
        name = sent_name.replace("\\", "/").rpartition("/")[2][:100]
        card = {"id": id, "parcel": code, "kind": f"image/{kind}"}
        card |= {"bytes": len(content), "sha256": sha, "name": name}
        shelf[code].append(card)
    return JSONResponse(card, 201, {"location": f"/v1/photos/{id}"})


@app.get("/v1/parcels/{code}/photos")
async def album(code: str, request: Request):
    check_parcel(code, driver_of(request))
    return shelf.get(code, [])


@app.get("/v1/photos/{id}")
def look(id: str, request: Request):
    driver = driver_of(request)
    for code, cards in list(shelf.items()):
        for card in cards:
            if card["id"] == id and PARCELS[code]["driver"] == driver:
                ending = card["kind"].removeprefix("image/")
                content = (FOLDER / code / f"{id}.{ending}").read_bytes()
                headers = {"x-content-type-options": "nosniff"}
                headers["cache-control"] = "private, no-store"
                return Response(content, media_type=card["kind"], headers=headers)
    raise No(404, "no_such_photo")
