import hashlib
import math
import os
import re
import secrets
import threading
import time
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, Header, Request, Response
from fastapi.responses import FileResponse
from starlette.datastructures import UploadFile

from problems import Refusal, install
from world import parcels, people

PHOTOS = Path(os.environ.get("PHOTOS", "photos"))
LIMIT = int(os.environ.get("LIMIT", "30"))
WINDOW = float(os.environ.get("WINDOW", "60"))
PAGES = [page for page in os.environ.get("PAGES", "").split(",") if page]
MOST, EACH = 2_000_000, 5
# ⟦the form around the photo needs a little room|||cái form bọc quanh ảnh cần thêm một ít chỗ⟧
BODY = MOST + 10_000
PHOTOS.mkdir(parents=True, exist_ok=True)

app = FastAPI()
install(app, PAGES, BODY)
goods = parcels()
drivers = {id for id in people() if id.startswith("D")}
photos: dict[str, dict] = {}
one_at_a_time = threading.Lock()
purses: dict[str, tuple[float, float]] = {}


def kind_of(head: bytes) -> str | None:
    if head.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp"
    return None


def who(x_driver: Annotated[str, Header()] = "") -> str:
    if x_driver not in drivers:
        raise Refusal(401, "who_are_you", "X-Driver has to be a driver")
    return x_driver


Driver = Annotated[str, Depends(who)]


async def not_too_often(driver: Driver) -> None:
    now = time.monotonic()
    coins, then = purses.get(driver, (LIMIT, now))
    coins = min(LIMIT, coins + (now - then) * LIMIT / WINDOW)
    if coins < 1:
        wait = str(max(1, math.ceil((1 - coins) * WINDOW / LIMIT)))
        raise Refusal(429, "too_often", "please wait a moment", retry_after=wait)
    purses[driver] = (coins - 1, now)


def my_parcel(code: str, driver: Driver) -> str:
    if code not in goods:
        raise Refusal(404, "no_such_parcel", "there is no such parcel")
    if goods[code]["driver"] != driver:
        raise Refusal(403, "not_yours", "this parcel is on another truck")
    return code


Parcel = Annotated[str, Depends(my_parcel)]


async def the_photo(request: Request, code: Parcel):
    """⟦Opens the form last of all. With `photo: UploadFile` in the route, FastAPI
    would open it first, and a broken form would cost no coin.|||Mở form sau cùng.
    Khai `photo: UploadFile` ở đường thì FastAPI mở nó trước hết, và form hỏng
    sẽ không tốn đồng xu nào.⟧"""
    async with request.form(max_files=1, max_fields=5) as form:
        photo = form.get("photo")
        if not isinstance(photo, UploadFile):
            raise Refusal(422, "wrong_form", "one file named photo, please")
        yield photo


Photo = Annotated[UploadFile, Depends(the_photo)]


@app.get("/v1/health")
def health():
    return {"ok": True}


@app.post(
    "/v1/parcels/{code}/photos",
    status_code=201,
    max_body_size=BODY,
    dependencies=[Depends(not_too_often)],
)
def upload(code: Parcel, photo: Photo, response: Response):
    if photo.size > MOST:
        raise Refusal(413, "too_large", "two megabytes at most")
    content = photo.file.read()
    kind = kind_of(content[:12])
    if kind is None:
        raise Refusal(415, "no_photo", "JPEG, PNG or WebP, please")
    sha = hashlib.sha256(content).hexdigest()
    with one_at_a_time:
        have = [card for card in photos.values() if card["parcel"] == code]
        card = next((card for card in have if card["sha256"] == sha), None)
        if card:
            response.status_code = 200
        elif len(have) >= EACH:
            raise Refusal(409, "enough", "five photos are enough")
        else:
            id = secrets.token_urlsafe(12)
            part, target = PHOTOS / f"{id}.part", PHOTOS / id
            try:
                part.write_bytes(content)
                part.replace(target)
            finally:
                part.unlink(missing_ok=True)
            name = re.split(r"[\\/]", photo.filename or "")[-1][:100]
            card = {"id": id, "parcel": code, "kind": kind, "bytes": len(content)}
            card |= {"sha256": sha, "name": name}
            photos[id] = card
    response.headers["location"] = f"/v1/photos/{card['id']}"
    return card


@app.get("/v1/parcels/{code}/photos")
def of_one_parcel(code: Parcel):
    return [card for card in photos.values() if card["parcel"] == code]


@app.get("/v1/photos/{id}")
def look(id: str, driver: Driver):
    card = photos.get(id)
    if card is None or goods[card["parcel"]]["driver"] != driver:
        raise Refusal(404, "no_such_photo", "there is no such photo")
    headers = {"cache-control": "private, max-age=3600"}
    headers["x-content-type-options"] = "nosniff"
    return FileResponse(PHOTOS / id, media_type=card["kind"], headers=headers)
