/** 5.9 — lab nhỏ: gộp nhiều tệp CSV thành một bảng, ba chồng. */
import { ct, modun } from './_py.mjs';

const GOP = `import csv
import os
import sys
from pathlib import Path

NAMES = {"code": {"code", "mã đơn"}, "amount": {"amount", "số tiền"}}


class FileError(Exception):
    pass


def read_rows(path):
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    mark = max(",;", key=lines[0].count) if lines else ","
    return list(csv.reader(lines, delimiter=mark))


def find_header(rows):
    for index, row in enumerate(rows):
        cells = [cell.strip().lower() for cell in row]
        columns = {}
        for name, variants in NAMES.items():
            for position, cell in enumerate(cells):
                if cell in variants:
                    columns[name] = position
        if len(columns) == len(NAMES):
            return index, columns
    raise FileError("no header")


def reason_of(code, amount, seen):
    if not (code.startswith("SM-") and code[3:].isdecimal()):
        return "code"
    if not amount.isdecimal() or int(amount) < 1000:
        return "amount"
    if code in seen:
        return "duplicate"
    return None


def merge(folder):
    good, bad, skipped, seen = [], [], 0, set()
    for path in sorted(p for p in folder.iterdir() if p.suffix.lower() == ".csv"):
        try:
            rows = read_rows(path)
            start, columns = find_header(rows)
        except FileError as e:
            bad.append([path.name, "", str(e)])
            continue
        for number, row in enumerate(rows[start + 1:], start=start + 2):
            row = [cell.strip() for cell in row] + [""] * 10
            code, amount = row[columns["code"]].upper(), row[columns["amount"]]
            if not code and not amount:
                skipped += 1
                continue
            reason = reason_of(code, amount, seen)
            if reason:
                bad.append([path.name, number, reason])
            else:
                seen.add(code)
                good.append([path.name, code, amount])
    return good, bad, skipped


def write(path, header, rows):
    with open(path + ".part", "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, lineterminator="\\n")
        writer.writerow(header)
        writer.writerows(rows)
    os.replace(path + ".part", path)


def main():
    folder = Path(sys.argv[1])
    if not folder.is_dir():
        sys.exit(f"no folder {folder}")
    good, bad, skipped = merge(folder)
    write("orders.csv", ["file", "code", "amount"], good)
    write("rejected.csv", ["file", "row", "reason"], bad)
    total = sum(int(row[2]) for row in good)
    counts = f"good {len(good)}, rejected {len(bad)}, skipped {skipped}"
    print(f"{counts}, total {total}")


main()
`;
const D1 = ct({
  ten: ['Lab: the folder of the branches', 'Lab: thư mục của các chi nhánh'], kho: 'HARD', phut: 45, dang: 'lab',
  mo: ['The small sister of the lab in Lesson 5.9, with CSV files only, checked by the machine. Write the whole program.', 'Bản nhỏ của lab ở Bài 5.9, chỉ gồm tệp CSV, có máy chấm. Hãy viết cả chương trình.'],
  yeu: [
    ['`python3 main.py inbox` reads all files of the folder `inbox` that end in `.csv` (also `.CSV`), sorted by name; no subfolders. If the folder does not exist, the program ends with `no folder inbox` on standard error and exit code 1.', '`python3 main.py inbox` đọc mọi tệp trong thư mục `inbox` có đuôi `.csv` (kể cả `.CSV`), sắp theo tên; không xét thư mục con. Không có thư mục đó thì chương trình kết thúc với `no folder inbox` ở đầu ra lỗi và mã thoát 1.'],
    ['The delimiter is `,` or `;`. The header is the first row with a column `code` or `mã đơn` **and** a column `amount` or `số tiền` (any capital letters); there may be rows of title above it.', 'Dấu phân cách là `,` hoặc `;`. Dòng tiêu đề là dòng đầu tiên có cột `code` hoặc `mã đơn` **và** cột `amount` hoặc `số tiền` (hoa thường đều được); phía trên có thể có vài dòng trang trí.'],
    ['`orders.csv` gets `file,code,amount` (codes in capital letters), `rejected.csv` gets `file,row,reason`, with the row number in the file. Reasons, in this order: `code` (not `SM-` plus digits), `amount` (not only digits, or below 1000), `duplicate` (the code was accepted before, also in another file).', '`orders.csv` có `file,code,amount` (mã viết hoa), `rejected.csv` có `file,row,reason`, với số dòng trong tệp. Lý do theo thứ tự: `code` (không phải `SM-` cộng chữ số), `amount` (không phải toàn chữ số, hoặc dưới 1000), `duplicate` (mã đã được nhận trước đó, kể cả ở tệp khác).'],
    ['A row in which code and amount are both empty is only counted. A file without a header is rejected as a whole, with an empty row number and the reason `no header`; the others go on. (All files are UTF-8, some with the invisible mark in front.)', 'Dòng trống cả mã lẫn số tiền thì chỉ đếm. Tệp không có tiêu đề thì bị loại cả tệp, số dòng để trống, lý do `no header`; các tệp khác vẫn chạy. (Mọi tệp đều là UTF-8, có tệp mang dấu vô hình ở đầu.)'],
    ['Last line on the screen: `good 2, rejected 1, skipped 1, total 180000`.', 'Dòng in ra màn hình: `good 2, rejected 1, skipped 1, total 180000`.'],
  ],
  dau: `import csv
import sys
from pathlib import Path


def main():
    folder = Path(sys.argv[1])
    for path in folder.glob("*.csv"):
        with path.open(encoding="utf-8") as f:
            for row in csv.DictReader(f):
                print(path.name, row)


main()
`,
  giai: GOP,
  ca: [
    [{ doiSo: ['inbox'], tepThem: { 'inbox/hn.csv': 'code,amount\nSM-1,135000\n,\nsm-2,45000\nSM-3,see mail\n' }, ghi: { 'orders.csv': 'file,code,amount\nhn.csv,SM-1,135000\nhn.csv,SM-2,45000\n', 'rejected.csv': 'file,row,reason\nhn.csv,5,amount\n' } }, ['one file', 'một tệp']],
    [{ doiSo: ['inbox'], tepThem: { 'inbox/dn.CSV': '\ufeffTháng 12;;\n;;\nSố tiền;Ghi chú;Mã đơn\n20000;x;SM-9\n135;;SM-8\n', 'inbox/hn.csv': 'code,amount\nSM-9,5000\nSM-10,1000\n', 'inbox/note.txt': 'hi' }, ghi: { 'orders.csv': 'file,code,amount\ndn.CSV,SM-9,20000\nhn.csv,SM-10,1000\n', 'rejected.csv': 'file,row,reason\ndn.CSV,5,amount\nhn.csv,2,duplicate\n' } }, ['title rows, other columns, a duplicate', 'dòng trang trí, cột khác, mã trùng']],
    [{ doiSo: ['nowhere'], maThoat: 1, loiChua: 'no folder nowhere' }, ['a folder that does not exist', 'thư mục không tồn tại']],
    [{ doiSo: ['inbox'], tepThem: { 'inbox/a.csv': 'name,phone\nLan,1\n', 'inbox/b.csv': '', 'inbox/c.csv': 'code,amount\nSM-1,1000\n' }, ghi: { 'orders.csv': 'file,code,amount\nc.csv,SM-1,1000\n', 'rejected.csv': 'file,row,reason\na.csv,,no header\nb.csv,,no header\n' } }, ['two useless files do not stop the third', 'hai tệp vô dụng không chặn tệp thứ ba']],
    [{ doiSo: ['inbox'], tepThem: { 'inbox/a.csv': 'code,amount\n,90000\nSM-x,5000\nSM-1\nSM-1,999\nSM-1,1000\nSM-1,x\n', 'inbox/sub/z.csv': 'code,amount\nSM-7,7000\n' }, ghi: { 'orders.csv': 'file,code,amount\na.csv,SM-1,1000\n', 'rejected.csv': 'file,row,reason\na.csv,2,code\na.csv,3,code\na.csv,4,amount\na.csv,5,amount\na.csv,7,amount\n' } }, ['missing code, short row, order of the reasons, no subfolders', 'thiếu mã, dòng ngắn, thứ tự lý do, không xét thư mục con']],
    [{ doiSo: ['inbox'], tepThem: { 'inbox/x.txt': 'nothing' }, ghi: { 'orders.csv': 'file,code,amount\n', 'rejected.csv': 'file,row,reason\n' } }, ['no tables at all', 'không có bảng nào']],
  ],
  an: 3,
  goiY: [['Split the work: read rows, find the header, judge one row, loop with three piles, write. Test each part with `print` before you go on.', 'Chia việc: đọc các dòng, tìm tiêu đề, xét một dòng, vòng lặp với ba chồng, ghi ra. Thử từng phần bằng `print` rồi mới đi tiếp.'], ['One class `FileError` for “the whole file is useless”; the loop catches it, writes one line and goes on with `continue`.', 'Một lớp `FileError` cho chuyện “cả tệp không dùng được”; vòng lặp bắt nó, ghi một dòng rồi `continue`.'], ['Short rows: `row + [""] * 10` before you take a cell.', 'Dòng ngắn: `row + [""] * 10` trước khi lấy ô.']],
  loi: [['Treating a row without a code as empty although it has an amount: an order is lost.', 'Coi dòng thiếu mã là dòng trống dù có số tiền: mất một đơn.'], ['Adding rejected codes to `seen`: the correct row that follows is then a “duplicate”.', 'Thêm cả mã bị loại vào `seen`: dòng đúng đi sau lại thành “trùng”.'], ['One `try` around the whole loop: the first file without a header ends everything.', 'Một `try` bao cả vòng lặp: gặp tệp đầu tiên không có tiêu đề là hết cả lượt.']],
  gt: ['Every row and every file ends in exactly one place, and the last line on the screen lets the office compare the numbers. If a new kind of dirt appears next month, you change `NAMES` or `reason_of` and nothing else.', 'Mỗi dòng và mỗi tệp đều nằm lại ở đúng một chỗ, và dòng cuối trên màn hình cho văn phòng đối chiếu con số. Tháng sau có kiểu bừa bộn mới thì bạn chỉ sửa `NAMES` hoặc `reason_of`.'],
  kn: ['csv', 'pathlib', 'exceptions', 'data cleaning'],
  sai: [['thiếu mã coi là trống', GOP.replace('if not code and not amount:', 'if not code:')], ['mã bị loại vẫn vào seen', GOP.replace('            reason = reason_of(code, amount, seen)\n', '            reason = reason_of(code, amount, seen)\n            seen.add(code)\n')], ['chỉ .csv thường', GOP.replace('p.suffix.lower()', 'p.suffix')], ['nhận 135', GOP.replace(' or int(amount) < 1000', '')], ['bỏ 1000', GOP.replace('< 1000', '<= 1000')], ['trùng chỉ trong một tệp', GOP.replace('        try:\n            rows = read_rows', '        seen = set()\n        try:\n            rows = read_rows')], ['tiêu đề luôn ở dòng 1', GOP.replace('for index, row in enumerate(rows):', 'for index, row in enumerate(rows[:1]):')], ['không viết hoa', GOP.replace('.upper()', '')], ['có thư mục con', GOP.replace('folder.iterdir()', 'folder.rglob("*")')], ['dừng ở tệp hỏng', GOP.replace('            bad.append([path.name, "", str(e)])\n            continue', '            bad.append([path.name, "", str(e)])\n            break')], ['không báo thư mục', GOP.replace('    if not folder.is_dir():\n        sys.exit(f"no folder {folder}")\n', '')]],
  dung: [['viết gọn một hàm', `import csv\nimport sys\nfrom pathlib import Path\n\nif not Path(sys.argv[1]).is_dir():\n    print("no folder", sys.argv[1], file=sys.stderr)\n    sys.exit(1)\nok, no, skip = {}, [], 0\nfor p in sorted(Path(sys.argv[1]).glob("*.*")):\n    if p.suffix.lower() != ".csv":\n        continue\n    lines = p.read_bytes().decode("utf-8-sig").splitlines()\n    head = None\n    semi = bool(lines) and lines[0].count(";") > lines[0].count(",")\n    for n, row in enumerate(csv.reader(lines, delimiter=";" if semi else ","), 1):\n        low = [c.strip().lower() for c in row]\n        if head is None:\n            c = [i for i, x in enumerate(low) if x in ("code", "mã đơn")]\n            a = [i for i, x in enumerate(low) if x in ("amount", "số tiền")]\n            if c and a:\n                head = c[0], a[0]\n            continue\n        code, amount = [(row[i].strip() if i < len(row) else "") for i in head]\n        code = code.upper()\n        if code == amount == "":\n            skip += 1\n        elif code[:3] != "SM-" or not code[3:].isdecimal():\n            no.append((p.name, n, "code"))\n        elif not amount.isdecimal() or int(amount) < 1000:\n            no.append((p.name, n, "amount"))\n        elif code in ok:\n            no.append((p.name, n, "duplicate"))\n        else:\n            ok[code] = (p.name, code, amount)\n    if head is None:\n        no.append((p.name, "", "no header"))\nfor name, header, rows in (("orders.csv", "file,code,amount", ok.values()), ("rejected.csv", "file,row,reason", no)):\n    with open(name, "w", encoding="utf-8") as f:\n        print(header, file=f)\n        for r in rows:\n            print(*r, sep=",", file=f)\nprint(f"good {len(ok)}, rejected {len(no)}, skipped {skip}, total {sum(int(r[2]) for r in ok.values())}")\n`]],
});
export default modun('py-5-9-lab', '5.9 Lab: many files, one table', [D1]);
