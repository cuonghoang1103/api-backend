/** Chương 6, phần cuối — 6.8 lab biến script thành công cụ, 6.9 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';

const CU = `
import csv, datetime
t = {}
for r in csv.reader(open("day.csv"), delimiter=";"):
    if r[0] == "code": continue
    try:
        t[r[1]] = t.get(r[1], 0) + int(r[2])
    except: pass
print("REPORT", datetime.datetime.now())
for c in t: print(c, t[c])
`;
const DAY = 'code;city;amount\nSM-1;HN;135000\nSM-2;DN;see mail\nSM-3;HN;45000\nSM-4;DN;20000\nSM-5;HN\n';
const LAB = chay({ id: '6-8-lab', tep: { 'day.csv': DAY, 'pyproject.toml': `
[project]
name = "dayreport"
version = "1.0.0"
description = "Totals per city from the day files"
readme = "README.md"
requires-python = ">=3.13"
dependencies = []

[project.scripts]
dayreport = "dayreport.cli:run"

[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"

[dependency-groups]
dev = ["pyright>=1.1", "ruff>=0.17"]

[tool.uv]
exclude-newer = "7 days"

[tool.pyright]
typeCheckingMode = "strict"
include = ["src"]

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP", "DTZ", "S"]
`, 'README.md': `
# dayreport
\`dayreport total FILE...\` prints the sum per city, \`--city HN\` only one.
\`dayreport check FILE...\` lists the broken rows.
Exit codes: 0 good, 1 broken rows found, 2 wrong call, 3 file not found.
Install: \`uv tool install ./dayreport-1.0.0-py3-none-any.whl\`
`, 'src/dayreport/__init__.py': '"""Totals per city from the day files."""', 'src/dayreport/cities.csv': 'HN;Hà Nội\nDN;Đà Nẵng\n', 'src/dayreport/core.py': `
from collections.abc import Iterable
from dataclasses import dataclass


@dataclass(frozen=True)
class Row:
    line: int
    city: str
    amount: str

    @property
    def is_good(self) -> bool:
        return self.amount.isdecimal()


def totals(rows: Iterable[Row]) -> dict[str, int]:
    result: dict[str, int] = {}
    for row in rows:
        if row.is_good:
            result[row.city] = result.get(row.city, 0) + int(row.amount)
    return dict(sorted(result.items()))


def report(sums: dict[str, int], names: dict[str, str]) -> list[str]:
    lines = [f"{names.get(c, c):<10}{amount:>12,}" for c, amount in sums.items()]
    return [*lines, f"{'Total':<10}{sum(sums.values()):>12,}"]
`, 'src/dayreport/cli.py': `
import argparse
import csv
import sys
from importlib.metadata import version
from importlib.resources import files
from pathlib import Path

from dayreport.core import Row, report, totals


def read(path: Path) -> list[Row]:
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f, delimiter=";", restval="")
        return [
            Row(line, row["city"].strip().upper(), row["amount"].strip())
            for line, row in enumerate(reader, start=2)
        ]


def city_names() -> dict[str, str]:
    text = files("dayreport").joinpath("cities.csv").read_text(encoding="utf-8")
    pairs = (line.split(";") for line in text.splitlines())
    return {code: name for code, name in pairs}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="dayreport")
    parser.add_argument("--version", action="version", version=version("dayreport"))
    commands = parser.add_subparsers(dest="command", required=True)
    total = commands.add_parser("total", help="sum per city")
    total.add_argument("--city", type=str.upper)
    check = commands.add_parser("check", help="list the broken rows")
    for command in (total, check):
        command.add_argument("files", nargs="+", type=Path, metavar="FILE")
    args = parser.parse_args(argv)

    try:
        tables = {path: read(path) for path in args.files}
    except FileNotFoundError as e:
        print(f"dayreport: {e.filename}: no such file", file=sys.stderr)
        return 3
    rows = [row for table in tables.values() for row in table]
    if args.command == "total":
        rows = [row for row in rows if args.city in (None, row.city)]
        broken = sum(not row.is_good for row in rows)
        if broken:
            print(f"dayreport: broken rows left out: {broken}", file=sys.stderr)
        print(*report(totals(rows), city_names()), sep="\\n")
        return 0
    broken = 0
    for path, table in tables.items():
        for row in table:
            if not row.is_good:
                broken += 1
                print(f"{path}:{row.line}: amount {row.amount!r}", file=sys.stderr)
    return 1 if broken else 0


def run() -> None:
    sys.exit(main())
` }, lenh: ['uv sync -q', 'uv run ruff check', 'uv run ruff format --check', 'uv run pyright', 'uv build --wheel -q', 'mkdir colleague', 'cp dist/*.whl day.csv colleague', 'cd colleague', 'uv venv -q', 'uv pip install -q *.whl', '.venv/bin/dayreport total day.csv', '.venv/bin/dayreport total day.csv --city dn', '.venv/bin/dayreport check day.csv; echo "exit code $?"', '.venv/bin/dayreport total no.csv; echo "exit code $?"', '.venv/bin/dayreport --version'], win: ['uv sync -q', 'uv run ruff check', 'uv run ruff format --check', 'uv run pyright', 'uv build --wheel -q', 'mkdir colleague', 'cp dist/*.whl colleague; cp day.csv colleague', 'cd colleague', 'uv venv -q', 'uv pip install -q (Get-Item *.whl)', '.venv\\Scripts\\dayreport total day.csv', '.venv\\Scripts\\dayreport total day.csv --city dn', '.venv\\Scripts\\dayreport check day.csv; echo "exit code $LASTEXITCODE"', '.venv\\Scripts\\dayreport total no.csv; echo "exit code $LASTEXITCODE"', '.venv\\Scripts\\dayreport --version'] });

const B8 = bai({
  so: '6.8', slug: 'py-6-8-lab', ten: ['Lab: turn a script into a tool that a colleague can install', 'Lab: biến script thành công cụ đồng nghiệp cài được'],
  h2: ['Nine lines that only work on one laptop, and only on good days', 'Chín dòng chỉ chạy trên một laptop, và chỉ vào ngày đẹp trời'],
  moTa: 'Lab chương 6: từ một script cũ viết ẩu tới package có lệnh con, mã thoát, dữ liệu đi kèm, ruff và pyright strict sạch, wheel cài ở môi trường mới.',
  lead: ['A colleague has written this in ten minutes, and the office has been using it for two years. He is leaving on Friday. Turn it into something that others can install, understand and repair. Time: 2 hours.', 'Một đồng nghiệp viết cái này trong mười phút, và văn phòng đã dùng nó hai năm. Thứ Sáu anh ấy nghỉ việc. Hãy biến nó thành thứ mà người khác cài được, hiểu được và sửa được. Thời gian: 2 giờ.'],
  khoi: [
    ma('python', CU, 'report.py'),
    ma('text', DAY, 'day.csv'),
    h('What is wrong with it?', 'Nó sai ở đâu?'),
    p('Find at least five things before you go on. Two of them cost the company money without anybody noticing.', 'Hãy tìm ít nhất năm chỗ rồi mới đọc tiếp. Hai trong số đó làm công ty mất tiền mà không ai hay.'),
    h('The task', 'Đề bài'),
    ol(['A uv project `dayreport` with `src` layout, `core.py` (calculates, no files, no print) and `cli.py`.', 'Một dự án uv tên `dayreport` theo kiểu `src`, có `core.py` (tính toán, không đọc tệp, không print) và `cli.py`.'],
      ['`dayreport total FILE... [--city HN]` prints the sum per city, sorted by code, and a last line `Total`. The name takes 10 places, the amount 12 with separators. If broken rows were left out, it says so on standard error: `dayreport: broken rows left out: 2`.', '`dayreport total FILE... [--city HN]` in tổng theo thành phố, sắp theo mã, dòng cuối là `Total`. Tên chiếm 10 chỗ, số tiền chiếm 12 chỗ có dấu ngăn. Có bỏ dòng hỏng nào thì phải nói ra ở đầu ra lỗi: `dayreport: broken rows left out: 2`.'],
      ['The names of the cities come from `cities.csv` **inside the package** (`HN;Hà Nội`, `DN;Đà Nẵng`); unknown codes are printed as they are.', 'Tên thành phố lấy từ `cities.csv` nằm **trong package** (`HN;Hà Nội`, `DN;Đà Nẵng`); mã lạ thì in nguyên mã.'],
      ['`dayreport check FILE...` writes each broken row to standard error as `day.csv:3: amount \'see mail\'`. A row in which columns are missing is broken, too (`amount \'\'`). Exit code 1 if there is one, otherwise 0.', '`dayreport check FILE...` ghi mỗi dòng hỏng ra đầu ra lỗi, dạng `day.csv:3: amount \'see mail\'`. Dòng thiếu cột cũng là hỏng (`amount \'\'`). Có dòng hỏng thì mã thoát 1, không thì 0.'],
      ['Missing file: exit code 3 and one line without traceback. `--version` prints the number from `pyproject.toml`.', 'Thiếu tệp: mã thoát 3 và một dòng, không traceback. `--version` in con số lấy từ `pyproject.toml`.'],
      ['`ruff check` with the groups of Lesson 6.3, `ruff format --check` and `pyright` in strict mode are silent. A README of five lines with the exit codes.', '`ruff check` với các nhóm luật ở Bài 6.3, `ruff format --check` và `pyright` chế độ strict đều im lặng. README năm dòng có ghi các mã thoát.'],
      ['Build the wheel, install it in a new environment in another folder, and run all commands there.', 'Dựng wheel, cài vào một môi trường mới ở thư mục khác, rồi chạy mọi lệnh ở đó.']),
    ul(['Write `exclude-newer = "7 days"` into `[tool.uv]` first and then `uv add --dev ruff pyright`; the other way round uv may answer `No solution found` (Lesson 6.7).', 'Ghi `exclude-newer = "7 days"` vào `[tool.uv]` trước rồi mới `uv add --dev ruff pyright`; làm ngược lại thì uv có thể báo `No solution found` (Bài 6.7).'], ['`csv.DictReader(…, restval="")` fills missing columns with an empty text.', '`csv.DictReader(…, restval="")` điền chuỗi rỗng cho cột bị thiếu.'], ['`nargs="+"` in `add_argument` takes one or more values.', '`nargs="+"` trong `add_argument` nhận một hoặc nhiều giá trị.'], ['`parser.add_argument("--version", action="version", version=…)` prints and ends.', '`parser.add_argument("--version", action="version", version=…)` in ra rồi kết thúc.'], ['The command of `[project.scripts]` calls a function; its return value becomes the exit code.', 'Lệnh khai trong `[project.scripts]` gọi một hàm; giá trị trả về của hàm thành mã thoát.']),
    phaiRa(LAB),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['The commands print what stands above, also in the new environment', 'Các lệnh in đúng như trên, cả trong môi trường mới'], '3'], [['Exit codes and the two outputs are separated correctly', 'Mã thoát đúng, hai đầu ra tách đúng'], '2'], [['`core.py` can be tested without files', '`core.py` thử được mà không cần tệp'], '2'], [['ruff and pyright strict are silent, without `noqa` and `ignore`', 'ruff và pyright strict im lặng, không dùng `noqa` hay `ignore`'], '2'], [['Somebody else has installed it with the README alone', 'Có người khác chỉ đọc README mà cài được'], '1']),
    giai(LAB, ul(['**The expensive mistakes of the old script**: `except: pass` throws away orders without a word, and a missing number looks like a smaller total. In addition, `open("day.csv")` takes the file of whatever folder one happens to stand in, perhaps the one of yesterday.', '**Hai chỗ tốn tiền của script cũ**: `except: pass` vứt đơn đi mà không nói một lời, và thiếu một con số thì trông như tổng nhỏ đi. Thêm nữa, `open("day.csv")` lấy tệp của thư mục mình tình cờ đang đứng, có khi là tệp hôm qua.'], ['The others: no encoding, file never closed, time without a zone, names of one letter, everything at the top level so that nothing can be tested.', 'Những chỗ khác: không ghi mã hoá, tệp không đóng, giờ không có múi giờ, tên một chữ cái, mọi thứ nằm ở tầng ngoài cùng nên không thử được gì.'], ['`total` leaves out broken rows, but no longer in silence. Should it even end with exit code 1? Ask the office: some want a sum in any case, others none at all as long as a row is missing.', '`total` có bỏ dòng hỏng, nhưng không còn im lặng nữa. Có nên cho nó thoát luôn với mã 1 không? Hãy hỏi văn phòng: nơi thì cần con số bằng mọi giá, nơi thì còn thiếu dòng là không nhận con số nào.'])),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['A command `dayreport total --json` for other programs.', 'Thêm `dayreport total --json` cho chương trình khác dùng.'], ['Write the same command line with Typer and compare the number of lines.', 'Viết lại dòng lệnh đó bằng Typer rồi so số dòng.']),
  ],
  chot: [['Name the mistakes of the old program first; then you know what the new one must do.', 'Gọi tên lỗi của chương trình cũ trước; khi đó mới biết bản mới phải làm gì.'], ['A tool is finished when somebody else has installed it.', 'Công cụ chỉ xong khi có người khác cài được nó.']],
});

const B9 = quiz({
  so: '6.9', slug: 'py-6-9-quiz', ten: ['Chapter 6 quiz', 'Kiểm tra Chương 6'],
  moTa: '10 câu: uv add và lockfile, script tự mang thư viện, hint không ép kiểu, X | None, thứ ruff và pyright không thấy, dữ liệu trong package, mã thoát, type=bool, wheel và sdist, gói mới bị đầu độc.',
  lead: ['Ten situations with projects, tools and packages.', 'Mười tình huống với dự án, công cụ và gói.'],
  tuKiem: [['I never type pip install in a uv project.', 'Tôi không bao giờ gõ pip install trong một dự án dùng uv.'], ['My functions have type hints, and pyright is silent in strict mode.', 'Hàm của tôi có type hint, và pyright im lặng ở chế độ strict.'], ['My tools return exit codes and keep the two outputs apart.', 'Công cụ của tôi trả mã thoát và tách hai đầu ra.'], ['I have started my wheel in an empty folder.', 'Tôi đã chạy wheel của mình ở một thư mục trống.']],
  vt: [1, 3, 0, 2, 1, 3, 2, 0, 1, 3],
  cau: [
    [['A program runs on your laptop, on the server it ends with ModuleNotFoundError: httpx. The project has a uv.lock. What probably happened?', 'Chương trình chạy trên laptop, lên máy chủ thì dừng với ModuleNotFoundError: httpx. Dự án có uv.lock. Khả năng cao là chuyện gì?'], [['Somebody typed pip install httpx instead of uv add', 'Có người gõ pip install httpx thay vì uv add'], ['The server has a slower network', 'Mạng của máy chủ chậm hơn'], ['uv.lock must not be copied to a server', 'Không được chép uv.lock lên máy chủ'], ['httpx works only on laptops, not on servers', 'httpx chỉ chạy trên laptop, không chạy trên máy chủ']], ['pip put the library into the local .venv, and no file knows about it. uv sync on the server installs exactly what the lock file says.', 'pip bỏ thư viện vào .venv trên máy, không tệp nào ghi lại. uv sync trên máy chủ chỉ cài đúng những gì lockfile ghi.']],
    [['You want to send a colleague a tool of 80 lines that needs openpyxl. He has uv. What is the least work for both?', 'Bạn muốn gửi đồng nghiệp một công cụ 80 dòng cần openpyxl. Anh ấy có uv. Cách nào cả hai đỡ việc nhất?'], [['One file with a # /// script header, started with uv run', 'Một tệp có phần đầu # /// script, chạy bằng uv run'], ['The file and a mail that explains how to make a virtual environment', 'Tệp đó kèm một thư giải thích cách tạo môi trường ảo'], ['A zip of your folder including .venv', 'Nén cả thư mục của bạn, kèm .venv'], ['Copy the code of openpyxl into the file', 'Chép mã của openpyxl vào trong tệp']], ['uv reads the header and prepares the environment by itself. A .venv contains paths of your computer and does not run elsewhere.', 'uv đọc phần đầu tệp rồi tự chuẩn bị môi trường. Còn .venv chứa đường dẫn trên máy bạn, chép đi nơi khác không chạy.']],
    [['def fee(weight: float) -> int: … What happens at run time with fee("3")?', 'def fee(weight: float) -> int: … Lúc chạy, fee("3") ra sao?'], [['Python calls the function, the hint is not checked', 'Python vẫn gọi hàm, hint không bị kiểm'], ['Python raises a TypeError before the first line', 'Python ném TypeError trước dòng đầu tiên'], ['Python converts the text to 3.0', 'Python đổi chuỗi thành 3.0'], ['Python prints a warning and then goes on', 'Python in lời cảnh báo rồi chạy tiếp']], ['Perhaps an error follows later inside, perhaps a wrong result. pyright would have found the call; data from outside needs a check that runs.', 'Có thể bên trong mới lỗi, cũng có thể ra kết quả sai. pyright thì đã tìm ra lời gọi này; dữ liệu từ ngoài vào cần phép kiểm chạy thật.']],
    [['pyright reports: Operator "+" not supported for "None" at amount + 1, amount comes from orders.get(code). What do you do?', 'pyright báo: Operator "+" not supported for "None" tại amount + 1, amount lấy từ orders.get(code). Bạn làm gì?'], [['Decide what a missing code means, and test for None', 'Quyết định thiếu mã thì nghĩa là gì, rồi kiểm None'], ['Add # type: ignore, the code has always existed so far', 'Thêm # type: ignore, trước nay mã lúc nào cũng có'], ['Change the hint of amount to Any', 'Đổi hint của amount thành Any'], ['Switch off strict mode for this file', 'Tắt chế độ strict cho tệp này']], ['The tool has asked a question about the business: what if the order is unknown? The three other ways only switch off the question.', 'Công cụ vừa hỏi một câu về nghiệp vụ: đơn không có thì sao? Ba cách kia chỉ là tắt câu hỏi đi.']],
    [['ruff and pyright are silent, all is formatted. The fee for the outer zone is 15,000 instead of 25,000. Why did nobody notice?', 'ruff và pyright im lặng, mã định dạng đẹp. Phí vùng ngoài lại là 15.000 thay vì 25.000. Vì sao không ai thấy?'], [['The tools do not know what is right for the business', 'Các công cụ không biết thế nào là đúng với nghiệp vụ'], ['The rule group for prices was not switched on in ruff', 'Chưa bật nhóm luật về giá trong ruff'], ['pyright checks numbers only from 100,000 upwards', 'pyright chỉ kiểm số từ 100.000 trở lên'], ['Formatting has changed the number', 'Việc định dạng đã đổi con số']], ['15,000 is a perfectly valid int. Only a test that somebody wrote from the price list can find this.', '15.000 là một int hoàn toàn hợp lệ. Chỉ bài test do người viết dựa vào bảng giá mới tìm ra.']],
    [['Your tool opens templates/letter.txt. In the project it works, after installing it does not. The best repair?', 'Công cụ của bạn mở templates/letter.txt. Trong dự án thì chạy, cài xong thì không. Sửa thế nào là tốt nhất?'], [['Put the file into the package and read it with importlib.resources', 'Đặt tệp vào package và đọc bằng importlib.resources'], ['Tell the users to start it only in the project folder', 'Dặn người dùng chỉ chạy trong thư mục dự án'], ['Put the absolute path of your computer into the code', 'Ghi đường dẫn tuyệt đối trên máy bạn vào mã'], ['Copy the file to the desktop of every user', 'Chép tệp ra màn hình của từng người dùng']], ['A relative path begins in the folder in which the user stands. files("package") asks where the package lies.', 'Đường dẫn tương đối tính từ thư mục người dùng đang đứng. files("package") thì hỏi package nằm ở đâu.']],
    [['Your nightly tool prints “ERROR: 3 files missing” and ends with exit code 0. What does the scheduler see?', 'Công cụ chạy đêm in “ERROR: 3 files missing” rồi thoát với mã 0. Bộ lập lịch thấy gì?'], [['A success', 'Một lượt thành công'], ['A failure, because the word ERROR was printed', 'Một lượt hỏng, vì có in chữ ERROR'], ['A warning', 'Một lời cảnh báo'], ['Nothing at all until the next restart', 'Không thấy gì cho tới lần khởi động lại']], ['Programs read the number, not the text. return 1 or sys.exit(1) makes the failure visible.', 'Chương trình đọc con số, không đọc chữ. return 1 hoặc sys.exit(1) mới làm lộ ra chuyện hỏng.']],
    [['parser.add_argument("--express", type=bool). What is args.express after --express False?', 'parser.add_argument("--express", type=bool). Gõ --express False thì args.express là gì?'], [['True, because the text is not empty', 'True, vì chuỗi không rỗng'], ['False, argparse knows the word', 'False, argparse hiểu chữ này'], ['None', 'None'], ['An error message, bool is not allowed as a type', 'Báo lỗi, bool không được dùng làm type']], ['type= is just called: bool("False") is True. Use action="store_true" or BooleanOptionalAction.', 'type= chỉ đơn giản là được gọi: bool("False") là True. Dùng action="store_true" hoặc BooleanOptionalAction.']],
    [['Why does --no-build make installing safer?', 'Vì sao --no-build làm việc cài an toàn hơn?'], [['Because an sdist runs code while it is being installed, a wheel does not', 'Vì sdist chạy mã ngay lúc cài, wheel thì không'], ['Because wheels have been checked by PyPI for viruses', 'Vì wheel đã được PyPI quét vi-rút'], ['Because packages become smaller without a build', 'Vì không dựng thì gói nhỏ hơn'], ['Because nothing at all is downloaded', 'Vì không tải gì về cả']], ['It closes one door only: code in a wheel still runs when you import it, sometimes already when Python next starts (a .pth file).', 'Nó đóng một cánh cửa thôi: mã trong wheel vẫn chạy khi bạn import, có khi ngay lần Python khởi động sau (tệp .pth).']],
    [['Version 4.2.1 of a library you use was poisoned this morning and discovered this afternoon. Which project was safe without doing anything?', 'Bản 4.2.1 của một thư viện bạn dùng bị đầu độc sáng nay, chiều nay bị phát hiện. Dự án nào không cần làm gì mà vẫn an toàn?'], [['The one with uv sync --locked and exclude-newer of seven days', 'Dự án dùng uv sync --locked và exclude-newer bảy ngày'], ['The one that installs the newest version every night', 'Dự án đêm nào cũng cài bản mới nhất'], ['The one whose requirements.txt says only the name of the library', 'Dự án có requirements.txt chỉ ghi tên thư viện'], ['The one with the longest README', 'Dự án có README dài nhất']], ['The lock file keeps yesterday\'s version with its hash, and an upgrade does not see anything younger than a week.', 'Lockfile giữ phiên bản hôm qua kèm mã băm, và khi nâng cấp cũng không nhìn thấy thứ gì chưa đủ một tuần tuổi.']],
  ],
});

export default [B8, B9];
