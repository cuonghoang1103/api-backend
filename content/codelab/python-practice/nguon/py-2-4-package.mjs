/** 2.4 — package, python -m, lõi và rìa. */
import { ct, modun } from './_py.mjs';

const REPORT = `from saomai.parsing import amount_of


def total_line(texts):
    good = [amount_of(t) for t in texts if amount_of(t) is not None]
    return f"{len(good)} of {len(texts)} lines, {sum(good):,} VND"
`;
const PARSING = `def amount_of(text):
    digits = text.replace(".", "")
    return int(digits) if digits.isdecimal() else None
`;
const MAIN = `import sys

from saomai.report import total_line


def main():
    if len(sys.argv) < 2:
        sys.exit("usage: python -m saomai AMOUNT ...")
    print(total_line(sys.argv[1:]))


if __name__ == "__main__":
    main()
`;
const D1 = ct({
  ten: ['Make the package start', 'Làm cho package chạy được'], kho: 'EASY', phut: 12,
  mo: ['Somebody moved three files into a folder `saomai`, and now nothing works: `python -m saomai` says that there is no `__main__`, and the import in `report.py` fails.', 'Có người dời ba tệp vào thư mục `saomai`, và giờ không gì chạy nữa: `python -m saomai` báo không có `__main__`, còn dòng import trong `report.py` thì lỗi.'],
  yeu: [['`python -m saomai 5.000 abc` prints `1 of 2 lines, 5,000 VND`.', '`python -m saomai 5.000 abc` in `1 of 2 lines, 5,000 VND`.'], ['Without values it writes `usage: python -m saomai AMOUNT ...` to standard error and ends with exit code 1.', 'Không có giá trị nào thì ghi `usage: python -m saomai AMOUNT ...` ra đầu ra lỗi và kết thúc với mã thoát 1.'], ['`import saomai.report` works from another program and prints nothing.', '`import saomai.report` dùng được từ chương trình khác và không in gì.'], ['The files stay where they are.', 'Các tệp vẫn nằm nguyên chỗ.']],
  dau: { 'saomai/__main__.py': '# start here\n', 'saomai/report.py': REPORT.replace('from saomai.parsing', 'from parsing'), 'saomai/parsing.py': PARSING, 'saomai/__init__.py': '# marks the package\n' },
  giai: { 'saomai/__main__.py': MAIN, 'saomai/report.py': REPORT, 'saomai/parsing.py': PARSING, 'saomai/__init__.py': '# marks the package\n' },
  tepChinh: 'saomai/__main__.py',
  ca: [[{ module: 'saomai', doiSo: ['5.000', 'abc'], mong: '1 of 2 lines, 5,000 VND' }, ['python -m saomai 5.000 abc', 'python -m saomai 5.000 abc']], [{ module: 'saomai', maThoat: 1, loiChua: '^usage: python -m saomai', mong: '' }, ['python -m saomai', 'python -m saomai']], [{ tep: 'other.py', tepThem: { 'other.py': 'import saomai.report\nprint(saomai.report.total_line(["1", "2"]))\n' }, mong: '2 of 2 lines, 3 VND' }, ['used by another program', 'được chương trình khác dùng']], [{ tep: 'other.py', tepThem: { 'other.py': 'import saomai.__main__\nprint("nothing else")\n' }, mong: 'nothing else' }, ['an import starts nothing', 'import thì không khởi động gì']]],
  an: 2,
  goiY: [['Inside a package the full name is needed: `from saomai.parsing import amount_of`, or with a dot: `from .parsing import amount_of`.', 'Bên trong package phải dùng tên đầy đủ: `from saomai.parsing import amount_of`, hoặc dùng dấu chấm: `from .parsing import amount_of`.'], ['`__main__.py` needs three things: the import, a function `main()`, and the line that calls it.', '`__main__.py` cần ba thứ: dòng import, một hàm `main()`, và dòng gọi nó.']],
  loi: [['Calling `main()` without `if __name__ == "__main__":`, so that every import starts the program.', 'Gọi `main()` mà thiếu `if __name__ == "__main__":`, nên cứ import là chương trình chạy.'], ['Repairing the import with `sys.path.append`: it works on one computer and breaks on the next.', 'Chữa import bằng `sys.path.append`: chạy được ở máy này rồi hỏng ở máy khác.']],
  gt: ['With `python -m saomai` Python finds the package by name and knows that the files belong together. That is why the import must use the name of the package.', 'Với `python -m saomai`, Python tìm package theo tên và biết các tệp thuộc về nhau. Vì vậy dòng import phải dùng tên package.'],
  kn: ['package', '__main__.py', 'python -m'],
  sai: [['không chặn __name__', { 'saomai/__main__.py': MAIN.replace('if __name__ == "__main__":\n    main()', 'main()') }], ['in cách dùng bằng print', { 'saomai/__main__.py': MAIN.replace('sys.exit("usage: python -m saomai AMOUNT ...")', 'print("usage: python -m saomai AMOUNT ...")\n        return') }], ['import cũ', { 'saomai/report.py': REPORT.replace('from saomai.parsing', 'from parsing') }]],
  dung: [['import tương đối', { 'saomai/__main__.py': MAIN.replace('from saomai.report', 'from .report'), 'saomai/report.py': REPORT.replace('from saomai.parsing', 'from .parsing') }]],
});

const CORE = `def late_report(text, limit):
    """text in, text out: no file, no print, no input"""
    late = []
    for line in text.splitlines():
        if not line.strip():
            continue
        code, minutes = line.split(";")
        if int(minutes) > limit:
            late.append(f"{code.strip()} {int(minutes) - limit} min late")
    return "\\n".join(late) if late else "all on time"
`;
const EDGE = `import sys

from core import late_report

with open(sys.argv[1], encoding="utf-8") as f:
    text = f.read()
print(late_report(text, limit=60))
`;
const D2 = ct({
  ten: ['Pull the core out of a script', 'Tách phần lõi ra khỏi script'], kho: 'MEDIUM', phut: 18,
  mo: ['The script reads a file, decides, and prints, all in one loop. Nobody can test the decision without a file. Split it: `core.py` decides, `main.py` talks to the world.', 'Script này đọc tệp, quyết định rồi in, tất cả trong một vòng lặp. Không có tệp thì không thử được phần quyết định. Hãy tách ra: `core.py` quyết định, `main.py` nói chuyện với bên ngoài.'],
  yeu: [['`late_report(text, limit)` in `core.py` receives the text of the file and **returns** the report: one line `SM-2 20 min late` for each order above the limit, or `all on time`.', '`late_report(text, limit)` trong `core.py` nhận nội dung tệp và **trả về** báo cáo: mỗi đơn vượt hạn một dòng `SM-2 20 min late`, hoặc `all on time`.'], ['`core.py` contains no `open`, `print` or `input`.', '`core.py` không có `open`, `print` hay `input`.'], ['`python3 main.py day.txt` prints the same as before, with the limit 60. Empty lines in the file do not matter.', '`python3 main.py day.txt` in ra y như trước, với hạn 60. Dòng trống trong tệp không gây lỗi.']],
  dau: { 'main.py': `import sys

found = False
with open(sys.argv[1], encoding="utf-8") as f:
    for line in f.read().splitlines():
        code, minutes = line.split(";")
        if int(minutes) > 60:
            print(code.strip(), int(minutes) - 60, "min late")
            found = True
if not found:
    print("all on time")
`, 'core.py': `def late_report(text, limit):
    return ""
` },
  giai: { 'main.py': EDGE, 'core.py': CORE },
  ca: [[{ doiSo: ['day.txt'], tepThem: { 'day.txt': 'SM-1; 35\nSM-2; 80\nSM-3; 61\n' }, mong: 'SM-2 20 min late\nSM-3 1 min late' }, ['the program', 'cả chương trình']], [{ tep: 't.py', tepThem: { 't.py': 'from core import late_report\nprint(repr(late_report("A;10\\nB;31", 30)))\n' }, mong: "'B 1 min late'" }, ['the core with another limit', 'phần lõi với hạn khác']], [{ tep: 't.py', tepThem: { 't.py': 'from core import late_report\nprint(repr(late_report("A;60", 60)), repr(late_report("", 5)))\n' } , mong: "'all on time' 'all on time'" }, ['exactly the limit, and no orders', 'đúng bằng hạn, và không có đơn nào']], [{ doiSo: ['x.txt'], tepThem: { 'x.txt': '\nSM-1; 200\n\n' } }, ['empty lines, another file name', 'dòng trống, tên tệp khác']], [{ tep: 't.py', tepThem: { 't.py': 'import ast\nseen = {getattr(n.func, "id", "") for n in ast.walk(ast.parse(open("core.py", encoding="utf-8").read())) if isinstance(n, ast.Call)}\nprint(sorted(seen & {"open", "print", "input"}))\n' }, mong: '[]' }, ['core.py only decides', 'core.py chỉ quyết định']]],
  an: 3,
  goiY: [['Collect the lines in a list and join them with `"\\n".join(...)` at the end.', 'Gom các dòng vào một list rồi cuối cùng nối bằng `"\\n".join(...)`.'], ['`main.py` then has three jobs: file name, reading, printing.', 'Khi đó `main.py` chỉ còn ba việc: tên tệp, đọc, in.']],
  loi: [['Leaving the 60 in `core.py`: the limit is a parameter.', 'Để lại số 60 trong `core.py`: hạn là tham số.'], ['Returning an empty text when nothing is late.', 'Trả về chuỗi rỗng khi không có đơn nào trễ.']],
  gt: ['The core can now be tested with a line of text. When the orders come from an API next year, only `main.py` changes.', 'Giờ chỉ cần một dòng chữ là thử được phần lõi. Sang năm đơn hàng tới từ API thì chỉ `main.py` thay đổi.'],
  kn: ['pure function', 'core and edge'],
  sai: [['cố định 60', { 'core.py': CORE.replace(/> limit/, '> 60').replace('- limit', '- 60') }], ['>=', { 'core.py': CORE.replace('> limit', '>= limit') }], ['in ngay trong lõi', { 'core.py': CORE.replace('    return "\\n".join(late) if late else "all on time"', '    report = "\\n".join(late) if late else "all on time"\n    if False:\n        print(report)\n    return report') }], ['vỡ ở dòng trống', { 'core.py': CORE.replace('        if not line.strip():\n            continue\n', '') }]],
  dung: [['comprehension', { 'core.py': 'def late_report(text, limit):\n    rows = [line.split(";") for line in text.split("\\n") if line.strip()]\n    lines = [f"{c.strip()} {int(m) - limit} min late" for c, m in rows if int(m) > limit]\n    return "\\n".join(lines) or "all on time"\n' }]],
});
export default modun('py-2-4-package', '2.4 Packages and project layout', [D1, D2]);
