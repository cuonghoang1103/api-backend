/** 3.3 — comprehension. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Read a comprehension from the middle', 'Đọc comprehension từ giữa ra'], kho: 'EASY', phut: 7,
  mo: ['For each, if, take. An `if … else` in front of `for` chooses, an `if` behind it filters.', 'Với từng cái, nếu, lấy. `if … else` đứng trước `for` là để chọn, `if` đứng sau là để lọc.'],
  chuanBi: 'ns = [3, 0, 8]\nrows = [[1, 2], [], [3]]\n',
  cau: [
    ['[n * 2 for n in ns if n]', ['0 is false and falls out.', '0 là sai nên bị loại.']],
    ['["-" if n == 0 else n for n in ns]', ['A choice for each element: the number of elements stays.', 'Chọn cho từng phần tử: số lượng giữ nguyên.']],
    ['[x for row in rows for x in row]', ['The outer loop is written first.', 'Vòng ngoài viết trước.']],
    ['{n % 2 for n in ns}', ['A set: each value once. 3 gives 1, the others 0.', 'Một set: mỗi giá trị một lần. 3 cho 1, còn lại cho 0.']],
    ['{n: n > 2 for n in ns}[0]', ['A dict from number to answer.', 'Một dict từ số tới câu trả lời.']],
    ['sum(n > 2 for n in ns)', ['True counts as 1.', 'True được tính là 1.']],
    ['{len(r): r for r in rows}[1]', ['Two rows would fight for a key only if their lengths were equal; here `[3]` is alone.', 'Hai dòng chỉ tranh một khoá khi dài bằng nhau; ở đây `[3]` đứng một mình.']],
  ],
  goiY: [['Braces with a colon: dict. Without: set.', 'Ngoặc nhọn có dấu hai chấm: dict. Không có: set.'], ['Write the comprehension as a loop on paper.', 'Viết comprehension đó thành vòng lặp ra giấy.']],
  loi: [['Mixing up filter and choice.', 'Lẫn giữa lọc và chọn.'], ['Reading the two `for` from right to left.', 'Đọc hai `for` từ phải sang trái.']],
  kn: ['list comprehension', 'set comprehension', 'dict comprehension'],
});

const D2 = ham({
  ten: ['A table with a header becomes records', 'Bảng có dòng tiêu đề thành bản ghi'], kho: 'EASY', phut: 12,
  mo: ['Copied from a web page, a table is just a list of lines. Turn it into a list of dicts, the shape that JSON and most libraries like.', 'Chép từ trang web, một bảng chỉ là list các dòng. Hãy biến nó thành list các dict, dạng mà JSON và phần lớn thư viện đều thích.'],
  yeu: [['`records(rows)`: the first row holds the column names, every other row becomes a dict.', '`records(rows)`: dòng đầu là tên cột, mỗi dòng còn lại thành một dict.'], ['Column names are stripped and in lower case, with `_` instead of spaces: `" Unit Price"` → `unit_price`.', 'Tên cột được cắt dấu cách, viết thường, dấu cách bên trong thay bằng `_`: `" Unit Price"` → `unit_price`.'], ['Rows in which every cell is empty are dropped.', 'Bỏ những dòng mà ô nào cũng rỗng.'], ['A row with a different number of cells is an error (`ValueError`), nothing is cut off silently.', 'Dòng có số ô khác là lỗi (`ValueError`), không được lặng lẽ cắt bớt.']],
  dau: `def records(rows):
    header, *body = rows
    return [dict(zip(header, row)) for row in body]
`,
  giai: `def records(rows):
    header, *body = rows
    names = [cell.strip().lower().replace(" ", "_") for cell in header]
    # strict=True: a short or long row is an error instead of a lost column
    return [dict(zip(names, row, strict=True)) for row in body if any(row)]
`,
  ca: [['records([["Code", " Unit Price"], ["SM-1", "15"], ["SM-2", "20"]])', null, { mong: "[{'code': 'SM-1', 'unit_price': '15'}, {'code': 'SM-2', 'unit_price': '20'}]" }], ['records([["a", "b"], ["", ""], ["1", ""], ["", ""]])', ['empty rows', 'dòng rỗng'], { mong: "[{'a': '1', 'b': ''}]" }], ['records([["a", "b"], ["1"]])', ['a short row', 'dòng thiếu ô'], { nem: 'ValueError' }], ['records([["a"], ["1", "2"]])', ['a long row', 'dòng thừa ô'], { nem: 'ValueError' }], ['records([["a", "b"]])', ['only a header', 'chỉ có tiêu đề']]],
  an: 2,
  goiY: [['`any(row)` is true as soon as one cell is not empty.', '`any(row)` đúng khi có ít nhất một ô không rỗng.'], ['`zip(names, row, strict=True)` raises the ValueError for you.', '`zip(names, row, strict=True)` tự ném ValueError giúp bạn.']],
  loi: [['`all(row)` instead of `any(row)`: then every row with one empty cell disappears.', '`all(row)` thay vì `any(row)`: khi đó dòng nào có một ô trống cũng biến mất.'], ['`zip` without `strict` drops the last column of short rows.', '`zip` không có `strict` làm rơi cột cuối của dòng thiếu ô.']],
  gt: ['Three small decisions in one line are still readable, because each has a name or a known function. A fourth would be a reason for a loop.', 'Ba quyết định nhỏ trong một dòng vẫn đọc được, vì cái nào cũng có tên hoặc là hàm quen thuộc. Thêm cái thứ tư là lúc nên viết vòng lặp.'],
  kn: ['zip strict', 'dict', 'any'],
  sai: [['zip không strict', `def records(rows):\n    h, *b = rows\n    n = [c.strip().lower().replace(" ", "_") for c in h]\n    return [dict(zip(n, r)) for r in b if any(r)]\n`], ['all', `def records(rows):\n    h, *b = rows\n    n = [c.strip().lower().replace(" ", "_") for c in h]\n    return [dict(zip(n, r, strict=True)) for r in b if all(r)]\n`], ['thay dấu cách trước khi strip', `def records(rows):\n    h, *b = rows\n    n = [c.replace(" ", "_").strip().lower() for c in h]\n    return [dict(zip(n, r, strict=True)) for r in b if any(r)]\n`]],
  dung: [['vòng lặp', `def records(rows):\n    names = []\n    for cell in rows[0]:\n        names.append("_".join(cell.lower().split()))\n    out = []\n    for row in rows[1:]:\n        if row == [""] * len(row):\n            continue\n        if len(row) != len(names):\n            raise ValueError(f"expected {len(names)} cells, got {len(row)}")\n        out.append({name: cell for name, cell in zip(names, row)})\n    return out\n`]],
});

const D3 = ham({
  ten: ['Who can drive when?', 'Ai chạy được lúc nào?'], kho: 'MEDIUM', phut: 12,
  mo: ['The planner needs all possible pairs of driver and day, without the days off. Write it as one comprehension and stop before it becomes unreadable.', 'Người lập lịch cần mọi cặp tài xế và ngày có thể, trừ ngày nghỉ. Hãy viết bằng một comprehension, và dừng lại trước khi nó khó đọc.'],
  yeu: [['`shifts(drivers, days, off)` returns a list of `(day, driver)`, day by day, drivers in the given order.', '`shifts(drivers, days, off)` trả về list các `(ngày, tài xế)`, lần lượt từng ngày, tài xế theo thứ tự đã cho.'], ['`off` is a set of `(driver, day)` pairs.', '`off` là một set các cặp `(tài xế, ngày)`.'], ['`work_days(drivers, days, off)` returns a dict driver → number of days on which this person works.', '`work_days(drivers, days, off)` trả về dict tài xế → số ngày người đó đi làm.'], ['Use at least one comprehension.', 'Dùng ít nhất một comprehension.']],
  dau: `def shifts(drivers, days, off):
    result = []
    for driver in drivers:
        for day in days:
            result.append((driver, day))
    return result


def work_days(drivers, days, off):
    return {}
`,
  giai: `def shifts(drivers, days, off):
    return [
        (day, driver)
        for day in days
        for driver in drivers
        if (driver, day) not in off
    ]


def work_days(drivers, days, off):
    return {
        driver: sum((driver, day) not in off for day in days)
        for driver in drivers
    }
`,
  ca: [['shifts(["Lan", "Minh"], ["Mon", "Tue"], {("Lan", "Tue")})', null, { mong: "[('Mon', 'Lan'), ('Mon', 'Minh'), ('Tue', 'Minh')]" }], ['work_days(["Lan", "Minh"], ["Mon", "Tue"], {("Lan", "Tue")})', null, { mong: "{'Lan': 1, 'Minh': 2}" }], ['shifts(["B", "A"], ["Tue", "Mon"], set())', ['the given order counts', 'giữ đúng thứ tự đã cho']], ['work_days(["Lan"], ["Mon"], {("Lan", "Mon"), ("Lan", "Sun")})', ['no day at all, and a day off outside the plan', 'không có ngày nào, và ngày nghỉ nằm ngoài kế hoạch']], ['[shifts([], ["Mon"], set()), work_days([], ["Mon"], set())]', ['nobody', 'không có ai']]],
  an: 3,
  ma: { phai: ['node:ListComp|node:DictComp|node:SetComp|node:GeneratorExp'] },
  goiY: [['The outer loop decides the order: days first.', 'Vòng ngoài quyết định thứ tự: ngày trước.'], ['`sum(condition for day in days)` counts how often the condition holds.', '`sum(điều_kiện for day in days)` đếm số lần điều kiện đúng.']],
  loi: [['Loops in the wrong order: then all days of Lan come first.', 'Đặt vòng lặp sai thứ tự: khi đó mọi ngày của Lan đứng trước.'], ['Looking for `(day, driver)` in `off`: the pairs there are the other way round.', 'Tìm `(day, driver)` trong `off`: các cặp ở đó xếp ngược lại.']],
  gt: ['Two `for` and one `if` is about the limit for one line. `len(days) - …` would be wrong as soon as `off` holds days outside the plan; counting the days themselves is always right.', 'Hai `for` cộng một `if` là khoảng giới hạn cho một dòng. `len(days) - …` sẽ sai ngay khi `off` có ngày nằm ngoài kế hoạch; đếm chính các ngày thì luôn đúng.'],
  kn: ['nested comprehension', 'dict comprehension', 'sum'],
  sai: [['tài xế trước', `def shifts(ds, days, off):\n    return [(y, d) for d in ds for y in days if (d, y) not in off]\n\ndef work_days(ds, days, off):\n    return {d: sum((d, y) not in off for y in days) for d in ds}\n`], ['trừ số ngày nghỉ', `def shifts(ds, days, off):\n    return [(y, d) for y in days for d in ds if (d, y) not in off]\n\ndef work_days(ds, days, off):\n    return {d: len(days) - sum(x == d for x, _ in off) for d in ds}\n`], ['ngược cặp', `def shifts(ds, days, off):\n    return [(y, d) for y in days for d in ds if (y, d) not in off]\n\ndef work_days(ds, days, off):\n    return {d: sum((d, y) not in off for y in days) for d in ds}\n`]],
  dung: [['tách bước', `def shifts(drivers, days, off):\n    result = []\n    for day in days:\n        result += [(day, d) for d in drivers if (d, day) not in off]\n    return result\n\n\ndef work_days(drivers, days, off):\n    all_shifts = shifts(drivers, days, off)\n    return {d: len([1 for _, x in all_shifts if x == d]) for d in drivers}\n`]],
});
export default modun('py-3-3-comprehension', '3.3 Comprehensions', [D1, D2, D3]);
