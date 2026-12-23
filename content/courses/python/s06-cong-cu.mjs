/** Chương 6, nửa đầu — 6.1 uv, 6.2 type hint, 6.3 pyright và ruff, 6.4 cấu trúc dự án. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai } from './_chung.mjs';

const B1 = bai({
  so: '6.1', slug: 'py-6-1-uv', ten: ['Virtual environments and uv', 'Môi trường ảo và uv'],
  h2: ['The end of “it works on my computer”', 'Hết cảnh “máy em chạy được mà”'],
  moTa: 'uv thay cho pip, venv, pyenv và pipx: init, add, run, sync, tree; pyproject.toml ghi điều mình muốn, uv.lock ghi điều đã cài; nhóm dev; script một tệp mang theo thư viện của nó (PEP 723); uvx; bảng dịch từ pip và npm.',
  lead: ['You have used `uv sync` and `uv run` since Lesson 2.4 without asking much. Now you learn the tool itself. It does the work of npm, nvm and npx in one program, and it knows a trick that Node.js does not have: a single file that brings its own libraries.', 'Từ Bài 2.4 bạn đã dùng `uv sync` và `uv run` mà chưa hỏi nhiều. Giờ là lúc học chính công cụ này. Một mình nó làm việc của npm, nvm và npx, và nó có một chiêu Node.js không có: một tệp duy nhất tự mang theo thư viện của mình.'],
  khoi: [
    h('1. A project in five commands', '1. Một dự án trong năm lệnh'),
    chay({ id: '6-1-init', tep: {}, lenh: ['uv init --package prices', 'cd prices', 'uv add httpx', 'uv add --dev ruff ⟨3⟩', 'uv run python -c "import httpx; print(httpx.__version__)"', 'cat pyproject.toml'], win: ['uv init --package prices', 'cd prices', 'uv add httpx', 'uv add --dev ruff', 'uv run python -c "import httpx; print(httpx.__version__)"', 'cat pyproject.toml'] }),
    ul(['`uv add` does three things: it writes the wish into `pyproject.toml`, the exact result into `uv.lock`, and installs both into `.venv`. You never create or activate the environment yourself.', '`uv add` làm ba việc: ghi điều bạn muốn vào `pyproject.toml`, ghi kết quả chính xác vào `uv.lock`, rồi cài vào `.venv`. Bạn không phải tự tạo hay kích hoạt môi trường.'],
      ['You asked for one library and got six. The other five are what `httpx` itself needs.', 'Bạn xin một thư viện mà nhận sáu. Năm cái kia là thứ `httpx` cần.'],
      ['`--dev` is for tools that only developers need. Whoever installs your program does not get them.', '`--dev` dành cho công cụ chỉ người viết mã mới cần. Ai cài chương trình của bạn sẽ không phải nhận chúng.'],
      ['If git knows your name and your e-mail address, `uv init` copies both into `authors`. Look at the line before you publish the project.', 'Nếu git biết tên và email của bạn thì `uv init` chép cả hai vào mục `authors`. Hãy nhìn dòng đó trước khi công khai dự án.']),
    h('2. The wish and the result', '2. Điều mong muốn và kết quả'),
    bang([['File', 'Tệp'], ['Says', 'Nói gì'], ['Who writes it', 'Ai ghi'], ['In git?', 'Vào git?']], ['`pyproject.toml`', ['“httpx, 0.29 or newer”', '“httpx, từ 0.29 trở lên”'], ['you and `uv add`', 'bạn và `uv add`'], ['yes', 'có']], ['`uv.lock`', ['“httpx 0.29.0 with this hash, h11 0.16.0, …”', '“httpx 0.29.0 có mã băm này, h11 0.16.0, …”'], ['only uv', 'chỉ uv'], ['yes', 'có']], ['`.python-version`', ['“3.15”', '“3.15”'], ['`uv python pin`', '`uv python pin`'], ['yes', 'có']], ['`.venv/`', ['the installed files', 'các tệp đã cài'], ['only uv', 'chỉ uv'], ['no', 'không']]),
    p('A colleague clones the project, types `uv sync`, and has the same versions down to the last digit, even the same Python: if 3.15 is missing, uv downloads it. `.venv` may be deleted at any time; it is rebuilt in a second. How version ranges work and why lock files exist is the same story as in npm, see the card below.', 'Đồng nghiệp clone dự án, gõ `uv sync`, và có đúng các phiên bản đó tới số cuối cùng, kể cả đúng bản Python: thiếu 3.15 thì uv tự tải về. `.venv` xoá lúc nào cũng được; một giây là dựng lại xong. Khoảng phiên bản hoạt động ra sao và vì sao cần lockfile thì giống hệt npm, xem thẻ cuối bài.'),
    h('3. One file that brings its libraries', '3. Một tệp tự mang theo thư viện'),
    p('Half of all useful Python is a single file that somebody sends to a colleague. The header below is part of the language standards (PEP 723): comments for Python, instructions for uv.', 'Một nửa số chương trình Python có ích là một tệp duy nhất ai đó gửi cho đồng nghiệp. Phần đầu tệp dưới đây thuộc bộ chuẩn của Python (PEP 723): với Python là chú thích, với uv là chỉ dẫn.'),
    chay({ id: '6-1-script', tep: { 'count_sheets.py': `
# /// script
# requires-python = ">=3.13"
# dependencies = ["openpyxl>=3.1"]
# ///
import sys

from openpyxl import Workbook, load_workbook

if len(sys.argv) < 2:                      # ⟦no file given: make a small one|||không đưa tệp thì tự tạo một tệp nhỏ⟧
    book = Workbook()
    book.create_sheet("December")
    book.save("demo.xlsx")
    sys.argv.append("demo.xlsx")
for name in sys.argv[1:]:
    print(name, load_workbook(name).sheetnames)
` }, lenh: 'uv run count_sheets.py' }),
    p('No project, no `.venv` that you can see, no “first install these”: the colleague needs only uv. `uv add --script count_sheets.py rich` adds a library to the header. This is the best form for tools up to about 200 lines.', 'Không cần dự án, không thấy `.venv` nào, không có câu “trước hết hãy cài mấy thứ này”: đồng nghiệp chỉ cần có uv. `uv add --script count_sheets.py rich` thêm một thư viện vào phần đầu tệp. Đây là dạng hợp nhất cho công cụ dưới khoảng 200 dòng.'),
    h('4. Tools without installing them', '4. Dùng công cụ mà không cần cài'),
    bang([['Command', 'Lệnh'], ['What it does', 'Làm gì']], ['`uvx ruff check .`', ['runs a tool once in an environment of its own, like `npx`', 'chạy công cụ một lần trong môi trường riêng, như `npx`']], ['`uv tool install ruff`', ['makes the command available everywhere for you', 'cài lệnh để bạn dùng ở mọi nơi']], ['`uv tree`', ['who needs whom', 'ai cần ai']], ['`uv lock --upgrade-package httpx`', ['newer version of one library', 'nâng một thư viện lên bản mới']], ['`uv remove httpx`', ['out of all files again', 'gỡ khỏi mọi tệp']], ['`uv python install 3.14`', ['another Python next to yours', 'thêm một bản Python nằm cạnh bản đang có']]),
    h('5. If the team uses pip', '5. Khi nhóm dùng pip'),
    js(['`npm init`', '`uv init`', ['pip: write the files by hand.', 'pip: tự viết các tệp.']], ['`npm install`', '`uv sync`', ['pip: `python -m venv .venv`, activate, `pip install -r requirements.txt`.', 'pip: `python -m venv .venv`, kích hoạt, `pip install -r requirements.txt`.']], ['`npm install x`', '`uv add x`', ['pip: `pip install x`, then add it to the file yourself.', 'pip: `pip install x`, rồi tự ghi vào tệp.']], ['`npm run`, `npx`', '`uv run`, `uvx`', ''], ['`package-lock.json`', '`uv.lock`', ['pip: `pip freeze > requirements.txt`, without hashes and without the reason.', 'pip: `pip freeze > requirements.txt`, không có mã băm, không biết vì sao có mặt.']]),
    p('You will meet all of this in older projects, and also Poetry, Conda and Pipenv, which solve the same task. The idea is always: wish, exact list, separate folder. `uv pip install -r requirements.txt` helps with old projects.', 'Trong các dự án cũ bạn sẽ gặp những thứ này, cả Poetry, Conda và Pipenv, đều giải cùng một bài toán. Ý tưởng luôn là: điều mong muốn, danh sách chính xác, thư mục riêng. `uv pip install -r requirements.txt` giúp chạy dự án cũ.'),
    bay(['`pip install` inside a uv project', '`pip install` trong dự án dùng uv'], 'The library lands in `.venv`, or, if nothing is activated, somewhere else. Your code runs today, and `uv.lock` knows nothing about it. At the next `uv sync` uv removes it, or the server never gets it: `ModuleNotFoundError` on release day. In a project with `uv.lock`, only `uv add`.', 'Thư viện rơi vào `.venv`, hoặc rơi vào chỗ nào đó khác nếu chưa kích hoạt gì. Hôm nay mã chạy, còn `uv.lock` không hề hay biết. Lần `uv sync` sau uv gỡ nó ra, hoặc máy chủ không bao giờ nhận được nó: `ModuleNotFoundError` đúng ngày phát hành. Dự án có `uv.lock` thì chỉ dùng `uv add`.'),
    kexau('“Just run this: `uv run https://…/fix.py`.” A header with `dependencies = [\"some-helper\"]` installs a library that the attacker owns, and the code itself looks harmless. `uvx` with a mistyped name downloads and starts a stranger\'s program in one step.\nDefence: read the header as carefully as the code, look at the page of an unknown package on pypi.org (age, source code, number of releases), and keep the names of your tools in the project instead of typing them. Lesson 6.7 goes deeper.', '“Chạy cái này là xong: `uv run https://…/fix.py`.” Phần đầu tệp ghi `dependencies = [\"some-helper\"]` là đã cài một thư viện của kẻ tấn công, còn phần mã nhìn rất vô hại. Gõ sai tên sau `uvx` là vừa tải vừa chạy chương trình của người lạ trong một bước.\nCách phòng: đọc phần đầu tệp kỹ như đọc mã, xem trang của gói lạ trên pypi.org (tuổi đời, mã nguồn, số lần phát hành), và ghi tên công cụ vào dự án thay vì gõ lại mỗi lần. Bài 6.7 đi sâu hơn.'),
  ],
  lab: { phut: 25, viec: [
    ['Make a file `convert.py` with a header for uv (it needs `openpyxl`). It turns a CSV with `;` into `orders.xlsx`: all cells as text, the first row in bold (Lesson 5.7). At the end it prints the number of rows.', 'Tạo tệp `convert.py` có phần đầu cho uv (cần `openpyxl`). Nó biến một CSV dùng `;` thành `orders.xlsx`: mọi ô là chữ, dòng đầu in đậm (Bài 5.7). Cuối cùng in ra số dòng.'],
    ['Start it with `uv run convert.py orders.csv`. Then delete nothing, install nothing, and start it in another empty folder: it must run there as well.', 'Chạy bằng `uv run convert.py orders.csv`. Rồi không cài thêm gì, chép sang một thư mục trống khác và chạy: ở đó cũng phải chạy được.'],
  ], dat: ['you get the output below, and no `.venv` appears in the folder.', 'ra đúng kết quả bên dưới, và thư mục không mọc ra `.venv`.'],
  giai: [chay({ id: '6-1-lab', tep: { 'orders.csv': 'code;city\n007;Huế\n008;Hà Nội\n', 'convert.py': `
# /// script
# requires-python = ">=3.13"
# dependencies = ["openpyxl>=3.1"]
# ///
import csv
import sys
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font

source = Path(sys.argv[1])
book = Workbook()
sheet = book.active
with source.open(encoding="utf-8-sig", newline="") as f:
    for row in csv.reader(f, delimiter=";"):
        sheet.append(row)
        for cell in sheet[sheet.max_row]:
            cell.data_type = "s"
for cell in sheet[1]:
    cell.font = Font(bold=True)
target = source.with_suffix(".xlsx")
book.save(target)

#---
back = load_workbook(target).active
print(target, back.max_row, "rows,", back["A2"].value, back["B2"].value)
` }, lenh: ['uv run convert.py orders.csv ⟨1⟩', 'ls -A'], win: ['uv run convert.py orders.csv', 'ls'] })] },
  tu: [['dependency', 'A library that your program needs.', 'Thư viện mà chương trình của bạn cần.', 'phụ thuộc'], ['lock file', 'The exact list of everything installed, with hashes.', 'Danh sách chính xác mọi thứ đã cài, kèm mã băm.', 'tệp khoá'], ['PyPI', 'The public store of Python packages, like the npm registry.', 'Kho gói Python công khai, như npm registry.'], ['inline script metadata', 'The header `# /// script` in a single file.', 'Phần đầu `# /// script` trong một tệp.']],
  chot: [['`uv add`, `uv run`, `uv sync`; no activating, no `pip install` by hand.', '`uv add`, `uv run`, `uv sync`; không kích hoạt, không `pip install` bằng tay.'], ['`pyproject.toml` and `uv.lock` go into git, `.venv` never.', '`pyproject.toml` và `uv.lock` vào git, `.venv` thì không bao giờ.'], ['A single file with a `# /// script` header is a complete tool.', 'Một tệp có phần đầu `# /// script` là một công cụ hoàn chỉnh.'], ['`uvx` runs a tool once.', '`uvx` chạy một công cụ một lần.']],
  nguon: [['uv: working on projects', ['The official guide.', 'Hướng dẫn chính thức.'], 'https://docs.astral.sh/uv/guides/projects/'], ['uv: running scripts', ['The header and all options.', 'Phần đầu tệp và mọi tuỳ chọn.'], 'https://docs.astral.sh/uv/guides/scripts/'], ['Inline script metadata', ['The standard behind it.', 'Chuẩn đứng sau nó.'], 'https://packaging.python.org/en/latest/specifications/inline-script-metadata/']],
  lien: [[['Version ranges and lock files', 'Khoảng phiên bản và lockfile'], ['Semver explained with npm; Python works the same way.', 'Semver giải thích bằng npm; Python cũng như vậy.'], '/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile']],
});

const B2 = bai({
  so: '6.2', slug: 'py-6-2-type-hint', ten: ['Type hints', 'Type hint'],
  h2: ['TypeScript for Python, without a build step', 'TypeScript cho Python, không cần bước build'],
  moTa: 'Ghi kiểu cho tham số và kết quả, list[int], dict, tuple, X | None và thu hẹp kiểu, Literal, TypedDict, Callable, kiểu rộng cho tham số và hẹp cho kết quả, hàm tổng quát [T], type; hint không kiểm gì lúc chạy; Any là lỗ thủng.',
  lead: ['A type hint is a note about what a function expects. Python does not check it. Your editor and the tool `pyright` do, before the program runs, and libraries such as Pydantic and Typer read it. If you know TypeScript, you know most of this lesson; watch the places where the two differ.', 'Type hint là lời ghi chú về thứ một hàm chờ nhận. Python không kiểm nó. Trình soạn thảo và công cụ `pyright` thì có, trước khi chương trình chạy, còn các thư viện như Pydantic và Typer thì đọc nó. Đã biết TypeScript thì bạn biết gần hết bài này rồi; hãy để ý những chỗ hai bên khác nhau.'],
  khoi: [
    h('1. The notation', '1. Cách viết'),
    chay({ id: '6-2-cu-phap', tep: { 'fees.py': `
def fee(weight_kg: float, zone: str = "inner") -> int:
    base = {"inner": 15_000, "outer": 25_000}[zone]
    return base + round(max(0, weight_kg - 2) * 5_000)


def totals(orders: list[tuple[str, int]]) -> dict[str, int]:
    result: dict[str, int] = {}              # ⟦an empty dict needs a hint|||dict rỗng thì cần ghi kiểu⟧
    for city, amount in orders:
        result[city] = result.get(city, 0) + amount
    return result


print(fee(3.5, "outer"), totals([("HN", 5), ("HN", 7)]))
print(fee.__annotations__)                   # ⟦kept, but not enforced|||được giữ lại, nhưng không bị ép⟧
print(totals([("HN", 1.5)]))                 # ⟦wrong, and it runs|||sai, mà vẫn chạy⟧
` }, lenh: 'python3 fees.py' }),
    p('The last line passes a `float` where `int` was announced, and nobody complains: hints are not enforced at run time. For data from outside you still need checks (Pydantic, Lesson 4.5). Hints protect you from yourself, checks protect you from the world.', 'Dòng cuối đưa `float` vào chỗ đã hứa là `int` mà không ai kêu: lúc chạy, hint không bị ép. Dữ liệu từ ngoài vào vẫn phải được kiểm (Pydantic, Bài 4.5). Hint bảo vệ bạn khỏi chính mình, phép kiểm bảo vệ bạn khỏi thế giới bên ngoài.'),
    js(['`string`, `number`, `boolean`', '`str`, `int` / `float`, `bool`', ''], ['`Order[]`', '`list[Order]`', ''], ['`Record<string, number>`', '`dict[str, int]`', ''], ['`[string, number]`', '`tuple[str, int]`', ['`tuple[int, ...]`: any length.', '`tuple[int, ...]`: dài bao nhiêu cũng được.']], ['`string | null`', '`str | None`', ['In old code `Optional[str]`.', 'Mã cũ viết `Optional[str]`.']], ['`"ok" | "late"`', '`Literal["ok", "late"]`', ''], ['`interface` for objects', '`Protocol`, `TypedDict`, dataclass', ['Plain classes are compared by name, not by shape.', 'Class thường được so theo tên, không theo hình dạng.']], ['`(x: number) => string`', '`Callable[[int], str]`', ''], ['`any` / `unknown`', '`Any` / `object`', '']),
    h('2. X | None and narrowing', '2. X | None và thu hẹp kiểu'),
    chay({ id: '6-2-none', tep: { 'find.py': `
def find(code: str, orders: dict[str, int]) -> int | None:
    return orders.get(code)


def label(code: str, orders: dict[str, int]) -> str:
    amount = find(code, orders)
    return f"{code}: {amount + 0:,}"


def label_checked(code: str, orders: dict[str, int]) -> str:
    amount = find(code, orders)
    if amount is None:
        return f"{code}: unknown"
    return f"{code}: {amount:,}"             # ⟦here amount is an int|||ở đây amount chắc chắn là int⟧


print(label_checked("SM-1", {"SM-1": 5000}), label_checked("SM-2", {}))
` }, lenh: ['pyright find.py', 'python3 find.py'] }),
    p('This is the most valuable hint of all. “May be missing” stands in the type, and pyright forces everybody to think about it. After `if amount is None: return` the type is narrowed; `isinstance`, `in` and `match` narrow as well. Without the check, the first unknown code would have crashed the report at night.', 'Đây là loại hint đáng giá nhất. “Có thể không có” nằm ngay trong kiểu, và pyright buộc mọi người phải nghĩ tới nó. Sau `if amount is None: return` thì kiểu được thu hẹp; `isinstance`, `in` và `match` cũng thu hẹp được. Thiếu phép kiểm đó thì mã đơn lạ đầu tiên đã làm sập báo cáo giữa đêm.'),
    h('3. Wide in, narrow out', '3. Nhận rộng, trả hẹp'),
    chay({ id: '6-2-rong', tep: { 'wide.py': `
from collections.abc import Callable, Iterable
from typing import Literal, TypedDict

type State = Literal["ok", "late", "cancelled"]


class Row(TypedDict):                        # ⟦a plain dict with known keys|||dict bình thường, biết trước các khoá⟧
    code: str
    amount: int
    state: State


def total(rows: Iterable[Row], keep: Callable[[Row], bool]) -> int:
    return sum(row["amount"] for row in rows if keep(row))


rows: list[Row] = [
    {"code": "SM-1", "amount": 5000, "state": "ok"},
    {"code": "SM-2", "amount": 7000, "state": "lost"},
]
print(total(rows, lambda row: row["state"] == "ok"))
print(total((r for r in rows), lambda row: row["amont"] > 0))
` }, lenh: 'pyright wide.py' }),
    ul(['Parameters: the widest type that is enough. `Iterable` accepts lists, tuples, sets, generators and files. Results: the exact type, `list[Row]` and not `Iterable[Row]`.', 'Tham số: kiểu rộng nhất mà vẫn đủ dùng. `Iterable` nhận list, tuple, set, generator và cả tệp. Kết quả: kiểu chính xác, `list[Row]` chứ không phải `Iterable[Row]`.'],
      ['`type State = …` gives a name to a type (since 3.12). Both mistakes, the unknown state and the misspelled key, are found without running anything.', '`type State = …` đặt tên cho một kiểu (từ 3.12). Cả hai lỗi, trạng thái lạ và khoá gõ sai, đều bị tìm ra mà không cần chạy gì.'],
      ['`TypedDict` describes dicts that come from JSON or `csv.DictReader`. For your own data a dataclass is better, for foreign data Pydantic.', '`TypedDict` mô tả dict lấy từ JSON hay `csv.DictReader`. Dữ liệu của mình thì dataclass tốt hơn, dữ liệu của người lạ thì Pydantic.']),
    h('4. Functions for every type', '4. Hàm cho mọi kiểu'),
    chay({ id: '6-2-tong-quat', tep: { 'generic.py': `
from collections.abc import Callable, Iterable


def group[T, K](items: Iterable[T], key: Callable[[T], K]) -> dict[K, list[T]]:
    groups: dict[K, list[T]] = {}
    for item in items:
        groups.setdefault(key(item), []).append(item)
    return groups


by_length = group(["HN", "HCM", "DN"], len)
print(by_length)
reveal_type(by_length)
` }, lenh: 'pyright generic.py' }),
    p('`[T, K]` behind the name works like `<T, K>` in TypeScript. `reveal_type` is a question to pyright, not a function for running: it shows what the tool has understood. Older code writes `T = TypeVar("T")`; the meaning is the same.', '`[T, K]` sau tên hàm có vai trò như `<T, K>` trong TypeScript. `reveal_type` là câu hỏi dành cho pyright, không phải để chạy: nó cho biết công cụ hiểu tới đâu. Mã cũ viết `T = TypeVar("T")`; ý nghĩa như nhau.'),
    bay(['`Any` spreads', '`Any` lây lan'], '`json.loads` returns `Any`, and everything calculated from it is `Any` again: pyright falls silent, and you believe that all is well. Stop it at the entrance: `Order.model_validate_json(text)` gives a real type. And do not write `list` or `dict` without brackets; that means `list[Any]`.', '`json.loads` trả về `Any`, và mọi thứ tính từ nó lại là `Any`: pyright im lặng, còn bạn tưởng mọi thứ ổn. Hãy chặn ngay cửa vào: `Order.model_validate_json(text)` cho ra kiểu thật. Và đừng viết `list` hay `dict` không có ngoặc vuông; như vậy nghĩa là `list[Any]`.'),
    kexau('An attacker likes the gap between hint and reality. `def refund(amount: int)` looks safe, a JSON body delivers `-500000` or `true` (a `bool` is an `int` in Python), and nothing stops it, because hints do not run.\nDefence: at every border to the outside a check that runs (Pydantic with `strict` and `gt=0`), inside only checked types. A helpful habit: a type of its own for checked values, `Amount = NewType("Amount", int)`, which only the checking function may create.', 'Kẻ tấn công thích khoảng cách giữa hint và thực tế. `def refund(amount: int)` trông an toàn, phần thân JSON gửi tới `-500000` hoặc `true` (trong Python `bool` cũng là `int`), và không gì chặn lại, vì hint đâu có chạy.\nCách phòng: ở mọi ranh giới với bên ngoài phải có phép kiểm chạy thật (Pydantic với `strict` và `gt=0`), bên trong chỉ dùng kiểu đã kiểm. Một thói quen có ích: đặt kiểu riêng cho giá trị đã kiểm, `Amount = NewType("Amount", int)`, và chỉ hàm kiểm mới được tạo ra nó.'),
  ],
  lab: { phut: 25, viec: [
    ['Take the file below. Add hints to all three functions so that `pyright` reports **0 errors** for the functions and finds the two wrong calls at the end. Change nothing else.', 'Lấy tệp bên dưới. Ghi kiểu cho cả ba hàm sao cho `pyright` báo **0 lỗi** trong thân hàm và tìm ra hai lời gọi sai ở cuối. Không sửa gì khác.'],
    ['Use `Iterable` for the parameter that is only walked through once, and `Literal` for the unit.', 'Dùng `Iterable` cho tham số chỉ đi qua một lần, và `Literal` cho đơn vị.'],
  ], dat: ['pyright names exactly the two wrong calls.', 'pyright chỉ ra đúng hai lời gọi sai.'],
  giai: [chay({ id: '6-2-lab', tep: { 'weights.py': `
from collections.abc import Iterable
from typing import Literal


def to_kg(value: float, unit: Literal["kg", "g"]) -> float:
    return value / 1000 if unit == "g" else value


def heaviest(weights: Iterable[float]) -> float | None:
    return max(weights, default=None)


def summary(parcels: dict[str, float]) -> str:
    top = heaviest(parcels.values())
    return "no parcels" if top is None else f"{len(parcels)} parcels, max {top} kg"


#---
print(summary({"SM-1": to_kg(2500, "g"), "SM-2": 1.2}), summary({}))
to_kg(3, "lb")
heaviest([1, 2]) + 1
` }, lenh: 'pyright weights.py' })] },
  tu: [['type hint', 'A note about the type of a parameter or result; not checked at run time.', 'Ghi chú về kiểu của tham số hay kết quả; lúc chạy không bị kiểm.'], ['narrowing', 'After a check the tool knows a smaller type.', 'Sau một phép kiểm, công cụ biết kiểu hẹp hơn.', 'thu hẹp kiểu'], ['generic', 'A function that keeps a type open: `[T]`.', 'Hàm để ngỏ một kiểu: `[T]`.', 'tổng quát'], ['`Any`', '“Do not check this”.', '“Đừng kiểm cái này”.']],
  chot: [['Hints help tools and readers; they never stop a wrong value.', 'Hint giúp công cụ và người đọc; nó không chặn được giá trị sai.'], ['`X | None` makes “may be missing” visible.', '`X | None` làm lộ ra chuyện “có thể không có”.'], ['Accept wide types, return exact ones.', 'Nhận kiểu rộng, trả kiểu chính xác.'], ['Stop `Any` at the entrance.', 'Chặn `Any` ngay ở cửa vào.']],
  nguon: [['typing', ['All building blocks.', 'Mọi thành phần.'], 'https://docs.python.org/3/library/typing.html'], ['Typing documentation', ['Guides and best practices of the typing community.', 'Hướng dẫn và cách làm tốt của cộng đồng typing.'], 'https://typing.python.org/en/latest/']],
});

const PP = `
[project]
name = "saomai"
version = "0.1.0"
requires-python = ">=3.13"

[tool.pyright]
typeCheckingMode = "strict"
include = ["src"]

[tool.ruff]
line-length = 88

[tool.ruff.lint]
select = [
    "E", "F",      # ⟦errors, unused names|||lỗi cơ bản, tên không dùng⟧
    "I",           # ⟦order of the imports|||thứ tự import⟧
    "B",           # ⟦traps such as mutable defaults|||các bẫy như giá trị mặc định dùng chung⟧
    "UP",          # ⟦old notation|||cách viết cũ⟧
    "DTZ",         # ⟦datetime without a zone|||datetime thiếu múi giờ⟧
    "S",           # ⟦security: SQL, shell, secrets|||bảo mật: SQL, shell, bí mật⟧
]

[tool.ruff.lint.per-file-ignores]
"tests/*" = ["S101"]                 # ⟦assert is right in tests|||trong test thì dùng assert là đúng⟧
`;
const B3 = bai({
  so: '6.3', slug: 'py-6-3-pyright-ruff', ten: ['Static checking with pyright and ruff', 'Kiểm tĩnh với pyright và ruff'],
  h2: ['Two reviewers who never get tired', 'Hai người soát mã không bao giờ mệt'],
  moTa: 'ruff check và ruff format thay cho ESLint và Prettier; đọc mã luật, --fix, chọn nhóm luật; pyright chế độ strict; bỏ qua một lỗi đúng cách; cấu hình trong pyproject.toml; chạy ở VS Code, trước commit và trong CI.',
  lead: ['Many mistakes of this course can be found without starting the program: unused variables, a mutable default value, `except` without a name, a possible `None`. `ruff` finds the patterns, `pyright` finds the wrong types. Both need about a second.', 'Nhiều lỗi trong khoá này tìm ra được mà không cần chạy chương trình: biến không dùng, giá trị mặc định dùng chung, `except` không tên, chỗ có thể là `None`. `ruff` tìm các khuôn mã xấu, `pyright` tìm chỗ sai kiểu. Mỗi cái mất khoảng một giây.'],
  khoi: [
    h('1. A file full of old friends', '1. Một tệp toàn người quen cũ'),
    chay({ id: '6-3-ruff', tep: { 'bad.py': `
import json, os
from datetime import datetime

def load(path, seen=[]):
    try:
        rows = open(path).read()
    except:
        return None
    now = datetime.now()
    for i in rows:
        seen.append(i)
    return seen
`, 'pyproject.toml': PP }, an: ['pyproject.toml'], lenh: 'ruff check --output-format concise bad.py' }),
    p('Every line has a code. `ruff rule B006` explains it with an example. The signs `[*]` mark what `ruff check --fix` can repair by itself; the interesting ones you have to think about yourself. You have met them all: the default that remembers (2.2), the bare `except` (5.1), the time without a zone (5.6).', 'Mỗi dòng có một mã luật. `ruff rule B006` giải thích luật đó kèm ví dụ. Dấu `[*]` là chỗ `ruff check --fix` tự sửa được; những chỗ hay ho thì bạn phải tự nghĩ. Bạn đã gặp hết rồi: giá trị mặc định biết nhớ (2.2), `except` trần (5.1), thời điểm không có múi giờ (5.6).'),
    h('2. The settings', '2. Cấu hình'),
    ma('toml', PP, 'pyproject.toml'),
    p('Begin with this list. Do not switch on all rules at once: 400 messages on the first day teach a team only to look away. Add a group when a real mistake has shown that you need it.', 'Bắt đầu bằng danh sách này. Đừng bật mọi luật cùng lúc: ngày đầu hiện 400 thông báo thì cả nhóm chỉ học được cách làm ngơ. Khi một lỗi thật cho thấy cần nhóm luật nào thì mới thêm nhóm đó.'),
    h('3. Formatting is not a discussion', '3. Định dạng không phải chuyện để bàn'),
    chay({ id: '6-3-format', tep: { 'ugly.py': `
def fee(weight,zone = 'inner'):
    prices={'inner':15000,'outer':25000}
    return prices [zone]+max(0,weight-2)*5000
` }, lenh: ['ruff format --diff ugly.py', 'ruff format ugly.py', 'ruff format --check ugly.py'] }),
    p('Like Prettier: one style, nobody argues, and differences in git show only real changes. `ruff format --check` changes nothing and ends with exit code 1 if something is not formatted; that is the form for CI.', 'Như Prettier: một kiểu duy nhất, không ai cãi, và phần khác biệt trong git chỉ còn thay đổi thật. `ruff format --check` không sửa gì, có chỗ chưa định dạng thì thoát với mã 1; đó là dạng dùng trong CI.'),
    h('4. pyright in strict mode', '4. pyright ở chế độ strict'),
    chay({ id: '6-3-strict', tep: { 'pyproject.toml': PP, 'src/report.py': `
import json


def total(text):
    rows = json.loads(text)
    return sum(row["amount"] for row in rows)
`, 'src/report2.py': `
import json


def total(text: str) -> int:
    rows = json.loads(text)
    return sum(row["amuont"] for row in rows)
` }, an: ['pyproject.toml'], lenh: ['pyright src/report.py', 'pyright src/report2.py'] }),
    p('The normal mode is friendly to code without hints. `strict` insists that every parameter has a type. Look at the second file, though: the key is misspelled and pyright says nothing, because `json.loads` returns `Any`, the hole from Lesson 6.2. No mode closes it for you; Pydantic does. Take strict for new projects. In an old one, switch it on file by file with the comment `# pyright: strict` in the first line.', 'Chế độ thường thì dễ tính với mã không ghi kiểu. `strict` đòi tham số nào cũng phải có kiểu. Nhưng hãy nhìn tệp thứ hai: tên khoá gõ sai mà pyright im lặng, vì `json.loads` trả về `Any`, đúng cái lỗ thủng ở Bài 6.2. Không chế độ nào bịt giúp bạn; Pydantic thì có. Dự án mới thì dùng strict. Dự án cũ thì bật dần từng tệp bằng chú thích `# pyright: strict` ở dòng đầu.'),
    h('5. When the tool is wrong', '5. Khi công cụ sai'),
    chay({ id: '6-3-bo-qua', tep: { 'legacy.py': `
import subprocess

LIMIT = "50"

limit: int = LIMIT  # pyright: ignore[reportAssignmentType]  # ⟦reason: old API|||lý do: API cũ⟧
subprocess.run(["ls", "-l"], check=True)  # noqa: S603, S607  # ⟦fixed command|||lệnh cố định⟧
`, 'pyproject.toml': PP }, an: ['pyproject.toml'], chiMa: false, lenh: ['ruff check legacy.py', 'pyright legacy.py'] }),
    p('Always with the code of the rule and a reason. A bare `# type: ignore` or `# noqa` also hides every mistake that comes to this line later. Ten exceptions for the same rule mean: change the settings or the code.', 'Luôn kèm mã luật và lý do. `# type: ignore` hay `# noqa` trơ trọi thì che luôn mọi lỗi sau này rơi vào dòng đó. Mười chỗ ngoại lệ cho cùng một luật nghĩa là nên đổi cấu hình hoặc sửa mã.'),
    h('6. Where the two should run', '6. Nên chạy ở đâu'),
    bang([['Where', 'Ở đâu'], ['How', 'Cách'], ['Catches', 'Bắt được']], [['VS Code', 'VS Code'], ['extensions Ruff and Pylance, format on save', 'tiện ích Ruff và Pylance, định dạng khi lưu'], ['mistakes while you type', 'lỗi ngay lúc gõ']], [['before the commit', 'trước khi commit'], '`uv run ruff check . && uv run pyright`', ['what the editor did not show', 'thứ trình soạn thảo không hiện']], ['CI', ['the same command, with `ruff format --check`', 'vẫn lệnh đó, thêm `ruff format --check`'], ['colleagues without a set-up editor', 'đồng nghiệp chưa cài tiện ích']]),
    js(['ESLint', '`ruff check`', ''], ['Prettier', '`ruff format`', ''], ['`tsc --noEmit`', '`pyright`', ['mypy is the older tool with the same task.', 'mypy là công cụ lâu đời hơn, làm cùng việc.']], ['`// eslint-disable-next-line`', '`# noqa: CODE`', ''], ['`// @ts-expect-error`', '`# pyright: ignore[…]`', '']),
    bay(['green tools, wrong program', 'công cụ xanh, chương trình sai'], 'Neither of the two knows that the fee for the outer zone is 25,000. They find contradictions in the code, not in the business. For that there are tests, Chapter 7.', 'Không công cụ nào biết phí vùng ngoài là 25.000. Chúng tìm chỗ mâu thuẫn trong mã, không tìm được sai sót trong nghiệp vụ. Việc đó là của test, Chương 7.'),
    kexau('The group `S` (from the project Bandit) searches your code for what attackers search: SQL built with f-strings, `shell=True`, `pickle.loads`, `verify=False`, passwords in the text. Automatic scanners run the same rules over every public repository, so run them first.\nDefence: `S` in the list, each `noqa` with a reason that a colleague has read, and the check in CI as a condition for merging, not as a recommendation.', 'Nhóm luật `S` (từ dự án Bandit) tìm trong mã của bạn đúng thứ kẻ tấn công tìm: SQL ghép bằng f-string, `shell=True`, `pickle.loads`, `verify=False`, mật khẩu nằm trong mã. Máy quét tự động chạy những luật này trên mọi kho công khai, vậy bạn hãy chạy trước.\nCách phòng: đưa `S` vào danh sách, `noqa` nào cũng có lý do đã được đồng nghiệp đọc, và phép kiểm trong CI là điều kiện để gộp mã, không phải lời khuyên.'),
  ],
  lab: { phut: 25, viec: [
    ['Save `bad.py` and `pyproject.toml` from this lesson. Rewrite the function so that `ruff check` and `pyright` (strict) are both silent, without a single `noqa` or `ignore`.', 'Lưu `bad.py` và `pyproject.toml` của bài này. Viết lại hàm sao cho `ruff check` và `pyright` (strict) đều im lặng, không dùng `noqa` hay `ignore` nào.'],
    ['The new behaviour: `load(path)` returns the lines of the file as a list, and an empty list if the file does not exist. Every other error goes on.', 'Hành vi mới: `load(path)` trả về các dòng của tệp dạng list, và list rỗng nếu tệp không tồn tại. Lỗi khác thì cho đi tiếp.'],
  ], dat: ['both tools report nothing and the program prints the result below.', 'cả hai công cụ không báo gì và chương trình in ra kết quả bên dưới.'],
  giai: [chay({ id: '6-3-lab', tep: { 'pyproject.toml': PP, 'src/good.py': `
from pathlib import Path


def load(path: Path) -> list[str]:
    try:
        return path.read_text(encoding="utf-8").splitlines()
    except FileNotFoundError:
        return []


#---
if __name__ == "__main__":
    print(len(load(Path("pyproject.toml"))) > 10, load(Path("nothing.txt")))
` }, an: ['pyproject.toml'], lenh: ['ruff check src', 'ruff format --check src', 'pyright', 'python3 src/good.py'] })] },
  tu: [['linter', 'A tool that searches the code for bad patterns.', 'Công cụ tìm khuôn mã xấu.'], ['formatter', 'A tool that writes the code in one fixed style.', 'Công cụ viết lại mã theo một kiểu cố định.', 'bộ định dạng'], ['static check', 'A check without running the program.', 'Phép kiểm không cần chạy chương trình.', 'kiểm tĩnh'], ['strict mode', 'pyright demands a known type everywhere.', 'pyright đòi biết kiểu ở mọi chỗ.', 'chế độ khắt khe']],
  chot: [['`ruff check --fix`, `ruff format`, `pyright`: before every commit.', '`ruff check --fix`, `ruff format`, `pyright`: trước mỗi lần commit.'], ['A few groups of rules, more when a mistake asks for them.', 'Vài nhóm luật thôi, thêm khi có lỗi thật đòi hỏi.'], ['Exceptions with the code of the rule and a reason.', 'Ngoại lệ phải kèm mã luật và lý do.'], ['They find contradictions, not wrong prices.', 'Chúng tìm ra mâu thuẫn, không tìm ra giá sai.']],
  nguon: [['Ruff rules', ['All rules with examples.', 'Mọi luật kèm ví dụ.'], 'https://docs.astral.sh/ruff/rules/'], ['pyright: configuration', ['The modes and every single check.', 'Các chế độ và từng phép kiểm.'], 'https://github.com/microsoft/pyright/blob/main/docs/configuration.md']],
  lien: [[['Quality gate in GitHub Actions', 'Cổng chất lượng trong GitHub Actions'], ['How such commands become a condition for merging.', 'Cách biến các lệnh này thành điều kiện để gộp mã.'], '/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong']],
});

export default [B1, B2, B3];
