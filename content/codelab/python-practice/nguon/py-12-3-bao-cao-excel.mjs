/** 12.3 — điền vào mẫu có sẵn, giữ dáng vẻ, có tổng kiểm. Pyodide không có openpyxl ⇒ form.py mang một trang tính nhỏ cùng lời gọi. */
import { ham, modun } from './_py.mjs';

const G = `from copy import copy


def fill(sheet, rows, first=5):
    for number, values in enumerate(rows):
        for column, value in enumerate(values, start=1):
            cell = sheet.cell(first + number, column, value)
            if isinstance(value, str):
                cell.data_type = "s"
            model = sheet.cell(first, column)
            cell.font = copy(model.font)
            cell.number_format = model.number_format
    row = first + len(rows)
    while any(cell.value is not None for cell in sheet[row]):
        for cell in sheet[row]:
            cell.value = None
        row += 1
    sheet["C2"] = sum(amount for _, amount in rows)
`;
const MAU = `import re
from dataclasses import dataclass


@dataclass
class Font:
    b: bool = False
    i: bool = False


class Cell:
    """A cell that behaves like one of openpyxl."""

    def __init__(self):
        self.data_type, self.font, self.number_format = "n", Font(), "General"
        self._value = None

    @property
    def value(self):
        return self._value

    @value.setter
    def value(self, new):
        self._value = new
        self.data_type = "n"
        if isinstance(new, str):
            self.data_type = "f" if new.startswith("=") else "s"


class Sheet:
    """The part of an openpyxl sheet that this exercise needs."""

    def __init__(self):
        self.cells = {}

    def cell(self, row, column, value=None):
        found = self.cells.setdefault((row, column), Cell())
        if value is not None:
            found.value = value
        return found

    @property
    def max_row(self):
        return max((row for row, _ in self.cells), default=1)

    def __getitem__(self, key):
        if isinstance(key, int):
            last = max((column for _, column in self.cells), default=1)
            return tuple(self.cell(key, n) for n in range(1, last + 1))
        letter, row = re.fullmatch("([A-Z])([0-9]+)", key).groups()
        return self.cell(int(row), ord(letter) - 64)

    def __setitem__(self, key, value):
        self[key].value = value

    def iter_rows(self, min_row=1):
        for row in range(min_row, self.max_row + 1):
            yield self[row]

    def append(self, values):
        row = self.max_row + 1
        for column, value in enumerate(values, start=1):
            self.cell(row, column, value)


def form(old=()):
    """The form of the office: sum on top, table from row 5."""
    sheet = Sheet()
    sheet["A1"], sheet["B2"] = "COD", "=SUM(B5:B500)"
    sheet["A4"], sheet["B4"] = "Driver", "Amount"
    sheet["A5"].font, sheet["B5"].font = Font(b=True), Font(i=True)
    sheet["B5"].number_format = "#,##0"
    for row, values in enumerate(old, start=5):
        for column, value in enumerate(values, start=1):
            sheet.cell(row, column, value)
    return sheet


def show(sheet, *names):
    return [sheet[name].value for name in names]
`;
const V = 'from form import form, show\n';
const D1 = ham({
  ten: ['Fill in the form of the office', 'Điền vào mẫu của văn phòng'], kho: 'MEDIUM', phut: 25,
  mo: ['The office gives you its form: a formula for the sum in `B2`, the table from row 5 on, and row 5 shows how a row has to look. Sometimes the form is an old report that still contains rows. The browser has no openpyxl; `form.py` therefore brings a small sheet that answers to the same calls (`sheet.cell(…)`, `sheet["B2"]`, `sheet[5]`, `iter_rows`, `append`).', 'Văn phòng đưa bạn mẫu của họ: công thức tổng ở `B2`, bảng bắt đầu từ dòng 5, và dòng 5 cho thấy một dòng phải trông thế nào. Đôi khi mẫu lại là một báo cáo cũ còn sót các dòng. Trình duyệt không có openpyxl, nên `form.py` có sẵn một trang tính nhỏ nhận đúng các lời gọi đó (`sheet.cell(…)`, `sheet["B2"]`, `sheet[5]`, `iter_rows`, `append`).'],
  yeu: [['`fill(sheet, rows)` writes the rows `(driver, amount)` into the sheet from row 5 on and returns nothing.', '`fill(sheet, rows)` ghi các dòng `(tài xế, số tiền)` vào trang từ dòng 5 và không trả về gì.'], ['Each cell gets the font and the number format of the cell in row 5 of the same column.', 'Mỗi ô nhận phông chữ và định dạng số của ô ở dòng 5 cùng cột.'], ['Texts stay texts, also `=1+1` (`data_type` is `"s"`).', 'Chữ thì vẫn là chữ, kể cả `=1+1` (`data_type` là `"s"`).'], ['The formula in `B2` stays. In `C2` stands the sum that **you** have calculated, 0 without rows.', 'Công thức ở `B2` giữ nguyên. `C2` là tổng do **bạn** tính, không có dòng nào thì là 0.'], ['Rows of the old report that are still below the new ones are emptied.', 'Các dòng của báo cáo cũ còn sót bên dưới thì xoá trống.']],
  dau: `def fill(sheet, rows):
    for row in rows:
        sheet.append(row)
`,
  giai: G, tepDe: { 'form.py': MAU },
  ca: [
    ['(fill(s, [("An", 300000), ("Binh", 150000)]), show(s, "A5", "B5", "A6", "B6", "B2", "C2"))', null, { truoc: V + 's = form()', mong: "(None, ['An', 300000, 'Binh', 150000, '=SUM(B5:B500)', 450000])" }],
    ['(s["A7"].font.b, s["B7"].font.i, s["B7"].number_format)', ['the look of the third row', 'dáng vẻ của dòng thứ ba'], { truoc: V + 's = form()\nfill(s, [("An", 1), ("Binh", 2), ("Chi", 3)])', mong: "(True, True, '#,##0')" }],
    ['(s["A5"].data_type, s["A6"].data_type, s["B2"].data_type)', ['names are no formulas', 'tên không phải là công thức'], { truoc: V + 's = form()\nfill(s, [("An", 1), ("=1+1", 2)])', mong: "('s', 's', 'f')" }],
    ['show(s, "A5", "A6", "B6", "A7", "B7", "C2")', ['an old report with three rows', 'báo cáo cũ còn ba dòng'], { truoc: V + 's = form([("X", 1), ("Y", 2), ("Z", 3)])\nfill(s, [("An", 9)])', mong: "['An', None, None, None, None, 9]" }],
    ['show(s, "A4", "A5", "B5", "C2")', ['a day without rows', 'một ngày không có dòng nào'], { truoc: V + 's = form([("X", 1)])\nfill(s, [])', mong: "['Driver', None, None, 0]" }],
  ],
  an: 2,
  goiY: [['`sheet.cell(row, column, value)` writes and returns the cell.', '`sheet.cell(dòng, cột, giá_trị)` ghi rồi trả về ô.'], ['Styles are shared objects: take `copy(model.font)`.', 'Kiểu dáng là đối tượng dùng chung: hãy lấy `copy(model.font)`.'], ['Behind the last new row go on until a row is empty.', 'Sau dòng mới cuối cùng, đi tiếp tới khi gặp dòng trống.']],
  loi: [['`sheet.append`: it writes below the last row that was ever used, without any look.', '`sheet.append`: nó ghi xuống dưới dòng cuối từng dùng, và không có dáng vẻ gì.'], ['Forgetting the old rows: the formula adds yesterday to today, and the table looks quite normal.', 'Quên các dòng cũ: công thức cộng luôn số hôm qua vào hôm nay, mà bảng trông vẫn bình thường.']],
  gt: ['The two sums side by side, the formula of the office and your own, are the cheapest check there is: if they differ, somebody sees it without knowing Python.', 'Hai tổng đứng cạnh nhau, công thức của văn phòng và số của bạn, là phép kiểm rẻ nhất: lệch là có người thấy ngay, không cần biết Python.'],
  kn: ['openpyxl', 'template', 'control total'],
  sai: [['không dáng', G.replace('            cell.font = copy(model.font)\n', '')], ['không định dạng số', G.replace('            cell.number_format = model.number_format\n', '')], ['công thức lọt', G.replace('                cell.data_type = "s"\n', '                pass\n')], ['không dọn', G.slice(0, G.indexOf('    row = first')) + '    sheet["C2"] = sum(amount for _, amount in rows)\n'], ['đè công thức', G + '    sheet["B2"] = sheet["C2"].value\n'], ['quên tổng', G.replace('    sheet["C2"] = sum(amount for _, amount in rows)\n', '')], ['dọn một dòng', G.replace('        row += 1\n', '        break\n')]],
  dung: [['dọn trước', `from copy import copy\n\n\ndef fill(sheet, rows):\n    look = [(copy(c.font), c.number_format) for c in sheet[5]]\n    for line in sheet.iter_rows(min_row=5):\n        for c in line:\n            c.value = None\n    total = 0\n    for r, (name, amount) in enumerate(rows, 5):\n        total += amount\n        for c, v in ((1, name), (2, amount)):\n            cell = sheet.cell(r, c)\n            cell.value = v\n            cell.font, cell.number_format = copy(look[c - 1][0]), look[c - 1][1]\n        sheet.cell(r, 1).data_type = "s"\n    sheet["C2"].value = total\n`]],
});
export default modun('py-12-3-bao-cao-excel', '12.3 Their form, your numbers', [D1]);
