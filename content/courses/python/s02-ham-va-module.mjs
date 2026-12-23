/** Chương 2 — Hàm, module và package: tham số, phạm vi, import, cấu trúc dự án, lab, kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, moPhong, giai, phaiRa } from './_chung.mjs';
import { DOC_TIEN, LY_DO, TO_GHI } from './_mau.mjs';

const B1 = bai({
  so: '2.1', slug: 'py-2-1-ham', ten: ['Defining functions and arguments', 'Định nghĩa hàm và tham số'],
  h2: ['A function is a promise: these inputs, this answer', 'Hàm là một lời hứa: đưa những thứ này, nhận câu trả lời kia'],
  moTa: 'def và return, hàm không return trả về None, tham số mặc định, gọi bằng tên, tham số chỉ nhận theo tên, *args và **kwargs, trả về nhiều giá trị, docstring; thiếu đối số là TypeError chứ không phải undefined.',
  lead: ['You will write a few hundred functions this year. Python gives you more ways to pass arguments than JavaScript, and used well they make a call readable without opening the function: `ship(order, express=True)` explains itself, `ship(order, true, false)` does not.', 'Năm nay bạn sẽ viết vài trăm hàm. Python cho nhiều cách truyền đối số hơn JavaScript, và dùng khéo thì đọc lời gọi là hiểu, không cần mở hàm ra xem: `ship(order, express=True)` tự nói lên ý, còn `ship(order, true, false)` thì không.'],
  khoi: [
    h('1. def and return', '1. def và return'),
    chay({ id: '2-1-def', tep: { 'fees.py': `
def fee(kg, per_kg=4000, *, express=False):
    """⟦Delivery fee in VND. express doubles the price.|||Phí giao tính bằng VND. express thì giá gấp đôi.⟧"""
    price = 15_000 + kg * per_kg
    return price * 2 if express else price


print(fee(2))
print(fee(2, 5000))
print(fee(2, express=True))
print(fee(per_kg=3000, kg=2))


def log(text):
    print("log:", text)


answer = log("saved")
print("answer is", answer)
` }, lenh: 'python3 fees.py' }),
    ul(['`per_kg=4000` is a default value. Parameters with a default stand behind those without.', '`per_kg=4000` là giá trị mặc định. Tham số có mặc định đứng sau tham số không có.'], ['Behind the star `*` everything must be **named** in the call. Use this for switches such as `express`.', 'Đứng sau dấu sao `*` thì khi gọi **bắt buộc phải ghi tên**. Dùng cho các công tắc như `express`.'], ['Names in the call may stand in any order.', 'Ghi tên khi gọi thì thứ tự nào cũng được.'], ['A function without `return` returns `None`. “The result is None” nearly always means: a `return` was forgotten.', 'Hàm không có `return` thì trả về `None`. Thấy “kết quả là None” thì gần như chắc chắn là quên `return`.'], ['The text in the first line is the **docstring**. `help(fee)` and your editor show it.', 'Chuỗi ở dòng đầu là **docstring**. `help(fee)` và trình soạn thảo đều hiện nó.']),
    h('2. Wrong calls fail at once', '2. Gọi sai là báo ngay'),
    chay({ id: '2-1-sai', tep: { 'wrong.py': `
def fee(kg, per_kg=4000, *, express=False):
    return 15_000 + kg * per_kg


for call in ("fee()", "fee(2, 5000, True)", "fee(2, expres=True)"):
    try:
        eval(call)
    except TypeError as e:
        print(f"{call:22} {e}")
` }, lenh: 'python3 wrong.py' }),
    p('JavaScript would fill the missing argument with `undefined`, ignore the additional one, and calculate `NaN`. Python even suggests the name you probably meant.', 'JavaScript sẽ điền `undefined` vào chỗ thiếu, bỏ qua đối số thừa, rồi tính ra `NaN`. Python còn gợi ý cái tên mà có lẽ bạn định gõ.'),
    h('3. Several values back, several values in', '3. Trả về nhiều giá trị, nhận vào nhiều giá trị'),
    chay({ id: '2-1-nhieu', tep: { 'stats.py': `
def span(*minutes):
    """⟦smallest, largest and number of the given values|||nhỏ nhất, lớn nhất và số lượng của các giá trị⟧"""
    return min(minutes), max(minutes), len(minutes)


low, high, n = span(12, 25, 18)
print(low, high, n)
day = [30, 7, 44]
print(span(*day))  # ⟦the star unpacks the list into arguments|||dấu sao rải list thành từng đối số⟧


def new_order(city, **extra):
    return {"city": city, **extra}


print(new_order("HN", express=True, note="call first"))
options = {"express": False}
print(new_order("DN", **options))
` }, lenh: 'python3 stats.py' }),
    p('`return a, b, c` returns one tuple, and the caller takes it apart. In a definition the star **collects**, in a call it **spreads**. One star is for positions, two are for names. Frameworks use `**kwargs` a lot; in your own functions write the real names whenever you know them, because `**kwargs` swallows spelling mistakes.', '`return a, b, c` trả về một tuple, nơi gọi tháo nó ra. Trong định nghĩa, dấu sao **gom lại**; trong lời gọi, dấu sao **rải ra**. Một sao cho vị trí, hai sao cho tên. Framework dùng `**kwargs` rất nhiều; còn trong hàm của mình, biết tên thật thì viết tên thật, vì `**kwargs` nuốt luôn lỗi gõ sai.'),
    js(['`function f(a, b = 1) {}`', '`def f(a, b=1):`', ''], ['`f({ express: true })`', '`f(express=True)`', ['No options object needed.', 'Không cần object tuỳ chọn.']], ['`(...args) => {}`', '`def f(*args):`', ''], ['`return { low, high }`', '`return low, high`', ['For more than three values, return a dict or a dataclass (4.3).', 'Hơn ba giá trị thì trả về dict hoặc dataclass (4.3).']], ['`const f = (x) => x * 2`', '`f = lambda x: x * 2`', ['A lambda holds one expression only. For anything with a name use `def`.', 'lambda chỉ chứa một biểu thức. Cái gì có tên thì dùng `def`.']], ['hoisting', ['none', 'không có'], ['The `def` line must have run before the call.', 'Dòng `def` phải chạy trước lời gọi.']]),
    p('What exactly does a function receive? Not a copy, but a second name for the same object. So changing the object is visible outside, and giving the parameter a new value is not. Guess the last line before you step through.', 'Vậy hàm nhận được đúng cái gì? Không phải bản chép, mà là một cái tên thứ hai cho cùng đối tượng. Vì thế sửa đối tượng thì bên ngoài thấy, còn gán giá trị mới cho tham số thì không. Hãy đoán dòng cuối trước khi bấm từng bước.'),
    moPhong('pyref', 'function', ['a list goes into a function', 'một list đi vào hàm']),
    h('4. Functions are values', '4. Hàm cũng là giá trị'),
    chay({ id: '2-1-gia-tri', tep: { 'pick.py': `
orders = [("SM-3", 80), ("SM-1", 35), ("SM-2", 35)]
print(sorted(orders, key=lambda o: o[1]))
print(sorted(orders, key=lambda o: (-o[1], o[0])))
print(max(orders, key=lambda o: o[1]))


def by_city(orders):
    return {"HN": 1}


reports = {"city": by_city, "count": len}
print(reports["count"](orders), reports["city"](orders))
` }, lenh: 'python3 pick.py' }),
    p('`key=` receives a function without parentheses. A dict of functions replaces a long `if`/`elif` chain and is easy to extend.', '`key=` nhận một hàm, không kèm ngoặc. Một dict chứa các hàm thay được chuỗi `if`/`elif` dài và dễ thêm mục mới.'),
    h('5. What a good function looks like', '5. Hàm tốt trông thế nào'),
    ul(['It does one thing, and the name says which: `parse_line`, `is_late`, `save_report`.', 'Làm một việc, và tên nói rõ việc gì: `parse_line`, `is_late`, `save_report`.'], ['It **returns** a result instead of printing it. Printing belongs to the outermost layer; what returns can be tested and reused.', 'Nó **trả về** kết quả thay vì in ra. Việc in thuộc về lớp ngoài cùng; thứ trả về thì kiểm thử được và dùng lại được.'], ['It does not change its arguments, or it says so in its name.', 'Nó không sửa đối số, còn nếu có sửa thì nói rõ trong tên.']),
    bay(['calling instead of passing', 'gọi nhầm thay vì truyền'], '`sorted(xs, key=len())` is an error, and `button.on_click(save())` runs `save` at once and passes `None`. Without parentheses you pass the function, with them you call it.', '`sorted(xs, key=len())` là lỗi, còn `button.on_click(save())` chạy `save` ngay lập tức rồi truyền `None`. Không ngoặc là truyền hàm, có ngoặc là gọi hàm.'),
    kexau('`new_order(**data_from_the_web)` puts every field that a stranger sends into your function: also `is_admin=True` or `price=0`. This class of holes has a name, mass assignment.\nDefence: name the parameters you accept, and never spread data from outside directly into a call that saves something. Pydantic in Lesson 4.5 does this check for you.', '`new_order(**du_lieu_tu_web)` đưa mọi trường do người lạ gửi vào hàm của bạn: kể cả `is_admin=True` hay `price=0`. Loại lỗ hổng này có tên hẳn hoi: mass assignment.\nCách phòng: ghi rõ tên những tham số mình nhận, và đừng bao giờ rải thẳng dữ liệu bên ngoài vào một lời gọi có lưu dữ liệu. Pydantic ở Bài 4.5 làm phép kiểm này giúp bạn.'),
  ],
  lab: { phut: 20, viec: [
    ['Write `summary(*amounts, currency="VND")`, which returns a text such as `3 orders, 135,000 VND, average 45,000`. `currency` can only be given by name.', 'Viết `summary(*amounts, currency="VND")` trả về chuỗi kiểu `3 orders, 135,000 VND, average 45,000`. `currency` chỉ được truyền bằng tên.'],
    ['Without amounts it returns `no orders`, no division by zero.', 'Không có số tiền nào thì trả về `no orders`, không được chia cho 0.'],
    ['Call it with a list that already exists.', 'Gọi nó với một list có sẵn.'],
  ], dat: ['you get the four lines below.', 'ra đúng bốn dòng bên dưới.'],
  giai: [chay({ id: '2-1-lab', tep: { 'summary.py': `
def summary(*amounts, currency="VND"):
    """⟦One line of text about some amounts.|||Một dòng chữ về vài số tiền.⟧"""
    if not amounts:
        return "no orders"
    total = sum(amounts)
    average = total / len(amounts)
    return f"{len(amounts)} orders, {total:,} {currency}, average {average:,.0f}"


#---
print(summary(30_000, 60_000, 45_000))
print(summary(10, 20, currency="USD"))
print(summary())
print(summary(*[1000, 3000]))
` }, lenh: 'python3 summary.py' })] },
  tu: [['parameter / argument', 'The name in the definition / the value in the call.', 'Tên trong định nghĩa / giá trị trong lời gọi.', 'tham số / đối số'], ['keyword argument', 'An argument given by its name.', 'Đối số truyền bằng tên.', 'đối số theo tên'], ['keyword-only', 'Must be given by name: behind the star.', 'Bắt buộc truyền bằng tên: nằm sau dấu sao.'], ['docstring', 'The text in the first line of a function that explains it.', 'Chuỗi ở dòng đầu của hàm, dùng để giải thích hàm.'], ['lambda', 'A small function without a name, one expression long.', 'Hàm nhỏ không tên, dài đúng một biểu thức.']],
  chot: [['No `return` means `None`.', 'Không có `return` nghĩa là `None`.'], ['Switches belong behind `*`, so that the call explains itself.', 'Công tắc đặt sau `*` để lời gọi tự giải thích.'], ['Missing or misspelt arguments raise TypeError at once.', 'Thiếu hay gõ sai đối số là TypeError ngay.'], ['Return results; print at the edge.', 'Trả về kết quả; việc in để ở lớp ngoài cùng.']],
  nguon: [['Defining Functions', ['Defaults, keywords, stars.', 'Mặc định, đối số theo tên, dấu sao.'], 'https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions'], ['Sorting Techniques', ['key functions and sorting by several criteria.', 'Hàm key và sắp theo nhiều tiêu chí.'], 'https://docs.python.org/3/howto/sorting.html']],
});

const B2 = bai({
  so: '2.2', slug: 'py-2-2-scope', ten: ['Scope and default argument gotchas', 'Phạm vi biến và bẫy tham số mặc định'],
  h2: ['Where a name lives, and the default value that remembers', 'Một cái tên sống ở đâu, và giá trị mặc định biết nhớ'],
  moTa: 'Luật LEGB, UnboundLocalError, global và nonlocal, if và for không tạo phạm vi mới, tham số mặc định là list dùng chung giữa các lần gọi, closure, và lambda trong vòng lặp cùng thấy giá trị cuối.',
  lead: ['Two bugs of this lesson have cost every Python programmer an afternoon: a list that remembers the previous customer, and buttons that all do the same. Both follow from two simple rules.', 'Hai lỗi trong bài này đã lấy đi của mọi lập trình viên Python một buổi chiều: một list nhớ dai khách hàng trước, và mấy cái nút bấm cái nào cũng ra một kết quả. Cả hai đều suy ra từ hai luật đơn giản.'],
  khoi: [
    h('1. Where Python looks for a name', '1. Python tìm một cái tên ở đâu'),
    tang([['L: local', 'L: cục bộ (local)'], ['inside the function that runs', 'trong hàm đang chạy']], [['E: enclosing', 'E: bao quanh (enclosing)'], ['functions around it, from inside to outside', 'các hàm bọc bên ngoài, từ trong ra']], [['G: global', 'G: toàn tệp (global)'], ['the top level of this file', 'cấp ngoài cùng của tệp này']], [['B: built-in', 'B: có sẵn (built-in)'], ['`len`, `print`, `list`, …', '`len`, `print`, `list`, …']]),
    p('The first hit counts. Only functions, classes and comprehensions make a new scope; `if` and `for` do not. A variable from a loop still exists after the loop, unlike `let` in JavaScript.', 'Gặp ở đâu trước thì lấy ở đó. Chỉ hàm, lớp và comprehension mới tạo phạm vi mới; `if` và `for` thì không. Biến của vòng lặp vẫn còn sau vòng lặp, khác với `let` của JavaScript.'),
    chay({ id: '2-2-legb', tep: { 'scope.py': `
rate = 4000                       # global


def fee(kg):
    return kg * rate              # ⟦reads the global name|||đọc tên toàn tệp⟧


def change():
    rate = 9999  # ⟦a NEW local name; the global one is untouched|||một tên cục bộ MỚI; tên toàn tệp vẫn nguyên⟧
    return rate


for i in range(3):
    last = i
print(fee(2), change(), rate, i, last)
` }, lenh: 'python3 scope.py' }),
    h('2. An assignment makes a name local', '2. Phép gán biến một cái tên thành cục bộ'),
    chay({ id: '2-2-unbound', tep: { 'counter.py': `
count = 0


def add():
    count = count + 1
    return count


add()
` }, lenh: 'python3 counter.py' }),
    p('Python decides when it reads the function: there is an assignment to `count`, so `count` is local **in the whole function**. Reading it before the first assignment fails. `global count` would repair it, but a function that changes things outside itself is hard to test. The better answer nearly always: pass the value in and return the new one.', 'Python quyết định ngay lúc đọc hàm: có phép gán cho `count`, vậy `count` là cục bộ **trong cả hàm**. Đọc nó trước lần gán đầu tiên là lỗi. Viết `global count` thì chữa được, nhưng hàm mà sửa thứ bên ngoài nó thì rất khó kiểm thử. Cách tốt hơn hầu như luôn là: truyền giá trị vào và trả giá trị mới ra.'),
    h('3. The default value that remembers', '3. Giá trị mặc định biết nhớ'),
    vet('2-2-vet', `
def add_item(item, cart=[]):
    cart.append(item)
    return cart

lan = add_item("tea")
minh = add_item("cake")
print(lan, minh)
`),
    p('Minh has Lan’s tea in his cart. The default value is created **once, when the `def` line runs**, and every call without a second argument gets this same list #1. Numbers, texts and `None` cannot change, so they are safe as defaults. For lists, dicts and sets there is a fixed idiom:', 'Giỏ của Minh có trà của Lan. Giá trị mặc định được tạo **đúng một lần, lúc dòng `def` chạy**, và mọi lần gọi thiếu đối số thứ hai đều nhận đúng list #1 đó. Số, chuỗi và `None` không sửa được nên làm mặc định thì an toàn. Với list, dict và set thì có một khuôn cố định:'),
    chay({ id: '2-2-none', tep: { 'cart.py': `
def add_item(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart


print(add_item("tea"), add_item("cake"))
mine = ["pen"]
add_item("ink", mine)
print(mine)
` }, lenh: 'python3 cart.py' }),
    p('In JavaScript `function f(cart = [])` creates a new array for each call, so the habit is harmless there and dangerous here. The same trap: `def report(day=date.today())` freezes the date at which the program started. On a server that runs for weeks, the report is always from that first day.', 'Trong JavaScript, `function f(cart = [])` tạo mảng mới ở mỗi lần gọi, nên thói quen này vô hại ở đó mà nguy hiểm ở đây. Cùng một bẫy: `def report(day=date.today())` đóng băng ngày chương trình khởi động. Trên máy chủ chạy nhiều tuần, báo cáo lúc nào cũng của ngày đầu tiên đó.'),
    h('4. Functions that carry something with them', '4. Hàm mang theo hành lý'),
    chay({ id: '2-2-closure', tep: { 'closure.py': `
def make_fee(per_kg):
    def fee(kg):
        # ⟦per_kg stays alive with the inner function|||per_kg sống tiếp cùng hàm bên trong⟧
        return 15_000 + kg * per_kg
    return fee


city, province = make_fee(4000), make_fee(6500)
print(city(2), province(2))


def make_counter():
    n = 0

    def tick():
        nonlocal n  # ⟦change the variable of the function around|||sửa biến của hàm bọc ngoài⟧
        n += 1
        return n
    return tick


tick = make_counter()
print(tick(), tick(), tick())

buttons = [lambda: print(f"button {i}", end="  ") for i in range(3)]
for b in buttons:
    b()
fixed = [lambda i=i: print(f"button {i}", end="  ") for i in range(3)]
for b in fixed:
    b()
print()
` }, lenh: 'python3 closure.py' }),
    p('A closure keeps the **variable**, not its value at that time. All three lambdas look at the same `i`, and when they are called it is already 2. `i=i` uses the rule from section 3 for a good purpose: the default value is taken now. `let` in a JavaScript loop makes a new variable per round, so you never met this one.', 'Closure giữ **cái biến**, không giữ giá trị lúc đó. Cả ba lambda cùng nhìn vào một `i`, và lúc được gọi thì nó đã là 2. `i=i` dùng chính luật ở mục 3 vào việc tốt: giá trị mặc định được lấy ngay bây giờ. `let` trong vòng lặp JavaScript tạo biến mới cho mỗi vòng, nên bạn chưa từng gặp lỗi này.'),
    bay(['using a built-in name', 'đặt tên trùng tên có sẵn'], '`list = [1, 2]` works, and 50 lines later `list("abc")` says `TypeError: \'list\' object is not callable`. Avoid `list`, `dict`, `str`, `id`, `input`, `sum`, `max`, `type`, `open` as your own names; the editor shows them in another colour.', '`list = [1, 2]` vẫn chạy, rồi 50 dòng sau `list("abc")` báo `TypeError: \'list\' object is not callable`. Tránh đặt tên `list`, `dict`, `str`, `id`, `input`, `sum`, `max`, `type`, `open`; trình soạn thảo tô chúng một màu khác để nhắc bạn.'),
    kexau('The remembering default is also a data leak. On a web server one process answers many people. A list or dict that survives from request to request shows customer A the data of customer B, and nobody had to break in. Such incidents are reported as “customers saw the orders of others”.\nDefence: no changeable defaults, no global lists for data of a request. The linter `ruff` finds the first kind by itself (rule B006); Chapter 6 switches it on.', 'Mặc định biết nhớ còn làm lộ dữ liệu. Trên máy chủ web, một tiến trình phục vụ nhiều người. Một list hay dict sống sót từ request này sang request khác sẽ cho khách A xem dữ liệu của khách B, mà chẳng ai cần đột nhập. Những sự cố kiểu “khách nhìn thấy đơn hàng của người khác” là vậy.\nCách phòng: không dùng mặc định sửa được, không dùng list toàn cục để giữ dữ liệu của một request. Công cụ `ruff` tự tìm ra loại đầu (luật B006); Chương 6 sẽ bật nó lên.'),
  ],
  lab: { phut: 20, viec: [
    ['The test program below contains `register_wrong`. Predict on paper what its first line prints, then read on.', 'Chương trình thử bên dưới có `register_wrong`. Đoán ra giấy xem dòng đầu nó in gì, rồi mới đọc tiếp.'],
    ['Write `register`, the repaired version, so that each call without a list starts with an empty one.', 'Viết `register`, bản đã sửa, để mỗi lần gọi không kèm list thì bắt đầu bằng list rỗng.'],
    ['Write `make_limit(limit)`, which returns a function that says whether a number is within the limit.', 'Viết `make_limit(limit)` trả về một hàm cho biết một số có nằm trong giới hạn không.'],
  ], dat: ['you explained in one sentence each why line 1 shows two names and why the repaired version does not.', 'bạn giải thích được, mỗi ý một câu, vì sao dòng 1 hiện hai tên và vì sao bản sửa thì không.'],
  giai: [chay({ id: '2-2-lab', tep: { 'register.py': `
def register(name, people=None):
    people = [] if people is None else people
    people.append(name)
    return people


def make_limit(limit):
    return lambda value: value <= limit


#---
def register_wrong(name, people=[]):
    people.append(name)
    return people


register_wrong("An")
print(register_wrong("Binh"))
register("An")
print(register("Binh"))
ok = make_limit(60)
print([ok(m) for m in (30, 60, 61)])
` }, lenh: 'python3 register.py' })] },
  tu: [['scope', 'The region in which a name is known.', 'Vùng mà một cái tên được biết tới.', 'phạm vi'], ['LEGB', 'Local, enclosing, global, built-in: the search order.', 'Local, enclosing, global, built-in: thứ tự tìm.'], ['mutable default', 'A list, dict or set as default value; shared by all calls.', 'List, dict hay set làm giá trị mặc định; mọi lần gọi dùng chung.', 'mặc định sửa được'], ['closure', 'A function that keeps variables of the function around it.', 'Hàm giữ lại biến của hàm bọc ngoài.'], ['nonlocal', 'Allows a change to a variable of the enclosing function.', 'Cho phép sửa biến của hàm bọc ngoài.']],
  chot: [['An assignment anywhere in a function makes the name local in all of it.', 'Có phép gán ở bất cứ đâu trong hàm thì cái tên là cục bộ trong cả hàm.'], ['Default values are created once: use `None`, never `[]` or `{}`.', 'Giá trị mặc định chỉ tạo một lần: dùng `None`, đừng dùng `[]` hay `{}`.'], ['Closures see the last value of a variable.', 'Closure thấy giá trị cuối cùng của biến.'], ['Pass values in and return them instead of using `global`.', 'Truyền giá trị vào và trả ra, thay vì dùng `global`.']],
  nguon: [['Python Scopes and Namespaces', ['With a complete example.', 'Kèm một ví dụ trọn vẹn.'], 'https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces'], ['Programming FAQ', ['Why are default values shared between objects? Why do lambdas in a loop all return the same?', 'Vì sao giá trị mặc định dùng chung? Vì sao lambda trong vòng lặp trả về như nhau?'], 'https://docs.python.org/3/faq/programming.html']],
});

const B3 = bai({
  so: '2.3', slug: 'py-2-3-module', ten: ['Modules and the import system', 'Module và hệ thống import'],
  h2: ['Every file is a module, and an import runs it', 'Mỗi tệp là một module, và import là chạy nó'],
  moTa: 'import, from import, as; import chạy tệp đúng một lần; if __name__ == "__main__"; sys.path và thứ tự tìm; tệp của mình che mất thư viện chuẩn; import vòng; những module có sẵn đáng biết.',
  lead: ['In Node.js you import from a path: `./fees.js`. Python imports by **name** and searches for it in a list of folders. This one difference explains most “ModuleNotFoundError” of the first weeks.', 'Trong Node.js bạn import theo đường dẫn: `./fees.js`. Python import theo **tên** rồi đi tìm nó trong một danh sách thư mục. Một khác biệt này giải thích được phần lớn “ModuleNotFoundError” của mấy tuần đầu.'],
  khoi: [
    h('1. Two files', '1. Hai tệp'),
    chay({ id: '2-3-hai-tep', tep: { 'fees.py': `
print("fees.py is running, my name is", __name__)

PER_KG = 4000


def fee(kg):
    return 15_000 + kg * PER_KG


if __name__ == "__main__":
    print("test:", fee(1))
`, 'app.py': `
import fees
import fees                              # ⟦the second import does nothing|||import lần hai không làm gì⟧
from fees import fee
import datetime as dt

print(fees.PER_KG, fee(2), dt.date(2026, 12, 23).isoformat())
` }, lenh: ['python3 app.py', 'python3 fees.py'] }),
    ul(['An import **runs the file from top to bottom, once**. After that the finished module is taken from memory (`sys.modules`).', 'Import là **chạy tệp từ trên xuống, đúng một lần**. Sau đó module đã xong được lấy từ bộ nhớ (`sys.modules`).'], ['Everything at the top level is public; there is no `export`. A leading underscore, `_helper`, says “please do not use this from outside”.', 'Mọi thứ ở cấp ngoài cùng đều công khai; không có `export`. Gạch dưới ở đầu, `_helper`, nghĩa là “xin đừng dùng từ bên ngoài”.'], ['`__name__` is `"__main__"` in the file that was started and the module name in all others. The `if` at the end therefore separates “I am the program” from “I am a library”. Write it in every script.', '`__name__` là `"__main__"` ở tệp được khởi động và là tên module ở mọi tệp khác. Vì vậy câu `if` cuối tệp tách được “tôi là chương trình” với “tôi là thư viện”. Script nào cũng nên có.'], ['`import datetime as dt` gives the module a shorter name in this file.', '`import datetime as dt` đặt cho module một cái tên ngắn hơn trong tệp này.']),
    js(['`import { fee } from "./fees.js"`', '`from fees import fee`', ['No path, no extension.', 'Không đường dẫn, không đuôi.']], ['`import * as fees from "./fees.js"`', '`import fees`', ['The usual form: `fees.fee(2)` shows where it comes from.', 'Dạng nên dùng: `fees.fee(2)` cho thấy hàm từ đâu ra.']], ['`export default`', ['does not exist', 'không có'], ''], ['`require.main === module`', '`__name__ == "__main__"`', ''], ['`node_modules/`', '`.venv/…/site-packages/`', ['One flat folder, one version per package.', 'Một thư mục phẳng, mỗi gói một phiên bản.']]),
    h('2. Where Python searches', '2. Python tìm ở đâu'),
    dong(['1', ['The folder of the started script', 'Thư mục của script được khởi động'], ['not the folder in which you stand', 'không phải thư mục bạn đang đứng']], ['2', ['The standard library', 'Thư viện chuẩn'], '`json`, `csv`, `sqlite3`, …'], ['3', '`site-packages`', ['installed packages, best those of `.venv`', 'gói đã cài, tốt nhất là của `.venv`']]),
    chay({ id: '2-3-khong-thay', tep: { 'app.py': `
import request
` }, lenh: 'python3 app.py ⟨1⟩' }),
    p('`ModuleNotFoundError` has four usual causes, in this order: a typing error (`request` instead of `requests`), the package is not installed, it is installed in another Python (Lesson 0.1), or the script was started from a place where your own module is not found (Lesson 2.4).', '`ModuleNotFoundError` thường có bốn nguyên nhân, hỏi theo thứ tự này: gõ sai (`request` thay vì `requests`), chưa cài gói, đã cài nhưng vào bản Python khác (Bài 0.1), hoặc khởi động script từ chỗ không thấy module của bạn (Bài 2.4).'),
    h('3. Your file hides the library', '3. Tệp của bạn che mất thư viện'),
    chay({ id: '2-3-che', tep: { 'random.py': `
print("this is MY random.py")
`, 'draw.py': `
import random
print(random.choice(["An", "Binh"]))
` }, lenh: 'python3 draw.py' }),
    p('The folder of the script comes first, so your `random.py` wins. New versions of Python say it openly in the last line of the error. Rename the file, and the library is back.', 'Thư mục của script đứng đầu nên `random.py` của bạn thắng. Python đời mới nói thẳng điều đó ở dòng cuối của lỗi. Đổi tên tệp là thư viện trở lại.'),
    h('4. Two files that need each other', '4. Hai tệp cần nhau'),
    chay({ id: '2-3-vong', tep: { 'orders.py': `
from customers import name_of


def label(order):
    return f"{order} for {name_of(1)}"
`, 'customers.py': `
from orders import label


def name_of(number):
    return "Lan"
`, 'app.py': `
import orders
print(orders.label("SM-1"))
` }, lenh: 'python3 app.py ⟨3⟩' }),
    p('The advice to rename the file is the wrong medicine here; it is meant for the case of section 3. Inside a package the same mistake says it clearly: `partially initialized module … (most likely due to a circular import)`.', 'Lời gợi ý đổi tên tệp ở đây không đúng bệnh; nó dành cho ca ở mục 3. Bên trong một package, cùng lỗi này nói rõ hơn: `partially initialized module … (most likely due to a circular import)`.'),
    p('`orders` starts, stops at its first line to load `customers`, and `customers` wants something from `orders` that does not exist yet. The import inside a function hides the problem; the repair is a third file for what both need, or one direction only: `orders` may know `customers`, never the other way round.', '`orders` bắt đầu chạy, dừng ngay dòng đầu để nạp `customers`, mà `customers` lại đòi một thứ trong `orders` chưa kịp có. Đặt import vào trong hàm chỉ che được vấn đề; cách chữa thật là một tệp thứ ba cho phần cả hai cùng cần, hoặc chỉ cho đi một chiều: `orders` được biết `customers`, không bao giờ ngược lại.'),
    h('5. Modules you already have', '5. Những module bạn có sẵn'),
    bang([['Job', 'Việc'], 'Module', ['In this course', 'Trong khoá này']], [['paths, folders', 'đường dẫn, thư mục'], '`pathlib`', '5.3'], ['CSV, JSON', '`csv`, `json`', '5.3'], [['dates and time zones', 'ngày giờ và múi giờ'], '`datetime`, `zoneinfo`', '5.6'], [['regular expressions', 'biểu thức chính quy'], '`re`', '5.6'], [['command line', 'dòng lệnh'], '`argparse`', '6.5'], [['a database in one file', 'cơ sở dữ liệu trong một tệp'], '`sqlite3`', '10'], [['counting, grouping', 'đếm, gom nhóm'], '`collections`, `itertools`', '3.2, 3.4'], [['exact decimals, statistics', 'số thập phân chính xác, thống kê'], '`decimal`, `statistics`', '1.1']),
    h('6. assert: checks for your own code', '6. assert: tự kiểm code của mình'),
    chay({ id: '2-3-assert', tep: { 'fees.py': `
def fee(kg):
    return 15_000 + kg * 4_000


if __name__ == "__main__":
    assert fee(1) == 19_000
    assert fee(0) == 15_000
    print("fees: all checks passed")
    assert fee(2) == 24_000
` }, lenh: 'python3 fees.py' }),
    p('`assert condition` does nothing when the condition is true and stops with an `AssertionError` when it is false. Use it to check your own code, not data from users. (The last check above is wrong on purpose.) A few of them under `if __name__ == "__main__":` turn every module into something that can test itself; Chapter 7 does it properly with pytest.', '`assert điều_kiện` không làm gì khi điều kiện đúng, và dừng chương trình bằng `AssertionError` khi sai. Dùng để tự kiểm code của mình, không dùng để kiểm dữ liệu người dùng. (Phép kiểm cuối ở trên cố ý viết sai.) Đặt vài dòng như vậy dưới `if __name__ == "__main__":` thì module nào cũng tự kiểm được mình; Chương 7 làm việc này bài bản bằng pytest.'),
    bay(['`from tool import *`', '`from tool import *`'], 'It pours all names of the module into your file. Nobody can see any more where `load` comes from, and a new version of the module may overwrite one of your names.', 'Nó đổ mọi cái tên của module vào tệp của bạn. Không ai còn biết `load` từ đâu ra, và bản mới của module có thể đè lên một cái tên của bạn.'),
    kexau('An import **runs** code. Whoever can place a file `json.py` next to your script, for example in a shared download folder, has his code executed with your rights. The same holds for a package with a name that differs by one letter.\nDefence: do not run scripts inside folders in which others can write, read what you install, and use `python3 -I script.py` (isolated mode) when a script handles files from strangers: the folder of the script is then not searched.', 'Import là **chạy** code. Ai đặt được một tệp `json.py` cạnh script của bạn, ví dụ trong thư mục tải về dùng chung, thì code của họ chạy bằng quyền của bạn. Gói có tên sai một chữ cái cũng vậy.\nCách phòng: đừng chạy script trong thư mục mà người khác ghi được, đọc kỹ thứ mình cài, và dùng `python3 -I script.py` (chế độ cô lập) khi script xử lý tệp của người lạ: khi đó thư mục của script không bị tìm tới.'),
  ],
  lab: { phut: 30, viec: [
    ['Split your day-sheet program of Lab 1.5 into `parsing.py` (`amount_of`, `problem`) and `report.py` (reading the text, counting, printing).', 'Tách chương trình ở Lab 1.5 thành `parsing.py` (`amount_of`, `problem`) và `report.py` (đọc đoạn chữ, đếm, in ra).'],
    ['`python3 parsing.py` runs at least five `assert` checks of its own, among them `12.5 đ`, an empty field and a word; `import parsing` prints nothing.', '`python3 parsing.py` tự chạy ít nhất năm phép kiểm `assert`, trong đó có `12.5 đ`, ô trống và một chữ; còn `import parsing` thì không in gì.'],
    ['Create an empty file `csv.py` next to it and run `python3 -c "import csv; csv.reader"` (`-c` runs the text that follows as a program). Read the error, then delete the file.', 'Tạo một tệp `csv.py` rỗng bên cạnh rồi chạy `python3 -c "import csv; csv.reader"` (`-c` là chạy luôn đoạn chữ theo sau như một chương trình). Đọc lỗi, rồi xoá tệp đó.'],
  ], dat: ['`report.py` prints exactly the table of Lab 1.5, and your third command shows the error below.', '`report.py` in ra đúng bảng của Lab 1.5, và lệnh thứ ba của bạn hiện lỗi như bên dưới.'],
  giai: [chay({ id: '2-3-lab', tep: { 'parsing.py': `
${DOC_TIEN}


${LY_DO}


if __name__ == "__main__":
    assert amount_of("1.250.000 VND") == 1_250_000
    assert amount_of("12.500đ") == 12_500
    assert amount_of("45.000 VNĐ") == 45_000
    assert amount_of("1,250,000") == 1_250_000
    assert amount_of("12.5 đ") is None
    assert amount_of("12,5") is None
    assert amount_of("") is None
    assert amount_of("abc") is None
    assert problem(["SM-1", "HN", "5"], []) == "fields"
    assert problem(["SM-1", "HN", "5", "ok"], ["SM-1"]) == "duplicate"
    print("parsing: all checks passed")
`, 'report.py': `
from parsing import amount_of, problem

TEXT = """${TO_GHI}"""

seen, table = [], {}
for number, line in enumerate(TEXT.splitlines(), start=1):
    if not line.strip():
        continue
    fields = [f.strip() for f in line.split(";")]
    reason = problem(fields, seen)
    if reason:
        print(f"line {number:>2} rejected ({reason}): {line}")
        continue
    code, city, amount, state = fields
    seen.append(code.upper())
    city, state = city.upper(), state.lower()
    if city not in table:
        table[city] = [0, 0, 0]
    row = table[city]
    row[0] += 1
    row[1] += state == "late"
    if state != "cancelled":
        row[2] += amount_of(amount)

print(f"\\n{'City':<6}{'Orders':>7}{'Late':>6}{'Sum':>12}")
for city, (orders, late, total) in sorted(table.items()):
    print(f"{city:<6}{orders:>7}{late:>6}{total:>12,}")
` }, lenh: ['python3 parsing.py', 'python3 report.py'] }), chay({ id: '2-3-lab-csv', tep: { 'csv.py': '# ⟦empty|||để trống⟧' }, an: ['csv.py'], lenh: 'python3 -c "import csv; csv.reader" ⟨1⟩' })] },
  tu: [['module', 'A file with Python code that can be imported.', 'Tệp mã Python có thể import.'], ['sys.path', 'The list of folders in which imports are searched.', 'Danh sách thư mục dùng để tìm import.'], ['__name__', '`"__main__"` in the started file, otherwise the module name.', '`"__main__"` ở tệp được khởi động, còn lại là tên module.'], ['circular import', 'Two modules that import each other.', 'Hai module import lẫn nhau.', 'import vòng'], ['shadowing', 'A name of yours hides another one.', 'Tên của bạn che mất một tên khác.', 'che khuất'], ['assert', 'Stops the program when a condition is false; for checking your own code.', 'Dừng chương trình khi điều kiện sai; dùng để tự kiểm code của mình.']],
  chot: [['An import runs the file once.', 'Import chạy tệp đúng một lần.'], ['Search order: folder of the script, standard library, site-packages.', 'Thứ tự tìm: thư mục của script, thư viện chuẩn, site-packages.'], ['`if __name__ == "__main__":` in every script.', 'Script nào cũng có `if __name__ == "__main__":`.'], ['Never name a file after a library.', 'Đừng bao giờ đặt tên tệp trùng tên thư viện.']],
  nguon: [['Modules', ['Tutorial chapter about import, search path and packages.', 'Chương hướng dẫn về import, đường tìm và package.'], 'https://docs.python.org/3/tutorial/modules.html'], ['The Python Standard Library', ['Look here before installing something.', 'Xem ở đây trước khi cài thêm thứ gì.'], 'https://docs.python.org/3/library/index.html']],
});

const B4 = bai({
  so: '2.4', slug: 'py-2-4-package', ten: ['Packages and project layout', 'Package và cấu trúc dự án'],
  h2: ['From one file to a project that others can start', 'Từ một tệp tới một dự án người khác chạy được'],
  moTa: 'Package và __init__.py, import tuyệt đối và tương đối, lỗi "attempted relative import", python -m, __main__.py, src layout, pyproject.toml tối thiểu, tách lõi khỏi phần vào ra.',
  lead: ['At about 300 lines one file becomes uncomfortable. This lesson shows the layout that nearly all serious Python projects share, and the one command that avoids most import trouble: `python -m`.', 'Tới khoảng 300 dòng thì một tệp bắt đầu khó chịu. Bài này cho xem cách sắp xếp mà hầu như dự án Python nghiêm túc nào cũng dùng, và một lệnh tránh được phần lớn rắc rối import: `python -m`.'],
  khoi: [
    h('1. A package is a folder with modules', '1. Package là một thư mục chứa các module'),
    hinh(`
saomai/
├── pyproject.toml          name, version, dependencies
├── README.md               how to start it
├── src/
│   └── saomai/             the package: what others import
│       ├── __init__.py     marks the package, may be empty
│       ├── __main__.py     runs with: python -m saomai
│       ├── parsing.py      text in, data out  (no files, no print)
│       └── report.py       data in, text out
└── tests/
    └── test_parsing.py
`, `
saomai/
├── pyproject.toml          tên, phiên bản, thư viện cần
├── README.md               cách chạy
├── src/
│   └── saomai/             package: thứ người khác import
│       ├── __init__.py     đánh dấu package, để trống cũng được
│       ├── __main__.py     chạy bằng: python -m saomai
│       ├── parsing.py      chữ vào, dữ liệu ra  (không đọc tệp, không in)
│       └── report.py       dữ liệu vào, chữ ra
└── tests/
    └── test_parsing.py
`),
    chay({ id: '2-4-pkg', tep: { 'src/saomai/__init__.py': `
"""Reports for Sao Mai Express."""
`, 'src/saomai/parsing.py': `
${DOC_TIEN}
`, 'src/saomai/report.py': `
from saomai.parsing import amount_of


def total_line(texts):
    good = [amount_of(t) for t in texts if amount_of(t) is not None]
    return f"{len(good)} of {len(texts)} lines, {sum(good):,} VND"
`, 'src/saomai/__main__.py': `
import sys

from saomai.report import total_line


def main():
    print(total_line(sys.argv[1:]))


if __name__ == "__main__":
    main()
` }, lenh: ['cd src', 'python3 -m saomai 135.000 45.000đ abc'] , win: ['python -m saomai 135.000 45.000đ abc']}),
    p('`python3 -m saomai` means: find the package **by name** and run its `__main__`. The folder in which you stand is searched, and all imports inside work, because Python knows that the files belong to a package.', '`python3 -m saomai` nghĩa là: tìm package **theo tên** rồi chạy `__main__` của nó. Thư mục bạn đang đứng được đưa vào đường tìm, và mọi import bên trong đều chạy, vì Python biết các tệp này thuộc về một package.'),
    h('2. The error everybody meets', '2. Lỗi ai cũng gặp'),
    chay({ id: '2-4-tuong-doi', tep: { 'saomai/__init__.py': '', 'saomai/parsing.py': `
def amount_of(text):
    return int(text)
`, 'saomai/report.py': `
from .parsing import amount_of

print(amount_of("7"))
` }, an: ['saomai/__init__.py'], lenh: ['python3 saomai/report.py ⟨1⟩', 'python3 -m saomai.report'] }),
    p('Started as a **file**, `report.py` is a lonely script without a package, and the dot in `from .parsing` has nothing to refer to. Started as a **module** with `-m`, the same file works. Rule: inside a project always start with `python -m package.module`, from the folder that contains the package. With the `src` layout that is `src/`, or anywhere once the project is installed (section 3).', 'Khởi động như một **tệp**, `report.py` là một script lẻ loi, không thuộc package nào, nên dấu chấm trong `from .parsing` không biết trỏ vào đâu. Khởi động như một **module** bằng `-m` thì đúng tệp đó chạy được. Quy tắc: trong một dự án, luôn chạy bằng `python -m package.module`, đứng ở thư mục chứa package. Với kiểu `src` thì đó là `src/`, hoặc đứng bất cứ đâu sau khi đã cài dự án (mục 3).'),
    bang([['Form', 'Dạng'], ['Example', 'Ví dụ'], ['Use', 'Dùng khi']], [['absolute', 'tuyệt đối'], '`from saomai.parsing import amount_of`', ['the normal case, clear for everybody', 'trường hợp thường, ai đọc cũng rõ']], [['relative', 'tương đối'], '`from .parsing import amount_of`', ['between neighbours inside one package', 'giữa các tệp cạnh nhau trong một package']]),
    h('3. Why the additional folder src?', '3. Vì sao thêm thư mục src?'),
    p('Without it the package lies next to `tests/` and `pyproject.toml`, and Python imports it from the project folder even if it was never installed. On your computer everything works, and at the customer a file is missing. With `src` you have to install the project first, so you test the same thing that others get. Installing needs one more file, `pyproject.toml`.', 'Không có nó thì package nằm cạnh `tests/` và `pyproject.toml`, và Python import thẳng từ thư mục dự án dù chưa hề được cài. Trên máy bạn thì chạy hết, tới máy khách lại thiếu một tệp. Có `src` thì phải cài dự án trước, nên thứ bạn thử chính là thứ người khác nhận được. Muốn cài thì cần thêm một tệp, `pyproject.toml`.'),
    chay({ id: '2-4-uv', tep: { 'pyproject.toml': `
[project]
name = "saomai"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = []                    # ⟦like dependencies in package.json|||như dependencies trong package.json⟧

[project.scripts]
saomai = "saomai.__main__:main"      # ⟦command = module:function|||tên lệnh = module:hàm⟧

# ⟦without this table uv does not install the project itself|||thiếu bảng này thì uv không cài chính dự án⟧
[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"
`, 'src/saomai/__init__.py': `
"""Reports for Sao Mai Express."""
`, 'src/saomai/parsing.py': `
${DOC_TIEN}
`, 'src/saomai/report.py': `
from saomai.parsing import amount_of


def total_line(texts):
    good = [amount_of(t) for t in texts if amount_of(t) is not None]
    return f"{len(good)} of {len(texts)} lines, {sum(good):,} VND"
`, 'src/saomai/__main__.py': `
import sys

from saomai.report import total_line


def main():
    print(total_line(sys.argv[1:]))


if __name__ == "__main__":
    main()
` }, an: ['src/saomai/__init__.py', 'src/saomai/parsing.py', 'src/saomai/report.py', 'src/saomai/__main__.py'], lenh: ['uv sync', 'uv run saomai 135.000 45.000đ abc', 'uv run python -m saomai 12.5 1.250.000'] }),
    p('If `uv` is not on your computer yet, install it as shown in the table of Lesson 0.1; Chapter 6 is about it. `uv sync` makes `.venv` and installs your project into it, and `uv run` runs a command inside this environment. From now on `saomai` is a command like any other, no matter in which subfolder you stand. Your own files are not copied: change them and the next run uses the new version. (`uv init --package saomai` creates such a skeleton for you.)', 'Máy chưa có `uv` thì cài theo bảng ở Bài 0.1; Chương 6 nói kỹ về nó. `uv sync` tạo `.venv` rồi cài dự án của bạn vào đó, còn `uv run` chạy một lệnh bên trong môi trường này. Từ giờ `saomai` là một lệnh như mọi lệnh khác, đứng ở thư mục con nào cũng gọi được. Tệp của bạn không bị chép đi chỗ khác: sửa xong là lần chạy sau dùng bản mới. (`uv init --package saomai` tạo sẵn cho bạn bộ khung như vậy.)'),
    js(['`package.json`', '`pyproject.toml`', ['The same role: name, version, dependencies, tools.', 'Cùng vai trò: tên, phiên bản, thư viện cần, cấu hình công cụ.']], ['`index.js`', '`__init__.py`', ['Runs when the package is imported. Keep it nearly empty.', 'Chạy khi package được import. Để gần như trống.']], ['`npm start`', '`python -m saomai`', ''], ['`src/`', '`src/saomai/`', ['One level more: the name of the package.', 'Thêm một tầng: tên của package.']]),
    h('4. Core inside, contact with the world outside', '4. Lõi ở trong, tiếp xúc với bên ngoài để ở rìa'),
    p('The most useful rule for a growing project is not about folders. Put decisions into functions that only take data and return data. Put files, network, clock and printing into a thin layer around them. The inner part can be tested in milliseconds, without a database and without internet; Chapter 7 lives from this.', 'Quy tắc có ích nhất khi dự án lớn dần không phải là về thư mục. Hãy đặt các quyết định vào những hàm chỉ nhận dữ liệu và trả dữ liệu. Đặt tệp, mạng, đồng hồ và việc in vào một lớp mỏng bọc ngoài. Phần trong kiểm thử được trong vài mili giây, không cần cơ sở dữ liệu, không cần mạng; Chương 7 sống nhờ điều này.'),
    dong([['edge', 'rìa'], ['read the file', 'đọc tệp'], ['text in', 'chữ vào']], [['core', 'lõi'], ['parse, check, calculate', 'tách, kiểm, tính'], ['data in, data out', 'dữ liệu vào, dữ liệu ra']], [['edge', 'rìa'], ['write the report', 'ghi báo cáo'], ['text out', 'chữ ra']]),
    bay(['a folder without `__init__.py`', 'thư mục không có `__init__.py`'], 'It often works, because Python accepts such “namespace packages”. Then a test runner or a packaging tool overlooks the folder. Put the empty file there; it costs nothing.', 'Thường vẫn chạy, vì Python chấp nhận kiểu “namespace package” đó. Rồi tới lúc công cụ chạy test hoặc đóng gói bỏ sót thư mục. Cứ đặt tệp rỗng vào, không tốn gì.'),
  ],
  lab: { phut: 40, viec: [
    ['Turn the result of Lab 2.3 into a package `saomai` with `src` layout and the `pyproject.toml` from above. Save the eleven lines of Lab 1.5 as `day.txt` in the root of the project.', 'Biến kết quả của Lab 2.3 thành package `saomai` theo kiểu `src`, dùng `pyproject.toml` ở trên. Lưu mười một dòng của Lab 1.5 thành `day.txt` ở gốc dự án.'],
    ['`report.py` gets a function `report(text)` that **returns** the whole report as one text. `parsing.py` and `report.py` contain neither `open` nor `print`.', '`report.py` có hàm `report(text)` **trả về** cả báo cáo thành một chuỗi. `parsing.py` và `report.py` không có `open` cũng không có `print`.'],
    ['`__main__.py` reads the file named on the command line and prints the report. Read the whole file as one text: `with open(sys.argv[1], encoding="utf-8") as f:` and, indented, `text = f.read()`. `with` closes the file by itself; Chapter 5 explains it. Without a file name it prints a usage line and ends with exit code 1.', '`__main__.py` đọc tệp nêu trên dòng lệnh rồi in báo cáo. Đọc cả tệp thành một chuỗi: `with open(sys.argv[1], encoding="utf-8") as f:` và, thụt vào, `text = f.read()`. `with` tự đóng tệp khi xong; Chương 5 giải thích kỹ. Không có tên tệp thì in dòng cách dùng và kết thúc với mã thoát 1.'],
    ['Write a README of five lines: what it does, what it needs, how to start it. Then `uv sync` and start it with the command `saomai`.', 'Viết README năm dòng: nó làm gì, cần gì, chạy thế nào. Rồi `uv sync` và chạy bằng lệnh `saomai`.'],
  ], dat: ['`uv run saomai day.txt` prints the report below, and a classmate starts it with the README alone.', '`uv run saomai day.txt` in ra báo cáo bên dưới, và một bạn cùng lớp chỉ đọc README là chạy được.'],
  giai: [chay({ id: '2-4-lab', tep: { 'README.md': `
# saomai
Reads the day sheet of a driver and prints a report per city.
Needs: uv (https://docs.astral.sh/uv/).
Start: uv sync, then: uv run saomai day.txt
Rejected lines are listed with their line number and the reason.
`, 'pyproject.toml': `
[project]
name = "saomai"
version = "0.1.0"
readme = "README.md"
requires-python = ">=3.13"
dependencies = []

[project.scripts]
saomai = "saomai.__main__:main"

[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"
`, 'day.txt': TO_GHI, 'src/saomai/__init__.py': '# ⟦may stay empty|||để trống cũng được⟧', 'src/saomai/parsing.py': `
${DOC_TIEN}


${LY_DO}
`, 'src/saomai/report.py': `
from saomai.parsing import amount_of, problem


def report(text):
    seen, table, lines = [], {}, []
    for number, line in enumerate(text.splitlines(), start=1):
        if not line.strip():
            continue
        fields = [f.strip() for f in line.split(";")]
        reason = problem(fields, seen)
        if reason:
            lines.append(f"line {number:>2} rejected ({reason}): {line}")
            continue
        code, city, amount, state = fields
        seen.append(code.upper())
        city, state = city.upper(), state.lower()
        if city not in table:
            table[city] = [0, 0, 0]
        row = table[city]
        row[0] += 1
        row[1] += state == "late"
        if state != "cancelled":
            row[2] += amount_of(amount)
    lines.append(f"\\n{'City':<6}{'Orders':>7}{'Late':>6}{'Sum':>12}")
    for city, (orders, late, total) in sorted(table.items()):
        lines.append(f"{city:<6}{orders:>7}{late:>6}{total:>12,}")
    return "\\n".join(lines)
`, 'src/saomai/__main__.py': `
import sys

from saomai.report import report


def main():
    if len(sys.argv) != 2:
        sys.exit("usage: saomai FILE")
    with open(sys.argv[1], encoding="utf-8") as f:
        text = f.read()
    print(report(text))


if __name__ == "__main__":
    main()
` }, an: ['day.txt', 'src/saomai/__init__.py'], lenh: ['uv sync -q', 'uv run saomai day.txt', 'uv run saomai; echo "exit code $?"'], win: ['uv run saomai; echo $LASTEXITCODE'] })] },
  tu: [['package', 'A folder of modules with a common name.', 'Thư mục chứa các module dưới một tên chung.'], ['relative import', 'An import that begins with a dot: from the same package.', 'Import bắt đầu bằng dấu chấm: từ cùng package.', 'import tương đối'], ['src layout', 'The package lies in src/, not in the root.', 'Package nằm trong src/, không nằm ở gốc.'], ['entry point', 'The function that a command starts.', 'Hàm mà một lệnh sẽ gọi.', 'điểm vào'], ['pyproject.toml', 'Description of the project and its tools.', 'Tệp mô tả dự án và các công cụ của nó.']],
  chot: [['Start modules with `python -m package.module`.', 'Chạy module bằng `python -m package.module`.'], ['Relative imports only work inside a package.', 'Import tương đối chỉ chạy bên trong package.'], ['`src/` makes sure that you test what others install.', '`src/` bảo đảm bạn thử đúng thứ người khác cài.'], ['Decisions in the core, files and printing at the edge.', 'Quyết định nằm ở lõi, tệp và việc in nằm ở rìa.']],
  nguon: [['Python Packaging User Guide: src layout', ['Reasons for and against.', 'Lý do nên và không nên.'], 'https://packaging.python.org/en/latest/discussions/src-layout-vs-flat-layout/'], ['Writing your pyproject.toml', ['All fields explained.', 'Giải thích mọi trường.'], 'https://packaging.python.org/en/latest/guides/writing-pyproject-toml/']],
});

const B5 = bai({
  so: '2.5', slug: 'py-2-5-lab', ten: ['Lab: a price calculator with rules that change', 'Lab: bộ tính giá có luật hay đổi'],
  h2: ['The boss changes the discount on Friday; how many lines do you touch?', 'Thứ Sáu sếp đổi khuyến mãi; bạn phải sửa bao nhiêu dòng?'],
  moTa: 'Lab chương 2: viết bộ tính giá mà mỗi luật là một hàm, các luật nằm trong một danh sách, có phần giải thích giá, chia thành module, tự kiểm bằng assert, và đổi luật mà không sửa lõi.',
  lead: ['Prices change more often than programs. In this lab each rule is a function, the rules stand in a list, and the calculator does not know any of them. That is a real design used in shops, insurance and payroll. Time: 60 minutes.', 'Giá thay đổi thường xuyên hơn chương trình. Trong lab này mỗi luật là một hàm, các luật nằm trong một danh sách, và bộ tính giá không biết luật nào cả. Đây là cách thiết kế thật, dùng trong cửa hàng, bảo hiểm và tính lương. Thời gian: 60 phút.'],
  khoi: [
    h('The rules', 'Các luật'),
    ul(['Base price: 15,000 plus 4,000 per started kg.', 'Giá gốc: 15.000 cộng 4.000 cho mỗi kg, phần lẻ tính tròn lên.'], ['More than 20 km: 1,000 for each km beyond 20.', 'Trên 20 km: 1.000 cho mỗi km vượt quá 20.'], ['Express: the price so far times 1.5.', 'Giao nhanh: giá tới lúc đó nhân 1,5.'], ['Regular customer (10 orders or more): 10% off, at most 20,000.', 'Khách quen (từ 10 đơn): giảm 10%, tối đa 20.000.'], ['The result is rounded up to full thousands.', 'Kết quả làm tròn lên hàng nghìn.']),
    h('The task', 'Đề bài'),
    ol(['Every rule is a function `rule(order, price)` that returns the **new** price. An order is a dict: `{"kg": 2.3, "km": 25, "express": True, "orders_before": 12}`.', 'Mỗi luật là một hàm `rule(order, price)` trả về giá **mới**. Đơn hàng là một dict: `{"kg": 2.3, "km": 25, "express": True, "orders_before": 12}`.'],
      ['`quote(order, rules)` runs through the rules in their order and returns the price and a list of steps `(name of the rule, change)`, only for rules that changed something.', '`quote(order, rules)` chạy lần lượt các luật và trả về giá cùng danh sách bước `(tên luật, thay đổi)`, chỉ gồm những luật có làm thay đổi.'],
      ['Missing keys have sensible defaults: 0 km, not express, 0 orders before.', 'Thiếu khoá thì có mặc định hợp lý: 0 km, không giao nhanh, 0 đơn trước đó.'],
      ['The rules live in `rules.py`, `quote` in `pricing.py`, and `pricing.py` does not import `rules.py`.', 'Các luật nằm trong `rules.py`, `quote` nằm trong `pricing.py`, và `pricing.py` không import `rules.py`.'],
      ['The Friday test: add “rainy day: plus 5,000” without touching `pricing.py`.', 'Phép thử thứ Sáu: thêm luật “ngày mưa: cộng 5.000” mà không đụng vào `pricing.py`.']),
    o('Hint: a function knows its own name, `f.__name__`. And `math.ceil(2.3)` is 3. Money stays an `int`: for the factor 1.5 use `price * 3 // 2`.', 'Gợi ý: hàm biết tên của chính nó, `f.__name__`. Và `math.ceil(2.3)` là 3. Tiền giữ nguyên kiểu `int`: hệ số 1,5 thì viết `price * 3 // 2`.'),
    p('Check yourself with these five orders. Your `rules.py` should do it with `assert` (Lesson 2.3).', 'Tự chấm bằng năm đơn này. `rules.py` của bạn nên tự kiểm chúng bằng `assert` (Bài 2.3).'),
    bang([['Order', 'Đơn hàng'], ['Price', 'Giá'], ['Why', 'Vì sao']], ['`{"kg": 2.3}`', '27,000', ['3 started kg', '3 kg tính tròn lên']], ['`{"kg": 2.3, "km": 25}`', '32,000', ['5 km beyond 20', 'quá 20 km là 5 km']], ['`{"kg": 1, "express": True}`', '29,000', ['19,000 × 1.5 = 28,500, rounded up', '19.000 × 1,5 = 28.500, làm tròn lên']], ['`{"kg": 60, "km": 20, "orders_before": 10}`', '235,000', ['10% would be 25,500, the limit is 20,000', '10% là 25.500, nhưng tối đa 20.000']], ['`{"kg": 2.3, "km": 25, "express": True, "orders_before": 12}`', '44,000', ['48,000 − 4,800 = 43,200, rounded up', '48.000 − 4.800 = 43.200, làm tròn lên']], [['the first order on a rainy day', 'đơn đầu tiên vào ngày mưa'], '32,000', ['before rounding: 27,000 + 5,000', 'trước khi làm tròn: 27.000 + 5.000']]),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['The prices of all five test orders are right', 'Giá của cả năm đơn thử đều đúng'], '4'], [['The steps explain the price: all changes added up give the result', 'Các bước giải thích được giá: cộng mọi thay đổi bằng kết quả'], '2'], [['A new rule needs one function and one entry in the list', 'Thêm luật mới chỉ cần một hàm và một mục trong danh sách'], '2'], [['No function changes the order', 'Không hàm nào sửa đơn hàng'], '1'], [['`python3 rules.py` runs the checks, an import prints nothing', '`python3 rules.py` chạy các phép kiểm, còn import thì không in gì'], '1']),
    giai(chay({ id: '2-5-lab', tep: { 'pricing.py': `
def quote(order, rules):
    """⟦Run all rules in order. Returns (price, [(rule name, change), ...]).|||Chạy lần lượt mọi luật. Trả về (giá, [(tên luật, thay đổi), ...]).⟧"""
    price, steps = 0, []
    for rule in rules:
        new = rule(order, price)
        if new != price:
            steps.append((rule.__name__, new - price))
        price = new
    return price, steps
`, 'rules.py': `
import math

from pricing import quote


def base(order, price):
    return price + 15_000 + math.ceil(order["kg"]) * 4_000


def distance(order, price):
    return price + max(0, order.get("km", 0) - 20) * 1_000


def express(order, price):
    return price * 3 // 2 if order.get("express") else price


def regular_customer(order, price):
    if order.get("orders_before", 0) < 10:
        return price
    return price - min(price // 10, 20_000)


def round_up(order, price):
    return math.ceil(price / 1_000) * 1_000


RULES = [base, distance, express, regular_customer, round_up]


if __name__ == "__main__":
    tests = [
        ({"kg": 2.3}, 27_000),
        ({"kg": 2.3, "km": 25}, 32_000),
        ({"kg": 1, "express": True}, 29_000),
        ({"kg": 60, "km": 20, "orders_before": 10}, 235_000),
        ({"kg": 2.3, "km": 25, "express": True, "orders_before": 12}, 44_000),
    ]
    for order, expected in tests:
        price, steps = quote(order, RULES)
        assert price == expected, (order, price, expected)
        assert sum(change for _, change in steps) == price
        print(f"{price:>8,}", steps)

    def rainy_day(order, price):
        return price + 5_000

    friday = [*RULES[:-1], rainy_day, RULES[-1]]
    print("Friday:", quote({"kg": 2.3}, friday)[0])
` }, lenh: 'python3 rules.py' }),
    p('Why does the round-up come last, and the rainy day before it? The order of the list is part of the rules. Change it and compare the results: business people often do not notice that “10% off” and “plus 5,000” depend on the order.', 'Vì sao làm tròn đứng cuối, còn ngày mưa đứng trước nó? Thứ tự trong danh sách là một phần của luật. Hãy đổi thử rồi so kết quả: người làm kinh doanh thường không để ý rằng “giảm 10%” và “cộng 5.000” phụ thuộc thứ tự.')),
  ],
  chot: [['Rules as functions in a list: new behaviour without touching the core.', 'Luật là các hàm nằm trong danh sách: thêm cách tính mới mà không đụng lõi.'], ['A price that can explain itself saves many phone calls.', 'Một mức giá tự giải thích được sẽ đỡ rất nhiều cuộc gọi.']],
});

const B6 = quiz({
  so: '2.6', slug: 'py-2-6-quiz', ten: ['Chapter 2 quiz', 'Kiểm tra Chương 2'],
  moTa: '10 câu về hàm và module: quên return, đối số theo tên, dấu sao, mặc định là list, UnboundLocalError, closure trong vòng lặp, __name__, tệp che thư viện, import tương đối, src layout.',
  lead: ['Ten situations about functions, names and modules.', 'Mười tình huống về hàm, tên và module.'],
  tuKiem: [['I can say what a function returns that has no return.', 'Tôi nói được hàm không có return thì trả về gì.'], ['I never write a list as default value, and I know why.', 'Tôi không bao giờ để list làm giá trị mặc định, và biết vì sao.'], ['I can name four causes of ModuleNotFoundError.', 'Tôi kể được bốn nguyên nhân của ModuleNotFoundError.'], ['I start modules of a package with python -m.', 'Tôi chạy module trong package bằng python -m.']],
  vt: [0, 2, 1, 3, 2, 0, 3, 1, 0, 2],
  cau: [
    [['total = add_tax(100) and then total is None. The function prints 110. What is wrong?', 'total = add_tax(100) rồi total là None. Hàm có in ra 110. Sai ở đâu?'], [['The function prints the result, but does not return it', 'Hàm in kết quả ra nhưng không return'], ['The function was called before its def line had been run', 'Hàm được gọi trước khi dòng def của nó được chạy'], ['110 is a float and cannot be stored', '110 là float nên không lưu được'], ['total is a reserved word', 'total là từ khoá']], ['print shows something to a human, return gives it to the program. Without return the caller gets None.', 'print là cho người xem, return là đưa cho chương trình. Không có return thì nơi gọi nhận None.']],
    [['def ship(order, *, express=False). Which call is right?', 'def ship(order, *, express=False). Lời gọi nào đúng?'], ['ship(o, express=True)', 'ship(o, True)', 'ship(o, *True)', 'ship(express=True, o)'], ['Everything behind the star must be named. The last form fails as well: positional arguments stand before named ones.', 'Mọi thứ sau dấu sao phải ghi tên. Dạng cuối cũng lỗi: đối số theo vị trí phải đứng trước đối số theo tên.']],
    [['day = [30, 7, 44]; max(*day) does what?', 'day = [30, 7, 44]; max(*day) làm gì?'], [['It calls max(30, 7, 44)', 'Gọi max(30, 7, 44)'], ['It calls max with one list', 'Gọi max với một list'], ['It multiplies the numbers', 'Nhân các số với nhau'], ['It changes the list', 'Sửa list']], ['In a call the star spreads the list into single arguments. max(day) without the star works, too, because max also accepts one iterable.', 'Trong lời gọi, dấu sao rải list thành từng đối số. max(day) không sao cũng chạy, vì max còn nhận một dãy.']],
    [['def add(x, seen=[]): seen.append(x); return seen. What does the second call add(2) return after add(1)?', 'def add(x, seen=[]): seen.append(x); return seen. Gọi add(1) rồi add(2), lần hai trả về gì?'], ['[1, 2]', '[2]', '[1]', ['A TypeError', 'Một TypeError']], ['The list is created once, when the def line runs, and is shared by all calls without the second argument. Use None and create the list inside.', 'List chỉ được tạo một lần, lúc dòng def chạy, và mọi lần gọi không kèm đối số hai đều dùng chung. Hãy dùng None rồi tạo list bên trong.']],
    [['A function contains count = count + 1, and count exists outside. What happens at the call?', 'Trong hàm có count = count + 1, và count có ở bên ngoài. Gọi thì sao?'], [['UnboundLocalError', 'UnboundLocalError'], ['The outer count grows by 1', 'count bên ngoài tăng 1'], ['A local copy starts with the outer value', 'Một bản cục bộ bắt đầu từ giá trị bên ngoài'], ['count becomes None', 'count thành None']], ['The assignment makes count local in the whole function, so the right side reads a name that has no value yet.', 'Phép gán biến count thành cục bộ trong cả hàm, nên vế phải đọc một cái tên chưa có giá trị.']],
    [['fs = [lambda: i for i in range(3)]. What does [f() for f in fs] give?', 'fs = [lambda: i for i in range(3)]. [f() for f in fs] cho ra gì?'], ['[2, 2, 2]', '[0, 1, 2]', '[3, 3, 3]', '[0, 0, 0]'], ['All lambdas look at the same variable i, and its last value was 2. lambda i=i: i stores the value of the moment.', 'Mọi lambda cùng nhìn vào một biến i, và giá trị cuối của nó là 2. lambda i=i: i thì giữ giá trị ngay lúc đó.']],
    [['What does the line if __name__ == "__main__": achieve?', 'Dòng if __name__ == "__main__": để làm gì?'], [['The block runs only when the file is started, not when it is imported', 'Khối chỉ chạy khi tệp được khởi động, không chạy khi bị import'], ['The block runs before everything else in the file, also when it is imported', 'Khối chạy trước mọi thứ khác trong tệp, kể cả khi tệp bị import'], ['Without it Python cannot start a file at all', 'Không có nó thì Python không chạy được tệp'], ['It protects the file from being changed', 'Nó bảo vệ tệp khỏi bị sửa']], ['A file can be program and library at the same time. Without the line, an import would run your tests or start your job.', 'Một tệp có thể vừa là chương trình vừa là thư viện. Thiếu dòng này thì import sẽ chạy luôn phần thử hoặc khởi động công việc của bạn.']],
    [['import email fails strangely, although email belongs to the standard library. What do you look for first?', 'import email lỗi kỳ lạ, dù email có trong thư viện chuẩn. Bạn tìm gì trước?'], [['A file email.py in the folder of the script', 'Một tệp email.py trong thư mục của script'], ['A missing internet connection', 'Mất kết nối mạng'], ['A newer version of email on PyPI that must be installed', 'Một bản email mới hơn trên PyPI cần được cài vào'], ['Too little memory', 'Thiếu bộ nhớ']], ['The folder of the script is searched before the standard library. The same happens with random.py, json.py, test.py.', 'Thư mục của script được tìm trước thư viện chuẩn. random.py, json.py, test.py cũng gặp y như vậy.']],
    [['python3 saomai/report.py says “attempted relative import with no known parent package”. What helps?', 'python3 saomai/report.py báo “attempted relative import with no known parent package”. Làm gì?'], ['python3 -m saomai.report', ['Install the package “parent”', 'Cài gói “parent”'], ['Add a second dot to the import', 'Thêm một dấu chấm vào import'], 'python3 -I saomai/report.py'], ['Started as a file, the module does not know that it belongs to a package. With -m it is found by name, and the dot has a meaning.', 'Khởi động như một tệp thì module không biết mình thuộc package nào. Có -m thì nó được tìm theo tên, và dấu chấm mới có nghĩa.']],
    [['Why do many projects put the package into src/?', 'Vì sao nhiều dự án đặt package trong src/?'], [['So that tests use the installed package, as the users will', 'Để test dùng đúng package đã cài, như người dùng sẽ dùng'], ['Because Python only searches for packages in a folder named src/', 'Vì Python chỉ tìm package trong thư mục nào có tên là src/'], ['Because it makes the program faster', 'Vì chương trình chạy nhanh hơn'], ['Because git ignores all other folders', 'Vì git bỏ qua mọi thư mục khác']], ['Without src the project folder itself is importable, and a file that was forgotten in the package is noticed only at the customer.', 'Không có src thì import được thẳng từ thư mục dự án, và tệp bị quên không đóng gói chỉ lộ ra ở máy khách.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
