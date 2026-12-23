/** Chương 3 — Cấu trúc dữ liệu và comprehension: list, tuple, dict, set, comprehension, iterator, generator, lab, kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, moPhong, giai, phaiRa } from './_chung.mjs';

const B1 = bai({
  so: '3.1', slug: 'py-3-1-list-tuple', ten: ['Lists and tuples', 'List và tuple'],
  h2: ['A list can change under your feet; a tuple cannot', 'List có thể đổi ngay dưới chân bạn; tuple thì không'],
  moTa: 'Phương thức của list, sort khác sorted, sắp theo nhiều khoá, tháo gói với dấu sao, chép nông và deepcopy, bẫy [[0] * 3] * 2, tuple làm bản ghi nhỏ, và danh sách nào nên dùng khi nào.',
  lead: ['You know arrays. This lesson is about the three places where lists surprise people: methods that return `None`, copies that are not copies, and the question when a tuple is the better choice.', 'Mảng thì bạn biết rồi. Bài này nói về ba chỗ list làm người ta bất ngờ: phương thức trả về `None`, bản chép mà không phải bản chép, và câu hỏi khi nào tuple hợp hơn.'],
  khoi: [
    h('1. The daily methods', '1. Phương thức dùng hằng ngày'),
    chay({ id: '3-1-list', tep: { 'stops.py': `
stops = ["HN", "DN"]
stops.append("HCM")
stops.extend(["CT", "HUE"])            # ⟦several at once|||thêm nhiều phần tử một lúc⟧
stops.insert(0, "HP")
last = stops.pop()
stops.remove("DN")                     # ⟦by value, first hit|||theo giá trị, lần gặp đầu⟧
print(stops, last, stops.index("HCM"), stops.count("HN"))

numbers = [40, 5, 12]
print(sorted(numbers), numbers)        # ⟦new list|||list mới⟧
print(numbers.sort(), numbers)         # ⟦changes the list and returns None|||sửa chính list và trả về None⟧
print(numbers + [99], numbers * 2, 12 in numbers)
` }, lenh: 'python3 stops.py' }),
    bay(['`xs = xs.sort()`', '`xs = xs.sort()`'], 'Methods that change a list (`sort`, `append`, `reverse`, `extend`) return `None`, on purpose. After this line `xs` is `None` and the next line fails. Either `xs.sort()` or `xs = sorted(xs)`.', 'Phương thức sửa list (`sort`, `append`, `reverse`, `extend`) cố ý trả về `None`. Sau dòng này `xs` là `None` và dòng kế tiếp hỏng. Hoặc `xs.sort()`, hoặc `xs = sorted(xs)`.'),
    js(['`xs.push(x)`', '`xs.append(x)`', ''], ['`xs.shift()`', '`xs.pop(0)`', ['Slow for long lists; for queues use `collections.deque`.', 'Chậm với list dài; làm hàng đợi thì dùng `collections.deque`.']], ['`xs.slice(1, 3)`', '`xs[1:3]`', ''], ['`xs.splice(1, 2)`', '`del xs[1:3]`', ''], ['`[...xs]`', '`xs[:]`, `xs.copy()`, `[*xs]`', ['Shallow, as in JS.', 'Chép nông, giống JS.']], ['`xs.sort((a, b) => a.m - b.m)`', '`xs.sort(key=lambda o: o["m"])`', ['A key instead of a comparison.', 'Đưa khoá thay vì hàm so sánh.']], ['`xs.at(-1)`', '`xs[-1]`', '']),
    h('2. Sorting by more than one thing', '2. Sắp theo nhiều thứ'),
    chay({ id: '3-1-sap', tep: { 'sort_orders.py': `
orders = [
    ("SM-3", "HN", 80),
    ("SM-1", "DN", 35),
    ("SM-2", "HN", 95),
    ("SM-4", "DN", 35),
]

by_city_then_late = sorted(orders, key=lambda o: (o[1], -o[2]))
for code, city, minutes in by_city_then_late:
    print(city, minutes, code)
` }, lenh: 'python3 sort_orders.py' }),
    p('The key is a tuple: first the city, then the minutes, with a minus for “largest first”. Equal keys keep their old order (`SM-1` before `SM-4`). This stability is guaranteed, so you may also sort twice: first by the less important thing.', 'Khoá là một tuple: thành phố trước, rồi tới số phút, thêm dấu trừ để “lớn đứng trước”. Khoá bằng nhau thì giữ nguyên thứ tự cũ (`SM-1` trước `SM-4`). Tính ổn định này được bảo đảm, nên cũng có thể sắp hai lần: sắp theo thứ kém quan trọng trước.'),
    h('3. Taking apart', '3. Tháo gói'),
    repl('3-1-thao', 'first, *rest = [7, 8, 9]', 'first, rest', 'a, b = 1, 2', 'a, b = b, a', 'a, b', '(code, city), km = ("SM-1", "HN"), 12', 'city, km', 'x, y = [1, 2, 3]'),
    p('On your computer the prompt shows a few more lines for an error, with the code and a row of `^^^^`. Here only the parts that matter are printed.', 'Trên máy bạn, dấu nhắc hiện lỗi dài hơn vài dòng, kèm mã và một hàng `^^^^`. Ở đây chỉ in phần cần xem.'),
    p('The wrong number of names is an error. That is a protection: a line with five columns instead of four does not slip through.', 'Số tên không khớp là lỗi. Đó là một lớp bảo vệ: dòng có năm cột thay vì bốn không lọt qua được.'),
    h('4. Copies that are not copies', '4. Bản chép mà không phải bản chép'),
    vet('3-1-chep', `
week = [["HN", 3], ["DN", 5]]
backup = week[:]
backup.append(["HP", 1])
backup[0][1] = 99
`),
    p('The new entry appears only in the copy. But the change to 99 is visible in both: `week[:]` copies the outer list only, the inner lists are shared. If you need independent data, put `import copy` at the top of the file and use `copy.deepcopy(week)`, or build new inner lists with a comprehension.', 'Phần tử thêm vào chỉ có ở bản chép. Nhưng việc sửa thành 99 thì thấy ở cả hai: `week[:]` chỉ chép list ngoài, các list bên trong vẫn dùng chung. Cần dữ liệu độc lập thì thêm `import copy` ở đầu tệp rồi dùng `copy.deepcopy(week)`, hoặc tạo list trong mới bằng comprehension.'),
    p('Here the inner lists are drawn as arrows, with `copy()` and `deepcopy()` side by side.', 'Ở đây các list bên trong được vẽ bằng mũi tên, `copy()` và `deepcopy()` đặt cạnh nhau.'),
    moPhong('pyref', 'copy', ['copy against deepcopy', 'copy và deepcopy']),
    chay({ id: '3-1-luoi', tep: { 'grid.py': `
bad = [[0] * 3] * 2
bad[0][0] = 1
print(bad)
good = [[0] * 3 for _ in range(2)]
good[0][0] = 1
print(good)
` }, lenh: 'python3 grid.py' }),
    p('`[[0] * 3] * 2` puts the same inner list there twice. With numbers this is harmless (`[0] * 3`), with lists it is a trap.', '`[[0] * 3] * 2` đặt cùng một list trong vào đó hai lần. Với số thì vô hại (`[0] * 3`), với list thì là bẫy.'),
    h('5. Tuples', '5. Tuple'),
    p('A tuple is a list that cannot change. Take a list for “many things of one kind” and a tuple for “one thing with a few fixed parts”: a coordinate, a pair of city and count, the return value of a function. Because it cannot change, a tuple can be a dict key and an entry of a set.', 'Tuple là list không sửa được. Dùng list cho “nhiều thứ cùng loại”, dùng tuple cho “một thứ có vài phần cố định”: toạ độ, cặp thành phố và số lượng, giá trị trả về của hàm. Vì không sửa được nên tuple làm được khoá của dict và phần tử của set.'),
    repl('3-1-tuple', 'point = (21.03, 105.85)', 'point[0] = 0', '(5), (5,)', '{("HN", "DN"): 760}[("HN", "DN")]', '(1, 2) < (1, 3), (2,) > (1, 99)'),
    p('The comma makes the tuple, not the parentheses: `(5)` is the number 5. Tuples compare part by part, which is why they are good sort keys.', 'Dấu phẩy tạo ra tuple chứ không phải dấu ngoặc: `(5)` là số 5. Tuple so sánh từng phần một, vì vậy chúng làm khoá sắp xếp rất tốt.'),
    kexau('A function that returns its internal list hands out the key to the room. `def admins(): return ADMINS` lets any caller write `admins().append("me")`, and from then on everybody checks against the changed list. In a plugin or a shared process this is a real way to gain rights.\nDefence: return a copy or a tuple, `return tuple(ADMINS)`, and keep constants as tuples from the beginning.', 'Hàm trả về chính list nội bộ là đưa luôn chìa khoá phòng. `def admins(): return ADMINS` cho phép nơi gọi viết `admins().append("me")`, và từ đó ai cũng kiểm quyền trên list đã bị sửa. Trong plugin hay tiến trình dùng chung, đây là cách chiếm quyền có thật.\nCách phòng: trả về bản chép hoặc tuple, `return tuple(ADMINS)`, và ngay từ đầu để hằng số ở dạng tuple.'),
  ],
  lab: { phut: 20, viec: [
    ['`orders` is a list of `(code, city, minutes)`. Write `worst(orders, n)`: the n slowest, slowest first, equal times by code.', '`orders` là list các `(code, city, minutes)`. Viết `worst(orders, n)`: n đơn chậm nhất, chậm nhất đứng đầu, thời gian bằng nhau thì xếp theo mã.'],
    ['Write `without(orders, code)`: a new list without this code; the old list stays as it is.', 'Viết `without(orders, code)`: list mới không có mã này; list cũ giữ nguyên.'],
    ['Write `chunks(xs, size)`: groups of `size`, the last one may be shorter. Hint: `range(0, len(xs), size)` gives the starting positions.', 'Viết `chunks(xs, size)`: chia thành nhóm `size` phần tử, nhóm cuối có thể ngắn hơn. Gợi ý: `range(0, len(xs), size)` cho các vị trí bắt đầu.'],
  ], dat: ['you get the output below, and `len(orders)` is still 4 at the end.', 'ra đúng kết quả bên dưới, và cuối cùng `len(orders)` vẫn là 4.'],
  giai: [chay({ id: '3-1-lab', tep: { 'orders.py': `
def worst(orders, n):
    return sorted(orders, key=lambda o: (-o[2], o[0]))[:n]


def without(orders, code):
    return [o for o in orders if o[0] != code]


def chunks(xs, size):
    return [xs[i : i + size] for i in range(0, len(xs), size)]


#---
orders = [
    ("SM-3", "HN", 80),
    ("SM-1", "DN", 95),
    ("SM-2", "HN", 95),
    ("SM-4", "DN", 10),
]
print(worst(orders, 3))
print(without(orders, "SM-1"))
print(chunks([1, 2, 3, 4, 5], 2), chunks([], 2), len(orders))
` }, lenh: 'python3 orders.py' })] },
  tu: [['mutable', 'Can be changed after creation: list, dict, set.', 'Sửa được sau khi tạo: list, dict, set.', 'sửa được'], ['shallow copy', 'Copies the outer container only.', 'Chỉ chép vật chứa ngoài cùng.', 'chép nông'], ['unpacking', 'Giving the parts of a sequence names of their own.', 'Đặt tên cho từng phần của một dãy.', 'tháo gói'], ['stable sort', 'Equal elements keep their order.', 'Phần tử bằng nhau giữ nguyên thứ tự.', 'sắp xếp ổn định'], ['tuple', 'A sequence that cannot be changed.', 'Dãy không sửa được.']],
  chot: [['`sort` changes and returns `None`; `sorted` returns a new list.', '`sort` sửa tại chỗ và trả `None`; `sorted` trả về list mới.'], ['A tuple as key sorts by several things.', 'Lấy tuple làm khoá thì sắp được theo nhiều thứ.'], ['`xs[:]` copies one level only.', '`xs[:]` chỉ chép một tầng.'], ['Fixed record: tuple. Growing collection: list.', 'Bản ghi cố định: tuple. Tập hợp lớn dần: list.']],
  nguon: [['Data Structures', ['Lists as stacks and queues, del, tuples.', 'List làm ngăn xếp và hàng đợi, del, tuple.'], 'https://docs.python.org/3/tutorial/datastructures.html'], ['copy', ['Shallow and deep copies.', 'Chép nông và chép sâu.'], 'https://docs.python.org/3/library/copy.html']],
});

const B2 = bai({
  so: '3.2', slug: 'py-3-2-dict-set', ten: ['Dicts and sets', 'Dict và set'],
  h2: ['Find anything in one step, count anything in one line', 'Tìm gì cũng một bước, đếm gì cũng một dòng'],
  moTa: 'Đọc dict bằng [] và get, thêm, xoá, lặp, thứ tự chèn, đếm và gom nhóm bằng Counter và defaultdict, hợp nhất dict, khoá phải băm được, set để khử trùng và so hai danh sách, đo tốc độ tìm trong list và trong set.',
  lead: ['If you learn only one data structure of Python really well, take the dict. JSON becomes dicts, a row of a table is a dict, and “group by” is a dict of lists. The set is its small brother and answers “who is new, who is missing?” in one line.', 'Nếu chỉ học thật kỹ một cấu trúc dữ liệu của Python, hãy chọn dict. JSON đọc vào thành dict, một dòng của bảng là một dict, còn “gom nhóm” là dict chứa các list. Set là em út của nó, trả lời “ai mới, ai thiếu?” trong một dòng.'],
  khoi: [
    h('1. Reading and writing', '1. Đọc và ghi'),
    chay({ id: '3-2-dict', tep: { 'order.py': `
order = {"code": "SM-1", "city": "HN"}
order["kg"] = 2.5                       # ⟦add or overwrite|||thêm hoặc ghi đè⟧
print(order["city"], order.get("phone"), order.get("phone", "none"))
print("kg" in order, len(order), list(order))
for key, value in order.items():
    print(f"  {key} = {value}")
removed = order.pop("kg")
print(removed, order | {"city": "DN", "late": True})
print(order)
order["phone"]
` }, lenh: 'python3 order.py' }),
    bang([['Write', 'Viết'], ['When the key is missing', 'Khi thiếu khoá'], ['Use it when', 'Dùng khi']], ['`d["a"]`', '`KeyError`', ['it must be there; then the error helps', 'nó bắt buộc phải có; khi đó lỗi lại có ích']], ['`d.get("a")`', '`None`', ['it may be missing', 'thiếu cũng được']], ['`d.get("a", 0)`', '`0`', ['there is a sensible default', 'có mặc định hợp lý']], ['`d.setdefault("a", [])`', ['stores the default and returns it', 'lưu mặc định rồi trả về'], ['you want to add to it', 'cần thêm tiếp vào đó']]),
    p('Dicts keep the order in which keys were added. `a | b` merges into a new dict, and `b` wins; it is the counterpart of `{ ...a, ...b }`.', 'Dict giữ thứ tự thêm khoá. `a | b` hợp nhất thành dict mới, và `b` thắng; nó tương ứng với `{ ...a, ...b }`.'),
    js(['`obj.city`', '`d["city"]`', ['A dict has no properties.', 'Dict không có thuộc tính.']], ['`obj.x ?? "none"`', '`d.get("x", "none")`', ['Not the same if the value is None: get returns None.', 'Không hẳn giống nếu giá trị là None: get trả về None.']], ['`Object.entries(obj)`', '`d.items()`', ''], ['`delete obj.x`', '`del d["x"]`, `d.pop("x", None)`', ''], ['`"x" in obj`', '`"x" in d`', ''], ['`new Map()`', '`{}`', ['Keys keep their type: 1 and "1" are different.', 'Khoá giữ nguyên kiểu: 1 và "1" khác nhau.']]),
    h('2. Counting and grouping', '2. Đếm và gom nhóm'),
    chay({ id: '3-2-dem', tep: { 'group.py': `
from collections import Counter, defaultdict

orders = [("HN", 35), ("DN", 80), ("HN", 95), ("HCM", 40), ("HN", 20)]

by_hand = {}
for city, minutes in orders:
    by_hand[city] = by_hand.get(city, 0) + 1
print(by_hand)

counts = Counter(city for city, _ in orders)
print(counts.most_common(1), counts["HP"])

groups = defaultdict(list)              # ⟦a missing key starts as an empty list|||thiếu khoá thì bắt đầu bằng list rỗng⟧
for city, minutes in orders:
    groups[city].append(minutes)
print(dict(groups))
for city, ms in groups.items():
    print(city, "average", round(sum(ms) / len(ms)))
` }, lenh: 'python3 group.py' }),
    p('These four lines replace a large part of the “small analyses” that people do in Excel. `Counter` returns 0 for unknown keys without storing them; `defaultdict` **stores** a key as soon as you read it, so turn it into a normal dict before you hand it on.', 'Mấy dòng này thay được phần lớn những “phân tích nhỏ” người ta hay làm bằng Excel. `Counter` trả 0 cho khoá lạ mà không lưu; còn `defaultdict` thì **lưu** luôn khoá ngay khi bạn đọc nó, nên hãy đổi thành dict thường trước khi đưa đi nơi khác.'),
    h('3. What may be a key', '3. Cái gì làm khoá được'),
    p('A dict finds a key by its *hash*, a number calculated from the value, so the key must never change. Texts, numbers, `None`, tuples of these are allowed; lists and dicts are not.'.replaceAll('*', ''), 'Dict tìm khoá nhờ mã băm (hash), một con số tính từ giá trị, nên khoá không bao giờ được thay đổi. Chuỗi, số, `None`, tuple gồm những thứ đó thì được; list và dict thì không.'),
    repl('3-2-khoa', 'km = {("HN", "HP"): 120}', 'km["HN", "HP"]', '{["HN", "HP"]: 120}', '{1: "a", 1.0: "b", True: "c"}'),
    p('The last line looks like a riddle: 1, 1.0 and True are equal in Python, so they are the same key. In data from outside, customer number `"7"` and `7` on the other hand are two keys. Decide for one type at the entrance. (From 3.15 on there is also `frozendict`, a dict that cannot change and therefore may be a key.)', 'Dòng cuối trông như câu đố: với Python thì 1, 1.0 và True bằng nhau, nên là cùng một khoá. Ngược lại, trong dữ liệu bên ngoài, mã khách `"7"` và `7` là hai khoá khác nhau. Hãy thống nhất một kiểu ngay ở cửa vào. (Từ 3.15 còn có `frozendict`, một dict không sửa được nên làm khoá được.)'),
    h('4. Sets: compare two lists', '4. Set: so hai danh sách'),
    chay({ id: '3-2-set', tep: { 'compare.py': `
system = {"SM-1", "SM-2", "SM-3"}
excel = {"SM-2", "SM-3", "SM-4"}
print("missing in Excel:", system - excel)
print("only in Excel   :", excel - system)
print("in both         :", sorted(system & excel))
print("either or       :", sorted(system | excel), sorted(system ^ excel))

names = ["Lan", "An", "Lan", "Binh", "An"]
print(len(set(names)), list(dict.fromkeys(names)))   # ⟦no duplicates, order kept|||khử trùng mà giữ thứ tự⟧
print(type({}), type(set()))
` }, lenh: 'python3 compare.py' }),
    hinh(`
      system                excel
   +-----------+         +-----------+
   |  SM-1     |  SM-2   |     SM-4  |
   |           |  SM-3   |           |
   +-----------+         +-----------+
   system - excel   &    excel - system
`),
    p('“Compare the export with our system” is one of the most frequent tasks in an office, and this is the complete solution. Attention: `{}` is an empty **dict**; an empty set is `set()`. A set has no order, so sort before you print.', '“Đối chiếu tệp xuất với hệ thống của mình” là một trong những việc gặp nhiều nhất ở văn phòng, và trên đây là trọn lời giải. Lưu ý: `{}` là **dict** rỗng; set rỗng là `set()`. Set không có thứ tự, nên hãy sắp trước khi in.'),
    h('5. Why it is fast', '5. Vì sao nó nhanh'),
    chay({ id: '3-2-toc-do', tep: { 'speed.py': `
from timeit import timeit

codes = [f"SM-{n}" for n in range(20_000)]
as_set = set(codes)
wanted = "SM-19999"
slow = timeit(lambda: wanted in codes, number=200)
fast = timeit(lambda: wanted in as_set, number=200)
print("the set is more than 100 times faster:", slow / fast > 100)
` }, lenh: 'python3 speed.py' }),
    p('A list is searched from the first element to the last. A set or dict calculates where the key must lie and looks there. Two lists of 20,000 entries compared with `in` on a list mean up to 400 million steps; with a set 20,000.', 'List bị dò từ phần tử đầu tới cuối. Set hay dict thì tính ra chỗ khoá phải nằm rồi nhìn đúng chỗ đó. So hai list 20.000 phần tử bằng `in` trên list là tới 400 triệu bước; dùng set thì 20.000.'),
    kexau('Reading a value with `d["x"]` stops loudly, `d.get("x")` goes on quietly. In checks of rights this decides everything: `if not user.get("blocked"):` lets in everybody whose record lacks the field. A partner sends `"Blocked"` with a capital letter, and the door stands open.\nDefence: for security fields use `d["x"]`, so that a missing one is an error, or validate the whole record at the entrance (Lesson 4.5).', 'Đọc bằng `d["x"]` thì dừng ầm ĩ, `d.get("x")` thì lặng lẽ chạy tiếp. Ở chỗ kiểm quyền, khác biệt này quyết định tất cả: `if not user.get("blocked"):` cho vào mọi người có hồ sơ thiếu trường đó. Đối tác gửi `"Blocked"` viết hoa chữ đầu, thế là cửa mở toang.\nCách phòng: với trường liên quan tới an toàn thì dùng `d["x"]` để thiếu là lỗi, hoặc kiểm cả bản ghi ngay ở cửa vào (Bài 4.5).'),
  ],
  lab: { phut: 25, viec: [
    ['Two exports: `ours = {"SM-1": 135000, "SM-2": 45000, "SM-3": 90000}` and `theirs = {"SM-2": 45000, "SM-3": 95000, "SM-4": 10000}`. Print the codes that are missing on each side, and the codes with different amounts.', 'Hai bản xuất: `ours = {"SM-1": 135000, "SM-2": 45000, "SM-3": 90000}` và `theirs = {"SM-2": 45000, "SM-3": 95000, "SM-4": 10000}`. In các mã thiếu ở mỗi bên, và các mã có số tiền khác nhau.'],
    ['Group the words of `"Tea and toast at ten Again"` by their first letter, without regard to upper and lower case. Hint: `sentence.split()` gives the words.', 'Gom các từ của `"Tea and toast at ten Again"` theo chữ cái đầu, không phân biệt hoa thường. Gợi ý: `câu.split()` cho các từ.'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '3-2-lab', tep: { 'reconcile.py': `
from collections import defaultdict

ours = {"SM-1": 135000, "SM-2": 45000, "SM-3": 90000}
theirs = {"SM-2": 45000, "SM-3": 95000, "SM-4": 10000}
print("only ours  :", sorted(ours.keys() - theirs.keys()))
print("only theirs:", sorted(theirs.keys() - ours.keys()))
for code in sorted(ours.keys() & theirs.keys()):
    if ours[code] != theirs[code]:
        a, b = ours[code], theirs[code]
        print(f"{code}: {a:,} / {b:,} (difference {b - a:+,})")

groups = defaultdict(list)
for word in "Tea and toast at ten Again".split():
    groups[word[0].lower()].append(word)
print(dict(groups))
` }, lenh: 'python3 reconcile.py' }), p('`d.keys()` already behaves like a set, so no conversion is needed.', '`d.keys()` vốn đã cư xử như một set nên không cần đổi.')] },
  tu: [['key / value', 'What you search by / what is stored there.', 'Thứ dùng để tìm / thứ được lưu ở đó.', 'khoá / giá trị'], ['hashable', 'Has a fixed hash number; may be a key.', 'Có mã băm cố định; làm khoá được.', 'băm được'], ['Counter', 'A dict that counts.', 'Một dict biết đếm.'], ['defaultdict', 'A dict that creates missing values itself.', 'Dict tự tạo giá trị khi thiếu khoá.'], ['set difference', 'a - b: in a, but not in b.', 'a - b: có trong a mà không có trong b.', 'hiệu của hai tập']],
  chot: [['`d["a"]` when it must exist, `get` when it may be missing.', '`d["a"]` khi bắt buộc có, `get` khi có thể thiếu.'], ['Counter counts, defaultdict(list) groups.', 'Counter để đếm, defaultdict(list) để gom nhóm.'], ['Two exports are compared with set operations.', 'Đối chiếu hai bản xuất bằng phép toán tập hợp.'], ['Search in a set or dict, never in a long list.', 'Tìm trong set hoặc dict, đừng tìm trong list dài.']],
  lien: [[['Big-O that you can reason with', 'Big-O dùng được để suy luận'], ['Why a search in a set does not get slower, in Coding Interview Prep.', 'Vì sao tìm trong set không chậm dần, ở khoá Coding Interview Prep.'], '/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o']],
  nguon: [['Mapping Types: dict', ['All operations.', 'Mọi phép toán.'], 'https://docs.python.org/3/library/stdtypes.html#typesmapping'], ['collections', ['Counter, defaultdict, deque.', 'Counter, defaultdict, deque.'], 'https://docs.python.org/3/library/collections.html']],
});

const B3 = bai({
  so: '3.3', slug: 'py-3-3-comprehension', ten: ['Comprehensions for list, dict and set', 'Comprehension cho list, dict và set'],
  h2: ['One line that says what you want, not how to loop', 'Một dòng nói thứ bạn muốn, không nói cách lặp'],
  moTa: 'Cú pháp comprehension đọc từ giữa ra, if để lọc và if else để đổi giá trị, dict và set comprehension, hai vòng for, đảo khoá và giá trị, khi nào nên viết vòng lặp thường, và biểu thức sinh trong sum, any, all.',
  lead: ['You have met `[x for x in xs if …]` already. Here you learn to read and write all its forms, and just as important: when a normal loop is the better text.', 'Bạn đã gặp `[x for x in xs if …]` rồi. Ở đây bạn học đọc và viết mọi dạng của nó, và quan trọng không kém: khi nào vòng lặp thường mới dễ đọc hơn.'],
  khoi: [
    h('1. The pattern', '1. Khuôn chung'),
    hinh(`
[ o["code"]      for o in orders      if o["minutes"] > 60 ]
  ---------      ---------------      --------------------
  3. take this   1. for each one      2. if this is true
`, `
[ o["code"]      for o in orders      if o["minutes"] > 60 ]
  ---------      ---------------      --------------------
  3. lấy cái này 1. với từng cái      2. nếu điều này đúng
`),
    chay({ id: '3-3-khuon', tep: { 'forms.py': `
orders = [
    {"code": "SM-1", "city": "HN", "minutes": 35},
    {"code": "SM-2", "city": "DN", "minutes": 80},
    {"code": "SM-3", "city": "HN", "minutes": 95},
]

print([o["code"] for o in orders if o["minutes"] > 60])  # list
print({o["code"]: o["minutes"] for o in orders})  # dict
print(sorted({o["city"] for o in orders}))  # set
print(["late" if o["minutes"] > 60 else "ok" for o in orders])
print(
    sum(o["minutes"] for o in orders),
    any(o["minutes"] > 90 for o in orders),
    all(o["city"] for o in orders),
)
` }, lenh: 'python3 forms.py' }),
    ul(['`if` **behind** the `for` filters: fewer elements come out.', '`if` đứng **sau** `for` là để lọc: ra ít phần tử hơn.'], ['`a if test else b` **before** the `for` chooses a value: the number stays the same, and `else` is compulsory.', '`a if điều_kiện else b` đứng **trước** `for` là để chọn giá trị: số lượng giữ nguyên, và bắt buộc có `else`.'], ['Braces with a colon make a dict, without a colon a set.', 'Ngoặc nhọn có dấu hai chấm tạo dict, không có thì tạo set.'], ['Inside `sum`, `any`, `all`, `max`, `join` no brackets are needed. That is a generator (next lesson).', 'Bên trong `sum`, `any`, `all`, `max`, `join` không cần ngoặc vuông. Đó là generator (bài sau).']),
    js(['`xs.map(f)`', '`[f(x) for x in xs]`', ''], ['`xs.filter(p).map(f)`', '`[f(x) for x in xs if p(x)]`', ['One pass instead of two.', 'Đi một lượt thay vì hai.']], ['`xs.reduce((s, x) => s + x.a, 0)`', '`sum(x["a"] for x in xs)`', ''], ['`Object.fromEntries(xs.map(…))`', '`{k: v for … in xs}`', ''], ['`xs.flat()`', '`[x for row in rows for x in row]`', ['The outer loop comes first.', 'Vòng ngoài viết trước.']], ['`xs.find(p)`', '`next((x for x in xs if p(x)), None)`', ['`next` takes the first one that comes (more in 3.4); the None is the answer for “nothing found”.', '`next` lấy cái đầu tiên tới (nói thêm ở 3.4); None là câu trả lời khi không tìm thấy.']]),
    h('2. Useful small programs', '2. Những mẩu nhỏ hay dùng'),
    chay({ id: '3-3-mau', tep: { 'snippets.py': `
prices = {"tea": 15000, "cake": 30000, "coffee": 25000}
# ⟦swap; two equal prices would lose one|||đảo; hai giá bằng nhau sẽ mất một⟧
print({v: k for k, v in prices.items()})
print({k: v for k, v in prices.items() if v < 30000})
print({k: round(v * 1.08) for k, v in prices.items()})

rows = [[1, 2], [3], []]
print([x for row in rows for x in row])
print([(a, b) for a in "AB" for b in (1, 2)])
table = [["code", "city"], ["SM-1", "HN"], ["SM-2", "DN"]]
header, *body = table
print([dict(zip(header, line, strict=True)) for line in body])
print(next((r for r in body if r[1] == "HP"), None))
` }, lenh: 'python3 snippets.py' }),
    p('The second to last line turns a table with a header into a list of dicts. That is what `csv.DictReader` does in Chapter 5.', 'Dòng gần cuối biến một bảng có dòng tiêu đề thành list các dict. Đó chính là việc `csv.DictReader` làm ở Chương 5.'),
    h('3. When a loop is better', '3. Khi vòng lặp thường tốt hơn'),
    ma('python', `
# ⟦hard to read: filter, change, error case and nested loop in one expression|||khó đọc: lọc, đổi, ca lỗi và vòng lồng trong một biểu thức⟧
result = [
    clean(c) if c else "?"
    for line in text.splitlines()
    if line.strip() and not line.startswith("#")
    for c in line.split(";")
]

# ⟦easier: every step has a name|||dễ hơn: bước nào cũng có tên⟧
lines = [
    line
    for line in text.splitlines()
    if line.strip() and not line.startswith("#")
]
cells = [cell for line in lines for cell in line.split(";")]
result = [clean(c) if c else "?" for c in cells]
`),
    ul(['One line, one idea. If you need a comment to explain the line, write a loop or name the steps.', 'Một dòng, một ý. Phải viết chú thích mới hiểu nổi thì hãy dùng vòng lặp hoặc đặt tên cho từng bước.'], ['Use it to **build** something. For an effect, such as printing or saving, use a normal `for`: `[print(x) for x in xs]` builds a useless list of `None`.', 'Dùng nó để **tạo ra** thứ gì đó. Nếu chỉ cần tác động như in hay lưu thì dùng `for` thường: `[print(x) for x in xs]` tạo ra một list `None` vô dụng.'], ['There is no `try` inside. As soon as a row can fail, take a function or a loop.', 'Bên trong không viết được `try`. Hễ một dòng có thể lỗi thì dùng hàm hoặc vòng lặp.']),
    bay(['a dict comprehension overwrites silently', 'dict comprehension ghi đè trong im lặng'], '`{o["city"]: o["code"] for o in orders}` keeps only the **last** order of each city, and nobody tells you. If a key can occur twice, you want groups: `defaultdict(list)`.', '`{o["city"]: o["code"] for o in orders}` chỉ giữ đơn **cuối cùng** của mỗi thành phố mà không ai báo. Khoá có thể lặp lại thì thứ bạn cần là gom nhóm: `defaultdict(list)`.'),
    chay({ id: '3-3-de', tep: { 'lost.py': `
orders = [("HN", "SM-1"), ("DN", "SM-2"), ("HN", "SM-3")]
by_city = {city: code for city, code in orders}
print(by_city, "lost:", len(orders) - len(by_city))
` }, lenh: 'python3 lost.py' }),
  ],
  lab: { phut: 20, viec: [
    ['From `staff = [("Lan", "HN", 12), ("Minh", "DN", 7), ("Hoa", "HN", 0)]` (name, city, deliveries) build with one comprehension each: the names in capital letters; a dict name → deliveries without the zeros; the set of cities; a list of `"Lan: 12"`; the name of the first person in DN or `None`.', 'Từ `staff = [("Lan", "HN", 12), ("Minh", "DN", 7), ("Hoa", "HN", 0)]` (tên, thành phố, số đơn), mỗi thứ dùng một comprehension: tên viết hoa; dict tên → số đơn, bỏ số 0; tập các thành phố; list kiểu `"Lan: 12"`; tên người đầu tiên ở DN hoặc `None`.'],
    ['Write the first one again as a loop, `names`, and compare which one you would rather find in a colleague’s code.', 'Viết lại cái đầu tiên bằng vòng lặp, đặt tên `names`, rồi so xem bạn thích gặp cách nào trong code của đồng nghiệp hơn.'],
  ], dat: ['you get the six lines below.', 'ra đúng sáu dòng bên dưới.'],
  giai: [chay({ id: '3-3-lab', tep: { 'staff.py': `
staff = [("Lan", "HN", 12), ("Minh", "DN", 7), ("Hoa", "HN", 0)]
print([name.upper() for name, _, _ in staff])
print({name: n for name, _, n in staff if n})
print(sorted({city for _, city, _ in staff}))
print([f"{name}: {n}" for name, _, n in staff])
print(next((name for name, city, _ in staff if city == "DN"), None))

names = []
for name, _, _ in staff:
    names.append(name.upper())
print(names)
` }, lenh: 'python3 staff.py' })] },
  tu: [['comprehension', 'An expression that builds a list, dict or set from a loop.', 'Biểu thức tạo list, dict hay set từ một vòng lặp.'], ['filter', 'Keep only elements that satisfy a condition.', 'Chỉ giữ phần tử thoả điều kiện.', 'lọc'], ['flatten', 'Turn nested lists into one.', 'Biến list lồng nhau thành một list phẳng.', 'làm phẳng'], ['side effect', 'An action besides the result, such as printing.', 'Tác động ngoài kết quả, ví dụ in ra.', 'tác dụng phụ']],
  chot: [['Read: for each, if, take.', 'Đọc là: với từng cái, nếu, lấy.'], ['`if` behind filters, `if … else` in front chooses.', '`if` đứng sau để lọc, `if … else` đứng trước để chọn.'], ['Repeated keys overwrite each other: group instead.', 'Khoá lặp lại sẽ đè nhau: hãy gom nhóm.'], ['As soon as it needs a comment, write a loop.', 'Hễ phải chú thích mới hiểu thì viết vòng lặp.']],
  nguon: [['List Comprehensions', ['Including nested ones.', 'Kể cả comprehension lồng nhau.'], 'https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions'], ['PEP 274', ['Dict comprehensions.', 'Dict comprehension.'], 'https://peps.python.org/pep-0274/']],
});

const B4 = bai({
  so: '3.4', slug: 'py-3-4-iterator-generator', ten: ['Iterators and generators', 'Iterator và generator'],
  h2: ['Work with a million rows as if there were only one', 'Xử lý một triệu dòng như thể chỉ có một dòng'],
  moTa: 'Vòng for hỏi next ra sao, iterator chỉ đi được một lượt, hàm có yield dừng và chạy tiếp, đo bộ nhớ list so với generator, dây chuyền đọc tệp lớn từng dòng, itertools, và bẫy generator đã cạn.',
  lead: ['A log file of 4 GB does not fit into the memory of a small server, but every single line does. Generators are functions that deliver one value at a time and wait. The streaming answers of AI services, which you read word by word, use the same mechanism.', 'Tệp log 4 GB không nhét vừa bộ nhớ của một máy chủ nhỏ, nhưng từng dòng của nó thì vừa. Generator là hàm giao từng giá trị một rồi đứng chờ. Câu trả lời của các dịch vụ AI hiện ra từng chữ cũng dùng đúng cơ chế này.'],
  khoi: [
    h('1. What a for loop does behind the scenes', '1. Vòng for làm gì sau cánh gà'),
    repl('3-4-next', 'it = iter(["HN", "DN"])', 'next(it)', 'next(it)', 'next(it, "nothing left")', 'next(it)'),
    p('`iter()` asks a container for an **iterator**, a bookmark that knows only “next”. A `for` loop calls `next()` until `StopIteration` comes. The bookmark cannot go back.', '`iter()` xin vật chứa một **iterator**, tức một chiếc thẻ đánh dấu trang chỉ biết “tiếp theo”. Vòng `for` gọi `next()` tới khi gặp `StopIteration`. Thẻ này không đi lùi được.'),
    h('2. yield: a function that pauses', '2. yield: hàm biết tạm dừng'),
    chay({ id: '3-4-yield', tep: { 'codes.py': `
def codes(start):
    print("  [started]")
    n = start
    while True:
        yield f"SM-{n}"
        print("  [continued]")
        n += 1


gen = codes(7)
print("nothing has run yet")
print(next(gen))
print(next(gen))
` }, lenh: 'python3 codes.py' }),
    p('Calling the function only creates the generator. Each `next()` runs it as far as the next `yield`, hands out the value, and freezes everything: the position and all variables. Therefore `while True` is harmless here; somebody has to ask for each number.', 'Gọi hàm chỉ tạo ra generator. Mỗi lần `next()` là chạy tới `yield` kế tiếp, đưa giá trị ra, rồi đóng băng mọi thứ: vị trí và mọi biến. Vì vậy `while True` ở đây vô hại; phải có người hỏi thì mới có từng số.'),
    h('3. The difference in memory', '3. Khác nhau về bộ nhớ'),
    chay({ id: '3-4-bo-nho', tep: { 'memory.py': `
import tracemalloc


def peak(make_total):
    tracemalloc.start()
    total = make_total()
    size = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return total, size


a, big = peak(lambda: sum([n * n for n in range(500_000)]))
b, small = peak(lambda: sum(n * n for n in range(500_000)))
print("same result:", a == b)
print(f"list: {big / 1_000_000:.0f} MB")
print(f"generator: less than {small // 1000 + 1} KB")
` }, lenh: 'python3 memory.py' }),
    p('Square brackets build all half a million numbers first. Without them `sum` asks for one at a time and forgets it.', 'Có ngoặc vuông thì cả nửa triệu số được tạo ra trước. Không có ngoặc thì `sum` hỏi từng số một rồi quên luôn.'),
    h('4. A pipeline for a large file', '4. Dây chuyền cho tệp lớn'),
    chay({ id: '3-4-day', tep: { 'pipeline.py': `
from itertools import islice

with open("big.log", "w", encoding="utf-8") as f:  # ⟦make a test file|||tạo tệp thử⟧
    for n in range(100_000):
        f.write(f"SM-{n};{'late' if n % 1000 == 7 else 'ok'}\\n")


def lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:  # ⟦a file delivers its lines one by one|||tệp giao từng dòng một⟧
            yield line.rstrip("\\n")


def parsed(rows):
    for row in rows:
        code, state = row.split(";")
        yield {"code": code, "state": state}


def late(orders):
    return (o["code"] for o in orders if o["state"] == "late")


print(list(islice(late(parsed(lines("big.log"))), 3)))
print(sum(1 for _ in late(parsed(lines("big.log")))))
` }, lenh: 'python3 pipeline.py' }),
    dong(['`lines`', ['one line', 'một dòng'], ['from the file', 'từ tệp']], ['`parsed`', ['one dict', 'một dict'], ['made from this line', 'tạo từ dòng đó']], ['`late`', ['through or not', 'cho qua hay không'], ['the filter', 'bộ lọc']], ['`islice(…, 3)`', ['stop after three', 'đủ ba thì dừng'], ['the rest of the file is never read', 'phần còn lại của tệp không bao giờ được đọc']]),
    p('`with open(...) as f:` opens the file and closes it by itself at the end of the block; Chapter 5 explains it. The first block only makes a test file: `"w"` means write.', '`with open(...) as f:` mở tệp rồi tự đóng khi hết khối; Chương 5 giải thích kỹ. Khối đầu tiên chỉ để tạo tệp thử: `"w"` là ghi.'),
    p('The request comes from the end: `islice` wants one code, `late` asks `parsed`, `parsed` asks `lines`, and one line is read. After the third hit everything stops; the first command read about 2,000 of 100,000 lines.', 'Yêu cầu đi từ cuối lên: `islice` muốn một mã, `late` hỏi `parsed`, `parsed` hỏi `lines`, và một dòng được đọc. Trúng lần thứ ba thì mọi thứ dừng; lệnh đầu chỉ đọc khoảng 2.000 trên 100.000 dòng.'),
    h('5. The bookmark is used up', '5. Thẻ đánh dấu đã dùng hết'),
    chay({ id: '3-4-can', tep: { 'twice.py': `
orders = (n for n in (35, 80, 95))
print(max(orders), len(list(orders)))

names, codes = ["An", "Binh"], ["SM-1", "SM-2"]
pairs = zip(names, codes)
print(dict(pairs), dict(pairs))
` }, lenh: 'python3 twice.py' }),
    bay(['the second pass is empty', 'lượt thứ hai rỗng'], 'Generators, `zip`, `map`, `filter`, open files and `csv.reader` can be walked through once. The second pass finds nothing and raises no error, so the report simply shows 0. If you need the data twice, make a list; if they are too large, call the generator function again.', 'Generator, `zip`, `map`, `filter`, tệp đang mở và `csv.reader` chỉ đi được một lượt. Lượt hai không thấy gì mà cũng không báo lỗi, nên báo cáo cứ thế hiện số 0. Cần dùng dữ liệu hai lần thì tạo list; quá lớn thì gọi lại hàm generator.'),
    h('6. Three tools from itertools', '6. Ba công cụ trong itertools'),
    chay({ id: '3-4-itertools', tep: { 'tools.py': `
from itertools import batched, chain, groupby

codes = ["SM-1", "SM-2", "SM-3", "SM-4", "SM-5"]
print(list(batched(codes, 2)))  # ⟦packages of two, e.g. for an API|||từng gói hai cái, ví dụ để gọi API⟧
print(list(chain(["a"], ["b", "c"])))
rows = sorted([("HN", 1), ("DN", 2), ("HN", 3)])  # ⟦groupby needs sorted data|||groupby cần dữ liệu đã sắp⟧
print({city: [n for _, n in g] for city, g in groupby(rows, key=lambda r: r[0])})
` }, lenh: 'python3 tools.py' }),
    js(['`function* f() { yield 1 }`', '`def f(): yield 1`', ['No star; the `yield` makes it a generator.', 'Không có dấu sao; chính `yield` biến nó thành generator.']], ['`it.next().value`', '`next(it)`', ['The end is an exception, not `done: true`.', 'Hết thì là ngoại lệ, không phải `done: true`.']], ['`for (const x of gen)`', '`for x in gen:`', ''], ['`yield* other()`', '`yield from other()`', '']),
    kexau('An attacker likes programs that read everything first. A compressed file of 42 KB can unpack to 5.5 GB (a [“zip bomb”](https://www.bamsoftware.com/hacks/zipbomb/)), an upload without end fills the memory, and the server is down without a single hole being used.\nDefence: read in pieces, `f.read(65536)` gives the next 64 KB, add up their lengths, and stop as soon as the total exceeds, say, 20 MB. The generator style gives you this limit nearly for free.', 'Kẻ tấn công rất thích chương trình đọc hết mọi thứ rồi mới làm. Một tệp nén 42 KB bung ra được 5,5 GB ([“bom zip”](https://www.bamsoftware.com/hacks/zipbomb/)), một lượt tải lên không có hồi kết làm đầy bộ nhớ, và máy chủ sập mà chẳng cần khai thác lỗ hổng nào.\nCách phòng: đọc từng khúc, `f.read(65536)` cho 64 KB kế tiếp, cộng dồn độ dài, và dừng ngay khi tổng quá, chẳng hạn, 20 MB. Viết theo kiểu generator thì có giới hạn này gần như miễn phí.'),
  ],
  lab: { phut: 25, viec: [
    ['Write the generator `running_total(amounts)`: for 10, 20, 5 it delivers 10, 30, 35.', 'Viết generator `running_total(amounts)`: với 10, 20, 5 nó giao ra 10, 30, 35.'],
    ['Write `until_budget(amounts, budget)`: it delivers amounts as long as their sum stays within the budget, and then stops reading.', 'Viết `until_budget(amounts, budget)`: giao ra các số tiền chừng nào tổng còn nằm trong ngân sách, rồi ngừng đọc.'],
    ['Prove that the second one does not read further: give it a generator that prints each value.', 'Chứng minh cái thứ hai không đọc thêm: đưa cho nó một generator in ra từng giá trị.'],
  ], dat: ['you get the lines below; the last one shows that 40 was looked at and 50 was not.', 'ra đúng các dòng bên dưới; dòng cuối cho thấy 40 đã được xem tới, còn 50 thì không.'],
  giai: [chay({ id: '3-4-lab', tep: { 'budget.py': `
def running_total(amounts):
    total = 0
    for a in amounts:
        total += a
        yield total


def until_budget(amounts, budget):
    for a in amounts:
        if a > budget:
            return                     # ⟦ends the generator|||kết thúc generator⟧
        budget -= a
        yield a


#---
def noisy(values):
    for v in values:
        print("read", v, end="; ")
        yield v


print(list(running_total([10, 20, 5])))
print(list(until_budget(noisy([10, 20, 40, 50]), 35)))
` }, lenh: 'python3 budget.py' })] },
  tu: [['iterator', 'An object that delivers the next element until none is left.', 'Đối tượng giao phần tử kế tiếp cho tới khi hết.'], ['generator', 'An iterator made by a function with yield.', 'Iterator tạo bởi hàm có yield.'], ['lazy', 'Calculated only when somebody asks.', 'Chỉ tính khi có người hỏi.', 'lười'], ['StopIteration', 'The signal “nothing left”.', 'Tín hiệu “hết rồi”.'], ['pipeline', 'Steps that pass single elements on to each other.', 'Các bước chuyền nhau từng phần tử.', 'dây chuyền']],
  chot: [['Calling a generator function runs nothing; `next` does.', 'Gọi hàm generator thì chưa chạy gì; `next` mới chạy.'], ['One pass only: the second one is empty without an error.', 'Chỉ đi được một lượt: lượt hai rỗng mà không báo lỗi.'], ['Large files: line by line, step by step.', 'Tệp lớn: từng dòng một, từng bước một.'], ['`batched` makes packages for APIs with limits.', '`batched` chia gói cho API có giới hạn.']],
  lien: [[['Iterables and generators in JavaScript', 'Iterable và generator trong JavaScript'], ['The same idea in the language you know, in Web Foundations.', 'Cùng ý tưởng đó trong ngôn ngữ bạn đã biết, ở khoá Web Foundations.'], '/courses/web-foundations/learn?lessonSlug=wf-15-3-iterables-generators']],
  nguon: [['Functional Programming HOWTO', ['Iterators, generators, itertools.', 'Iterator, generator, itertools.'], 'https://docs.python.org/3/howto/functional.html'], ['itertools', ['With recipes.', 'Kèm nhiều công thức mẫu.'], 'https://docs.python.org/3/library/itertools.html']],
});

const DOI = chay({ id: '3-5-lab', tep: { 'reconcile.py': `
from collections import Counter, defaultdict

ACCOUNTING = [
    ("SM-101", "Lan", 135_000),
    ("SM-102", "Minh", 45_000),
    ("SM-103", "Lan", 90_000),
    ("SM-104", "Hoa", 1_250_000),
    ("SM-105", "Minh", 60_000),
    ("SM-105", "Minh", 60_000),
    ("SM-106", "Hoa", 75_000),
    ("SM-108", "An", 20_000),
    ("SM-109", "An", 310_000),
]
WAREHOUSE = [
    ("sm-101", 135_000),
    ("SM-102 ", 45_000),
    ("SM103", 95_000),
    ("SM-104", 125_000),
    ("SM-105", 60_000),
    ("SM-106", 75_000),
    ("SM-107", 40_000),
    ("sm-109", 310_000),
    ("SM-110", 15_000),
]


def code_of(raw):
    return "SM-" + raw.strip().upper().removeprefix("SM").removeprefix("-")


def duplicates(codes):
    return sorted(code for code, n in Counter(codes).items() if n > 1)


print("twice in accounting:", duplicates(code_of(c) for c, _, _ in ACCOUNTING))
print("twice in warehouse :", duplicates(code_of(c) for c, _ in WAREHOUSE))

books = {code_of(code): amount for code, _, amount in ACCOUNTING}
customer = {code_of(code): name for code, name, _ in ACCOUNTING}
store = {code_of(code): amount for code, amount in WAREHOUSE}

problems = defaultdict(list)
for code in sorted(books.keys() - store.keys()):
    problems[customer[code]].append(f"{code} not in the warehouse")
for code in sorted(store.keys() - books.keys()):
    problems["unknown customer"].append(
        f"{code} not in accounting ({store[code]:,})"
    )
for code in sorted(books.keys() & store.keys()):
    a, b = books[code], store[code]
    if a != b:
        hint = "  x10?" if a == 10 * b or b == 10 * a else ""
        problems[customer[code]].append(
            f"{code} accounting {a:,} / warehouse {b:,}{hint}"
        )

for name, notes in sorted(problems.items()):
    print(f"\\n{name}")
    for note in notes:
        print("  -", note)
agree = [c for c in books.keys() & store.keys() if books[c] == store[c]]
print(f"\\n{len(agree)} orders agree")
` }, lenh: 'python3 reconcile.py' });
const B5 = bai({
  so: '3.5', slug: 'py-3-5-lab', ten: ['Lab: reconcile two exports that disagree', 'Lab: đối chiếu hai bản xuất không khớp nhau'],
  h2: ['Accounting has 9 orders, the warehouse 9 others; who is right?', 'Kế toán có 9 đơn, kho có 9 đơn khác; ai đúng?'],
  moTa: 'Lab chương 3: đối chiếu hai bản xuất đơn hàng, chuẩn hoá mã, tìm trùng, thiếu và lệch tiền, gom theo khách, in báo cáo mà người không biết lập trình đọc được.',
  lead: ['Reconciliation is bread and butter work in every company, and most of it is still done by eye in Excel. You will need dicts, sets, comprehensions and one group. Time: 60 minutes.', 'Đối chiếu là việc cơm bữa ở mọi công ty, và phần lớn vẫn đang được dò bằng mắt trong Excel. Bạn sẽ cần dict, set, comprehension và một phép gom nhóm. Thời gian: 60 phút.'],
  khoi: [
    h('The data', 'Dữ liệu'),
    ma('python', `
ACCOUNTING = [
    ("SM-101", "Lan", 135_000),
    ("SM-102", "Minh", 45_000),
    ("SM-103", "Lan", 90_000),
    ("SM-104", "Hoa", 1_250_000),
    ("SM-105", "Minh", 60_000),
    ("SM-105", "Minh", 60_000),
    ("SM-106", "Hoa", 75_000),
    ("SM-108", "An", 20_000),
    ("SM-109", "An", 310_000),
]
WAREHOUSE = [
    ("sm-101", 135_000),
    ("SM-102 ", 45_000),
    ("SM103", 95_000),
    ("SM-104", 125_000),
    ("SM-105", 60_000),
    ("SM-106", 75_000),
    ("SM-107", 40_000),
    ("sm-109", 310_000),
    ("SM-110", 15_000),
]
`),
    h('The task', 'Đề bài'),
    ol(['Bring the codes into one form: `SM-101`. The warehouse writes `sm-101`, `SM-102 ` and `SM103`.', 'Đưa các mã về một dạng: `SM-101`. Bên kho viết `sm-101`, `SM-102 ` và `SM103`.'], ['Report codes that occur twice in one list. Count them once from then on.', 'Báo các mã xuất hiện hai lần trong cùng một danh sách. Từ đó trở đi chỉ tính một lần.'], ['Report the codes that only one side has.', 'Báo các mã chỉ có ở một bên.'], ['Report the codes with different amounts, with both numbers. Add the hint `x10?` when one amount is exactly ten times the other: a typical typing error.', 'Báo các mã lệch tiền, kèm cả hai số. Thêm gợi ý `x10?` khi số này đúng gấp mười số kia: lỗi gõ rất hay gặp.'], ['For each customer with a problem print the name and the codes, so that somebody can call.', 'Với mỗi khách có vấn đề, in tên và các mã để người ta còn gọi điện.']),
    o('Think about the end first: who reads the report and what will this person do next? A list of problems per customer is worth more than a table with all 18 lines.', 'Hãy nghĩ tới đích trước: ai đọc báo cáo này và họ sẽ làm gì tiếp? Danh sách vấn đề theo từng khách có giá hơn một bảng đủ cả 18 dòng.'),
    phaiRa(DOI),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['Codes are normalised in one function, used for both lists', 'Mã được chuẩn hoá trong một hàm, dùng cho cả hai danh sách'], '2'], [['Duplicate, missing and different are all found, nothing is invented', 'Tìm đủ trùng, thiếu, lệch, và không báo bừa'], '4'], [['No nested loop over both lists', 'Không có vòng lặp lồng qua cả hai danh sách'], '2'], [['The report can be read by somebody who does not program', 'Người không lập trình đọc được báo cáo'], '1'], [['The hint x10 appears only at SM-104', 'Gợi ý x10 chỉ hiện ở SM-104'], '1']),
    giai(DOI,
    p('Look at the two `removeprefix`: the code works for `SM-103`, `SM103` and `sm-103 `. Every further spelling of the warehouse is repaired in one function and nowhere else.', 'Để ý hai lần `removeprefix`: đoạn này chạy đúng với `SM-103`, `SM103` và `sm-103 `. Kho có thêm kiểu viết nào nữa thì cũng chỉ sửa đúng một hàm.')),
    h('Discuss', 'Suy nghĩ thêm'),
    ul(['A dict keeps the last value of a repeated key. Was it safe here to ignore the second `SM-105`? When would it be wrong?', 'Dict giữ giá trị cuối của khoá bị lặp. Ở đây bỏ qua `SM-105` thứ hai có an toàn không? Khi nào thì sai?'], ['Which of these differences may a program repair by itself, and which ones must a human decide?', 'Chương trình được tự sửa những chỗ lệch nào, và chỗ nào phải để con người quyết định?']),
  ],
  chot: [['Normalise the keys first, compare afterwards.', 'Chuẩn hoá khoá trước, so sánh sau.'], ['Three set operations answer: only here, only there, in both.', 'Ba phép tập hợp trả lời: chỉ bên này, chỉ bên kia, có ở cả hai.'], ['Write the report for the person who has to act.', 'Viết báo cáo cho người phải hành động.']],
});

const B6 = quiz({
  so: '3.6', slug: 'py-3-6-quiz', ten: ['Chapter 3 quiz', 'Kiểm tra Chương 3'],
  moTa: '10 câu: sort trả None, chép nông, lưới dùng chung hàng, tuple một phần tử, get và KeyError, khoá trùng trong dict comprehension, hiệu hai tập, if lọc và if else, generator đã cạn, dây chuyền lười.',
  lead: ['Ten situations with lists, dicts, sets and generators.', 'Mười tình huống với list, dict, set và generator.'],
  tuKiem: [['I know which list methods return None.', 'Tôi biết phương thức nào của list trả về None.'], ['I can count and group without looking it up.', 'Tôi đếm và gom nhóm được mà không cần tra.'], ['I compare two lists with sets.', 'Tôi so hai danh sách bằng set.'], ['I can explain why a generator is empty the second time.', 'Tôi giải thích được vì sao generator rỗng ở lượt thứ hai.']],
  vt: [3, 1, 2, 0, 2, 1, 3, 0, 1, 3],
  cau: [
    [['names = names.sort() and then for n in names fails. Why?', 'names = names.sort() rồi for n in names bị lỗi. Vì sao?'], [['sort changes the list and returns None', 'sort sửa chính list và trả về None'], ['sort works for numbers only, not for texts', 'sort chỉ chạy với số, không chạy được với chuỗi'], ['The list is empty after sorting', 'Sắp xong thì list rỗng'], ['names has become a tuple', 'names đã thành tuple']], ['Either names.sort() alone, or names = sorted(names). The None return value reminds you that nothing new was created.', 'Hoặc chỉ names.sort(), hoặc names = sorted(names). Việc trả về None nhắc bạn rằng không có gì mới được tạo.']],
    [['week = [["HN", 3]]; backup = week[:]; backup[0][1] = 9. What is week?', 'week = [["HN", 3]]; backup = week[:]; backup[0][1] = 9. week là gì?'], ['[["HN", 9]]', '[["HN", 3]]', '[["HN", 3], ["HN", 9]]', '[]'], ['The slice copies the outer list; the inner list is shared. copy.deepcopy(week) copies everything.', 'Lát cắt chỉ chép list ngoài; list trong dùng chung. copy.deepcopy(week) mới chép hết.']],
    [['grid = [[0] * 2] * 3; grid[0][0] = 1. How many ones are in grid?', 'grid = [[0] * 2] * 3; grid[0][0] = 1. Trong grid có mấy số 1?'], ['3', '1', '6', '0'], ['The outer * 3 puts the same inner list there three times. [[0] * 2 for _ in range(3)] creates three lists.', '* 3 bên ngoài đặt cùng một list trong vào ba lần. [[0] * 2 for _ in range(3)] mới tạo ba list.']],
    [['Which of these can be the key of a dict?', 'Cái nào làm khoá của dict được?'], ['("HN", 7)', '["HN", 7]', '{"HN": 7}', '{"HN", 7}'], ['Keys must be hashable, that is unchangeable. A tuple of texts and numbers is; list, dict and set are not.', 'Khoá phải băm được, tức là không sửa được. Tuple gồm chuỗi và số thì được; list, dict, set thì không.']],
    [['A field must be present, otherwise the record is worthless. How do you read it?', 'Một trường bắt buộc phải có, thiếu thì bản ghi vô giá trị. Đọc thế nào?'], ['record["amount"]', 'record.get("amount")', 'record.get("amount", 0)', 'record.setdefault("amount", 0)'], ['The KeyError stops at the right place. With get and 0, an order without an amount becomes an order for free.', 'KeyError dừng đúng chỗ. Dùng get với 0 thì đơn thiếu số tiền biến thành đơn miễn phí.']],
    [['{o["city"]: o["code"] for o in orders} has 3 entries for 10 orders. What happened?', '{o["city"]: o["code"] for o in orders} có 3 mục cho 10 đơn. Chuyện gì đã xảy ra?'], [['Orders of the same city overwrote each other', 'Các đơn cùng thành phố đè lên nhau'], ['Seven orders have no city and were skipped', 'Bảy đơn không có thành phố nên bị bỏ qua'], ['A dict holds at most three entries of one type', 'Dict chỉ chứa tối đa ba mục cùng kiểu'], ['The comprehension stopped at an error', 'Comprehension dừng lại vì gặp lỗi']], ['A key exists once, the last value wins, and there is no warning. Use defaultdict(list) to group.', 'Mỗi khoá chỉ có một, giá trị cuối thắng, và không có cảnh báo. Muốn gom nhóm thì dùng defaultdict(list).']],
    [['a and b are sets of order codes. What does a - b contain?', 'a và b là hai set mã đơn. a - b chứa gì?'], [['Codes that are in a, but not in b', 'Mã có trong a mà không có trong b'], ['Codes that are in exactly one of them', 'Mã chỉ có ở đúng một bên'], ['Codes that are in b, but not in a', 'Mã có trong b mà không có trong a'], ['The number of additional codes in a', 'Số mã dư ra trong a']], ['In exactly one of them would be a ^ b. The order matters: a - b and b - a are different questions.', 'Chỉ có ở đúng một bên là a ^ b. Thứ tự quan trọng: a - b và b - a là hai câu hỏi khác nhau.']],
    [['You want "late" or "ok" for every order. Which line is right?', 'Bạn muốn "late" hoặc "ok" cho từng đơn. Dòng nào đúng?'], ['["late" if m > 60 else "ok" for m in minutes]', '["late" for m in minutes if m > 60 else "ok"]', '["late" if m > 60 for m in minutes]', '[m > 60 ? "late" : "ok" for m in minutes]'], ['Choosing a value stands in front of for and needs else. An if behind the for only filters and has no else.', 'Chọn giá trị thì đứng trước for và phải có else. if đứng sau for chỉ để lọc, không có else.']],
    [['rows = (int(x) for x in parts); print(sum(rows), max(rows)). What happens?', 'rows = (int(x) for x in parts); print(sum(rows), max(rows)). Chuyện gì xảy ra?'], [['max fails, the generator is already used up', 'max báo lỗi, vì generator đã cạn'], ['Both work, because Python starts again for max', 'Cả hai đều chạy, vì tới max thì Python đi lại từ đầu'], ['max returns 0', 'max trả về 0'], ['sum returns 0', 'sum trả về 0']], ['sum walked through everything. max finds no value and raises ValueError. Here you are lucky; sum in second place would have given 0 silently. Use a list.', 'sum đã đi hết. max không còn giá trị nào nên báo ValueError. Lần này còn may; nếu sum đứng sau thì nó lặng lẽ cho 0. Hãy dùng list.']],
    [['next(filter_late(read_lines("4GB.log"))) with generator functions. How much of the file is read?', 'next(filter_late(read_lines("4GB.log"))) với các hàm generator. Bao nhiêu phần của tệp được đọc?'], [['Up to the first late line', 'Tới dòng trễ đầu tiên'], ['The whole file', 'Cả tệp'], ['Only the first line', 'Chỉ dòng đầu'], ['Nothing, generators do not read', 'Không đọc gì, generator không đọc']], ['The request comes from the end and pulls lines until one passes the filter. (Python reads the file in blocks, so a few kilobytes more.)', 'Yêu cầu đi từ cuối và kéo từng dòng tới khi có một dòng lọt qua bộ lọc. (Python đọc tệp theo khối nên dư ra vài kilobyte.)']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
