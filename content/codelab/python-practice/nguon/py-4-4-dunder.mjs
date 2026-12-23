/** 4.4 — dunder method. */
import { ham, modun } from './_py.mjs';

const VER = `class Version:
    def __init__(self, text):
        self.parts = tuple(int(p) for p in text.split("."))

    def __repr__(self):
        return f"Version({'.'.join(str(p) for p in self.parts)!r})"

    def _key(self):
        """1.0 and 1 are the same version, so zeros at the end do not count"""
        parts = list(self.parts)
        while parts and parts[-1] == 0:
            parts.pop()
        return tuple(parts)

    def __eq__(self, other):
        return isinstance(other, Version) and self._key() == other._key()

    def __hash__(self):
        return hash(self._key())         # equal objects, equal hashes

    def __lt__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self._key() < other._key()
`;
const D1 = ham({
  ten: ['Is 1.10 newer than 1.9?', '1.10 có mới hơn 1.9 không?'], kho: 'MEDIUM', phut: 18,
  mo: ['As texts, `"1.10"` is smaller than `"1.9"`, and an updater that compares texts installs the old version. Give version numbers the behaviour that people expect.', 'So như chuỗi thì `"1.10"` nhỏ hơn `"1.9"`, và trình cập nhật so chuỗi sẽ cài nhầm bản cũ. Hãy cho số phiên bản cách cư xử mà mọi người mong đợi.'],
  yeu: [['`Version("1.10")` works with `<`, `==`, `sorted` and `max`; the parts are compared as numbers.', '`Version("1.10")` dùng được với `<`, `==`, `sorted` và `max`; các phần so như con số.'], ['Zeros at the end do not matter: `Version("1.0") == Version("1")`. Equal versions are one entry in a set.', 'Số 0 ở cuối không quan trọng: `Version("1.0") == Version("1")`. Hai phiên bản bằng nhau chỉ là một phần tử trong set.'], ['The prompt shows `Version(\'1.10\')`, with the text as it was written.', 'Dấu nhắc hiện `Version(\'1.10\')`, đúng như lúc viết vào.'], ['Compared with something else, `==` is `False` and `<` is a `TypeError`.', 'So với thứ khác thì `==` là `False` còn `<` là `TypeError`.']],
  dau: `class Version:
    def __init__(self, text):
        self.text = text

    def __eq__(self, other):
        return self.text == other.text

    def __lt__(self, other):
        return self.text < other.text
`,
  giai: VER,
  ca: [['[Version("1.9") < Version("1.10"), Version("2.0") < Version("1.10")]', null, { mong: '[True, False]' }], ['str(sorted([Version("1.10"), Version("1.9.3"), Version("1.2")]))', null, { mong: '"[Version(\'1.2\'), Version(\'1.9.3\'), Version(\'1.10\')]"' }], ['[Version("1.0") == Version("1"), Version("1.0.1") == Version("1"), len({Version("1.0"), Version("1"), Version("1.0.0")})]', ['zeros at the end', 'số 0 ở cuối'], { mong: '[True, False, 1]' }], ['[Version("1") == "1", Version("1") == None, Version("1") != Version("2")]', ['other types', 'kiểu khác']], ['Version("1") < 2', ['no order with numbers', 'không so thứ tự với số'], { nem: 'TypeError' }], ['[Version("1.0") < Version("1"), Version("1") < Version("1.0.1"), Version("0") == Version("0.0")]', ['equal is not smaller', 'bằng thì không nhỏ hơn']], ['repr(max(Version("1.10.0"), Version("1.9")))', ['the text stays as written', 'chữ giữ nguyên như lúc viết']]],
  an: 4,
  goiY: [['Turn the text into a tuple of numbers; tuples compare part by part.', 'Biến chuỗi thành tuple các số; tuple so từng phần một.'], ['Whoever defines `__eq__` must also define `__hash__`, with the same data.', 'Đã viết `__eq__` thì phải viết cả `__hash__`, dùng đúng dữ liệu đó.'], ['`return NotImplemented` lets Python raise the TypeError.', '`return NotImplemented` để Python tự ném TypeError.']],
  loi: [['`hash(self.parts)`: `1.0` and `1` are then equal, but land twice in a set.', '`hash(self.parts)`: `1.0` và `1` bằng nhau mà vẫn nằm hai lần trong set.'], ['`other.parts` without a check: `Version("1") == "1"` becomes an AttributeError.', '`other.parts` mà không kiểm: `Version("1") == "1"` thành AttributeError.']],
  gt: ['One helper, `_key`, decides what “the same version” means, and all three methods use it. That is why they can never contradict each other. In real projects take `packaging.version`, which also knows `1.0rc1`.', 'Một hàm phụ `_key` quyết định thế nào là “cùng phiên bản”, và cả ba phương thức đều dùng nó. Nhờ vậy chúng không bao giờ mâu thuẫn nhau. Dự án thật thì dùng `packaging.version`, thứ hiểu cả `1.0rc1`.'],
  kn: ['__lt__', '__eq__', '__hash__', '__repr__'],
  sai: [['hash theo parts', VER.replace('hash(self._key())', 'hash(self.parts)')], ['không bỏ số 0', VER.replace('while parts and parts[-1] == 0:', 'while False:')], ['không kiểm kiểu ở ==', VER.replace('isinstance(other, Version) and ', '')], ['so chuỗi', VER.replace('tuple(int(p) for p in text.split("."))', 'tuple(text.split("."))').replace('parts[-1] == 0', 'parts[-1] == "0"')], ['repr mất số 0', VER.replace('str(p) for p in self.parts', 'str(p) for p in self._key()')]],
  dung: [['so bằng cách đệm', `from itertools import zip_longest\n\n\nclass Version:\n    def __init__(self, text):\n        self.text = text\n        self.numbers = [int(p) for p in text.split(".")]\n\n    def __repr__(self):\n        return f"{type(self).__name__}({self.text!r})"\n\n    def _compare(self, other):\n        for a, b in zip_longest(self.numbers, other.numbers, fillvalue=0):\n            if a != b:\n                return a - b\n        return 0\n\n    def __eq__(self, other):\n        if not isinstance(other, Version):\n            return NotImplemented\n        return self._compare(other) == 0\n\n    def __lt__(self, other):\n        if not isinstance(other, Version):\n            return NotImplemented\n        return self._compare(other) < 0\n\n    def __hash__(self):\n        return hash(".".join(str(n) for n in self.numbers).rstrip(".0"))\n`]],
});

const GIO = `class Wallet:
    """amounts per currency: {'VND': 1000, 'USD': 5}"""

    def __init__(self, amounts=None):
        self._amounts = {}
        for currency, amount in (amounts or {}).items():
            if amount:                       # an amount of 0 is no entry
                self._amounts[currency] = amount

    def __getitem__(self, currency):
        return self._amounts.get(currency, 0)

    def __contains__(self, currency):
        return currency in self._amounts

    def __len__(self):
        return len(self._amounts)

    def __iter__(self):
        return iter(sorted(self._amounts))

    def __add__(self, other):
        if not isinstance(other, Wallet):
            return NotImplemented
        total = dict(self._amounts)
        for currency in other:
            total[currency] = total.get(currency, 0) + other[currency]
        return Wallet(total)

    def __repr__(self):
        return f"Wallet({self._amounts!r})"
`;
const D2 = ham({
  ten: ['A wallet for several currencies', 'Cái ví có nhiều loại tiền'], kho: 'MEDIUM', phut: 20,
  mo: ['Fill the sockets of the language, so that a wallet feels like a built-in type: `w["USD"]`, `"USD" in w`, `for currency in w`, `a + b`, `if w:`.', 'Hãy điền vào các ổ cắm của ngôn ngữ, để cái ví dùng như kiểu có sẵn: `w["USD"]`, `"USD" in w`, `for currency in w`, `a + b`, `if w:`.'],
  yeu: [['`Wallet()` is empty, `Wallet({"VND": 1000})` starts with amounts. Amounts of 0 are no entries.', '`Wallet()` là ví rỗng, `Wallet({"VND": 1000})` bắt đầu với số tiền có sẵn. Số tiền 0 thì không tính là một mục.'], ['`w["EUR"]` is 0 for a currency that is not there; `in` tells the truth.', '`w["EUR"]` cho 0 khi không có loại tiền đó; còn `in` thì trả lời đúng.'], ['`len(w)`: number of currencies. A loop delivers the currencies in alphabetical order. An empty wallet is false.', '`len(w)`: số loại tiền. Vòng lặp đưa ra các loại tiền theo thứ tự chữ cái. Ví rỗng là false.'], ['`a + b` gives a new wallet; a currency whose sum is 0 disappears. Adding anything else is a `TypeError`.', '`a + b` cho ví mới; loại tiền có tổng bằng 0 thì biến mất. Cộng với thứ khác là `TypeError`.'], ['`a` and `b` never change, and neither does the dict that was passed.', '`a` và `b` không bao giờ bị sửa, cái dict đưa vào cũng vậy.']],
  dau: `class Wallet:
    def __init__(self, amounts={}):
        self.amounts = amounts
`,
  giai: GIO,
  ca: [['(w["VND"], w["EUR"], "VND" in w, "EUR" in w, len(w))', null, { truoc: 'w = Wallet({"VND": 1000, "USD": 5})', mong: '(1000, 0, True, False, 2)' }], ['(c["VND"], c["USD"], list(c))', null, { truoc: 'c = Wallet({"VND": 1000}) + Wallet({"VND": 500, "USD": 5})', mong: "(1500, 5, ['USD', 'VND'])" }], ['[bool(Wallet()), bool(Wallet({"USD": 0})), bool(Wallet({"USD": 1}))]', ['empty is false', 'rỗng là false'], { mong: '[False, False, True]' }], ['("USD" in c, len(c), list(c))', ['a sum of 0 disappears', 'tổng bằng 0 thì biến mất'], { truoc: 'c = Wallet({"USD": 5, "VND": 1}) + Wallet({"USD": -5})' }], ['(list(a), a["VND"], list(b))', ['nothing old changes', 'cái cũ không đổi gì'], { truoc: 'd = {"VND": 1}\na, b = Wallet(d), Wallet({"USD": 2})\na + b\nd["VND"] = 99' }], ['Wallet({"USD": 1}) + 5', ['adding a number', 'cộng với số'], { nem: 'TypeError' }], ['(len(x), len(y))', ['two empty wallets are independent', 'hai ví rỗng độc lập'], { truoc: 'x = Wallet() + Wallet({"USD": 1})\ny = Wallet()' }]],
  an: 4,
  goiY: [['The socket behind `w["VND"]` is `__getitem__`, behind `in` it is `__contains__`.', 'Ổ cắm đứng sau `w["VND"]` là `__getitem__`, sau `in` là `__contains__`.'], ['`if w:` uses `__len__`: a length of 0 is false.', '`if w:` dùng `__len__`: độ dài 0 là false.'], ['Copy the amounts in `__init__`; `Wallet(total)` then also drops the zeros of a sum.', 'Hãy chép số tiền trong `__init__`; khi đó `Wallet(total)` cũng tự bỏ các số 0 của tổng.']],
  loi: [['Keeping the dict that was passed: later changes outside then change the wallet.', 'Giữ luôn dict được đưa vào: sau này bên ngoài sửa là ví đổi theo.'], ['Without `__contains__`, `in` walks through `__iter__`; that works, but slower.', 'Thiếu `__contains__` thì `in` đi qua `__iter__`; vẫn chạy nhưng chậm hơn.'], ['Adding inside `self`: `a + b` must not change `a`.', 'Cộng ngay vào `self`: `a + b` không được sửa `a`.']],
  gt: ['Users of the class write normal Python and need no manual. All rules (no zeros, copies, sorted order) are written down in one place each.', 'Người dùng class viết Python bình thường, không cần đọc hướng dẫn. Mỗi luật (bỏ số 0, chép riêng, đúng thứ tự) chỉ ghi ở đúng một chỗ.'],
  kn: ['__getitem__', '__contains__', '__len__', '__add__'],
  sai: [['giữ số 0', GIO.replace('            if amount:                       # an amount of 0 is no entry\n                self', '            if True:\n                self')], ['không chép', GIO.replace('        self._amounts = {}\n        for currency, amount in (amounts or {}).items():\n            if amount:                       # an amount of 0 is no entry\n                self._amounts[currency] = amount', '        self._amounts = amounts if amounts is not None else {}\n        for c in [c for c, a in self._amounts.items() if not a]:\n            del self._amounts[c]')], ['cộng vào chính nó', GIO.replace('total = dict(self._amounts)', 'total = self._amounts')], ['không NotImplemented', GIO.replace('        if not isinstance(other, Wallet):\n            return NotImplemented\n', '        if not isinstance(other, Wallet):\n            return self\n')], ['không sắp', GIO.replace('iter(sorted(self._amounts))', 'iter(self._amounts)')]],
  dung: [['Counter bên trong', `from collections import Counter\n\n\nclass Wallet:\n    def __init__(self, amounts=None):\n        self._c = Counter()\n        self._c.update(amounts or {})\n\n    def _names(self):\n        return sorted(k for k, v in self._c.items() if v != 0)\n\n    def __getitem__(self, currency):\n        return self._c[currency]\n\n    def __iter__(self):\n        yield from self._names()\n\n    def __len__(self):\n        return len(self._names())\n\n    def __add__(self, other):\n        if type(other) is not Wallet:\n            return NotImplemented\n        both = Wallet(self._c)\n        both._c.update(other._c)\n        return both\n`]],
});
export default modun('py-4-4-dunder', '4.4 Dunder methods', [D1, D2]);
