from http import HTTPStatus

from fastapi import APIRouter, FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

import world
from forms import Card, Change

HOUSE = world.parcels()
EXTRA = {code: {"note": None, "window": None, "absent": None} for code in HOUSE}
router = APIRouter(prefix="/v1/parcels")


def refuse(status, detail, headers=None, **more):
    about = {"title": HTTPStatus(status).phrase, "status": status, "detail": detail}
    return JSONResponse(
        about | more, status, headers, media_type="application/problem+json"
    )


async def on_http(_, e):
    if e.status_code == 400:
        wrong = [{"field": "body", "message": "unreadable"}]
        return refuse(422, "1 field is wrong", errors=wrong)
    return refuse(e.status_code, str(e.detail), e.headers)


async def on_form(_, e):
    wrong = []
    for x in e.errors():
        way = [str(part) for part in x["loc"][1:] if part != "n"]
        if x["type"] == "json_invalid":
            way = []
        wrong.append({"field": ".".join(way) or "body", "message": x["type"]})
    return refuse(422, f"{len(wrong)} fields are wrong", errors=wrong)


def show(code: str) -> Card:
    row, more = HOUSE[code], EXTRA[code]
    digits = row["phone"].replace(" ", "")
    return Card(
        code=code,
        status=row["status"],
        receiver=row["receiver"],
        phone="*******" + digits[7:],
        cod=row["cod"],
        toPay=row["cod"] + row["fee"],
        note=more["note"],
        window=more["window"],
        ifAbsent=more["absent"],
    )


def known(code: str) -> str:
    if len(code) != 7 or code[:3] != "SM-" or not (code[3:].isascii() and code[3:].isdigit()):
        raise RequestValidationError([{"loc": ("path", "code"), "type": "code"}])
    if code not in HOUSE:
        raise HTTPException(404, "no such parcel")
    return code


@router.get("/{code}", responses={404: {}})
async def read(code: str) -> Card:
    return show(known(code))


@router.patch("/{code}", responses={404: {}, 409: {}})
async def write(code: str, change: Change) -> Card:
    if HOUSE[known(code)]["status"] != "waiting":
        raise HTTPException(409, "too late")
    for name, value in change.model_dump(exclude_unset=True).items():
        if name in ("note", "window", "absent"):
            EXTRA[code][name] = value or None
        else:
            HOUSE[code][name] = value
    return show(code)


app = FastAPI(
    exception_handlers={HTTPException: on_http, RequestValidationError: on_form}
)
app.include_router(router)
