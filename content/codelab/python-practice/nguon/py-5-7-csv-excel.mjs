/** 5.7 — csv: dấu phân cách, BOM, cột đảo, xuất tệp an toàn. (openpyxl: làm trên máy, theo lab của bài.) */
import { ham, modun } from './_py.mjs';

const DOC = `import csv


def read_table(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        first = f.readline()
        f.seek(0)
        rows = list(csv.reader(f, delimiter=max(",;\\t", key=first.count)))
    if not rows:
        return []
    names = [name.strip().lower() for name in rows[0]]
    table = []
    for number, row in enumerate(rows[1:], start=2):
        if not any(cell.strip() for cell in row):
            continue
        if len(row) != len(names):
            problem = f"{len(row)} cells, expected {len(names)}"
            raise ValueError(f"row {number}: {problem}")
        table.append({name: cell.strip() for name, cell in zip(names, row)})
    return table
`;
const D1 = ham({
  ten: ['One reader for every CSV of the branches', 'Một hàm đọc cho mọi tệp CSV của chi nhánh'], kho: 'MEDIUM', phut: 20,
  mo: ['Hanoi exports with commas, Da Nang with semicolons and an invisible mark at the beginning, Hue with tabs. Everything behind your function should not notice it. (The Excel half of the lesson you do on your own computer, in the lab of Lesson 5.7.)', 'Hà Nội xuất bằng dấu phẩy, Đà Nẵng bằng chấm phẩy và có một dấu vô hình ở đầu tệp, Huế dùng tab. Phần mã phía sau hàm của bạn không cần biết chuyện đó. (Nửa Excel của bài thì làm trên máy của bạn, trong lab của Bài 5.7.)'],
  yeu: [['`read_table(path)` returns a list of dicts. Keys are the names of the header, without spaces around them, in small letters. Values are texts without spaces around them.', '`read_table(path)` trả về list các dict. Khoá là tên cột ở dòng tiêu đề, bỏ dấu cách hai đầu, viết thường. Giá trị là chuỗi đã bỏ dấu cách hai đầu.'], ['The delimiter is the one of `,` `;` tab that appears most often in the first line.', 'Dấu phân cách là dấu xuất hiện nhiều nhất ở dòng đầu trong ba dấu `,` `;` tab.'], ['Quotation marks work: a cell may contain the delimiter and even a line end.', 'Nháy kép phải chạy đúng: trong ô được có dấu phân cách, có cả chỗ xuống dòng.'], ['Empty rows are left out. A row with another number of cells is a `ValueError` such as `row 3: 2 cells, expected 3` (the header is row 1). An empty file gives `[]`.', 'Bỏ qua dòng trống. Dòng có số ô khác thì là `ValueError` kiểu `row 3: 2 cells, expected 3` (dòng tiêu đề là dòng 1). Tệp rỗng cho `[]`.']],
  dau: `def read_table(path):
    with open(path) as f:
        header, *lines = f.read().splitlines()
    names = header.split(",")
    return [dict(zip(names, line.split(","))) for line in lines]
`,
  giai: DOC,
  tepDe: { 'hn.csv': 'Code,Customer,Amount\n007,"Hoa, Lan",135000\n008, An ,45000\n' },
  ca: [['read_table("hn.csv")', null, { mong: "[{'code': '007', 'customer': 'Hoa, Lan', 'amount': '135000'}, {'code': '008', 'customer': 'An', 'amount': '45000'}]" }], ['read_table("dn.csv")', ['semicolons, invisible mark, empty row', 'chấm phẩy, dấu vô hình, dòng trống'], { tepThem: { 'dn.csv': '\ufeffcode; Amount \n003;1,5\n;\n\n004;2\n' }, mong: "[{'code': '003', 'amount': '1,5'}, {'code': '004', 'amount': '2'}]" }], ['read_table("x.csv")', ['a cell is missing', 'thiếu một ô'], { tepThem: { 'x.csv': 'a,b,c\n1,2,3\n1,2\n' }, nem: 'ValueError', chua: '^row 3: 2 cells, expected 3$' }], ['read_table("empty.csv")', ['an empty file', 'tệp rỗng'], { tepThem: { 'empty.csv': '' }, mong: '[]' }], ['read_table("hue.csv")', ['tabs, and a line end inside a cell', 'tab, và xuống dòng nằm trong ô'], { tepThem: { 'hue.csv': 'Mã\tGhi chú\n1\t"dòng một\ndòng hai"\n' } }], ['read_table("only.csv")', ['a header alone', 'chỉ có tiêu đề'], { tepThem: { 'only.csv': 'a,b\n' } }], ['read_table("x.csv")', ['one cell too many', 'thừa một ô'], { tepThem: { 'x.csv': 'a;b\n1;2\n\n1;2;3\n' }, nem: 'ValueError', chua: 'row 4: 3 cells, expected 2' }]],
  an: 3,
  goiY: [['`max(",;\\t", key=first.count)` picks the most frequent of the three.', '`max(",;\\t", key=first.count)` chọn dấu hay gặp nhất trong ba dấu.'], ['`f.seek(0)` goes back to the beginning after looking at the first line.', '`f.seek(0)` quay về đầu tệp sau khi đã xem dòng đầu.'], ['`encoding="utf-8-sig"` removes the invisible mark if there is one.', '`encoding="utf-8-sig"` bỏ dấu vô hình nếu có.']],
  loi: [['`line.split(",")`: “Hoa, Lan” becomes two cells.', '`line.split(",")`: “Hoa, Lan” thành hai ô.'], ['`csv.DictReader` alone: missing cells silently become `None`.', 'Chỉ dùng `csv.DictReader`: ô thiếu lặng lẽ thành `None`.']],
  gt: ['The module `csv` knows the quotation marks, you know the branches. The number of cells is checked before `zip`, because `zip` would silently shorten the row.', 'Module `csv` lo dấu nháy, còn bạn hiểu các chi nhánh. Số ô được kiểm trước `zip`, vì `zip` sẽ lặng lẽ cắt ngắn dòng.'],
  kn: ['csv', 'BOM', 'delimiter'],
  sai: [['split', `def read_table(path):\n    with open(path, encoding="utf-8-sig") as f:\n        lines = f.read().splitlines()\n    if not lines:\n        return []\n    mark = max(",;\\t", key=lines[0].count)\n    names = [n.strip().lower() for n in lines[0].split(mark)]\n    out = []\n    for i, line in enumerate(lines[1:], 2):\n        row = line.split(mark)\n        if not any(c.strip() for c in row):\n            continue\n        if len(row) != len(names):\n            raise ValueError(f"row {i}: {len(row)} cells, expected {len(names)}")\n        out.append(dict(zip(names, map(str.strip, row))))\n    return out\n`], ['không BOM', DOC.replace('utf-8-sig', 'utf-8')], ['chỉ phẩy', DOC.replace('max(",;\\t", key=first.count)', '","')], ['không kiểm số ô', DOC.replace(/        if len\(row\) != len\(names\):\n.*\n.*\n/, '')], ['không bỏ dòng trống', DOC.replace(/        if not any\(cell.*\n            continue\n/, '')], ['tệp rỗng thì lỗi', DOC.replace('    if not rows:\n        return []\n', '')], ['đánh số từ 1', DOC.replace('start=2', 'start=1')]],
  dung: [['DictReader có restkey', `import csv\n\n\ndef read_table(path):\n    text = open(path, encoding="utf-8").read().removeprefix("\\ufeff")\n    head = text.split("\\n")[0]\n    mark = sorted(",;\\t", key=lambda c: -head.count(c))[0]\n    rows = csv.reader(text.splitlines(keepends=True), delimiter=mark)\n    names = [n.strip().lower() for n in next(rows, [])]\n    out = []\n    n = 1\n    for row in rows:\n        n += 1\n        row = [c.strip() for c in row]\n        if "".join(row) == "":\n            continue\n        if len(row) != len(names):\n            raise ValueError(f"row {n}: {len(row)} cells, expected {len(names)}")\n        out.append(dict(zip(names, row)))\n    return out\n`]],
});

const XUAT = `import csv


def safe(text):
    return "'" + text if text.startswith(("=", "+", "-", "@", "\\t", "\\r")) else text


def export(path, orders):
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["code", "customer", "amount"])
        for order in sorted(orders, key=lambda order: order["code"]):
            name = safe(order["customer"])
            writer.writerow([order["code"], name, order["amount"]])
`;
const D2 = ham({
  ten: ['An export that is harmless in Excel', 'Tệp xuất ra mở bằng Excel vẫn vô hại'], kho: 'MEDIUM', phut: 15,
  mo: ['The accountant opens your CSV with a double click. The names come from a form on the internet, where anybody may write anything.', 'Kế toán bấm đúp để mở tệp CSV của bạn. Còn tên khách thì tới từ một form trên mạng, nơi ai cũng gõ được bất cứ thứ gì.'],
  yeu: [['`export(path, orders)` writes the columns `code,customer,amount`, sorted by code. `orders` is a list of dicts with these keys and is not changed.', '`export(path, orders)` ghi các cột `code,customer,amount`, sắp theo mã. `orders` là list các dict có những khoá đó và không bị thay đổi.'], ['Excel must recognise UTF-8: the file begins with the mark of `utf-8-sig`.', 'Excel phải nhận ra UTF-8: tệp bắt đầu bằng dấu của `utf-8-sig`.'], ['`safe(text)` puts an apostrophe in front of texts that begin with `=`, `+`, `-`, `@`, a tab or `\\r`. It is used for the **name**; amounts stay numbers, also negative ones.', '`safe(text)` thêm dấu nháy đơn trước chuỗi bắt đầu bằng `=`, `+`, `-`, `@`, tab hoặc `\\r`. Dùng cho **tên khách**; số tiền vẫn là số, kể cả số âm.'], ['Commas, quotation marks and line ends inside a name survive the way to the file and back.', 'Dấu phẩy, dấu nháy và chỗ xuống dòng trong tên phải còn nguyên sau khi ghi ra rồi đọc lại.']],
  dau: `def safe(text):
    return text


def export(path, orders):
    with open(path, "w") as f:
        f.write("code,customer,amount\\n")
        for order in orders:
            f.write(f"{order['code']},{order['customer']},{order['amount']}\\n")
`,
  giai: XUAT,
  ca: [['open("a.csv", encoding="utf-8-sig", newline="").read()', null, { truoc: 'export("a.csv", [{"code": "SM-2", "customer": "An", "amount": -5}, {"code": "SM-1", "customer": "Hoa, Lan", "amount": 135000}])', mong: `'code,customer,amount\\r\\nSM-1,"Hoa, Lan",135000\\r\\nSM-2,An,-5\\r\\n'` }], ['[safe(t) for t in ("=1+1", "+84", "-x", "@me", "Lan", "", "a=b")]', null, { mong: `["'=1+1", "'+84", "'-x", "'@me", 'Lan', '', 'a=b']` }], ['open("a.csv", "rb").read()[:3]', ['the mark for Excel', 'dấu cho Excel'], { truoc: 'export("a.csv", [])', mong: "b'\\xef\\xbb\\xbf'" }], ['list(csv.reader(open("a.csv", encoding="utf-8-sig", newline="")))[1]', ['a formula and quotation marks', 'công thức và dấu nháy'], { truoc: 'import csv\nexport("a.csv", [{"code": "SM-1", "customer": \'=HYPERLINK("http://evil.example","Click")\', "amount": 1}])' }], ['(list(csv.reader(open("a.csv", encoding="utf-8-sig", newline="")))[1], orders)', ['a line end, and the orders are unchanged', 'có xuống dòng, và danh sách đơn không đổi'], { truoc: 'import csv\norders = [{"code": "SM-9", "customer": "dòng 1\\ndòng 2", "amount": 1}, {"code": "SM-3", "customer": "@x", "amount": 2}]\nexport("a.csv", orders)' }], ['[safe("\\t=1"), safe("\\r=1"), safe(" =1")]', ['tab and carriage return', 'tab và ký tự về đầu dòng']]],
  an: 3,
  goiY: [['`text.startswith((…))` accepts a tuple of beginnings.', '`text.startswith((…))` nhận một tuple các kiểu mở đầu.'], ['`newline=""` belongs to every `open` for `csv`; the module writes its own line ends.', 'Mọi `open` dùng cho `csv` đều cần `newline=""`; module tự ghi chỗ xuống dòng.']],
  loi: [['Building the lines with an f-string: “Hoa, Lan” moves the amount into the wrong column.', 'Tự ghép dòng bằng f-string: “Hoa, Lan” đẩy số tiền sang cột sai.'], ['Making the amounts safe as well: `-5` turns into text, and the sum is wrong.', 'Làm “an toàn” luôn cả số tiền: `-5` thành chữ, và tổng bị sai.'], ['`orders.sort(…)` changes the list of the caller.', '`orders.sort(…)` làm đổi list của nơi gọi.']],
  gt: ['The danger does not lie in your program but in the one that opens the file. Whoever writes the file is the last one who can still tell a name from a formula.', 'Nguy hiểm không nằm trong chương trình của bạn mà ở chương trình mở tệp. Bên ghi tệp là nơi cuối cùng còn phân biệt được cái tên với công thức.'],
  kn: ['csv.writer', 'formula injection'],
  sai: [['ghép tay', XUAT.replace('writer = csv.writer(f)', 'pass').replace('writer.writerow(["code", "customer", "amount"])', 'f.write("code,customer,amount\\r\\n")').replace('writer.writerow([order["code"], name, order["amount"]])', 'f.write(f"{order[\'code\']},{name},{order[\'amount\']}\\r\\n")')], ['không dấu', XUAT.replace('utf-8-sig', 'utf-8')], ['an toàn cả số tiền', XUAT.replace('order["amount"]])', 'safe(str(order["amount"]))])')], ['quên dùng safe', XUAT.replace('safe(order["customer"])', 'order["customer"]')], ['đổi list gốc', XUAT.replace('    with open', '    orders.sort(key=lambda o: o["code"])\n    with open').replace('sorted(orders, key=lambda order: order["code"])', 'orders')], ['chỉ dấu bằng', XUAT.replace('("=", "+", "-", "@", "\\t", "\\r")', '"="')], ['thiếu tab', XUAT.replace(', "\\t", "\\r"', '')]],
  dung: [['DictWriter', `import csv\n\n\ndef safe(text):\n    if text[:1] in tuple("=+-@\\t\\r"):\n        return f"'{text}"\n    return text\n\n\ndef export(path, orders):\n    rows = [{**o, "customer": safe(o["customer"])} for o in orders]\n    rows.sort(key=lambda o: o["code"])\n    with open(path, "w", encoding="utf-8-sig", newline="") as f:\n        w = csv.DictWriter(f, ["code", "customer", "amount"], extrasaction="ignore")\n        w.writeheader()\n        w.writerows(rows)\n`]],
});
export default modun('py-5-7-csv-excel', '5.7 CSV in, CSV out', [D1, D2]);
