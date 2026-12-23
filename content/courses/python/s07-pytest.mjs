/** Chương 7 — pytest. 7.1 căn bản, 7.2 fixture, 7.3 tham số hoá, 7.4 monkeypatch và mock. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai } from './_chung.mjs';
import { DOC_TIEN } from './_mau.mjs';

const FEES = `
def fee(weight: float, zone: str = "inner") -> int:
    if weight <= 0:
        raise ValueError(f"weight must be above 0, got {weight}")
    base = {"inner": 15_000, "outer": 25_000}[zone]
    return base + round(max(0, weight - 2) * 5_000)
`;
const B1 = bai({
  so: '7.1', slug: 'py-7-1-pytest-co-ban', ten: ['pytest basics: functions and assert', 'pytest căn bản: hàm test và assert'],
  h2: ['A plain assert, and the tool explains what went wrong', 'Chỉ một câu assert, công cụ tự giải thích sai ở đâu'],
  moTa: 'Tệp test_*.py, hàm test_*, assert trần có phần so sánh chi tiết; pytest.raises với match; approx cho số thực; capsys và tmp_path; chạy chọn lọc -k, -x, --lf; cấu hình trong pyproject.toml; đọc một lượt đỏ.',
  lead: ['Why tests are worth it, how to name them and which cases to choose is the subject of the course Testing; the card at the end leads there. This chapter is about the Python side: `pytest`, a tool so convenient that you will also use it for small scripts.', 'Vì sao nên viết test, đặt tên thế nào, chọn ca nào là chuyện của khoá Testing; thẻ ở cuối bài dẫn sang đó. Chương này nói về phía Python: `pytest`, một công cụ tiện tới mức script nhỏ bạn cũng sẽ muốn dùng.'],
  khoi: [
    h('1. The first run', '1. Lượt chạy đầu tiên'),
    chay({ id: '7-1-dau', tep: { 'fees.py': FEES, 'test_fees.py': `
from fees import fee


def test_light_parcel_costs_only_the_base():
    assert fee(1) == 15_000


def test_every_kg_above_two_costs_more():
    assert fee(4, "outer") == 35_000


def test_orders_per_city():
    assert {"HN": 2, "DN": 1} == {"HN": 2, "DN": 3}
` }, lenh: 'pytest' }),
    ul(['pytest finds files called `test_*.py` (other projects write `fees_test.py`, that works, too) and in them functions called `test_*`. No class, no registration, no `describe`.', 'pytest tìm các tệp tên `test_*.py` (dự án khác hay viết `fees_test.py`, cũng được) và trong đó các hàm tên `test_*`. Không cần class, không cần đăng ký, không có `describe`.'],
      ['There is no `expect(…).toEqual(…)`. The plain `assert` of Python is enough, because pytest rewrites it and shows both sides and the exact difference.', 'Không có `expect(…).toEqual(…)`. Câu `assert` bình thường của Python là đủ, vì pytest viết lại nó và cho thấy cả hai vế cùng đúng chỗ khác nhau.'],
      ['Install it for the project with `uv add --dev pytest`, start it with `uv run pytest`. (The file lies next to the module here; in a real project it lies in `tests/`, and the installed package is found by its name.)', 'Cài cho dự án bằng `uv add --dev pytest`, chạy bằng `uv run pytest`. (Ở đây tệp test nằm cạnh module; trong dự án thật nó nằm ở `tests/`, và package đã cài thì được tìm theo tên.)']),
    h('2. Errors, decimals, output, files', '2. Lỗi, số lẻ, chữ in ra, tệp'),
    chay({ id: '7-1-cong-cu', tep: { 'fees.py': FEES, 'test_more.py': `
import pytest
from fees import fee


def test_zero_kg_is_refused():
    with pytest.raises(ValueError, match="above 0"):
        fee(0)


def test_average():
    assert sum([0.1, 0.2]) / 2 == pytest.approx(0.15)


def test_prints_the_price(capsys):
    print(fee(1))
    assert capsys.readouterr().out == "15000\\n"


def test_writes_a_file(tmp_path):
    target = tmp_path / "out.txt"              # ⟦a fresh folder for each test|||mỗi test một thư mục mới⟧
    target.write_text("Huế", encoding="utf-8")
    assert target.read_text(encoding="utf-8") == "Huế"
` }, an: ['fees.py'], lenh: 'pytest -v' }),
    p('`capsys` and `tmp_path` are written as parameters, and pytest supplies them. This is the subject of the next lesson. In `pytest.raises` keep only the one line that should fail inside the block; otherwise an error in the preparation makes the test green.', '`capsys` và `tmp_path` được viết như tham số, và pytest tự đưa vào. Bài sau nói về chuyện đó. Trong `pytest.raises`, chỉ để đúng một dòng phải hỏng nằm trong khối; không thì một lỗi ở phần chuẩn bị cũng làm test xanh.'),
    h('3. Not everything, every time', '3. Không phải lần nào cũng chạy hết'),
    bang([['Command', 'Lệnh'], ['Runs', 'Chạy gì']], ['`pytest tests/test_fees.py`', ['one file', 'một tệp']], ['`pytest -k "light or zero"`', ['tests whose name contains the word', 'test có tên chứa chữ đó']], ['`pytest -x`', ['stop at the first red one', 'dừng ở test đỏ đầu tiên']], ['`pytest --lf`', ['only the red ones of the last run', 'chỉ những test đỏ của lượt trước']], ['`pytest -q`, `-v`, `-vv`', ['less, more, the complete difference', 'gọn, chi tiết, đầy đủ phần khác nhau']], ['`pytest --durations=5`', ['the five slowest', 'năm test chậm nhất']], ['`pytest --pdb`', ['stops at the error and lets you look at the variables', 'dừng ngay chỗ lỗi và cho bạn xem các biến']]),
    p('The daily rhythm: `pytest -x --lf` until green, then once `pytest` for everything. In VS Code the extension Python shows the same tests with a play button and lets you stop in the debugger.', 'Nhịp làm việc hằng ngày: `pytest -x --lf` tới khi xanh, rồi một lượt `pytest` cho tất cả. Trong VS Code, tiện ích Python hiện đúng các test đó kèm nút chạy, và cho dừng trong trình gỡ lỗi.'),
    p('Which lines has no test ever touched? `uv add --dev pytest-cov`, then `pytest --cov=saomai --cov-branch --cov-report=term-missing`. The column `Missing` shows them. It does not say that the others are right: a test without `assert` gives 100% as well.', 'Dòng nào chưa có test nào chạm tới? `uv add --dev pytest-cov`, rồi `pytest --cov=saomai --cov-branch --cov-report=term-missing`. Cột `Missing` chỉ ra chúng. Nó không nói dòng đã chạm là đúng: test không có `assert` vẫn cho 100%.'),
    h('4. Settings', '4. Cấu hình'),
    chay({ id: '7-1-cau-hinh', tep: { 'pyproject.toml': `
[tool.pytest]
testpaths = ["tests"]
strict = true                      # ⟦unknown settings and marks are errors|||cấu hình lạ, nhãn lạ đều là lỗi⟧
filterwarnings = ["error"]         # ⟦a forgotten warning turns red|||cảnh báo bị bỏ quên cũng thành đỏ⟧
`, 'tests/test_time.py': `
import warnings


def test_old_function():
    warnings.warn("use the new one", DeprecationWarning)
` }, lenh: 'pytest -q ⟨4⟩' }),
    p('(`[tool.pytest]` exists since pytest 9; older projects write `[tool.pytest.ini_options]`.) Warnings announce the errors of next year. Whoever makes them red repairs one line now instead of forty at the next upgrade.', '(`[tool.pytest]` có từ pytest 9; dự án cũ viết `[tool.pytest.ini_options]`.) Cảnh báo là lời báo trước lỗi của năm sau. Cho nó thành đỏ thì bây giờ sửa một dòng, thay vì sửa bốn mươi dòng ở lần nâng cấp tới.'),
    js(['`expect(a).toEqual(b)`', '`assert a == b`', ['`==` compares contents in Python.', 'Trong Python `==` so theo nội dung.']], ['`expect(a).toBe(b)`', '`assert a is b`', ''], ['`expect(f).toThrow(/x/)`', '`with pytest.raises(E, match="x"):`', ''], ['`toBeCloseTo`', '`pytest.approx`', ''], ['`describe`', ['a file, or a class `TestFees`', 'một tệp, hoặc class `TestFees`'], ''], ['`test.only`, `test.skip`', '`-k`, `@pytest.mark.skip`', '']),
    bay(['a green run with 0 tests', 'chạy xanh mà không có test nào'], 'A file `check_fees.py` or a function `check_fee` is not found, and nobody says so. pytest ends with exit code 5 if it has collected nothing at all, but one overlooked file among twenty is silent. Look at the number at the end: “41 passed” yesterday, “38 passed” today?', 'Tệp `check_fees.py` hay hàm `check_fee` thì pytest không tìm thấy, mà cũng không ai báo. Không gom được test nào thì pytest thoát với mã 5, nhưng sót một tệp giữa hai mươi tệp thì im lặng. Hãy nhìn con số ở cuối: hôm qua “41 passed”, hôm nay “38 passed”?'),
    kexau('An attacker who wants to hide a change in your project does not touch the test, he makes it empty: `assert (fee(1) == 15_000, "price")` is a pair with two elements, never empty, **always true**. It looks like a stricter test than before.\nDefence: pytest itself warns (`PytestAssertRewriteWarning: assertion is always true`), and with `filterwarnings = ["error"]` from above the run turns red. (Without this setting the warning appears only in the first run after a change.) ruff finds it as well (rule F631). And for every test that protects money or rights: see it red once. Change the code on purpose, run it, change it back.', 'Kẻ muốn giấu một thay đổi trong dự án của bạn không đụng vào test, họ làm nó rỗng ruột: `assert (fee(1) == 15_000, "price")` là một cặp hai phần tử, không bao giờ rỗng, **luôn đúng**. Nhìn còn có vẻ chặt hơn trước.\nCách phòng: chính pytest đã cảnh báo (`PytestAssertRewriteWarning: assertion is always true`), và có `filterwarnings = ["error"]` ở trên thì lượt chạy chuyển đỏ. (Không có thiết lập này thì cảnh báo chỉ hiện ở lần chạy đầu sau khi sửa tệp.) ruff cũng tìm ra (luật F631). Và test nào bảo vệ tiền hay quyền thì phải nhìn thấy nó đỏ một lần. Cố ý sửa mã cho sai, chạy, rồi sửa lại.'),
  ],
  lab: { phut: 25, viec: [
    ['Take `amount_of` from Lesson 1.4 as `amounts.py`. Write `test_amounts.py` with at least five test functions, each with a name that says the rule.', 'Lấy `amount_of` của Bài 1.4 thành `amounts.py`. Viết `test_amounts.py` có ít nhất năm hàm test, tên mỗi hàm nói lên một luật.'],
    ['Cover: thousands with a point and with a comma, a unit, an unclear number, an empty text, letters.', 'Phủ đủ: hàng nghìn viết bằng chấm và bằng phẩy, có đơn vị, số không rõ, chuỗi trống, chữ.'],
    ['Then break `amount_of` on purpose: replace `len(group) != 3` by `len(group) > 3`. At least one test must turn red. If none does, a case is missing.', 'Sau đó cố ý làm hỏng `amount_of`: thay `len(group) != 3` bằng `len(group) > 3`. Ít nhất một test phải đỏ. Không test nào đỏ tức là còn thiếu ca.'],
  ], dat: ['green with the original, red with the broken version.', 'xanh với bản gốc, đỏ với bản bị làm hỏng.'],
  giai: [chay({ id: '7-1-lab', tep: { 'amounts.py': DOC_TIEN, 'test_amounts.py': `
from amounts import amount_of


def test_point_and_comma_both_separate_thousands():
    assert amount_of("1.250.000") == 1_250_000
    assert amount_of("1,250,000") == 1_250_000


def test_the_unit_is_ignored():
    assert amount_of("45.000 đ") == 45_000
    assert amount_of("45000VND") == 45_000


def test_an_unclear_number_is_not_guessed():
    assert amount_of("12.5") is None


def test_an_empty_text_is_no_amount():
    assert amount_of("") is None


def test_letters_are_no_amount():
    assert amount_of("see mail") is None
`, 'break.py': `
from pathlib import Path

code = Path("amounts.py").read_text(encoding="utf-8")
broken = code.replace("len(group) != 3", "len(group) > 3")
Path("amounts.py").write_text(broken, encoding="utf-8")
` }, an: ['amounts.py'], lenh: ['pytest -q', 'python3 break.py', 'pytest -q ⟨2⟩'], win: ['pytest -q', 'python break.py', 'pytest -q'] })] },
  tu: [['test runner', 'The program that finds and runs tests.', 'Chương trình tìm và chạy các test.'], ['collected', 'Found by pytest before running.', 'Được pytest tìm thấy trước khi chạy.'], ['`approx`', 'Equal within a tiny distance, for decimals.', 'Bằng nhau trong sai số rất nhỏ, dành cho số lẻ.'], ['mark', 'A label on a test, such as skip.', 'Nhãn dán lên test, ví dụ skip.', 'nhãn']],
  chot: [['`test_*.py`, `test_*`, plain `assert`.', '`test_*.py`, `test_*`, `assert` trần.'], ['`raises(…, match=…)` with exactly one line inside.', '`raises(…, match=…)` với đúng một dòng bên trong.'], ['`-x --lf` while repairing, everything before the commit.', '`-x --lf` lúc đang sửa, chạy hết trước khi commit.'], ['A test that was never red has proved nothing.', 'Test chưa từng đỏ thì chưa chứng minh được gì.']],
  nguon: [['pytest: get started', ['The official introduction.', 'Bài mở đầu chính thức.'], 'https://docs.pytest.org/en/stable/getting-started.html'], ['pytest: assertions', ['Everything about assert, raises and approx.', 'Mọi thứ về assert, raises và approx.'], 'https://docs.pytest.org/en/stable/how-to/assert.html']],
  lien: [[['Names and structure of good tests', 'Tên và cấu trúc của một test tốt'], ['Arrange, act, assert, and names that read like rules.', 'Chuẩn bị, làm, kiểm, và những cái tên đọc lên như luật.'], '/courses/testing/learn?lessonSlug=tst-1-3-ten-test'], [['The test pyramid', 'Kim tự tháp test'], ['How many tests of which kind.', 'Loại test nào thì nên có bao nhiêu.'], '/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap']],
});

const B2 = bai({
  so: '7.2', slug: 'py-7-2-fixture', ten: ['Fixtures and setup/teardown', 'Fixture và chuẩn bị/dọn dẹp'],
  h2: ['Say what you need, and it is there', 'Chỉ cần nói mình cần gì, thứ đó có sẵn'],
  moTa: 'Fixture là hàm chuẩn bị được gọi theo tên tham số; yield để dọn dẹp; fixture dùng fixture; conftest.py; phạm vi function và session; fixture trả về hàm tạo; khi nào không dùng fixture.',
  lead: ['In Jest you write `beforeEach` and fill variables outside the tests. In pytest a test says in its parameters what it needs, and pytest prepares exactly this. It is the `with` of Lesson 5.2 in another form.', 'Trong Jest bạn viết `beforeEach` rồi đổ dữ liệu vào các biến nằm ngoài test. Trong pytest, mỗi test khai ở tham số mình cần gì, và pytest chuẩn bị đúng thứ đó. Đây là `with` của Bài 5.2 dưới một hình dạng khác.'],
  khoi: [
    h('1. Preparation with a name', '1. Phần chuẩn bị có tên'),
    chay({ id: '7-2-dau', tep: { 'test_day.py': `
import csv

import pytest


@pytest.fixture
def day_file(tmp_path):
    """⟦a small day sheet with one broken row|||tờ ghi trong ngày cỡ nhỏ, có một dòng hỏng⟧"""
    path = tmp_path / "day.csv"
    path.write_text("code;amount\\nSM-1;5000\\nSM-2;x\\n", encoding="utf-8")
    print("prepared")
    yield path
    print("tidied up")


def amounts(path):
    with path.open(encoding="utf-8", newline="") as f:
        return [row["amount"] for row in csv.DictReader(f, delimiter=";")]


def test_reads_all_rows(day_file):
    assert amounts(day_file) == ["5000", "x"]


def test_can_be_changed_without_harm(day_file):
    day_file.write_text("code;amount\\n", encoding="utf-8")
    assert amounts(day_file) == []
` }, lenh: 'pytest -q -s' }),
    p('(`-s` shows what is printed.) Each test gets its **own** file: the second one empties it, and the first would not notice, in whatever order they run. Everything behind `yield` is the tidying up, also after a failed test. A fixture can use other fixtures, here `tmp_path`.', '(`-s` cho thấy những gì được in ra.) Mỗi test có tệp **riêng**: test thứ hai xoá trắng nó mà test đầu không hề hay, chạy theo thứ tự nào cũng vậy. Mọi thứ sau `yield` là phần dọn dẹp, test hỏng cũng chạy. Fixture dùng được fixture khác, ở đây là `tmp_path`.'),
    h('2. Shared by the whole project: conftest.py', '2. Dùng chung cho cả dự án: conftest.py'),
    chay({ id: '7-2-conftest', tep: { 'tests/conftest.py': `
import sqlite3

import pytest


@pytest.fixture(scope="session")
def price_list():
    print("\\n[loaded once]")                       # ⟦slow and never changed|||chậm và không bao giờ bị sửa⟧
    return {"inner": 15_000, "outer": 25_000}


@pytest.fixture
def make_order():
    """⟦a factory: the test says only what matters|||hàm tạo: test chỉ nêu phần quan trọng⟧"""
    def make(**changes):
        order = {"code": "SM-1", "city": "HN", "amount": 5000, "state": "ok"}
        return order | changes
    return make
`.replace('import sqlite3\n\n', ''), 'tests/test_a.py': `
def test_late_orders_are_counted(make_order):
    orders = [make_order(), make_order(state="late"), make_order(state="late")]
    assert sum(order["state"] == "late" for order in orders) == 2


def test_outer_is_more_expensive(price_list):
    assert price_list["outer"] > price_list["inner"]
`, 'tests/test_b.py': `
def test_inner(price_list):
    assert price_list["inner"] == 15_000
` }, lenh: 'pytest -q -s' }),
    ul(['Fixtures in `conftest.py` are visible for all tests in this folder and below. There is no import; pytest finds the file by its name.', 'Fixture trong `conftest.py` thấy được từ mọi test trong thư mục đó và bên dưới. Không cần import; pytest tìm tệp theo tên.'],
      ['`scope="session"` prepares once for the whole run. Only for things that are slow **and** are not changed by any test: a price list, a started server. Shared lists and dicts that a test changes are the classic reason for “green alone, red together”.', '`scope="session"` chỉ chuẩn bị một lần cho cả lượt chạy. Chỉ dùng cho thứ vừa chậm **vừa** không test nào sửa: bảng giá, máy chủ đã bật. List hay dict dùng chung mà bị một test sửa là lý do kinh điển của cảnh “chạy riêng thì xanh, chạy chung thì đỏ”.'],
      ['The factory keeps tests short. `make_order(state="late")` shows at a glance what this test is about; a complete order with nine fields hides it.', 'Hàm tạo giữ cho test ngắn. `make_order(state="late")` nhìn là biết test nói về cái gì; một đơn đủ chín trường thì che mất điều đó.']),
    h('3. Built-in fixtures', '3. Fixture có sẵn'),
    bang([['Name', 'Tên'], ['Gives', 'Cho gì']], ['`tmp_path`', ['a fresh folder as `Path`', 'một thư mục mới, dạng `Path`']], ['`monkeypatch`', ['change something and put it back (7.4)', 'đổi một thứ rồi tự trả lại (7.4)']], ['`capsys`', ['what was printed', 'những gì đã in ra']], ['`caplog`', ['what was logged', 'những gì đã ghi log']], ['`request`', ['information about the running test', 'thông tin về test đang chạy']]),
    chay({ id: '7-2-caplog', tep: { 'test_log.py': `
import logging

log = logging.getLogger("orders")


def load(rows):
    for number, row in enumerate(rows, start=1):
        if not row.isdecimal():
            log.warning("row %d skipped: %r", number, row)
    return [int(row) for row in rows if row.isdecimal()]


def test_bad_rows_are_reported(caplog):
    assert load(["1", "x"]) == [1]
    assert caplog.messages == ["row 2 skipped: 'x'"]
` }, lenh: 'pytest -q' }),
    p('A row that is skipped without a word is a mistake (Lesson 5.8), so the warning is part of the behaviour, and it deserves a test.', 'Bỏ qua một dòng mà không nói gì là lỗi (Bài 5.8), vậy lời cảnh báo là một phần của hành vi, và nó xứng đáng có một test.'),
    js(['`beforeEach` / `afterEach`', ['fixture with `yield`', 'fixture có `yield`'], ['Only for tests that ask for it.', 'Chỉ cho test nào xin.']], ['`beforeAll`', '`scope="session"`, `"module"`', ''], ['`jest.setup.js`', '`conftest.py`', ''], ['`jest.spyOn(console, "log")`', '`capsys`', '']),
    bay(['fixtures as decoration', 'fixture để trang trí'], 'Six fixtures in a chain, `user` needs `company` needs `database`…, and nobody can say any more what a test really checks. If a value is used by one test, write it into the test. `autouse=True` (runs for every test without being asked for) only for safety nets, such as “no test may reach the network”.', 'Sáu fixture nối đuôi, `user` cần `company` cần `database`…, và không ai còn nói được một test thật sự kiểm cái gì. Giá trị chỉ một test dùng thì viết thẳng vào test. `autouse=True` (chạy cho mọi test dù không ai xin) chỉ dành cho lưới an toàn, kiểu “không test nào được chạm vào mạng”.'),
    kexau('Test data like to come from production: “just copy the real customers”. The file then lies in git, on every laptop and in the CI logs, without any protection. That is a data leak with a commit message.\nDefence: invented data from a factory. If you need a real case, keep only the shape of the problem (a name with a combined accent, a price with two points), not the person.', 'Dữ liệu test hay được lấy từ hệ thống thật: “chép khách thật vào cho nhanh”. Thế là tệp nằm trong git, trên mọi laptop và trong log của CI, không có lớp bảo vệ nào. Đó là một vụ lộ dữ liệu có kèm lời commit.\nCách phòng: dữ liệu bịa từ hàm tạo. Cần một ca thật thì chỉ giữ hình dạng của vấn đề (cái tên có dấu tổ hợp, số tiền có hai dấu chấm), không giữ con người.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `inbox.py` with `pending(folder)`: the names of all `.csv` files in the folder, sorted, without those that also exist in the subfolder `done`.', 'Viết `inbox.py` có `pending(folder)`: tên mọi tệp `.csv` trong thư mục, đã sắp, trừ những tệp cũng có trong thư mục con `done`.'],
    ['Write a fixture `inbox` that returns a function: `inbox("a.csv", "b.csv", done=["a.csv"])` creates these empty files in a fresh folder and returns the folder.', 'Viết fixture `inbox` trả về một hàm: `inbox("a.csv", "b.csv", done=["a.csv"])` tạo các tệp trống đó trong một thư mục mới và trả về thư mục.'],
    ['Four tests: normal case, everything done, no folder `done` at all, other endings are ignored.', 'Bốn test: ca thường, đã làm hết, không có thư mục `done`, bỏ qua đuôi khác.'],
  ], dat: ['four green tests, none of them longer than three lines.', 'bốn test xanh, không test nào dài quá ba dòng.'],
  giai: [chay({ id: '7-2-lab', tep: { 'inbox.py': `
from pathlib import Path


def pending(folder: Path) -> list[str]:
    done = {path.name for path in (folder / "done").glob("*.csv")}
    names = {path.name for path in folder.glob("*.csv")}
    return sorted(names - done)
`, 'test_inbox.py': `
import pytest
from inbox import pending


@pytest.fixture
def inbox(tmp_path):
    def make(*names, done=None):
        for name in names:
            (tmp_path / name).touch()
        if done is not None:
            (tmp_path / "done").mkdir()
            for name in done:
                (tmp_path / "done" / name).touch()
        return tmp_path
    return make


def test_finished_files_are_left_out(inbox):
    folder = inbox("c.csv", "a.csv", "b.csv", done=["a.csv"])
    assert pending(folder) == ["b.csv", "c.csv"]


def test_nothing_left(inbox):
    assert pending(inbox("a.csv", done=["a.csv"])) == []


def test_the_folder_done_may_be_missing(inbox):
    assert pending(inbox("a.csv")) == ["a.csv"]


def test_other_files_are_ignored(inbox):
    assert pending(inbox("a.csv", "notes.txt", "b.xlsx", done=[])) == ["a.csv"]
` }, lenh: 'pytest -q' })] },
  tu: [['fixture', 'A function that prepares something for tests; asked for by the name of a parameter.', 'Hàm chuẩn bị một thứ cho test; xin bằng tên tham số.'], ['teardown', 'The part behind `yield`.', 'Phần nằm sau `yield`.', 'dọn dẹp'], ['scope', 'How long a fixture lives: function, module, session.', 'Fixture sống bao lâu: function, module, session.', 'phạm vi'], ['factory', 'A fixture that returns a function for making things.', 'Fixture trả về một hàm để tạo đồ.', 'hàm tạo']],
  chot: [['Parameters say what a test needs.', 'Tham số nói một test cần gì.'], ['Behind `yield` stands the tidying up.', 'Sau `yield` là phần dọn dẹp.'], ['Wide scopes only for things that nobody changes.', 'Phạm vi rộng chỉ dành cho thứ không ai sửa.'], ['A factory with defaults keeps the point of the test visible.', 'Hàm tạo có mặc định giúp nhìn rõ test nhắm vào đâu.']],
  nguon: [['pytest: fixtures', ['The complete guide.', 'Hướng dẫn đầy đủ.'], 'https://docs.pytest.org/en/stable/how-to/fixtures.html'], ['Built-in fixtures', ['The list with examples.', 'Danh sách kèm ví dụ.'], 'https://docs.pytest.org/en/stable/reference/fixtures.html']],
});

const B3 = bai({
  so: '7.3', slug: 'py-7-3-parametrize', ten: ['Parametrized tests', 'Test tham số hoá'],
  h2: ['One rule, twenty cases, no copying', 'Một luật, hai mươi ca, không chép qua chép lại'],
  moTa: '@pytest.mark.parametrize, đặt tên ca bằng id, nhiều tham số, xfail cho lỗi đã biết, đọc ca từ tệp CSV do văn phòng điền, và Hypothesis: để máy tự nghĩ ra ca.',
  lead: ['Rules have borders: 2 kg, 60 minutes, the 31st. Each border needs three cases, and three copied test functions differ in one number that nobody sees any more. Write the rule once and the cases as a table.', 'Luật nào cũng có ranh giới: 2 kg, 60 phút, ngày 31. Mỗi ranh giới cần ba ca, mà ba hàm test chép ra thì chỉ khác nhau một con số, chẳng ai còn nhìn thấy. Hãy viết luật một lần và viết các ca thành bảng.'],
  khoi: [
    h('1. The table of cases', '1. Bảng các ca'),
    chay({ id: '7-3-bang', tep: { 'fees.py': FEES, 'test_fees.py': `
import pytest
from fees import fee


@pytest.mark.parametrize(
    ("weight", "zone", "expected"),
    [
        pytest.param(1, "inner", 15_000, id="light"),
        pytest.param(2, "inner", 15_000, id="exactly 2 kg"),
        pytest.param(2.1, "inner", 15_500, id="just above"),
        pytest.param(4, "outer", 35_000, id="heavy, outer"),
        pytest.param(4, "inner", 20_000, id="heavy, inner"),
    ],
)
def test_fee(weight, zone, expected):
    assert fee(weight, zone) == expected
` }, an: ['fees.py'], lenh: 'pytest -v' }),
    p('(`fees.py` is the one from Lesson 7.1.) Each line is a test of its own: one red case does not hide the others, and `pytest -k outer` runs only this one. The `id` says **why** the case exists. Without it the name is `4-inner-20000`, and in a year nobody knows what was special about it. (By the way, one case is wrong. Who is right, the code or the table? Ask the price list, not the program.)', '(`fees.py` là tệp của Bài 7.1.) Mỗi dòng là một test riêng: một ca đỏ không che các ca khác, và `pytest -k outer` chỉ chạy đúng ca đó. `id` nói **vì sao** có ca này. Không có nó thì tên là `4-inner-20000`, và một năm sau không ai biết nó đặc biệt ở chỗ nào. (Nhân tiện, có một ca sai. Mã đúng hay bảng đúng? Hãy hỏi bảng giá, đừng hỏi chương trình.)'),
    h('2. Known errors and unfinished cases', '2. Lỗi đã biết và ca chưa làm'),
    chay({ id: '7-3-xfail', tep: { 'test_phone.py': `
import pytest


def clean_phone(text):
    return text.replace(" ", "").replace("+84", "0")


@pytest.mark.parametrize(("text", "expected"), [
    ("0912 345 678", "0912345678"),
    ("+84 912 345 678", "0912345678"),
    pytest.param("84912345678", "0912345678",
                 marks=pytest.mark.xfail(reason="ticket SM-88: 84 without a plus")),
])
def test_clean_phone(text, expected):
    assert clean_phone(text) == expected
` }, lenh: 'pytest -q -rx' }),
    p('`xfail` means: we know it, it is written down, it does not make the run red. As soon as somebody repairs it, the run reports “xpassed”, with `strict = true` as an error, so that the mark is removed. A commented-out test tells nobody anything.', '`xfail` nghĩa là: mình biết rồi, đã ghi lại, không làm lượt chạy đỏ. Khi có người sửa xong thì lượt chạy báo “xpassed”, có `strict = true` thì thành lỗi luôn, để nhớ gỡ nhãn. Còn một test bị chú thích đi thì chẳng nói được gì với ai.'),
    h('3. Cases that the office writes', '3. Ca do văn phòng tự điền'),
    chay({ id: '7-3-csv', tep: { 'fees.py': FEES, 'cases.csv': `
#---
why;weight;zone;expected
cheapest parcel;0.5;inner;15000
border;2;outer;25000
the case of 12 March;7.5;outer;52500
`, 'test_cases.py': `
import csv
from pathlib import Path

import pytest
from fees import fee

FILE = Path(__file__).parent / "cases.csv"
with FILE.open(encoding="utf-8-sig", newline="") as f:
    CASES = list(csv.DictReader(f, delimiter=";"))


@pytest.mark.parametrize("case", CASES, ids=[case["why"] for case in CASES])
def test_agreed_cases(case):
    assert fee(float(case["weight"]), case["zone"]) == int(case["expected"])
` }, an: ['fees.py'], lenh: 'pytest -v ⟨5⟩' }),
    p('(`fees.py` as before.) The people who know the rule can read and extend this table without knowing Python. When they say “it is wrong again”, the answer is: write the line into the table. This is the shortest way from a complaint to a test, and in the final project you will work this way.', '(`fees.py` vẫn như cũ.) Những người nắm luật đọc được và điền thêm được bảng này mà không cần biết Python. Khi họ nói “lại sai rồi”, câu trả lời là: ghi dòng đó vào bảng. Đó là con đường ngắn nhất từ một lời than phiền tới một ca test, và trong dự án cuối bạn sẽ làm theo cách này.'),
    h('4. Let the computer think up cases', '4. Để máy tự nghĩ ra ca'),
    chay({ id: '7-3-hypothesis', tep: { 'money.py': `
def show(amount: int) -> str:
    """1250000 -> '1.250.000 đ'"""
    text = str(amount)
    parts = []
    while text:
        parts.insert(0, text[-3:])
        text = text[:-3]
    return ".".join(parts) + " đ"


def read(text: str) -> int:
    return int(text.removesuffix(" đ").replace(".", ""))
`, 'test_money.py': `
from hypothesis import given
from hypothesis import strategies as st
from money import read, show


@given(st.integers())
def test_show_and_read_are_opposites(amount):
    assert read(show(amount)) == amount


@given(st.integers())
def test_groups_have_three_digits(amount):
    first, *rest = show(amount).removesuffix(" đ").split(".")
    assert 1 <= len(first.removeprefix("-")) <= 3
    assert all(len(group) == 3 for group in rest)
` }, lenh: 'pytest -q ⟨8⟩' }),
    p('`uv add --dev hypothesis`. You do not write examples but a **property** that must always hold, and the library tries a hundred values, looks for ugly ones, and shrinks the failure to the smallest example. Nobody here had thought of negative amounts: −100 becomes `-.100`, a refund on a receipt. Good properties: there and back gives the same; the parts add up to the whole; twice is the same as once; the slow simple version and the fast one agree.', '`uv add --dev hypothesis`. Bạn không viết ví dụ mà viết một **tính chất** phải luôn đúng, còn thư viện thử một trăm giá trị, cố tìm những giá trị xấu xí, rồi thu gọn chỗ hỏng về ví dụ nhỏ nhất. Ở đây chưa ai nghĩ tới số tiền âm: −100 thành `-.100`, tức là một khoản hoàn tiền in trên biên lai. Những tính chất hay dùng: đi rồi về thì như cũ; các phần cộng lại bằng tổng; làm hai lần như làm một lần; bản chậm mà đơn giản và bản nhanh cho cùng kết quả.'),
    js(['`test.each([[1, 2], …])("%i", …)`', '`@pytest.mark.parametrize`', ''], ['`test.failing`', '`pytest.mark.xfail`', ''], ['`fast-check`', '`hypothesis`', '']),
    bay(['the test calculates the expected value itself', 'test tự tính lấy kết quả mong đợi'], '`expected = 15_000 + (weight - 2) * 5_000` in the test repeats the code, together with its mistake. Expected values come from outside: the price list, the old invoice, a calculation on paper.', 'Viết `expected = 15_000 + (weight - 2) * 5_000` trong test là chép lại mã, chép luôn cả lỗi. Kết quả mong đợi phải tới từ bên ngoài: bảng giá, hoá đơn cũ, phép tính trên giấy.'),
    kexau('Attackers think in borders: 0, −1, a number one above the limit, an empty text, a text with a million characters, `nan` and `inf` (our `fee(float("nan"))` answers 15000: every comparison with nan is false), a digit from another alphabet (`"٣".isdigit()` is true in Python). Your table of cases should contain what they try first.\nDefence: a fixed row of nasty values for every function that takes input from outside, kept in one place and used with `parametrize`; and Hypothesis with `st.text()` against every reader, with the property “a value or a ValueError, never another error”.', 'Kẻ tấn công nghĩ theo ranh giới: 0, −1, số lớn hơn hạn mức đúng một đơn vị, chuỗi rỗng, chuỗi một triệu ký tự, `nan` và `inf` (hàm `fee(float("nan"))` của ta trả lời 15000: so sánh nào với nan cũng ra sai), chữ số của bảng chữ cái khác (trong Python `"٣".isdigit()` là đúng). Bảng ca của bạn nên có sẵn những thứ họ thử đầu tiên.\nCách phòng: một dãy giá trị khó chịu cố định cho mọi hàm nhận dữ liệu từ ngoài, để ở một chỗ và dùng qua `parametrize`; và cho Hypothesis với `st.text()` thử mọi hàm đọc, tính chất là “ra giá trị hoặc ra ValueError, không bao giờ ra lỗi khác”.'),
  ],
  lab: { phut: 30, viec: [
    ['Repair `show` so that negative amounts are right (`-1.250.000 đ`). Keep both property tests.', 'Sửa `show` để số âm ra đúng (`-1.250.000 đ`). Giữ nguyên hai test tính chất.'],
    ['Add a parametrized test with five agreed cases, each with an `id`: 0, 999, 1000, 1250000, −500.', 'Thêm một test tham số hoá với năm ca đã thống nhất, ca nào cũng có `id`: 0, 999, 1000, 1250000, −500.'],
  ], dat: ['seven green tests.', 'bảy test xanh.'],
  giai: [chay({ id: '7-3-lab', tep: { 'money.py': `
def show(amount: int) -> str:
    sign = "-" if amount < 0 else ""
    text = str(abs(amount))
    parts = []
    while text:
        parts.insert(0, text[-3:])
        text = text[:-3]
    return sign + ".".join(parts) + " đ"


def read(text: str) -> int:
    return int(text.removesuffix(" đ").replace(".", ""))
`, 'test_money.py': `
import pytest
from hypothesis import given
from hypothesis import strategies as st
from money import read, show


@pytest.mark.parametrize(("amount", "expected"), [
    pytest.param(0, "0 đ", id="nothing"),
    pytest.param(999, "999 đ", id="no separator yet"),
    pytest.param(1000, "1.000 đ", id="first separator"),
    pytest.param(1_250_000, "1.250.000 đ", id="two separators"),
    pytest.param(-500, "-500 đ", id="refund"),
])
def test_show(amount, expected):
    assert show(amount) == expected


@given(st.integers())
def test_show_and_read_are_opposites(amount):
    assert read(show(amount)) == amount


@given(st.integers())
def test_groups_have_three_digits(amount):
    first, *rest = show(amount).removesuffix(" đ").split(".")
    assert 1 <= len(first.removeprefix("-")) <= 3
    assert all(len(group) == 3 for group in rest)
` }, lenh: 'pytest -q' }), p('`f"{amount:,} đ".replace(",", ".")` would do the same in one line; the long version is here so that there is something to break.', '`f"{amount:,} đ".replace(",", ".")` làm được y như vậy trong một dòng; bản dài ở đây là để có chỗ mà hỏng.')] },
  tu: [['parametrize', 'Run one test function with many cases.', 'Chạy một hàm test với nhiều ca.', 'tham số hoá'], ['id', 'The readable name of a case.', 'Tên dễ đọc của một ca.'], ['xfail', 'Expected to fail, with a reason.', 'Biết trước là hỏng, có ghi lý do.'], ['property-based test', 'A rule for all values instead of examples.', 'Một luật cho mọi giá trị thay vì vài ví dụ.', 'test theo tính chất']],
  chot: [['Cases as a table, each with an `id` that says why.', 'Các ca viết thành bảng, mỗi ca có `id` nói vì sao.'], ['Three cases at every border: below, exactly, above.', 'Mỗi ranh giới ba ca: dưới, đúng bằng, trên.'], ['Expected values come from outside, never from the same formula.', 'Kết quả mong đợi lấy từ bên ngoài, không lấy từ cùng công thức.'], ['Hypothesis finds the cases nobody thought of.', 'Hypothesis tìm ra những ca không ai nghĩ tới.']],
  nguon: [['pytest: parametrize', ['All forms with examples.', 'Mọi dạng kèm ví dụ.'], 'https://docs.pytest.org/en/stable/how-to/parametrize.html'], ['Hypothesis', ['Quick start and strategies.', 'Bắt đầu nhanh và các kiểu dữ liệu.'], 'https://hypothesis.readthedocs.io/en/latest/']],
});

const B4 = bai({
  so: '7.4', slug: 'py-7-4-mock-pytest', ten: ['Mocking with pytest and monkeypatch', 'Mock với pytest và monkeypatch'],
  h2: ['Replace the clock, the environment and the partner, only for one test', 'Thay đồng hồ, biến môi trường và đối tác, chỉ trong một test'],
  moTa: 'monkeypatch: setenv, chdir, setattr, tự trả lại; vá đúng chỗ tên được dùng; đưa đồng hồ và người gửi vào làm tham số thì khỏi vá; Mock với autospec bắt lỗi gõ sai và sai chữ ký; dấu hiệu dùng quá nhiều mock.',
  lead: ['The words stub, mock and fake, and when each of them is right, are explained in the course Testing. Here you see the tools of Python for it, and the one trap that costs every beginner an afternoon: patching the wrong place.', 'Các từ stub, mock, fake và lúc nào nên dùng cái nào đã được giải thích ở khoá Testing. Ở đây bạn thấy công cụ của Python cho việc đó, và cái bẫy làm người mới nào cũng mất một buổi chiều: vá nhầm chỗ.'],
  khoi: [
    h('1. The best mock is a parameter', '1. Cách mock tốt nhất là một tham số'),
    chay({ id: '7-4-tham-so', tep: { 'test_overdue.py': `
from datetime import date


def overdue(orders, today):
    """⟦the clock comes in from outside|||đồng hồ được đưa từ ngoài vào⟧"""
    return [code for code, due in orders.items() if due < today]


def remind(codes, send):
    for code in codes:
        send(f"{code} is late")


def test_only_past_days_are_overdue():
    orders = {"SM-1": date(2026, 12, 22), "SM-2": date(2026, 12, 23)}
    assert overdue(orders, today=date(2026, 12, 23)) == ["SM-1"]


def test_one_message_per_order():
    sent = []
    remind(["SM-1", "SM-2"], send=sent.append)
    assert sent == ["SM-1 is late", "SM-2 is late"]
` }, lenh: 'pytest -q' }),
    p('No library, no patching: a list with `append` is the perfect false sender. If a test is hard to write, first ask whether the function takes too much out of the air by itself (Lesson 6.4).', 'Không thư viện, không vá gì: một list với `append` là người gửi giả hoàn hảo. Test khó viết thì trước hết hãy hỏi: hàm này có đang tự lấy quá nhiều thứ từ bên ngoài không (Bài 6.4).'),
    h('2. monkeypatch: change and give back', '2. monkeypatch: đổi rồi tự trả lại'),
    chay({ id: '7-4-monkeypatch', tep: { 'job.py': `
import os
import time
from pathlib import Path


def run_name():
    branch = os.environ["BRANCH"]
    return f"{branch}-{int(time.time())}"


def count_files():
    return len(list(Path("inbox").glob("*.csv")))
`, 'test_job.py': `
import job


def test_run_name(monkeypatch):
    monkeypatch.setenv("BRANCH", "HN")
    monkeypatch.setattr("job.time.time", lambda: 1000.7)
    assert job.run_name() == "HN-1000"


def test_count_files(monkeypatch, tmp_path):
    (tmp_path / "inbox").mkdir()
    (tmp_path / "inbox" / "a.csv").touch()
    monkeypatch.chdir(tmp_path)
    assert job.count_files() == 1


def test_nothing_is_left_behind():
    assert "BRANCH" not in job.os.environ
` }, lenh: 'pytest -q' }),
    p('For code that you cannot change, or not yet. After the test everything is as before, also if it fails. `setenv`, `delenv`, `setattr`, `setitem` (for a dict) and `chdir` cover nearly everything.', 'Dùng cho mã bạn không sửa được, hoặc chưa sửa được. Test xong thì mọi thứ như cũ, test hỏng cũng vậy. `setenv`, `delenv`, `setattr`, `setitem` (cho dict) và `chdir` gần như đủ mọi việc.'),
    h('3. Patch where the name is used', '3. Vá ở nơi cái tên được dùng'),
    chay({ id: '7-4-cho-va', tep: { 'mailer.py': `
def send(text):
    raise RuntimeError("a real mail would leave now")
`, 'report.py': `
from mailer import send


def finish():
    send("done")
    return "ok"
`, 'test_report.py': `
import report


def test_wrong_place(monkeypatch):
    monkeypatch.setattr("mailer.send", lambda text: None)
    assert report.finish() == "ok"


def test_right_place(monkeypatch):
    monkeypatch.setattr("report.send", lambda text: None)
    assert report.finish() == "ok"
` }, lenh: 'pytest -q ⟨3⟩' }),
    hinh(`
from mailer import send     copies the name into report

  mailer.send ----.
                   >---- the function that sends          before
  report.send ----'

  mailer.send --------- false one                         patched "mailer.send"
  report.send --------- the function that sends           report still uses this!
`, `
from mailer import send     chép cái tên sang report

  mailer.send ----.
                   >---- hàm gửi thật                     trước khi vá
  report.send ----'

  mailer.send --------- hàm giả                           đã vá "mailer.send"
  report.send --------- hàm gửi thật                      report vẫn dùng cái này!
`),
    p('Names are labels (Lesson 0.3), and `from … import` sticks a second label on the same function. The test replaced the first one; `report` reads the second. Rule: patch `module_that_uses.name`. One exception to know: if a module says `import time` and calls `time.time()`, as `job.py` above, there is only one shared `time`, and the patch changes it **everywhere** until the test ends. Only `from time import time` creates a name of its own.', 'Tên chỉ là nhãn dán (Bài 0.3), và `from … import` dán thêm một nhãn thứ hai lên cùng một hàm. Test đã thay nhãn thứ nhất; `report` lại đọc nhãn thứ hai. Quy tắc: vá `module_đang_dùng.tên`. Có một ngoại lệ nên biết: module viết `import time` rồi gọi `time.time()`, như `job.py` ở trên, thì chỉ có một `time` chung, và vá là **mọi nơi** cùng đổi, tới khi test xong. Chỉ `from time import time` mới tạo ra cái tên riêng.'),
    h('4. Mock with a memory, and with a conscience', '4. Mock biết nhớ, và biết điều'),
    chay({ id: '7-4-autospec', tep: { 'partner.py': `
class Partner:
    def book(self, code: str, weight: float) -> str:
        raise RuntimeError("network")


def book_all(partner, codes):
    return [partner.book(code) for code in codes]          # ⟦weight is missing|||thiếu weight⟧
`, 'test_partner.py': `
from unittest.mock import Mock, create_autospec

from partner import Partner, book_all


def test_with_a_plain_mock():
    partner = Mock()
    partner.book.return_value = "B-1"
    assert book_all(partner, ["SM-1"]) == ["B-1"]
    partner.book.assert_called_once_with("SM-1")


def test_with_autospec():
    partner = create_autospec(Partner, instance=True)
    partner.book.return_value = "B-1"
    assert book_all(partner, ["SM-1"]) == ["B-1"]
` }, lenh: 'pytest -q ⟨3⟩' }),
    p('A plain `Mock` says yes to everything: wrong names, missing arguments, methods that do not exist. The first test is green, and the program fails with the real partner on the first day. `create_autospec` copies the names and parameters of the real class and refuses the call. Never `Mock()` without it for things that have a class. (Many projects use the fixture `mocker` of the package `pytest-mock`: the same tools, given back automatically like `monkeypatch`.)', '`Mock` trơn thì gật đầu với mọi thứ: tên sai, thiếu đối số, phương thức không tồn tại. Test đầu xanh, còn chương trình thì hỏng với đối tác thật ngay ngày đầu. `create_autospec` chép tên và tham số của class thật rồi từ chối lời gọi sai. Thứ gì đã có class thì đừng bao giờ dùng `Mock()` trơn. (Nhiều dự án dùng fixture `mocker` của gói `pytest-mock`: vẫn những công cụ này, tự trả lại như `monkeypatch`.)'),
    bang([['Need', 'Cần gì'], ['Take', 'Dùng']], [['time, a sender, a price source', 'thời gian, người gửi, nguồn giá'], ['a parameter', 'một tham số']], [['environment, current folder, foreign code', 'biến môi trường, thư mục hiện tại, mã của người khác'], '`monkeypatch`'], [['“was it called, and with what?”', '“có được gọi không, với gì?”'], ['a list, or `create_autospec`', 'một list, hoặc `create_autospec`']], [['a partner with rules', 'đối tác có luật riêng'], ['a small fake class', 'một class giả nhỏ']], [['an HTTP API', 'một HTTP API'], ['a false server, Chapter 8', 'máy chủ giả, Chương 8']]),
    js(['`jest.fn()`', '`Mock()`', ''], ['`jest.mock("./mailer")`', '`monkeypatch.setattr("report.send", …)`', ['No module is replaced, only a name.', 'Không thay cả module, chỉ thay một cái tên.']], ['`jest.useFakeTimers()`', ['the time as parameter', 'thời gian làm tham số'], ''], ['`toHaveBeenCalledWith`', '`assert_called_once_with`', '']),
    bay(['the test tests the mock', 'test đang kiểm chính cái mock'], 'Three mocks, each with a return value, and at the end an `assert` for exactly this value: the test proves that Mock works. Count: if a test has more lines of mocks than of checks, pull the calculation out into a function of its own and test that.', 'Ba mock, mỗi cái được cài giá trị trả về, và cuối cùng `assert` đúng giá trị đó: test chứng minh rằng Mock chạy tốt. Hãy đếm: test nào có nhiều dòng mock hơn dòng kiểm thì nên tách phần tính ra thành một hàm riêng rồi thử hàm đó.'),
    kexau('A mock hides the exact place where attacks happen: the false partner always answers politely, never 300 MB, never `amount: -1`, never the data of another customer. All green, and nobody has ever seen what the program does with a hostile answer.\nDefence: for every mocked partner at least three nasty answers (empty, wrong type, far too large), and once a day a real call against his test system.', 'Mock che đúng chỗ hay bị tấn công: đối tác giả lúc nào cũng trả lời lịch sự, không bao giờ trả 300 MB, không bao giờ trả `amount: -1`, không bao giờ trả dữ liệu của khách khác. Tất cả đều xanh, mà chưa ai từng thấy chương trình làm gì khi gặp câu trả lời thù địch.\nCách phòng: đối tác nào bị mock cũng phải có ít nhất ba câu trả lời xấu (rỗng, sai kiểu, quá lớn), và mỗi ngày một lời gọi thật vào hệ thống thử của họ.'),
  ],
  lab: { phut: 30, viec: [
    ['Below is `nightly.py`. Write tests **without changing it**: the file name contains the date of the (false) clock, the folder comes from `OUT_DIR`, and `alert` is called exactly when there are no orders.', 'Bên dưới là `nightly.py`. Hãy viết test **mà không sửa nó**: tên tệp chứa ngày của đồng hồ (giả), thư mục lấy từ `OUT_DIR`, và `alert` được gọi đúng khi không có đơn nào.'],
    ['No test may write outside `tmp_path`, and none may call the real `alert`.', 'Không test nào được ghi ra ngoài `tmp_path`, và không test nào được gọi `alert` thật.'],
  ], dat: ['two or three green tests; the real `alert` raises an error, so you notice at once if it is used.', 'hai hoặc ba test xanh; `alert` thật sẽ ném lỗi, nên lỡ gọi tới là biết ngay.'],
  giai: [chay({ id: '7-4-lab', tep: { 'chat.py': `
#---
def alert(text):
    raise RuntimeError("the real chat was called")
`, 'nightly.py': `
#---
import os
from datetime import date
from pathlib import Path

from chat import alert


def today():
    return date.today()


def write_report(orders):
    target = Path(os.environ["OUT_DIR"]) / f"report-{today():%Y-%m-%d}.txt"
    if not orders:
        alert(f"no orders on {today():%d/%m}")
    target.write_text("\\n".join(orders), encoding="utf-8")
    return target
`, 'test_nightly.py': `
from datetime import date

import nightly
import pytest


@pytest.fixture
def alerts(monkeypatch, tmp_path):
    """⟦false clock, own folder, and a list instead of the chat|||đồng hồ giả, thư mục riêng, và một list thay cho chat⟧"""
    texts = []
    monkeypatch.setenv("OUT_DIR", str(tmp_path))
    monkeypatch.setattr("nightly.today", lambda: date(2026, 12, 31))
    monkeypatch.setattr("nightly.alert", texts.append)
    return texts


def test_the_name_contains_the_day(alerts, tmp_path):
    path = nightly.write_report(["SM-1", "SM-2"])
    assert path == tmp_path / "report-2026-12-31.txt"
    assert path.read_text(encoding="utf-8") == "SM-1\\nSM-2"
    assert alerts == []


def test_an_empty_day_raises_the_alarm(alerts):
    nightly.write_report([])
    assert alerts == ["no orders on 31/12"]
` }, lenh: 'pytest -q' })] },
  tu: [['monkeypatch', 'Changes something for one test and gives it back.', 'Đổi một thứ trong một test rồi trả lại.'], ['test double', 'Anything that stands in for the real thing.', 'Bất cứ thứ gì đóng thế cho đồ thật.', 'đồ đóng thế'], ['autospec', 'A mock with the names and parameters of the real class.', 'Mock có đúng tên và tham số của class thật.'], ['fake', 'A small working replacement, for example a list.', 'Bản thay thế nhỏ mà chạy được, ví dụ một list.', 'đồ giả']],
  chot: [['First a parameter, then `monkeypatch`, last `Mock`.', 'Trước hết là tham số, rồi `monkeypatch`, cuối cùng mới tới `Mock`.'], ['Patch where the name is used: `report.send`.', 'Vá ở nơi cái tên được dùng: `report.send`.'], ['`create_autospec`, never a bare `Mock` for a class.', '`create_autospec`, đừng dùng `Mock` trơn cho một class.'], ['Mocks should also answer badly.', 'Mock cũng phải biết trả lời xấu.']],
  nguon: [['pytest: monkeypatch', ['With examples for environment and functions.', 'Có ví dụ cho biến môi trường và hàm.'], 'https://docs.pytest.org/en/stable/how-to/monkeypatch.html'], ['unittest.mock: where to patch', ['The official explanation of the trap.', 'Giải thích chính thức về cái bẫy.'], 'https://docs.python.org/3/library/unittest.mock.html#where-to-patch']],
  lien: [[['Stub, mock, fake: which is which', 'Stub, mock, fake khác nhau ra sao'], ['The terms and when to use them, in the course Testing.', 'Các khái niệm và lúc nên dùng, ở khoá Testing.'], '/courses/testing/learn?lessonSlug=tst-3-1-phan-loai'], [['Too many mocks', 'Dùng quá nhiều mock'], ['How to recognise it and what to do.', 'Cách nhận ra và cách xử lý.'], '/courses/testing/learn?lessonSlug=tst-3-3-qua-da']],
});

export default [B1, B2, B3, B4];
