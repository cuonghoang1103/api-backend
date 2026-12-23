/** 2.1 — hàm và tham số. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Which call works, and what comes back?', 'Lời gọi nào chạy, và trả về gì?'], kho: 'EASY', phut: 7,
  mo: ['Read the definitions, then decide for each call.', 'Đọc các định nghĩa rồi xét từng lời gọi.'],
  chuanBi: 'def fee(kg, per_kg=4, *, express=False):\n    price = 15 + kg * per_kg\n    return price * 2 if express else price\n\n\ndef note(text):\n    text = text + "!"\n\n\ndef both(*args, **kwargs):\n    return args, kwargs\n',
  cau: [
    ['fee(2)', ['15 + 2 * 4.', '15 + 2 * 4.']],
    ['fee(per_kg=1, kg=5)', ['Named arguments may stand in any order.', 'Ghi tên thì thứ tự nào cũng được.']],
    ['fee(2, 4, True)', ['`express` stands behind the star and must be named.', '`express` nằm sau dấu sao nên phải ghi tên.']],
    ['fee(2, express=True)', ['Twice 23.', 'Hai lần 23.']],
    ['note("hi") is None', ['Without `return` the result is None.', 'Không có `return` thì kết quả là None.']],
    ['both(1, 2, a=3)', ['Positions go into a tuple, names into a dict.', 'Vị trí vào tuple, tên vào dict.']],
    ['both(*[1, 2])', ['In the call the star spreads the list.', 'Trong lời gọi, dấu sao rải list ra.']],
  ],
  goiY: [['A star alone in the parameter list: everything behind it needs its name.', 'Dấu sao đứng một mình trong danh sách tham số: mọi thứ sau nó phải ghi tên.'], ['An empty dict is shown as `{}`.', 'Dict rỗng hiện là `{}`.']],
  loi: [['Overlooking that `note` returns nothing.', 'Không để ý `note` chẳng trả về gì.'], ['Answering `([1, 2], {})` for the last line.', 'Trả lời `([1, 2], {})` cho dòng cuối.']],
  kn: ['parameters', 'keyword-only', '*args'],
});

const D2 = ham({
  ten: ['A function with sensible defaults', 'Hàm có mặc định hợp lý'], kho: 'EASY', phut: 10,
  mo: ['Many places in the program show amounts. One function with good defaults keeps them all alike.', 'Nhiều chỗ trong chương trình hiện số tiền. Một hàm có mặc định tốt sẽ giữ cho tất cả giống nhau.'],
  yeu: [['`money(amount, currency="VND", *, sign=False)` returns `45,000 VND`.', '`money(amount, currency="VND", *, sign=False)` trả về `45,000 VND`.'], ['Another currency can be given by position or by name: `money(12, "USD")` → `12 USD`.', 'Loại tiền khác truyền theo vị trí hay theo tên đều được: `money(12, "USD")` → `12 USD`.'], ['`sign=True` puts a `+` in front of positive amounts; 0 and negative amounts stay as they are.', '`sign=True` thêm dấu `+` trước số dương; số 0 và số âm giữ nguyên.'], ['`sign` can only be given by name.', '`sign` chỉ được truyền bằng tên.']],
  dau: `def money(amount, currency, sign):
    print(f"{amount} {currency}")
`,
  giai: `def money(amount, currency="VND", *, sign=False):
    plus = "+" if sign and amount > 0 else ""
    return f"{plus}{amount:,} {currency}"
`,
  ca: [['money(45000)', null, { mong: "'45,000 VND'" }], ['[money(12, "USD"), money(1200, currency="USD")]', null], ['[money(5000, sign=True), money(-5000, sign=True), money(-5000)]', ['with sign', 'có dấu']], ['money(0, sign=True)', ['zero has no sign', 'số 0 không có dấu']], ['money(1, "VND", True)', ['sign without its name', 'truyền sign không kèm tên'], { nem: 'TypeError' }]],
  an: 2,
  goiY: [['The star stands alone between `currency` and `sign`.', 'Dấu sao đứng một mình giữa `currency` và `sign`.'], ['Return the text; do not print it.', 'Trả về chuỗi, đừng in ra.']],
  loi: [['`print` instead of `return`: the caller gets None.', 'Dùng `print` thay vì `return`: nơi gọi nhận None.'], ['The format `{amount:+,}` also puts a plus in front of 0.', 'Định dạng `{amount:+,}` thêm cả dấu cộng trước số 0.']],
  gt: ['`money(1, "VND", True)` would run without the star, and nobody could see what `True` means. The star makes the call explain itself.', 'Không có dấu sao thì `money(1, "VND", True)` vẫn chạy, và không ai đoán được `True` nghĩa là gì. Dấu sao buộc lời gọi phải tự giải thích.'],
  kn: ['default values', 'keyword-only', 'return'],
  sai: [['+ cả số 0', `def money(amount, currency="VND", *, sign=False):\n    return f"{amount:+,} {currency}" if sign else f"{amount:,} {currency}"\n`], ['quên dấu sao', `def money(amount, currency="VND", sign=False):\n    return f"{'+' if sign and amount > 0 else ''}{amount:,} {currency}"\n`], ['in ra', `def money(amount, currency="VND", *, sign=False):\n    print(f"{'+' if sign and amount > 0 else ''}{amount:,} {currency}")\n`]],
  dung: [['format', `def money(amount, currency="VND", *, sign=False):\n    text = format(amount, ",")\n    if sign and amount > 0:\n        text = "+" + text\n    return " ".join([text, currency])\n`]],
});

const D3 = ham({
  ten: ['Pass functions around: a small rule engine', 'Truyền hàm qua lại: bộ luật nhỏ'], kho: 'MEDIUM', phut: 15,
  mo: ['An order has to pass several checks. New checks come every month, so the checks are functions in a list.', 'Một đơn hàng phải qua vài phép kiểm. Tháng nào cũng có phép kiểm mới, nên các phép kiểm là những hàm nằm trong một list.'],
  yeu: [['A check is a function that receives the order and returns an error text, or `None` if everything is fine.', 'Mỗi phép kiểm là một hàm nhận đơn hàng và trả về chuỗi báo lỗi, hoặc `None` nếu ổn.'], ['`first_problem(order, checks)` returns the text of the first check that complains, or `None`. Later checks are not called any more.', '`first_problem(order, checks)` trả về chuỗi của phép kiểm đầu tiên báo lỗi, hoặc `None`. Các phép kiểm sau không được gọi nữa.'], ['`max_weight(limit)` **returns a check**: `too heavy: 45 kg` if `order["kg"]` is greater than `limit`.', '`max_weight(limit)` **trả về một phép kiểm**: `too heavy: 45 kg` nếu `order["kg"]` lớn hơn `limit`.']],
  dau: `def first_problem(order, checks):
    return None


def max_weight(limit):
    return None
`,
  giai: `def first_problem(order, checks):
    for check in checks:
        # no parentheses in the list, here we call it
        problem = check(order)
        if problem is not None:
            return problem
    return None


def max_weight(limit):
    def check(order):                     # remembers limit
        if order["kg"] > limit:
            return f"too heavy: {order['kg']} kg"
        return None
    return check
`,
  ca: [['first_problem({"kg": 45}, [max_weight(40)])', null, { mong: "'too heavy: 45 kg'" }], ['[first_problem({"kg": 40}, [max_weight(40)]), first_problem({"kg": 5}, [])]', ['fine, and no checks', 'ổn, và không có phép kiểm nào']], ['first_problem({}, [lambda o: None, lambda o: "no city", lambda o: "second"])', ['the first complaint counts', 'lấy lỗi đầu tiên']], ['(first_problem({}, [a, b]), seen)', ['later checks are not called', 'phép kiểm sau không được gọi'], { truoc: 'seen = []\ndef a(o):\n    seen.append("a")\n    return "stop"\ndef b(o):\n    seen.append("b")\n' }], ['[first_problem({"kg": 15}, [small]), first_problem({"kg": 25}, [small]), first_problem({"kg": 5}, [big])]', ['two limits at the same time', 'hai giới hạn cùng lúc'], { truoc: 'small = max_weight(20)\nbig = max_weight(10)' }]],
  an: 2,
  goiY: [['`max_weight(40)` must give back something that can be called with an order.', '`max_weight(40)` phải trả về một thứ gọi được với đơn hàng.'], ['Define a function inside the function and return it without parentheses.', 'Định nghĩa một hàm bên trong hàm rồi trả nó ra, không kèm ngoặc.']],
  loi: [['`[check(order) for check in checks]` calls all checks, also after a hit.', '`[check(order) for check in checks]` gọi mọi phép kiểm, kể cả khi đã có lỗi.'], ['`return check(order)` in `max_weight`: there is no order yet.', '`return check(order)` trong `max_weight`: lúc đó chưa có đơn hàng nào.']],
  gt: ['Whoever adds a rule writes one function and one entry in a list. The loop never changes. Chapter 2 ends with a lab that builds a price calculator in the same way.', 'Ai thêm luật thì viết một hàm và thêm một mục vào list. Vòng lặp không bao giờ đổi. Cuối Chương 2 có bài lab dựng bộ tính giá theo đúng cách này.'],
  kn: ['functions as values', 'closure'],
  sai: [['gọi hết rồi mới chọn', `def first_problem(o, cs):\n    ps = [c(o) for c in cs]\n    return next((p for p in ps if p is not None), None)\n\ndef max_weight(limit):\n    return lambda o: f"too heavy: {o['kg']} kg" if o["kg"] > limit else None\n`], ['>=', `def first_problem(o, cs):\n    for c in cs:\n        p = c(o)\n        if p: return p\n\ndef max_weight(limit):\n    return lambda o: f"too heavy: {o['kg']} kg" if o["kg"] >= limit else None\n`], ['limit toàn cục', `LIMIT = 0\n\ndef first_problem(o, cs):\n    for c in cs:\n        p = c(o)\n        if p: return p\n\ndef max_weight(limit):\n    global LIMIT\n    LIMIT = limit\n    return lambda o: f"too heavy: {o['kg']} kg" if o["kg"] > LIMIT else None\n`], ['trả lỗi cuối', `def first_problem(o, cs):\n    r = None\n    for c in cs:\n        p = c(o)\n        if p: r = p\n    return r\n\ndef max_weight(limit):\n    return lambda o: f"too heavy: {o['kg']} kg" if o["kg"] > limit else None\n`]],
  dung: [['generator và partial', `from functools import partial\n\n\ndef first_problem(order, checks):\n    return next((p for p in (c(order) for c in checks) if p), None)\n\n\ndef _heavy(limit, order):\n    return f"too heavy: {order['kg']} kg" if order["kg"] > limit else None\n\n\ndef max_weight(limit):\n    return partial(_heavy, limit)\n`]],
});

export default modun('py-2-1-ham', '2.1 Functions and arguments', [D1, D2, D3]);
