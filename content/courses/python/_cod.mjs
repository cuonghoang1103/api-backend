/**
 * Mã của dự án Chương 12: codcheck, "tiền thu hộ hôm qua đã nộp đủ chưa".
 * Dùng chung cho 12.1 tới 12.5; lab 12.6 lấy lại state, inbox, lock, mail.
 * Kiểm: /tmp/dungcod.sh 1|2 (dựng dự án, test, ruff, pyright).
 */
export const TOML = `
[project]
name = "codcheck"
version = "1.0.0"
description = "Has yesterday's cash on delivery been paid in?"
readme = "README.md"
requires-python = ">=3.13"
dependencies = [
    "httpx>=0.28,<0.30",
    "openpyxl>=3.1",
    "pydantic>=2.12",
    # ⟦Windows has no time zones of its own (Lesson 5.6)|||Windows không có sẵn múi giờ (Bài 5.6)⟧
    "tzdata>=2025.2; sys_platform == 'win32'",
]

[project.scripts]
codcheck = "codcheck.cli:run"

[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"

[dependency-groups]
dev = ["pyright>=1.1", "pytest>=9.0", "ruff>=0.17"]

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

[tool.ruff.lint.per-file-ignores]
"tests/*" = ["S101"]
# ⟦these three start other programs on purpose|||ba tệp này cố ý khởi động chương trình khác⟧
"practice_bank.py" = ["S603"]
"run_limited.py" = ["E402", "S603", "S607"]
"try_lock.py" = ["S603"]
`;
export const INIT = `
"""Has yesterday's cash on delivery been paid in?"""
`;
export const CHECK = `
"""⟦Core: orders against deposits. No files, no network, no clock.|||Lõi: đơn hàng so với tiền nộp. Không tệp, không mạng, không đồng hồ.⟧"""

from collections.abc import Iterable
from dataclasses import dataclass


@dataclass(frozen=True)
class Order:
    code: str
    driver: str
    cod: int
    state: str


@dataclass(frozen=True)
class Deposit:
    driver: str
    amount: int


@dataclass(frozen=True)
class Line:
    driver: str
    orders: int
    expected: int
    paid: int

    @property
    def difference(self) -> int:
        return self.paid - self.expected

    @property
    def verdict(self) -> str:
        if self.difference == 0:
            return "ok"
        if self.orders == 0:
            return "no orders"
        if self.paid == 0:
            return "nothing paid"
        return "short" if self.difference < 0 else "too much"


def reconcile(
    orders: Iterable[Order], deposits: Iterable[Deposit]
) -> tuple[list[Line], list[str]]:
    """⟦one line per driver, and the sentences that a person must read|||mỗi tài xế một dòng, và những câu cần người đọc⟧"""
    once: dict[str, Order] = {}
    notes: list[str] = []
    for order in orders:
        first = once.setdefault(order.code, order)
        if first != order:
            notes.append(f"{order.code} was reported twice, differently")
    count: dict[str, int] = {}
    expected: dict[str, int] = {}
    paid: dict[str, int] = {}
    for order in once.values():
        if order.state == "delivered":
            count[order.driver] = count.get(order.driver, 0) + 1
            expected[order.driver] = expected.get(order.driver, 0) + order.cod
    for deposit in deposits:
        paid[deposit.driver] = paid.get(deposit.driver, 0) + deposit.amount
    lines = [
        Line(name, count.get(name, 0), expected.get(name, 0), paid.get(name, 0))
        for name in sorted(expected.keys() | paid.keys())
    ]
    return lines, notes
`;
export const TEST_CHECK = `
import pytest

from codcheck.check import Deposit, Order, reconcile


def o(code, driver, cod, state="delivered"):
    return Order(code, driver, cod, state)


# ⟦the list of exceptions: orders, deposits, (expected, paid, verdict)|||danh sách ngoại lệ: đơn, tiền nộp, (phải thu, đã nộp, kết luận)⟧
CASES = {
    "all paid": ([o("1", "An", 100)], [("An", 100)], (100, 100, "ok")),
    "paid in two parts": (
        [o("1", "An", 100)],
        [("An", 60), ("An", 40)],
        (100, 100, "ok"),
    ),
    "short": ([o("1", "An", 100)], [("An", 90)], (100, 90, "short")),
    "too much": ([o("1", "An", 100)], [("An", 101)], (100, 101, "too much")),
    "nothing paid": ([o("1", "An", 100)], [], (100, 0, "nothing paid")),
    "money without orders": ([], [("An", 50)], (0, 50, "no orders")),
    "returned brings no money": (
        [o("1", "An", 100), o("2", "An", 70, "returned")],
        [("An", 100)],
        (100, 100, "ok"),
    ),
    "cancelled brings no money": (
        [o("1", "An", 100), o("2", "An", 70, "cancelled")],
        [("An", 100)],
        (100, 100, "ok"),
    ),
    "the same order twice": (
        [o("1", "An", 100), o("1", "An", 100)],
        [("An", 100)],
        (100, 100, "ok"),
    ),
}


@pytest.mark.parametrize(
    ("orders", "deposits", "expected"), CASES.values(), ids=CASES.keys()
)
def test_one_driver(orders, deposits, expected):
    [line], notes = reconcile(orders, [Deposit(*d) for d in deposits])
    assert (line.expected, line.paid, line.verdict) == expected
    assert notes == []


def test_twice_but_different_needs_a_person():
    orders = [o("SM-1", "An", 100), o("SM-1", "An", 120)]
    [line], notes = reconcile(orders, [])
    assert line.expected == 100
    assert notes == ["SM-1 was reported twice, differently"]


def test_drivers_do_not_mix():
    lines, _ = reconcile(
        [o("1", "Binh", 100), o("2", "An", 70), o("3", "An", 30)],
        [Deposit("Binh", 100)],
    )
    assert [(x.driver, x.orders, x.difference) for x in lines] == [
        ("An", 2, -100),
        ("Binh", 1, 0),
    ]
`;
export const STATE = `
"""⟦What the program remembers between two mornings (Lesson 10.5).|||Những gì chương trình nhớ từ sáng này sang sáng khác (Bài 10.5).⟧"""

import sqlite3
from collections.abc import Iterable
from datetime import date
from pathlib import Path
from typing import Self

from codcheck.check import Order

TABLES = (
    """CREATE TABLE IF NOT EXISTS files (branch TEXT, day TEXT, name TEXT NOT NULL,
        version INTEGER NOT NULL, PRIMARY KEY (branch, day)) STRICT""",
    """CREATE TABLE IF NOT EXISTS orders (branch TEXT, day TEXT, code TEXT,
        driver TEXT, cod INTEGER, state TEXT,
        PRIMARY KEY (branch, day, code)) STRICT""",
    """CREATE TABLE IF NOT EXISTS open_days (day TEXT PRIMARY KEY) STRICT""",
    """CREATE TABLE IF NOT EXISTS sent (day TEXT PRIMARY KEY, digest TEXT NOT NULL,
        at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT""",
    """CREATE TABLE IF NOT EXISTS runs (id INTEGER PRIMARY KEY,
        at TEXT NOT NULL, code INTEGER NOT NULL, detail TEXT NOT NULL) STRICT""",
)
type Batch = tuple[str, date, list[Order]]


class State:
    def __init__(self, path: Path) -> None:
        self.db = sqlite3.connect(path, autocommit=False)
        with self.db:
            for table in TABLES:
                self.db.execute(table)

    def ask(self, sql: str, values: tuple[object, ...] = ()) -> list[tuple]:
        with self.db:
            return self.db.execute(sql, values).fetchall()

    def take(self, name: str, batches: Iterable[Batch]) -> None:
        """⟦all of them or none; the newest arrival replaces the rows of its day|||tất cả hoặc không gì cả; tệp tới sau cùng thay các dòng của ngày đó⟧"""
        with self.db:
            for branch, day, orders in batches:
                key = (branch, day.isoformat())
                rows = {(*key, o.code, o.driver, o.cod, o.state) for o in orders}
                old = self.db.execute(
                    "SELECT * FROM orders WHERE branch = ? AND day = ?", key
                )
                if set(old) == rows:
                    continue
                self.db.execute(
                    "DELETE FROM orders WHERE branch = ? AND day = ?", key
                )
                self.db.executemany(
                    "INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?)", rows
                )
                self.db.execute(
                    """INSERT INTO files VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE
                    SET name = excluded.name, version = version + 1""",
                    (*key, name),
                )
                self.db.execute(
                    "INSERT OR IGNORE INTO open_days VALUES (?)", (key[1],)
                )

    def versions(self, day: date) -> dict[str, int]:
        """⟦the branches that have reported, and how often they have changed it|||các chi nhánh đã báo, và đã đổi mấy lần⟧"""
        sql = "SELECT branch, version FROM files WHERE day = ? ORDER BY branch"
        return dict(self.ask(sql, (day.isoformat(),)))

    def orders(self, day: date) -> list[Order]:
        rows = self.ask(
            """SELECT code, driver, cod, state FROM orders
               WHERE day = ? ORDER BY branch, code""",
            (day.isoformat(),),
        )
        return [Order(*row) for row in rows]

    def days(self, number: int) -> set[date]:
        """⟦the last days, and older ones for which something new has arrived|||các ngày gần nhất, và ngày cũ hơn mà vừa có gì mới tới⟧"""
        last = self.ask(
            "SELECT DISTINCT day FROM files ORDER BY day DESC LIMIT ?", (number,)
        )
        todo = self.ask("SELECT day FROM open_days")
        return {date.fromisoformat(day) for (day,) in last + todo}

    def last_sent(self, day: date) -> str | None:
        found = self.ask(
            "SELECT digest FROM sent WHERE day = ?", (day.isoformat(),)
        )
        return found[0][0] if found else None

    def close_day(self, day: date, digest: str) -> None:
        """⟦the last mail of this day said exactly this|||lá thư cuối của ngày này nói đúng điều này⟧"""
        with self.db:
            self.db.execute(
                """INSERT INTO sent (day, digest) VALUES (?, ?)
                ON CONFLICT DO UPDATE
                SET digest = excluded.digest, at = CURRENT_TIMESTAMP""",
                (day.isoformat(), digest),
            )
            self.db.execute(
                "DELETE FROM open_days WHERE day = ?", (day.isoformat(),)
            )

    def add_run(self, at: str, code: int, detail: str) -> None:
        with self.db:
            self.db.execute(
                "INSERT INTO runs (at, code, detail) VALUES (?, ?, ?)",
                (at, code, detail),
            )

    def last_good_run(self) -> str | None:
        return self.ask("SELECT max(at) FROM runs WHERE code = 0")[0][0]

    def close(self) -> None:
        self.db.close()

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *error: object) -> None:
        self.close()
`;
export const INBOX = `
"""⟦Edge: files and saved mails that people put into a folder.|||Rìa: tệp và thư mà người ta bỏ vào một thư mục.⟧"""

import csv
import email
import io
import logging
import re
import shutil
import time
from collections.abc import Iterator
from datetime import date
from email import policy
from pathlib import Path
from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, ValidationError

from codcheck.check import Order
from codcheck.state import Batch, State

# ⟦“HN_2026-12-22.csv”, also “HN_2026-12-22 (1).csv” from a browser|||“HN_2026-12-22.csv”, cả “HN_2026-12-22 (1).csv” do trình duyệt đặt⟧
NAME = re.compile(r"([A-Z]+)_(\\d{4}-\\d{2}-\\d{2})(?: \\(\\d+\\))?\\.csv")


log = logging.getLogger(__name__)


class Refused(Exception):
    pass


def whole_dong(value: object) -> object:
    """⟦“120.000” and “120,000” are both 120000; “120.00” could be anything|||“120.000” và “120,000” đều là 120000; “120.00” thì có thể là bất cứ gì⟧"""
    if not isinstance(value, str) or re.fullmatch("[0-9]+", value.strip()):
        return value
    if re.fullmatch("[1-9][0-9]{0,2}([.,][0-9]{3})+", value.strip()):
        return re.sub("[.,]", "", value)
    raise ValueError(f"{value!r} is not clearly a whole number")


class Row(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    code: Annotated[str, Field(pattern=r"^SM-\\d+$")]
    driver: Annotated[str, Field(min_length=1)]
    cod: Annotated[int, BeforeValidator(whole_dong), Field(ge=0)]
    state: Literal["delivered", "returned", "cancelled"]


def documents(name: str, data: bytes) -> Iterator[tuple[str, bytes]]:
    """⟦a mail contains files, a file is itself|||thư thì chứa tệp, tệp thì là chính nó⟧"""
    if not name.lower().endswith(".eml"):
        yield name, data
        return
    mail = email.message_from_bytes(data, policy=policy.default)
    for part in mail.iter_attachments():
        inside = part.get_filename() or ""
        content = part.get_payload(decode=True)
        if inside.lower().endswith(".csv") and isinstance(content, bytes):
            yield inside, content


def parse(name: str, data: bytes, branches: set[str], latest: date) -> Batch:
    match = NAME.fullmatch(name)
    if not match or match[1] not in branches:
        raise Refused(f"{name!r} is not a name like HN_2026-12-22.csv")
    orders: dict[str, Order] = {}
    line = 1
    try:
        day = date.fromisoformat(match[2])
        if day > latest:
            raise Refused(f"{name}: this day has not come yet")
        # ⟦newline=None: also the line ends of an old Macintosh|||newline=None: đọc được cả kiểu xuống dòng của máy Macintosh cũ⟧
        text = io.StringIO(data.decode("utf-8-sig"), newline=None)
        reader = csv.DictReader(text, delimiter=";")
        for raw in reader:
            line = reader.line_num
            row = Row.model_validate(raw)
            if row.code in orders:
                raise Refused(f"{name}, line {line}: {row.code} stands there twice")
            orders[row.code] = Order(row.code, row.driver, row.cod, row.state)
    except ValidationError as e:
        first = e.errors()[0]
        reason = f"{first['loc']} {first['msg']}"
        raise Refused(f"{name}, line {line}: {reason}") from e
    except (ValueError, csv.Error) as e:
        raise Refused(f"{name}: {e}") from e
    if not orders:
        raise Refused(f"{name}: no orders inside")
    return match[1], day, list(orders.values())


def move(path: Path, folder: Path) -> Path:
    """⟦never overwrites: a second file of this name gets a number|||không bao giờ ghi đè: tệp trùng tên thì thêm số⟧"""
    folder.mkdir(exist_ok=True)
    target, number = folder / path.name, 2
    while target.exists():
        target = folder / f"{path.stem}-{number}{path.suffix}"
        number += 1
    return Path(shutil.move(path, target))


def collect(
    inbox: Path,
    home: Path,
    state: State,
    branches: set[str],
    latest: date,
    settle: float = 60,
) -> list[str]:
    """⟦takes the inbox apart; returns the sentences about refused files|||xử lý hộp thư đến; trả về các câu về tệp bị từ chối⟧"""
    inbox.mkdir(parents=True, exist_ok=True)
    files = [p for p in inbox.iterdir() if p.is_file()]
    refused: list[str] = []
    for path in sorted(files, key=lambda p: (p.stat().st_mtime, p.name)):
        young = time.time() - path.stat().st_mtime < settle
        if young or path.name.startswith((".", "~$")):
            # ⟦perhaps still being copied|||có thể còn đang chép⟧
            continue
        try:
            tables = list(documents(path.name, path.read_bytes()))
            if not tables:
                raise Refused(f"{path.name}: no table inside")
            found = [parse(name, data, branches, latest) for name, data in tables]
        except Refused as e:
            # ⟦into the log at once: it must not get lost if we stop now|||ghi nhật ký ngay: có chết lúc này cũng không mất dấu⟧
            log.error("%s", e)
            refused.append(str(e))
            put = move(path, home / "failed")
            put.with_name(put.name + ".txt").write_text(f"{e}\\n", encoding="utf-8")
            continue
        state.take(path.name, found)
        # ⟦only after the commit|||chỉ sau khi đã commit⟧
        move(path, home / "done")
    return refused
`;
export const BANK = `
"""⟦Edge: what the drivers have paid in, from the bank.|||Rìa: tiền tài xế đã nộp, lấy từ ngân hàng.⟧"""

import time
from collections.abc import Callable
from datetime import date
from typing import Annotated

import httpx
from pydantic import BaseModel, Field, ValidationError

from codcheck.check import Deposit

WAITS = (1, 5, 25)


class BankError(Exception):
    pass


class Item(BaseModel):
    driver: str
    amount: Annotated[int, Field(gt=0)]


class Page(BaseModel):
    items: list[Item]
    total: int
    next: int | None


def get(
    http: httpx.Client, params: dict[str, str], sleep: Callable[[float], None]
) -> Page:
    """⟦a night job has time: four tries, because nobody is there to try again|||việc chạy đêm có thời gian: thử bốn lần, vì không có ai ngồi đó bấm lại⟧"""
    problem = ""
    for wait in (*WAITS, None):
        try:
            answer = http.get("/deposits", params=params)
            if answer.status_code < 500 and answer.status_code != 429:
                return Page.model_validate_json(answer.raise_for_status().content)
            problem = f"status {answer.status_code}"
        except httpx.TransportError as e:
            problem = type(e).__name__
        except httpx.HTTPStatusError as e:
            raise BankError(f"status {e.response.status_code}") from e
        except ValidationError as e:
            raise BankError("unexpected answer") from e
        if wait is not None:
            sleep(wait)
    raise BankError(f"{problem}, four times")


def deposits(
    http: httpx.Client, day: date, sleep: Callable[[float], None] = time.sleep
) -> list[Deposit]:
    items: list[Item] = []
    number: int | None = 1
    total = 0
    while number is not None:
        page = get(http, {"day": day.isoformat(), "page": str(number)}, sleep)
        items += page.items
        total = page.total
        if page.next is not None and page.next <= number:
            raise BankError("the pages go in a circle")
        number = page.next
    if len(items) != total:
        raise BankError(f"{len(items)} deposits instead of {total}")
    return [Deposit(item.driver.strip(), item.amount) for item in items]
`;
export const REPORT = `
"""⟦Edge: the Excel file that the office has known for years.|||Rìa: tệp Excel mà văn phòng đã quen nhiều năm.⟧"""

import os
from copy import copy
from datetime import date
from importlib.resources import files
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.worksheet.worksheet import Worksheet

from codcheck.check import Line

# ⟦the first row of the table in the template|||dòng đầu của bảng trong mẫu⟧
FIRST = 7
LOOK = ("font", "border", "fill", "alignment", "number_format")


def put(sheet: Worksheet, row: int, values: list[str | int]) -> None:
    """⟦values into a row, with the look of the first row of the table|||ghi giá trị vào một dòng, dáng vẻ theo dòng đầu của bảng⟧"""
    for column, value in enumerate(values, start=1):
        cell, model = sheet.cell(row, column, value), sheet.cell(FIRST, column)
        if isinstance(value, str):
            # ⟦“=1+1” stays a text (Lesson 5.7)|||“=1+1” vẫn là chữ (Bài 5.7)⟧
            cell.data_type = "s"
        for name in LOOK:
            setattr(cell, name, copy(getattr(model, name)))


def write(target: Path, day: date, lines: list[Line], notes: list[str]) -> Path:
    template = files("codcheck").joinpath("template.xlsx")
    with template.open("rb") as f:
        book = load_workbook(f)
    sheet, check = book["COD"], book["To check"]
    sheet["B2"] = day
    # ⟦our own sums, next to the formulas of the template|||tổng do chương trình tính, đứng cạnh công thức của mẫu⟧
    sheet["D3"] = sum(line.expected for line in lines)
    sheet["D4"] = sum(line.paid for line in lines)
    for number, x in enumerate(lines):
        cells: list[str | int] = [
            x.driver,
            x.orders,
            x.expected,
            x.paid,
            x.difference,
            x.verdict,
        ]
        put(sheet, FIRST + number, cells)
    open_points = [
        f"{x.driver}: {x.verdict}, {x.difference:+,}"
        for x in lines
        if x.verdict != "ok"
    ]
    for number, text in enumerate(notes + open_points, start=2):
        check.cell(number, 1, text).data_type = "s"
    part = target.with_name(target.name + ".part")
    book.save(part)
    try:
        os.replace(part, target)
    # ⟦Windows: somebody has it open|||Windows: có người đang mở tệp⟧
    except PermissionError:
        target = target.with_stem(target.stem + "_new")
        os.replace(part, target)
    return target
`;
export const TEMPLATE = `
"""⟦Makes the template once. In real life the office gives you the file.|||Tạo tệp mẫu một lần. Đi làm thì văn phòng đưa bạn tệp này.⟧"""

from openpyxl import Workbook
from openpyxl.styles import Border, Font, PatternFill, Side

book = Workbook()
sheet = book.active
sheet.title = "COD"
sheet["A1"] = "Cash on delivery"
sheet["A1"].font = Font(size=16, bold=True, color="7A1F1F")
for row, values in enumerate(
    [
        ("Day",),
        ("Expected", "=SUM(C7:C500)", "computed:"),
        ("Paid", "=SUM(D7:D500)", "computed:"),
    ],
    start=2,
):
    for column, value in enumerate(values, start=1):
        sheet.cell(row, column, value)
HEAD = ["Driver", "Orders", "Expected", "Paid", "Difference", "Result"]
for column, value in enumerate(HEAD, start=1):
    cell = sheet.cell(6, column, value)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = PatternFill("solid", fgColor="7A1F1F")
    model = sheet.cell(7, column)
    model.border = Border(bottom=Side(style="hair"))
    model.number_format = "#,##0" if 2 <= column <= 5 else "@"
for name in ("B3", "B4", "D3", "D4"):
    sheet[name].number_format = "#,##0"
sheet["B2"].number_format = "dd/mm/yyyy"
for letter, width in zip("ABCDEF", (16, 14, 14, 14, 14, 14), strict=True):
    sheet.column_dimensions[letter].width = width
sheet.freeze_panes = "A7"
check = book.create_sheet("To check")
check["A1"] = "Please have a look"
check["A1"].font = Font(bold=True)
check.column_dimensions["A"].width = 60
book.save("src/codcheck/template.xlsx")
`;
export const MAIL = `
"""⟦Edge: mails that go out.|||Rìa: thư gửi đi.⟧"""

import os
import smtplib
import ssl
from email.message import EmailMessage
from pathlib import Path


def build(
    sender: str,
    to: list[str],
    subject: str,
    text: str,
    attached: Path | None = None,
) -> EmailMessage:
    mail = EmailMessage()
    mail["From"], mail["To"], mail["Subject"] = sender, ", ".join(to), subject
    mail.set_content(text)
    if attached:
        mail.add_attachment(
            attached.read_bytes(),
            maintype="application",
            subtype="vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename=attached.name,
        )
    return mail


def send(mail: EmailMessage, smtp: str, outbox: Path) -> list[str]:
    """⟦returns the addresses that were refused; if all are refused, it raises|||trả về các địa chỉ bị từ chối; mọi địa chỉ đều bị từ chối thì ném lỗi⟧"""
    if not smtp:
        # ⟦without a mail server the mail becomes a file: for practice and tests|||không có máy chủ thư thì thư thành một tệp: để tập và để test⟧
        outbox.mkdir(exist_ok=True)
        number = len(list(outbox.iterdir())) + 1
        (outbox / f"{number:03}.eml").write_bytes(mail.as_bytes())
        return []
    with smtplib.SMTP(smtp, 587, timeout=30) as server:
        # ⟦without a context the certificate would not be checked|||không đưa context thì chứng chỉ không được kiểm⟧
        server.starttls(context=ssl.create_default_context())
        server.login(os.environ["COD_MAIL_USER"], os.environ["COD_MAIL_PASSWORD"])
        return sorted(server.send_message(mail))
`;
export const CONFIG = `
"""⟦codcheck.toml: everything that may be different on another computer.|||codcheck.toml: mọi thứ có thể khác đi trên máy khác.⟧"""

import tomllib
from pathlib import Path

from pydantic import BaseModel, ConfigDict


class Config(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)
    home: Path
    inbox: Path = Path("in")
    branches: set[str]
    bank_url: str
    mail_from: str
    report_to: list[str]
    alarm_to: list[str]
    smtp: str = ""
    heartbeat_url: str = ""
    days: int = 3


def load(path: Path) -> Config:
    config = Config.model_validate(tomllib.loads(path.read_text(encoding="utf-8")))
    # ⟦a relative home means: relative to this file, not to the current folder|||home tương đối nghĩa là: tính từ tệp này, không phải từ thư mục đang đứng⟧
    home = path.resolve().parent / config.home
    return config.model_copy(update={"home": home})
`;
export const APP = `
"""⟦One morning: collect, compare, write, send what is new.|||Một buổi sáng: gom, so, ghi, gửi những gì mới.⟧"""

import hashlib
import logging
import sqlite3
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import date, timedelta
from pathlib import Path

import httpx

from codcheck import bank, inbox, mail, report
from codcheck.check import reconcile
from codcheck.config import Config
from codcheck.state import State

log = logging.getLogger(__name__)


class Busy(Exception):
    pass


@contextmanager
def only_one(path: Path) -> Iterator[None]:
    """⟦a lock that disappears with the program, even if it crashes|||khoá tự mất cùng chương trình, kể cả khi nó chết ngang⟧"""
    db = sqlite3.connect(path, timeout=0, autocommit=True)
    try:
        db.execute("BEGIN EXCLUSIVE")
    except sqlite3.OperationalError as e:
        db.close()
        raise Busy("another run is still going on") from e
    try:
        yield
    finally:
        db.close()


def one_day(
    config: Config,
    state: State,
    http: httpx.Client,
    day: date,
    sleep: Callable[[float], None],
) -> list[str]:
    """⟦sends a report if it says something else than the last mail of this day|||gửi báo cáo nếu nó nói khác lá thư gần nhất của ngày đó⟧"""
    lines, notes = reconcile(state.orders(day), bank.deposits(http, day, sleep))
    versions = state.versions(day)
    notes += [
        f"no file from {b}" for b in sorted(config.branches - versions.keys())
    ]
    notes += [
        f"{b} changed its file, version {n}" for b, n in versions.items() if n > 1
    ]
    digest = hashlib.sha256(repr((lines, notes)).encode()).hexdigest()
    if state.last_sent(day) == digest:
        log.info("%s nothing new", day)
        state.close_day(day, digest)
        return []
    folder = config.home / "reports"
    folder.mkdir(exist_ok=True)
    path = report.write(folder / f"COD_{day}.xlsx", day, lines, notes)
    wrong = sum(line.verdict != "ok" for line in lines)
    text = f"{len(lines)} drivers, {wrong} to check, {len(notes)} notes.\\n"
    subject = f"COD {day}: {wrong + len(notes)} to check"
    message = mail.build(config.mail_from, config.report_to, subject, text, path)
    refused = mail.send(message, config.smtp, config.home / "outbox")
    # ⟦after sending: rather twice than never|||sau khi gửi: thà hai lần còn hơn không lần nào⟧
    state.close_day(day, digest)
    log.info("%s sent", day)
    return [f"{day}: the mail to {name} was refused" for name in refused]


def morning(
    config: Config,
    state: State,
    http: httpx.Client,
    today: date,
    sleep: Callable[[float], None],
    settle: float = 60,
) -> list[str]:
    """⟦returns what went wrong; an empty list is a good morning|||trả về những gì hỏng; danh sách rỗng là một buổi sáng tốt⟧"""
    problems = inbox.collect(
        config.home / config.inbox,
        config.home,
        state,
        config.branches,
        today,
        settle,
    )
    # ⟦yesterday always, also if nobody has sent anything|||hôm qua thì luôn có, kể cả khi không ai gửi gì⟧
    for day in sorted(state.days(config.days) | {today - timedelta(days=1)}):
        try:
            problems += one_day(config, state, http, day, sleep)
        except bank.BankError as e:
            log.error("%s bank: %s", day, e)
            problems.append(f"{day}: bank: {e}")
    return problems
`;
export const CLI = `
"""⟦The command line: configuration in, exit code out.|||Dòng lệnh: cấu hình đi vào, mã thoát đi ra.⟧"""

import argparse
import logging
import os
import sys
import time
from datetime import UTC, date, datetime, timedelta
from logging.handlers import RotatingFileHandler
from pathlib import Path
from zoneinfo import ZoneInfo

import httpx

from codcheck import bank, mail
from codcheck.app import Busy, morning, only_one
from codcheck.config import Config, load
from codcheck.state import State

log = logging.getLogger("codcheck")
VIETNAM = ZoneInfo("Asia/Ho_Chi_Minh")


def start_log(home: Path) -> None:
    file = RotatingFileHandler(
        home / "codcheck.log", maxBytes=1_000_000, backupCount=5, encoding="utf-8"
    )
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=[file, logging.StreamHandler()],
        force=True,
    )
    logging.getLogger("httpx").setLevel(logging.WARNING)


def client(config: Config) -> httpx.Client:
    key = os.environ.get("COD_BANK_KEY", "")
    return httpx.Client(
        base_url=config.bank_url, timeout=20, headers={"X-Api-Key": key}
    )


def do_run(config: Config, today: date, settle: float) -> int:
    start_log(config.home)
    begin = datetime.now(UTC).isoformat(timespec="seconds")
    try:
        with (
            only_one(config.home / "lock.db"),
            State(config.home / "state.db") as state,
            client(config) as http,
        ):
            problems = morning(config, state, http, today, time.sleep, settle)
            code = 1 if problems else 0
            state.add_run(begin, code, "; ".join(problems))
    except Busy as e:
        log.warning("%s", e)
        return 0
    except Exception as e:
        log.exception("stopped")
        problems, code = [f"{type(e).__name__}: {e}"], 2
    try:
        if problems:
            text = "\\n".join(problems) + "\\n"
            alarm = mail.build(
                config.mail_from, config.alarm_to, "codcheck needs help", text
            )
            mail.send(alarm, config.smtp, config.home / "outbox")
        elif config.heartbeat_url:
            httpx.get(config.heartbeat_url, timeout=10).raise_for_status()
    except Exception as e:
        # ⟦only the kind of error: the address of the heartbeat is a secret|||chỉ ghi loại lỗi: địa chỉ nhịp tim là bí mật⟧
        log.error("could not report: %s", type(e).__name__)
    log.info("finished with code %d", code)
    return code


def do_status(config: Config) -> int:
    """⟦for people and for a second program: 0 only if all is well|||cho người và cho chương trình khác: chỉ ra 0 khi mọi thứ ổn⟧"""
    with State(config.home / "state.db") as state:
        last = state.last_good_run()
    if last is None:
        print("no good run yet")
        return 1
    age = datetime.now(UTC) - datetime.fromisoformat(last)
    hours = age.total_seconds() / 3600
    waiting = len(list((config.home / config.inbox).glob("*")))
    refused = len(list((config.home / "failed").glob("*.txt")))
    print(f"last good run {hours:.0f} h ago, {waiting} waiting, {refused} refused")
    return 0 if age < timedelta(hours=26) else 1


def do_doctor(config: Config) -> int:
    """⟦everything that a new computer can lack|||mọi thứ một máy mới có thể thiếu⟧"""
    good = True
    names = ["COD_BANK_KEY"]
    if config.smtp:
        names += ["COD_MAIL_USER", "COD_MAIL_PASSWORD"]
    for name in names:
        found = bool(os.environ.get(name))
        print(f"{'ok     ' if found else 'MISSING'} variable {name}")
        good = good and found
    try:
        (config.home / "probe").write_text("x", encoding="utf-8")
        (config.home / "probe").unlink()
        print(f"ok      can write to {config.home.name}/")
    except OSError as e:
        print(f"MISSING folder: {e}")
        good = False
    try:
        with client(config) as http:
            bank.deposits(http, date(2026, 1, 1))
        print("ok      the bank answers")
    except bank.BankError as e:
        print(f"MISSING bank: {e}")
        good = False
    return 0 if good else 1


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="codcheck", description=__doc__)
    parser.add_argument("command", choices=["run", "status", "doctor"])
    parser.add_argument("--config", type=Path, default=Path("codcheck.toml"))
    parser.add_argument(
        "--today", type=date.fromisoformat, help="repeat an old day"
    )
    parser.add_argument("--settle", type=float, default=60, metavar="SECONDS")
    args = parser.parse_args(argv)
    try:
        config = load(args.config)
        config.home.mkdir(parents=True, exist_ok=True)
    except (OSError, ValueError) as e:
        print(f"codcheck: {args.config}: {e}", file=sys.stderr)
        return 3
    if args.command == "status":
        return do_status(config)
    if args.command == "doctor":
        return do_doctor(config)
    today = args.today or datetime.now(VIETNAM).date()
    return do_run(config, today, args.settle)


def run() -> None:
    sys.exit(main())
`;
export const TEST_INBOX = `
import os
import time
from datetime import date
from email.message import EmailMessage

import pytest

from codcheck.inbox import collect
from codcheck.state import State

HEAD = "code;driver;cod;state\\n"
DAY = date(2026, 12, 22)


@pytest.fixture
def state(tmp_path):
    with State(tmp_path / "state.db") as state:
        yield state


@pytest.fixture
def arrive(tmp_path, state):
    """⟦a file arrives and the program runs|||một tệp tới và chương trình chạy⟧"""

    def arrive(name, data, settle=0):
        (tmp_path / "in").mkdir(exist_ok=True)
        data = data if isinstance(data, bytes) else data.encode()
        (tmp_path / "in" / name).write_bytes(data)
        return collect(tmp_path / "in", tmp_path, state, {"HN", "DN"}, DAY, settle)

    return arrive


def names(folder):
    return sorted(p.name for p in folder.iterdir()) if folder.exists() else []


def test_a_good_file(arrive, state, tmp_path):
    text = HEAD + "SM-1; An ;120.000;delivered\\nSM-2;An;0;returned\\n"
    assert arrive("HN_2026-12-22.csv", text) == []
    assert state.versions(DAY) == {"HN": 1}
    assert [(o.driver, o.cod) for o in state.orders(DAY)] == [
        ("An", 120_000),
        ("An", 0),
    ]
    assert (names(tmp_path / "in"), names(tmp_path / "done")) == (
        [],
        ["HN_2026-12-22.csv"],
    )


def test_a_correction_replaces_the_first_file(arrive, state):
    arrive("HN_2026-12-22.csv", HEAD + "SM-1;An;5;delivered\\nSM-2;An;6;delivered\\n")
    arrive("DN_2026-12-22.csv", HEAD + "SM-9;Chi;9;delivered\\n")
    arrive("HN_2026-12-22 (1).csv", HEAD + "SM-1;An;7;delivered\\n")
    assert [(o.code, o.cod) for o in state.orders(DAY)] == [
        ("SM-9", 9),
        ("SM-1", 7),
    ]


def test_the_newest_arrival_always_counts(arrive, state, tmp_path):
    first = HEAD + "SM-1;An;5;delivered\\n"
    for text in (first, first, first.replace(";5;", ";7;"), first):
        assert arrive("HN_2026-12-22.csv", text) == []
    assert state.orders(DAY)[0].cod == 5
    # ⟦the same content twice in a row is no new version|||hai lần liền cùng nội dung thì không phải phiên bản mới⟧
    assert state.versions(DAY) == {"HN": 3}
    assert "HN_2026-12-22-4.csv" in names(tmp_path / "done")


def test_other_line_ends(arrive, state):
    text = HEAD + "SM-1;An;5;delivered\\nSM-2;An;6;delivered\\n"
    assert arrive("HN_2026-12-22.csv", text.replace("\\n", "\\r")) == []
    assert [o.cod for o in state.orders(DAY)] == [5, 6]


def test_the_reason_names_the_line(arrive):
    [reason] = arrive(
        "HN_2026-12-22.csv", HEAD + "SM-1;An;5;delivered\\n\\nx;An;5;open\\n"
    )
    assert reason.startswith("HN_2026-12-22.csv, line 4: ('code',)")


@pytest.mark.parametrize(
    "cod", ["120.00", "12.0", "1_000", "0.500", "1.00.000", "１２"]
)
def test_unclear_amounts_are_refused(cod, arrive):
    [reason] = arrive("HN_2026-12-22.csv", HEAD + f"SM-1;An;{cod};delivered\\n")
    assert "line 2: ('cod',)" in reason


@pytest.mark.parametrize(
    ("name", "rows"),
    [
        ("HN_2026-12-22.csv", "SM-1;An;5;delivered\\nSM-2;An;12.5;delivered\\n"),
        ("HN_2026-12-22.csv", "SM-1;An;5;lost\\n"),
        ("HN_2026-12-22.csv", "SM-1;;5;delivered\\n"),
        ("HN_2026-12-22.csv", "SM-1;An;-5;delivered\\n"),
        ("HN_2026-12-22.csv", "SM-1;An;5;delivered\\nSM-1;An;5;delivered\\n"),
        ("HN_2026-12-22.csv", "SM-1;An;5;delivered;?\\n"),
        ("HN_2026-12-22.csv", ""),
        ("HN_2026-02-30.csv", "SM-1;An;5;delivered\\n"),
        ("HN_2027-12-22.csv", "SM-1;An;5;delivered\\n"),
        ("HN_2026-12-22.csv", 'SM-1;An;5;delivered\\n"' + "x" * 200_000),
        ("XX_2026-12-22.csv", "SM-1;An;5;delivered\\n"),
        ("orders.csv", "SM-1;An;5;delivered\\n"),
    ],
)
def test_a_bad_file_is_refused_completely(name, rows, arrive, state, tmp_path):
    [reason] = arrive(name, HEAD + rows)
    assert name.split(".")[0] in reason
    assert state.ask("SELECT * FROM orders") == []
    assert names(tmp_path / "failed") == [name, name + ".txt"]


def test_a_file_that_is_still_growing_stays(arrive, tmp_path):
    assert arrive("HN_2026-12-22.csv", HEAD, settle=60) == []
    # ⟦HN is old enough now, and empty|||giờ HN đã đủ cũ, và nó trống⟧
    assert arrive("~$HN.xlsx", b"") != []
    assert names(tmp_path / "in") == ["~$HN.xlsx"]


def test_two_versions_in_one_morning(arrive, state, tmp_path):
    name = "HN_2026-12-22 (1).csv"
    arrive(name, HEAD + "SM-1;An;7;delivered\\n", settle=60)
    first = tmp_path / "in" / "HN_2026-12-22.csv"
    first.write_text("\\ufeff" + HEAD + "SM-1;An;5;delivered\\n", encoding="utf-8")
    os.utime(first, (time.time() - 100, time.time() - 100))
    assert collect(tmp_path / "in", tmp_path, state, {"HN"}, DAY, settle=0) == []
    assert state.orders(DAY)[0].cod == 7


def test_which_days_to_look_at(arrive, state):
    for day in ("20", "19", "21", "22"):
        arrive(f"HN_2026-12-{day}.csv", HEAD + "SM-1;An;5;delivered\\n")
    for day in state.days(9):
        state.close_day(day, "x")
    assert state.days(2) == {DAY, date(2026, 12, 21)}
    # ⟦a correction for an older day brings this day back|||tệp sửa cho ngày cũ đưa ngày đó trở lại⟧
    arrive("HN_2026-12-19.csv", HEAD + "SM-1;An;6;delivered\\n")
    assert state.days(2) == {DAY, date(2026, 12, 21), date(2026, 12, 19)}
    state.close_day(date(2026, 12, 19), "y")
    assert state.days(1) == {DAY}


def test_tables_out_of_a_mail(arrive, state):
    mail = EmailMessage()
    mail["Subject"] = "Đơn hôm qua"
    mail.set_content("See the attachments")
    for name, row in (
        ("HN_2026-12-22.csv", "SM-1;An;5;delivered"),
        ("DN_2026-12-22.csv", "SM-9;Chi;9;delivered"),
        # ⟦attached twice|||đính kèm hai lần⟧
        ("DN_2026-12-22.csv", "SM-9;Chi;9;delivered"),
    ):
        mail.add_attachment(
            (HEAD + row).encode(),
            maintype="application",
            subtype="octet-stream",
            filename=name,
        )
    mail.add_attachment(
        b"GIF", maintype="image", subtype="gif", filename="logo.gif"
    )
    assert arrive("mail.eml", mail.as_bytes()) == []
    assert state.versions(DAY) == {"HN": 1, "DN": 1}


def test_a_mail_without_a_table(arrive):
    mail = EmailMessage()
    mail.set_content("The file comes tomorrow")
    assert arrive("mail.eml", mail.as_bytes()) == ["mail.eml: no table inside"]
`;
export const TEST_BANK = `
from datetime import date

import httpx
import pytest

from codcheck.bank import BankError, deposits
from codcheck.check import Deposit

DAY = date(2026, 12, 22)


def page(*items, total=None, next=None):
    rows = [{"driver": name, "amount": amount} for name, amount in items]
    total = len(rows) if total is None else total
    return httpx.Response(200, json={"items": rows, "total": total, "next": next})


@pytest.fixture
def ask():
    """⟦the bank gives these answers one after the other|||ngân hàng lần lượt đưa ra các câu trả lời này⟧"""

    def ask(*answers):
        rest, waits, asked = list(answers), [], []

        def server(request):
            asked.append(dict(request.url.params))
            answer = rest.pop(0)
            if isinstance(answer, Exception):
                raise answer
            return answer

        http = httpx.Client(
            transport=httpx.MockTransport(server), base_url="https://bank.example"
        )
        with http:
            try:
                return deposits(http, DAY, waits.append), waits, asked
            except BankError as e:
                return str(e), waits, asked

    return ask


def test_all_pages(ask):
    found, waits, asked = ask(
        page(("An ", 60), total=2, next=2), page(("An", 40), total=2)
    )
    assert (found, waits) == ([Deposit("An", 60), Deposit("An", 40)], [])
    assert asked[1] == {"day": "2026-12-22", "page": "2"}


def test_it_tries_again(ask):
    found, waits, _ = ask(
        httpx.Response(503), httpx.ConnectError("no"), httpx.Response(429), page()
    )
    assert (found, waits) == ([], [1, 5, 25])


@pytest.mark.parametrize(
    ("answers", "message", "tries"),
    [
        ([httpx.Response(503)] * 4, "status 503, four times", 4),
        ([httpx.Response(401)], "status 401", 1),
        ([httpx.Response(200, text="<h1>Sorry</h1>")], "unexpected answer", 1),
        ([page(("An", 1), total=2)], "1 deposits instead of 2", 1),
        ([page(("An", 1), total=1, next=1)], "the pages go in a circle", 1),
    ],
)
def test_when_it_gives_up(answers, message, tries, ask):
    found, _, asked = ask(*answers)
    assert (found, len(asked)) == (message, tries)
`;
export const TEST_REPORT = `
from datetime import date

import pytest
from openpyxl import load_workbook

from codcheck import report
from codcheck.check import Line

LINES = [Line("An", 3, 300, 300), Line("=1+1", 2, 200, 150)]


@pytest.fixture
def book(tmp_path):
    path = report.write(
        tmp_path / "r.xlsx", date(2026, 12, 22), LINES, ["no file from HUE"]
    )
    assert [p.name for p in tmp_path.iterdir()] == ["r.xlsx"]
    return load_workbook(path)


def test_the_form_is_kept(book):
    sheet = book["COD"]
    assert (sheet["A1"].value, sheet["A1"].font.size) == ("Cash on delivery", 16)
    assert sheet["B2"].value.date() == date(2026, 12, 22)
    assert sheet["B3"].value == "=SUM(C7:C500)"
    assert sheet["C8"].number_format == sheet["C7"].number_format == "#,##0"


def test_rows_and_sums(book):
    sheet = book["COD"]
    rows = [[cell.value for cell in row] for row in sheet["A7:F8"]]
    assert rows == [
        ["An", 3, 300, 300, 0, "ok"],
        ["=1+1", 2, 200, 150, -50, "short"],
    ]
    assert (sheet["D3"].value, sheet["D4"].value) == (500, 450)
    assert sheet["A8"].data_type == "s"


def test_what_a_person_must_see(book):
    cells = book["To check"]["A"][1:]
    assert {cell.data_type for cell in cells} == {"s"}
    texts = [cell.value for cell in cells]
    assert texts == ["no file from HUE", "=1+1: short, -50"]


def test_windows_with_the_file_open(tmp_path, monkeypatch):
    real = report.os.replace

    def replace(a, b):
        if b.name == "r.xlsx":
            raise PermissionError
        real(a, b)

    monkeypatch.setattr(report.os, "replace", replace)
    path = report.write(tmp_path / "r.xlsx", date(2026, 12, 22), LINES, [])
    assert path.name == "r_new.xlsx"
    assert path.exists()
`;
export const TEST_APP = `
import email
from datetime import date
from email import policy

import httpx
import pytest

from codcheck import app, cli
from codcheck.config import Config
from codcheck.state import State

TODAY = date(2026, 12, 23)
HEAD = "code;driver;cod;state\\n"


class World:
    """⟦a folder, a bank and a clock that belong to the test|||thư mục, ngân hàng và đồng hồ của riêng test⟧"""

    def __init__(self, home):
        self.home, self.paid, self.status = home, {"An": 100}, 200
        self.config = Config(
            home=home,
            branches={"HN", "DN"},
            bank_url="https://bank.example",
            mail_from="robot@saomai.example",
            report_to=["hoa@saomai.example"],
            alarm_to=["admin@saomai.example"],
        )

    def bank(self, request):
        items = []
        if request.url.params["day"] == "2026-12-22":
            items = [{"driver": k, "amount": v} for k, v in self.paid.items()]
        body = {"items": items, "total": len(items), "next": None}
        return httpx.Response(self.status, json=body)

    def file(self, name, rows):
        (self.home / "in").mkdir(exist_ok=True)
        (self.home / "in" / name).write_text(HEAD + rows, encoding="utf-8")

    def morning(self, today=TODAY):
        http = httpx.Client(
            transport=httpx.MockTransport(self.bank), base_url=self.config.bank_url
        )
        with http, State(self.home / "state.db") as state:
            return app.morning(self.config, state, http, today, lambda s: None, 0)

    def mails(self):
        folder = self.home / "outbox"
        paths = sorted(folder.iterdir()) if folder.exists() else []
        return [
            email.message_from_bytes(p.read_bytes(), policy=policy.default)[
                "Subject"
            ]
            for p in paths
        ]


@pytest.fixture
def world(tmp_path):
    return World(tmp_path)


def both(world):
    world.file("HN_2026-12-22.csv", "SM-1;An;100;delivered\\n")
    world.file("DN_2026-12-22.csv", "SM-9;Chi;0;delivered\\n")


def test_a_good_morning_and_a_second_run(world):
    both(world)
    assert (world.morning(), world.morning()) == ([], [])
    assert world.mails() == ["COD 2026-12-22: 0 to check"]
    assert (world.home / "reports" / "COD_2026-12-22.xlsx").exists()


def test_late_news_is_sent_once(world):
    world.file("HN_2026-12-22.csv", "SM-1;An;100;delivered\\n")
    world.morning()
    world.file("DN_2026-12-22.csv", "SM-9;Chi;50;delivered\\n")
    world.morning()
    world.paid["Chi"] = 50
    world.morning(date(2026, 12, 24))
    world.morning(date(2026, 12, 24))
    assert world.mails() == [
        "COD 2026-12-22: 1 to check",
        "COD 2026-12-22: 1 to check",
        "COD 2026-12-22: 0 to check",
        "COD 2026-12-23: 2 to check",
    ]


def test_the_last_mail_is_always_right(world):
    both(world)
    for paid in (100, 60, 100, 100):
        world.paid["An"] = paid
        world.morning()
    assert [subject[-10:] for subject in world.mails()] == [
        "0 to check",
        "1 to check",
        "0 to check",
    ]


def test_a_correction_for_an_old_day_is_sent(world):
    both(world)
    world.morning()
    for day in ("23", "24", "25"):
        world.file(f"HN_2026-12-{day}.csv", "SM-5;An;0;delivered\\n")
    world.morning(date(2026, 12, 26))
    before = len(world.mails())
    world.file("HN_2026-12-22 (1).csv", "SM-1;An;90;delivered\\n")
    world.morning(date(2026, 12, 26))
    # ⟦An has paid too much, and HN has changed its file|||An nộp dư, và HN đã đổi tệp⟧
    assert world.mails()[before:] == ["COD 2026-12-22: 2 to check"]


class Smtp:
    """⟦a mail server that knows only Hoa|||máy chủ thư chỉ biết chị Hoa⟧"""

    def __init__(self, *args, **options):
        assert options["timeout"] > 0

    def __enter__(self):
        return self

    def __exit__(self, *error):
        pass

    def starttls(self, context):
        assert context.check_hostname

    def login(self, user, password):
        assert (user, password) == ("robot", "secret")

    def send_message(self, mail):
        names = [name.strip() for name in mail["To"].split(",")]
        return {name: (550, b"unknown") for name in names if "hoa" not in name}


def test_one_refused_address_is_a_problem(world, monkeypatch):
    both(world)
    monkeypatch.setattr(app.mail.smtplib, "SMTP", Smtp)
    monkeypatch.setenv("COD_MAIL_USER", "robot")
    monkeypatch.setenv("COD_MAIL_PASSWORD", "secret")
    to = ["hoa@saomai.example", "boss@saomai.example"]
    change = {"smtp": "smtp.example", "report_to": to}
    world.config = world.config.model_copy(update=change)
    reason = "2026-12-22: the mail to boss@saomai.example was refused"
    assert world.morning() == [reason]


def test_silence_is_reported(world):
    world.paid = {}
    assert world.morning() == []
    assert world.mails() == ["COD 2026-12-22: 2 to check"]


def test_no_bank_no_report(world):
    both(world)
    world.status = 503
    assert world.morning() == ["2026-12-22: bank: status 503, four times"]
    assert world.mails() == []
    world.status = 200
    assert world.morning() == []
    assert len(world.mails()) == 1


def test_a_mail_that_was_not_sent_comes_next_time(world, monkeypatch):
    both(world)
    with monkeypatch.context() as m:
        m.setattr(app.mail, "send", lambda *a: 1 / 0)
        with pytest.raises(ZeroDivisionError):
            world.morning()
    world.morning()
    assert len(world.mails()) == 1


def test_only_one_at_a_time(tmp_path):
    with app.only_one(tmp_path / "lock.db"):
        with pytest.raises(app.Busy), app.only_one(tmp_path / "lock.db"):
            pass
    with app.only_one(tmp_path / "lock.db"):
        pass


@pytest.fixture
def command(tmp_path, world, monkeypatch, capsys):
    """⟦the whole program, with the false bank|||cả chương trình, với ngân hàng giả⟧"""
    (tmp_path / "c.toml").write_text(
        'home = "data"\\nbranches = ["HN"]\\nbank_url = "https://bank.example"\\n'
        'mail_from = "r@x.example"\\nreport_to = ["h@x.example"]\\n'
        'alarm_to = ["a@x.example"]\\n',
        encoding="utf-8",
    )
    monkeypatch.setattr(
        cli,
        "client",
        lambda config: httpx.Client(
            transport=httpx.MockTransport(world.bank), base_url=config.bank_url
        ),
    )
    monkeypatch.setattr(cli.time, "sleep", lambda s: None)
    monkeypatch.setenv("COD_BANK_KEY", "x")
    world.home = tmp_path / "data"

    def command(*words):
        code = cli.main([*words, "--config", str(tmp_path / "c.toml")])
        return code, capsys.readouterr().out

    return command


def test_status_before_and_after(command):
    assert command("status") == (1, "no good run yet\\n")
    assert command("run")[0] == 0
    assert command("status")[0] == 0


def test_a_good_run_long_ago_is_no_comfort(command, world):
    world.home.mkdir()
    with State(world.home / "state.db") as state:
        state.add_run("2026-01-01T00:00:00+00:00", 0, "")
    assert command("status")[0] == 1


def test_a_crash_reaches_the_admin(command, world, monkeypatch):
    monkeypatch.setattr(app.report, "write", lambda *a: 1 / 0)
    assert command("run")[0] == 2
    assert world.mails() == ["codcheck needs help"]


def test_the_heartbeat_beats_only_after_a_good_run(
    command, world, monkeypatch, tmp_path
):
    called = []
    request = httpx.Request("GET", "https://beat.example/secret")

    def get(url, **options):
        called.append(url)
        return httpx.Response(404, request=request)

    monkeypatch.setattr(cli.httpx, "get", get)
    with (tmp_path / "c.toml").open("a", encoding="utf-8") as f:
        f.write('heartbeat_url = "https://beat.example/secret"\\n')
    world.status = 503
    assert (command("run")[0], called) == (1, [])
    world.status = 200
    assert (command("run")[0], len(called)) == (0, 1)
    assert "secret" not in (world.home / "codcheck.log").read_text(encoding="utf-8")


def test_trouble_reaches_the_admin(command, world):
    world.status = 503
    assert command("run")[0] == 1
    assert world.mails() == ["codcheck needs help"]
    assert command("status")[0] == 1


def test_doctor(command, world, monkeypatch):
    assert command("doctor")[0] == 0
    world.status = 401
    code, out = command("doctor")
    assert (code, "MISSING bank: status 401" in out) == (1, True)
    world.status = 200
    monkeypatch.delenv("COD_BANK_KEY")
    code, out = command("doctor")
    assert (code, "MISSING variable COD_BANK_KEY" in out) == (1, True)


def test_a_wrong_configuration(command, tmp_path):
    with (tmp_path / "c.toml").open("a", encoding="utf-8") as f:
        f.write('branchs = ["DN"]\\n')
    assert command("run")[0] == 3
`;
export const BANK_GIA = `
"""⟦A bank for practising. Alone it runs until Ctrl+C; with a command behind it,
it runs as long as this command.|||Ngân hàng để tập. Chạy một mình thì chạy tới khi bấm Ctrl+C; có lệnh phía sau
thì chạy tới khi lệnh đó xong.⟧"""

import json
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

PAID = {
    "2026-12-22": [
        ("An", 300_000),
        ("Binh", 150_000),
        ("Chi", 200_000),
        ("Chi", 80_000),
        ("Dung", 90_000),
    ]
}


class Bank(BaseHTTPRequestHandler):
    # ⟦the first call meets a busy bank|||lời gọi đầu gặp lúc ngân hàng đang bận⟧
    busy = 1

    def do_GET(self) -> None:
        query = parse_qs(urlsplit(self.path).query)
        page = int(query.get("page", ["1"])[0])
        rows = PAID.get(query["day"][0], [])
        items = [
            {"driver": d, "amount": a} for d, a in rows[page * 2 - 2 : page * 2]
        ]
        following = page + 1 if page * 2 < len(rows) else None
        body = {"items": items, "total": len(rows), "next": following}
        if self.headers.get("X-Api-Key") != "practice":
            self.reply(401, {})
        elif Bank.busy:
            Bank.busy -= 1
            self.reply(503, {})
        else:
            self.reply(200, body)

    def reply(self, status: int, body: dict) -> None:
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args: object) -> None:
        pass


server = ThreadingHTTPServer(("127.0.0.1", 8765), Bank)
if len(sys.argv) == 1:
    server.serve_forever()
threading.Thread(target=server.serve_forever, daemon=True).start()
sys.exit(subprocess.run(sys.argv[1:]).returncode)
`;
export const DAY = `
"""⟦What lies in the inbox on the morning of 23 December.|||Những gì nằm trong hộp thư đến sáng 23/12.⟧"""

import os
import time
from email.message import EmailMessage
from pathlib import Path

HEAD = "code;driver;cod;state\\n"
HN = """SM-101;An;120.000;delivered
SM-102;An;180000;delivered
SM-103;Binh;200000;delivered
SM-104;Binh;90000;returned
"""
DN = """SM-201;Chi;250000;delivered
SM-202;Chi;30000;delivered
"""
HUE = "SM-301;Dung;95000;delivered\\n"

folder = Path("data/in")
folder.mkdir(parents=True, exist_ok=True)
(folder / "HN_2026-12-22.csv").write_text(HEAD + HN, encoding="utf-8")
(folder / "DN_2026-12-22.csv").write_text(HEAD + DN, encoding="utf-8")
(folder / "price list.csv").write_text("a;b\\n", encoding="utf-8")
mail = EmailMessage()
mail["From"], mail["Subject"] = "hue@saomai.example", "Đơn hôm qua"
mail.set_content("The file is attached.")
mail.add_attachment(
    (HEAD + HUE).encode(),
    maintype="text",
    subtype="csv",
    filename="HUE_2026-12-22.csv",
)
(folder / "mail.eml").write_bytes(mail.as_bytes())
# ⟦they arrived an hour ago|||chúng tới từ một giờ trước⟧
for path in folder.iterdir():
    os.utime(path, (time.time() - 3600, time.time() - 3600))
print(sorted(path.name for path in folder.iterdir()))
`;
export const CAU_HINH = `
home = "data"
# ⟦inbox = "//server/cod"   if the branches put their files on a network drive|||inbox = "//server/cod"   nếu các chi nhánh để tệp trên ổ mạng⟧
branches = ["HN", "DN", "HUE"]
bank_url = "http://127.0.0.1:8765"
mail_from = "codcheck@saomai.example"
report_to = ["hoa@saomai.example"]
alarm_to = ["it@saomai.example"]
# ⟦smtp = "smtp.example.com"   without it the mails become files in data/outbox|||smtp = "smtp.example.com"   không có dòng này thì thư thành tệp trong data/outbox⟧
# heartbeat_url = "https://..."
`;
export const README = `
# codcheck
Every morning: has the cash on delivery of the last three days been paid in?
Input: files in \`data/in\`, deposits from the bank. Output: a mail to accounting
with \`data/reports/COD_<day>.xlsx\`. Runs at 06:30, 08:00 and 10:00.

## Is it alive?
    uv run codcheck status      exit code 0: a good run in the last 26 hours
    data/codcheck.log           what happened, newest line at the bottom

## What to do when ...
| The mail or the log says            | Do this                                      |
|-------------------------------------|----------------------------------------------|
| no file from HUE                    | call Hue; drop the file into data/in; wait   |
|                                     | for the next run or start it by hand         |
| HUE changed its file, version 2     | nothing; ask if the numbers look strange     |
| '...' is not a name like HN_...csv, | look into data/failed: wrong name or wrong   |
| no table inside                     | file; rename it and put it back into data/in |
| HN_...csv, line 7: ...              | send data/failed/*.txt back to the branch    |
| this day has not come yet           | a typing mistake in the name; ask the branch |
| bank: status 401                    | the key has expired; ask the bank, change .env |
| bank: ..., four times;              | wait for the next run, then call the bank    |
| unexpected answer; 3 deposits       |                                              |
| instead of 4                        |                                              |
| the mail to ... was refused         | the address is wrong: codcheck.toml          |
| finished with code 2                | a mistake of the program: send codcheck.log  |
|                                     | to the developer                             |
| another run is still going on       | normal once; three times: restart the computer |

## By hand
    uv run --env-file .env codcheck run                       now
    uv run --env-file .env codcheck run --today 2026-12-23    as if it were that day

## A new computer
    uv sync --locked            the same versions as here
    copy codcheck.toml, .env and data/ (state.db remembers what was sent)
    uv run --env-file .env codcheck doctor

## Known limits
A driver is recognised by the exact name. Amounts are whole dong.
data/ belongs on a disk of this computer: the lock does not work reliably on a
network drive. Only the inbox may lie there: \`inbox = "//server/cod"\` in the toml.
`;
