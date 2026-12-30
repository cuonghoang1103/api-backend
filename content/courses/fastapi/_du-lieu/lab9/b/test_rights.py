import pytest

SEE = {"SM-2018": {"C02", "D08", "P01", "P02", "P03", "Q01"}}
PEOPLE = [f"C{n:02}" for n in range(1, 11)] + [f"D{n:02}" for n in range(1, 10)]
PEOPLE += ["P01", "P02", "P03", "Q01"]


def test_the_card(day):
    nothing = day.ask("C01", "parcels/NOTHING")
    for person in PEOPLE:
        answer = day.ask(person, "parcels/SM-2018")
        if person in SEE["SM-2018"]:
            card = answer.json()
            assert (card["code"], card["status"]) == ("SM-2018", "on_truck")
            assert card["cod"] == 250000
        else:
            assert answer.status_code == 404
            assert answer.text == nothing.text


@pytest.mark.parametrize("nobody", [None, "D99"])
def test_nobody(day, nobody):
    for path, body in [
        ("parcels/SM-2018", None),
        ("me/cash", None),
        ("live", None),
        ("rounds", {"codes": ["SM-2016"]}),
        ("parcels/SM-2018/delivered", {"cash": 250000}),
    ]:
        assert day.ask(nobody, path, body).status_code == 401


def test_drivers_only(day):
    for person in ("C02", "P02", "Q01"):
        assert day.ask(person, "me/cash").status_code == 403
        assert day.ask(person, "rounds", {"codes": ["SM-2016"]}).status_code == 403
        body = {"cash": 250000}
        answer = day.ask(person, "parcels/SM-2018/delivered", body)
        assert answer.status_code == 403


def test_office_only(day):
    for person in ("C02", "D08"):
        assert day.ask(person, "live").status_code == 403
