/** 2.3 — module, import, __name__. */
import { ct, ham, modun } from './_py.mjs';

const FEES = `PER_KG = 4_000


def fee(kg):
    return 15_000 + kg * PER_KG


if __name__ == "__main__":        # only when started directly
    print("test:", fee(1))
`;
const D1 = ct({
  ten: ['A file that is program and library', 'Một tệp vừa là chương trình vừa là thư viện'], kho: 'EASY', phut: 10,
  mo: ['`fees.py` was written for a quick test. Now `main.py` imports it, and the test output appears in the middle of the report.', '`fees.py` được viết để thử nhanh. Giờ `main.py` import nó, và output thử hiện ra giữa báo cáo.'],
  yeu: [['`python3 main.py` prints only `23000`.', '`python3 main.py` chỉ in `23000`.'], ['`python3 fees.py` still prints `test: 19000`.', '`python3 fees.py` vẫn in `test: 19000`.'], ['`main.py` asks for nothing but the import and the call; the price stays in `fees.py`.', '`main.py` chỉ có import và lời gọi; công thức giá vẫn nằm trong `fees.py`.']],
  dau: { 'fees.py': `PER_KG = 4_000


def fee(kg):
    return 15_000 + kg * PER_KG


print("test:", fee(1))
`, 'main.py': `print(23000)
` },
  giai: { 'fees.py': FEES, 'main.py': `import fees

print(fees.fee(2))
` },
  tepChinh: 'main.py',
  ca: [[{ mong: '23000' }, ['python3 main.py', 'python3 main.py']], [{ tep: 'fees.py', mong: 'test: 19000' }, ['python3 fees.py', 'python3 fees.py']], [{ tep: 'thu.py', tepThem: { 'thu.py': 'import fees\nfees.PER_KG = 5_000\nprint(fees.fee(2))\nimport main\n' }, mong: '25000\n25000' }, ['main really uses fees', 'main thật sự dùng fees']]],
  an: 1,
  ma: { phai: ['import:fees'], cam: ['def:fee'] },
  goiY: [['Python sets `__name__` to `"__main__"` only in the file that was started.', 'Python chỉ đặt `__name__` thành `"__main__"` ở tệp được khởi động.'], ['`import fees`, then `fees.fee(2)`.', '`import fees`, rồi `fees.fee(2)`.']],
  loi: [['Deleting the test line instead of protecting it.', 'Xoá luôn dòng thử thay vì bảo vệ nó.'], ['Copying the function into `main.py`: then two prices exist.', 'Chép hàm sang `main.py`: khi đó có hai công thức giá.']],
  gt: ['An import runs the whole file. Everything that should happen only at a direct start belongs behind `if __name__ == "__main__":`.', 'Import là chạy cả tệp. Mọi thứ chỉ nên xảy ra khi chạy trực tiếp thì đặt sau `if __name__ == "__main__":`.'],
  kn: ['import', '__name__'],
  sai: [['xoá dòng thử', { 'fees.py': 'PER_KG = 4_000\n\n\ndef fee(kg):\n    return 15_000 + kg * PER_KG\n' }], ['chép số vào', { 'main.py': 'import fees\n\nprint(15_000 + 2 * 4_000)\n' }], ['không chặn', { 'fees.py': 'PER_KG = 4_000\n\n\ndef fee(kg):\n    return 15_000 + kg * PER_KG\n\n\nprint("test:", fee(1))\n' }]],
  dung: [['from import và hàm main', { 'main.py': 'from fees import fee\n\n\ndef main():\n    print(fee(2))\n\n\nmain()\n' }]],
});

const D2 = ct({
  ten: ['Break the circle', 'Phá vòng import'], kho: 'MEDIUM', phut: 15,
  mo: ['`orders.py` imports `customers.py`, and `customers.py` imports `orders.py`. The program does not even start. Find an arrangement in which imports go in one direction only.', '`orders.py` import `customers.py`, còn `customers.py` lại import `orders.py`. Chương trình còn chưa khởi động được. Hãy sắp lại để import chỉ đi một chiều.'],
  yeu: [['`main.py` stays as it is and prints the two lines shown in the first check.', '`main.py` giữ nguyên và in ra hai dòng như ở kiểm đầu tiên.'], ['`orders.label(order)` and `customers.report(name, orders)` keep their names and results.', '`orders.label(order)` và `customers.report(name, orders)` giữ nguyên tên và kết quả.'], ['Each of the modules `orders` and `customers` can be imported alone, in either order.', 'Module `orders` và `customers` đều import riêng được, theo thứ tự nào cũng được.'], ['No import inside a function: that only hides the circle.', 'Không import bên trong hàm: cách đó chỉ giấu cái vòng đi.']],
  dau: { 'main.py': `import customers
import orders

print(orders.label({"code": "SM-1", "customer": 2}))
orders_today = [{"code": "SM-1", "customer": 1}, {"code": "SM-2", "customer": 2}]
print(customers.report(1, orders_today))
`, 'orders.py': `from customers import name_of


def label(order):
    return f"{order['code']} for {name_of(order['customer'])}"
`, 'customers.py': `from orders import label

NAMES = {1: "Lan", 2: "Minh"}


def name_of(number):
    return NAMES.get(number, "?")


def report(number, orders):
    mine = [label(o) for o in orders if o["customer"] == number]
    return f"{name_of(number)}: {', '.join(mine) or 'nothing'}"
` },
  giai: { 'main.py': `import customers
import orders

print(orders.label({"code": "SM-1", "customer": 2}))
orders_today = [{"code": "SM-1", "customer": 1}, {"code": "SM-2", "customer": 2}]
print(customers.report(1, orders_today))
`, 'names.py': `# what both sides need lives in a third file that imports nobody
NAMES = {1: "Lan", 2: "Minh"}


def name_of(number):
    return NAMES.get(number, "?")
`, 'orders.py': `from names import name_of


def label(order):
    return f"{order['code']} for {name_of(order['customer'])}"
`, 'customers.py': `from names import name_of
from orders import label


def report(number, orders):
    mine = [label(o) for o in orders if o["customer"] == number]
    return f"{name_of(number)}: {', '.join(mine) or 'nothing'}"
` },
  ca: [[{ mong: 'SM-1 for Minh\nLan: SM-1 for Lan' }, ['python3 main.py', 'python3 main.py']], [{ tep: 'a.py', tepThem: { 'a.py': 'import orders\nprint(orders.label({"code": "X", "customer": 9}))\n' }, mong: 'X for ?' }, ['orders alone', 'chỉ orders']], [{ tep: 'b.py', tepThem: { 'b.py': 'import customers\nprint(customers.report(2, []))\nimport orders\nprint(customers.name_of(1) if hasattr(customers, "name_of") else "Lan")\n' }, mong: 'Minh: nothing\nLan' }, ['customers first', 'customers trước']], [{ tep: 'c.py', tepThem: { 'c.py': 'import ast, pathlib\nbad = [f.name for f in pathlib.Path(".").glob("*.py") if f.name != "c.py" for n in ast.walk(ast.parse(f.read_text())) if isinstance(n, (ast.FunctionDef, ast.Lambda)) for x in ast.walk(n) if isinstance(x, (ast.Import, ast.ImportFrom)) or isinstance(x, ast.Call) and getattr(x.func, "id", getattr(x.func, "attr", "")) in ("__import__", "import_module")]\nprint("imports inside functions:", len(bad))\n' }, mong: 'imports inside functions: 0' }, ['no hidden import', 'không giấu import']]],
  an: 2,
  goiY: [['Which function do both files need? It should not live in either of them.', 'Hàm nào cả hai tệp cùng cần? Nó không nên nằm ở tệp nào trong hai tệp đó.'], ['Create a third file with the button for new files, for example `names.py`.', 'Tạo tệp thứ ba bằng nút thêm tệp, ví dụ `names.py`.']],
  loi: [['Moving `from orders import label` into `report`: it runs, but the circle is still there.', 'Chuyển `from orders import label` vào trong `report`: chạy được, nhưng cái vòng vẫn còn.'], ['Copying `name_of` into both files.', 'Chép `name_of` vào cả hai tệp.']],
  gt: ['Draw arrows for “imports”. The picture must have no way back to its start. What two modules share moves one level down.', 'Vẽ mũi tên cho quan hệ “import”. Bức hình không được có đường quay về chỗ xuất phát. Thứ hai module cùng dùng thì chuyển xuống một tầng.'],
  kn: ['circular import', 'module'],
  sai: [['import trong hàm', { 'orders.py': 'from customers import name_of\n\n\ndef label(order):\n    return f"{order[\'code\']} for {name_of(order[\'customer\'])}"\n', 'customers.py': 'NAMES = {1: "Lan", 2: "Minh"}\n\n\ndef name_of(number):\n    return NAMES.get(number, "?")\n\n\ndef report(number, orders):\n    from orders import label\n    mine = [label(o) for o in orders if o["customer"] == number]\n    return f"{name_of(number)}: {\', \'.join(mine) or \'nothing\'}"\n' }], ['vẫn vòng', { 'names.py': 'from customers import NAMES\n\n\ndef name_of(number):\n    return NAMES.get(number, "?")\n', 'customers.py': 'from orders import label\nfrom names import name_of\n\nNAMES = {1: "Lan", 2: "Minh"}\n\n\ndef report(number, orders):\n    mine = [label(o) for o in orders if o["customer"] == number]\n    return f"{name_of(number)}: {\', \'.join(mine) or \'nothing\'}"\n' }]],
  dung: [['một chiều, không thêm tệp', { 'names.py': '\n', 'orders.py': 'NAMES = {1: "Lan", 2: "Minh"}\n\n\ndef name_of(number):\n    return NAMES.get(number, "?")\n\n\ndef label(order):\n    return f"{order[\'code\']} for {name_of(order[\'customer\'])}"\n', 'customers.py': 'from orders import label, name_of\n\n\ndef report(number, orders):\n    mine = [label(o) for o in orders if o["customer"] == number]\n    return f"{name_of(number)}: {\', \'.join(mine) or \'nothing\'}"\n' }]],
});

const D3 = ham({
  ten: ['Look in the standard library first', 'Tìm trong thư viện chuẩn trước đã'], kho: 'EASY', phut: 12,
  mo: ['The three functions below can be written with one import and one line each. Look through the list of modules in the lesson before you write a loop.', 'Ba hàm dưới đây, mỗi hàm chỉ cần một import và một dòng. Xem lại bảng module trong bài học trước khi viết vòng lặp.'],
  yeu: [['`middle(values)`: the median of a list of numbers.', '`middle(values)`: trung vị của một list số.'], ['`days_between(a, b)`: days from date text `a` to `b`, both `2026-12-23`; negative if `b` is earlier.', '`days_between(a, b)`: số ngày từ ngày `a` tới ngày `b`, cả hai viết kiểu `2026-12-23`; âm nếu `b` sớm hơn.'], ['`top(words, n)`: the `n` most frequent words as a list of `(word, count)`.', '`top(words, n)`: `n` từ xuất hiện nhiều nhất, dạng list các `(từ, số lần)`.']],
  dau: `def middle(values):
    return sorted(values)[len(values) // 2]


def days_between(a, b):
    return 0


def top(words, n):
    return []
`,
  giai: `from collections import Counter
from datetime import date
from statistics import median


def middle(values):
    return median(values)


def days_between(a, b):
    return (date.fromisoformat(b) - date.fromisoformat(a)).days


def top(words, n):
    return Counter(words).most_common(n)
`,
  ca: [['middle([5, 1, 9])', null, { mong: '5' }], ['middle([1, 2, 3, 10])', ['an even number of values', 'số phần tử chẵn'], { mong: '2.5' }], ['days_between("2026-12-23", "2027-01-02")', null, { mong: '10' }], ['[days_between("2028-02-28", "2028-03-01"), days_between("2026-01-02", "2026-01-01")]', ['leap year and backwards', 'năm nhuận và đi lùi']], ['top("a b a c a b".split(), 2)', null, { mong: "[('a', 3), ('b', 2)]" }], ['[top([], 3), top(["x"], 5)]', ['less than n words', 'ít hơn n từ']]],
  an: 2,
  goiY: [['Modules: `statistics`, `datetime`, `collections`.', 'Các module: `statistics`, `datetime`, `collections`.'], ['The difference of two dates has the attribute `days`.', 'Hiệu của hai ngày có thuộc tính `days`.']],
  loi: [['The median of an even number of values is the mean of the two middle ones.', 'Số phần tử chẵn thì trung vị là trung bình của hai số giữa.'], ['Calculating days with 30 per month.', 'Tính ngày theo kiểu mỗi tháng 30 ngày.']],
  gt: ['Leap years, even lists, ties: other people have already thought of the special cases. Ten minutes of searching often save a day.', 'Năm nhuận, list có số phần tử chẵn, các từ bằng điểm nhau: người khác đã nghĩ tới các ca đặc biệt rồi. Mười phút tìm thường đỡ được cả ngày.'],
  kn: ['standard library', 'Counter', 'datetime', 'statistics'],
  sai: [['trung vị thô', `from collections import Counter\nfrom datetime import date\n\ndef middle(v):\n    return sorted(v)[len(v) // 2]\n\ndef days_between(a, b):\n    return (date.fromisoformat(b) - date.fromisoformat(a)).days\n\ndef top(w, n):\n    return Counter(w).most_common(n)\n`], ['30 ngày mỗi tháng', `from collections import Counter\nfrom statistics import median as middle\n\ndef days_between(a, b):\n    f = lambda t: sum(int(x) * y for x, y in zip(t.split("-"), (360, 30, 1)))\n    return f(b) - f(a)\n\ndef top(w, n):\n    return Counter(w).most_common(n)\n`], ['abs', `from collections import Counter\nfrom datetime import date\nfrom statistics import median as middle\n\ndef days_between(a, b):\n    return abs((date.fromisoformat(b) - date.fromisoformat(a)).days)\n\ndef top(w, n):\n    return Counter(w).most_common(n)\n`]],
  dung: [['tự viết phần lớn', `from datetime import datetime\n\ndef middle(values):\n    v = sorted(values)\n    m = len(v) // 2\n    return v[m] if len(v) % 2 else (v[m - 1] + v[m]) / 2\n\ndef days_between(a, b):\n    f = "%Y-%m-%d"\n    return (datetime.strptime(b, f) - datetime.strptime(a, f)).days\n\ndef top(words, n):\n    d = {}\n    for w in words:\n        d[w] = d.get(w, 0) + 1\n    return sorted(d.items(), key=lambda x: -x[1])[:n]\n`]],
});

export default modun('py-2-3-module', '2.3 Modules and imports', [D1, D3, D2]);
