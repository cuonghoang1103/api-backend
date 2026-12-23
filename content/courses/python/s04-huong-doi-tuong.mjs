/** Chương 4 — Lập trình hướng đối tượng trong Python: class, kế thừa và composition, dataclass, dunder và Protocol, Pydantic, lab, kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai, phaiRa } from './_chung.mjs';
import { DOC_TIEN } from './_mau.mjs';

const B1 = bai({
  so: '4.1', slug: 'py-4-1-class-co-ban', ten: ['Classes, __init__ and methods', 'Class, __init__ và method'],
  h2: ['Data and the rules about this data in one place', 'Dữ liệu và luật về dữ liệu đó nằm cùng một chỗ'],
  moTa: 'Khi nào cần class, __init__ và self, thuộc tính của đối tượng và của lớp, bẫy list ở cấp lớp, property thay getter/setter, classmethod làm cách tạo thứ hai, staticmethod, gạch dưới đầu tên, so với class của JavaScript.',
  lead: ['Python does not force you to write classes. Functions and dicts carry you far. A class pays off when several functions always need the same data and the data have rules: a shipment that has been delivered must not be cancelled any more.', 'Python không bắt bạn phải viết class. Hàm và dict đi được rất xa. Class đáng giá khi vài hàm lúc nào cũng cần chung một bộ dữ liệu, và dữ liệu đó có luật: đơn đã giao thì không được huỷ nữa.'],
  khoi: [
    h('1. A first class', '1. Class đầu tiên'),
    chay({ id: '4-1-lop', tep: { 'shipment.py': `
class Shipment:
    """⟦One delivery and the rules about its state.|||Một chuyến giao và các luật về trạng thái của nó.⟧"""

    def __init__(self, code, kg):
        if kg <= 0:
            raise ValueError(f"{code}: weight must be positive, got {kg}")
        self.code = code
        self.kg = kg
        self.state = "new"

    def deliver(self):
        if self.state == "cancelled":
            raise ValueError(f"{self.code} was cancelled")
        self.state = "delivered"

    def cancel(self):
        if self.state == "delivered":
            raise ValueError(f"{self.code} is already delivered")
        self.state = "cancelled"


a = Shipment("SM-1", 2.5)
b = Shipment("SM-2", 1)
a.deliver()
print(a.code, a.state, "|", b.code, b.state)
for action in (a.cancel, lambda: Shipment("SM-3", 0)):
    try:
        action()
    except ValueError as e:
        print("refused:", e)
` }, lenh: 'python3 shipment.py' }),
    ul(['`Shipment("SM-1", 2.5)` creates the object and calls `__init__`. There is no `new`.', '`Shipment("SM-1", 2.5)` tạo đối tượng rồi gọi `__init__`. Không có `new`.'], ['`self` is the object itself, written out as the first parameter. `a.deliver()` is the same as `Shipment.deliver(a)`.', '`self` là chính đối tượng, viết rõ ra ở tham số đầu. `a.deliver()` chính là `Shipment.deliver(a)`.'], ['After `__init__` the object is complete and valid. A shipment with a weight of 0 cannot be created. This check runs only at creation; to guard later assignments use a property or a `frozen` dataclass (4.3).', 'Xong `__init__` là đối tượng đã đầy đủ và hợp lệ. Không tạo ra được chuyến hàng nặng 0 kg. Phép kiểm này chỉ chạy lúc tạo; muốn chặn cả lúc gán về sau thì dùng property hoặc dataclass `frozen` (4.3).']),
    js(['`constructor(code) { … }`', '`def __init__(self, code):`', ''], ['`this.code`', '`self.code`', ['Never optional: without `self.` it is a local variable.', 'Không bao giờ bỏ được: thiếu `self.` thì nó là biến cục bộ.']], ['`new Shipment(…)`', '`Shipment(…)`', ''], ['`const f = a.deliver; f()`', '`f = a.deliver; f()`', ['Works in Python: the method remembers its object. No `bind`.', 'Python chạy được: phương thức nhớ đối tượng của nó. Không cần `bind`.']], ['`#secret`', '`_secret`', ['A convention, not a lock.', 'Quy ước, không phải ổ khoá.']], ['`static create()`', '`@classmethod def create(cls)`', '']),
    h('2. What belongs to the object, what to the class', '2. Cái gì của đối tượng, cái gì của lớp'),
    chay({ id: '4-1-hop', tep: { 'box.py': `
class Box:
    items = []                 # ⟦belongs to the class: ONE list for all|||thuộc về lớp: MỘT list cho tất cả⟧

    def __init__(self, name):
        self.name = name       # ⟦belongs to the object: each has its own|||thuộc về đối tượng: ai có của người đó⟧


a, b = Box("a"), Box("b")
a.items.append("tea")
print(a.name, a.items)
print(b.name, b.items)
print("the same list:", a.items is b.items)
` }, lenh: 'python3 box.py' }),
    p('Box b was never filled, and still it contains tea. A name in the class body exists once and is shared. That is right for constants (`MAX_KG = 30`) and wrong for lists. Everything that every object owns is created in `__init__`: `self.items = []`.', 'Hộp b chưa ai bỏ gì vào mà vẫn có trà. Cái tên viết trong thân lớp chỉ có một và dùng chung. Với hằng số (`MAX_KG = 30`) thì đúng, với list thì sai. Cái gì mỗi đối tượng có riêng thì tạo trong `__init__`: `self.items = []`.'),
    h('3. property: a calculation that looks like a field', '3. property: phép tính trông như một trường'),
    chay({ id: '4-1-property', tep: { 'account.py': `
from datetime import date


class Shipment:
    PER_KG = 4_000

    def __init__(self, code, kg, day):
        self.code, self.kg, self.day = code, kg, day

    @property
    def fee(self):
        return 15_000 + round(self.kg * self.PER_KG)

    @classmethod
    def from_line(cls, line):
        """⟦a second way to create one: from 'SM-1;2.5;2026-12-23'|||cách tạo thứ hai: từ 'SM-1;2.5;2026-12-23'⟧"""
        code, kg, day = line.split(";")
        return cls(code, float(kg), date.fromisoformat(day))


s = Shipment.from_line("SM-1;2.5;2026-12-23")
print(s.fee, s.day.year)
s.kg = 4
print(s.fee)
try:
    s.fee = 1
except AttributeError as e:
    print(e)
` }, lenh: 'python3 account.py' }),
    p('A line that begins with `@` is a **decorator**: it hands the function or class below it to another function and keeps the result. `@property` above `fee` is the same as writing `fee = property(fee)` after the definition. You will meet many of them; read each as a label with an effect.', 'Dòng bắt đầu bằng `@` là **decorator**: nó đưa hàm hay class ngay bên dưới cho một hàm khác xử lý rồi giữ kết quả. `@property` trên `fee` tương đương viết `fee = property(fee)` sau khi định nghĩa. Bạn sẽ gặp rất nhiều; cứ đọc nó như một cái nhãn có tác dụng.'),
    p('`s.fee` is always right, because it is calculated when you ask. So you never write `getFee()` in Python: begin with a normal attribute, and turn it into a property when it needs a rule. The callers do not notice. `from_line` receives the class as `cls`; such “second constructors” are the main use of `@classmethod`. `@staticmethod` is a plain function kept inside the class; it receives no `self`.', '`s.fee` lúc nào cũng đúng vì nó được tính khi bạn hỏi. Vì vậy trong Python không ai viết `getFee()`: cứ bắt đầu bằng thuộc tính thường, khi nào cần luật thì đổi thành property. Nơi gọi không hề hay biết. `from_line` nhận chính lớp qua `cls`; những “constructor thứ hai” như vậy là công dụng chính của `@classmethod`. Còn `@staticmethod` là hàm để trong class cho gọn, không nhận `self`.'),
    h('4. When no class', '4. Khi nào không cần class'),
    bang([['Situation', 'Tình huống'], ['Take', 'Dùng']], [['one calculation without memory', 'một phép tính, không cần nhớ gì'], ['a function', 'hàm']], [['some values that travel together', 'vài giá trị đi cùng nhau'], ['a dataclass (4.3)', 'dataclass (4.3)']], [['data from outside that must be checked', 'dữ liệu bên ngoài cần kiểm'], ['a Pydantic model (4.5)', 'model Pydantic (4.5)']], [['state and rules about it, several methods', 'trạng thái kèm luật, nhiều phương thức'], ['a class', 'class']], [['only static methods', 'chỉ toàn phương thức tĩnh'], ['a module with functions', 'một module chứa các hàm']]),
    bay(['forgetting `self`', 'quên `self`'], '`def deliver():` inside a class gives `TypeError: deliver() takes 0 positional arguments but 1 was given`. The “1” is the object, which Python passes by itself. And `state = "delivered"` without `self.` changes nothing.', '`def deliver():` trong class sẽ báo `TypeError: deliver() takes 0 positional arguments but 1 was given`. Số “1” chính là đối tượng mà Python tự truyền vào. Còn `state = "delivered"` thiếu `self.` thì không thay đổi gì cả.'),
    kexau('`_balance` with an underscore is only a polite request. Everybody can write `account._balance = 10**9`. That is no security problem as long as all code in the process is yours; it becomes one when people treat it as a protection against plugins or templates written by customers.\nDefence: real borders are processes, databases and permissions, never underscores. Inside your program the underscore still helps honest colleagues.', '`_balance` có gạch dưới chỉ là một lời nhờ lịch sự. Ai cũng viết được `account._balance = 10**9`. Chừng nào mọi code trong tiến trình là của bạn thì chuyện đó không sao; nó thành vấn đề khi người ta coi đó là lớp bảo vệ trước plugin hay template do khách hàng viết.\nCách phòng: ranh giới thật là tiến trình, cơ sở dữ liệu và quyền, không bao giờ là dấu gạch dưới. Trong chương trình của bạn, gạch dưới vẫn có ích cho đồng nghiệp tử tế.'),
  ],
  lab: { phut: 25, viec: [
    ['Write a class `Wallet` with `deposit(amount)`, `pay(amount)` and a property `balance`. Amounts must be positive whole numbers; paying more than the balance is refused with a `ValueError`.', 'Viết class `Wallet` có `deposit(amount)`, `pay(amount)` và property `balance`. Số tiền phải là số nguyên dương; trả nhiều hơn số dư thì từ chối bằng `ValueError`.'],
    ['Keep a list of all successful movements, `+100` or `-30`, each wallet its own.', 'Giữ danh sách mọi giao dịch thành công, `+100` hoặc `-30`, ví nào có danh sách của ví đó.'],
    ['Calculate `balance` from the movements. Why is this safer than a second variable?', 'Tính `balance` từ danh sách giao dịch. Vì sao cách này an toàn hơn thêm một biến thứ hai?'],
  ], dat: ['you get the output below: a refused payment leaves balance and list unchanged.', 'ra đúng kết quả bên dưới: lần trả bị từ chối không làm đổi số dư lẫn danh sách.'],
  giai: [chay({ id: '4-1-lab', tep: { 'wallet.py': `
class Wallet:
    def __init__(self):
        self.movements = []

    @property
    def balance(self):
        return sum(self.movements)

    def deposit(self, amount):
        self._check(amount)
        self.movements.append(amount)

    def pay(self, amount):
        self._check(amount)
        if amount > self.balance:
            raise ValueError(f"only {self.balance} left")
        self.movements.append(-amount)

    @staticmethod
    def _check(amount):
        if not isinstance(amount, int) or amount <= 0:
            raise ValueError(f"not a valid amount: {amount!r}")


#---
lan, minh = Wallet(), Wallet()
lan.deposit(100)
lan.pay(30)
for bad in (71, -5, 2.5):
    try:
        lan.pay(bad)
    except ValueError as e:
        print("refused:", e)
print(lan.balance, lan.movements, minh.balance)
` }, lenh: 'python3 wallet.py' }), p('There is only one source of truth. Two variables that must always fit together will one day not fit together.', 'Chỉ có một nguồn sự thật. Hai biến lúc nào cũng phải khớp nhau thì sẽ có ngày không khớp.')] },
  tu: [['instance', 'One object made from a class.', 'Một đối tượng tạo ra từ class.', 'thể hiện'], ['attribute', 'A value that belongs to an object: a.kg.', 'Giá trị thuộc về một đối tượng: a.kg.', 'thuộc tính'], ['class attribute', 'Exists once for all objects.', 'Chỉ có một, mọi đối tượng dùng chung.', 'thuộc tính của lớp'], ['property', 'A method that is read like an attribute.', 'Phương thức được đọc như một thuộc tính.'], ['decorator', 'A line with @ that hands the function or class below it to another function.', 'Dòng có @, đưa hàm hay class bên dưới cho một hàm khác xử lý.'], ['invariant', 'A rule that is always true for a valid object.', 'Luật luôn đúng với một đối tượng hợp lệ.', 'bất biến của đối tượng']],
  chot: [['`self` is written out, `new` does not exist.', '`self` viết rõ ra, không có `new`.'], ['Lists belong into `__init__`, not into the class body.', 'List phải tạo trong `__init__`, không đặt ở thân lớp.'], ['Start with plain attributes; use `@property` when a rule appears.', 'Bắt đầu bằng thuộc tính thường; có luật thì dùng `@property`.'], ['Check in `__init__`, so that invalid objects cannot exist.', 'Kiểm ngay trong `__init__` để đối tượng sai không thể tồn tại.']],
  nguon: [['Classes', ['Tutorial chapter 9.', 'Chương 9 của tài liệu nhập môn.'], 'https://docs.python.org/3/tutorial/classes.html'], ['property', ['Getter, setter and deleter.', 'Getter, setter và deleter.'], 'https://docs.python.org/3/library/functions.html#property']],
});

const B2 = bai({
  so: '4.2', slug: 'py-4-2-ke-thua', ten: ['Inheritance and composition', 'Kế thừa và composition'],
  h2: ['“Is a” or “has a”: the question that saves you later', '“Là một” hay “có một”: câu hỏi cứu bạn về sau'],
  moTa: 'super() và ghi đè phương thức, kế thừa ngoại lệ, vì sao cây kế thừa phình ra, composition với đối tượng truyền vào, duck typing, isinstance và lớp trừu tượng ABC.',
  lead: ['Inheritance is easy to learn and easy to overuse. This lesson shows the two cases in which it is right, then the case in which it hurts, and what experienced people do instead.', 'Kế thừa thì dễ học mà cũng dễ lạm dụng. Bài này cho xem hai trường hợp dùng nó là đúng, rồi trường hợp nó gây đau đầu, và người có kinh nghiệm làm gì thay thế.'],
  khoi: [
    h('1. Inheriting', '1. Kế thừa'),
    chay({ id: '4-2-super', tep: { 'vehicles.py': `
class Vehicle:
    def __init__(self, plate, max_kg):
        self.plate = plate
        self.max_kg = max_kg

    def can_carry(self, kg):
        return kg <= self.max_kg

    def describe(self):
        return f"{self.plate}: up to {self.max_kg} kg"


class CoolTruck(Vehicle):
    def __init__(self, plate, max_kg, degrees):
        super().__init__(plate, max_kg)       # ⟦first the part of the parent|||trước hết là phần của lớp cha⟧
        self.degrees = degrees

    def describe(self):
        return super().describe() + f", cooled to {self.degrees} °C"


for v in (Vehicle("29X1-111", 40), CoolTruck("29C-222", 900, -18)):
    print(v.describe(), v.can_carry(50), isinstance(v, Vehicle), type(v).__name__)
` }, lenh: 'python3 vehicles.py' }),
    p('A cool truck **is a** vehicle: it can stand wherever a vehicle is expected, and all promises of the vehicle hold. That is the test for inheritance. If you forget `super().__init__`, the object has no `plate`, and the error appears much later.', 'Xe lạnh **là một** loại xe: nó đứng được ở mọi chỗ cần một chiếc xe, và mọi lời hứa của xe vẫn đúng. Đó là phép thử cho kế thừa. Quên `super().__init__` thì đối tượng không có `plate`, và lỗi hiện ra mãi về sau.'),
    h('2. The most frequent good use: your own exceptions', '2. Chỗ dùng tốt hay gặp nhất: ngoại lệ của riêng bạn'),
    chay({ id: '4-2-loi', tep: { 'errors.py': `
class ShippingError(Exception):
    """⟦Everything that can go wrong in our own rules.|||Mọi thứ có thể sai trong luật của chính mình.⟧"""


class TooHeavy(ShippingError):
    def __init__(self, kg, limit):
        super().__init__(f"{kg} kg is over the limit of {limit} kg")
        self.kg, self.limit = kg, limit


def load(kg):
    if kg > 40:
        raise TooHeavy(kg, 40)
    return "loaded"


for kg in (12, 55):
    try:
        print(load(kg))
    except ShippingError as e:
        print(type(e).__name__, "|", e, "|", e.kg - e.limit)
` }, lenh: 'python3 errors.py' }),
    p('The caller catches `ShippingError` and gets all of them, but not a `TypeError` that comes from a bug. Chapter 5 continues here.', 'Nơi gọi bắt `ShippingError` là bắt được tất cả, nhưng không bắt nhầm `TypeError` sinh ra từ lỗi lập trình. Chương 5 sẽ nói tiếp.'),
    h('3. Where the tree breaks', '3. Chỗ cái cây gãy'),
    p('A shop sends messages. First there is `EmailNotifier`, then `SmsNotifier`. Then somebody wants a log for both, then retries for SMS only, then a test version. As a tree this becomes `LoggedRetryingSmsNotifier`, and each new wish doubles the number of classes.', 'Một cửa hàng gửi thông báo. Ban đầu có `EmailNotifier`, rồi `SmsNotifier`. Rồi có người muốn ghi log cho cả hai, rồi thử lại chỉ cho SMS, rồi một bản để chạy thử. Vẽ thành cây thì ra `LoggedRetryingSmsNotifier`, và mỗi mong muốn mới lại nhân đôi số lớp.'),
    chay({ id: '4-2-compose', tep: { 'notify.py': `
class Sms:
    def send(self, to, text):
        print(f"SMS to {to}: {text}")


class Retry:
    """⟦has a sender and tries it several times|||có một bộ gửi và thử nó vài lần⟧"""

    def __init__(self, sender, times):
        self.sender, self.times = sender, times

    def send(self, to, text):
        for attempt in range(1, self.times + 1):
            try:
                return self.sender.send(to, text)
            except ConnectionError as e:
                print(f"  attempt {attempt}: {e}")
        raise ConnectionError("gave up")


class Flaky:
    def __init__(self):
        self.calls = 0

    def send(self, to, text):
        self.calls += 1
        if self.calls < 3:
            raise ConnectionError("no signal")
        print(f"finally sent to {to}")


class DeliveryService:
    # ⟦it HAS a notifier; which one is decided outside|||nó CÓ một bộ gửi; bộ nào thì bên ngoài quyết⟧
    def __init__(self, notifier):
        self.notifier = notifier

    def delivered(self, code, phone):
        self.notifier.send(phone, f"{code} has arrived")


DeliveryService(Sms()).delivered("SM-1", "0912")
DeliveryService(Retry(Flaky(), times=3)).delivered("SM-2", "0913")
` }, lenh: 'python3 notify.py' }),
    dong(['DeliveryService', ['has a notifier', 'có một bộ gửi'], ['knows only `send(to, text)`', 'chỉ biết `send(to, text)`']], ['Retry', ['has a sender', 'có một bộ gửi'], ['adds one ability', 'thêm đúng một khả năng']], ['Sms · Flaky · Email', ['do the real work', 'làm việc thật'], ['can be exchanged freely', 'thay nhau thoải mái']]),
    p('This is **composition**: small parts that are put together at the start of the program. `DeliveryService` does not ask what kind of thing it got. Whatever has a `send(to, text)` fits: “if it walks like a duck and quacks like a duck, it is a duck”. Python calls it duck typing, and no common parent class is necessary.', 'Đây là **composition**: những mảnh nhỏ được lắp lại lúc chương trình khởi động. `DeliveryService` không hỏi nó nhận được loại gì. Thứ nào có `send(to, text)` thì dùng được: “đi như vịt, kêu như vịt thì là vịt”. Python gọi đó là duck typing, và không cần lớp cha chung nào.'),
    bang([['Question', 'Câu hỏi'], ['Inheritance', 'Kế thừa'], ['Composition', 'Composition']], [['relation', 'quan hệ'], ['is a', 'là một'], ['has a', 'có một']], [['decided', 'quyết định lúc'], ['when the code is written', 'viết code'], ['when the program starts', 'chương trình khởi động']], [['typical use', 'chỗ hay dùng'], ['exceptions, classes of a framework', 'ngoại lệ, lớp của framework'], ['services, storage, senders', 'dịch vụ, nơi lưu, bộ gửi']], [['for tests', 'khi kiểm thử'], ['difficult to replace a part', 'khó thay một phần'], ['pass a fake in', 'truyền bản giả vào là xong']]),
    h('4. Writing the promise down', '4. Ghi lời hứa ra giấy'),
    chay({ id: '4-2-abc', tep: { 'store.py': `
from abc import ABC, abstractmethod


class Store(ABC):
    @abstractmethod
    def save(self, order): ...


class ListStore(Store):
    def __init__(self):
        self.rows = []

    def save(self, order):
        self.rows.append(order)


class Forgotten(Store):
    pass


ListStore().save("SM-1")
Forgotten()
` }, lenh: 'python3 store.py ⟨1⟩' }),
    p('The three dots `...` stand for “nothing here yet”. An abstract base class refuses to create an object that does not keep the promise. Use it when others write the parts. For your own small programs duck typing plus a `Protocol` (Lesson 4.4) is lighter.', 'Ba dấu chấm `...` nghĩa là “chưa có gì ở đây”. Lớp cơ sở trừu tượng từ chối tạo đối tượng không giữ lời hứa. Dùng khi người khác viết các mảnh ghép. Với chương trình nhỏ của mình thì duck typing cộng `Protocol` (Bài 4.4) nhẹ hơn.'),
    bay(['inheriting from `dict` or `list`', 'kế thừa từ `dict` hay `list`'], '`class Orders(list)` gives everybody 40 methods, among them `clear` and `sort`, and your rules in `append` are ignored by `extend`. Let the class **have** a list and offer only what is allowed.', '`class Orders(list)` cho mọi người 40 phương thức, trong đó có `clear` và `sort`, còn luật bạn viết trong `append` thì `extend` lờ đi. Hãy để class **có** một list và chỉ đưa ra những thao tác được phép.'),
  ],
  lab: { phut: 25, viec: [
    ['Write `Logged(sender)`, which writes every message into a list `history` and passes it on.', 'Viết `Logged(sender)`: ghi mọi tin nhắn vào list `history` rồi chuyển tiếp.'],
    ['Write `Silent()`, which sends nothing. Where is it useful?', 'Viết `Silent()`, không gửi gì cả. Nó có ích ở đâu?'],
    ['Copy `Retry` and `DeliveryService` from the lesson and combine `Logged(Retry(Silent(), 2))` with `DeliveryService` without changing one of the classes.', 'Chép `Retry` và `DeliveryService` từ bài học rồi ghép `Logged(Retry(Silent(), 2))` với `DeliveryService` mà không sửa class nào.'],
  ], dat: ['you get the line below: `history` contains the message, and the sender printed nothing.', 'ra đúng dòng bên dưới: `history` có tin nhắn, còn bộ gửi không in gì.'],
  giai: [chay({ id: '4-2-lab', tep: { 'combine.py': `
class Silent:
    def send(self, to, text):
        pass


class Logged:
    def __init__(self, sender):
        self.sender, self.history = sender, []

    def send(self, to, text):
        self.history.append((to, text))
        self.sender.send(to, text)


class Retry:
    def __init__(self, sender, times):
        self.sender, self.times = sender, times

    def send(self, to, text):
        for attempt in range(1, self.times + 1):
            try:
                return self.sender.send(to, text)
            except ConnectionError as e:
                print(f"  attempt {attempt}: {e}")
        raise ConnectionError("gave up")


class DeliveryService:
    def __init__(self, notifier):
        self.notifier = notifier

    def delivered(self, code, phone):
        self.notifier.send(phone, f"{code} has arrived")


#---
log = Logged(Retry(Silent(), 2))
DeliveryService(log).delivered("SM-9", "0914")
print(log.history)
` }, lenh: 'python3 combine.py' }), p('`Silent` is for tests and for a dry run: the program does everything except bothering real customers.', '`Silent` dùng khi kiểm thử và khi chạy thử: chương trình làm mọi việc, trừ việc làm phiền khách thật.')] },
  tu: [['inheritance', 'A class takes over everything from another one: “is a”.', 'Một lớp nhận hết mọi thứ của lớp khác: “là một”.', 'kế thừa'], ['composition', 'An object uses other objects: “has a”.', 'Đối tượng dùng các đối tượng khác: “có một”.'], ['override', 'To replace a method of the parent class.', 'Thay phương thức của lớp cha.', 'ghi đè'], ['duck typing', 'What counts is the method, not the class.', 'Quan trọng là có phương thức đó, không phải thuộc lớp nào.'], ['abstract base class', 'A class with promises that subclasses must keep.', 'Lớp chứa các lời hứa mà lớp con phải giữ.', 'lớp cơ sở trừu tượng']],
  chot: [['Inherit only for a real “is a”; exceptions are the best example.', 'Chỉ kế thừa khi đúng là “là một”; ngoại lệ là ví dụ đẹp nhất.'], ['Pass parts in from outside: exchangeable and testable.', 'Truyền các mảnh từ ngoài vào: thay được và kiểm thử được.'], ['Duck typing needs no common parent.', 'Duck typing không cần lớp cha chung.'], ['Do not inherit from list or dict.', 'Đừng kế thừa từ list hay dict.']],
  lien: [[['Designing code that is easy to test', 'Thiết kế code dễ test'], ['Passing dependencies in, pure core, ports and adapters, in the testing course.', 'Truyền phụ thuộc vào, lõi thuần, ports and adapters, ở khoá Testing.'], '/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke']],
  nguon: [['Inheritance', ['With more examples.', 'Có thêm ví dụ.'], 'https://docs.python.org/3/tutorial/classes.html#inheritance'], ['abc', ['Abstract base classes.', 'Lớp cơ sở trừu tượng.'], 'https://docs.python.org/3/library/abc.html']],
});

const B3 = bai({
  so: '4.3', slug: 'py-4-3-dataclass', ten: ['Dataclasses for data-holding objects', 'Dataclass cho object chỉ chứa dữ liệu'],
  h2: ['Five lines instead of thirty, and no spelling mistakes in keys', 'Năm dòng thay cho ba mươi, và hết cảnh gõ sai tên khoá'],
  moTa: '@dataclass sinh __init__, __repr__ và __eq__; mặc định với field(default_factory); __post_init__ để kiểm; frozen và replace; slots và order; asdict; vì sao dict lộn xộn khi chương trình lớn; giới hạn: không kiểm kiểu lúc chạy.',
  lead: ['Dicts are quick, and after three weeks nobody knows any more which keys an order has. A dataclass gives the record a name and a fixed list of fields; the editor completes them, and a typing error is an error.', 'Dict thì nhanh, và sau ba tuần không ai còn nhớ một đơn hàng có những khoá nào. Dataclass đặt tên cho bản ghi và cho nó một danh sách trường cố định; trình soạn thảo gợi ý được, còn gõ sai thì báo lỗi.'],
  khoi: [
    h('1. The same record as dict and as dataclass', '1. Cùng một bản ghi, viết bằng dict và bằng dataclass'),
    chay({ id: '4-3-so', tep: { 'record.py': `
from dataclasses import dataclass


@dataclass
class Order:
    code: str
    kg: float
    express: bool = False


d = {"code": "SM-1", "kg": 2.5}
d["expres"] = True                         # ⟦typing error, nobody complains|||gõ sai, không ai kêu⟧
print(d.get("express", False))

a = Order("SM-1", 2.5)
b = Order(code="SM-1", kg=2.5)
print(a)
print(a == b, a is b)
a.kg += 1
print(a.kg, a.express)
try:
    Order("SM-2")
except TypeError as e:
    print(e)
` }, lenh: 'python3 record.py' }),
    p('`@dataclass` reads the lines with a type and writes `__init__`, a readable `__repr__` and a comparison by content for you. The annotations are compulsory here, because they name the fields.', '`@dataclass` đọc các dòng có ghi kiểu rồi viết giúp bạn `__init__`, một `__repr__` dễ đọc và phép so sánh theo nội dung. Ở đây bắt buộc phải ghi kiểu, vì chính chúng nêu tên các trường.'),
    h('2. Lists, checks, unchangeable records', '2. List, phép kiểm, bản ghi không sửa được'),
    chay({ id: '4-3-day-du', tep: { 'order.py': `
from dataclasses import asdict, dataclass, field, replace


@dataclass(frozen=True, slots=True, kw_only=True)
class Order:
    code: str
    kg: float
    tags: list[str] = field(default_factory=list)  # ⟦a new list for every object|||mỗi đối tượng một list mới⟧

    def __post_init__(self):
        if self.kg <= 0:
            raise ValueError(f"{self.code}: weight must be positive")

    @property
    def fee(self):
        return 15_000 + round(self.kg * 4_000)


a = Order(code="SM-1", kg=2)
b = replace(a, kg=5)                                   # ⟦a changed copy|||một bản chép đã đổi⟧
print(a, b.fee)
print(asdict(b))
for action in (lambda: setattr(a, "kg", 9), lambda: Order(code="SM-2", kg=0)):
    try:
        action()
    except Exception as e:
        print(type(e).__name__, "|", e)
` }, lenh: 'python3 order.py' }),
    bang([['Option', 'Tuỳ chọn'], ['Effect', 'Tác dụng'], ['Use it', 'Dùng khi']], ['`frozen=True`', ['no attribute can be changed', 'không sửa được thuộc tính nào'], ['nearly always for data that is passed around', 'gần như luôn luôn, với dữ liệu truyền qua lại']], ['`slots=True`', ['less memory, and new attributes by mistake are refused', 'tốn ít bộ nhớ hơn, và không cho thêm nhầm thuộc tính mới'], ['many objects', 'có nhiều đối tượng']], ['`kw_only=True`', ['every field must be named', 'phải ghi tên từng trường'], ['more than three fields', 'có hơn ba trường']], ['`order=True`', ['`<` and sorting, field by field', '`<` và sắp xếp, so từng trường'], ['the order of the fields makes sense', 'thứ tự các trường có ý nghĩa']]),
    p('`setattr(a, "kg", 9)` is `a.kg = 9` written as a call, because an assignment cannot stand in a `lambda`. `tags: list[str] = []` would be refused with an error: dataclasses know the trap of Lesson 2.2. `default_factory=list` calls `list()` for every new object.', '`setattr(a, "kg", 9)` chính là `a.kg = 9` viết thành lời gọi, vì trong `lambda` không đặt được phép gán. Viết `tags: list[str] = []` sẽ bị từ chối ngay: dataclass biết cái bẫy của Bài 2.2. `default_factory=list` gọi `list()` cho từng đối tượng mới.'),
    h('3. What a dataclass does not do', '3. Điều dataclass không làm'),
    chay({ id: '4-3-khong-kiem', tep: { 'trust.py': `
from dataclasses import dataclass


@dataclass
class Order:
    code: str
    kg: float


o = Order(code=42, kg="heavy")
print(o)
` }, lenh: 'python3 trust.py' }),
    p('Types are notes for tools and people. At run time nobody checks them, just like TypeScript types vanish after compiling. Inside your program this is enough: `pyright` finds the mistake before the start (Chapter 6). For data from outside you need a check at run time: Pydantic, Lesson 4.5.', 'Kiểu chỉ là ghi chú cho công cụ và cho người đọc. Lúc chạy không ai kiểm chúng, y như kiểu của TypeScript biến mất sau khi biên dịch. Bên trong chương trình thì vậy là đủ: `pyright` tìm ra lỗi trước khi chạy (Chương 6). Với dữ liệu bên ngoài thì phải kiểm lúc chạy: Pydantic, Bài 4.5.'),
    bang([['', ''], 'dict', 'NamedTuple', 'dataclass', 'Pydantic'], [['fields fixed', 'trường cố định'], ['no', 'không'], ['yes', 'có'], ['yes', 'có'], ['yes', 'có']], [['can be changed', 'sửa được'], ['yes', 'có'], ['no', 'không'], ['your choice', 'tuỳ chọn'], ['your choice', 'tuỳ chọn']], [['checks at run time', 'kiểm lúc chạy'], ['no', 'không'], ['no', 'không'], ['only what you write', 'chỉ thứ bạn tự viết'], ['yes, and converts', 'có, và đổi kiểu']], [['needs installation', 'phải cài thêm'], ['no', 'không'], ['no', 'không'], ['no', 'không'], ['yes', 'có']], [['typical place', 'chỗ thường dùng'], ['JSON on its way', 'JSON đang chuyền tay'], ['small pair or triple', 'cặp hay bộ ba nhỏ'], ['inside the program', 'bên trong chương trình'], ['at the entrance', 'ở cửa vào']]),
    p('`NamedTuple` is a tuple whose parts have names, `class Stop(NamedTuple): city: str; km: int`. You will meet it in other people’s code; for your own records take a dataclass.', '`NamedTuple` là tuple mà các phần có tên, `class Stop(NamedTuple): city: str; km: int`. Bạn sẽ gặp nó trong code của người khác; còn bản ghi của mình thì dùng dataclass.'),
    bay(['frozen is not deep', 'frozen không khoá sâu'], '`a.tags = []` is refused, but `a.tags.append("x")` works, because the list itself can still change. Use a tuple for the field if it has to be truly fixed.', '`a.tags = []` bị từ chối, nhưng `a.tags.append("x")` vẫn chạy, vì bản thân list vẫn sửa được. Muốn cố định thật thì để trường đó là tuple.'),
    js(['`{ code: "SM-1", kg: 2 }`', '`Order(code="SM-1", kg=2)`', ''], ['`{ ...a, kg: 5 }`', '`replace(a, kg=5)`', ''], ['`Object.freeze(a)`', '`frozen=True`', ['Both are shallow.', 'Cả hai đều chỉ khoá một tầng.']], ['`interface Order { … }`', '`@dataclass class Order:`', ['The dataclass also exists at run time.', 'Dataclass còn tồn tại cả lúc chạy.']]),
  ],
  lab: { phut: 25, viec: [
    ['Write a frozen dataclass `Money(amount: int, currency: str)` with an addition `plus(other)` that refuses different currencies.', 'Viết dataclass frozen `Money(amount: int, currency: str)` có phép cộng `plus(other)`, từ chối khi khác loại tiền.'],
    ['Write `Invoice(number, lines)` with `lines` as a tuple of `Money` and a property `total`. An invoice without lines is not allowed.', 'Viết `Invoice(number, lines)` với `lines` là tuple các `Money` và property `total`. Không cho phép hoá đơn không có dòng nào.'],
    ['Turn an invoice into a dict with `asdict` and look at the nested parts.', 'Đổi hoá đơn thành dict bằng `asdict` rồi xem các phần lồng bên trong.'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '4-3-lab', tep: { 'invoice.py': `
from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class Money:
    amount: int
    currency: str = "VND"

    def plus(self, other):
        if self.currency != other.currency:
            raise ValueError(
                f"{self.currency} and {other.currency} cannot be added"
            )
        return Money(self.amount + other.amount, self.currency)


@dataclass(frozen=True)
class Invoice:
    number: str
    lines: tuple[Money, ...]

    def __post_init__(self):
        if not self.lines:
            raise ValueError("an invoice needs at least one line")

    @property
    def total(self):
        result = self.lines[0]
        for line in self.lines[1:]:
            result = result.plus(line)
        return result


#---
inv = Invoice("HD-1", (Money(135_000), Money(45_000)))
print(inv.total, asdict(inv))
for bad in (
    lambda: Invoice("HD-2", ()),
    lambda: Invoice("HD-3", (Money(1), Money(1, "USD"))).total,
):
    try:
        bad()
    except ValueError as e:
        print("refused:", e)
` }, lenh: 'python3 invoice.py' })] },
  tu: [['dataclass', 'A class for data; Python writes the routine methods.', 'Lớp chứa dữ liệu; Python viết giúp các phương thức quen thuộc.'], ['default_factory', 'A function that creates the default for each object.', 'Hàm tạo giá trị mặc định cho từng đối tượng.'], ['frozen', 'Attributes cannot be changed after creation.', 'Tạo xong thì không sửa được thuộc tính.', 'đóng băng'], ['__post_init__', 'Runs after the generated __init__; the place for checks.', 'Chạy sau __init__ được sinh ra; chỗ để kiểm.'], ['annotation', 'The note about a type: kg: float.', 'Ghi chú về kiểu: kg: float.', 'chú thích kiểu']],
  chot: [['A record with a name is better than a dict with secrets.', 'Bản ghi có tên tốt hơn một dict đầy bí mật.'], ['`frozen=True`, and `replace` for a changed copy.', '`frozen=True`, và `replace` để có bản đã đổi.'], ['Lists need `field(default_factory=list)`.', 'List phải dùng `field(default_factory=list)`.'], ['Types are not checked at run time.', 'Kiểu không được kiểm lúc chạy.']],
  nguon: [['dataclasses', ['All options.', 'Mọi tuỳ chọn.'], 'https://docs.python.org/3/library/dataclasses.html'], ['PEP 557', ['Why they were created.', 'Vì sao chúng ra đời.'], 'https://peps.python.org/pep-0557/']],
});

const B4 = bai({
  so: '4.4', slug: 'py-4-4-dunder', ten: ['Dunder methods and protocols', 'Dunder method và protocol'],
  h2: ['How your own objects take part in len, ==, in and for', 'Để đối tượng của bạn dùng được với len, ==, in và for'],
  moTa: 'Phương thức hai gạch dưới: __repr__ và __str__, __eq__ và __hash__, __len__, __iter__, __contains__, __getitem__, __add__, __enter__; NotImplemented; Protocol để công cụ kiểm duck typing, có chạy pyright thật.',
  lead: ['`len(x)` calls `x.__len__()`. `a == b` calls `a.__eq__(b)`. The names with two underscores on both sides, “dunder”, are the sockets of the language. You never call them yourself; you fill them in, and the normal syntax works with your objects.', '`len(x)` gọi `x.__len__()`. `a == b` gọi `a.__eq__(b)`. Những cái tên có hai gạch dưới ở hai đầu, gọi là “dunder”, là các ổ cắm của ngôn ngữ. Bạn không tự gọi chúng; bạn điền vào, và cú pháp bình thường chạy được với đối tượng của bạn.'],
  khoi: [
    h('1. Show yourself: __repr__', '1. Tự giới thiệu: __repr__'),
    chay({ id: '4-4-repr', tep: { 'show.py': `
class Plain:
    def __init__(self, code):
        self.code = code


class Order(Plain):
    def __repr__(self):  # ⟦for developers: exact, in logs and lists|||cho lập trình viên: chính xác, hiện trong log và list⟧
        return f"Order({self.code!r})"

    def __str__(self):                  # ⟦for users: print and f-strings|||cho người dùng: print và f-string⟧
        return f"order {self.code}"


print(str(Plain("SM-1")).startswith("<__main__.Plain object at 0x"))
o = Order("SM-1")
print(o, [o], f"{o} / {o!r}")
` }, lenh: 'python3 show.py' }),
    p('Without `__repr__` your log says `<__main__.Plain object at 0x104f3>`, and at three in the morning that helps nobody. If you write only one of the two, write `__repr__`; `str()` falls back to it.', 'Thiếu `__repr__` thì log của bạn ghi `<__main__.Plain object at 0x104f3>`, và lúc ba giờ sáng thứ đó chẳng giúp được ai. Chỉ viết một trong hai thì hãy viết `__repr__`; `str()` sẽ dùng tạm nó.'),
    h('2. A collection of your own', '2. Một tập hợp của riêng bạn'),
    chay({ id: '4-4-tap', tep: { 'route.py': `
class Route:
    """⟦An ordered list of stops without duplicates.|||Danh sách điểm dừng có thứ tự, không trùng.⟧"""

    def __init__(self, stops=()):
        self._stops = []
        for s in stops:
            self.add(s)

    def add(self, stop):
        if stop not in self:
            self._stops.append(stop)

    def __len__(self):
        return len(self._stops)

    def __iter__(self):
        return iter(self._stops)

    def __contains__(self, stop):
        return stop.casefold() in (s.casefold() for s in self._stops)

    def __getitem__(self, index):
        return self._stops[index]

    def __add__(self, other):
        if not isinstance(other, Route):
            return NotImplemented
        return Route([*self, *other])

    def __repr__(self):
        return f"Route({self._stops!r})"


r = Route(["HN", "HP", "HN"]) + Route(["DN"])
print(r, len(r), r[0], r[-1], Route(["HN", "hn"]))
print("hp" in r, sorted(r), [s for s in r if s != "HP"], bool(Route()))
r + ["CT"]
` }, lenh: 'python3 route.py' }),
    p('Eight short methods, and the class works with `len`, `for`, `in`, `[ ]`, `+`, `sorted` and `if route:` (empty means `len` 0, and that is false). `NotImplemented` says “I cannot do this”; Python then asks the other side and finally raises a clear `TypeError`.', 'Tám phương thức ngắn, và class dùng được với `len`, `for`, `in`, `[ ]`, `+`, `sorted` và cả `if route:` (rỗng thì `len` bằng 0, tức là false). `NotImplemented` nghĩa là “tôi không làm được việc này”; Python hỏi bên kia, rồi cuối cùng báo một `TypeError` rõ ràng.'),
    h('3. Equality and hash belong together', '3. Bằng nhau và mã băm đi với nhau'),
    chay({ id: '4-4-eq', tep: { 'equal.py': `
class Phone:
    def __init__(self, number):
        self.number = number.replace(" ", "")

    def __eq__(self, other):
        return isinstance(other, Phone) and self.number == other.number


a, b = Phone("0912 345 678"), Phone("0912345678")
print(a == b)
try:
    {a}
except TypeError as e:
    print(e)

# ⟦normally written inside the class|||bình thường viết ngay trong class⟧
Phone.__hash__ = lambda self: hash(self.number)
print(len({a, b}))
` }, lenh: 'python3 equal.py' }),
    p('Whoever defines `__eq__` loses the automatic hash: equal objects must have equal hashes, and Python cannot guess yours. A dataclass with `frozen=True` does both correctly. That is one more reason to take a dataclass and to write dunders by hand only for special behaviour.', 'Ai tự viết `__eq__` thì mất mã băm có sẵn: hai đối tượng bằng nhau phải có mã băm bằng nhau, mà Python không đoán được mã của bạn. Dataclass có `frozen=True` làm đúng cả hai. Đó là thêm một lý do để dùng dataclass, và chỉ viết dunder bằng tay khi cần hành vi đặc biệt.'),
    bang([['You write', 'Bạn viết'], ['Python calls', 'Python gọi'], ['Remark', 'Ghi chú']], ['`repr(x)`, `[x]`', '`__repr__`', ['always write it', 'luôn nên viết']], ['`a == b`, `a < b`', '`__eq__`, `__lt__`', ['with `__lt__`, `sorted` works', 'có `__lt__` là `sorted` chạy được']], ['`len(x)`, `if x:`', '`__len__`, `__bool__`', ''], ['`for y in x`', '`__iter__`', ''], ['`x[i]`, `x[i] = v`', '`__getitem__`, `__setitem__`', ''], ['`x(…)`', '`__call__`', ['objects that behave like functions', 'đối tượng dùng như hàm']], ['`with x:`', '`__enter__`, `__exit__`', ['Lesson 5.2', 'Bài 5.2']]),
    h('4. Protocol: duck typing that a tool can check', '4. Protocol: duck typing mà công cụ kiểm được'),
    chay({ id: '4-4-protocol', tep: { 'notify.py': `
from typing import Protocol


class Sender(Protocol):
    def send(self, to: str, text: str) -> None: ...


class Sms:
    def send(self, to: str, text: str) -> None:
        print(f"SMS to {to}: {text}")


class Fax:
    def transmit(self, to: str) -> None:
        print("beep")


def notify(sender: Sender, to: str) -> None:
    sender.send(to, "your order has arrived")


notify(Sms(), "0912")
notify(Fax(), "0243")
` }, lenh: ['pyright notify.py', 'python3 notify.py ⟨1⟩'] }),
    p('Read `to: str` as “`to` should be a text” and `-> None` as “returns nothing”; Chapter 6 is about such type hints, and `pyright` is installed there, too. `Sms` does not mention `Sender` anywhere; it fits because it has the right method. That is an `interface` as in TypeScript. `pyright` finds the fax before the program runs. Without the tool, the same error comes at run time, perhaps on the one day when somebody really sends a fax.', 'Đọc `to: str` là “`to` nên là chuỗi”, `-> None` là “không trả về gì”; Chương 6 nói kỹ về type hint, và `pyright` cũng được cài ở đó. `Sms` không hề nhắc tới `Sender`; nó khớp vì có đúng phương thức. Đó chính là `interface` như trong TypeScript. `pyright` tìm ra chiếc máy fax trước khi chương trình chạy. Không có công cụ thì lỗi đó hiện ra lúc chạy, có khi đúng vào cái ngày có người thật sự gửi fax.'),
    bay(['clever operators', 'toán tử quá tài'], '`order + customer` or `truck << parcel` may look elegant and tell nobody anything. Define operators only where their meaning is obvious: adding money, joining routes. Otherwise a method with a name.', '`order + customer` hay `truck << parcel` trông có vẻ hay mà chẳng ai hiểu. Chỉ định nghĩa toán tử ở chỗ ý nghĩa hiển nhiên: cộng tiền, nối tuyến. Còn lại thì dùng phương thức có tên.'),
    kexau('`__repr__` ends up in logs, error reports and chat channels. An object `User` that prints its password or token there gives away more than any break-in. Dataclasses print every field.\nDefence: `password: str = field(repr=False)` hides the field, and tokens belong in a type that does not print itself, such as `SecretStr` of Pydantic. Search your logs for `Bearer ` once a month.', '`__repr__` rốt cuộc nằm trong log, báo cáo lỗi và kênh chat. Một đối tượng `User` in ra mật khẩu hay token ở đó thì còn lộ nhiều hơn cả một vụ đột nhập. Dataclass in ra mọi trường.\nCách phòng: `password: str = field(repr=False)` giấu trường đó đi, còn token thì để trong kiểu không tự in ra, như `SecretStr` của Pydantic. Mỗi tháng một lần, hãy tìm chữ `Bearer ` trong log của mình.'),
  ],
  lab: { phut: 25, viec: [
    ['Write a class `Basket` with `add(name, price, count=1)`. Adding the same name again increases the count.', 'Viết class `Basket` có `add(name, price, count=1)`. Thêm lại cùng tên thì tăng số lượng.'],
    ['Make these work: `len(basket)` (number of pieces), `"tea" in basket`, `for name, count, sum in basket`, `print([basket])`.', 'Làm cho những thứ này chạy: `len(basket)` (tổng số món), `"tea" in basket`, `for name, count, sum in basket`, `print([basket])`.'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '4-4-lab', tep: { 'basket.py': `
class Basket:
    def __init__(self):
        self._lines = {}                      # ⟦name -> [price, count]|||tên -> [giá, số lượng]⟧

    def add(self, name, price, count=1):
        line = self._lines.setdefault(name, [price, 0])
        line[1] += count

    def __len__(self):
        return sum(count for _, count in self._lines.values())

    def __contains__(self, name):
        return name in self._lines

    def __iter__(self):
        for name, (price, count) in self._lines.items():
            yield name, count, price * count

    def __repr__(self):
        return f"Basket({len(self)} pieces, {sum(s for _, _, s in self):,} VND)"


#---
basket = Basket()
basket.add("tea", 15_000)
basket.add("cake", 30_000, 2)
basket.add("tea", 15_000)
print(len(basket), "tea" in basket, "ink" in basket)
for name, count, total in basket:
    print(f"{name:<5}{count} {total:>7,}")
print([basket])
` }, lenh: 'python3 basket.py' })] },
  tu: [['dunder method', 'A method with two underscores on both sides, called by the language.', 'Phương thức có hai gạch dưới ở hai đầu, do ngôn ngữ gọi.'], ['__repr__', 'The exact text for developers.', 'Chuỗi chính xác dành cho lập trình viên.'], ['NotImplemented', '“This combination I cannot do.”', '“Kiểu kết hợp này tôi không làm được.”'], ['Protocol', 'An interface that fits by its methods, without inheritance.', 'Giao diện khớp nhờ có đủ phương thức, không cần kế thừa.'], ['pyright', 'A tool that checks types without running the program.', 'Công cụ kiểm kiểu mà không cần chạy chương trình.']],
  chot: [['Write `__repr__` for every class that you will see in a log.', 'Lớp nào sẽ xuất hiện trong log thì viết `__repr__`.'], ['Fill the sockets, and `len`, `in` and `for` work.', 'Điền vào các ổ cắm là `len`, `in`, `for` chạy được.'], ['`__eq__` needs `__hash__`; frozen dataclasses do both.', '`__eq__` phải kèm `__hash__`; dataclass frozen làm cả hai.'], ['A Protocol writes duck typing down so that tools can check it.', 'Protocol ghi duck typing ra để công cụ kiểm được.']],
  nguon: [['Data model: special method names', ['The complete reference.', 'Tài liệu tra cứu đầy đủ.'], 'https://docs.python.org/3/reference/datamodel.html#special-method-names'], ['Protocols', ['Explained by the typing documentation.', 'Giải thích trong tài liệu về kiểu.'], 'https://typing.python.org/en/latest/spec/protocol.html']],
});

const B5 = bai({
  so: '4.5', slug: 'py-4-5-pydantic', ten: ['Pydantic: check data at the entrance', 'Pydantic: kiểm dữ liệu ngay ở cửa vào'],
  h2: ['Everything from outside is a claim until it has been checked', 'Mọi thứ từ bên ngoài chỉ là lời khai cho tới khi được kiểm'],
  moTa: 'BaseModel, đổi kiểu và báo mọi lỗi cùng lúc, Field với giới hạn, Literal, validator sửa dữ liệu Việt Nam, extra="forbid", model lồng nhau, đọc JSON, model_dump, chế độ strict, và chỗ đặt Pydantic trong chương trình; nền cho FastAPI và đầu ra có cấu trúc của AI.',
  lead: ['An API, an Excel file, a form, an answer of an AI model: all of them deliver text that somebody claims to be an order. Pydantic turns this claim into an object with correct types, or it tells you exactly what is wrong. FastAPI and most AI libraries are built on it, so this lesson pays off several times.', 'Một API, một tệp Excel, một form, một câu trả lời của mô hình AI: tất cả đều giao cho bạn chữ, kèm lời khai rằng đây là một đơn hàng. Pydantic biến lời khai đó thành đối tượng đúng kiểu, hoặc nói chính xác chỗ nào sai. FastAPI và phần lớn thư viện AI dựng trên nó, nên bài này sinh lời nhiều lần.'],
  khoi: [
    p('Pydantic is not part of the standard library. Install it in the virtual environment: `python -m pip install pydantic` (this lesson was run with version 2.14).', 'Pydantic không thuộc thư viện chuẩn. Cài vào môi trường ảo: `python -m pip install pydantic` (bài này chạy bằng bản 2.14).'),
    h('1. From dirty to typed', '1. Từ dữ liệu bẩn tới dữ liệu đúng kiểu'),
    chay({ id: '4-5-mau', tep: { 'order.py': `
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, ValidationError


class Order(BaseModel):
    code: str = Field(pattern=r"^SM-\\d+$")
    kg: float = Field(gt=0, le=1000)
    city: Literal["HN", "DN", "HCM"]
    day: date
    express: bool = False


good = {"code": "SM-7", "kg": "2.5", "city": "HN", "day": "2026-12-23"}
o = Order.model_validate({**good, "express": "yes"})
print(repr(o))
print(o.kg * 2, o.day.year, o.express)

try:
    Order.model_validate(
        {"code": "7", "kg": -1, "city": "Hanoi", "day": "23/12/2026"}
    )
except ValidationError as e:
    print(e.error_count(), "problems")
    for err in e.errors():
        print(f"  {err['loc'][0]:<5} {err['msg']}   (got {err['input']!r})")
` }, lenh: 'python3 order.py' }),
    ul(['Good text is **converted**: `"2.5"` becomes 2.5, `"2026-12-23"` a real date.', 'Chuỗi hợp lệ được **đổi kiểu**: `"2.5"` thành 2.5, `"2026-12-23"` thành ngày thật.'], ['Bad data is refused, and **all** problems come at once. That is worth gold for the person who has to correct an Excel file.', 'Dữ liệu sai bị từ chối, và **mọi** vấn đề được báo cùng lúc. Với người phải sửa tệp Excel thì điều này quý như vàng.'], ['`Literal["HN", "DN"]` allows exactly these values. `pattern` is a regular expression as in JavaScript: `^SM-`, then one or more digits, then the end (`$`). Lesson 5.6 covers them.', '`Literal["HN", "DN"]` chỉ cho đúng những giá trị này. `pattern` là biểu thức chính quy như trong JavaScript: `^SM-`, rồi một hay nhiều chữ số, rồi hết (`$`). Bài 5.6 nói kỹ.'], ['After this line the rest of the program may trust every field.', 'Qua dòng này rồi thì phần còn lại của chương trình được phép tin mọi trường.']),
    h('2. Teach it your local habits', '2. Dạy nó thói quen địa phương'),
    chay({ id: '4-5-validator', tep: { 'amounts.py': `
${DOC_TIEN}
`, 'local.py': `
from datetime import date, datetime

from amounts import amount_of
from pydantic import BaseModel, ConfigDict, field_validator


class Row(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    customer: str
    amount: int
    day: date

    @field_validator("amount", mode="before")
    @classmethod
    def vietnamese_amount(cls, value):
        """'1.250.000 đ' -> 1250000"""
        if not isinstance(value, str):
            return value
        amount = amount_of(value)
        if amount is None:
            raise ValueError("expected an amount like 1.250.000")
        return amount

    @field_validator("day", mode="before")
    @classmethod
    def vietnamese_day(cls, value):
        """'23/12/2026' -> date"""
        if isinstance(value, str) and "/" in value:
            return datetime.strptime(value, "%d/%m/%Y").date()
        return value


print(Row(customer="  Lê Thị Hoa ", amount="1.250.000 đ", day="23/12/2026"))
for amount in ("12.500đ", "12.5 đ", "12,5", "", "abc"):
    try:
        row = Row(customer="An", amount=amount, day="2026-12-23")
        print(repr(amount), row.amount)
    except ValueError as e:   # ⟦ValidationError is a ValueError|||ValidationError là một loại ValueError⟧
        print(repr(amount), "refused,", str(e).splitlines()[0])
try:
    Row(customer="An", amount="abc", day="2026-12-23", is_admin=True)
except ValueError as e:
    print(e)
` }, an: ['amounts.py'], lenh: 'python3 local.py' }),
    p('`amounts.py` holds the strict function `amount_of` from Lesson 1.4. A validator refuses a value by raising a `ValueError`; Pydantic catches it and adds the address. `mode="before"` runs before the conversion, so you can repair the notation. `extra="forbid"` refuses fields that nobody has asked for; without it they are silently dropped.', '`amounts.py` chứa hàm khắt khe `amount_of` của Bài 1.4. Validator từ chối bằng cách ném `ValueError`; Pydantic bắt lấy và thêm địa chỉ. `mode="before"` chạy trước bước đổi kiểu, nên bạn sửa được cách viết. `extra="forbid"` từ chối những trường không ai xin; thiếu nó thì chúng bị bỏ đi trong im lặng.'),
    h('3. Nested data, JSON in and out', '3. Dữ liệu lồng nhau, JSON vào và ra'),
    chay({ id: '4-5-json', tep: { 'nested.py': `
from pydantic import BaseModel, computed_field


class Item(BaseModel):
    name: str
    price: int
    count: int = 1


class Order(BaseModel):
    code: str
    items: list[Item]

    @computed_field
    @property
    def total(self) -> int:
        return sum(i.price * i.count for i in self.items)


text = """
{"code": "SM-7", "items": [
  {"name": "tea", "price": 15000, "count": 2},
  {"name": "cake", "price": "30000"}
]}"""
order = Order.model_validate_json(text)
print(order.items[1].price + 1, order.total)
print(order.model_dump_json(exclude={"items"}))
print(order.model_dump()["items"][0])
try:
    Order.model_validate_json('{"code": "SM-8", "items": [{"name": "tea"}]}')
except ValueError as e:
    print(str(e).splitlines()[1])
` }, lenh: 'python3 nested.py' }),
    p('The address of the error, `items.0.price`, points into the nested structure: first item, field price. This is also how “structured output” of language models works: you describe the wanted answer as a model, check the reply with it, and ask again if it does not fit.', 'Địa chỉ của lỗi, `items.0.price`, chỉ thẳng vào cấu trúc lồng nhau: món đầu tiên, trường price. “Đầu ra có cấu trúc” của mô hình ngôn ngữ cũng chạy theo cách này: bạn mô tả câu trả lời mong muốn bằng một model, kiểm câu trả lời bằng chính nó, không khớp thì hỏi lại.'),
    h('4. Where it belongs', '4. Nên đặt nó ở đâu'),
    dong([['outside', 'bên ngoài'], ['JSON, CSV, form, AI', 'JSON, CSV, form, AI'], ['claims', 'lời khai']], [['entrance', 'cửa vào'], ['Pydantic model', 'model Pydantic'], ['checks and converts, once', 'kiểm và đổi kiểu, một lần']], [['inside', 'bên trong'], ['functions, dataclasses', 'hàm, dataclass'], ['trust the types', 'tin vào kiểu']], [['exit', 'cửa ra'], '`model_dump`', ['back to JSON', 'trở lại JSON']]),
    js(['zod: `z.object({ kg: z.number() })`', '`class Order(BaseModel): kg: float`', ['The same idea.', 'Cùng một ý tưởng.']], ['`schema.parse(x)`', '`Order.model_validate(x)`', ''], ['`schema.safeParse(x)`', '`try … except ValidationError`', ''], ['`z.infer<typeof schema>`', ['not necessary', 'không cần'], ['The class is the type.', 'Chính class đã là kiểu.']]),
    bay(['friendly conversion', 'đổi kiểu quá dễ dãi'], 'By default `"yes"`, `"1"` and `"on"` become `True`, and `"12"` becomes 12. That is right for forms and CSV. Between two of your own services it hides mistakes; then use `ConfigDict(strict=True)`.', 'Mặc định thì `"yes"`, `"1"`, `"on"` đều thành `True`, còn `"12"` thành 12. Với form và CSV thì đúng ý. Giữa hai dịch vụ của chính mình thì nó che lỗi; khi đó dùng `ConfigDict(strict=True)`.'),
    chay({ id: '4-5-strict', tep: { 'strict.py': `
from pydantic import BaseModel, ConfigDict


class Loose(BaseModel):
    paid: bool


class Strict(Loose):
    model_config = ConfigDict(strict=True)


print(Loose(paid="yes"), Loose(paid=1))
try:
    Strict(paid="yes")
except ValueError as e:
    print(str(e).splitlines()[2].strip())
` }, lenh: 'python3 strict.py' }),
    kexau('Remember the attack of Lesson 2.1: additional fields such as `is_admin`. With `extra="forbid"` the request is refused, and the message in the log shows that somebody is trying. The second attack is size: a list with ten million items passes `list[Item]` without a complaint.\nDefence: limits everywhere, `items: list[Item] = Field(max_length=100)` and `name: str = Field(max_length=200)`. And do not send the full error text to strangers: it repeats the input, including a mistyped password.', 'Nhớ lại đòn ở Bài 2.1: gửi thêm trường như `is_admin`. Có `extra="forbid"` thì request bị từ chối, và dòng log cho thấy có người đang thử. Đòn thứ hai là kích thước: một list mười triệu món vẫn lọt qua `list[Item]` mà không ai kêu.\nCách phòng: chỗ nào cũng có giới hạn, `items: list[Item] = Field(max_length=100)` và `name: str = Field(max_length=200)`. Và đừng gửi nguyên văn thông báo lỗi cho người lạ: nó lặp lại dữ liệu nhập, kể cả một mật khẩu gõ nhầm chỗ.'),
  ],
  lab: { phut: 30, viec: [
    ['Write a model `Contact` with `name` (1 to 60 characters), `phone` (10 digits beginning with 0; spaces, dots and `+84` are allowed in the input) and `age` (0 to 120, may be missing: write the type as `int | None`, “a whole number or nothing”, with `default=None`).', 'Viết model `Contact` có `name` (1 tới 60 ký tự), `phone` (10 chữ số bắt đầu bằng 0; đầu vào được có dấu cách, dấu chấm và `+84`) và `age` (0 tới 120, có thể thiếu: viết kiểu là `int | None`, tức “số nguyên hoặc không có gì”, kèm `default=None`).'],
    ['Write `load(rows)`, which returns two lists: the good contacts, and for each bad row its number with the fields that are wrong. Hint: `e.errors()` is a list of dicts, and `err["loc"][0]` is the name of the field.', 'Viết `load(rows)` trả về hai danh sách: các liên hệ hợp lệ, và với mỗi dòng sai là số dòng kèm các trường bị sai. Gợi ý: `e.errors()` là list các dict, và `err["loc"][0]` là tên trường.'],
  ], dat: ['you get the output below: three good rows, and two bad ones with the right field names.', 'ra đúng kết quả bên dưới: ba dòng tốt, và hai dòng sai kèm đúng tên trường.'],
  giai: [chay({ id: '4-5-lab', tep: { 'contacts.py': `
from pydantic import BaseModel, Field, ValidationError, field_validator


class Contact(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    phone: str = Field(pattern=r"^0\\d{9}$")
    age: int | None = Field(default=None, ge=0, le=120)

    @field_validator("phone", mode="before")
    @classmethod
    def digits_only(cls, value):
        digits = "".join(ch for ch in str(value) if ch.isdecimal())
        return "0" + digits[2:] if digits.startswith("84") else digits


def load(rows):
    good, bad = [], []
    for number, row in enumerate(rows, start=1):
        try:
            good.append(Contact.model_validate(row))
        except ValidationError as e:
            bad.append((number, sorted({err["loc"][0] for err in e.errors()})))
    return good, bad


#---
rows = [
    {"name": "Lan", "phone": "+84 912.345.678", "age": "31"},
    {"name": "", "phone": "12"},
    {"name": "Minh", "phone": "0912 345 679"},
    {"name": "Hoa", "phone": "0912345670", "age": 130},
    {"name": "An", "phone": "0912345671", "age": None},
]
good, bad = load(rows)
print(*good, sep="\\n")
print(bad)
` }, lenh: 'python3 contacts.py' })] },
  tu: [['validation', 'Checking whether data keep the rules.', 'Kiểm xem dữ liệu có đúng luật không.', 'kiểm tra hợp lệ'], ['BaseModel', 'The parent class of all Pydantic models.', 'Lớp cha của mọi model Pydantic.'], ['coercion', 'Automatic conversion into the wanted type.', 'Tự động đổi sang kiểu cần có.', 'ép kiểu tự động'], ['validator', 'Your own function that repairs or refuses a field.', 'Hàm của bạn để sửa hoặc từ chối một trường.'], ['serialisation', 'Turning objects into JSON or dicts.', 'Biến đối tượng thành JSON hoặc dict.', 'tuần tự hoá']],
  chot: [['Check once at the entrance, trust inside.', 'Kiểm một lần ở cửa vào, bên trong thì tin.'], ['All errors come at once, with their address.', 'Mọi lỗi được báo cùng lúc, kèm địa chỉ.'], ['`mode="before"` repairs local notations.', '`mode="before"` sửa cách viết địa phương.'], ['`extra="forbid"` and length limits against unwelcome input.', '`extra="forbid"` và giới hạn độ dài để chặn dữ liệu không mời.']],
  lien: [[['Check the answer of a language model with Pydantic', 'Kiểm câu trả lời của mô hình ngôn ngữ bằng Pydantic'], ['The next step for AI programs, in LLM Apps.', 'Bước tiếp theo cho chương trình AI, ở khoá LLM Apps.'], '/courses/llm-apps/learn?lessonSlug=llm-9-2-pydantic-cho-llm'], [['FastAPI', 'FastAPI'], ['Models as the contract of a web API; this lesson stops where that course begins.', 'Model làm hợp đồng của một web API; bài này dừng ở chỗ khoá đó bắt đầu.'], '/courses/fastapi']],
  nguon: [['Pydantic documentation', ['Models, fields, validators.', 'Model, field, validator.'], 'https://docs.pydantic.dev/latest/concepts/models/'], ['Conversion table', ['What becomes what, in both modes.', 'Kiểu nào đổi thành kiểu nào, ở cả hai chế độ.'], 'https://docs.pydantic.dev/latest/concepts/conversion_table/']],
});

/** Dữ liệu của lab 4.6: hiện trong đề và chạy trong lời giải. */
const LINES = `def line(order, to, minute, extra=""):
    at = f"2026-12-23T08:{minute:02}:00"
    return f'{{"order": "{order}", "to": "{to}", "at": "{at}"{extra}}}'


LINES = [
    line("SM-1", "picked", 0),
    line("SM-1", "on_the_way", 5),
    line("SM-1", "delivered", 30),
    line("SM-1", "cancelled", 31),
    line("SM-2", "delivered", 32),
    line("SM-2", "lost", 33),
    line("SM-3", "picked", 40, ', "is_admin": true'),
    "not json at all",
    line("SM-4", "picked", 0),
    *[line("SM-4", s, 1 + i) for i, s in enumerate(["on_the_way", "failed"] * 3)],
    line("SM-4", "on_the_way", 50),
]`;
const VONG = chay({ id: '4-6-lab', tep: { 'shipments.py': `
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, ValidationError

STEPS = {
    "new": {"picked", "cancelled"},
    "picked": {"on_the_way", "cancelled"},
    "on_the_way": {"delivered", "failed"},
    "failed": {"on_the_way"},
}


class Event(BaseModel):
    model_config = ConfigDict(extra="forbid")
    order: str
    to: Literal["picked", "on_the_way", "delivered", "failed", "cancelled"]
    at: datetime


class NotAllowed(Exception):
    pass


class Shipment:
    MAX_FAILURES = 3

    def __init__(self, code):
        self.code = code
        self.history = ()

    @property
    def state(self):
        return self.history[-1][1] if self.history else "new"

    def move(self, to, at):
        if to not in STEPS.get(self.state, set()):
            raise NotAllowed(f"{self.code}: {self.state} -> {to}")
        self.history += ((at, to),)
        if [s for _, s in self.history].count("failed") == self.MAX_FAILURES:
            self.history += ((at, "returned"),)

    def __repr__(self):
        return f"Shipment({self.code!r}, {self.state!r}, {len(self.history)} steps)"


class Outbox:
    def __init__(self):
        self.messages = []

    def send(self, code, text):
        self.messages.append(f"{code}: {text}")


def process(lines, notifier):
    shipments, rejected = {}, []
    for number, line in enumerate(lines, start=1):
        try:
            event = Event.model_validate_json(line)
            shipment = shipments.setdefault(event.order, Shipment(event.order))
            shipment.move(event.to, event.at)
        except ValidationError as e:
            first = e.errors()[0]
            where = ".".join(str(x) for x in first["loc"]) or "line"
            rejected.append((number, where, first["type"]))
        except NotAllowed as e:
            rejected.append((number, "step", str(e)))
        else:
            if shipment.state in ("delivered", "returned"):
                notifier.send(shipment.code, shipment.state)
    return shipments, rejected


${LINES}
outbox = Outbox()
shipments, rejected = process(LINES, outbox)
print(*shipments.values(), sep="\\n")
for r in rejected:
    print("rejected", r)
print(outbox.messages)
` }, lenh: 'python3 shipments.py' });
const B6 = bai({
  so: '4.6', slug: 'py-4-6-lab', ten: ['Lab: the life of a shipment', 'Lab: vòng đời của một đơn hàng'],
  h2: ['Model the rules once, and wrong histories become impossible', 'Mô hình hoá luật một lần, và lịch sử sai không thể xảy ra'],
  moTa: 'Lab chương 4: đọc sự kiện từ JSON bằng Pydantic, dựng lớp Shipment với các bước chuyển trạng thái hợp lệ, nhật ký bất biến, bộ gửi tin thay được, báo cáo sự kiện bị từ chối.',
  lead: ['This lab joins the whole chapter: Pydantic at the entrance, a class with rules in the middle, small exchangeable parts at the edge. Systems for tickets, orders and approvals all look like this. Time: 75 minutes.', 'Lab này nối cả chương lại: Pydantic ở cửa vào, một class có luật ở giữa, các mảnh nhỏ thay được ở rìa. Hệ thống phiếu hỗ trợ, đơn hàng hay phê duyệt đều có dáng như vậy. Thời gian: 75 phút.'],
  khoi: [
    h('The rules', 'Các luật'),
    hinh(`
  new --------> picked --------> on_the_way --------> delivered
   |              |                |     ^
   |              |                v     |
   +--------------+               failed-+
          |                          |
          v                          v
      cancelled                   returned   (after the 3rd "failed")
`, `
  new --------> picked --------> on_the_way --------> delivered
   |              |                |     ^
   |              |                v     |
   +--------------+               failed-+
          |                          |
          v                          v
      cancelled                   returned   (sau lần "failed" thứ 3)
`),
    ul(['`new` → `picked` or `cancelled`; `picked` → `on_the_way` or `cancelled`.', '`new` → `picked` hoặc `cancelled`; `picked` → `on_the_way` hoặc `cancelled`.'], ['`on_the_way` → `delivered` or `failed`; `failed` → `on_the_way` again, but after the third failure the state becomes `returned` by itself.', '`on_the_way` → `delivered` hoặc `failed`; `failed` → lại `on_the_way`, nhưng sau lần hỏng thứ ba thì tự chuyển thành `returned`.'], ['`delivered`, `cancelled` and `returned` are final.', '`delivered`, `cancelled` và `returned` là trạng thái cuối.']),
    h('The task', 'Đề bài'),
    ol(['A model `Event` (Pydantic) reads lines such as `{"order": "SM-1", "to": "picked", "at": "2026-12-23T08:00:00"}`. Unknown states and additional fields are refused.', 'Model `Event` (Pydantic) đọc các dòng kiểu `{"order": "SM-1", "to": "picked", "at": "2026-12-23T08:00:00"}`. Trạng thái lạ và trường thừa bị từ chối.'],
      ['A class `Shipment` knows the allowed steps, keeps its history as a tuple of `(time, state)`, and refuses everything else with an exception of your own, `NotAllowed`.', 'Class `Shipment` biết các bước được phép, giữ lịch sử dạng tuple các `(thời điểm, trạng thái)`, và từ chối mọi thứ khác bằng ngoại lệ riêng `NotAllowed`.'],
      ['`process(lines, notifier)` handles all lines, never stops at a bad one, tells the customer about `delivered` and `returned` through the notifier, and returns shipments and rejected lines with a reason.', '`process(lines, notifier)` xử lý mọi dòng, không bao giờ dừng ở dòng hỏng, báo khách khi `delivered` và `returned` qua notifier, và trả về các đơn cùng những dòng bị từ chối kèm lý do.'],
      ['The steps stand in **one** dict, not in a chain of `if`.', 'Các bước nằm trong **một** dict, không phải chuỗi `if`.']),
    h('The data', 'Dữ liệu thử'),
    ma('python', LINES),
    p('Six of these lines must be refused; the reason is in the output below. SM-2 stays `new`, SM-4 ends as `returned`.', 'Sáu dòng trong số này phải bị từ chối; lý do nằm trong kết quả bên dưới. SM-2 vẫn là `new`, SM-4 kết thúc là `returned`.'),
    phaiRa(VONG),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['All rejected lines have the right reason', 'Mọi dòng bị từ chối đều đúng lý do'], '3'], [['The third failure leads to returned', 'Lần hỏng thứ ba dẫn tới returned'], '2'], [['A new state needs one entry in the dict and one value in the `Literal`', 'Thêm trạng thái chỉ cần một mục trong dict và một giá trị trong `Literal`'], '2'], [['The notifier can be exchanged; the solution uses a list', 'Notifier thay được; lời giải dùng một list'], '2'], [['After a refused event the shipment is unchanged', 'Sự kiện bị từ chối không làm đổi đơn hàng'], '1']),
    giai(VONG,
    p('SM-2 stays `new` with 0 steps: a refused event leaves no trace in the shipment, but it does in the list of rejected lines. And there is no `if state == …` chain: the dict `STEPS` *is* the drawing.'.replaceAll('*', ''), 'SM-2 vẫn là `new` với 0 bước: sự kiện bị từ chối không để lại dấu vết trong đơn hàng, nhưng có trong danh sách bị từ chối. Và không có chuỗi `if state == …` nào: dict `STEPS` chính là bức hình.')),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['Events can arrive in the wrong order. What should happen to one that is older than the last step?', 'Sự kiện có thể tới sai thứ tự. Nên làm gì với cái cũ hơn bước cuối?'], ['The sales department wants to cancel a shipment that is already on its way. Which entry of the dict changes, and whom do you ask before you change it?', 'Phòng kinh doanh muốn huỷ cả đơn đang trên đường. Mục nào trong dict phải đổi, và bạn hỏi ai trước khi đổi?'], ['The same event is delivered twice. Is a rejection the right answer, or should it be ignored?', 'Cùng một sự kiện được giao hai lần. Từ chối có phải câu trả lời đúng, hay nên bỏ qua?']),
  ],
  chot: [['Rules in one dict can be read, printed and discussed with the customer.', 'Luật nằm trong một dict thì đọc được, in ra được, và bàn được với khách hàng.'], ['Entrance, core, edge: Pydantic, class, exchangeable parts.', 'Cửa vào, lõi, rìa: Pydantic, class, các mảnh thay được.']],
});

const B7 = quiz({
  so: '4.7', slug: 'py-4-7-quiz', ten: ['Chapter 4 quiz', 'Kiểm tra Chương 4'],
  moTa: '10 câu: thiếu self, list ở cấp lớp, property, super, composition hay kế thừa, default_factory, frozen không khoá sâu, __eq__ và __hash__, dataclass không kiểm kiểu, extra="forbid".',
  lead: ['Ten situations about classes, dataclasses and Pydantic.', 'Mười tình huống về class, dataclass và Pydantic.'],
  tuKiem: [['I can say when a function or dict is enough.', 'Tôi nói được khi nào chỉ cần hàm hay dict.'], ['I create lists in __init__.', 'Tôi tạo list trong __init__.'], ['I pass parts in instead of inheriting them.', 'Tôi truyền các mảnh vào thay vì kế thừa.'], ['I know where in a program data are checked.', 'Tôi biết dữ liệu được kiểm ở đâu trong chương trình.']],
  vt: [1, 2, 0, 3, 2, 0, 1, 3, 0, 1],
  cau: [
    [['class Cart: def add(item): ... and cart.add("tea") says “takes 1 positional argument but 2 were given”. Why 2?', 'class Cart: def add(item): ... rồi cart.add("tea") báo “takes 1 positional argument but 2 were given”. Vì sao là 2?'], [['Python passes the object itself first; self is missing in the definition', 'Python truyền chính đối tượng vào trước; định nghĩa thiếu self'], ['"tea" is counted as two arguments', '"tea" bị tính là hai đối số'], ['__init__ is called as well and also gets “tea” as an argument', '__init__ cũng được gọi theo và cũng nhận thêm “tea” làm đối số'], ['The method was called twice', 'Phương thức bị gọi hai lần']], ['cart.add("tea") is Cart.add(cart, "tea"). Every normal method needs self as its first parameter.', 'cart.add("tea") chính là Cart.add(cart, "tea"). Phương thức thường nào cũng cần self ở tham số đầu.']],
    [['class Team: members = []. Two teams, one append. What do both teams show?', 'class Team: members = []. Hai đội, một lần append. Cả hai đội hiện gì?'], [['The new member, in both teams', 'Thành viên mới, ở cả hai đội'], ['The new member only in the first team', 'Thành viên mới chỉ ở đội đầu'], ['Nothing, the class refuses append', 'Không gì, vì class từ chối append'], ['An AttributeError', 'Một AttributeError']], ['The list belongs to the class and exists once. Create it in __init__: self.members = [].', 'List thuộc về class và chỉ có một. Hãy tạo trong __init__: self.members = [].']],
    [['total should always be the sum of the lines. What is the best way?', 'total phải luôn bằng tổng các dòng. Cách nào tốt nhất?'], [['A property that calculates the sum', 'Một property tính tổng khi được hỏi'], ['An attribute that every method updates', 'Một thuộc tính mà phương thức nào cũng cập nhật'], ['A method set_total that callers use', 'Phương thức set_total để nơi gọi dùng'], ['A global variable', 'Một biến toàn cục']], ['What can be calculated should not be stored a second time. The attribute is right until somebody forgets to update it.', 'Thứ tính ra được thì đừng lưu thêm lần nữa. Thuộc tính kia chỉ đúng cho tới khi có người quên cập nhật.']],
    [['class CoolTruck(Vehicle) has its own __init__ and then truck.plate is missing. What was forgotten?', 'class CoolTruck(Vehicle) có __init__ riêng rồi truck.plate bị thiếu. Quên gì?'], ['super().__init__(plate, max_kg)', 'return self', '@classmethod', 'self.plate = Vehicle.plate'], ['The new __init__ replaces the one of the parent class. Nobody else calls it for you.', '__init__ mới thay thế cái của lớp cha. Không ai gọi nó giúp bạn.']],
    [['A service should send SMS today, e-mail tomorrow, and nothing in tests. What fits best?', 'Dịch vụ hôm nay gửi SMS, mai gửi email, còn khi kiểm thử thì không gửi gì. Cách nào hợp nhất?'], [['Pass a sender object into the service', 'Truyền một đối tượng gửi tin vào dịch vụ'], ['One subclass of the service for each case', 'Mỗi trường hợp một lớp con của dịch vụ'], ['An if with the name of the channel in each method', 'Một câu if theo tên kênh trong từng phương thức'], ['Three copies of the service', 'Ba bản chép của dịch vụ']], ['The service has a sender, it is not one. The part is chosen outside and can be replaced by a fake.', 'Dịch vụ có một bộ gửi, chứ không phải là một bộ gửi. Mảnh ghép được chọn từ ngoài và thay bằng bản giả được.']],
    [['A dataclass field should start as an empty list. What do you write?', 'Một trường của dataclass cần bắt đầu bằng list rỗng. Viết gì?'], ['tags: list[str] = field(default_factory=list)', 'tags: list[str] = []', 'tags: list[str] = field(default=[], init=False)', 'tags = list'], ['The factory is called for each object. The version with [] is refused with an error, because all objects would share one list.', 'Hàm tạo được gọi cho từng đối tượng. Bản dùng [] bị từ chối kèm lỗi, vì mọi đối tượng sẽ dùng chung một list.']],
    [['order is a frozen dataclass with a list field. Which line still works?', 'order là dataclass frozen có một trường list. Dòng nào vẫn chạy?'], ['order.tags.append("x")', 'order.tags = ["x"]', 'order.code = order.code + "-B"', 'del order.tags'], ['frozen protects the attributes, not the inside of the values. A tuple would protect the content as well.', 'frozen bảo vệ thuộc tính, không bảo vệ phần ruột của giá trị. Dùng tuple thì nội dung mới được bảo vệ.']],
    [['You write __eq__ for a class, and now its objects cannot be put into a set. Why?', 'Bạn viết __eq__ cho một class, và giờ đối tượng của nó không bỏ vào set được. Vì sao?'], [['Python removes the default hash, because it would not fit your equality', 'Python bỏ mã băm mặc định, vì nó không khớp với phép so bằng của bạn'], ['Sets only accept texts, numbers and tuples, never objects of your own', 'Set chỉ nhận chuỗi, số và tuple, không nhận đối tượng của class tự viết'], ['__eq__ must be called before', 'Phải gọi __eq__ trước'], ['The class needs __len__ for that', 'Class cần __len__ cho việc đó']], ['Equal objects must have equal hashes. Add __hash__ with the same fields, or use a frozen dataclass.', 'Đối tượng bằng nhau phải có mã băm bằng nhau. Thêm __hash__ dùng đúng các trường đó, hoặc dùng dataclass frozen.']],
    [['Order is a normal dataclass with kg: float. What happens at Order("SM-1", "heavy")?', 'Order là dataclass thường có kg: float. Order("SM-1", "heavy") thì sao?'], [['The object is created, nobody checks the type', 'Đối tượng vẫn được tạo, không ai kiểm kiểu'], ['A TypeError at once, because heavy is not a float', 'TypeError ngay lập tức, vì heavy không phải là float'], ['kg becomes 0.0', 'kg thành 0.0'], ['A ValidationError', 'Một ValidationError']], ['Annotations are notes for tools. pyright reports the line before the start; at run time a Pydantic model would refuse it.', 'Chú thích kiểu chỉ để cho công cụ đọc. pyright báo dòng này trước khi chạy; còn lúc chạy thì model Pydantic mới từ chối.']],
    [['A web form sends an additional field is_admin=true. Which setting of a Pydantic model refuses the request?', 'Form web gửi thêm trường is_admin=true. Thiết lập nào của model Pydantic từ chối request này?'], ['ConfigDict(extra="forbid")', 'ConfigDict(strict=True)', 'Field(default=None)', 'mode="before"'], ['Without it, additional fields are silently ignored, which is harmless but hides the attempt. strict concerns types, not additional fields.', 'Không có nó thì trường thừa bị lặng lẽ bỏ qua: không hại, nhưng che mất việc có người đang thử. strict nói về kiểu, không nói về trường thừa.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6, B7];
