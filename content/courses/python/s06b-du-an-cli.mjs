/** Chương 6, giữa — 6.4 cấu trúc dự án, 6.5 công cụ dòng lệnh. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai } from './_chung.mjs';

const TOML = `
[project]
name = "saomai"
version = "0.3.0"
requires-python = ">=3.13"
dependencies = []

[project.scripts]
saomai = "saomai.cli:main"

[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"
`;
const B4 = bai({
  so: '6.4', slug: 'py-6-4-cau-truc-du-an', ten: ['Structuring a real Python project', 'Cấu trúc một dự án Python thật'],
  h2: ['Where does this go? A layout that still works after a year', 'Cái này để đâu? Cách sắp xếp mà một năm sau vẫn ổn'],
  moTa: 'Chia theo việc chứ không theo loại; import chỉ hướng vào lõi, thứ bên ngoài được đưa vào từ main; tệp dữ liệu nằm trong package và importlib.resources; thứ tự cấu hình mặc định, tệp, môi trường, dòng lệnh; __init__ và số phiên bản một chỗ duy nhất.',
  lead: ['Lesson 2.4 gave you the package, `src/` and `pyproject.toml`. This lesson is about what comes after the tenth file: how to cut the program into parts, how the parts may know each other, and where templates and settings live so that the program still finds them when somebody else starts it.', 'Bài 2.4 đã cho bạn package, `src/` và `pyproject.toml`. Bài này nói về chuyện sau tệp thứ mười: cắt chương trình thành các phần thế nào, phần nào được biết phần nào, và để mẫu với cấu hình ở đâu để người khác chạy thì chương trình vẫn tìm ra.'],
  khoi: [
    h('1. Cut by subject', '1. Cắt theo việc'),
    hinh(`
src/saomai/
  __init__.py       one line: what this package does
  cli.py            edge: reads the command line, calls the rest, exit codes
  settings.py       edge: environment and file -> one Settings object
  orders.py         core: Order, rules, calculations      (no files, no network)
  report.py         core: orders -> lines of text         (no files, no network)
  excel.py          edge: openpyxl lives only here
  partner_api.py    edge: httpx lives only here
  templates/
    letter.txt      data that belongs to the program
tests/
`, `
src/saomai/
  __init__.py       một dòng: package này làm gì
  cli.py            rìa: đọc dòng lệnh, gọi phần còn lại, mã thoát
  settings.py       rìa: biến môi trường và tệp -> một đối tượng Settings
  orders.py         lõi: Order, các luật, phép tính      (không tệp, không mạng)
  report.py         lõi: đơn hàng -> các dòng chữ        (không tệp, không mạng)
  excel.py          rìa: openpyxl chỉ nằm ở đây
  partner_api.py    rìa: httpx chỉ nằm ở đây
  templates/
    letter.txt      dữ liệu thuộc về chương trình
tests/
`),
    p('The names say what the program is about. Files called `utils.py`, `helpers.py` or `models.py` say only what kind of thing lies in them; after a year everything lies in them. When a file grows over 400 lines, ask which two subjects are living in it.', 'Tên tệp nói lên chương trình làm về cái gì. Những tệp tên `utils.py`, `helpers.py` hay `models.py` chỉ nói bên trong là loại gì; sau một năm thì thứ gì cũng nằm trong đó. Tệp nào vượt 400 dòng thì hãy hỏi có hai chủ đề nào đang ở chung.'),
    h('2. Imports point inwards', '2. Import chỉ hướng vào trong'),
    p('The core never imports the edge. If a rule needs something from outside, for example the fee of a partner, `main` hands it in as a function. You did this with the sender in Lesson 4.2; here is the same idea for a whole program:', 'Lõi không bao giờ import rìa. Luật nào cần thứ bên ngoài, ví dụ phí của đối tác, thì `main` đưa vào dưới dạng một hàm. Bạn đã làm vậy với bộ gửi tin ở Bài 4.2; đây là ý đó cho cả chương trình:'),
    chay({ id: '6-4-huong', tep: { 'orders.py': `
from collections.abc import Callable, Iterable


def with_fees(codes: Iterable[str], fee_of: Callable[[str], int]) -> dict[str, int]:
    """⟦core: knows the rule, not where the fee comes from|||lõi: biết luật, không biết phí lấy từ đâu⟧"""
    return {code: max(fee_of(code), 10_000) for code in codes}
`, 'partner_api.py': `
def fee_from_partner(code: str) -> int:
    """⟦edge: here a real program would call the network|||rìa: chương trình thật sẽ gọi mạng ở đây⟧"""
    return {"SM-1": 25_000}.get(code, 0)
`, 'cli.py': `
from orders import with_fees
from partner_api import fee_from_partner


def main() -> None:
    print(with_fees(["SM-1", "SM-2"], fee_from_partner))   # ⟦put together here|||ráp lại ở đây⟧


if __name__ == "__main__":
    main()
    # ⟦a test needs no network at all|||bài test không cần mạng chút nào⟧
    assert with_fees(["x"], lambda code: 1) == {"x": 10_000}
` }, lenh: 'python3 cli.py' }),
    p('Two gains: the rule can be tested with one line, and when the partner changes his API, exactly one file changes. Circular imports (Lesson 2.3) disappear as well, because all arrows point the same way.', 'Được hai cái lợi: luật thử được bằng một dòng, và khi đối tác đổi API thì chỉ đúng một tệp phải sửa. Import vòng (Bài 2.3) cũng hết, vì mọi mũi tên chỉ về một hướng.'),
    h('3. Files that belong to the program', '3. Tệp thuộc về chương trình'),
    chay({ id: '6-4-tai-nguyen', tep: { 'pyproject.toml': TOML, 'src/saomai/__init__.py': '"""Tools for Sao Mai Express."""', 'src/saomai/templates/letter.txt': '\nDear {name}, your order {code} has arrived.\n', 'src/saomai/cli.py': `
from importlib.resources import files
from pathlib import Path


def main() -> None:
    try:
        print(Path("src/saomai/templates/letter.txt").read_text(encoding="utf-8"))
    except FileNotFoundError as e:
        print("by path   :", e)
    template = files("saomai").joinpath("templates/letter.txt")
    text = template.read_text(encoding="utf-8")
    print("by package:", text.format(name="Hoa", code="SM-7").strip())
` }, an: ['pyproject.toml', 'src/saomai/__init__.py'], lenh: ['uv sync -q', 'mkdir elsewhere', 'cd elsewhere', 'uv run saomai'] , win: ['uv sync -q', 'mkdir elsewhere', 'cd elsewhere', 'uv run saomai'] }),
    p('A path such as `src/saomai/templates/…` works only while you stand in the project. After installing there is no `src` at all. `importlib.resources.files("saomai")` asks where the **package** is, on every computer. (The `pyproject.toml` is that of Lesson 2.4 with `saomai = "saomai.cli:main"`; `uv_build` packs every file inside the package.)', 'Đường dẫn kiểu `src/saomai/templates/…` chỉ chạy khi bạn đang đứng trong dự án. Cài xong thì làm gì còn `src`. `importlib.resources.files("saomai")` hỏi xem **package** đang nằm ở đâu, máy nào cũng đúng. (`pyproject.toml` là của Bài 2.4, đổi thành `saomai = "saomai.cli:main"`; `uv_build` đóng gói mọi tệp nằm trong package.)'),
    bang([['Kind of file', 'Loại tệp'], ['Place', 'Chỗ để'], ['How the program finds it', 'Chương trình tìm bằng cách nào']], [['template, list of cities', 'mẫu thư, danh sách thành phố'], ['inside the package', 'trong package'], '`importlib.resources`'], [['settings of the user', 'cấu hình của người dùng'], ['next to the data, or in the home folder', 'cạnh dữ liệu, hoặc trong thư mục nhà'], ['option `--config` or a fixed place', 'tuỳ chọn `--config` hoặc một chỗ cố định']], [['input and results', 'đầu vào và kết quả'], ['where the user says', 'nơi người dùng chỉ định'], ['command line', 'dòng lệnh']], [['data for tests', 'dữ liệu cho test'], '`tests/data/`', '`Path(__file__).parent`']),
    h('4. Which setting wins?', '4. Cấu hình nào thắng?'),
    dong([['default', 'mặc định'], ['in the code', 'trong mã'], '50'], [['file', 'tệp'], '`saomai.toml`', '80'], [['environment', 'môi trường'], '`SAOMAI_LIMIT`', '100'], [['command line', 'dòng lệnh'], '`--limit 5`', ['wins', 'thắng']]),
    chay({ id: '6-4-cau-hinh', tep: { 'settings.py': `
def merge(*layers: dict[str, str | None]) -> dict[str, str]:
    """⟦later layers win; None means: not given|||lớp sau thắng; None nghĩa là không ghi⟧"""
    result: dict[str, str] = {}
    for layer in layers:
        given = {name: value for name, value in layer.items() if value is not None}
        result.update(given)
    return result


defaults = {"limit": "50", "branch": "HN"}
from_file = {"limit": "80"}
from_environment = {"limit": None, "branch": "DN"}
from_command = {"limit": "5", "branch": None}
print(merge(defaults, from_file, from_environment, from_command))
` }, lenh: 'python3 settings.py' }),
    p('The order is an unwritten law of command-line tools: the nearer to the person, the stronger. Write it into the README. Checks and conversion follow **after** the merging, in one place (Lesson 5.4).', 'Thứ tự này là luật bất thành văn của công cụ dòng lệnh: càng gần người dùng thì càng mạnh. Hãy ghi nó vào README. Việc kiểm và đổi kiểu làm **sau** khi trộn, ở một chỗ (Bài 5.4).'),
    h('5. The version stands in one place', '5. Số phiên bản chỉ ghi ở một chỗ'),
    chay({ id: '6-4-phien-ban', tep: { 'show_version.py': `
from importlib.metadata import version

print("openpyxl", version("openpyxl"))
` }, lenh: 'python3 show_version.py' }),
    p('`version("saomai")` reads the number that was written into the installed package, and this comes from `pyproject.toml`. A second number in `__init__.py` will be forgotten at the third release. Leave `__init__.py` nearly empty: everything in it runs at **every** import, also for `saomai --help`.', '`version("saomai")` đọc con số đã ghi vào gói khi cài, mà con số đó lấy từ `pyproject.toml`. Ghi thêm một số nữa trong `__init__.py` thì tới lần phát hành thứ ba sẽ quên sửa. Hãy để `__init__.py` gần như trống: mọi thứ trong đó chạy ở **mỗi** lần import, kể cả khi gõ `saomai --help`.'),
    js(['`src/index.ts`', '`src/saomai/cli.py`', ''], ['`import tpl from "./letter.txt"`', '`files("saomai").joinpath(…)`', ''], ['`process.env.npm_package_version`', '`importlib.metadata.version(…)`', ''], ['`exports` in package.json', ['names without `_` in front', 'tên không có `_` phía trước'], ['Python only has the convention.', 'Python chỉ có quy ước.']]),
    bay(['a structure for a program that does not exist yet', 'dựng cấu trúc cho một chương trình chưa có'], 'Eight folders, `interfaces/`, `services/`, `repositories/`, and in each of them one file with 12 lines. Start with one file, then a package with three. A border is worth its price only where something really changes independently: the partner\'s API, the form of the report.', 'Tám thư mục, `interfaces/`, `services/`, `repositories/`, và mỗi cái chứa một tệp 12 dòng. Hãy bắt đầu bằng một tệp, rồi một package có ba tệp. Một ranh giới chỉ đáng công khi hai bên thật sự thay đổi độc lập: API của đối tác, dạng của báo cáo.'),
    kexau('The setting file is read from the current folder: whoever can put a `saomai.toml` into the shared folder in which the night job runs decides where the report is sent. And a package that packs “everything” also packs `.env`, a customer list in `tests/data` or the notes in `templates/old`.\nDefence: read settings from a fixed place or from an explicit option, print at the start which file was used, and look into the wheel before every release (Lesson 6.6).', 'Tệp cấu hình được đọc từ thư mục hiện tại: ai đặt được một tệp `saomai.toml` vào thư mục dùng chung nơi việc đêm chạy thì người đó quyết định báo cáo gửi đi đâu. Còn gói đóng “mọi thứ” thì đóng luôn cả `.env`, danh sách khách trong `tests/data` hay ghi chú trong `templates/old`.\nCách phòng: đọc cấu hình ở chỗ cố định hoặc từ tuỳ chọn ghi rõ, lúc khởi động in ra đã dùng tệp nào, và mở wheel ra xem trước mỗi lần phát hành (Bài 6.6).'),
  ],
  lab: { phut: 35, viec: [
    ['Build the package `saomai` with `messages.py` (core), `cli.py` (edge) and `templates/late.txt` with the text `Order {code} is {minutes} minutes late.`', 'Dựng package `saomai` có `messages.py` (lõi), `cli.py` (rìa) và `templates/late.txt` với nội dung `Order {code} is {minutes} minutes late.`'],
    ['`messages.py` has `late_messages(orders, template, limit)`: `orders` is a dict code → minutes; it returns a list of texts for orders above the limit. It reads no file and no environment.', '`messages.py` có `late_messages(orders, template, limit)`: `orders` là dict mã → số phút; trả về list các câu cho đơn vượt hạn mức. Nó không đọc tệp, không đọc biến môi trường.'],
    ['`cli.py` reads the template through `importlib.resources`, takes the limit from `SAOMAI_LIMIT` (default 60) and prints the messages for `{"SM-1": 45, "SM-2": 90, "SM-3": 200}`.', '`cli.py` đọc mẫu bằng `importlib.resources`, lấy hạn mức từ `SAOMAI_LIMIT` (mặc định 60) và in các câu cho `{"SM-1": 45, "SM-2": 90, "SM-3": 200}`.'],
  ], dat: ['`uv run saomai` gives the output below from **another** folder.', '`uv run saomai` ra đúng kết quả bên dưới khi đứng ở một thư mục **khác**.'],
  giai: [chay({ id: '6-4-lab', tep: { 'pyproject.toml': TOML, 'src/saomai/__init__.py': '"""Tools for Sao Mai Express."""', 'src/saomai/templates/late.txt': 'Order {code} is {minutes} minutes late.\n', 'src/saomai/messages.py': `
def late_messages(orders: dict[str, int], template: str, limit: int) -> list[str]:
    return [
        template.format(code=code, minutes=minutes)
        for code, minutes in orders.items()
        if minutes > limit
    ]
`, 'src/saomai/cli.py': `
import os
from importlib.resources import files

from saomai.messages import late_messages


def main() -> None:
    template = files("saomai").joinpath("templates/late.txt")
    limit = int(os.environ.get("SAOMAI_LIMIT", "60"))
    orders = {"SM-1": 45, "SM-2": 90, "SM-3": 200}
    for line in late_messages(orders, template.read_text(encoding="utf-8"), limit):
        print(line.strip())
` }, an: ['src/saomai/__init__.py'], lenh: ['uv sync -q', 'mkdir other', 'cd other', 'uv run saomai', 'SAOMAI_LIMIT=100 uv run saomai'], win: ['uv sync -q', 'mkdir other', 'cd other', 'uv run saomai', '$env:SAOMAI_LIMIT="100"; uv run saomai'] })] },
  tu: [['core / edge', 'Decisions without contact to the outside / contact without decisions.', 'Phần quyết định, không chạm bên ngoài / phần chạm bên ngoài, không quyết định.', 'lõi / rìa'], ['package data', 'Files that are installed together with the code.', 'Tệp được cài cùng với mã.', 'dữ liệu của gói'], ['wiring', 'Putting the parts together, only in `main`.', 'Ráp các phần lại, chỉ làm trong `main`.']],
  chot: [['File names say the subject; no `utils.py`.', 'Tên tệp nói lên chủ đề; không có `utils.py`.'], ['The core imports nothing from the edge; `main` puts them together.', 'Lõi không import gì từ rìa; `main` ráp chúng lại.'], ['`importlib.resources` for files of the package.', 'Tệp của package thì đọc bằng `importlib.resources`.'], ['Default, file, environment, command line: the last one wins.', 'Mặc định, tệp, môi trường, dòng lệnh: cái sau thắng.']],
  nguon: [['importlib.resources', ['Reading files of a package.', 'Đọc tệp của một package.'], 'https://docs.python.org/3/library/importlib.resources.html'], ['importlib.metadata', ['Version and data of installed packages.', 'Phiên bản và thông tin của gói đã cài.'], 'https://docs.python.org/3/library/importlib.metadata.html']],
});

const DAY = 'code;city;amount\nSM-1;HN;135000\nSM-2;DN;see mail\nSM-3;HN;45000\n';
const B5 = bai({
  so: '6.5', slug: 'py-6-5-cli', ten: ['Command-line tools: argparse, subcommands, exit codes and Typer', 'Công cụ dòng lệnh: argparse, lệnh con, mã thoát và Typer'],
  h2: ['A tool that explains itself and that other programs can use', 'Công cụ biết tự giải thích và chương trình khác dùng được'],
  moTa: 'argparse: tham số vị trí, tuỳ chọn, type, choices, --help có sẵn; lệnh con; main(argv) trả mã thoát; stdout cho dữ liệu, stderr cho lời nhắn; đọc stdin bằng dấu trừ; Typer dựng từ type hint; chọn cái nào.',
  lead: ['`sys.argv` was fine for one file name. As soon as there are options, you want help texts, checks and good error messages, and you want them for free. `argparse` is part of Python; Typer needs a library and half of the lines.', '`sys.argv` là đủ khi chỉ có một tên tệp. Khi đã có tuỳ chọn, bạn cần phần trợ giúp, phép kiểm và lời báo lỗi tử tế, và cần chúng miễn phí. `argparse` có sẵn trong Python; Typer thì cần thêm thư viện, bù lại chỉ một nửa số dòng.'],
  khoi: [
    h('1. argparse', '1. argparse'),
    chay({ id: '6-5-argparse', tep: { 'fees.py': `
import argparse


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Delivery fee of one parcel.")
    parser.add_argument("weight", type=float, help="weight in kg")
    parser.add_argument("--zone", choices=["inner", "outer"], default="inner")
    parser.add_argument("-n", "--count", type=int, default=1, metavar="N",
                        help="number of parcels (default: %(default)s)")
    parser.add_argument("--express", action="store_true", help="deliver today")
    return parser


args = build_parser().parse_args()
base = 15_000 if args.zone == "inner" else 25_000
extra = round(max(0, args.weight - 2) * 5_000) + 20_000 * args.express
print((base + extra) * args.count, args)
` }, lenh: ['python3 fees.py 3.5 --zone outer -n 2 --express', 'python3 fees.py --help', 'python3 fees.py heavy; echo "exit code $?"'], win: ['python fees.py 3.5 --zone outer -n 2 --express', 'python fees.py --help', 'python fees.py heavy; echo "exit code $LASTEXITCODE"'] }),
    ul(['A name without a dash is a required argument in a fixed place, a name with `--` an option.', 'Tên không có gạch là đối số bắt buộc, đứng đúng vị trí; tên có `--` là tuỳ chọn.'], ['`type=` is any function that takes a text and raises `ValueError` for nonsense: `float`, `Path`, or your own `amount_of`.', '`type=` là bất kỳ hàm nào nhận chuỗi và ném `ValueError` khi vô nghĩa: `float`, `Path`, hoặc hàm của bạn.'], ['`--help`, the usage line and the message with exit code 2 are free.', '`--help`, dòng cách dùng và lời báo lỗi kèm mã thoát 2 đều có sẵn.']),
    h('2. Subcommands, and a main that returns a number', '2. Lệnh con, và hàm main trả về một số'),
    chay({ id: '6-5-lenh-con', tep: { 'day.csv': DAY, 'saomai.py': `
import argparse
import csv
import sys
from pathlib import Path


def read(path: Path) -> tuple[list[dict[str, str]], list[int]]:
    """⟦good rows, numbers of the bad ones|||các dòng tốt, số thứ tự các dòng hỏng⟧"""
    good, bad = [], []
    with path.open(encoding="utf-8-sig", newline="") as f:
        for number, row in enumerate(csv.DictReader(f, delimiter=";"), start=2):
            if row["amount"].isdecimal():
                good.append(row)
            else:
                bad.append(number)
    return good, bad


def cmd_check(args: argparse.Namespace) -> int:
    _, bad = read(args.file)
    for number in bad:
        print(f"{args.file}:{number}: no amount", file=sys.stderr)
    return 1 if bad else 0


def cmd_total(args: argparse.Namespace) -> int:
    good, _ = read(args.file)
    rows = [row for row in good if args.city in (None, row["city"])]
    print(sum(int(row["amount"]) for row in rows))
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="saomai")
    commands = parser.add_subparsers(required=True, metavar="COMMAND")
    check = commands.add_parser("check", help="list the bad rows")
    check.add_argument("file", type=Path)
    check.set_defaults(run=cmd_check)
    total = commands.add_parser("total", help="add up the amounts")
    total.add_argument("file", type=Path)
    total.add_argument("--city")
    total.set_defaults(run=cmd_total)
    args = parser.parse_args(argv)
    try:
        return args.run(args)
    except FileNotFoundError as e:
        print(f"saomai: {e.filename}: no such file", file=sys.stderr)
        return 3


if __name__ == "__main__":
    sys.exit(main())
` }, lenh: ['python3 saomai.py total day.csv --city HN', 'python3 saomai.py check day.csv; echo "exit code $?"', 'python3 saomai.py total none.csv; echo "exit code $?"', 'python3 saomai.py --help'], win: ['python saomai.py total day.csv --city HN', 'python saomai.py check day.csv; echo "exit code $LASTEXITCODE"', 'python saomai.py total none.csv; echo "exit code $LASTEXITCODE"', 'python saomai.py --help'] }),
    p('`set_defaults(run=…)` attaches a function to each subcommand; `main` calls it and does not need a chain of `if`. `main(argv)` accepts a list, so that a test can call `main(["total", "day.csv"])` without starting a program, and it returns the exit code instead of ending everything.', '`set_defaults(run=…)` gắn một hàm vào mỗi lệnh con; `main` chỉ việc gọi, không cần chuỗi `if`. `main(argv)` nhận một list, nhờ vậy bài test gọi được `main(["total", "day.csv"])` mà không phải khởi động chương trình, và nó trả về mã thoát thay vì kết thúc mọi thứ.'),
    h('3. The rules of the terminal', '3. Luật của terminal'),
    bang([['Rule', 'Luật'], ['Why', 'Vì sao']], [['the result goes to standard output, everything for people to standard error', 'kết quả ra đầu ra chuẩn, mọi lời nhắn cho người thì ra đầu ra lỗi'], ['`saomai total day.csv > sum.txt` contains only the number', '`saomai total day.csv > sum.txt` chỉ chứa con số']], [['exit code 0: good, 1: found a problem, 2: called wrongly, others: your list in the README', 'mã thoát 0: ổn, 1: tìm thấy vấn đề, 2: gọi sai cách, số khác: danh sách của bạn trong README'], ['the night job and CI see nothing else', 'việc chạy đêm và CI chỉ nhìn thấy đúng thứ này']], [['no questions in the middle; dangerous steps need `--yes`', 'không hỏi giữa chừng; bước nguy hiểm thì cần `--yes`'], ['at three in the morning nobody answers', 'ba giờ sáng chẳng có ai trả lời']], [['a file name `-` means standard input', 'tên tệp `-` nghĩa là đầu vào chuẩn'], ['the tool fits into a chain with `|`', 'công cụ ghép được vào chuỗi `|`']]),
    chay({ id: '6-5-stdin', tep: { 'count.py': `
import argparse
import sys

parser = argparse.ArgumentParser()
parser.add_argument("file")
args = parser.parse_args()
if args.file == "-":
    lines = sys.stdin.readlines()
else:
    with open(args.file, encoding="utf-8") as f:
        lines = f.readlines()
print(len(lines), "lines")
`, 'day.csv': DAY }, an: ['day.csv'], lenh: ['python3 count.py day.csv', 'cat day.csv | python3 count.py -'], win: ['python count.py day.csv', 'Get-Content day.csv | python count.py -'] }),
    h('4. Typer: the type hints are the command line', '4. Typer: type hint chính là dòng lệnh'),
    chay({ id: '6-5-typer', tep: { 'fees_typer.py': `
from enum import StrEnum
from typing import Annotated

import typer


class Zone(StrEnum):
    INNER = "inner"
    OUTER = "outer"


app = typer.Typer(add_completion=False)


@app.command()
def fee(
    weight: Annotated[float, typer.Argument(help="weight in kg", min=0)],
    zone: Zone = Zone.INNER,
    count: Annotated[int, typer.Option("--count", "-n", min=1)] = 1,
    express: bool = False,
) -> None:
    """Delivery fee of one parcel."""
    base = 15_000 if zone is Zone.INNER else 25_000
    extra = round(max(0, weight - 2) * 5_000) + 20_000 * express
    print((base + extra) * count)


@app.command()
def zones() -> None:
    """List the zones."""
    print(*Zone, sep="\\n")


if __name__ == "__main__":
    app()
` }, lenh: ['python3 fees_typer.py fee 3.5 --zone outer -n 2 --express', 'python3 fees_typer.py fee 1 --count 0; echo "exit code $?"', 'python3 fees_typer.py --help'], win: ['python fees_typer.py fee 3.5 --zone outer -n 2 --express', 'python fees_typer.py fee 1 --count 0; echo "exit code $LASTEXITCODE"', 'python fees_typer.py --help'] }),
    p('`python -m pip install typer` or `uv add typer` (here 0.29). Parameters without a default become arguments, those with a default options, and a `bool` becomes `--express / --no-express`. `StrEnum` is a list of allowed texts as a class. FastAPI, by the same author, reads your hints in exactly this way.', '`python -m pip install typer` hoặc `uv add typer` (ở đây là bản 0.29). Tham số không có mặc định thành đối số, có mặc định thành tuỳ chọn, còn `bool` thành `--express / --no-express`. `StrEnum` là danh sách các chuỗi được phép, viết dưới dạng class. FastAPI, cùng tác giả, cũng đọc hint của bạn đúng theo cách này.'),
    bang([['', ''], 'argparse', 'Typer'], [['needs a library', 'cần thêm thư viện'], ['no', 'không'], ['yes', 'có']], [['one file that you send to somebody', 'một tệp gửi cho người khác'], ['best', 'hợp nhất'], ['with a `# /// script` header', 'kèm phần đầu `# /// script`']], [['many subcommands, a tool for the team', 'nhiều lệnh con, công cụ cho cả nhóm'], ['a lot of typing', 'phải gõ nhiều'], ['best', 'hợp nhất']]),
    js(['`commander`, `yargs`', '`argparse`, `typer`', ''], ['`process.exitCode = 1`', '`sys.exit(1)`', ''], ['`process.stdin`', '`sys.stdin`', ''], ['`console.error`', '`print(…, file=sys.stderr)`', '']),
    bay(['`type=bool`', '`type=bool`'], '`parser.add_argument("--express", type=bool)` and then `--express False`: `bool("False")` is `True`. Use `action="store_true"`, or `action=argparse.BooleanOptionalAction` for `--express / --no-express`.', '`parser.add_argument("--express", type=bool)` rồi gõ `--express False`: `bool("False")` là `True`. Hãy dùng `action="store_true"`, hoặc `action=argparse.BooleanOptionalAction` để có `--express / --no-express`.'),
    kexau('Everything on the command line can be seen by other users of the computer (`ps aux`) and is kept in the history of the shell. `saomai sync --token sk-live-…` gives the token to everybody who looks. The second trick is a file name such as `--output=/etc/passwd` in a folder that a script passes on with `*`: a file becomes an option.\nDefence: secrets from the environment or a file, never as an option. In scripts write `--` before foreign file names: `saomai check -- "$name"`; everything behind it is an argument.', 'Mọi thứ trên dòng lệnh đều bị người dùng khác trên máy nhìn thấy (`ps aux`) và nằm lại trong lịch sử shell. `saomai sync --token sk-live-…` là đưa token cho bất kỳ ai chịu nhìn. Mẹo thứ hai là một tệp tên `--output=/etc/passwd` nằm trong thư mục mà script truyền vào bằng `*`: tên tệp biến thành tuỳ chọn.\nCách phòng: bí mật lấy từ môi trường hoặc tệp, không bao giờ qua tuỳ chọn. Trong script thì viết `--` trước tên tệp lạ: `saomai check -- "$name"`; mọi thứ phía sau là đối số.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `parcels.py` with argparse and two subcommands. `heavy FILE --over KG` prints the codes of all parcels above the weight (default 10), one per line. `stats FILE` prints `3 parcels, 25.5 kg`.', 'Viết `parcels.py` bằng argparse với hai lệnh con. `heavy FILE --over KG` in mã các kiện nặng hơn mức này (mặc định 10), mỗi dòng một mã. `stats FILE` in `3 parcels, 25.5 kg`.'],
    ['The file has lines `code;kg`. `-` instead of a file name reads standard input.', 'Tệp gồm các dòng `mã;kg`. Ghi `-` thay tên tệp thì đọc từ đầu vào chuẩn.'],
    ['A broken line is reported on standard error as `line 2: …` and skipped; the exit code is then 1. A missing file: exit code 3 and one line, no traceback.', 'Dòng hỏng thì báo ra đầu ra lỗi dạng `line 2: …` rồi bỏ qua; khi đó mã thoát là 1. Thiếu tệp: mã thoát 3 và một dòng, không traceback.'],
  ], dat: ['you get the output below, and `main([...])` can be called from another program.', 'ra đúng kết quả bên dưới, và gọi được `main([...])` từ một chương trình khác.'],
  giai: [chay({ id: '6-5-lab', tep: { 'parcels.txt': 'SM-1;12.5\nSM-2;heavy\nSM-3;3\nSM-4;10\n', 'parcels.py': `
import argparse
import sys


def read(name: str) -> tuple[dict[str, float], bool]:
    if name == "-":
        lines = sys.stdin.readlines()
    else:
        with open(name, encoding="utf-8") as f:
            lines = f.readlines()
    parcels: dict[str, float] = {}
    clean = True
    for number, line in enumerate(lines, start=1):
        code, _, weight = line.strip().partition(";")
        try:
            parcels[code] = float(weight)
        except ValueError:
            print(f"line {number}: no weight in {line.strip()!r}", file=sys.stderr)
            clean = False
    return parcels, clean


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="parcels")
    commands = parser.add_subparsers(dest="command", required=True)
    heavy = commands.add_parser("heavy", help="codes above a weight")
    heavy.add_argument("--over", type=float, default=10, metavar="KG")
    stats = commands.add_parser("stats", help="number and total weight")
    for command in (heavy, stats):
        command.add_argument("file", help="file, or - for standard input")
    args = parser.parse_args(argv)
    try:
        parcels, clean = read(args.file)
    except FileNotFoundError:
        print(f"parcels: {args.file}: no such file", file=sys.stderr)
        return 3
    if args.command == "heavy":
        for code, weight in parcels.items():
            if weight > args.over:
                print(code)
    else:
        print(f"{len(parcels)} parcels, {sum(parcels.values())} kg")
    return 0 if clean else 1


if __name__ == "__main__":
    sys.exit(main())
` }, lenh: ['python3 parcels.py stats parcels.txt; echo "exit code $?"', 'cat parcels.txt | python3 parcels.py heavy --over 5 - 2>/dev/null', 'python3 parcels.py stats no.txt; echo "exit code $?"'], win: ['python parcels.py stats parcels.txt; echo "exit code $LASTEXITCODE"', 'Get-Content parcels.txt | python parcels.py heavy --over 5 - 2>$null', 'python parcels.py stats no.txt; echo "exit code $LASTEXITCODE"'] })] },
  tu: [['argument / option', '`day.csv` / `--city HN`.', '`day.csv` / `--city HN`.', 'đối số / tuỳ chọn'], ['subcommand', 'The second word: `git commit`.', 'Từ thứ hai: `git commit`.', 'lệnh con'], ['exit code', 'The number that a program gives back at the end.', 'Con số chương trình trả về khi kết thúc.', 'mã thoát'], ['standard error', 'The second output, for messages.', 'Đầu ra thứ hai, dành cho lời nhắn.', 'đầu ra lỗi']],
  chot: [['`main(argv=None) -> int` and `sys.exit(main())`.', '`main(argv=None) -> int` và `sys.exit(main())`.'], ['Results to standard output, messages to standard error.', 'Kết quả ra đầu ra chuẩn, lời nhắn ra đầu ra lỗi.'], ['Exit codes are the contract with other programs.', 'Mã thoát là hợp đồng với chương trình khác.'], ['argparse for one file, Typer for a tool with many commands.', 'argparse cho một tệp, Typer cho công cụ nhiều lệnh.']],
  nguon: [['argparse tutorial', ['Step by step.', 'Từng bước một.'], 'https://docs.python.org/3/howto/argparse.html'], ['Typer', ['The documentation with many examples.', 'Tài liệu với nhiều ví dụ.'], 'https://typer.tiangolo.com/'], ['Command Line Interface Guidelines', ['What good tools have in common.', 'Các công cụ tốt giống nhau ở điểm nào.'], 'https://clig.dev/']],
});

export default [B4, B5];
