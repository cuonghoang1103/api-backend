/** 4.2 — kế thừa cho ngoại lệ, composition cho phần còn lại. */
import { ham, modun } from './_py.mjs';

const LOI = `class OrderError(Exception):
    """everything that our own rules refuse"""


class OutOfStock(OrderError):
    def __init__(self, name, missing):
        super().__init__(f"{name}: {missing} pieces missing")
        self.name = name
        self.missing = missing


class UnknownProduct(OrderError):
    pass


def reserve(stock, name, count):
    if name not in stock:
        raise UnknownProduct(f"unknown product: {name}")
    if stock[name] < count:
        raise OutOfStock(name, count - stock[name])
    stock[name] -= count


def reserve_all(stock, wishes):
    problems = []
    for name, count in wishes:
        try:
            reserve(stock, name, count)
        except OrderError as e:            # our own errors only, bugs go through
            problems.append(str(e))
    return problems
`;
const D1 = ham({
  ten: ['Errors with a family name', 'Lỗi có họ có tên'], kho: 'EASY', phut: 15,
  mo: ['The checkout must show customers what is wrong with their order, but a bug in the program must not be hidden behind the same message.', 'Trang thanh toán phải cho khách biết đơn hàng sai ở đâu, nhưng lỗi lập trình thì không được giấu sau cùng một thông báo.'],
  yeu: [['`OrderError` is an exception of your own; `OutOfStock` and `UnknownProduct` inherit from it.', '`OrderError` là ngoại lệ của riêng bạn; `OutOfStock` và `UnknownProduct` kế thừa từ nó.'], ['`OutOfStock(name, missing)` has the text `tea: 3 pieces missing` and the attributes `name` and `missing`.', '`OutOfStock(name, missing)` có lời báo `tea: 3 pieces missing` và hai thuộc tính `name`, `missing`.'], ['`reserve(stock, name, count)` lowers the stock, or raises `UnknownProduct` with the text `unknown product: ink` or `OutOfStock`.', '`reserve(stock, name, count)` trừ tồn kho, hoặc ném `UnknownProduct` với lời báo `unknown product: ink`, hoặc `OutOfStock`.'], ['`reserve_all(stock, wishes)` tries all `(name, count)` and returns the texts of the refused ones. A wrong type, such as a count of `"2"`, is a bug and must not be caught.', '`reserve_all(stock, wishes)` thử mọi `(tên, số lượng)` và trả về lời báo của những cái bị từ chối. Sai kiểu, ví dụ số lượng là `"2"`, là lỗi lập trình và không được bắt.']],
  dau: `def reserve(stock, name, count):
    stock[name] -= count


def reserve_all(stock, wishes):
    problems = []
    for name, count in wishes:
        try:
            reserve(stock, name, count)
        except Exception as e:
            problems.append(str(e))
    return problems
`,
  giai: LOI,
  ca: [['(reserve_all(s, [("tea", 2), ("ink", 1), ("pen", 9)]), s)', null, { truoc: 's = {"tea": 5, "pen": 6}', mong: "(['unknown product: ink', 'pen: 3 pieces missing'], {'tea': 3, 'pen': 6})" }], ['reserve({"tea": 1}, "tea", 4)', ['caught by the family name', 'bắt được bằng tên họ'], { nem: 'OrderError', chua: 'tea: 3 pieces missing' }], ['info', ['the attributes', 'các thuộc tính'], { truoc: 'try:\n    reserve({"tea": 1}, "tea", 4)\nexcept OutOfStock as e:\n    info = (e.name, e.missing, str(e))', mong: "('tea', 3, 'tea: 3 pieces missing')" }], ['reserve_all({"tea": 5}, [("tea", "2")])', ['a bug is not swallowed', 'lỗi lập trình không bị nuốt'], { nem: 'TypeError' }], ['[issubclass(OutOfStock, OrderError), issubclass(UnknownProduct, OrderError), issubclass(OrderError, ValueError)]', ['the family tree', 'cây họ hàng']], ['(reserve_all(s, [("tea", 5)]), s)', ['exactly the last pieces', 'vừa đúng những món cuối'], { truoc: 's = {"tea": 5}' }]],
  an: 3,
  goiY: [['`super().__init__(text)` hands the text to `Exception`; afterwards set the attributes.', '`super().__init__(chuỗi)` giao lời báo cho `Exception`; sau đó gán các thuộc tính.'], ['Which class must stand in the `except` line so that a TypeError goes through?', 'Dòng `except` phải ghi lớp nào để TypeError vẫn đi qua?']],
  loi: [['`except Exception`: bugs then look like a problem of the customer.', '`except Exception`: lỗi lập trình trông như lỗi của khách.'], ['Forgetting `super().__init__`: `str(e)` then shows the raw arguments.', 'Quên `super().__init__`: khi đó `str(e)` hiện nguyên các đối số.']],
  gt: ['The common parent draws the line between “our rules said no” and “the program is broken”. The caller needs one name for the whole family and still gets the details.', 'Lớp cha chung vạch ranh giới giữa “luật của mình từ chối” và “chương trình hỏng”. Nơi gọi chỉ cần một tên cho cả họ mà vẫn có đủ chi tiết.'],
  kn: ['exceptions', 'inheritance', 'super'],
  sai: [['except Exception', LOI.replace('except OrderError as e:            # our own errors only, bugs go through', 'except Exception as e:')], ['quên super', LOI.replace('        super().__init__(f"{name}: {missing} pieces missing")\n', '')], ['không chung cha', LOI.replace('class UnknownProduct(OrderError)', 'class UnknownProduct(Exception)').replace('except OrderError as e:', 'except (OrderError, UnknownProduct) as e:')], ['<= tồn', LOI.replace('stock[name] < count', 'stock[name] <= count')]],
  dung: [['__str__ riêng', `class OrderError(Exception):\n    pass\n\n\nclass OutOfStock(OrderError):\n    def __init__(self, name, missing):\n        self.name, self.missing = name, missing\n\n    def __str__(self):\n        return f"{self.name}: {self.missing} pieces missing"\n\n\nclass UnknownProduct(OrderError):\n    pass\n\n\ndef reserve(stock, name, count):\n    try:\n        left = stock[name] - count\n    except KeyError:\n        raise UnknownProduct(f"unknown product: {name}") from None\n    if left < 0:\n        raise OutOfStock(name, -left)\n    stock[name] = left\n\n\ndef reserve_all(stock, wishes):\n    problems = []\n    for wish in wishes:\n        try:\n            reserve(stock, *wish)\n        except (OutOfStock, UnknownProduct) as e:\n            problems.append(str(e))\n    return problems\n`]],
});

const GOP = `class Cached:
    """has a source and remembers its answers"""

    def __init__(self, source):
        self.source = source
        self.known = {}

    def price(self, name):
        if name not in self.known:
            self.known[name] = self.source.price(name)
        return self.known[name]


class Fallback:
    """has two sources; asks the second one when the first one is down"""

    def __init__(self, first, second):
        self.first, self.second = first, second

    def price(self, name):
        try:
            return self.first.price(name)
        except ConnectionError:
            return self.second.price(name)
`;
const D2 = ham({
  ten: ['Price sources that plug together', 'Các nguồn giá lắp vào nhau'], kho: 'MEDIUM', phut: 18,
  mo: ['Prices come from a slow service that is sometimes down. Build two small parts that can be combined in any order. Everything with a method `price(name)` is a source.', 'Giá lấy từ một dịch vụ chậm và đôi khi sập. Hãy dựng hai mảnh nhỏ, ghép theo thứ tự nào cũng được. Cái gì có phương thức `price(name)` thì là một nguồn.'],
  yeu: [['`Cached(source)` asks the source once for each name and remembers the answer. An answer of 0 is an answer. A failed question is not remembered.', '`Cached(source)` hỏi nguồn mỗi tên một lần rồi nhớ câu trả lời. Trả lời 0 cũng là trả lời. Lần hỏi bị lỗi thì không nhớ.'], ['`Fallback(first, second)` asks `second` when `first` raises a `ConnectionError`. Other errors go through.', '`Fallback(first, second)` hỏi `second` khi `first` ném `ConnectionError`. Lỗi khác thì cho đi qua.'], ['Both are sources themselves. No inheritance is needed, and no part asks what kind of source it got.', 'Cả hai tự nó cũng là nguồn. Không cần kế thừa, và không mảnh nào hỏi mình nhận được loại nguồn gì.']],
  dau: `class Cached:
    def __init__(self, source):
        self.source = source

    def price(self, name):
        return self.source.price(name)


class Fallback:
    def __init__(self, first, second):
        self.first, self.second = first, second

    def price(self, name):
        return self.first.price(name)
`,
  giai: GOP,
  tepDe: { 'sources.py': `class Service:
    """a fake service that counts the questions; it fails for the first \`down\` calls"""

    def __init__(self, prices, down=0):
        self.prices, self.down, self.calls = prices, down, 0

    def price(self, name):
        self.calls += 1
        if self.calls <= self.down:
            raise ConnectionError("service down")
        return self.prices[name]
` },
  ca: [['(c.price("tea"), c.price("tea"), c.price("ink"), s.calls)', null, { truoc: 'from sources import Service\ns = Service({"tea": 15, "ink": 9})\nc = Cached(s)', mong: '(15, 15, 9, 2)' }], ['Fallback(Service({}, down=9), Service({"tea": 14})).price("tea")', null, { truoc: 'from sources import Service', mong: '14' }], ['(c.price("gift"), c.price("gift"), s.calls)', ['a price of 0 is remembered', 'giá 0 cũng được nhớ'], { truoc: 'from sources import Service\ns = Service({"gift": 0})\nc = Cached(s)' }], ['Fallback(Service({"tea": 1}), Service({"ink": 2})).price("ink")', ['a KeyError goes through', 'KeyError đi qua'], { truoc: 'from sources import Service', nem: 'KeyError' }], ['(ok, c.price("tea"))', ['a failure is not remembered', 'lỗi thì không nhớ'], { truoc: 'from sources import Service\nc = Cached(Service({"tea": 15}, down=1))\ntry:\n    c.price("tea")\n    ok = False\nexcept ConnectionError:\n    ok = True' }], ['(all_in.price("tea"), all_in.price("tea"), a.calls, b.calls)', ['three parts combined', 'ghép ba mảnh'], { truoc: 'from sources import Service\na, b = Service({}, down=99), Service({"tea": 14})\nall_in = Cached(Fallback(a, Fallback(a, b)))' }], ['(x.price("tea"), y.price("tea"))', ['two caches do not share', 'hai bộ nhớ không dùng chung'], { truoc: 'from sources import Service\nx, y = Cached(Service({"tea": 1})), Cached(Service({"tea": 2}))' }]],
  an: 4,
  goiY: [['The memory is a dict created in `__init__`.', 'Bộ nhớ là một dict tạo trong `__init__`.'], ['Ask with `in`, not with `get`, whether a name is known.', 'Hỏi tên đã biết chưa bằng `in`, đừng dùng `get`.']],
  loi: [['`if not self.known.get(name)`: a price of 0 is asked for again and again.', '`if not self.known.get(name)`: giá 0 bị hỏi đi hỏi lại.'], ['`except Exception` in `Fallback`: an unknown product then looks like a network problem.', '`except Exception` trong `Fallback`: sản phẩm không có lại trông như lỗi mạng.']],
  gt: ['`Cached(Fallback(a, b))` reads like a sentence. With inheritance you would need a class for every combination; with composition the order is decided in one line at the start of the program.', '`Cached(Fallback(a, b))` đọc lên như một câu. Dùng kế thừa thì mỗi cách ghép cần một lớp; dùng composition thì thứ tự được quyết định bằng một dòng lúc chương trình khởi động.'],
  kn: ['composition', 'duck typing', 'cache'],
  sai: [['get và số 0', GOP.replace('if name not in self.known:', 'if not self.known.get(name):')], ['bắt mọi lỗi', GOP.replace('except ConnectionError:', 'except Exception:')], ['nhớ chung ở lớp', GOP.replace('        self.known = {}\n', '').replace('    def __init__(self, source):', '    known = {}\n\n    def __init__(self, source):')], ['không nhớ', GOP.replace('            self.known[name] = self.source.price(name)\n        return self.known[name]', '            return self.source.price(name)\n        return self.known[name]')]],
  dung: [['try KeyError', `class Cached:\n    def __init__(self, source):\n        self._source = source\n        self._known = {}\n\n    def price(self, name):\n        if name in self._known:\n            return self._known[name]\n        value = self._source.price(name)\n        self._known[name] = value\n        return value\n\n\nclass Fallback:\n    def __init__(self, *sources):\n        self.sources = sources\n\n    def price(self, name):\n        for source in self.sources[:-1]:\n            try:\n                return source.price(name)\n            except ConnectionError:\n                continue\n        return self.sources[-1].price(name)\n`]],
});
export default modun('py-4-2-ke-thua', '4.2 Inheritance and composition', [D1, D2]);
