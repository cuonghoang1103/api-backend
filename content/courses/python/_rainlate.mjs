/** Mã của dự án Chương 11 (`rainlate`): một bản duy nhất, các bài 11.1 tới 11.4 cùng dùng nên không lệch nhau. */
export const TOML = `
[project]
name = "rainlate"
version = "1.0.0"
description = "Are deliveries later on rainy days?"
readme = "README.md"
requires-python = ">=3.13"
dependencies = ["httpx>=0.28", "pandas>=3.0", "pydantic>=2.12"]

[project.scripts]
rainlate = "rainlate.cli:run"

[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"

[dependency-groups]
dev = ["pandas-stubs>=2.3", "pyright>=1.1", "pytest>=9.0", "ruff>=0.17"]

[tool.uv]
exclude-newer = "7 days"

[tool.pytest]
testpaths = ["tests"]
strict = true
filterwarnings = ["error"]

[tool.pyright]
include = ["src"]

[tool.ruff]
line-length = 84

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP", "DTZ", "S"]
per-file-ignores = { "tests/*" = ["S101"] }
`;
export const README = `
# rainlate
Compares late deliveries on dry and on rainy days, per city.

    rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14

Input: \`city;day;orders;late\`. Cities: HN, DN, HUE, HCM (src/rainlate/cities.csv).
\`--rain 5\`: from 5 mm on a day is rainy. \`--cache DIR\`: answers of the weather
service, a second run asks only for what is missing. \`--out FILE\`: report as CSV.

Exit codes: 0 good, 1 weather missing for a city, 2 wrong call, 3 a file is unusable.

Weather data by Open-Meteo.com (CC BY 4.0), free for non-commercial use only.
`;
export const INIT = '"""Are deliveries later on rainy days?"""';
export const CITIES = 'code;latitude;longitude\nHN;21.03;105.85\nDN;16.05;108.20\nHUE;16.46;107.60\nHCM;10.82;106.63\n';
export const WEATHER = `
"""⟦Edge: the weather service and its cache.|||Rìa: dịch vụ thời tiết và bộ nhớ đệm.⟧"""

import asyncio
import csv
import os
from dataclasses import dataclass, field
from datetime import date
from importlib.resources import files
from pathlib import Path
from typing import Self

import httpx
from pydantic import BaseModel, ValidationError, model_validator

SERVICE = "https://archive-api.open-meteo.com"
type Rain = dict[date, float | None]


@dataclass(frozen=True)
class City:
    code: str
    latitude: float
    longitude: float


class Daily(BaseModel):
    time: list[date]
    # ⟦None: not measured (yet)|||None: chưa có số đo⟧
    precipitation_sum: list[float | None]

    @model_validator(mode="after")
    def same_length(self) -> Self:
        if len(self.time) != len(self.precipitation_sum):
            raise ValueError("days and values do not fit together")
        return self


class Answer(BaseModel):
    daily: Daily


@dataclass
class Weather:
    rain: dict[str, Rain] = field(default_factory=dict[str, Rain])
    failed: dict[str, str] = field(default_factory=dict[str, str])


def known_cities() -> dict[str, City]:
    text = files("rainlate").joinpath("cities.csv").read_text(encoding="utf-8")
    rows = csv.DictReader(text.splitlines(), delimiter=";")
    return {
        row["code"]: City(
            row["code"], float(row["latitude"]), float(row["longitude"])
        )
        for row in rows
    }


def parse(body: bytes) -> Rain:
    daily = Answer.model_validate_json(body).daily
    return dict(zip(daily.time, daily.precipitation_sum, strict=True))


async def load_city(
    client: httpx.AsyncClient, city: City, start: date, end: date, cache: Path
) -> Rain:
    saved = cache / f"{city.code}_{start}_{end}.json"
    if saved.exists():
        return parse(saved.read_bytes())
    answer = await client.get(
        "/v1/archive",
        params={
            "latitude": city.latitude,
            "longitude": city.longitude,
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
            "daily": "precipitation_sum",
            "timezone": "Asia/Ho_Chi_Minh",
        },
    )
    rain = parse(answer.raise_for_status().content)
    # ⟦incomplete answers are asked again|||câu trả lời thiếu thì lần sau hỏi lại⟧
    whole = len(rain) == (end - start).days + 1
    if whole and None not in rain.values():
        part = saved.with_name(saved.name + ".part")
        part.write_bytes(answer.content)
        os.replace(part, saved)
    return rain


async def load_all(
    client: httpx.AsyncClient,
    cities: list[City],
    start: date,
    end: date,
    cache: Path,
    at_once: int = 4,
    seconds: float = 15,
) -> Weather:
    cache.mkdir(parents=True, exist_ok=True)
    weather, gate = Weather(), asyncio.Semaphore(at_once)

    async def one(city: City) -> None:
        try:
            async with gate, asyncio.timeout(seconds):
                weather.rain[city.code] = await load_city(
                    client, city, start, end, cache
                )
        except TimeoutError:
            weather.failed[city.code] = "too slow"
        except httpx.HTTPStatusError as e:
            weather.failed[city.code] = f"status {e.response.status_code}"
        except httpx.TransportError as e:
            weather.failed[city.code] = type(e).__name__
        except ValidationError:
            weather.failed[city.code] = "unexpected answer"

    async with asyncio.TaskGroup() as group:
        for city in cities:
            group.create_task(one(city))
    return weather
`;
export const ANALYSE = `
"""⟦Core: from two tables to one answer. No files, no network.|||Lõi: từ hai bảng ra một câu trả lời. Không tệp, không mạng.⟧"""

from datetime import date

import pandas as pd

COLUMNS = ["city", "day", "orders", "late"]


class InputError(Exception):
    pass


def check(raw: pd.DataFrame) -> pd.DataFrame:
    """⟦texts in, types out, or an error that names the lines|||chữ vào, đúng kiểu ra, hoặc một lỗi chỉ rõ dòng⟧"""
    if list(raw.columns) != COLUMNS:
        raise InputError(f"columns must be {';'.join(COLUMNS)}")
    table = pd.DataFrame(
        {
            "city": raw["city"].str.strip().str.upper(),
            "day": pd.to_datetime(raw["day"], format="%Y-%m-%d", errors="coerce"),
            "orders": pd.to_numeric(raw["orders"], errors="coerce"),
            "late": pd.to_numeric(raw["late"], errors="coerce"),
        }
    )
    good = (
        table.notna().all(axis=1)
        & table["city"].str.fullmatch("[A-Z]+")
        & (table["orders"] > 0)
        & (table["late"] >= 0)
        & (table["late"] <= table["orders"])
        & (table["orders"] % 1 == 0)
        & (table["late"] % 1 == 0)
    )
    if not good.all():
        # ⟦line 1 is the header|||dòng 1 là tiêu đề⟧
        lines = [str(n + 2) for n in table.index[~good]]
        raise InputError(f"unusable lines: {', '.join(lines)}")
    if table.duplicated(["city", "day"]).any():
        raise InputError("a city has the same day twice")
    return table.astype({"orders": "int64", "late": "int64"})


def compare(
    deliveries: pd.DataFrame,
    rain: dict[str, dict[date, float | None]],
    limit: float,
) -> pd.DataFrame:
    """⟦per city: late share on dry and rainy days, days without weather|||mỗi thành phố: tỉ lệ trễ ngày khô, ngày mưa, số ngày thiếu⟧"""
    weather = pd.DataFrame(
        [
            (city, pd.Timestamp(day), mm)
            for city, days in rain.items()
            for day, mm in days.items()
        ],
        columns=["city", "day", "mm"],
    )
    weather["day"] = pd.to_datetime(weather["day"])
    table = deliveries.merge(
        weather, on=["city", "day"], how="left", validate="one_to_one"
    )
    table["kind"] = "dry"
    table.loc[table["mm"] >= limit, "kind"] = "rain"
    table.loc[table["mm"].isna(), "kind"] = "unknown"
    groups = table.groupby(["city", "kind"])
    days = groups.size().unstack(fill_value=0)
    share = (groups["late"].sum() / groups["orders"].sum() * 100).unstack()
    kinds = ["dry", "rain", "unknown"]
    days = days.reindex(columns=kinds, fill_value=0).add_prefix("days_")
    share = share.reindex(columns=["dry", "rain"]).round(1).add_prefix("late_")
    return days.join(share).reset_index()
`;
export const CLI = `
"""⟦Edge: command line, files, exit codes.|||Rìa: dòng lệnh, tệp, mã thoát.⟧"""

import argparse
import asyncio
import math
import sys
from datetime import date
from pathlib import Path

import httpx
import pandas as pd

from rainlate.analyse import InputError, check, compare
from rainlate.weather import SERVICE, City, Weather, known_cities, load_all


def millimetres(text: str) -> float:
    value = float(text)
    if not (math.isfinite(value) and value > 0):
        raise argparse.ArgumentTypeError(f"must be above 0, got {text}")
    return value


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="rainlate",
        description="Are deliveries later on rainy days?",
        epilog="Weather data by Open-Meteo.com (CC BY 4.0)",
    )
    parser.add_argument("deliveries", type=Path, help="city;day;orders;late")
    parser.add_argument(
        "--from",
        dest="start",
        type=date.fromisoformat,
        required=True,
        metavar="DAY",
    )
    parser.add_argument(
        "--to", dest="end", type=date.fromisoformat, required=True, metavar="DAY"
    )
    parser.add_argument(
        "--rain",
        type=millimetres,
        default=5,
        metavar="MM",
        help="a rainy day has at least (default: %(default)s mm)",
    )
    parser.add_argument(
        "--cache", type=Path, default=Path("weather"), metavar="DIR"
    )
    parser.add_argument("--out", type=Path, metavar="FILE", help="report as CSV")
    return parser


def read_table(path: Path) -> pd.DataFrame:
    try:
        raw = pd.read_csv(
            path, sep=";", dtype=str, keep_default_na=False, encoding="utf-8-sig"
        )
    except (
        OSError,
        UnicodeDecodeError,
        pd.errors.ParserError,
        pd.errors.EmptyDataError,
    ) as e:
        raise InputError(f"cannot be read ({type(e).__name__})") from e
    return check(raw)


async def fetch(
    cities: list[City],
    start: date,
    end: date,
    cache: Path,
    transport: httpx.AsyncBaseTransport | None,
) -> Weather:
    async with httpx.AsyncClient(
        base_url=SERVICE,
        timeout=10,
        transport=transport,
        headers={"User-Agent": "rainlate/1.0 (course project)"},
    ) as client:
        return await load_all(client, cities, start, end, cache)


def main(
    argv: list[str] | None = None, transport: httpx.AsyncBaseTransport | None = None
) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.start > args.end:
        parser.error("--from must not be after --to")
    try:
        table = read_table(args.deliveries)
        table = table[table["day"].dt.date.between(args.start, args.end)]
        if table.empty:
            raise InputError("no deliveries in this period")
    except InputError as e:
        print(f"rainlate: {args.deliveries}: {e}", file=sys.stderr)
        return 3
    known, wanted = known_cities(), sorted(set(table["city"]))
    cities = [known[code] for code in wanted if code in known]
    weather = asyncio.run(
        fetch(cities, args.start, args.end, args.cache, transport)
    )
    weather.failed |= {code: "unknown city" for code in wanted if code not in known}

    report = compare(table, weather.rain, args.rain)
    print(report.to_string(index=False, na_rep="-"))
    if args.out:
        try:
            report.to_csv(args.out, sep=";", index=False)
        except OSError as e:
            print(f"rainlate: {args.out}: {e.strerror or e}", file=sys.stderr)
            return 3
    for code, reason in sorted(weather.failed.items()):
        print(f"rainlate: no weather for {code}: {reason}", file=sys.stderr)
    return 1 if weather.failed else 0


def run() -> None:
    sys.exit(main())
`;
export const GIAO = `
"""⟦Invented deliveries, so that you have something to work with.|||Số liệu giao hàng bịa ra, để bạn có cái mà làm.⟧"""

LATE = {
    "HN": [5, 11, 6, 4, 5, 13, 10, 14, 15, 6, 4, 5, 12, 5],
    "DN": [4, 5, 9, 4, 3, 5, 4, 4, 19, 24, 14, 17, 6, 3],
    "HUE": [3, 3, 6, 5, 2, 3, 4, 6, 15, 11, 9, 16, 3, 2],
    "HCM": [9, 8, 9, 10, 7, 9, 8, 10, 9, 8, 9, 10, 9, 8],
}
ORDERS = {"HN": 60, "DN": 50, "HUE": 30, "HCM": 90}

with open("deliveries.csv", "w", encoding="utf-8") as f:
    print("city;day;orders;late", file=f)
    for city, late in LATE.items():
        for number, count in enumerate(late, start=1):
            print(
                city,
                f"2026-11-{number:02}",
                ORDERS[city] + number % 4,
                count,
                sep=";",
                file=f,
            )
`;
export const TEST_WEATHER = `
import asyncio
from datetime import date

import httpx
import pytest

from rainlate.weather import City, load_all, parse

DAY1, DAY2 = date(2026, 11, 1), date(2026, 11, 2)
HN, DN = City("HN", 21.03, 105.85), City("DN", 16.05, 108.2)


def body(*mm):
    days = ["2026-11-01", "2026-11-02"]
    return {"daily": {"time": days, "precipitation_sum": list(mm)}}


def run(server, cache, cities=(HN, DN), end=DAY2, **options):
    async def main():
        async with httpx.AsyncClient(
            transport=httpx.MockTransport(server), base_url="https://x.example"
        ) as client:
            return await load_all(client, list(cities), DAY1, end, cache, **options)

    return asyncio.run(main())


def test_one_bad_city_does_not_harm_the_others(tmp_path):
    def server(request):
        assert request.url.params["timezone"] == "Asia/Ho_Chi_Minh"
        bad = request.url.params["latitude"] == "16.05"
        return httpx.Response(400 if bad else 200, json=body(0.6, 7.6))

    weather = run(server, tmp_path)
    assert weather.rain == {"HN": {DAY1: 0.6, DAY2: 7.6}}
    assert weather.failed == {"DN": "status 400"}


@pytest.mark.parametrize(
    "answer",
    [
        pytest.param(httpx.Response(200, text="<h1>Sorry</h1>"), id="html"),
        pytest.param(httpx.Response(200, content=b"\\xfc"), id="not utf-8"),
        pytest.param(httpx.Response(200, json=body(1.0)), id="a value is missing"),
        pytest.param(httpx.Response(200, json={"daily": {}}), id="other fields"),
    ],
)
def test_unexpected_answers_are_no_crash(answer, tmp_path):
    weather = run(lambda request: answer, tmp_path, cities=[HN])
    assert weather.failed == {"HN": "unexpected answer"}
    # ⟦rubbish is not saved|||không lưu đồ bỏ⟧
    assert list(tmp_path.iterdir()) == []


def test_no_network_is_a_line_in_the_report(tmp_path):
    def server(request):
        raise httpx.ConnectError("no network")

    weather = run(server, tmp_path, cities=[HN])
    assert weather.failed == {"HN": "ConnectError"}


def test_not_more_than_two_at_once(tmp_path):
    now, most = 0, 0

    async def server(request):
        nonlocal now, most
        now += 1
        most = max(most, now)
        await asyncio.sleep(0.01)
        now -= 1
        return httpx.Response(200, json=body(0.6, 7.6))

    cities = [City(code, 21.0, 105.0) for code in ("A", "B", "C", "D", "E")]
    run(server, tmp_path, cities, at_once=2)
    assert most == 2


def test_the_second_run_asks_nobody(tmp_path):
    calls = []

    def server(request):
        calls.append(request.url.path)
        return httpx.Response(200, json=body(0.6, 7.6))

    assert run(server, tmp_path).rain == run(server, tmp_path).rain
    assert len(calls) == 2
    # another period is another question
    run(server, tmp_path, end=DAY1)
    assert len(calls) == 4


@pytest.mark.parametrize(
    "first",
    [
        pytest.param(body(0.6, None), id="no value yet"),
        pytest.param(
            {"daily": {"time": ["2026-11-01"], "precipitation_sum": [0.6]}},
            id="a day is missing",
        ),
    ],
)
def test_incomplete_answers_are_asked_again(first, tmp_path):
    run(lambda request: httpx.Response(200, json=first), tmp_path)
    weather = run(
        lambda request: httpx.Response(200, json=body(0.6, 7.6)), tmp_path
    )
    assert weather.rain["HN"][DAY2] == 7.6


def test_a_silent_service_ends_in_time(tmp_path):
    async def server(request):
        await asyncio.sleep(5)

    weather = run(server, tmp_path, seconds=0.05)
    assert weather.failed == {"HN": "too slow", "DN": "too slow"}


def test_a_real_answer_can_be_read():
    real = b"""{"latitude":21.05448,"timezone":"Asia/Ho_Chi_Minh","daily_units":
        {"precipitation_sum":"mm"},"daily":{"time":["2026-11-01","2026-11-02"],
        "precipitation_sum":[0.60,7.60]}}"""
    assert parse(real) == {DAY1: 0.6, DAY2: 7.6}
`;
export const TEST_ANALYSE = `
from datetime import date

import pandas as pd
import pytest

from rainlate.analyse import InputError, check, compare


def table(*rows):
    return pd.DataFrame(rows, columns=["city", "day", "orders", "late"])


def test_shares_are_weighted_by_orders():
    deliveries = check(
        table(
            ("HN", "2026-11-01", "10", "5"),
            ("hn ", "2026-11-02", "90", "0"),
            ("HN", "2026-11-03", "50", "10"),
            ("HN", "2026-11-04", "50", "9"),
        )
    )
    rain = {
        "HN": {
            date(2026, 11, 1): 0.0,
            date(2026, 11, 2): 4.9,
            date(2026, 11, 3): 5.0,
            date(2026, 11, 4): None,
        }
    }
    row = compare(deliveries, rain, limit=5).iloc[0]
    assert (row["days_dry"], row["days_rain"], row["days_unknown"]) == (2, 1, 1)
    # ⟦5 of 100, not 25%|||5 trên 100, không phải 25%⟧
    assert (row["late_dry"], row["late_rain"]) == (5.0, 20.0)


def test_a_city_without_weather_stays_in_the_report():
    report = compare(check(table(("XX", "2026-11-01", "10", "1"))), {}, limit=5)
    assert report.iloc[0]["days_unknown"] == 1
    assert pd.isna(report.iloc[0]["late_rain"])


@pytest.mark.parametrize(
    "row",
    [
        pytest.param(("HN", "01/11/2026", "10", "1"), id="day in another form"),
        pytest.param(("HN", "2026-11-31", "10", "1"), id="31 November"),
        pytest.param(("", "2026-11-01", "10", "1"), id="no city"),
        pytest.param(("=1+1", "2026-11-01", "10", "1"), id="a formula"),
        pytest.param(("HN", "2026-11-01", "10", "11"), id="more late than orders"),
        pytest.param(("HN", "2026-11-01", "0", "0"), id="no orders"),
        pytest.param(("HN", "2026-11-01", "nan", "1"), id="nan"),
        pytest.param(("HN", "2026-11-01", "1.5", "1"), id="half an order"),
    ],
)
def test_unusable_lines_are_named(row):
    with pytest.raises(InputError, match="lines: 3"):
        check(table(("HN", "2026-11-05", "10", "1"), row))


def test_a_doubled_day_is_refused():
    with pytest.raises(InputError, match="twice"):
        check(table(*[("HN", "2026-11-01", "10", "1")] * 2))
`;
export const TEST_CLI = `
import httpx
import pytest

from rainlate.cli import main

DAYS = ["--from", "2026-11-01", "--to", "2026-11-02"]


def server(request):
    return httpx.Response(
        200,
        json={
            "daily": {
                "time": ["2026-11-01", "2026-11-02"],
                "precipitation_sum": [0.0, 9.0],
            }
        },
    )


@pytest.fixture
def call(tmp_path, monkeypatch, capsys):
    """⟦writes the input, starts the tool, returns exit code and both outputs|||ghi đầu vào, chạy công cụ, trả về mã thoát và hai đầu ra⟧"""
    monkeypatch.chdir(tmp_path)

    def run(text, *options):
        (tmp_path / "d.csv").write_text(text, encoding="utf-8")
        code = main(["d.csv", *DAYS, *options], httpx.MockTransport(server))
        output = capsys.readouterr()
        return code, output.out, output.err

    return run


def test_a_good_run(call, tmp_path):
    code, out, err = call(
        "city;day;orders;late\\nHN;2026-11-01;10;1\\n"
        "HN;2026-11-02;10;4\\nHN;2026-12-24;10;9\\n",
        "--out",
        "r.csv",
    )
    assert (code, err) == (0, "")
    assert out.split()[-6:] == ["HN", "1", "1", "0", "10.0", "40.0"]
    assert (tmp_path / "r.csv").read_text().splitlines()[1] == "HN;1;1;0;10.0;40.0"


def test_an_unknown_city_is_reported_and_kept(call):
    code, out, err = call("city;day;orders;late\\nXX;2026-11-01;10;1\\n")
    assert (code, "XX" in out, "unknown city" in err) == (1, True, True)


@pytest.mark.parametrize(
    "text",
    [
        "",
        "a;b\\n1;2\\n",
        "city;day;orders;late\\nHN;x;1;1\\n",
        "city;day;orders;late\\nHN;2025-01-01;1;1\\n",
    ],
)
def test_a_bad_file_gives_one_sentence(text, call):
    code, out, err = call(text)
    assert (code, out, err.count("\\n")) == (3, "", 1)


def test_a_report_that_cannot_be_written(call):
    table = "city;day;orders;late\\nHN;2026-11-01;10;1\\n"
    code, out, err = call(table, "--out", "no/such/folder/r.csv")
    assert (code, "HN" in out, err.count("\\n")) == (3, True, 1)


@pytest.mark.parametrize(
    "option", [["--from", "2026-12-01"], ["--rain", "inf"], ["--rain", "0"]]
)
def test_a_wrong_call(option, call):
    with pytest.raises(SystemExit) as stop:
        call("", *option)
    assert stop.value.code == 2
`;
