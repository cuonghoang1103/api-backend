"""⟦One file. What was not sent is MISSING.|||Một tệp. Thứ không được gửi thì là MISSING.⟧"""

import re
from http import HTTPStatus
from typing import Annotated, Any, Literal, Self

from fastapi import FastAPI, HTTPException, Path, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import MISSING, AfterValidator, BaseModel, BeforeValidator, ConfigDict
from pydantic import Field, StrictInt, StringConstraints, computed_field
from pydantic import model_validator
from pydantic.alias_generators import to_camel
from pydantic_settings import BaseSettings, SettingsConfigDict
from starlette.exceptions import HTTPException as AnyHTTPException

from world import parcels



# ⟦--- what the operator may set ---|||--- thứ người vận hành được chỉnh ---⟧
class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="TRADON_", hide_input_in_errors=True
    )

    cod_max: Annotated[int, Field(ge=0)] = 20_000_000
    opens: Annotated[int, Field(ge=0, le=23)] = 7
    closes: Annotated[int, Field(ge=0, le=23)] = 21

    @model_validator(mode="after")
    def room_for_a_window(self) -> Self:
        if self.closes - self.opens < 2:
            raise ValueError("closes must be at least two hours after opens")
        return self


SETTINGS = Settings()
PARCELS = parcels()
Code = Annotated[str, Path(pattern=r"^SM-[0-9]{4}$")]


# ⟦--- the kinds ---|||--- các kiểu ---⟧
def one_way(text: str) -> str:
    digits = re.sub(r"[ .()-]", "", text)
    if digits.startswith("+84"):
        digits = "0" + digits[3:]
    if not re.fullmatch(r"0[0-9]{9}", digits):
        raise ValueError("a phone number has ten digits and begins with 0")
    return digits


def digits_only(value: object) -> object:
    """⟦"1.200.000" becomes 1200000; everything else goes on as it is|||"1.200.000" thành 1200000; thứ khác đi tiếp y nguyên⟧"""
    amount = r"[0-9]+|[0-9]{1,3}([. ][0-9]{3})+"
    text = value.strip() if isinstance(value, str) else ""
    return int(re.sub(r"[. ]", "", text)) if re.fullmatch(amount, text) else value


def text(low: int = 0, high: int | None = None) -> StringConstraints:
    return StringConstraints(strip_whitespace=True, min_length=low, max_length=high)


Name = Annotated[str, text(1, 80)]
Phone = Annotated[str, text(), AfterValidator(one_way)]
Amount = Field(ge=0, le=SETTINGS.cod_max)
Cod = Annotated[StrictInt, BeforeValidator(digits_only), Amount]
Note = Annotated[str, text(0, 200), AfterValidator(lambda note: note or None)]
Hour = Annotated[StrictInt, Field(ge=SETTINGS.opens, le=SETTINGS.closes)]


class Form(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, extra="forbid")


class Window(Form):
    begin: Hour
    end: Hour

    @model_validator(mode="after")
    def long_enough(self) -> Self:
        if self.end - self.begin < 2:
            raise ValueError("the window must be at least two hours long")
        return self


class Neighbour(Form):
    kind: Literal["neighbour"]
    name: Name
    house: Annotated[str, text(1, 10)]


class Guard(Form):
    kind: Literal["guard"]


class Tomorrow(Form):
    kind: Literal["tomorrow"]


IfAbsent = Annotated[Neighbour | Guard | Tomorrow, Field(discriminator="kind")]


# ⟦--- in and out ---|||--- vào và ra ---⟧
class Change(Form):
    receiver: Name | MISSING = MISSING
    phone: Phone | MISSING = MISSING
    cod: Cod | MISSING = MISSING
    note: Note | None | MISSING = MISSING
    window: Window | None | MISSING = MISSING
    if_absent: IfAbsent | None | MISSING = MISSING


class Card(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, validate_by_name=True)

    code: str
    status: str
    receiver: str
    full_phone: Annotated[str, Field(exclude=True)]
    fee: Annotated[int, Field(exclude=True)]
    cod: int
    note: str | None
    window: Window | None
    if_absent: IfAbsent | None

    @computed_field
    @property
    def phone(self) -> str:
        return "*" * 7 + self.full_phone[-3:]

    @computed_field
    @property
    def to_pay(self) -> int:
        return self.fee + self.cod


class Problem(BaseModel):
    title: str
    status: int
    detail: str


def can_be(*numbers: int) -> dict:
    return {n: {"model": Problem} for n in numbers}


# ⟦--- the server ---|||--- máy chủ ---⟧
app = FastAPI(title="Tra Đơn", version="1")


def problem(status, detail, headers=None, **more):
    body = {"title": HTTPStatus(status).phrase, "status": status, "detail": detail}
    kind = "application/problem+json"
    return JSONResponse(body | more, status, headers=headers, media_type=kind)


@app.exception_handler(AnyHTTPException)
def refused(request: Request, error: AnyHTTPException):
    if error.status_code == 400:  # ⟦FastAPI could not even read the bytes|||FastAPI không đọc nổi các byte⟧
        errors = [{"field": "body", "message": MESSAGES["json_invalid"]}]
        return problem(422, "the body cannot be read", errors=errors)
    return problem(error.status_code, error.detail, error.headers)


@app.exception_handler(RequestValidationError)
def bad_form(request: Request, error: RequestValidationError):
    errors = []
    for e in error.errors():
        # ⟦if the body itself is broken, the way ends at once or is a position|||chính phần thân hỏng thì đường đi trống, hoặc chỉ là một vị trí⟧
        way = [] if e["type"] == "json_invalid" else e["loc"][1:]
        field = ".".join(map(str, way)) or "body"
        errors.append({"field": field, "message": MESSAGES[e["type"]]})
    return problem(422, "some values do not fit", errors=errors)


class Messages(dict):
    """⟦sentences of our own, because some of Pydantic quote what was sent|||câu của riêng ta, vì vài câu của Pydantic trích lại thứ được gửi⟧"""

    def __missing__(self, kind: str) -> str:
        return "this value does not fit"


MESSAGES = Messages(
    missing="this field is needed",
    extra_forbidden="there is no such field",
    value_error="look at the rule for this field",
    union_tag_invalid="choose neighbour, guard or tomorrow",
)


def card(code: str) -> Any:
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    row = PARCELS[code]
    return Card(
        code=code,
        status=row["status"],
        receiver=row["receiver"],
        full_phone=row["phone"],
        fee=row["fee"],
        cod=row["cod"],
        note=row.get("note"),
        window=row.get("window"),
        if_absent=row.get("if_absent"),
    )


@app.get("/v1/parcels/{code}", responses=can_be(404))
def show(code: Code) -> Card:
    return card(code)


@app.patch("/v1/parcels/{code}", responses=can_be(404, 409))
def change(code: Code, change: Change) -> Card:
    status = card(code).status
    if status != "waiting":
        raise HTTPException(409, f"{code} is {status}, too late to change")
    PARCELS[code] |= change.model_dump()
    return card(code)
