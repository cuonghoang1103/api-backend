/** Lab cuối khoá 12.6: dữ liệu (đề cho sẵn) và lời giải tham khảo của báo cáo buổi sáng. */
export const TUAN = `
"""⟦Nine days of files from three branches, as they really arrive.|||Chín ngày tệp từ ba chi nhánh, đúng như ngoài đời chúng tới.⟧"""

import os
import random
from datetime import date, timedelta
from pathlib import Path

dice = random.Random(12)
DRIVERS = {"HN": ("An", "Binh"), "DN": ("Chi", "Dung"), "HUE": ("Giang", "Hoa")}
START, DAYS, CLOCK = date(2026, 12, 14), 9, 1_797_000_000
folder = Path("in")
folder.mkdir(exist_ok=True)


def write(name: str, rows: list[str], minute: int) -> None:
    path = folder / name
    path.write_text(
        "\\n".join(["code;driver;state;minutes", *rows]) + "\\n", encoding="utf-8"
    )
    os.utime(path, (CLOCK + minute * 60, CLOCK + minute * 60))


number = 1000
for step in range(DAYS):
    day = START + timedelta(days=step)
    for branch, drivers in DRIVERS.items():
        rows = []
        for _ in range({"HN": 20, "DN": 15, "HUE": 10}[branch]):
            number += 1
            slow = 0.35 if branch == "HN" and step == 8 else 0.1
            low, high = (121, 240) if dice.random() < slow else (20, 120)
            minutes = dice.randint(low, high)
            rows.append(f"SM-{number};{dice.choice(drivers)};delivered;{minutes}")
        if (branch, step) == ("HN", 5):
            rows += ["SM-501;An;open;", "SM-502;Binh;open;"]
        if (branch, step) == ("HN", 7):
            # ⟦the parcel of day 5|||gói hàng của ngày 5⟧
            rows += ["SM-501;An;delivered;95"]
        if (branch, step) == ("DN", 6):
            rows += ["SM-503;Chi;open;", "SM-504;Dung;delivered;two hours"]
        if (branch, step) == ("DN", 7):
            rows += ["SM-503;Chi;open;"]
        if (branch, step) == ("DN", 8):
            rows += [
                rows[0],
                "SM-505;=1+1;delivered;",
                "SM-506;Dung;open;",
                "SM-507;Dung;returned;",
            ]
        if (branch, step) == ("HUE", 8):
            # ⟦Hue has forgotten it|||Huế quên gửi⟧
            continue
        write(f"{branch}_{day}.csv", rows, step * 1440)
        # ⟦an hour later: corrected|||một giờ sau: bản sửa⟧
        if (branch, step) == ("HN", 8):
            write(f"{branch}_{day} (1).csv", rows[:-1], step * 1440 + 60)
write("price list.csv", ["1;2;3;4"], 0)
print(len(list(folder.iterdir())), "files")
`;
export const BAO_CAO = `
"""⟦The morning report. Reads the files of the last days again, every time.|||Báo cáo buổi sáng. Lần nào cũng đọc lại các tệp của những ngày gần nhất.⟧"""

import argparse
import csv
import hashlib
import io
import re
import sys
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date, timedelta
from email.message import EmailMessage
from pathlib import Path

from openpyxl import Workbook

BRANCHES = ("HN", "DN", "HUE")
STATES = ("delivered", "open", "returned")
# ⟦minutes, days, days|||phút, ngày, ngày⟧
LATE, USUAL, PATIENCE = 120, 7, 2
NAME = re.compile(r"([A-Z]+)_(\\d{4}-\\d{2}-\\d{2})(?: \\(\\d+\\))?\\.csv")
HEAD = ["code", "driver", "state", "minutes"]


@dataclass(frozen=True)
class Row:
    branch: str
    day: date
    code: str
    driver: str
    state: str
    minutes: int | None


@dataclass(frozen=True)
class Branch:
    name: str
    orders: int
    delivered: int
    # ⟦delivered, but nobody wrote down the minutes|||đã giao nhưng không ai ghi số phút⟧
    unknown: int
    late: float | None
    usual: float | None


# ---------------------------------------------------------------- ⟦edge: reading|||rìa: đọc⟧


def newest(folder: Path) -> tuple[dict[tuple[str, date], Path], list[str]]:
    """⟦for each branch and day the file that arrived last|||với mỗi chi nhánh, mỗi ngày: tệp tới sau cùng⟧"""
    files: dict[tuple[str, date], Path] = {}
    notes = []
    for path in sorted(folder.iterdir(), key=lambda p: (p.stat().st_mtime, p.name)):
        if path.name.startswith("."):
            continue
        try:
            match = NAME.fullmatch(path.name)
            if not match or match[1] not in BRANCHES:
                raise ValueError(path.name)
            files[match[1], date.fromisoformat(match[2])] = path
        except ValueError:
            # ⟦also for 30 February|||cả với ngày 30/2⟧
            notes.append(f"{path.name}: unknown name, not read")
    return files, notes


def read_rows(branch: str, day: date, path: Path) -> tuple[list[Row], list[str]]:
    """⟦each line is a row or a note; an exact repetition counts once|||mỗi dòng thành Row hoặc ghi chú; dòng lặp y hệt chỉ tính một lần⟧"""
    rows: dict[str, Row] = {}
    notes = []
    try:
        text = path.read_bytes().decode("utf-8-sig")
        reader = csv.DictReader(
            io.StringIO(text, newline=None), delimiter=";", restval=""
        )
        if reader.fieldnames != HEAD:
            raise ValueError(f"other columns than {';'.join(HEAD)}")
        for raw in reader:
            values = [str(raw[name]).strip() for name in HEAD]
            code, driver, state, minutes = values
            good = (
                None not in raw
                and re.fullmatch("SM-[0-9]+", code)
                and state in STATES
                and re.fullmatch("[0-9]*", minutes)
            )
            place = f"{path.name}, line {reader.line_num}"
            if not good:
                notes.append(f"{place}: {';'.join(values)}")
                continue
            row = Row(
                branch, day, code, driver, state, int(minutes) if minutes else None
            )
            if rows.setdefault(code, row) != row:
                notes.append(f"{place}: {code} again, different")
    except (ValueError, csv.Error) as e:
        # ⟦nothing of a file that breaks in the middle|||tệp hỏng giữa chừng thì không lấy gì⟧
        return [], [f"{path.name}: {e}"]
    return list(rows.values()), notes


# ---------------------------------------------------------------- ⟦core|||lõi⟧


def late_share(rows: Iterable[Row]) -> float | None:
    """⟦percent of the deliveries whose minutes are known|||phần trăm trong các đơn đã giao mà biết số phút⟧"""
    times = [
        row.minutes
        for row in rows
        if row.state == "delivered" and row.minutes is not None
    ]
    if not times:
        return None
    return 100 * sum(minutes > LATE for minutes in times) / len(times)


def summary(rows: list[Row], day: date) -> list[Branch]:
    result = []
    for name in BRANCHES:
        mine = [row for row in rows if row.branch == name]
        today = [row for row in mine if row.day == day]
        before = [
            row for row in mine if day - timedelta(days=USUAL) <= row.day < day
        ]
        done = [row for row in today if row.state == "delivered"]
        result.append(
            Branch(
                name,
                len(today),
                len(done),
                sum(row.minutes is None for row in done),
                late_share(today),
                late_share(before),
            )
        )
    return result


def waiting(rows: list[Row], day: date) -> list[tuple[date, str, str, str]]:
    """⟦orders that are still open today and were open two days ago already|||đơn hôm nay vẫn chưa giao mà từ hai ngày trước đã có⟧"""
    first: dict[str, Row] = {}
    last: dict[str, Row] = {}
    for row in sorted(rows, key=lambda row: row.day):
        if row.day <= day:
            first.setdefault(row.code, row)
            last[row.code] = row
    limit = day - timedelta(days=PATIENCE)
    return sorted(
        (first[code].day, code, row.branch, row.driver)
        for code, row in last.items()
        if row.state == "open" and first[code].day <= limit
    )


# ---------------------------------------------------------------- ⟦edge: writing|||rìa: ghi⟧


def share(value: float | None) -> str:
    return "-" if value is None else f"{value:.1f}%"


def write(target: Path, sheets: dict[str, Iterable[Iterable[str | int]]]) -> None:
    book = Workbook()
    del book["Sheet"]
    for title, table in sheets.items():
        sheet = book.create_sheet(title)
        for row, values in enumerate(table, start=1):
            for column, value in enumerate(values, start=1):
                cell = sheet.cell(row, column, value)
                if isinstance(value, str):
                    cell.data_type = "s"
        sheet.freeze_panes = "A2"
    part = target.with_name(target.name + ".part")
    book.save(part)
    part.replace(target)


def send_once(outbox: Path, day: date, text: str, attached: Path) -> bool:
    """⟦only if it differs from the last report that was sent for this day|||chỉ khi khác báo cáo gần nhất đã gửi cho ngày này⟧"""
    mark = hashlib.sha256(text.encode()).hexdigest()
    memory = outbox / f"morning_{day}.last"
    if memory.exists() and memory.read_text(encoding="utf-8") == mark:
        return False
    mail = EmailMessage()
    mail["To"], mail["Subject"] = "director@saomai.example", f"Morning report {day}"
    mail.set_content(text)
    mail.add_attachment(
        attached.read_bytes(),
        maintype="application",
        subtype="octet-stream",
        filename=attached.name,
    )
    number = len(list(outbox.glob(f"morning_{day}_*.eml"))) + 1
    (outbox / f"morning_{day}_{number}.eml").write_bytes(mail.as_bytes())
    # ⟦after sending: rather twice than never|||sau khi gửi: thà hai lần còn hơn không lần nào⟧
    memory.write_text(mark, encoding="utf-8")
    return True


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--day", type=date.fromisoformat, required=True)
    args = parser.parse_args(argv)
    try:
        files, notes = newest(args.folder)
    except OSError as e:
        print(f"morning: {args.folder}: {e.strerror}", file=sys.stderr)
        return 3
    rows: list[Row] = []
    for (branch, day), path in files.items():
        if day > args.day:
            continue
        # ⟦all older files, too: an order may be waiting for weeks|||cả các tệp cũ hơn: có đơn nằm chờ nhiều tuần⟧
        found, bad = read_rows(branch, day, path)
        rows += found
        if day >= args.day - timedelta(days=USUAL):
            notes += bad
    missing = [name for name in BRANCHES if (name, args.day) not in files]
    notes = [f"no file from {name}" for name in missing] + notes

    head = ["branch", "orders", "delivered", "no minutes", "late", "usual"]
    lines = [
        [b.name, b.orders, b.delivered, b.unknown, share(b.late), share(b.usual)]
        for b in summary(rows, args.day)
    ]
    open_orders = [[str(d), *rest] for d, *rest in waiting(rows, args.day)]
    text = f"Morning report for {args.day}\\n\\n"
    for line in [head, *lines]:
        text += "".join(f"{value!s:>11}" for value in line) + "\\n"
    text += f"\\nwaiting for {PATIENCE} days or more: {len(open_orders)}\\n"
    text += "".join("  " + " ".join(order) + "\\n" for order in open_orders)
    text += f"to check: {len(notes)}\\n" + "".join(f"  {note}\\n" for note in notes)
    print(text)

    target = args.folder.parent / f"morning_{args.day}.xlsx"
    outbox = args.folder.parent / "outbox"
    outbox.mkdir(exist_ok=True)
    write(
        target,
        {
            "Morning": [head, *lines],
            "Waiting": [["since", "code", "branch", "driver"], *open_orders],
            "To check": [["note"], *([note] for note in notes)],
        },
    )
    print("sent" if send_once(outbox, args.day, text, target) else "nothing new")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
`;
export const TEST_SANG = `
import os
from datetime import date

import pytest
from openpyxl import load_workbook

import morning
from morning import Row, late_share, newest, read_rows, summary, waiting

DAY = date(2026, 12, 22)


def row(day, code="SM-1", state="delivered", minutes=60, branch="HN"):
    return Row(branch, date(2026, 12, day), code, "An", state, minutes)


def test_exactly_120_minutes_is_in_time():
    assert late_share([row(22, minutes=120), row(22, minutes=121)]) == 50


def test_unknown_minutes_and_open_orders_do_not_count():
    rows = [row(22, minutes=200), row(22, minutes=None), row(22, state="open")]
    assert late_share(rows) == 100
    assert late_share(rows[1:2]) is None


def test_usual_means_the_seven_days_before():
    late = [row(14), row(15, minutes=200), row(21), row(22, minutes=200)]
    [hanoi, *_] = summary(late, DAY)
    assert (hanoi.orders, hanoi.late, hanoi.usual) == (1, 100, 50)


def test_a_branch_without_rows_has_no_share():
    assert [b.late for b in summary([row(22)], DAY)] == [0, None, None]


@pytest.mark.parametrize(
    ("rows", "expected"),
    [
        ([row(20, state="open")], 1),
        ([row(21, state="open")], 0),
        ([row(20, state="open"), row(21)], 0),
        ([row(20, state="open"), row(22, state="open")], 1),
        ([row(20, state="open"), row(23)], 1),
        ([row(22, state="open"), row(20, state="open")], 1),
    ],
)
def test_who_is_waiting(rows, expected):
    found = waiting(rows, DAY)
    assert len(found) == expected
    assert all(since == date(2026, 12, 20) for since, *_ in found)


def test_the_newest_file_wins(tmp_path):
    for name, age in (("HN_2026-12-22 (1).csv", 5), ("HN_2026-12-22.csv", 9)):
        (tmp_path / name).write_text("")
        os.utime(tmp_path / name, (1_000 - age, 1_000 - age))
    (tmp_path / "XX_2026-12-22.csv").write_text("")
    files, notes = newest(tmp_path)
    assert files["HN", DAY].name == "HN_2026-12-22 (1).csv"
    assert notes == ["XX_2026-12-22.csv: unknown name, not read"]


def test_names_that_only_look_right(tmp_path):
    for name in ("HN_2026-02-30.csv", ".DS_Store"):
        (tmp_path / name).write_text("")
    assert newest(tmp_path) == ({}, ["HN_2026-02-30.csv: unknown name, not read"])


@pytest.mark.parametrize("data", [b"\\xff\\xfeS", b'"' + b"x" * 200_000, b""])
def test_a_broken_file_is_one_note(data, tmp_path):
    path = tmp_path / "x.csv"
    path.write_bytes(data)
    rows, notes = read_rows("HN", DAY, path)
    assert (rows, len(notes)) == ([], 1)


def test_deliveries_without_minutes_are_counted():
    rows = [row(22), row(22, minutes=None), row(22, state="open", minutes=None)]
    [hanoi, *_] = summary(rows, DAY)
    assert (hanoi.orders, hanoi.delivered, hanoi.unknown) == (3, 2, 1)


def test_each_line_is_a_row_or_a_note(tmp_path):
    path = tmp_path / "x.csv"
    path.write_text(
        "code;driver;state;minutes\\n"
        "SM-1; An ;delivered;60\\nSM-1;An;delivered;60\\nSM-1;An;open;\\n"
        "SM-2;An;lost;\\n\\nSM-3;An;delivered;1.5\\nx;An;open;\\nSM-4;An;open;;?\\n",
        encoding="utf-8",
    )
    rows, notes = read_rows("HN", DAY, path)
    assert rows == [row(22)]
    assert [note.split(":")[0] for note in notes] == [
        f"x.csv, line {n}" for n in (4, 5, 7, 8, 9)
    ]
    path.write_text("a;b\\n1;2\\n")
    assert "other columns" in read_rows("HN", DAY, path)[1][0]


@pytest.fixture
def report(tmp_path, capsys):
    """⟦writes files, starts the program for a day, gives exit code and output|||ghi tệp, chạy chương trình cho một ngày, trả về mã thoát và phần in ra⟧"""
    folder = tmp_path / "in"
    folder.mkdir()

    def report(day, **files):
        for name, rows in files.items():
            path = folder / f"{name[:-2]}_2026-12-{name[-2:]}.csv"
            path.write_text("code;driver;state;minutes\\n" + rows, encoding="utf-8")
        code = morning.main([str(folder), "--day", f"2026-12-{day}"])
        return code, capsys.readouterr().out

    return report


def test_the_whole_program(report, tmp_path):
    assert report(12, HN12="SM-1;=1+1;open;\\nbad;;;\\n", DN12="", HUE12="")[0] == 0
    code, out = report(22)
    # ⟦ten days old, and still waiting|||đã mười ngày, và vẫn đang chờ⟧
    assert (code, "2026-12-12 SM-1 HN =1+1" in out) == (1, True)
    assert "no file from HUE" in out
    # ⟦an old note is no news|||ghi chú cũ không phải là tin mới⟧
    assert "HN_2026-12-12.csv" not in out
    sheet = load_workbook(tmp_path / "morning_2026-12-22.xlsx")["Waiting"]
    assert [cell.value for cell in sheet[2]] == ["2026-12-12", "SM-1", "HN", "=1+1"]
    assert sheet["D2"].data_type == "s"


def test_back_to_the_old_numbers_is_news(report):
    last = [
        report(22, HN22=f"SM-1;An;delivered;{minutes}\\n")[1].split("\\n")[-2]
        for minutes in (5, 5, 200, 5)
    ]
    assert last == ["sent", "nothing new", "sent", "sent"]


def test_no_folder(tmp_path):
    assert morning.main([str(tmp_path / "nowhere"), "--day", "2026-12-22"]) == 3
`;
