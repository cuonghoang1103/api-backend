/** Chương 2: Pydantic 2.14 cho hợp đồng API. Mọi output chạy thật với FastAPI 0.168.4, Pydantic 2.14.4, pydantic-settings 2.16.4 (24/12/2026). */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, o, hinh, ma, chay, phaiRa, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const GIAI = '\n' + fs.readFileSync(new URL('./_du-lieu/lab2/a/main.py', import.meta.url), 'utf8');

const TG = ['world.py', 'ask.py'];
const PYD = 'https://pydantic.dev/docs/validation/latest';

const B1 = bai({
  so: '2.1', slug: 'fa-2-1-validator', ten: ['Field and model validators', 'Field validator và model validator'],
  h2: ['Rules that no type knows', 'Những luật mà không kiểu nào biết'],
  moTa: 'Ba dấu cách làm tên người và bốn cách viết một số điện thoại: dọn giá trị rồi mới kiểm; thứ tự của các ghi chú trong Annotated quyết định kết quả; before, after và luật chung cho cả tờ khai; ba điều một validator không được làm; và vì sao luật của cả tờ khai lại chép mật khẩu ra câu báo lỗi.',
  lead: ['`str` knows that “   ” is a text. It does not know that nobody is called that. `int` knows that 21 is a number. It does not know that the delivery window from 21 to 9 o’clock does not exist. Such knowledge belongs to your company, and Pydantic gives it a place: directly at the type, once, for every route.', '`str` biết “   ” là một đoạn chữ. Nó không biết chẳng ai tên như thế. `int` biết 21 là một con số. Nó không biết khung giờ giao từ 21 tới 9 giờ là không có thật. Hiểu biết kiểu đó là của công ty bạn, và Pydantic dành cho nó một chỗ: ngay cạnh kiểu dữ liệu, viết một lần, dùng cho mọi đường.'],
  khoi: [
    h('1. Tidy up first, then judge', '1. Dọn trước, xét sau'),
    chay({ id: '2-1-dien-thoai', o: '2-1-phone', tep: { 'kinds.py': `
import re
from typing import Annotated

from pydantic import AfterValidator, StringConstraints


def one_way(text: str) -> str:
    """⟦many ways to write a number, one way to store it|||nhiều cách viết một số, một cách để lưu⟧"""
    digits = re.sub(r"[ .()-]", "", text)
    if digits.startswith("+84"):
        digits = "0" + digits[3:]
    if not re.fullmatch(r"0[0-9]{9}", digits):
        raise ValueError("a phone number has ten digits and begins with 0")
    return digits


Phone = Annotated[str, AfterValidator(one_way)]
Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)
]
`, 'try_kinds.py': `
from pydantic import TypeAdapter, ValidationError

from kinds import Name, Phone

for kind, values in (
    (Name, ["  Lan ", "   "]),
    (Phone, ["0000 200 100", "+84 90-000.0001", "(090) 0000001", "12345"]),
):
    for value in values:
        try:
            good = TypeAdapter(kind).validate_python(value)
            print(f"{value!r:<20}->", repr(good))
        except ValidationError as e:
            print(f"{value!r:<20}REFUSED:", e.errors()[0]["msg"])
` }, lenh: 'uv run try_kinds.py' }),
    p('A validator is an ordinary function: value in, value out. If something is wrong, it raises `ValueError` with a sentence for people. `Annotated` glues it to the type, and from then on `Phone` is a word of your program. Whoever writes `phone: Phone` in the next form cannot forget the rule. (`TypeAdapter` checks a single value without a model; handy for trying things out and for tests.)', 'Validator là một hàm bình thường: giá trị vào, giá trị ra. Có gì sai thì nó ném `ValueError` kèm một câu cho người đọc. `Annotated` dán nó vào kiểu, và từ đó `Phone` là một từ trong chương trình của bạn. Ai viết `phone: Phone` ở tờ khai sau thì không thể quên luật. (`TypeAdapter` kiểm một giá trị lẻ mà không cần model; tiện để thử và để viết test.)'),
    p('Notice what the function returns: the **tidied** number. Four people write it in four ways, and in your database it stands in one. Otherwise you will search for it later in vain. And `[0-9]` instead of `\\d` is on purpose: in Python `\\d` also accepts the digits of other scripts, `٩` for example, and your SMS provider does not.', 'Để ý thứ hàm trả về: số **đã dọn**. Bốn người viết bốn kiểu, còn trong kho chỉ có một kiểu. Không thì sau này tìm mãi không ra. Và viết `[0-9]` thay cho `\\d` là cố ý: trong Python, `\\d` nhận cả chữ số của hệ chữ khác, ví dụ `٩`, còn nhà cung cấp tin nhắn thì không.'),
    h('2. The order of the notes', '2. Thứ tự các tờ ghi chú'),
    chay({ id: '2-1-thu-tu', o: '2-1-order', tep: { 'order.py': `
from typing import Annotated

from pydantic import AfterValidator, BeforeValidator, Field, TypeAdapter
from pydantic import ValidationError


def no_dots(value: object) -> object:
    return value.replace(".", "") if isinstance(value, str) else value


strip, one = AfterValidator(str.strip), Field(min_length=1)
KINDS = {
    "min, then strip": Annotated[str, one, strip],
    "strip, then min": Annotated[str, strip, one],
    "plain int": int,
    "before: no dots": Annotated[int, BeforeValidator(no_dots), Field(ge=0)],
}
for name, value in (
    ("min, then strip", "   "), ("strip, then min", "   "),
    ("plain int", "1.200.000"), ("before: no dots", "1.200.000"),
    ("before: no dots", 1_200_000), ("before: no dots", "-5"),
):
    try:
        result = repr(TypeAdapter(KINDS[name]).validate_python(value))
    except ValidationError as e:
        result = "REFUSED: " + e.errors()[0]["msg"]
    print(f"{name:<17}{value!r:<13}{result}")
` }, lenh: 'uv run order.py' }),
    p('The first two lines consist of the same two notes, and give opposite results. Notes work **from left to right**: first counting, then cutting off, and nobody counts again. Read such a line aloud, like a recipe. (Behind a function of yours Pydantic no longer knows that it has a text in front of it. That is why it speaks of “items” there.)', 'Hai dòng đầu gồm đúng hai tờ ghi chú như nhau mà cho kết quả ngược nhau. Ghi chú làm việc **từ trái sang phải**: đếm trước, cắt sau, và không ai đếm lại. Hãy đọc to một dòng như vậy, như đọc công thức nấu ăn. (Đứng sau một hàm của bạn thì Pydantic không còn biết trước mặt nó là chữ. Vì vậy ở đó nó nói “item”.)'),
    p('`BeforeValidator` is the exception: it stands in front of the type and sees what the caller has really sent, a text, a number, a list, `None`. That is why `no_dots` asks first whether it has a text in its hand. Use it when the type itself would already refuse, as here with the points in 1.200.000. In all other cases `AfterValidator` is better, because there the type is already certain. (Several `BeforeValidator`s run the other way round: the last one written comes first.) And be careful with this simple `no_dots`: it also makes 25 out of `"2.5"`. Whoever wants to be strict looks first whether there are three digits after every point; in Lab 2 you will have to.', '`BeforeValidator` là ngoại lệ: nó đứng trước kiểu dữ liệu và thấy đúng thứ bên gọi đã gửi, có thể là chữ, là số, là danh sách, là `None`. Vì vậy `no_dots` hỏi trước xem trong tay có phải là chữ không. Dùng nó khi chính kiểu dữ liệu đã từ chối ngay từ đầu, như ở đây với các dấu chấm trong 1.200.000. Còn lại thì dùng `AfterValidator`, vì tới đó kiểu đã chắc chắn. (Có nhiều `BeforeValidator` thì chúng chạy ngược lại: cái viết sau cùng chạy trước.) Và cẩn thận với `no_dots` đơn giản này: nó cũng biến `"2.5"` thành 25. Muốn chặt chẽ thì phải nhìn trước xem sau mỗi dấu chấm có đúng ba chữ số không; tới Lab 2 bạn sẽ phải làm vậy.'),
    hinh(`
 what the caller sent: " 1.200.000"
   │
   ▼
 BeforeValidator     anything may come
   │  "1200000"
   ▼
 the type: int       refuses or converts
   │  1200000
   ▼
 Field, AfterValidator, left to right
   │  1200000
   ▼
 model_validator     all fields together
   │
   ▼
 your function
`, `
 thứ bên gọi gửi: " 1.200.000"
   │
   ▼
 BeforeValidator     gì cũng có thể tới
   │  "1200000"
   ▼
 kiểu: int           từ chối hoặc đổi
   │  1200000
   ▼
 Field, AfterValidator, trái sang phải
   │  1200000
   ▼
 model_validator     mọi trường cùng lúc
   │
   ▼
 hàm của bạn
`),
    h('3. Rules about several fields', '3. Luật cho nhiều trường'),
    chay({ id: '2-1-khung-gio', o: '2-1-window', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from typing import Annotated, Self

from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field, model_validator

app = FastAPI(title="Tra Đơn")
Hour = Annotated[int, Field(ge=7, le=21)]


class Window(BaseModel):
    model_config = ConfigDict(extra="forbid")

    begin: Hour
    end: Hour

    @model_validator(mode="after")
    def in_order(self) -> Self:
        if self.end - self.begin < 2:
            raise ValueError("the window must be at least two hours long")
        return self


@app.put("/parcels/{code}/window")
def set_window(code: str, window: Window):
    return {"code": code, "window": window}
` }, lenh: ['uv run ask.py PUT /parcels/SM-2005/window begin:=9 end:=12', 'uv run ask.py PUT /parcels/SM-2005/window begin:=21 end:=9', 'uv run ask.py PUT /parcels/SM-2005/window begin:=5 end:=9'] }),
    p('`mode="after"` gets the finished object. Three things to know. It must **return** `self`. It only runs if all single fields are right; in the third answer nobody says anything about the two hours, because there is no reliable `begin` yet. And its `loc` ends at `body`: the error belongs to no single box, so your web page has to show it somewhere above the form.', '`mode="after"` nhận đối tượng đã dựng xong. Có ba điều cần biết. Nó phải **trả về** `self`. Nó chỉ chạy khi từng trường riêng lẻ đều đúng; ở câu trả lời thứ ba không ai nhắc tới hai tiếng, vì chưa có `begin` đáng tin. Và `loc` của nó dừng ở `body`: lỗi này không thuộc về ô nào, nên trang web phải hiện nó ở đâu đó phía trên tờ khai.'),
    h('4. What does not belong here', '4. Những gì không thuộc về đây'),
    bang([['Do not …', 'Đừng …'], ['because', 'vì'], ['instead', 'thay vào đó']],
      [['ask the database: “does this parcel exist?”', 'hỏi cơ sở dữ liệu: “đơn này có không?”'], ['validators run wherever the model is built, also in tests and scripts, and cannot wait with `await`', 'validator chạy ở mọi nơi dựng model, cả trong test và script, và không `await` được'], ['in the function, or a dependency (Chapter 3)', 'trong hàm, hoặc một dependency (Chương 3)']],
      [['raise `HTTPException`', 'ném `HTTPException`'], ['it breaks off at the first mistake, and the model then only works inside a web server', 'nó dừng ở lỗi đầu tiên, và model chỉ còn dùng được trong máy chủ web'], '`ValueError`'],
      [['use the clock without need', 'dùng đồng hồ khi không cần'], ['“the day must be in the future” makes yesterday’s stored data invalid today', '“ngày phải ở tương lai” khiến dữ liệu lưu hôm qua thành sai vào hôm nay'], ['only in the form for new things', 'chỉ đặt ở tờ khai cho cái mới']]),
    bay(['`assert` in a validator', '`assert` trong validator'], 'Pydantic also accepts `assert`. But with `python -O` Python throws all `assert` lines away, and your rule with them. Use `raise ValueError`.', 'Pydantic nhận cả `assert`. Nhưng chạy bằng `python -O` thì Python vứt mọi dòng `assert`, kéo theo cả luật của bạn. Hãy dùng `raise ValueError`.'),
    kexau('Look at the second answer above: under `input` stands the **whole form**, because the rule belongs to the whole form. Put a password into such a form, and a wrong date sends it back in plain text, into the log of the web page and into every error collector between you and the user.\nDefence: the handler from Lesson 1.4 that never passes on `input`. A type like `SecretStr` (Lesson 2.3) does not help here: `input` is what came in, before any check.', 'Nhìn câu trả lời thứ hai ở trên: dưới `input` là **cả tờ khai**, vì luật này thuộc về cả tờ khai. Đặt một mật khẩu vào tờ khai như thế, và chỉ cần sai một cái ngày là mật khẩu bị gửi trả lại nguyên văn, vào nhật ký của trang web và vào mọi bộ gom lỗi nằm giữa bạn và người dùng.\nCách phòng: bộ xử lý lỗi ở Bài 1.4, không bao giờ chuyển `input` đi. Kiểu `SecretStr` (Bài 2.3) không giúp được ở đây: `input` là thứ vừa tới, trước mọi phép kiểm.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `Cod`: whole dong from 0 to 20,000,000. A text may contain points or blanks between the digits (`"1.200.000"`, `"1 200 000"`), and a trailing `đ` or `đồng`. Numbers pass as they are.', 'Viết `Cod`: số đồng nguyên từ 0 tới 20.000.000. Nếu là chữ thì được có dấu chấm hoặc dấu cách giữa các chữ số (`"1.200.000"`, `"1 200 000"`), và chữ `đ` hoặc `đồng` ở cuối. Số thì để nguyên.'],
    ['Write the model `Pickup` with `day` (a `date`), `begin`, `end` (hours 7 to 21) and `phones` (1 to 3 of type `Phone` from `kinds.py`). Rules: at least two hours; on Sundays the end is 12 at the latest; no number twice (after tidying). The messages: `at least two hours`, `on Sundays only until 12`, `the same number twice`.', 'Viết model `Pickup` có `day` (kiểu `date`), `begin`, `end` (giờ từ 7 tới 21) và `phones` (từ 1 tới 3 số kiểu `Phone` trong `kinds.py`). Luật: ít nhất hai tiếng; chủ nhật thì muộn nhất tới 12 giờ; không số nào lặp lại (sau khi dọn). Câu báo: `at least two hours`, `on Sundays only until 12`, `the same number twice`.'],
  ], dat: ['your types give the output below.', 'các kiểu của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '2-1-lab', o: '2-1-lab', tep: { 'kinds.py': `
import re
from typing import Annotated

from pydantic import AfterValidator


def one_way(text: str) -> str:
    digits = re.sub(r"[ .()-]", "", text)
    if digits.startswith("+84"):
        digits = "0" + digits[3:]
    if not re.fullmatch(r"0[0-9]{9}", digits):
        raise ValueError("a phone number has ten digits and begins with 0")
    return digits


Phone = Annotated[str, AfterValidator(one_way)]
`, 'pickup.py': `
import re
from datetime import date
from typing import Annotated, Self

from pydantic import BaseModel, BeforeValidator, Field, model_validator

from kinds import Phone


def digits_only(value: object) -> object:
    if not isinstance(value, str):
        return value
    value = re.sub(r"(đồng|đ)$", "", value.strip())  # ⟦one of them, once|||một trong hai, một lần⟧
    return value.replace(".", "").replace(" ", "")


Cod = Annotated[int, BeforeValidator(digits_only), Field(ge=0, le=20_000_000)]
Hour = Annotated[int, Field(ge=7, le=21)]
SUNDAY = 6


class Pickup(BaseModel):
    day: date
    begin: Hour
    end: Hour
    phones: Annotated[list[Phone], Field(min_length=1, max_length=3)]

    @model_validator(mode="after")
    def possible(self) -> Self:
        if self.end - self.begin < 2:
            raise ValueError("at least two hours")
        if self.day.weekday() == SUNDAY and self.end > 12:
            raise ValueError("on Sundays only until 12")
        if len(set(self.phones)) < len(self.phones):
            raise ValueError("the same number twice")
        return self
`, 'try_pickup.py': `
#---
from pydantic import TypeAdapter, ValidationError

from pickup import Cod, Pickup


def show(kind, value):
    try:
        print("ok     ", TypeAdapter(kind).validate_python(value))
    except ValidationError as e:
        print("REFUSED", *(error["msg"] for error in e.errors()))


for value in ("1.200.000", "1 200 000 đồng", "50.000đ", 7000):
    show(Cod, value)
for value in ("-5", "20.000.001", "x", "50.000đđồng"):
    show(Cod, value)
GOOD = {"day": "2026-12-27", "begin": 8, "end": 12, "phones": ["0900 000 001"]}
for change in (
    {}, {"end": 13}, {"end": 9}, {"day": "2026-12-28", "end": 20},
    {"phones": ["0900000001", "+84 900 000 001"]}, {"phones": []}, {"begin": 6},
):
    show(Pickup, GOOD | change)
` }, lenh: 'uv run try_pickup.py' })] },
  tu: [['validator', 'A function that lets a value through, changes it, or refuses it.', 'Hàm cho một giá trị đi qua, sửa nó, hoặc từ chối nó.', 'hàm kiểm'], ['normalise', 'Bringing many ways of writing into one.', 'Đưa nhiều cách viết về một cách.', 'chuẩn hoá']],
  chot: [['Glue the rule to the type, not to the route.', 'Dán luật vào kiểu dữ liệu, đừng dán vào đường.'], ['`Field` and `AfterValidator` work from left to right.', '`Field` và `AfterValidator` làm việc từ trái sang phải.'], ['A validator knows the form, and nothing of the world outside.', 'Validator biết tờ khai, và không biết gì về thế giới bên ngoài.']],
  nguon: [['Pydantic: Validators', ['Before, after, plain, wrap, and the order.', 'Before, after, plain, wrap, và thứ tự.'], `${PYD}/concepts/validators/`]],
  lien: [[['Python 4.5', 'Python 4.5'], ['The first steps with Pydantic, without a web server.', 'Những bước đầu với Pydantic, chưa có máy chủ web.'], '/courses/python/learn?lessonSlug=py-4-5-pydantic']],
});

const B2 = bai({
  so: '2.2', slug: 'fa-2-2-kieu-nang-cao', ten: ['Advanced types: Optional, Union, constrained fields', 'Kiểu nâng cao: Optional, Union, trường có ràng buộc'],
  h2: ['The right type spares you ten lines', 'Chọn đúng kiểu thì khỏi viết mười dòng'],
  moTa: 'Một bảng thử hai mươi giá trị: tiền là Decimal, giờ phải có múi, mã là UUID, email và địa chỉ web; Optional không có nghĩa là không bắt buộc; hoặc cái này hoặc cái kia: union thường báo ba lỗi cho một chỗ sai, union có nhãn báo đúng một; bool cũng là int; và biểu thức chính quy làm treo máy chủ, thử trên hai bộ máy.',
  lead: ['A customer may be told by e-mail or by SMS. A time without a time zone is no time. 0.1 + 0.2 is not 0.3. You can write a validator for each of these. Or you look first whether somebody has already built the type.', 'Khách có thể nhận tin qua email hoặc qua SMS. Giờ mà không có múi giờ thì chưa phải là giờ. 0,1 + 0,2 không bằng 0,3. Mỗi chuyện ấy bạn đều viết được một validator. Hoặc bạn nhìn trước xem đã có ai dựng sẵn kiểu đó chưa.'],
  khoi: [
    h('1. A table worth keeping', '1. Một bảng đáng giữ lại'),
    chay({ id: '2-2-bang', o: '2-2-types', tep: { 'types_table.py': `
from datetime import date
from decimal import Decimal
from uuid import UUID

from pydantic import AwareDatetime, EmailStr, HttpUrl, StrictInt, TypeAdapter
from pydantic import ValidationError

TESTS = [
    ("float", float, "0.1"), ("Decimal", Decimal, "0.1"), ("Decimal", Decimal, 0.1),
    ("int", int, True), ("StrictInt", StrictInt, "5"), ("StrictInt", StrictInt, 5),
    ("date", date, "2026-12-24"), ("date", date, "2026-02-30"),
    ("AwareDatetime", AwareDatetime, "2026-12-24T09:00:00+07:00"),
    ("AwareDatetime", AwareDatetime, "2026-12-24T09:00:00"),
    ("UUID", UUID, "019b4d0e-7c1a-7000-8000-00000000000a"), ("UUID", UUID, "42"),
    ("EmailStr", EmailStr, "Lan@TraDon.example"), ("EmailStr", EmailStr, "lan@"),
    ("HttpUrl", HttpUrl, "https://tradon.example"),
    ("HttpUrl", HttpUrl, "javascript:alert(1)"),
]
for name, kind, value in TESTS:
    try:
        result = repr(TypeAdapter(kind).validate_python(value))
    except ValidationError as e:
        result = "REFUSED: " + e.errors()[0]["msg"]
    print(f"{name:<14}{value!r:<39}{result[:62]}")
` }, lenh: 'uv run types_table.py' }),
    ul(['**Money:** `Decimal`, or whole dong as `int`. Never `float`: the tenth cent gets lost, and somebody has to explain it to accounting.', '**Tiền:** `Decimal`, hoặc số đồng nguyên kiểu `int`. Không bao giờ `float`: phần lẻ rơi mất, và phải có người đi giải thích với kế toán.'],
      ['**Points in time:** `AwareDatetime`. It insists on the time zone. A plain `datetime` accepts nine o’clock without saying where.', '**Thời điểm:** `AwareDatetime`. Nó bắt phải có múi giờ. `datetime` thường thì nhận chín giờ mà không cần biết ở đâu.'],
      ['**`True` is 1:** an `int` accepts it. Where that would be embarrassing, take `StrictInt`.', '**`True` là 1:** `int` nhận nó. Chỗ nào như vậy là hỏng chuyện thì dùng `StrictInt`.'],
      ['**`EmailStr`** makes the part behind the @ small and checks the form. Whether somebody reads the letters there only a sent letter shows.', '**`EmailStr`** viết thường phần sau dấu @ và kiểm hình dạng. Còn có ai đọc thư ở đó không thì chỉ gửi thư thật mới biết.'],
      ['**`HttpUrl`** only lets `http` and `https` through. If you show an address as a link later, this is your protection against `javascript:`.', '**`HttpUrl`** chỉ cho `http` và `https` đi qua. Sau này bạn hiện địa chỉ thành liên kết thì đó là lớp chắn trước `javascript:`.']),
    h('2. “Optional” does not mean optional', '2. “Optional” không có nghĩa là không bắt buộc'),
    chay({ id: '2-2-optional', o: '2-2-optional', tep: { 'four_ways.py': `
from pydantic import BaseModel, ValidationError


class Note(BaseModel):
    a: str
    b: str | None
    c: str = "-"
    d: str | None = None


FULL = {"a": "x", "b": "x", "c": "x", "d": "x"}
for name in FULL:
    results = []
    without = {k: v for k, v in FULL.items() if k != name}
    for values in (without, FULL | {name: None}):
        try:
            Note(**values)
            results.append("ok")
        except ValidationError:
            results.append("refused")
    text = str(Note.__annotations__[name]).replace("<class 'str'>", "str")
    print(f"{name}: {text:<12} left out: {results[0]:<9} null: {results[1]}")
` }, lenh: 'uv run four_ways.py' }),
    p('Two questions that have nothing to do with each other. **May it be missing?** That is decided by the default. **May it be empty (`null`)?** That is decided by `| None`. All four combinations exist, and all four are useful. In Lesson 2.4 it becomes important that “missing” and “null” also **mean** different things.', 'Hai câu hỏi không liên quan gì tới nhau. **Có được thiếu không?** Giá trị mặc định quyết định. **Có được để rỗng (`null`) không?** `| None` quyết định. Cả bốn cách ghép đều có, và cả bốn đều dùng được. Tới Bài 2.4 thì chuyện “thiếu” và “null” còn **mang ý nghĩa** khác nhau.'),
    h('3. This or that', '3. Hoặc cái này, hoặc cái kia'),
    p('Where shall the news go? By e-mail or by SMS, and each needs another field.', 'Tin báo gửi đi đâu? Qua email hoặc qua SMS, và mỗi kiểu cần một trường khác.'),
    chay({ id: '2-2-union', o: '2-2-union', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from typing import Annotated, Literal

from fastapi import FastAPI
from pydantic import BaseModel, EmailStr, Field

app = FastAPI(title="Tra Đơn")


class ByMail(BaseModel):
    way: Literal["email"]
    to: EmailStr


class BySms(BaseModel):
    way: Literal["sms"]
    phone: Annotated[str, Field(pattern=r"^0[0-9]{9}$")]


class Plain(BaseModel):
    news: ByMail | BySms


class Labelled(BaseModel):
    news: Annotated[ByMail | BySms, Field(discriminator="way")]


@app.post("/plain")
def plain(form: Plain):
    return type(form.news).__name__


@app.post("/labelled")
def labelled(form: Labelled):
    return type(form.news).__name__
`, 'compare.py': `
import httpx2

for news in (
    {"way": "sms", "phone": "0900000001"}, {"way": "sms", "phone": "12"},
    {"way": "pigeon"},
):
    print(news)
    for path in ("plain", "labelled"):
        url = f"http://127.0.0.1:8000/{path}"
        answer = httpx2.post(url, json={"news": news})
        if answer.status_code == 200:
            print(f"  {path}: {answer.json()}")
            continue
        errors = answer.json()["detail"]
        print(f"  {path}: {len(errors)} errors")
        for e in errors:
            print("    ", ".".join(map(str, e["loc"][1:])), "|", e["msg"][:62])
` }, lenh: 'uv run compare.py' }),
    p('Without a label Pydantic tries both forms and reports why **each** does not fit. The caller has mistyped a telephone number and reads that his e-mail address is missing. With `discriminator="way"` the field `way` decides first, then only one form is checked, and there is one error, at the right place. In `/docs`, open Schema and you see both forms and the label of each.', 'Không có nhãn thì Pydantic thử cả hai tờ khai và báo vì sao **từng tờ** không khớp. Bên gọi gõ sai số điện thoại mà lại đọc thấy mình thiếu địa chỉ email. Với `discriminator="way"`, trường `way` quyết trước, sau đó chỉ kiểm một tờ, và chỉ có một lỗi, đúng chỗ. Trong `/docs`, mở Schema ra sẽ thấy cả hai tờ khai và nhãn của từng tờ.'),
    hinh(`
 {"way": "sms", "phone": "12"}

 plain: try everything
   ├─▶ ByMail   way ✗  to ✗
   └─▶ BySms    phone ✗
        all of it goes to the caller

 labelled: first look at the label
   way = "sms"
   └─▶ BySms    phone ✗
        one error, the right one
`, `
 {"way": "sms", "phone": "12"}

 không nhãn: thử hết
   ├─▶ ByMail   way ✗  to ✗
   └─▶ BySms    phone ✗
        gửi hết cho bên gọi

 có nhãn: nhìn nhãn trước
   way = "sms"
   └─▶ BySms    phone ✗
        một lỗi, đúng chỗ
`),
    bay(['a union of simple types', 'ghép các kiểu đơn giản'], '`int | str` accepts `"5"` as the text `"5"` and `5` as a number: the exact type wins. Then half of your program has numbers and the other half texts. Decide on one type and let Pydantic convert.', '`int | str` nhận `"5"` là chữ `"5"` và nhận `5` là số: kiểu khớp chính xác thì thắng. Thế là nửa chương trình của bạn cầm số, nửa kia cầm chữ. Hãy chọn một kiểu rồi để Pydantic đổi.'),
    kexau('A `pattern` can be a bomb. `^(a+)+$` looks harmless, but on the text `aaaaaaaaaaaaaaaaaaaaaaaa!` the engine of Python tries every division, and each further letter doubles the time.', 'Một `pattern` có thể là quả bom. `^(a+)+$` trông vô hại, nhưng gặp chuỗi `aaaaaaaaaaaaaaaaaaaaaaaa!` thì bộ máy của Python thử mọi cách chia, và thêm mỗi chữ là thời gian gấp đôi.'),
    chay({ id: '2-2-bom', o: '2-2-bomb', motLan: true, tep: { 'bomb.py': `
import re
from time import perf_counter
from typing import Annotated

from pydantic import Field, TypeAdapter, ValidationError

BOMB = r"^(a+)+$"
form = TypeAdapter(Annotated[str, Field(pattern=BOMB)])


def pydantic_checks(text: str) -> None:
    try:
        form.validate_python(text)
    except ValidationError:
        pass


for letters in (18, 20, 22):
    text, seconds = "a" * letters + "!", []
    for check in (pydantic_checks, lambda t: re.match(BOMB, t)):
        begin = perf_counter()
        check(text)
        seconds.append(perf_counter() - begin)
    ours, theirs = seconds
    print(f"{letters} letters   Pydantic {ours:.4f} s   Python re {theirs:.4f} s")
` }, lenh: 'uv run bomb.py' }),
    p('(Seconds of our machine; yours will show others. Look at the growth.) Pydantic uses an engine written in Rust that has no such patterns: the time it needs only grows in step with the length of the text. So a `pattern` in a `Field` is safe from this, while your own `re.fullmatch` in a validator is not. Defence there: a small `max_length` **before** it, and no star inside a star.', '(Số giây của máy chúng tôi; máy bạn sẽ khác. Hãy nhìn cách nó tăng.) Pydantic dùng một bộ máy viết bằng Rust, không mắc chuyện này: thời gian nó cần chỉ tăng đều theo độ dài đoạn chữ. Vậy `pattern` trong `Field` thì an toàn trước đòn đó, còn `re.fullmatch` bạn tự viết trong validator thì không. Cách phòng ở đó: đặt `max_length` nhỏ **phía trước**, và đừng để dấu sao nằm trong dấu sao.'),
  ],
  lab: { phut: 35, viec: [
    ['Three kinds of proof of delivery, distinguished by `kind`: `photo` with `url` (only http or https); `signature` with `name` (1 to 80 letters after stripping); `neighbour` with `name` as before and `house` (1 to 10 letters). Write them and the model `Delivery` with `at` (with a time zone), `proof` and `paid` (`Decimal`, not negative, at most two places behind the point, default 0).', 'Ba kiểu bằng chứng giao hàng, phân biệt bằng `kind`: `photo` có `url` (chỉ http hoặc https); `signature` có `name` (1 tới 80 chữ sau khi cắt khoảng trắng); `neighbour` có `name` như trên và `house` (1 tới 10 chữ). Hãy viết chúng và model `Delivery` có `at` (phải có múi giờ), `proof` và `paid` (`Decimal`, không âm, nhiều nhất hai chữ số lẻ, mặc định 0).'],
    ['Every wrong delivery is to bring exactly as many errors as it has mistakes.', 'Mỗi lần khai sai phải ra đúng bằng số lỗi có thật.'],
  ], dat: ['your model gives the output below.', 'model của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '2-2-lab', o: '2-2-lab', tep: { 'delivery.py': `
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, Field, HttpUrl, StringConstraints

Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)
]


class Photo(BaseModel):
    kind: Literal["photo"]
    url: HttpUrl


class Signature(BaseModel):
    kind: Literal["signature"]
    name: Name


class Neighbour(BaseModel):
    kind: Literal["neighbour"]
    name: Name
    house: Annotated[str, Field(min_length=1, max_length=10)]


Proof = Annotated[Photo | Signature | Neighbour, Field(discriminator="kind")]


class Delivery(BaseModel):
    at: AwareDatetime
    proof: Proof
    paid: Annotated[Decimal, Field(ge=0, decimal_places=2)] = Decimal(0)
`, 'try_delivery.py': `
#---
from pydantic import ValidationError

from delivery import Delivery

AT = "2026-12-24T09:30:00+07:00"
for values in (
    {"at": AT, "proof": {"kind": "photo", "url": "https://img.example/1.jpg"}},
    {"at": AT, "proof": {"kind": "signature", "name": " Lan "}, "paid": "7000.50"},
    {"at": AT, "proof": {"kind": "photo", "url": "ftp://img.example/1.jpg"}},
    {"at": AT, "proof": {"kind": "neighbour", "name": "  "}},
    {"at": AT[:-6], "proof": {"kind": "drone"}, "paid": "0.005"},
):
    try:
        done = Delivery(**values)
        print("ok", type(done.proof).__name__, done.paid)
    except ValidationError as e:
        print(e.error_count(), [".".join(map(str, x["loc"])) for x in e.errors()])
` }, lenh: 'uv run try_delivery.py' })] },
  tu: [['union', 'One of several types.', 'Một trong nhiều kiểu.', 'kiểu ghép'], ['discriminator', 'The field that says which of the types it is.', 'Trường cho biết đó là kiểu nào.', 'nhãn phân biệt'], ['strict', 'No conversion, only the exact type.', 'Không đổi kiểu, đúng kiểu mới nhận.', 'chế độ nghiêm']],
  chot: [['Look for a ready-made type before you write a validator.', 'Tìm kiểu có sẵn trước khi viết validator.'], ['A default decides about missing, `| None` about empty.', 'Giá trị mặc định quyết chuyện thiếu, `| None` quyết chuyện rỗng.'], ['Give every union a label.', 'Union nào cũng nên có nhãn.']],
  nguon: [['Pydantic: Unions', ['Smart mode, labels, how errors are reported.', 'Chế độ thông minh, nhãn, cách báo lỗi.'], `${PYD}/concepts/unions/`]],
  lien: [[['API Design 7.1', 'API Design 7.1'], ['What such a choice looks like in the description of an API.', 'Một lựa chọn như vậy trông thế nào trong bản mô tả API.'], '/courses/api-design/learn?lessonSlug=api-7-1-openapi']],
});

const B3 = bai({
  so: '2.3', slug: 'fa-2-3-settings', ten: ['Settings management with pydantic-settings', 'Quản lý cấu hình với pydantic-settings'],
  h2: ['A server that refuses to start', 'Máy chủ từ chối khởi động'],
  moTa: 'Cấu hình là một tờ khai do người vận hành điền: khai bằng BaseSettings, sai thì chương trình chết ngay lúc khởi động chứ không phải lúc nửa đêm; ai thắng khi một giá trị nằm ở ba chỗ; biến môi trường gõ sai tên thì im lặng, tệp thì không; bí mật in ra chỉ thấy sao, trừ khi nó bị từ chối: tự nhìn khoá nằm nguyên trong nhật ký khởi động, rồi chặn lại bằng một dòng; nạp một lần bằng lru_cache, và thay được trong test.',
  lead: ['In Lesson 0.2 we read one environment variable by hand, and it was enough to make a mistake: `bool("0")` is true. A real service has twenty of them. They are typed in by somebody at eleven at night, in a console, without an editor that helps. So treat them as what they are: a form, filled in by a tired person.', 'Ở Bài 0.2 ta đọc tay một biến môi trường, và chừng đó đã đủ để sai: `bool("0")` là đúng. Một dịch vụ thật có hai mươi biến như vậy. Chúng được gõ vào lúc mười một giờ đêm, trong một cửa sổ lệnh, không có trình soạn thảo nào giúp. Vậy hãy coi chúng đúng như bản chất: một tờ khai do người đang mệt điền.'],
  khoi: [
    h('1. The form of the operator', '1. Tờ khai của người vận hành'),
    p('`pydantic-settings` is a package of its own; in our project it is installed already. The class looks like every other model. Only the values come from somewhere else.', '`pydantic-settings` là một gói riêng; dự án của ta đã cài sẵn. Lớp này trông như mọi model khác. Chỉ có giá trị là tới từ chỗ khác.'),
    chay({ id: '2-3-khai', o: '2-3-settings', tep: { 'settings.py': `
from typing import Annotated, Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="TRADON_", env_file="local.env", hide_input_in_errors=True
    )

    database_url: str
    token_key: Annotated[SecretStr, Field(min_length=32)]
    page_size: Annotated[int, Field(ge=1, le=50)] = 10
    show_docs: bool = False
    depots: list[Literal["HN", "HUE", "SG"]] = ["HN", "HUE", "SG"]
`, 'try_settings.py': `
import os

from pydantic import ValidationError

from settings import Settings


def start(**environment: str) -> None:
    os.environ |= environment
    try:
        print("starts with", Settings())
    except ValidationError as e:
        print("does not start:")
        for error in e.errors():
            print("   TRADON_" + str(error["loc"][0]).upper(), "|", error["msg"])
    for name in environment:
        del os.environ[name]


start()
FINE = {"TRADON_DATABASE_URL": "postgresql://db/tradon"}
FINE |= {"TRADON_TOKEN_KEY": "k" * 32}
start(**FINE)
start(**FINE, TRADON_SHOW_DOCS="off", TRADON_DEPOTS='["HN", "SG"]')
start(**FINE | {"TRADON_TOKEN_KEY": "secret"}, TRADON_PAGE_SIZE="100")
` }, lenh: 'uv run try_settings.py' }),
    p('Names are searched without regard to capital letters, with the prefix in front, so that your `PAGE_SIZE` does not collide with that of another program. `off`, `0`, `no` and `false` are really false. Lists are written as JSON.', 'Tên biến được tìm không phân biệt hoa thường, có tiền tố đứng trước, để `PAGE_SIZE` của bạn không đụng với chương trình khác. `off`, `0`, `no` và `false` đều thật sự là sai. Danh sách thì viết bằng JSON.'),
    p('And look at the failures. The program does not start, and says **all** that is wrong at once. That is a gift: a deployment that waits until the new version is alive (Chapter 10) leaves the old one running, and it happens while somebody is watching. With `os.environ.get("TOKEN_KEY", "")` it would have started, and the first login at half past six would have been the one to notice.', 'Và nhìn các lần hỏng. Chương trình không khởi động, và nói **hết** những chỗ sai trong một lần. Đó là một món quà: cách đưa lên có chờ bản mới sống rồi mới tráo (Chương 10) sẽ để nguyên bản cũ chạy tiếp, và chuyện xảy ra trong lúc còn có người đang nhìn. Viết `os.environ.get("TOKEN_KEY", "")` thì nó vẫn khởi động, và người phát hiện sẽ là lượt đăng nhập đầu tiên lúc sáu giờ rưỡi sáng.'),
    h('2. The key in the log', '2. Khoá bí mật nằm trong nhật ký'),
    p('`SecretStr` above printed stars. Now look at what stands in the log of the server when the start fails. Once without and once with the setting `hide_input_in_errors`, which you have seen in the class above:', '`SecretStr` ở trên in ra dấu sao. Giờ hãy nhìn thứ nằm trong nhật ký của máy chủ khi nó khởi động hỏng. Một lần không có, một lần có dòng `hide_input_in_errors` mà bạn đã thấy trong lớp ở trên:'),
    chay({ id: '2-3-lo', o: '2-3-leak', tep: { 'leak.py': `
import os
from typing import Annotated

from pydantic import Field, SecretStr, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict


class Before(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="TRADON_")

    database_url: str
    token_key: Annotated[SecretStr, Field(min_length=32)]


class After(Before):
    model_config = SettingsConfigDict(hide_input_in_errors=True)


URL = {"TRADON_DATABASE_URL": "postgresql://db/tradon"}
for title, values in (
    ("the key is too short", URL | {"TRADON_TOKEN_KEY": "a-real-key"}),
    ("the key is fine, the address is missing", {"TRADON_TOKEN_KEY": "real" * 8}),
):
    for name in ("TRADON_DATABASE_URL", "TRADON_TOKEN_KEY"):
        os.environ.pop(name, None)
    os.environ |= values
    for kind in (Before, After):
        print(f"--- {title}: {kind.__name__}")
        try:
            kind()
        except ValidationError as e:
            print("\\n".join(str(e).splitlines()[1:3]))
` }, lenh: 'uv run leak.py' }),
    p('In the first case the key is refused, and `input_value` shows it in plain text. In the second case nothing is wrong with the key at all: the **address** is missing, and Pydantic shows everything it was given. This log goes to whoever may read logs, and often to a service outside the house. So: one line, in every settings class. The errors still say which field is wrong and why. Only the value is gone. If you log the errors yourself, use `e.errors(include_input=False)`; a plain `e.errors()` still contains the value.', 'Trường hợp đầu, khoá bị từ chối, và `input_value` in nó ra nguyên văn. Trường hợp sau, khoá chẳng có gì sai: thiếu là thiếu **địa chỉ**, và Pydantic in ra mọi thứ nó nhận được. Nhật ký này tới tay bất cứ ai được đọc nhật ký, và thường tới cả một dịch vụ bên ngoài. Vậy thì: một dòng, trong mọi lớp cấu hình. Lỗi vẫn nói trường nào sai và vì sao. Chỉ có giá trị là biến mất. Tự ghi lỗi vào nhật ký thì dùng `e.errors(include_input=False)`; `e.errors()` trơn vẫn còn nguyên giá trị.'),
    h('3. Who wins?', '3. Ai thắng?'),
    chay({ id: '2-3-thu-tu', o: '2-3-order', tep: { 'settings.py': `
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="TRADON_", env_file="local.env", hide_input_in_errors=True
    )

    page_size: int = 10
`, 'local.env': `
TRADON_PAGE_SIZE=20
`, 'who_wins.py': `
import os
from pathlib import Path

from pydantic import ValidationError

from settings import Settings

print("only the file:             ", Settings().page_size)
os.environ["TRADON_PAGE_SIZE"] = "30"
print("file and environment:      ", Settings().page_size)
print("and an argument in Python: ", Settings(page_size=40).page_size)
del os.environ["TRADON_PAGE_SIZE"]

os.environ["TRADON_PAGE_SIZ"] = "30"
print("typing mistake, environment:", Settings().page_size)
Path("local.env").write_text("TRADON_PAGE_SIZ=20", "utf-8")
try:
    Settings()
except ValidationError as e:
    print("typing mistake, file:       ", e.errors()[0]["msg"])
` }, lenh: 'uv run who_wins.py' }),
    p('From weak to strong: default, file, environment, argument in Python. So the file is for your own computer, and on the server the real environment wins without anybody having to delete the file.', 'Từ yếu tới mạnh: mặc định, tệp, môi trường, tham số trong Python. Vậy tệp dành cho máy của bạn, còn trên máy chủ thì môi trường thật thắng, không ai phải đi xoá tệp.'),
    p('The last two lines are worth remembering. In the file an unknown name is an error, because the file belongs to us. That also holds for names without the prefix: put `POSTGRES_PASSWORD=x` for Docker Compose into the same file, and the server does not start. Keep two files. In the environment it **cannot** be one: there stand a hundred variables of other programs. A typing mistake there is silent, and the old value stays in force. That is why dangerous things need no default (`database_url`, `token_key`): if they are missing, the program stops.', 'Hai dòng cuối đáng nhớ. Trong tệp, tên lạ là lỗi, vì tệp là của ta. Tên không mang tiền tố cũng vậy: đặt thêm `POSTGRES_PASSWORD=x` của Docker Compose vào cùng tệp là máy chủ không khởi động. Hãy để thành hai tệp. Trong môi trường thì **không thể** coi là lỗi: ở đó có cả trăm biến của chương trình khác. Gõ sai ở đó thì im lặng, và giá trị cũ vẫn có hiệu lực. Vì vậy những thứ nguy hiểm thì đừng cho giá trị mặc định (`database_url`, `token_key`): thiếu là chương trình dừng.'),
    hinh(`
 Settings(page_size=40)      strongest
        │ not given?
        ▼
 TRADON_PAGE_SIZE=30         environment
        │ not there?         typo: silent
        ▼
 local.env                   file
        │ not there?         typo: error
        ▼
 page_size: int = 10         default
        │ no default?
        ▼
 the program does not start
`, `
 Settings(page_size=40)      mạnh nhất
        │ không đưa?
        ▼
 TRADON_PAGE_SIZE=30         môi trường
        │ không có?          gõ sai: im lặng
        ▼
 local.env                   tệp
        │ không có?          gõ sai: báo lỗi
        ▼
 page_size: int = 10         mặc định
        │ không có mặc định?
        ▼
 chương trình không khởi động
`),
    h('4. Read once, replaceable in tests', '4. Đọc một lần, thay được trong test'),
    chay({ id: '2-3-mot-lan', o: '2-3-once', co: ['ask.py'], app: 'main:app', tep: { 'settings.py': `
from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="TRADON_", env_file="local.env", hide_input_in_errors=True
    )

    page_size: int = 10
    token_key: SecretStr


@lru_cache
def get_settings() -> Settings:
    print("reading the settings")
    return Settings()
`, 'local.env': `
TRADON_TOKEN_KEY=only-for-my-own-computer
`, 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI

from settings import Settings, get_settings

get_settings()  # ⟦now, not at the first request|||ngay bây giờ, không đợi tới yêu cầu đầu tiên⟧
app = FastAPI(title="Tra Đơn")


@app.get("/about")
def about(settings: Annotated[Settings, Depends(get_settings)]):
    return {"page_size": settings.page_size, "key": str(settings.token_key)}
`, 'test_about.py': `
from fastapi.testclient import TestClient
from pydantic import SecretStr

from main import app
from settings import Settings, get_settings


def test_small_pages():
    small = Settings(page_size=2, token_key=SecretStr("test"))
    app.dependency_overrides[get_settings] = lambda: small
    assert TestClient(app).get("/about").json()["page_size"] == 2
    app.dependency_overrides.clear()
    assert TestClient(app).get("/about").json()["page_size"] == 10
` }, lenh: ['uv run ask.py /about', 'uv run pytest -q test_about.py'] }),
    p('`lru_cache` on a function without arguments means: the first call works, all others get the same object. `Depends(get_settings)` hands it to the route; Chapter 3 is about nothing else. For now one advantage is enough: a test can put other settings in its place, without touching the environment of your computer. And the single line `get_settings()` at the top of `main.py` makes sure that a mistake shows at the start.', '`lru_cache` trên một hàm không có tham số nghĩa là: lần gọi đầu làm thật, các lần sau nhận lại đúng đối tượng đó. `Depends(get_settings)` trao nó cho đường; cả Chương 3 chỉ nói về chuyện này. Giờ thì một cái lợi là đủ: test đặt cấu hình khác vào chỗ đó được mà không đụng tới môi trường của máy bạn. Và một dòng `get_settings()` ở đầu `main.py` bảo đảm rằng có sai thì lộ ra ngay lúc khởi động.'),
    bay(['the file in Git', 'tệp nằm trong Git'], 'Files like `local.env` belong into `.gitignore`, **before** the first commit. In Git you put a copy without values, `example.env`, so that a new colleague sees which names exist. A key that was in Git once is burnt: replace it, deleting is not enough.', 'Những tệp như `local.env` phải nằm trong `.gitignore`, **trước** commit đầu tiên. Trong Git thì để một bản không có giá trị, `example.env`, để đồng nghiệp mới thấy có những tên nào. Khoá đã từng nằm trong Git là khoá đã cháy: phải thay, xoá đi là chưa đủ.'),
    kexau('`SecretStr` only hides a value that has passed the check: then it prints stars, in `repr`, in logs and in JSON. A key that is refused stands in the error message in plain text, and so in the log of the start. That is why every settings class gets `hide_input_in_errors=True`. A checked key only opens with `.get_secret_value()`, and this word you can search for in the whole project. But it protects against accidents, not against a burglar: whoever can run code in your process reads the environment directly. And error messages of **other** programs know no stars: a badly written `database_url` can end up in the traceback of the database driver, with the password in it.\nDefence: the password as a separate `SecretStr`, the address put together only at the moment of connecting, and no traceback leaves the house (Lesson 1.4).', '`SecretStr` chỉ che giá trị đã qua kiểm: khi đó nó in ra dấu sao, trong `repr`, trong nhật ký và trong JSON. Khoá bị từ chối thì nằm nguyên trong câu báo lỗi, tức là trong nhật ký khởi động. Vì vậy lớp cấu hình nào cũng đặt `hide_input_in_errors=True`. Khoá đã qua kiểm chỉ mở bằng `.get_secret_value()`, và chữ đó thì tìm được trong cả dự án. Nhưng nó chống sơ ý, không chống kẻ trộm: ai chạy được mã trong tiến trình của bạn thì đọc thẳng môi trường. Và lời báo lỗi của chương trình **khác** thì không biết dấu sao: một `database_url` viết sai dạng có thể hiện trong traceback của trình điều khiển cơ sở dữ liệu, kèm cả mật khẩu.\nCách phòng: để mật khẩu riêng thành một `SecretStr`, tới lúc kết nối mới ghép địa chỉ, và không traceback nào được ra khỏi nhà (Bài 1.4).'),
  ],
  lab: { phut: 30, viec: [
    ['Write `Settings` with the prefix `SMS_` and without a file: `sender` (2 to 11 letters), `key` (`SecretStr`), `per_minute` (1 to 600, default 60), `quiet_from` and `quiet_to` (hours 0 to 23, default 21 and 7), `mode` (`"off"`, `"log"`, `"send"`, default `"log"`).', 'Viết `Settings` với tiền tố `SMS_`, không dùng tệp: `sender` (2 tới 11 chữ), `key` (`SecretStr`), `per_minute` (1 tới 600, mặc định 60), `quiet_from` và `quiet_to` (giờ 0 tới 23, mặc định 21 và 7), `mode` (`"off"`, `"log"`, `"send"`, mặc định `"log"`).'],
    ['The errors must not show a value (`hide_input_in_errors`). Whoever sets `mode` to `"send"` needs a key with at least 16 letters; otherwise the program must not start (`sending needs a real key`). In the other modes `key` may be missing.', 'Lỗi không được in giá trị (`hide_input_in_errors`). Ai đặt `mode` là `"send"` thì phải có khoá ít nhất 16 chữ; không thì chương trình không được khởi động (`sending needs a real key`). Ở các chế độ khác, `key` được phép thiếu.'],
    ['Write the method `is_quiet(hour)`. The quiet time may go over midnight.', 'Viết phương thức `is_quiet(hour)`. Giờ yên lặng có thể vắt qua nửa đêm.'],
  ], dat: ['your class gives the output below.', 'lớp của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '2-3-lab', o: '2-3-lab', tep: { 'sms_settings.py': `
from typing import Annotated, Literal, Self

from pydantic import Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

Hour = Annotated[int, Field(ge=0, le=23)]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SMS_", hide_input_in_errors=True)

    sender: Annotated[str, Field(min_length=2, max_length=11)]
    key: SecretStr = SecretStr("")
    per_minute: Annotated[int, Field(ge=1, le=600)] = 60
    quiet_from: Hour = 21
    quiet_to: Hour = 7
    mode: Literal["off", "log", "send"] = "log"

    @model_validator(mode="after")
    def key_for_sending(self) -> Self:
        if self.mode == "send" and len(self.key.get_secret_value()) < 16:
            raise ValueError("sending needs a real key")
        return self

    def is_quiet(self, hour: int) -> bool:
        if self.quiet_from <= self.quiet_to:
            return self.quiet_from <= hour < self.quiet_to
        return hour >= self.quiet_from or hour < self.quiet_to
`, 'try_sms.py': `
#---
import os

from pydantic import ValidationError

from sms_settings import Settings


def start(**values: str) -> None:
    names = {"SMS_" + name.upper(): value for name, value in values.items()}
    os.environ |= names
    try:
        s = Settings()
        quiet = [hour for hour in range(24) if s.is_quiet(hour)]
        print(s.sender, s.mode, s.per_minute, s.key, quiet)
    except ValidationError as e:
        print("does not start:", [error["msg"] for error in e.errors()])
    for name in names:
        del os.environ[name]


start(sender="SaoMai")
start(sender="SaoMai", quiet_from="12", quiet_to="14", per_minute="5")
start(sender="SaoMai", quiet_from="0", quiet_to="0")
start(sender="SaoMai", mode="send")
start(sender="SaoMai", mode="send", key="0123456789abcdef")
start(sender="S", mode="loud", per_minute="0")
` }, lenh: 'uv run try_sms.py' })] },
  tu: [['environment variable', 'A text that a program gets from whoever starts it.', 'Đoạn chữ mà chương trình nhận từ bên khởi động nó.', 'biến môi trường'], ['fail fast', 'Stopping at the start instead of failing later.', 'Dừng ngay lúc khởi động thay vì hỏng về sau.', 'hỏng sớm']],
  chot: [['Settings are a form: with types, limits and errors.', 'Cấu hình là một tờ khai: có kiểu, có giới hạn, có báo lỗi.'], ['No default for what is dangerous when forgotten.', 'Thứ gì quên là nguy hiểm thì đừng cho giá trị mặc định.'], ['Read at the start, and only once.', 'Đọc ngay lúc khởi động, và chỉ một lần.'], ['A refused key is not covered: `hide_input_in_errors=True`.', 'Khoá bị từ chối thì không được che: `hide_input_in_errors=True`.']],
  nguon: [['Pydantic: Settings', ['Order of the sources, files, nested settings.', 'Thứ tự các nguồn, tệp, cấu hình lồng nhau.'], `${PYD}/concepts/pydantic_settings/`]],
  lien: [[['Web Security 7.1', 'Web Security 7.1'], ['Where secrets live, and where they must not.', 'Bí mật sống ở đâu, và không được ở đâu.'], '/courses/web-security/learn?lessonSlug=sec-7-1-env']],
});

const B4 = bai({
  so: '2.4', slug: 'fa-2-4-serialize-json', ten: ['Serialization: model_dump, aliases, computed fields', 'Serialize: model_dump, alias, trường tính toán'],
  h2: ['Out of the house, and three kinds of nothing', 'Ra khỏi nhà, và ba kiểu không có gì'],
  moTa: 'Từ đối tượng Python thành JSON: model_dump giữ kiểu Python, mode="json" thì không; tên kiểu camelCase cho trang web mà mã của mình vẫn snake_case; trường tính ra lúc gửi; số lớn mà JavaScript đọc sai; và chuyện khó nhất của PATCH: không gửi, gửi null và gửi giá trị là ba điều khác nhau, với MISSING của Pydantic 2.14.',
  lead: ['A customer changes the note of her parcel to “ring twice”. Afterwards the telephone number is gone. She has not touched it. The web page has sent only the note, and our program has read “no telephone number” as “delete the telephone number”. In JSON there are three kinds of nothing, and today you learn to tell them apart.', 'Một khách sửa ghi chú của đơn thành “bấm chuông hai lần”. Xong thì số điện thoại biến mất. Chị ấy có đụng vào đâu. Trang web chỉ gửi mỗi ghi chú, còn chương trình của ta đọc “không có số điện thoại” thành “xoá số điện thoại”. Trong JSON có ba kiểu không có gì, và hôm nay bạn học cách phân biệt chúng.'],
  khoi: [
    h('1. Two ways out', '1. Hai lối ra'),
    chay({ id: '2-4-hai-loi', o: '2-4-dump', tep: { 'dump.py': `
import json
from datetime import datetime
from decimal import Decimal

from pydantic import AwareDatetime, BaseModel, computed_field


class Bill(BaseModel):
    code: str
    fee: Decimal
    cod: Decimal
    at: AwareDatetime

    @computed_field
    @property
    def to_pay(self) -> Decimal:
        return self.fee + self.cod


bill = Bill(code="SM-2001", fee="21000", cod="250000.50",
            at=datetime.fromisoformat("2026-12-24T09:00:00+07:00"))
print(bill.model_dump())
print(bill.model_dump(mode="json"))
print(bill.model_dump_json())
try:
    json.dumps(bill.model_dump())
except TypeError as e:
    print("json.dumps:", e)
` }, lenh: 'uv run dump.py' }),
    p('`model_dump()` gives a dict for **Python**: a `Decimal` stays a `Decimal`. With `mode="json"` everything in it can be written as JSON. FastAPI takes the second way for you. You need it yourself when you put something into a queue or a file.', '`model_dump()` cho một dict dành cho **Python**: `Decimal` vẫn là `Decimal`. Với `mode="json"` thì mọi thứ trong đó đều viết được thành JSON. FastAPI tự đi lối thứ hai cho bạn. Bạn tự gọi nó khi bỏ thứ gì vào hàng đợi hay vào tệp.'),
    p('`@computed_field` is a value that is never stored and never read in; it is calculated afresh each time, also on the way out. That way `to_pay` can never contradict `fee` and `cod`. And `Decimal` goes out as a **text**, on purpose: in JavaScript every number is a floating-point number.', '`@computed_field` là giá trị không bao giờ được lưu, cũng không nhận từ ngoài vào; mỗi lần cần, kể cả lúc đi ra, nó được tính lại. Nhờ vậy `to_pay` không bao giờ mâu thuẫn với `fee` và `cod`. Còn `Decimal` đi ra dưới dạng **chữ**, và đó là cố ý: trong JavaScript, số nào cũng là số thực dấu phẩy động.'),
    bay(['large whole numbers', 'số nguyên lớn'], 'JSON allows whole numbers of any length, JavaScript reads them exactly only up to 9,007,199,254,740,991. The id `9007199254740993` arrives in the browser as `…992`, and the next request asks for somebody else’s parcel. Send large ids as text.', 'JSON cho viết số nguyên dài bao nhiêu cũng được, còn JavaScript chỉ đọc đúng tới 9.007.199.254.740.991. Mã `9007199254740993` tới trình duyệt thành `…992`, và yêu cầu kế tiếp hỏi đơn của người khác. Mã số lớn thì gửi dưới dạng chữ.'),
    h('2. Two names for one field', '2. Một trường hai tên'),
    chay({ id: '2-4-alias', o: '2-4-alias', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

app = FastAPI(title="Tra Đơn")


class Camel(BaseModel):
    """⟦outside weightKg, inside weight_kg|||bên ngoài weightKg, bên trong weight_kg⟧"""

    model_config = ConfigDict(
        alias_generator=to_camel, validate_by_name=False, extra="forbid"
    )


class NewParcel(Camel):
    receiver: str
    weight_kg: float


class Parcel(Camel):
    parcel_code: str
    weight_kg: float


@app.post("/parcels", status_code=201)
def send(new: NewParcel) -> Parcel:
    return Parcel(parcelCode="SM-2121", weightKg=new.weight_kg)
` }, lenh: ['uv run ask.py POST /parcels receiver=Lan weightKg:=2.5', 'uv run ask.py POST /parcels receiver=Lan weight_kg:=2.5'] }),
    p('Web people write `weightKg`, Python people `weight_kg`, and nobody has to give in. `alias_generator` makes the outer name from the inner one. FastAPI sends out the outer names by itself. The second question shows that only **one** spelling is accepted; if both worked, somebody would send both at once one day, with different values.', 'Dân web viết `weightKg`, dân Python viết `weight_kg`, và không bên nào phải nhường. `alias_generator` tạo tên bên ngoài từ tên bên trong. FastAPI tự gửi đi tên bên ngoài. Câu hỏi thứ hai cho thấy chỉ **một** cách viết được nhận; nếu cả hai đều được thì sẽ có ngày ai đó gửi cả hai cùng lúc, với hai giá trị khác nhau.'),
    p('In your own Python code you then also have to write `Parcel(parcelCode=…)`. If that bothers you, set `validate_by_name=True` for the models that only go **out**, and leave the forms strict. Decide this at the beginning. Changing the names of a public API later is a new version (Lesson 1.5).', 'Khi đó trong mã Python của mình bạn cũng phải viết `Parcel(parcelCode=…)`. Nếu thấy phiền, đặt `validate_by_name=True` cho các model chỉ đi **ra**, còn tờ khai thì giữ nghiêm. Hãy quyết chuyện này từ đầu. Đổi tên trường của một API công khai về sau là một phiên bản mới (Bài 1.5).'),
    h('3. Three kinds of nothing', '3. Ba kiểu không có gì'),
    hinh(`
 PATCH /parcels/SM-2005

 {}                     not sent
   ──▶ leave the note as it is

 {"note": null}         sent, empty
   ──▶ delete the note

 {"note": "ring twice"} sent, a value
   ──▶ this is the new note
`, `
 PATCH /parcels/SM-2005

 {}                     không gửi
   ──▶ để ghi chú y nguyên

 {"note": null}         có gửi, để rỗng
   ──▶ xoá ghi chú

 {"note": "ring twice"} có gửi, có giá trị
   ──▶ đây là ghi chú mới
`),
    p('First the way in which nearly everybody writes it, and the accident from the beginning:', 'Trước hết là cách gần như ai cũng viết, và tai nạn ở đầu bài:'),
    chay({ id: '2-4-tai-nan', o: '2-4-accident', tep: { 'accident.py': `
from pydantic import BaseModel


class Change(BaseModel):
    note: str | None = None
    phone: str | None = None


parcel = {"note": "", "phone": "0000200500", "receiver": "Đỗ Thu Hà"}
for sent in ({"note": "ring twice"}, {"phone": None}):
    change = Change(**sent)
    print("sent:", sent)
    print("  everything:   ", parcel | change.model_dump())
    values = change.model_dump()
    given = {k: v for k, v in values.items() if v is not None}
    print("  without None: ", parcel | given)
    print("  exclude_unset:", parcel | change.model_dump(exclude_unset=True))
` }, lenh: 'uv run accident.py' }),
    p('“Everything” deletes the telephone number of somebody who has only changed the note. “Without None” can never delete anything again. `exclude_unset=True` is right: Pydantic remembers which fields were really sent. This was the answer for years, and it still works. It has two weaknesses. One must not forget it, in any route. And the type lies: `cod: int | None = None` allows a `null`, although an amount cannot be deleted.', '“Everything” xoá số điện thoại của người chỉ sửa ghi chú. “Without None” thì không bao giờ xoá được gì nữa. `exclude_unset=True` là đúng: Pydantic nhớ trường nào thật sự được gửi. Nhiều năm nay đó là câu trả lời, và giờ vẫn dùng được. Nó có hai điểm yếu. Không được quên nó, ở bất kỳ đường nào. Và kiểu dữ liệu nói dối: `cod: int | None = None` cho phép `null`, trong khi số tiền thì không xoá được.'),
    p('Since version 2.14 Pydantic has a word of its own for “not sent”:', 'Từ bản 2.14, Pydantic có hẳn một từ riêng cho “không gửi”:'),
    chay({ id: '2-4-missing', o: '2-4-patch', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import MISSING, BaseModel, ConfigDict, Field

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()
Cod = Annotated[int, Field(ge=0, le=20_000_000)]


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")

    receiver: Annotated[str, Field(min_length=1, max_length=80)] | MISSING = MISSING
    cod: Cod | MISSING = MISSING
    note: Annotated[str, Field(max_length=200)] | None | MISSING = MISSING


class Parcel(BaseModel):
    code: str
    receiver: str
    cod: int
    note: str | None = None


@app.patch("/parcels/{code}")
def change(code: str, change: Change) -> Parcel:
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    PARCELS[code] |= change.model_dump()
    return Parcel(**PARCELS[code])
` }, lenh: ['uv run ask.py PATCH /parcels/SM-2005 note=x cod:=0', 'uv run ask.py PATCH /parcels/SM-2005 note:=null', 'uv run ask.py PATCH /parcels/SM-2005 --raw "{}"', 'uv run ask.py PATCH /parcels/SM-2005 cod:=null'] }),
    p('Now the type says exactly what is meant. `note` may be a text, `null`, or not there. `cod` may be a number or not there, but never `null`: the last question gets a 422 without any further line of code. And `model_dump()` leaves out whatever is `MISSING`, so there is nothing to forget. The paper `/openapi.json` shows the same: `cod` is an integer and not required.', 'Giờ kiểu dữ liệu nói đúng điều muốn nói. `note` có thể là chữ, là `null`, hoặc không có mặt. `cod` có thể là số hoặc không có mặt, nhưng không bao giờ là `null`: câu hỏi cuối nhận 422 mà không cần thêm dòng mã nào. Và `model_dump()` tự bỏ những gì là `MISSING`, nên chẳng có gì để quên. Tờ giấy `/openapi.json` cũng ghi như vậy: `cod` là số nguyên và không bắt buộc.'),
    o('**An older version?** `MISSING` came as an experiment in Pydantic 2.12 and belongs to the fixed parts since 2.14. In a company with an older one you write `exclude_unset=True` and forbid the `null` with a validator.', '**Bản cũ hơn thì sao?** `MISSING` xuất hiện dạng thử nghiệm ở Pydantic 2.12 và thành phần chính thức từ 2.14. Ở công ty còn dùng bản cũ, bạn viết `exclude_unset=True` và cấm `null` bằng một validator.'),
    bay(['`model_copy(update=…)` checks nothing', '`model_copy(update=…)` không kiểm gì cả'], '`parcel.model_copy(update={"cod": "a lot"})` gives you an object with a text as amount, without a word. Only put values into it that have already gone through a model, as `change.model_dump()` above.', '`parcel.model_copy(update={"cod": "a lot"})` trả cho bạn một đối tượng có số tiền là chữ, không một lời phàn nàn. Chỉ đưa vào đó những giá trị đã đi qua một model, như `change.model_dump()` ở trên.'),
    kexau('`PARCELS[code] |= change.model_dump()` is only as safe as the class `Change`. If somebody takes one big model with all the fields of the parcel as form “to save writing”, the caller may set `fee`, `status` and `driver` as well. This is called mass assignment, and it is one of the most frequent holes in APIs.\nDefence: a form of its own for each action, with exactly the fields that **this** person may change, and `extra="forbid"`. Lesson 12.1 attacks exactly this.', '`PARCELS[code] |= change.model_dump()` chỉ an toàn bằng đúng lớp `Change`. Nếu có người lấy luôn một model lớn gồm mọi trường của đơn làm tờ khai “cho đỡ phải viết” thì bên gọi đặt được cả `fee`, `status` và `driver`. Đó gọi là mass assignment, một trong những lỗ hay gặp nhất của API.\nCách phòng: mỗi việc một tờ khai riêng, gồm đúng các trường mà **người này** được sửa, và `extra="forbid"`. Bài 12.1 sẽ tấn công đúng chỗ này.'),
  ],
  lab: { phut: 35, viec: [
    ['A driver may change his profile: `phone` (text, may not be `null`), `nickname` (up to 20 letters, `null` deletes it), `max_kg` (1 to 500, may not be `null`). Outside the names are written in camelCase, unknown names are refused. Write `DriverChange` and `Driver` (also with `id`, and with the computed field `label`: the nickname, or `Driver D01` if there is none).', 'Tài xế được sửa hồ sơ: `phone` (chữ, không được `null`), `nickname` (tới 20 chữ, `null` là xoá), `max_kg` (1 tới 500, không được `null`). Bên ngoài viết tên kiểu camelCase, tên lạ bị từ chối. Hãy viết `DriverChange` và `Driver` (có thêm `id`, và trường tính toán `label`: biệt danh, hoặc `Driver D01` nếu không có).'],
    ['Write `apply(driver, change)`: a **new** `Driver`; the old one stays as it is.', 'Viết `apply(driver, change)`: trả về một `Driver` **mới**; cái cũ giữ nguyên.'],
  ], dat: ['your code gives the output below.', 'mã của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '2-4-lab', o: '2-4-lab', tep: { 'driver.py': `
from typing import Annotated

from pydantic import MISSING, BaseModel, ConfigDict, Field, computed_field
from pydantic.alias_generators import to_camel

Kilograms = Annotated[int, Field(ge=1, le=500)]
Nickname = Annotated[str, Field(max_length=20)]


class Camel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, extra="forbid")


class DriverChange(Camel):
    phone: str | MISSING = MISSING
    nickname: Nickname | None | MISSING = MISSING
    max_kg: Kilograms | MISSING = MISSING


class Driver(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, validate_by_name=True)

    id: str
    phone: str
    nickname: str | None = None
    max_kg: Kilograms

    @computed_field
    @property
    def label(self) -> str:
        return self.nickname or f"Driver {self.id}"


def apply(driver: Driver, change: DriverChange) -> Driver:
    return driver.model_copy(update=change.model_dump())
`, 'try_driver.py': `
#---
from pydantic import ValidationError

from driver import Driver, DriverChange, apply

old = Driver(id="D01", phone="0900000001", nickname="Tí", max_kg=60)
for sent in (
    {}, {"nickname": None}, {"maxKg": 80, "phone": "0900000002"}, {"nickname": ""},
    {"max_kg": 80}, {"phone": None}, {"maxKg": 0, "nickname": "x" * 21},
):
    try:
        new = apply(old, DriverChange(**sent))
        print(new.model_dump_json(by_alias=True))
    except ValidationError as e:
        print("REFUSED", [(error["loc"][0], error["type"]) for error in e.errors()])
print("the old one:", old.nickname, old.max_kg, old.label)
` }, lenh: 'uv run try_driver.py' })] },
  tu: [['serialise', 'Turning an object into bytes that can be sent.', 'Biến một đối tượng thành các byte gửi đi được.', 'chuyển thành dữ liệu gửi'], ['alias', 'The name of a field on the outside.', 'Tên của trường ở phía bên ngoài.', 'bí danh'], ['PATCH', 'Changing only what is mentioned.', 'Chỉ sửa những gì được nhắc tới.', 'sửa một phần']],
  chot: [['Not sent, `null`, and a value: three different wishes.', 'Không gửi, `null`, và có giá trị: ba điều muốn khác nhau.'], ['Calculate what follows from other fields; do not store it.', 'Thứ gì suy ra được từ trường khác thì tính, đừng lưu.'], ['One spelling outside, decided on the first day.', 'Bên ngoài chỉ một cách viết, quyết từ ngày đầu.']],
  nguon: [['Pydantic: Serialization', ['All ways out, and how to change them.', 'Mọi lối ra, và cách chỉnh chúng.'], `${PYD}/concepts/serialization/`], ['Pydantic: Alias', ['Names for reading and for writing.', 'Tên để đọc vào và tên để ghi ra.'], `${PYD}/concepts/alias/`]],
  lien: [[['Web Security 3.3', 'Web Security 3.3'], ['Mass assignment, seen from the attacker.', 'Mass assignment, nhìn từ phía kẻ tấn công.'], '/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment']],
});
const THU_BAT = `
import os
import subprocess
import sys

for values in ({}, {"TRADON_COD_MAX": "many"}, {"TRADON_OPENS": "20"}):
    done = subprocess.run(
        [sys.executable, "-c", "import main"],
        env=os.environ | values,
        capture_output=True,
    )
    print(values, "starts" if done.returncode == 0 else "does not start")
`;
const CHAM = chay({ id: '2-5-cham', o: '2-5-lab', co: ['world.py', 'check_lab2.py'], app: 'main:app', tep: { 'main.py': GIAI, 'try_start.py': THU_BAT }, lenh: ['uv run check_lab2.py', 'uv run try_start.py'] });

const B5 = bai({
  so: '2.5', slug: 'fa-2-5-lab', ten: ['Lab 2: the change form of a parcel', 'Lab 2: tờ sửa đơn hàng'],
  h2: ['One form, six fields, three kinds of nothing', 'Một tờ khai, sáu trường, ba kiểu không có gì'],
  moTa: 'Dựng hai đường theo hợp đồng: xem thẻ đơn và sửa đơn bằng PATCH; tên camelCase, điện thoại che bớt, tiền viết ba kiểu, khung giờ, người nhận hộ có nhãn; không gửi, null và có giá trị là ba điều khác nhau; một lỗi là không sửa gì cả; không lời từ chối nào nhắc lại giá trị đã gửi. Bộ chấm hỏi từ bên ngoài, thử với hai lời giải khác kiểu, và bài kể thẳng nó từng bắt được 22 trong 33 lỗi do một AI khác cài.',
  lead: ['Every day thirty people call Sao Mai to say: a different number, come after nine, give it to my neighbour. From today they are to do it themselves on the web page. The page is already being built by somebody else, and she relies on every word of the contract below.', 'Mỗi ngày có ba mươi người gọi tới Sao Mai để nói: đổi số điện thoại, tới sau chín giờ, gửi giúp nhà bên cạnh. Từ hôm nay họ sẽ tự làm trên trang web. Trang đó đã có người khác đang dựng, và chị ấy dựa vào từng chữ trong hợp đồng dưới đây.'],
  khoi: [
    h('1. The contract', '1. Hợp đồng'),
    bang([['Question', 'Câu hỏi'], ['Good answer', 'Câu trả lời tốt'], ['Refusals', 'Từ chối']],
      ['`GET /v1/parcels/{code}`', ['200, the card', '200, thẻ đơn'], ['422 if the code is not exactly SM- and four digits from 0 to 9, 404 if unknown', '422 nếu mã không đúng là SM- và bốn chữ số từ 0 tới 9, 404 nếu không có']],
      ['`PATCH /v1/parcels/{code}`', ['200, the card after the change', '200, thẻ đơn sau khi sửa'], ['the same two; 422 for a form that is not right, also for a body that is not a JSON object; 409 unless the status is `waiting`, also for the empty form `{}`', 'như trên; 422 cho tờ khai không đúng, kể cả phần thân không phải một đối tượng JSON; 409 nếu trạng thái khác `waiting`, kể cả với tờ khai rỗng `{}`']]),
    p('**The card** has exactly nine fields, in camelCase: `code`, `status`, `receiver`, `phone`, `cod`, `toPay`, `note`, `window`, `ifAbsent`. `phone` shows seven stars and the last three digits. `toPay` is `fee` plus `cod`. The last three are `null` as long as the customer has not written anything. (`internal_note` in the data belongs to the company and never goes out.)', '**Thẻ đơn** có đúng chín trường, tên kiểu camelCase: `code`, `status`, `receiver`, `phone`, `cod`, `toPay`, `note`, `window`, `ifAbsent`. `phone` hiện bảy dấu sao và ba số cuối. `toPay` là `fee` cộng `cod`. Ba trường cuối là `null` khi khách chưa viết gì. (`internal_note` trong dữ liệu là của công ty, không bao giờ được ra ngoài.)'),
    p('**The form** knows six fields, and none of them is required. Texts, also the amount as a text, are stripped of blanks at both ends first and checked and counted afterwards; blanks in the middle stay (except in `phone`).', '**Tờ khai** có sáu trường, không trường nào bắt buộc. Chữ, kể cả số tiền viết bằng chữ, thì cắt khoảng trắng hai đầu trước rồi mới kiểm và đếm; khoảng trắng ở giữa giữ nguyên (trừ `phone`).'),
    bang([['Field', 'Trường'], ['Allowed', 'Được phép'], '`null`'],
      ['`receiver`', ['text, 1 to 80 letters', 'chữ, 1 tới 80 ký tự'], ['no', 'không']],
      ['`phone`', ['text: ten digits from 0 to 9, the first is 0; blanks, points, hyphens and round brackets are dropped, `+84` in front becomes `0`; nothing else is allowed in it', 'chữ: mười chữ số từ 0 tới 9, số đầu là 0; dấu cách, dấu chấm, gạch nối và ngoặc tròn thì bỏ đi, `+84` ở đầu đổi thành `0`; ngoài ra không được có gì khác'], ['no', 'không']],
      ['`cod`', ['whole dong from 0 to 20,000,000; also as a text, with a point or a blank before every group of three digits (`"1.200.000"`) or without any (`"250000"`); `true`, `false`, `2.5` and `"2.5"` are not amounts, nor is anything written in another way (`"1,200,000"`)', 'số đồng nguyên từ 0 tới 20.000.000; cũng nhận chữ, có dấu chấm hoặc dấu cách trước mỗi nhóm ba chữ số (`"1.200.000"`) hoặc viết liền (`"250000"`); `true`, `false`, `2.5` và `"2.5"` không phải số tiền, viết kiểu khác (`"1,200,000"`) cũng không'], ['no', 'không']],
      ['`note`', ['text, at most 200 letters; an empty text or nothing but blanks counts as `null`', 'chữ, tối đa 200 ký tự; chuỗi rỗng hoặc toàn khoảng trắng thì coi như `null`'], ['deletes', 'xoá']],
      ['`window`', ['`{"begin": 9, "end": 12}`: both needed, whole numbers (no texts) from 7 to 21, at least two hours', '`{"begin": 9, "end": 12}`: phải có cả hai, số nguyên (không nhận chữ) từ 7 tới 21, ít nhất hai tiếng'], ['deletes', 'xoá']],
      ['`ifAbsent`', ['one of `{"kind": "guard"}`, `{"kind": "tomorrow"}`, `{"kind": "neighbour", "name": …, "house": …}`; both are texts and both needed, name 1 to 80 letters, house 1 to 10', 'một trong `{"kind": "guard"}`, `{"kind": "tomorrow"}`, `{"kind": "neighbour", "name": …, "house": …}`; cả hai là chữ và phải có đủ, name 1 tới 80 ký tự, house 1 tới 10'], ['deletes', 'xoá']]),
    p('**What is not sent stays as it is.** Any other name is refused, at the top, inside `window` and inside `ifAbsent`, also `if_absent`. If one field is wrong, nothing at all is changed.', '**Thứ không gửi thì giữ nguyên.** Mọi tên khác đều bị từ chối, ở ngoài cùng, trong `window` và trong `ifAbsent`, kể cả `if_absent`. Một trường sai thì không sửa gì hết.'),
    p('**Refusals** have the form from Lab 1 (`application/problem+json`, `title`, `status`, `detail`), also for a wrong method (405) and an unknown path. A 422 for the form has `errors` with **one** entry `{field, message}` for each mistake. `field` is the way to it, with points, beginning with the name in the form: `window.begin`, `ifAbsent.house` (a word in between, as in `ifAbsent.neighbour.house`, does no harm). If the hours do not fit together, `window` is enough; if `kind` is wrong or missing, `ifAbsent`; if the body itself is no JSON object, `body`. `field` gives the name of the field, also of an unknown one. Apart from that no refusal repeats a value that was sent; the code from the path is allowed.', '**Lời từ chối** có dạng như Lab 1 (`application/problem+json`, `title`, `status`, `detail`), kể cả khi sai phương thức (405) và khi đường không có. Số 422 cho tờ khai có `errors`, mỗi chỗ sai đúng **một** mục `{field, message}`. `field` là đường tới chỗ đó, nối bằng dấu chấm, bắt đầu bằng tên trường trong tờ khai: `window.begin`, `ifAbsent.house` (có thêm một từ ở giữa như `ifAbsent.neighbour.house` cũng không sao). Hai giờ không khớp nhau thì ghi `window` là đủ; `kind` sai hoặc thiếu thì ghi `ifAbsent`; chính phần thân không phải đối tượng JSON thì ghi `body`. `field` nêu tên trường, kể cả tên lạ. Ngoài ra, không câu báo nào nhắc lại giá trị đã được gửi; mã đơn trên đường dẫn thì được.'),
    p('**The paper** `/openapi.json` shows the nine fields of the card for both routes and the six of the form; none is required, others are not allowed, and only `note`, `window` and `ifAbsent` may be `null`. GET mentions 404, PATCH 404 and 409.', '**Tờ giấy** `/openapi.json` cho thấy chín trường của thẻ ở cả hai đường và sáu trường của tờ khai; không trường nào bắt buộc, không nhận trường khác, và chỉ `note`, `window`, `ifAbsent` được là `null`. GET có nêu 404, PATCH nêu 404 và 409.'),
    p('**The operator** may set `TRADON_COD_MAX` (20,000,000), `TRADON_OPENS` (7) and `TRADON_CLOSES` (21). With a value that makes no sense, or with less than two hours between the last two, the server does not start.', '**Người vận hành** được đặt `TRADON_COD_MAX` (20.000.000), `TRADON_OPENS` (7) và `TRADON_CLOSES` (21). Giá trị vô nghĩa, hoặc hai giờ cuối cách nhau chưa tới hai tiếng, thì máy chủ không khởi động.'),
    h('2. The way of one change', '2. Đường đi của một lần sửa'),
    hinh(`
 PATCH {"cod": "70 000", "note": null}
   │
   ▼
 tidy and check every field
   │      └──▶ any mistake: 422
   │           the data is untouched
   ▼
 find the parcel
   │      └──▶ 404 unknown, 409 too late
   ▼
 merge ONLY what was sent
   cod   250000 ──▶ 70000
   note  "x"    ──▶ null
   phone            stays
   │
   ▼
 the card: toPay counted anew
`, `
 PATCH {"cod": "70 000", "note": null}
   │
   ▼
 dọn và kiểm từng trường
   │      └──▶ có chỗ sai: 422
   │           dữ liệu y nguyên
   ▼
 tìm đơn
   │      └──▶ 404 không có, 409 đã trễ
   ▼
 CHỈ ghép vào những gì được gửi
   cod   250000 ──▶ 70000
   note  "x"    ──▶ null
   phone            giữ nguyên
   │
   ▼
 thẻ đơn: toPay tính lại
`),
    p('Look at the order. First the form is completely checked, then the parcel is looked for, and only the very last step writes. A program that checks and writes field by field leaves a half-changed parcel behind when the fourth field is wrong.', 'Để ý thứ tự. Tờ khai được kiểm trọn vẹn trước, sau đó mới tìm đơn, và chỉ bước cuối cùng mới ghi. Chương trình nào vừa kiểm vừa ghi từng trường thì tới trường thứ tư bị sai là để lại một đơn sửa dở dang.'),
    h('3. The marker and the points', '3. Bộ chấm và thang điểm'),
    p('`check_lab2.py` lies in the folder of every new example. It speaks HTTP only, uses two waiting parcels and may be run as often as you like. The start you test yourself, with this small program next to your `main.py`:', '`check_lab2.py` nằm sẵn trong thư mục của mọi ví dụ mới. Nó chỉ nói chuyện qua HTTP, dùng hai đơn đang chờ, chạy lại bao nhiêu lần cũng được. Còn chuyện khởi động thì bạn tự thử bằng chương trình nhỏ này, đặt cạnh `main.py`:'),
    ma('python', THU_BAT),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Fourteen groups of questions, 5 points each', 'Mười bốn nhóm câu hỏi, mỗi nhóm 5 điểm'], '`check_lab2.py`', '70'],
      [['The three settings, and a server that refuses to start', 'Ba cấu hình, và máy chủ biết từ chối khởi động'], '`try_start.py`', '10'],
      [['Every rule stands at a type, once', 'Mỗi luật đứng cạnh một kiểu, và chỉ viết một lần'], ['a person', 'một người khác'], '5'],
      [['Half a page: what the marker cannot see', 'Nửa trang giấy: những gì bộ chấm không thấy'], ['a person', 'một người khác'], '15']),
    p('How far to trust it: two solutions of different build (one with `MISSING`, one with `exclude_unset`) get all 70 points, and 87 mistakes that we planted one after the other all cost points. Then another AI that had not seen the marker read the contract and planted 33 mistakes of its own. **At the first try the marker caught 22.** Of the other 11, one was no mistake after all, one came from a sentence of the contract that contradicted itself, and 9 had really slipped through. Six of the 11 were about telephone numbers and amounts that look almost right. After that we made the contract clearer, and we now ask, for everything that is allowed, about the thing most like it that is not. 39 more mistakes of our own are caught as well. But that is again our own count; the honest number remains 22 of 33.', 'Tin nó tới đâu: hai lời giải dựng khác kiểu nhau (một dùng `MISSING`, một dùng `exclude_unset`) đều đủ 70 điểm, và 87 lỗi chúng tôi cài vào lần lượt từng cái đều mất điểm. Rồi một AI khác, không xem bộ chấm, đọc hợp đồng và tự cài 33 lỗi của mình. **Lần chạy đầu, bộ chấm bắt được 22.** Trong 11 lỗi còn lại, một cái rốt cuộc không phải lỗi, một cái do một câu trong hợp đồng tự mâu thuẫn, còn 9 là lọt thật. Sáu trong 11 lỗi đó là chuyện số điện thoại và số tiền trông gần đúng. Sau đó chúng tôi viết lại hợp đồng cho rõ hơn, và giờ với mỗi thứ được phép, bộ chấm hỏi thêm thứ giống nó nhất mà không được phép. Thêm 39 lỗi tự cài nữa cũng bị bắt. Nhưng đó lại là con số do chính chúng tôi đếm; con số thành thật vẫn là 22 trên 33.'),
    phaiRa(CHAM),
    bay(['the sentences of Pydantic', 'câu báo lỗi của Pydantic'], 'You have thrown `input` out of the 422, and still the marker says that something is quoted. Look at the message of a wrong `kind` in Lesson 2.2: the wrong word stands in the **sentence** itself. Write sentences of your own, by the `type` of the error.', 'Bạn đã bỏ `input` khỏi số 422 mà bộ chấm vẫn bảo có chỗ trích lại. Xem câu báo khi `kind` sai ở Bài 2.2: chữ gõ sai nằm ngay trong **câu báo**. Hãy viết câu của mình, chọn theo `type` của lỗi.'),
    ma('text', `
⟦Stuck?|||Bí à?⟧
  ⟦“2.5” has become 25                 2.1, part 2|||“2.5” thành 25                       2.1, mục 2⟧
  ⟦true is one dong                     2.2, part 1|||true thành một đồng                  2.2, mục 1⟧
  ⟦three errors for one mistake        2.2, part 3|||một chỗ sai mà ba lỗi                2.2, mục 3⟧
  ⟦the phone number has gone           2.4, part 3|||mất số điện thoại                    2.4, mục 3⟧
  ⟦the paper says null everywhere      2.4, part 3|||tờ giấy ghi null khắp nơi            2.4, mục 3⟧
  ⟦404 and 405 look different          1.4, part 3|||404 và 405 trông khác nhau           1.4, mục 3⟧
`),
  ],
  lab: { phut: 120, viec: [
    ['Build the two routes in a new folder. Aim for 70 points from the marker, and let `try_start.py` print “starts” once and “does not start” twice.', 'Dựng hai đường trong một thư mục mới. Nhắm tới 70 điểm của bộ chấm, và để `try_start.py` in ra “starts” một lần, “does not start” hai lần.'],
    ['Write the half page. Hints: who is allowed to change this parcel at all? Two tabs are open, and both change the note; who wins, and does the other one learn of it? What does the driver see who has already loaded the parcel?', 'Viết nửa trang giấy. Gợi ý: rốt cuộc ai được phép sửa đơn này? Có hai tab đang mở, tab nào cũng sửa ghi chú; ai thắng, và người kia có biết không? Tài xế đã bốc đơn lên xe thì thấy gì?'],
  ], dat: ['`70 of 70 points`, the three lines of `try_start.py` are right, and somebody else has read your half page.', '`70 of 70 points`, ba dòng của `try_start.py` đúng, và có người khác đã đọc nửa trang của bạn.'],
  giai: [p('One of many ways, in one file. The second solution, with which we tried the marker, uses no `MISSING`: its fields have ordinary defaults, `model_dump(exclude_unset=True)` picks out what was sent, and the amounts are checked by one `before` validator.', 'Một trong nhiều cách, gói trong một tệp. Lời giải thứ hai mà chúng tôi dùng để thử bộ chấm thì không có `MISSING`: các trường có mặc định bình thường, `model_dump(exclude_unset=True)` nhặt ra những gì được gửi, và số tiền do một validator `before` kiểm.'), { ve: CHAM.ve }] },
  tu: [['atomic', 'Either everything happens or nothing.', 'Hoặc xảy ra trọn vẹn, hoặc không gì cả.', 'trọn vẹn'], ['mask', 'Showing only so much that the owner recognises it.', 'Chỉ cho xem vừa đủ để chủ nhân nhận ra.', 'che bớt']],
  chot: [['First check everything, then write.', 'Kiểm hết đã, rồi mới ghi.'], ['A form for a change is not the form for a new thing with everything optional.', 'Tờ khai để sửa không phải là tờ khai tạo mới với mọi trường tuỳ chọn.']],
});

const B6 = quiz({
  so: '2.6', slug: 'fa-2-6-quiz', ten: ['Chapter 2 quiz', 'Kiểm tra Chương 2'],
  moTa: '10 câu: thứ tự ghi chú trong Annotated, before hay after, luật cho cả tờ khai, thiếu và null, union có nhãn, True là 1, thứ tự nguồn cấu hình, bí mật, PATCH và MISSING, trường tính toán.',
  lead: ['Ten small situations, each from a form that somebody has filled in wrongly.', 'Mười tình huống nhỏ, tình huống nào cũng từ một tờ khai có người điền sai.'],
  tuKiem: [['My Lab 2 has 70 points, and the server refuses to start with a wrong setting.', 'Lab 2 của tôi được 70 điểm, và cấu hình sai thì máy chủ từ chối khởi động.'], ['I can say what `{}`, `{"note": null}` and `{"note": "x"}` mean.', 'Tôi nói được `{}`, `{"note": null}` và `{"note": "x"}` nghĩa là gì.'], ['I look for a ready-made type before I write a validator.', 'Tôi tìm kiểu có sẵn trước khi viết validator.']],
  vt: [2, 0, 3, 1, 1, 3, 0, 2, 0, 3],
  cau: [
    [['`Annotated[str, Field(min_length=1), AfterValidator(str.strip)]` gets three blanks. What comes out?', '`Annotated[str, Field(min_length=1), AfterValidator(str.strip)]` nhận ba dấu cách. Kết quả là gì?'], [['An empty text', 'Một chuỗi rỗng'], ['An error: too short', 'Một lỗi: quá ngắn'], ['The three blanks, unchanged', 'Ba dấu cách, y nguyên'], ['`None`', '`None`']], ['Notes work from left to right: three letters are counted, then they are cut off. Lesson 2.1.', 'Ghi chú làm việc từ trái sang phải: đếm được ba ký tự, rồi mới cắt đi. Bài 2.1.']],
    [['The amount arrives as `"1.200.000"`, the field is an `int`. Where do the points have to be removed?', 'Số tiền tới dưới dạng `"1.200.000"`, trường là `int`. Phải bỏ dấu chấm ở đâu?'], [['In a `BeforeValidator`', 'Trong một `BeforeValidator`'], ['In an `AfterValidator`', 'Trong một `AfterValidator`'], ['In a `Field` with `pattern`', 'Trong `Field` có `pattern`'], ['In a `model_validator` with mode after', 'Trong `model_validator` kiểu after']], ['The type `int` already refuses the text with points; so somebody has to stand in front of it. Lesson 2.1.', 'Kiểu `int` đã từ chối đoạn chữ có dấu chấm; vì vậy phải có ai đứng trước nó. Bài 2.1.']],
    [['Both fields require values of at least 7. With begin = 5 and end = 6, what does the caller see if an after validator also requires a two-hour gap?', 'Cả hai trường đều phải từ 7 trở lên. Với begin = 5 và end = 6, bên gọi thấy gì nếu validator chế độ after còn yêu cầu cách nhau hai giờ?'], [['Only the errors of the two hours, each at its field', 'Chỉ lỗi của từng giờ, mỗi lỗi ở trường của nó'], ['Only the error about the two hours in between', 'Chỉ lỗi về khoảng cách hai tiếng'], ['All of them, first the fields and then the rule', 'Tất cả, các trường trước rồi tới luật chung'], ['A 500, because the model could not be built', 'Số 500, vì không dựng được model']], ['The rule for the whole form only runs when each field is right. Lesson 2.1.', 'Luật cho cả tờ khai chỉ chạy khi từng trường đều đúng. Bài 2.1.']],
    [['Field: `note: str | None`, without a default. Which body is refused?', 'Trường: `note: str | None`, không có mặc định. Phần thân nào bị từ chối?'], ['`{}`', '`{"note": null}`', '`{"note": ""}`', '`{"note": "x"}`'], ['`| None` allows the empty value, but the field has to be there. Only a default lets it be missing. Lesson 2.2.', '`| None` cho phép giá trị rỗng, nhưng trường vẫn phải có mặt. Phải có mặc định thì mới được thiếu. Bài 2.2.']],
    [['`ByMail | BySms`, and the caller mistypes the phone number. They get three errors, two of them about e-mail. What helps?', '`ByMail | BySms`, bên gọi gõ sai số điện thoại. Họ nhận ba lỗi, hai lỗi nói về email. Làm gì thì hết?'], [['A `discriminator` on the field `way`', 'Đặt `discriminator` vào trường `way`'], ['Writing `BySms | ByMail` instead', 'Viết ngược lại thành `BySms | ByMail`'], ['Making all the fields optional', 'Cho mọi trường thành tuỳ chọn'], ['Sending only the first error', 'Chỉ gửi lỗi đầu tiên']], ['Then the label decides first, and only one form is checked. Lesson 2.2.', 'Khi đó nhãn quyết trước, và chỉ kiểm một tờ khai. Bài 2.2.']],
    [['`pieces: int`, and the body says `{"pieces": true}`. What does the function get?', '`pieces: int`, phần thân ghi `{"pieces": true}`. Hàm nhận được gì?'], [['1', '1'], ['`True`, as it was sent', '`True`, đúng như đã gửi'], ['Nothing, the answer is 422', 'Không gì cả, trả lời là 422'], ['0', '0']], ['In Python `True` is an `int`. `StrictInt` refuses it. Lesson 2.2.', 'Trong Python, `True` là một `int`. `StrictInt` thì từ chối. Bài 2.2.']],
    [['`page_size: int = 10`; the file says 20, the environment says 30. What does `Settings().page_size` give?', '`page_size: int = 10`; trong tệp ghi 20, trong môi trường ghi 30. `Settings().page_size` cho gì?'], ['30', '20', '10', ['An error, because of the contradiction', 'Báo lỗi, vì mâu thuẫn nhau']], ['Default, file, environment, argument: the later one wins. Lesson 2.3.', 'Mặc định, tệp, môi trường, tham số: cái sau thắng cái trước. Bài 2.3.']],
    [['Somebody sets `TRADON_SHOW_DOC` instead of `TRADON_SHOW_DOCS` in the environment. What happens?', 'Có người đặt `TRADON_SHOW_DOC` thay vì `TRADON_SHOW_DOCS` trong môi trường. Chuyện gì xảy ra?'], [['The server starts and says nothing', 'Máy chủ khởi động và không nói gì'], ['The server does not start', 'Máy chủ không khởi động'], ['Pydantic takes the most similar name', 'Pydantic lấy tên giống nhất'], ['The first request gets a 500', 'Yêu cầu đầu tiên nhận 500']], ['In the environment there are many foreign names, so an unknown one is no error. In the file it would be. Lesson 2.3.', 'Trong môi trường có rất nhiều tên của chương trình khác, nên tên lạ không phải là lỗi. Trong tệp thì có. Bài 2.3.']],
    [['PATCH with `{"note": "x"}`, form with `phone: str | None = None`, code `row |= change.model_dump()`. What happens to the phone number?', 'PATCH với `{"note": "x"}`, tờ khai có `phone: str | None = None`, mã `row |= change.model_dump()`. Số điện thoại ra sao?'], [['It is overwritten with `None`', 'Bị ghi đè thành `None`'], ['It stays, because it was not sent', 'Còn nguyên, vì không được gửi'], ['The answer is 422', 'Trả lời là 422'], ['It becomes an empty text', 'Thành chuỗi rỗng']], ['`model_dump()` writes the default as well. Take `exclude_unset=True` or `MISSING`. Lesson 2.4.', '`model_dump()` ghi ra cả giá trị mặc định. Dùng `exclude_unset=True` hoặc `MISSING`. Bài 2.4.']],
    [['`toPay` is always `fee` plus `cod`. Where does it belong?', '`toPay` lúc nào cũng là `fee` cộng `cod`. Nó thuộc về đâu?'], [['Into a `computed_field` of the answer', 'Vào một `computed_field` của câu trả lời'], ['Into the form, so that the page can send it', 'Vào tờ khai, để trang web gửi lên'], ['Into the database, updated with every change', 'Vào cơ sở dữ liệu, mỗi lần sửa thì cập nhật'], ['Into a setting of the server', 'Vào cấu hình của máy chủ']], ['What follows from other fields is calculated on the way out; then it can never contradict them. Lesson 2.4.', 'Thứ suy ra được từ trường khác thì tính lúc gửi đi; như vậy nó không bao giờ mâu thuẫn. Bài 2.4.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
