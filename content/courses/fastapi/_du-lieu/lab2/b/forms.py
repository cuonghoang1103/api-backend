"""Lời giải thứ hai: exclude_unset, tên ngoài viết tay, luật nằm trong một hàm chung."""

import os
import re
from typing import Annotated, Literal

from pydantic import BaseModel, Field, Tag, WithJsonSchema, field_validator


def setting(name: str, default: int, low: int, high: int) -> int:
    value = int(os.environ.get(f"TRADON_{name}", default))
    if not low <= value <= high:
        raise SystemExit(f"TRADON_{name} must lie between {low} and {high}")
    return value


COD_MAX = setting("COD_MAX", 20_000_000, 0, 10**12)
OPENS = setting("OPENS", 7, 0, 21)
CLOSES = setting("CLOSES", 21, OPENS + 2, 23)


def tidy(value):
    if not isinstance(value, str):
        raise ValueError("text expected")
    kept = "".join(c for c in value.strip() if c not in " .-()")
    kept = "0" + kept[3:] if kept[:3] == "+84" else kept
    if len(kept) != 10 or kept[0] != "0" or not (kept.isascii() and kept.isdigit()):
        raise ValueError("not a phone number")
    return kept


class Window(BaseModel, extra="forbid", strict=True):
    begin: Annotated[int, Field(ge=OPENS, le=CLOSES - 2)]
    end: Annotated[int, Field(ge=OPENS + 2, le=CLOSES)]

    @field_validator("end")
    @classmethod
    def after_begin(cls, end, info):
        if "begin" in info.data and end < info.data["begin"] + 2:
            raise ValueError("too short")
        return end


class At(BaseModel, extra="forbid", str_strip_whitespace=True):
    kind: Literal["neighbour"]
    name: Annotated[str, Field(min_length=1, max_length=80)]
    house: Annotated[str, Field(min_length=1, max_length=10)]


class Simple(BaseModel, extra="forbid"):
    kind: Literal["guard", "tomorrow"]


class Change(BaseModel, extra="forbid", str_strip_whitespace=True):
    receiver: Annotated[str, Field(min_length=1, max_length=80)] = ""
    phone: str = ""
    cod: Annotated[int, WithJsonSchema({"type": "integer"})] = 0
    note: Annotated[str, Field(max_length=200)] | None = None
    window: Window | None = None
    absent: Annotated[
        Annotated[At, Tag("n")] | Simple, Field(discriminator="kind")
    ] | None = Field(None, alias="ifAbsent")

    _phone = field_validator("phone", mode="before")(tidy)

    @field_validator("cod", mode="before")
    @classmethod
    def amount(cls, value):
        value = value.strip() if isinstance(value, str) else value
        if isinstance(value, str) and re.fullmatch(r"[0-9]+|[0-9]{1,3}([ .][0-9]{3})+", value):
            value = int("".join(c for c in value if c.isdigit()))
        if type(value) is not int or not 0 <= value <= COD_MAX:
            raise ValueError("not an amount")
        return value


class Card(BaseModel):
    code: str
    status: str
    receiver: str
    phone: str
    cod: int
    toPay: int
    note: str | None
    window: Window | None
    ifAbsent: At | Simple | None
