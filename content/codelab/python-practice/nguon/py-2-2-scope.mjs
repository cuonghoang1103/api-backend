/** 2.2 — phạm vi biến, mặc định dùng chung, closure. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Which name is meant?', 'Đang nói tới cái tên nào?'], kho: 'EASY', phut: 8,
  mo: ['The lines run one after the other, and some functions remember something.', 'Các dòng chạy lần lượt, và vài hàm có nhớ chuyện cũ.'],
  chuanBi: 'rate = 4\n\n\ndef change():\n    rate = 9\n    return rate\n\n\ndef broken():\n    print(rate)\n    rate = 1\n\n\ndef add(x, seen=[]):\n    seen.append(x)\n    return seen\n\n\nfs = [lambda: i for i in range(3)]\n',
  cau: [
    ['change()', ['Inside, `rate` is a new local name.', 'Bên trong, `rate` là một tên cục bộ mới.']],
    ['rate', ['The global name is untouched.', 'Tên toàn tệp vẫn nguyên.']],
    ['broken()', ['The assignment further down makes `rate` local in the whole function.', 'Phép gán phía dưới biến `rate` thành cục bộ trong cả hàm.']],
    ['add(1)', ['The default list is empty at first.', 'Lúc đầu list mặc định rỗng.']],
    ['add(2)', ['The same list again: the default value was created only once.', 'Vẫn là list đó: giá trị mặc định chỉ được tạo một lần.']],
    ['add(3, [])', ['A list of its own is passed here.', 'Lần này có đưa vào một list riêng.']],
    ['[f() for f in fs]', ['All three look at the same `i`, whose last value is 2.', 'Cả ba cùng nhìn vào một `i`, giá trị cuối là 2.']],
  ],
  goiY: [['Does the function contain an assignment to the name?', 'Trong hàm có phép gán cho cái tên đó không?'], ['When was the default value created?', 'Giá trị mặc định được tạo lúc nào?']],
  loi: [['Answering `NameError`: the exact name is longer.', 'Trả lời `NameError`: tên đầy đủ dài hơn.'], ['Assuming a fresh list for each call.', 'Tưởng mỗi lần gọi có list mới.']],
  kn: ['scope', 'UnboundLocalError', 'mutable default'],
});

const D2 = ham({
  ten: ['Repair the shared basket', 'Sửa cái giỏ bị dùng chung'], kho: 'EASY', phut: 10,
  mo: ['Customers of the web shop complain that other people’s goods are in their basket. The function below is to blame.', 'Khách của cửa hàng web kêu rằng trong giỏ của họ có hàng của người khác. Thủ phạm là hàm dưới đây.'],
  yeu: [['`add_item(item, basket)` without a basket starts a new, empty one each time.', '`add_item(item, basket)` nếu không đưa giỏ thì mỗi lần bắt đầu một giỏ mới, rỗng.'], ['A basket that is passed is changed and returned, also when it is still empty.', 'Giỏ được đưa vào thì được sửa và trả về, kể cả khi nó đang rỗng.'], ['Each entry is a dict `{"item": …, "options": …}`; `options` may be left out and is then an empty dict of its own.', 'Mỗi mục là một dict `{"item": …, "options": …}`; `options` có thể bỏ trống và khi đó là một dict rỗng riêng.']],
  dau: `def add_item(item, basket=[], options={}):
    basket.append({"item": item, "options": options})
    return basket
`,
  giai: `def add_item(item, basket=None, options=None):
    # not "if not basket": an empty basket of the caller must be used
    if basket is None:
        basket = []
    if options is None:
        options = {}
    basket.append({"item": item, "options": options})
    return basket
`,
  ca: [['[len(add_item("tea")), len(add_item("cake"))]', ['two customers', 'hai khách'], { mong: '[1, 1]' }], ['add_item("ink", [{"item": "pen", "options": {}}], {"colour": "blue"})', ['a basket and options are given', 'có đưa giỏ và options']], ['(add_item("tea", mine) is mine, mine)', ['the empty basket of the caller', 'giỏ rỗng của nơi gọi'], { truoc: 'mine = []' }], ['(a, b)', ['options do not leak', 'options không lẫn nhau'], { truoc: 'a = add_item("tea")\na[0]["options"]["sugar"] = True\nb = add_item("tea")' }]],
  an: 2,
  goiY: [['Defaults that can change become `None`.', 'Mặc định nào sửa được thì đổi thành `None`.'], ['There are two changeable defaults in this function.', 'Trong hàm này có tới hai mặc định sửa được.']],
  loi: [['`basket = basket or []`: an empty basket that was passed is replaced by a new one.', '`basket = basket or []`: giỏ rỗng do nơi gọi đưa vào bị thay bằng giỏ mới.'], ['Repairing only the list and forgetting the dict.', 'Chỉ sửa list mà quên dict.']],
  gt: ['`None` is a safe default, because it cannot be changed. The real start value is created inside, for each call anew.', '`None` là mặc định an toàn vì không sửa được. Giá trị khởi đầu thật được tạo bên trong, mỗi lần gọi một cái mới.'],
  kn: ['mutable default', 'None'],
  sai: [['or []', `def add_item(item, basket=None, options=None):\n    basket = basket or []\n    basket.append({"item": item, "options": options or {}})\n    return basket\n`], ['quên options', `def add_item(item, basket=None, options={}):\n    if basket is None:\n        basket = []\n    basket.append({"item": item, "options": options})\n    return basket\n`], ['luôn chép giỏ', `def add_item(item, basket=None, options=None):\n    basket = list(basket or [])\n    basket.append({"item": item, "options": {} if options is None else options})\n    return basket\n`]],
  dung: [['biểu thức điều kiện', `def add_item(item, basket=None, options=None):\n    basket = [] if basket is None else basket\n    basket += [{"item": item, "options": {} if options is None else options}]\n    return basket\n`]],
});

const D3 = ham({
  ten: ['A counter that nobody can disturb', 'Bộ đếm không ai phá được'], kho: 'MEDIUM', phut: 15,
  mo: ['Order numbers must be consecutive. A global variable works until two shops run in one program. Give each shop its own generator of numbers.', 'Số đơn phải liên tục. Biến toàn cục thì chạy được cho tới khi hai cửa hàng nằm trong một chương trình. Hãy cho mỗi cửa hàng một bộ cấp số riêng.'],
  yeu: [['`make_numbers(prefix, start=1)` returns a function without parameters.', '`make_numbers(prefix, start=1)` trả về một hàm không tham số.'], ['Each call of it gives the next number: `SM-001`, `SM-002`, … (at least three digits).', 'Mỗi lần gọi hàm đó cho số tiếp theo: `SM-001`, `SM-002`, … (ít nhất ba chữ số).'], ['Two generators do not influence each other, and there is no `global` in the source.', 'Hai bộ cấp số không ảnh hưởng nhau, và trong mã không có `global`.']],
  dau: `n = 0


def make_numbers(prefix, start=1):
    def next_number():
        global n
        n += 1
        return f"{prefix}-{n}"
    return next_number
`,
  giai: `def make_numbers(prefix, start=1):
    n = start - 1

    def next_number():
        nonlocal n                 # the n of make_numbers, one for each generator
        n += 1
        return f"{prefix}-{n:03}"

    return next_number
`,
  ca: [['[f(), f(), f()]', null, { truoc: 'f = make_numbers("SM")', mong: "['SM-001', 'SM-002', 'SM-003']" }], ['[a(), a(), b(), a(), b()]', ['two shops', 'hai cửa hàng'], { truoc: 'a = make_numbers("HN")\nb = make_numbers("DN")' }], ['[f(), f()]', ['another start', 'bắt đầu từ số khác'], { truoc: 'f = make_numbers("SM", start=99)' }], ['[f(), f()]', ['more than three digits', 'hơn ba chữ số'], { truoc: 'f = make_numbers("X", 999)' }]],
  an: 2,
  ma: { cam: ['node:Global'] },
  goiY: [['The variable must live in `make_numbers`, not outside.', 'Biến phải nằm trong `make_numbers`, không nằm ngoài.'], ['To change it from the inner function you need `nonlocal`.', 'Muốn sửa nó từ hàm bên trong thì cần `nonlocal`.']],
  loi: [['`n += 1` without `nonlocal`: UnboundLocalError.', '`n += 1` mà thiếu `nonlocal`: UnboundLocalError.'], ['Returning `next_number()` instead of `next_number`.', 'Trả về `next_number()` thay vì `next_number`.']],
  gt: ['Every call of `make_numbers` creates a new `n`, and the inner function keeps it alive. A class with one attribute would do the same; for one method a closure is shorter.', 'Mỗi lần gọi `make_numbers` tạo ra một `n` mới, và hàm bên trong giữ cho nó sống. Một class có một thuộc tính cũng làm được; chỉ có một phương thức thì closure ngắn hơn.'],
  kn: ['closure', 'nonlocal'],
  sai: [['list dùng chung', `box = [0]\n\ndef make_numbers(prefix, start=1):\n    box[0] = start - 1\n    def f():\n        box[0] += 1\n        return f"{prefix}-{box[0]:03}"\n    return f\n`], ['bỏ qua start', `def make_numbers(prefix, start=1):\n    n = 0\n    def f():\n        nonlocal n\n        n += 1\n        return f"{prefix}-{n:03}"\n    return f\n`], ['cắt còn ba chữ số', `def make_numbers(prefix, start=1):\n    n = start - 1\n    def f():\n        nonlocal n\n        n += 1\n        return f"{prefix}-{str(n).zfill(3)[-3:]}"\n    return f\n`]],
  dung: [['itertools.count', `from itertools import count\n\n\ndef make_numbers(prefix, start=1):\n    numbers = count(start)\n    return lambda: f"{prefix}-{str(next(numbers)).zfill(3)}"\n`]],
});

export default modun('py-2-2-scope', '2.2 Scope and default values', [D1, D2, D3]);
