import asyncio
import json

import httpx2
import pytest
from sqlalchemy import func, select

import tour
from tour import Event, Parcel

WAITING = [
    "SM-2006",
    "SM-2023",
    "SM-2035",
    "SM-2043",
    "SM-2045",
    "SM-2051",
    "SM-2090",
]


def who(person):
    return {"x-person": person}


def row(db, code):
    db.expire_all()
    parcel = db.get(Parcel, code)
    return parcel.status, parcel.driver


def last_event(db, code):
    query = select(Event).where(Event.parcel == code).order_by(Event.id.desc())
    event = db.scalars(query).first()
    return event.kind, event.by


def number_of_events(db):
    return db.scalar(select(func.count(Event.id)))


# R1


@pytest.mark.parametrize("person", ["", "X99", "c02"])
@pytest.mark.parametrize("path", ["/v1/parcels/SM-2018", "/v1/me/cash", "/v1/live"])
def test_strangers(house, person, path):
    assert house.get(path, headers=who(person)).status_code == 401


# R2, R3


@pytest.mark.parametrize("person", ["C02", "D08", "P01", "Q01"])
def test_may_look(house, person):
    answer = house.get("/v1/parcels/SM-2018", headers=who(person))
    assert answer.status_code == 200
    assert answer.json().items() >= {"status": "on_truck", "cod": 250000}.items()


@pytest.mark.parametrize("person", ["C01", "D05", "D01"])
def test_may_not_look(house, person):
    hidden = house.get("/v1/parcels/SM-2018", headers=who(person))
    unknown = house.get("/v1/parcels/SM-9999", headers=who(person))
    assert hidden.status_code == unknown.status_code == 404
    assert hidden.json() == unknown.json()


# R4


@pytest.mark.parametrize("person", ["C06", "P03", "Q01"])
def test_only_for_drivers(house, person):
    me = who(person)
    round = house.post("/v1/rounds", json={"codes": WAITING[:1]}, headers=me)
    given = house.post(
        "/v1/parcels/SM-2018/delivered", json={"cash": 250000}, headers=me
    )
    cash = house.get("/v1/me/cash", headers=me)
    assert {round.status_code, given.status_code, cash.status_code} == {403}


# R5 to R8


def take(house, codes, person="D03"):
    return house.post("/v1/rounds", json={"codes": codes}, headers=who(person))


@pytest.mark.parametrize("codes", [[], WAITING[:7], [WAITING[0], WAITING[0]]])
def test_impossible_rounds(house, db, codes):
    assert take(house, codes).status_code == 422
    assert row(db, WAITING[0]) == ("waiting", None)


@pytest.mark.parametrize("many", [1, 6])
def test_a_round(house, db, many):
    codes = WAITING[:many]
    cod = sum(db.get(Parcel, code).cod for code in codes)
    before = number_of_events(db)
    answer = take(house, codes)
    assert answer.status_code == 201
    assert answer.json().items() >= {"parcels": many, "cod": cod}.items()
    for code in codes:
        assert row(db, code) == ("on_truck", "D03")
        assert last_event(db, code) == ("on_truck", "D03")
    assert number_of_events(db) == before + many


@pytest.mark.parametrize("bad", ["SM-2019", "SM-2001", "SM-2016", "SM-9999"])
def test_all_or_nothing(house, db, bad):
    before = number_of_events(db)
    assert take(house, [WAITING[0], bad]).status_code == 409
    assert take(house, [bad]).status_code == 409
    assert row(db, WAITING[0]) == ("waiting", None)
    assert number_of_events(db) == before


@pytest.mark.anyio
async def test_two_drivers_one_parcel(crowd):
    body = {"codes": WAITING[:2]}
    asked = [
        crowd.post("/v1/rounds", json=body, headers=who(d))
        for d in ("D03", "D06", "D09")
    ]
    codes = [answer.status_code for answer in await asyncio.gather(*asked)]
    assert sorted(codes) == [201, 409, 409]


# R9, R10


def deliver(house, code="SM-2018", cash=250000, person="D08"):
    path = f"/v1/parcels/{code}/delivered"
    return house.post(path, json={"cash": cash}, headers=who(person))


def test_delivery(house, db, notebook):
    phone = db.get(Parcel, "SM-2018").phone
    answer = deliver(house)
    assert answer.status_code == 200
    assert answer.json()["told"] is True
    assert row(db, "SM-2018") == ("delivered", "D08")
    assert last_event(db, "SM-2018") == ("delivered", "D08")
    assert len(notebook) == 1
    assert notebook[0][0] == phone
    assert deliver(house).status_code == 409
    assert len(notebook) == 1


@pytest.mark.parametrize(
    ("change", "number"),
    [
        ({"person": "D05"}, 404),
        ({"code": "SM-9999"}, 404),
        ({"cash": 249999}, 409),
        ({"cash": 250001}, 409),
        ({"code": "SM-2016"}, 404),
    ],
)
def test_no_delivery(house, db, notebook, change, number):
    before = number_of_events(db)
    assert deliver(house, **change).status_code == number
    assert row(db, "SM-2018") == ("on_truck", "D08")
    assert number_of_events(db) == before
    assert notebook == []


def test_the_provider_is_down(house, db):
    def send(*message):
        raise httpx2.ConnectError("no answer")

    tour.app.dependency_overrides[tour.get_sms] = lambda: send
    answer = deliver(house)
    assert answer.status_code == 200
    assert answer.json()["told"] is False
    db.rollback()
    assert row(db, "SM-2018") == ("delivered", "D08")


# R11


def test_cash(house, db):
    def cash():
        return house.get("/v1/me/cash", headers=who("D08")).json()["cash"]

    query = select(Parcel).where(
        Parcel.driver == "D08", Parcel.status == "delivered"
    )
    before = cash()
    assert before == sum(parcel.cod for parcel in db.scalars(query))
    deliver(house)
    assert cash() == before + 250000


# R12


@pytest.mark.parametrize(("person", "number"), [("C01", 403), ("D01", 403)])
def test_not_everybody_may_listen(house, person, number):
    with house.stream("GET", "/v1/live", headers=who(person)) as answer:
        assert answer.status_code == number


def test_the_live_board(house):
    def next_data(lines):
        return next(json.loads(x[6:]) for x in lines if x.startswith("data: "))

    with house.stream("GET", "/v1/live", headers=who("P03")) as answer:
        lines = answer.iter_lines()
        assert next_data(lines) == "hello"
        assert len(tour.listeners) == 1
        take(house, WAITING[:1])
        assert next_data(lines) == {"code": WAITING[0], "kind": "on_truck"}
        deliver(house)
        assert next_data(lines) == {"code": "SM-2018", "kind": "delivered"}
    assert len(tour.listeners) == 0
