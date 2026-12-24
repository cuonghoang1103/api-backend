from enum import StrEnum

from pydantic import BaseModel, confloat, conint, constr


class Depot(StrEnum):
    HN = "HN"
    HUE = "HUE"
    SG = "SG"


class Status(StrEnum):
    waiting = "waiting"
    on_truck = "on_truck"
    delivered = "delivered"
    returned = "returned"
    lost = "lost"


class Draft(BaseModel, extra="forbid"):
    receiver: constr(min_length=1, max_length=80)
    phone: constr(min_length=8, max_length=15)
    address: constr(min_length=3, max_length=120)
    district: constr(min_length=2, max_length=40)
    depot: Depot
    weight_kg: confloat(gt=0, le=30, allow_inf_nan=False)
    cod: conint(ge=0, le=20_000_000) = 0


class Search(BaseModel, extra="forbid"):
    depot: Depot | None = None
    status: list[Status] = []
    limit: conint(ge=1, le=50) = 10
    offset: conint(ge=0) = 0


class Line(BaseModel, from_attributes=True):
    code: str
    receiver: str
    district: str
    depot: str
    weight_kg: float
    fee: int
    cod: int
    status: str
    promised: str


class Step(BaseModel):
    at: str
    kind: str


class Detail(Line):
    events: list[Step] = []


class Found(BaseModel, from_attributes=True):
    items: list[Line]
    total: int
    limit: int
    offset: int
