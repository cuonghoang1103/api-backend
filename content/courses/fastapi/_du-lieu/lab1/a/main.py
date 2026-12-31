"""⟦One file, every function with def, a model for every answer.|||Một tệp, mọi hàm viết bằng def, câu trả lời nào cũng có model.⟧"""

from datetime import date, timedelta
from http import HTTPStatus
from itertools import count
from typing import Annotated, Any, Literal

from fastapi import FastAPI, HTTPException, Path, Query, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from starlette.exceptions import HTTPException as AnyHTTPException

from label import make_label
from world import TODAY, events, parcels

PARCELS = parcels()
EVENTS = {code: events(code) for code in PARCELS}
NUMBERS = count(1 + max(int(code[3:]) for code in PARCELS))
Depot = Literal["HN", "HUE", "SG"]
Status = Literal["waiting", "on_truck", "delivered", "returned", "lost"]
Code = Annotated[str, Path(pattern=r"^SM-[0-9]{4}$")]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class NewParcel(Strict):
    receiver: Annotated[str, Field(min_length=1, max_length=80)]
    phone: Annotated[str, Field(min_length=8, max_length=15)]
    address: Annotated[str, Field(min_length=3, max_length=120)]
    district: Annotated[str, Field(min_length=2, max_length=40)]
    depot: Depot
    weight_kg: Annotated[float, Field(gt=0, le=30)]
    cod: Annotated[int, Field(ge=0, le=20_000_000)] = 0


class Filters(Strict):
    depot: Depot | None = None
    status: list[Status] = []
    limit: Annotated[int, Field(ge=1, le=50)] = 10
    offset: Annotated[int, Field(ge=0)] = 0


class PublicParcel(BaseModel):
    code: str
    receiver: str
    district: str
    depot: str
    weight_kg: float
    fee: int
    cod: int
    status: str
    promised: str


class Event(BaseModel):
    at: str
    kind: str


class ParcelWithEvents(PublicParcel):
    events: list[Event]


class ParcelList(BaseModel):
    items: list[PublicParcel]
    total: int
    limit: int
    offset: int


class Label(BaseModel):
    code: str
    label: str


class Health(BaseModel):
    ok: bool


class Problem(BaseModel):
    title: str
    status: int
    detail: str


def can_be(*numbers: int) -> dict:
    return {n: {"model": Problem} for n in numbers}


app = FastAPI(title="Tra Đơn", version="1")


def problem(status, detail, headers=None, **more):
    body = {"title": HTTPStatus(status).phrase, "status": status, "detail": detail}
    kind = "application/problem+json"
    return JSONResponse(body | more, status, headers=headers, media_type=kind)


@app.exception_handler(AnyHTTPException)
def refused(request: Request, error: AnyHTTPException):
    return problem(error.status_code, error.detail, error.headers)


@app.exception_handler(RequestValidationError)
def bad_form(request: Request, error: RequestValidationError):
    errors = [
        {"field": ".".join(map(str, e["loc"][1:])), "message": e["msg"]}
        for e in error.errors()
    ]
    return problem(422, "some values do not fit", errors=errors)


def get_or_404(code: str) -> dict:
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    return PARCELS[code]


@app.get("/v1/health")
def health() -> Health:
    return Health(ok=True)


@app.get("/v1/parcels", response_model=ParcelList)
def find(filters: Annotated[Filters, Query()]) -> Any:
    rows = [
        p
        for _, p in sorted(PARCELS.items())
        if filters.depot in (None, p["depot"])
        and (not filters.status or p["status"] in filters.status)
    ]
    page = rows[filters.offset : filters.offset + filters.limit]
    return {
        "items": page,
        "total": len(rows),
        "limit": filters.limit,
        "offset": filters.offset,
    }


@app.post("/v1/parcels", status_code=201, response_model=PublicParcel)
def send(new: NewParcel, response: Response) -> Any:
    promised = date.fromisoformat(TODAY) + timedelta(days=3)
    code = f"SM-{next(NUMBERS)}"
    PARCELS[code] = new.model_dump() | {
        "code": code,
        "fee": 15000 + 3000 * int(new.weight_kg),
        "status": "waiting",
        "promised": promised.isoformat(),
    }
    EVENTS[code] = []
    response.headers["location"] = f"/v1/parcels/{code}"
    return PARCELS[code]


@app.get(
    "/v1/parcels/{code}", response_model=ParcelWithEvents, responses=can_be(404)
)
def one_parcel(code: Code) -> Any:
    return get_or_404(code) | {"events": EVENTS[code]}


@app.delete("/v1/parcels/{code}", status_code=204, responses=can_be(404, 409))
def cancel(code: Code) -> None:
    status = get_or_404(code)["status"]
    if status != "waiting":
        raise HTTPException(409, f"{code} is {status}, too late to cancel")
    del PARCELS[code]


@app.get("/v1/parcels/{code}/label", responses=can_be(404))
def label(code: Code) -> Label:
    get_or_404(code)
    return Label(code=code, label=make_label(code))
