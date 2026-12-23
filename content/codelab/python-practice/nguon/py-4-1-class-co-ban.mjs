/** 4.1 — class, property, classmethod. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Whose value is it: the class or the object?', 'Giá trị của ai: của lớp hay của đối tượng?'], kho: 'EASY', phut: 8,
  mo: ['A name in the class body exists once. A name set with `self.` belongs to one object.', 'Cái tên trong thân lớp chỉ có một. Cái tên gán bằng `self.` thuộc về từng đối tượng.'],
  chuanBi: 'class Box:\n    size = 10\n    items = []\n\n    def __init__(self, name):\n        self.name = name\n\n    @property\n    def label(self):\n        return self.name.upper()\n\n\na, b = Box("tea"), Box("ink")\na.items.append("x")\na.size = 99\n',
  cau: [
    ['b.items', ['The list belongs to the class, so both see it.', 'List thuộc về lớp nên cả hai cùng thấy.']],
    ['b.size, Box.size', ['`a.size = 99` made a name of its own in `a` only.', '`a.size = 99` tạo một cái tên riêng, chỉ có ở `a`.']],
    ['a.label', ['A property is read without parentheses.', 'Đọc property thì không có ngoặc.']],
    ['a.label()', ['It is a text already, and a text cannot be called.', 'Nó đã là chuỗi rồi, mà chuỗi thì không gọi được.']],
    ['a.colour', ['An attribute that nobody set.', 'Thuộc tính chưa ai gán.']],
    ['Box()', ['`name` is missing; `self` comes by itself.', 'Thiếu `name`; còn `self` thì tự có.']],
    ['isinstance(a, Box), a is b', ['Same class, two objects.', 'Cùng một lớp, hai đối tượng.']],
  ],
  goiY: [['Was the name set in the class body or with `self.`?', 'Cái tên được gán trong thân lớp hay bằng `self.`?'], ['A missing attribute has its own kind of error.', 'Thiếu thuộc tính có loại lỗi riêng.']],
  loi: [['Expecting a separate list in every object.', 'Tưởng mỗi đối tượng có list riêng.'], ['Writing `NameError` for a missing attribute.', 'Viết `NameError` cho thuộc tính bị thiếu.']],
  kn: ['class attribute', 'property', 'AttributeError'],
});

const D2 = ham({
  ten: ['A shelf that cannot lie', 'Kệ hàng không biết nói dối'], kho: 'EASY', phut: 15,
  mo: ['The stock of a shop must never become negative, whatever the rest of the program does. Put the rule into the class.', 'Tồn kho của cửa hàng không bao giờ được âm, bất kể phần khác của chương trình làm gì. Hãy đặt luật vào trong class.'],
  yeu: [['`Shelf(name, capacity)` starts empty. `count` tells how many pieces are there.', '`Shelf(name, capacity)` bắt đầu bằng kệ trống. `count` cho biết có bao nhiêu món.'], ['`put(n)` and `take(n)` change the count. `n` must be greater than 0, there is never more than `capacity`, never less than 0; otherwise a `ValueError`, and nothing changes.', '`put(n)` và `take(n)` thay đổi số món. `n` phải lớn hơn 0, không bao giờ quá `capacity`, không bao giờ dưới 0; nếu vi phạm thì `ValueError` và không có gì thay đổi.'], ['`free` is a property: the number of places left. It cannot be assigned.', '`free` là property: số chỗ còn trống. Không gán được.']],
  dau: `class Shelf:
    def __init__(self, name, capacity):
        self.name = name

    def put(self, n):
        pass

    def take(self, n):
        pass
`,
  giai: `class Shelf:
    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.count = 0

    @property
    def free(self):
        return self.capacity - self.count      # calculated, so it is always right

    def put(self, n):
        if n <= 0:
            raise ValueError(f"n must be positive, got {n}")
        if n > self.free:
            raise ValueError(f"{self.name}: only {self.free} places left")
        self.count += n

    def take(self, n):
        if n <= 0:
            raise ValueError(f"n must be positive, got {n}")
        if n > self.count:
            raise ValueError(f"{self.name}: only {self.count} pieces")
        self.count -= n
`,
  ca: [['(s.count, s.free)', null, { truoc: 's = Shelf("tea", 10)\ns.put(6)\ns.take(2)', mong: '(4, 6)' }], ['s.take(5)', ['more than there is', 'lấy nhiều hơn số có'], { truoc: 's = Shelf("tea", 10)\ns.put(4)', nem: 'ValueError' }], ['s.count', ['a refused call changes nothing', 'lời gọi bị từ chối không thay đổi gì'], { truoc: 's = Shelf("tea", 10)\ns.put(4)\nfor action, n in ((s.take, 5), (s.put, 7), (s.put, 0), (s.take, -1), (s.put, -3)):\n    try:\n        action(n)\n    except ValueError:\n        pass\n    else:\n        s.count = -100', mong: '4' }], ['(s.free, s.count)', ['exactly full and exactly empty', 'vừa đủ đầy và vừa đủ hết'], { truoc: 's = Shelf("x", 3)\ns.put(3)\ns.take(3)' }], ['(a.count, b.count)', ['two shelves', 'hai kệ'], { truoc: 'a, b = Shelf("a", 5), Shelf("b", 5)\na.put(2)' }], ['setattr(s, "free", 9)', ['free cannot be assigned', 'không gán được free'], { truoc: 's = Shelf("x", 3)', nem: 'AttributeError' }]],
  an: 3,
  goiY: [['Check first, change afterwards: then a refused call leaves no trace.', 'Kiểm trước, sửa sau: khi đó lời gọi bị từ chối không để lại dấu vết.'], ['`free` needs no variable: it is capacity minus count.', '`free` không cần biến riêng: nó là sức chứa trừ số món.']],
  loi: [['Changing the count and testing afterwards.', 'Sửa số món rồi mới kiểm.'], ['Storing `free` as a second number that somebody forgets to update.', 'Lưu `free` thành con số thứ hai rồi có người quên cập nhật.']],
  gt: ['Every method leaves the object in a valid state or does nothing. The rest of the program can rely on that and needs no checks of its own.', 'Phương thức nào cũng để đối tượng ở trạng thái hợp lệ, hoặc không làm gì. Phần còn lại của chương trình dựa được vào đó mà không cần tự kiểm.'],
  kn: ['class', 'property', 'invariant'],
  sai: [['sửa rồi mới kiểm', `class Shelf:\n    def __init__(self, name, capacity):\n        self.name, self.capacity, self.count = name, capacity, 0\n    @property\n    def free(self):\n        return self.capacity - self.count\n    def put(self, n):\n        self.count += n\n        if n <= 0 or self.count > self.capacity:\n            raise ValueError\n    def take(self, n):\n        self.count -= n\n        if n <= 0 or self.count < 0:\n            raise ValueError\n`], ['không cho đầy hẳn', `class Shelf:\n    def __init__(self, name, capacity):\n        self.name, self.capacity, self.count = name, capacity, 0\n    @property\n    def free(self):\n        return self.capacity - self.count\n    def put(self, n):\n        if n <= 0 or n >= self.free:\n            raise ValueError\n        self.count += n\n    def take(self, n):\n        if n <= 0 or n > self.count:\n            raise ValueError\n        self.count -= n\n`], ['free là thuộc tính thường', `class Shelf:\n    def __init__(self, name, capacity):\n        self.name, self.capacity, self.count, self.free = name, capacity, 0, capacity\n    def put(self, n):\n        if n <= 0 or n > self.free:\n            raise ValueError\n        self.count += n\n        self.free -= n\n    def take(self, n):\n        if n <= 0 or n > self.count:\n            raise ValueError\n        self.count -= n\n        self.free += n\n`], ['nhận số âm', `class Shelf:\n    def __init__(self, name, capacity):\n        self.name, self.capacity, self.count = name, capacity, 0\n    @property\n    def free(self):\n        return self.capacity - self.count\n    def put(self, n):\n        if n > self.free:\n            raise ValueError\n        self.count += n\n    def take(self, n):\n        if n > self.count:\n            raise ValueError\n        self.count -= n\n`]],
  dung: [['danh sách giao dịch', `class Shelf:\n    def __init__(self, name, capacity):\n        self.name = name\n        self.capacity = capacity\n        self._moves = []\n\n    @property\n    def count(self):\n        return sum(self._moves)\n\n    @count.setter\n    def count(self, value):\n        self._moves = [value]\n\n    @property\n    def free(self):\n        return self.capacity - self.count\n\n    def _move(self, n, change):\n        if n < 1 or not 0 <= self.count + change <= self.capacity:\n            raise ValueError("refused")\n        self._moves.append(change)\n\n    def put(self, n):\n        self._move(n, n)\n\n    def take(self, n):\n        self._move(n, -n)\n`]],
});

const D3 = ham({
  ten: ['Working time: three ways to create one object', 'Giờ công: ba cách tạo cùng một đối tượng'], kho: 'MEDIUM', phut: 18,
  mo: ['Time sheets write durations as `1h30`, `45m` or as a number of minutes. Inside the program there should be one kind of object.', 'Bảng chấm công ghi thời lượng kiểu `1h30`, `45m` hoặc chỉ là số phút. Bên trong chương trình chỉ nên có một loại đối tượng.'],
  yeu: [['`Duration(minutes)` stores the minutes; negative values are refused with a `ValueError`.', '`Duration(minutes)` lưu số phút; giá trị âm bị từ chối bằng `ValueError`.'], ['The class method `Duration.from_text(text)` understands `1h30`, `2h`, `45m` and `90`, with spaces at the ends and in upper or lower case. Everything else is a `ValueError`.', 'Phương thức lớp `Duration.from_text(text)` hiểu `1h30`, `2h`, `45m` và `90`, có thể có dấu cách ở hai đầu, viết hoa hay thường. Còn lại là `ValueError`.'], ['The property `text` writes it in one form: `1h30`, `2h00`, `0h45`.', 'Property `text` viết ra theo một dạng: `1h30`, `2h00`, `0h45`.'], ['`plus(other)` returns a new `Duration`; both old ones stay as they are.', '`plus(other)` trả về một `Duration` mới; hai cái cũ giữ nguyên.']],
  dau: `class Duration:
    def __init__(self, minutes):
        self.minutes = minutes
`,
  giai: `class Duration:
    def __init__(self, minutes):
        if minutes < 0:
            raise ValueError(f"negative duration: {minutes}")
        self.minutes = minutes

    @classmethod
    def from_text(cls, text):
        plain = text.strip().lower()
        if "h" in plain:
            hours, rest = plain.split("h", 1)
        else:
            hours, rest = "0", plain.removesuffix("m")
        rest = rest or "0" if "h" in plain else rest      # "2h" has no minutes
        if not (hours.isdecimal() and rest.isdecimal()):
            raise ValueError(f"not a duration: {text!r}")
        return cls(int(hours) * 60 + int(rest))

    @property
    def text(self):
        return f"{self.minutes // 60}h{self.minutes % 60:02}"

    def plus(self, other):
        return Duration(self.minutes + other.minutes)
`,
  ca: [['[Duration.from_text(t).minutes for t in ("1h30", "2h", "45m", "90")]', null, { mong: '[90, 120, 45, 90]' }], ['[Duration(m).text for m in (90, 120, 45, 5)]', null, { mong: "['1h30', '2h00', '0h45', '0h05']" }], ['(c.minutes, a.minutes, b.minutes)', ['plus makes a new one', 'plus tạo cái mới'], { truoc: 'a, b = Duration(50), Duration.from_text("0h20")\nc = a.plus(b)' }], ['Duration.from_text("abc")', ['nonsense', 'chữ vô nghĩa'], { nem: 'ValueError' }], ['[Duration.from_text(t).minutes for t in (" 1H05 ", "45M", "0", "10h00")]', ['spaces and capital letters', 'dấu cách và chữ hoa']], ['bad', ['texts that must be refused', 'những chuỗi phải từ chối'], { truoc: 'bad = []\nfor t in ("", "h", "m", "1h30m", "-5", "1:30", "1h-5", "h30"):\n    try:\n        bad.append(Duration.from_text(t).minutes)\n    except ValueError:\n        bad.append("refused")' }], ['Duration(-1)', ['a negative number', 'số âm'], { nem: 'ValueError' }]],
  an: 3,
  goiY: [['A class method gets the class as `cls`; `cls(90)` creates the object.', 'Phương thức lớp nhận chính lớp qua `cls`; `cls(90)` tạo ra đối tượng.'], ['Split at the `h` first, then check both parts with `isdecimal`.', 'Tách ở chữ `h` trước, rồi kiểm cả hai phần bằng `isdecimal`.']],
  loi: [['Calling `int` without a check: `int("-5")` and `int(" 5")` work and let wrong texts through.', 'Gọi `int` mà không kiểm: `int("-5")` và `int(" 5")` đều chạy, để lọt chuỗi sai.'], ['Changing `self.minutes` in `plus`.', 'Sửa `self.minutes` trong `plus`.']],
  gt: ['`__init__` takes the one clean form, `from_text` translates. When a fourth notation arrives, you add a class method and the rest of the program does not notice.', '`__init__` chỉ nhận một dạng sạch, còn `from_text` lo phiên dịch. Có kiểu ghi thứ tư thì thêm một phương thức lớp, phần còn lại không hề hay biết.'],
  kn: ['classmethod', 'property', 'validation'],
  sai: [['2h bị từ chối', `class Duration:\n    def __init__(self, minutes):\n        if minutes < 0: raise ValueError\n        self.minutes = minutes\n    @classmethod\n    def from_text(cls, t):\n        t = t.strip().lower()\n        h, r = t.split("h", 1) if "h" in t else ("0", t.removesuffix("m"))\n        if not (h.isdecimal() and r.isdecimal()): raise ValueError\n        return cls(int(h) * 60 + int(r))\n    @property\n    def text(self): return f"{self.minutes // 60}h{self.minutes % 60:02}"\n    def plus(self, o): return Duration(self.minutes + o.minutes)\n`], ['chuỗi rỗng thành 0', `class Duration:\n    def __init__(self, minutes):\n        if minutes < 0: raise ValueError\n        self.minutes = minutes\n    @classmethod\n    def from_text(cls, t):\n        t = t.strip().lower()\n        h, r = t.split("h", 1) if "h" in t else ("0", t.removesuffix("m"))\n        r = r or "0"\n        if not (h.isdecimal() and r.isdecimal()): raise ValueError\n        return cls(int(h) * 60 + int(r))\n    @property\n    def text(self): return f"{self.minutes // 60}h{self.minutes % 60:02}"\n    def plus(self, o): return Duration(self.minutes + o.minutes)\n`], ['plus sửa chính nó', `class Duration:\n    def __init__(self, minutes):\n        if minutes < 0: raise ValueError\n        self.minutes = minutes\n    @classmethod\n    def from_text(cls, t):\n        t = t.strip().lower()\n        if t.endswith("h"): t += "0"\n        h, r = t.split("h", 1) if "h" in t else ("0", t.removesuffix("m"))\n        if not (h.isdecimal() and r.isdecimal()): raise ValueError\n        return cls(int(h) * 60 + int(r))\n    @property\n    def text(self): return f"{self.minutes // 60}h{self.minutes % 60:02}"\n    def plus(self, o):\n        self.minutes += o.minutes\n        return self\n`], ['không đệm phút', `class Duration:\n    def __init__(self, minutes):\n        if minutes < 0: raise ValueError\n        self.minutes = minutes\n    @classmethod\n    def from_text(cls, t):\n        t = t.strip().lower()\n        if t.endswith("h"): t += "0"\n        h, r = t.split("h", 1) if "h" in t else ("0", t.removesuffix("m"))\n        if not (h.isdecimal() and r.isdecimal()): raise ValueError\n        return cls(int(h) * 60 + int(r))\n    @property\n    def text(self): return f"{self.minutes // 60}h{self.minutes % 60}"\n    def plus(self, o): return Duration(self.minutes + o.minutes)\n`]],
  dung: [['xét từng dạng', `class Duration:\n    def __init__(self, minutes):\n        if minutes < 0:\n            raise ValueError("negative")\n        self.minutes = minutes\n\n    @classmethod\n    def from_text(cls, text):\n        t = text.strip().upper()\n        if t.isdecimal():\n            return cls(int(t))\n        if t.endswith("M") and t[:-1].isdecimal():\n            return cls(int(t[:-1]))\n        if t.endswith("H") and t[:-1].isdecimal():\n            return cls(60 * int(t[:-1]))\n        parts = t.split("H")\n        if len(parts) == 2 and all(p.isdecimal() for p in parts):\n            return cls(60 * int(parts[0]) + int(parts[1]))\n        raise ValueError(text)\n\n    @property\n    def text(self):\n        hours, minutes = divmod(self.minutes, 60)\n        return str(hours) + "h" + str(minutes).zfill(2)\n\n    def plus(self, other):\n        return type(self)(self.minutes + other.minutes)\n`]],
});
export default modun('py-4-1-class-co-ban', '4.1 Classes, properties, class methods', [D1, D2, D3]);
