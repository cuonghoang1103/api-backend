import json
from concurrent.futures import ThreadPoolExecutor

from sqlalchemy import text

import tour


def shelf(day):
    """everything that can change, in one picture"""
    with day.open() as db:
        parcels = db.execute(text("SELECT code, status, driver FROM parcels"))
        events = db.execute(text('SELECT parcel, kind, "by" FROM events'))
        return {row[0]: tuple(row[1:]) for row in parcels}, sorted(
            map(tuple, events)
        )


def money(day, *codes):
    with day.open() as db:
        return sum(db.get(tour.Parcel, code).cod for code in codes)


SIX = ["SM-2006", "SM-2023", "SM-2035", "SM-2043", "SM-2045", "SM-2051"]


def test_six_are_taken(day):
    old, history = shelf(day)
    answer = day.ask("D06", "rounds", {"codes": SIX})
    assert answer.status_code == 201
    assert answer.json()["cod"] == money(day, *SIX) > 0
    assert answer.json()["parcels"] == 6
    new, now = shelf(day)
    assert new == old | dict.fromkeys(SIX, ("on_truck", "D06"))
    assert now == sorted(history + [(code, "on_truck", "D06") for code in SIX])


def test_rounds_that_are_refused(day):
    before = shelf(day)
    for codes, number in [
        ([], 422),
        ([*SIX, "SM-2090"], 422),
        (["SM-2006", "SM-2006"], 422),
        (["SM-2006", "SM-2016"], 409),  # another depot
        (["SM-2006", "SM-2019"], 409),  # on a truck already
        (["SM-2006", "SM-0000"], 409),
        (["SM-2016"], 409),
        (["SM-2019"], 409),
    ]:
        assert day.ask("D06", "rounds", {"codes": codes}).status_code == number
    assert shelf(day) == before


def test_three_hands_on_one_parcel(day):
    def grab(person):
        return day.ask(person, "rounds", {"codes": SIX[:1]}).status_code

    with ThreadPoolExecutor(3) as hands:
        assert sorted(hands.map(grab, ["D03", "D06", "D09"])) == [201, 409, 409]


def test_handing_over(day):
    path, right = "parcels/SM-2018/delivered", {"cash": 250000}
    before = shelf(day)
    assert day.ask("D05", path, right).status_code == 404
    assert day.ask("D08", "parcels/SM-0000/delivered", right).status_code == 404
    assert day.ask("D08", path, {"cash": 0}).status_code == 409
    assert day.ask("D08", path, {"cash": 300000}).status_code == 409
    assert shelf(day) == before
    assert day.phone.messages == []

    had = day.ask("D08", "me/cash").json()["cash"]
    assert day.ask("D08", path, right).json()["told"] is True
    assert day.ask("D08", "me/cash").json()["cash"] == had + 250000
    assert day.phone.messages == ["0000 201800"]
    shelves, history = shelf(day)
    assert shelves == before[0] | {"SM-2018": ("delivered", "D08")}
    assert history == sorted([*before[1], ("SM-2018", "delivered", "D08")])

    assert day.ask("D08", path, right).status_code == 409
    assert day.phone.messages == ["0000 201800"]


def test_cash_from_the_book(day):
    book, _ = shelf(day)
    for driver in ("D01", "D02", "D08"):
        mine = [c for c, state in book.items() if state == ("delivered", driver)]
        got = day.ask(driver, "me/cash").json()["cash"]
        assert got == money(day, *mine)


def test_no_phone_today(day):
    day.phone.dead = True
    answer = day.ask("D08", "parcels/SM-2018/delivered", {"cash": 250000})
    assert (answer.status_code, answer.json()["told"]) == (200, False)
    assert shelf(day)[0]["SM-2018"] == ("delivered", "D08")


def test_board(day):
    office = {"x-person": "Q01"}
    for _ in range(3):
        with day.client.stream("GET", "/v1/live", headers=office) as answer:
            heard = (
                json.loads(line.removeprefix("data: "))
                for line in answer.iter_lines()
                if line.startswith("data: ")
            )
            assert next(heard) == "hello"
    assert not tour.listeners
    with day.client.stream("GET", "/v1/live", headers=office) as answer:
        pieces = answer.iter_lines()
        day.ask("D08", "parcels/SM-2018/delivered", {"cash": 250000})
        day.ask("D08", "rounds", {"codes": ["SM-2016"]})
        seen = ""
        while seen.count("SM-20") < 2:
            seen += next(pieces)
    assert '"kind":"delivered"' in seen.replace(" ", "")
    assert '"kind":"on_truck"' in seen.replace(" ", "")
