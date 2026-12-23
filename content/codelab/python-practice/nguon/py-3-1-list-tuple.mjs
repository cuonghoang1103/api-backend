/** 3.1 — list và tuple. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Lists that change, tuples that do not', 'List thì đổi, tuple thì không'], kho: 'EASY', phut: 8,
  mo: ['Ask at each line: a new list, or the same one changed?', 'Mỗi dòng hãy tự hỏi: list mới, hay chính list cũ bị sửa?'],
  chuanBi: 'xs = [40, 5, 12]\nweek = [["HN", 3], ["DN", 5]]\npart = week[:]\npart[0][1] = 9\npart.append("new")\n',
  cau: [
    ['sorted(xs)', ['A new list; `xs` is not touched.', 'Một list mới; `xs` không bị đụng tới.']],
    ['xs.sort() is None', ['`sort` changes the list itself and returns None.', '`sort` sửa chính list và trả về None.']],
    ['xs', ['Now it is sorted, because the line before changed it.', 'Giờ nó đã được sắp, vì dòng trước đã sửa nó.']],
    ['week', ['The outer list was copied, the inner ones are shared: 9 is visible, "new" is not.', 'List ngoài được chép, list trong dùng chung: thấy số 9 mà không thấy "new".']],
    ['(1, "b") < (1, "c")', ['Tuples compare part by part.', 'Tuple so từng phần một.']],
    ['len((7,)), len("ab")', ['The comma makes a tuple with one part.', 'Dấu phẩy tạo ra tuple có một phần tử.']],
    ['[[0] * 2] * 2 == [[0, 0], [0, 0]]', ['Equal in content. The trap shows only when you change one row.', 'Nội dung thì bằng nhau. Bẫy chỉ lộ ra khi bạn sửa một hàng.']],
  ],
  goiY: [['`week[:]` copies one level.', '`week[:]` chỉ chép một tầng.'], ['A method that changes a list returns None.', 'Phương thức sửa list thì trả về None.']],
  loi: [['Writing `xs = xs.sort()`.', 'Viết `xs = xs.sort()`.'], ['Expecting that a slice copies the inner lists.', 'Tưởng lát cắt chép luôn list bên trong.']],
  kn: ['sort/sorted', 'shallow copy', 'tuple'],
});

const D2 = ham({
  ten: ['Places on the podium', 'Thứ hạng trên bục'], kho: 'MEDIUM', phut: 15,
  mo: ['The best drivers of the month get a prize. Equal numbers share a place, and the next place is skipped: 1, 2, 2, 4.', 'Tài xế giỏi nhất tháng được thưởng. Bằng điểm thì đồng hạng, và hạng kế tiếp bị bỏ qua: 1, 2, 2, 4.'],
  yeu: [['`podium(results)` receives a list of `(name, deliveries)` and returns a list of `(place, name, deliveries)`.', '`podium(results)` nhận list các `(tên, số đơn)` và trả về list các `(hạng, tên, số đơn)`.'], ['Most deliveries first; with equal numbers the names in alphabetical order.', 'Nhiều đơn đứng trước; bằng nhau thì xếp theo tên.'], ['Equal numbers get the same place, and the places after it are skipped.', 'Bằng số đơn thì cùng hạng, và các hạng sau đó bị bỏ qua.'], ['The list that was passed is not changed.', 'Không sửa list được đưa vào.']],
  dau: `def podium(results):
    results.sort()
    return results
`,
  giai: `def podium(results):
    # most first, then by name
    ordered = sorted(results, key=lambda r: (-r[1], r[0]))
    places = []
    for number, (name, count) in enumerate(ordered, start=1):
        if places and places[-1][2] == count:
            # the same place as the one before
            place = places[-1][0]
        else:
            place = number
        places.append((place, name, count))
    return places
`,
  ca: [['podium([("Lan", 30), ("Minh", 45), ("Hoa", 12)])', null, { mong: "[(1, 'Minh', 45), (2, 'Lan', 30), (3, 'Hoa', 12)]" }], ['podium([("Lan", 30), ("An", 30), ("Minh", 45), ("Hoa", 12)])', ['a tie in the middle', 'đồng hạng ở giữa'], { mong: "[(1, 'Minh', 45), (2, 'An', 30), (2, 'Lan', 30), (4, 'Hoa', 12)]" }], ['podium([("C", 5), ("B", 5), ("A", 5), ("D", 1)])', ['three share the first place', 'ba người cùng hạng nhất']], ['podium([])', ['nobody', 'không có ai']], ['(podium(r), r)', ['the argument stays as it was', 'đối số giữ nguyên'], { truoc: 'r = [("Hoa", 1), ("An", 2)]' }]],
  an: 3,
  goiY: [['A tuple as sort key: `(-count, name)`.', 'Lấy tuple làm khoá sắp xếp: `(-số_đơn, tên)`.'], ['The place is the running number, except when the count equals that of the person before.', 'Hạng là số thứ tự, trừ khi số đơn bằng người ngay trước.']],
  loi: [['Counting the place up by 1 after a tie: 1, 2, 2, 3.', 'Sau đồng hạng chỉ tăng thêm 1: 1, 2, 2, 3.'], ['Sorting with `reverse=True`: then the names run backwards, too.', 'Sắp bằng `reverse=True`: khi đó tên cũng chạy ngược.']],
  gt: ['The minus sign turns only the numbers round and leaves the names alone. `places[-1]` is the person before; there is no second list and no index arithmetic.', 'Dấu trừ chỉ đảo chiều con số, còn tên thì giữ nguyên. `places[-1]` chính là người ngay trước; không cần list thứ hai, không tính toán chỉ số.'],
  kn: ['sort key', 'tuple', 'enumerate'],
  sai: [['1 2 2 3', `def podium(rs):\n    out = []\n    place = 0\n    for n, c in sorted(rs, key=lambda r: (-r[1], r[0])):\n        if not out or out[-1][2] != c:\n            place += 1\n        out.append((place, n, c))\n    return out\n`], ['reverse=True', `def podium(rs):\n    out = []\n    for i, (n, c) in enumerate(sorted(rs, key=lambda r: (r[1], r[0]), reverse=True), 1):\n        out.append((out[-1][0] if out and out[-1][2] == c else i, n, c))\n    return out\n`], ['sửa list gốc', `def podium(rs):\n    rs.sort(key=lambda r: (-r[1], r[0]))\n    out = []\n    for i, (n, c) in enumerate(rs, 1):\n        out.append((out[-1][0] if out and out[-1][2] == c else i, n, c))\n    return out\n`], ['không đồng hạng', `def podium(rs):\n    return [(i, n, c) for i, (n, c) in enumerate(sorted(rs, key=lambda r: (-r[1], r[0])), 1)]\n`]],
  dung: [['đếm số người hơn mình', `def podium(results):\n    rows = [(1 + sum(1 for _, c in results if c > count), name, count) for name, count in results]\n    return sorted(rows)\n`]],
});

const D3 = ham({
  ten: ['Tomorrow’s table without touching today’s', 'Bảng ngày mai mà không đụng bảng hôm nay'], kho: 'MEDIUM', phut: 12,
  mo: ['The plan is a list of rows `[driver, [stops]]`. The function below makes the plan for tomorrow, and each time the plan of today changes as well.', 'Bảng phân công là list các dòng `[tài xế, [điểm dừng]]`. Hàm dưới đây lập bảng cho ngày mai, và lần nào bảng hôm nay cũng bị đổi theo.'],
  yeu: [['`tomorrow(plan, driver, stop)` returns a new plan in which `stop` is added at the end of the stops of `driver`.', '`tomorrow(plan, driver, stop)` trả về bảng mới, trong đó `stop` được thêm vào cuối danh sách điểm dừng của `driver`.'], ['A driver who is not in the plan gets a new row at the end.', 'Tài xế chưa có trong bảng thì thêm một dòng mới ở cuối.'], ['Neither the old plan nor any of its inner lists may change, and later changes to the result must not reach the old plan.', 'Bảng cũ và mọi list bên trong nó không được thay đổi, và sửa kết quả về sau cũng không được lan sang bảng cũ.']],
  dau: `def tomorrow(plan, driver, stop):
    result = plan[:]
    for row in result:
        if row[0] == driver:
            row[1].append(stop)
    return result
`,
  giai: `def tomorrow(plan, driver, stop):
    result = [[name, stops[:]] for name, stops in plan]     # copy both levels
    for name, stops in result:
        if name == driver:
            stops.append(stop)
            return result
    result.append([driver, [stop]])
    return result
`,
  ca: [['tomorrow([["Lan", ["HN"]], ["Minh", ["DN"]]], "Minh", "HUE")', null, { mong: "[['Lan', ['HN']], ['Minh', ['DN', 'HUE']]]" }], ['(tomorrow(p, "Lan", "HP"), p)', ['the old plan', 'bảng cũ'], { truoc: 'p = [["Lan", ["HN"]]]' }], ['tomorrow([["Lan", []]], "An", "CT")', ['a new driver', 'tài xế mới']], ['p', ['a later change of the result', 'sửa kết quả về sau'], { truoc: 'p = [["Lan", ["HN"]], ["Minh", ["DN"]]]\nq = tomorrow(p, "Lan", "HP")\nq[1][1].append("X")\nq[1][0] = "Y"' }], ['tomorrow([], "An", "CT")', ['an empty plan', 'bảng trống']]],
  an: 2,
  goiY: [['There are two levels of lists here, and `plan[:]` copies one.', 'Ở đây có hai tầng list, mà `plan[:]` chỉ chép một.'], ['Build new rows: `[name, stops[:]]`, or put `import copy` at the top and use `copy.deepcopy(plan)`.', 'Tạo dòng mới: `[name, stops[:]]`, hoặc thêm `import copy` ở đầu tệp rồi dùng `copy.deepcopy(plan)`.']],
  loi: [['Copying the rows with `row[:]`: the list of stops is still shared.', 'Chép dòng bằng `row[:]`: list điểm dừng vẫn dùng chung.'], ['Copying only the row that changes: the others are shared and get hurt later.', 'Chỉ chép dòng bị sửa: các dòng khác vẫn dùng chung và sẽ hỏng về sau.']],
  gt: ['Count the brackets: every pair that somebody may change needs a copy of its own. `deepcopy` does that for any depth, the comprehension shows exactly what is copied.', 'Hãy đếm số cặp ngoặc: cặp nào có thể bị sửa thì cần bản chép riêng. `deepcopy` làm việc đó cho mọi độ sâu, còn comprehension cho thấy chính xác thứ gì được chép.'],
  kn: ['shallow copy', 'nested lists'],
  sai: [['chép dòng bằng [:]', `def tomorrow(plan, driver, stop):\n    r = [row[:] for row in plan]\n    for row in r:\n        if row[0] == driver:\n            row[1].append(stop)\n            return r\n    return r + [[driver, [stop]]]\n`], ['chỉ chép dòng bị sửa', `def tomorrow(plan, driver, stop):\n    r = plan[:]\n    for i, (n, s) in enumerate(plan):\n        if n == driver:\n            r[i] = [n, s + [stop]]\n            return r\n    return r + [[driver, [stop]]]\n`], ['quên tài xế mới', `def tomorrow(plan, driver, stop):\n    return [[n, s + [stop] if n == driver else s[:]] for n, s in plan]\n`]],
  dung: [['deepcopy', `import copy\n\n\ndef tomorrow(plan, driver, stop):\n    result = copy.deepcopy(plan)\n    names = [row[0] for row in result]\n    if driver not in names:\n        result.append([driver, []])\n        names.append(driver)\n    result[names.index(driver)][1].append(stop)\n    return result\n`]],
});
export default modun('py-3-1-list-tuple', '3.1 Lists and tuples', [D1, D2, D3]);
