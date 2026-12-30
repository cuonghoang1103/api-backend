/** Chương 12, Bài 12.1 và 12.2: nhận thừa trả thừa, tiêm SQL. Mọi output chạy thật (_chay.mjs), 30/12/2026: SQLAlchemy 2.1.10, PostgreSQL 18, Python 3.14.6. */
import { bai, h, p, ul, bang, bay, kexau, chay, o } from './_chung.mjs';

const NHA = {
  'old.py': `
from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict

from world import parcels, people

app = FastAPI()
PEOPLE, PARCELS = people(), parcels()


class NewPerson(BaseModel):
    model_config = ConfigDict(extra="allow")  # ⟦so that nothing gets lost|||để khỏi mất gì⟧
    name: str
    email: str


class Change(BaseModel):
    address: str | None = None
    fee: int | None = None  # ⟦the office needs it, too|||văn phòng cũng cần mà⟧


@app.post("/v1/people", status_code=201)
def join(new: NewPerson):
    id = f"C{len(PEOPLE) + 1}"
    PEOPLE[id] = {"id": id, "role": "customer"} | new.model_dump()
    return PEOPLE[id]


@app.get("/v1/parcels/{code}")
def one(code: str):
    return PARCELS[code]


@app.patch("/v1/parcels/{code}")
def change(code: str, new: Change):
    PARCELS[code] |= new.model_dump(exclude_unset=True)
    return PARCELS[code]
`,
  'nosy.py': `
import sys
from importlib import import_module

from fastapi.testclient import TestClient

EXTRA = {"role": "manager", "id": "M99", "fee": 1, "status": "delivered"}
PERSON = {"id", "name", "email"}
PARCEL = {"code", "receiver", "address", "status", "promised", "fee"}
ASK = [
    ("POST", "/v1/people", {"name": "An", "email": "an@tradon.example"}, PERSON),
    ("GET", "/v1/parcels/SM-2006", None, PARCEL),
    ("PATCH", "/v1/parcels/SM-2006", {"address": "5 Hoa Mai"}, PARCEL),
]
web = TestClient(import_module(sys.argv[1]).app)
found = 0

for method, path, form, may_go_out in ASK:
    print(method, path)
    answer = web.request(method, path, json=form)
    strange = sorted(answer.json().keys() - may_go_out)
    found += len(strange)
    print("   strange in the answer:", ", ".join(strange) or "nothing")
    for name, value in EXTRA.items() if form else ():
        body = web.request(method, path, json=form | {name: value}).json()
        if body.get(name) == value:
            found += 1
            print(f"   {name}: {value!r}  WAS TAKEN")
print(found, "holes")
` };
const KHO = ['world.py', 'pg.py', 'stock.py'];
const TIM = {
  'archive.py': `
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pg import url


class Base(DeclarativeBase):
    pass


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    email: Mapped[str]


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str]
    status: Mapped[str]
    fee: Mapped[int]
    weight_kg: Mapped[float]


engine = create_engine(url())
`,
  'main.py': `
from fastapi import FastAPI
from sqlalchemy import text

from archive import engine

app = FastAPI()
ME = "C01"  # ⟦in real life from the ticket|||ngoài đời thì lấy từ tấm vé⟧


@app.get("/v1/parcels")
def my_parcels(status: str = "on_truck"):
    question = f"""SELECT code, status, fee FROM parcels
        WHERE sender = '{ME}' AND status = '{status}'"""
    with engine.connect() as db:
        return [dict(row) for row in db.execute(text(question)).mappings()]
` };

const B1 = bai({
  so: '12.1', slug: 'fa-12-1-thua-truong', ten: ['Too many fields in, too many fields out', 'Nhận thừa trường, trả thừa trường'],
  h2: ['The form with an extra line', 'Tờ khai có thêm một dòng'],
  moTa: 'Một công cụ nhỏ gửi thừa trường vào mọi tờ khai và tìm trường lạ trong mọi câu trả lời: đếm lỗ trước, vá, đếm lại. Bốn cách trả lời mà response_model có hoặc không chặn được, và bảng OWASP API Top 10 đối chiếu với các bài đã học.',
  lead: ['You fill in a form at an office. At the bottom you add a line in your own handwriting: “Position: director”. The clerk types everything into the computer, line by line, because that is his job. From now on you are the director. This chapter turns the tables: you are the one who writes the extra line. **Only at your own house,** that is, against your own program on your own machine.', 'Bạn điền một tờ khai ở văn phòng. Dưới cùng, bạn viết tay thêm một dòng: “Chức vụ: giám đốc”. Nhân viên gõ hết vào máy, từng dòng một, vì việc của anh ta là thế. Từ giờ bạn là giám đốc. Chương này đổi vai: người viết thêm dòng đó là bạn. **Chỉ ở nhà mình thôi,** tức là chỉ với chương trình của bạn, trên máy của bạn.'],
  khoi: [
    o('**The rule of this chapter.** You attack your own program, or one whose owner has allowed it **in writing**, on `127.0.0.1`, with invented data. Trying “just once” on somebody else’s site is a crime in Vietnam and nearly everywhere else, also when nothing breaks and also when you mean well.', '**Luật của chương này.** Bạn chỉ tấn công chương trình của chính mình, hoặc chương trình mà chủ của nó đã cho phép **bằng văn bản**, trên `127.0.0.1`, với dữ liệu bịa. “Thử một cái thôi” trên trang của người khác là phạm pháp ở Việt Nam và gần như ở mọi nơi, kể cả khi không làm hỏng gì, kể cả khi có ý tốt.', 'warn'),
    h('1. First the number, then the repair', '1. Đếm trước, vá sau'),
    p('Here is an application as it comes about on a busy Friday. Each strange line has a friendly reason. Next to it a nosy guest: it sends each form properly, then once more with one extra field, and it looks in each answer for fields that nobody has allowed out:', 'Đây là một ứng dụng ra đời vào một chiều thứ Sáu bận rộn. Dòng nào lạ cũng có một lý do rất dễ thương. Bên cạnh là một vị khách tò mò: nó gửi tờ khai cho đúng, rồi gửi lại kèm một trường thừa, và soi trong mọi câu trả lời xem có trường nào chưa ai cho phép ra ngoài không:'),
    chay({ id: '12-1-cu', o: '12-1-form', co: ['world.py'], tep: NHA, lenh: 'uv run nosy.py old' }),
    p('Write this number down. A list of holes without a first number is worth little: later nobody knows whether the repair has done anything.', 'Hãy ghi con số đó lại. Danh sách lỗ mà không có con số ban đầu thì chẳng đáng mấy: về sau không ai biết vá xong có khác gì không.'),
    ul(['**In:** the caller has chosen his role himself. `extra="allow"` followed by `| new.model_dump()` lets every word through (Lesson 1.3). And the fee: two groups of people share **one** form, and the form does not know who is filling it in.', '**Chiều vào:** người gọi tự chọn vai trò cho mình. `extra="allow"` rồi `| new.model_dump()` là cho mọi chữ đi qua (Bài 1.3). Còn chuyện tiền cước: hai nhóm người dùng chung **một** tờ khai, mà tờ khai thì không biết ai đang điền.'],
      ['**Out:** the whole row goes out, with the phone number of the receiver and the internal note. In the app one does not see it. But the app is not the one who asks.', '**Chiều ra:** cả hàng dữ liệu đi ra ngoài, kèm số điện thoại người nhận và ghi chú nội bộ. Nhìn trong app thì không thấy. Nhưng người hỏi đâu phải là app.']),
    p('The repair is known to you from Chapter 2: for every direction and every group a form of its own.', 'Cách vá thì bạn đã biết từ Chương 2: mỗi chiều, mỗi nhóm người là một tờ khai riêng.'),
    chay({ id: '12-1-moi', o: '12-1-form', co: ['world.py'], tep: { ...NHA, 'new.py': `
from datetime import date

from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict

from world import parcels, people

app = FastAPI()
PEOPLE, PARCELS = people(), parcels()


class Form(BaseModel):
    model_config = ConfigDict(extra="forbid")


class NewPerson(Form):
    name: str
    email: str


class CustomerChange(Form):
    address: str


class PersonOut(BaseModel):
    id: str
    name: str
    email: str


class ParcelOut(BaseModel):
    code: str
    receiver: str
    address: str
    status: str
    promised: date
    fee: int


@app.post("/v1/people", status_code=201)
def join(new: NewPerson) -> PersonOut:
    id = f"C{len(PEOPLE) + 1}"
    PEOPLE[id] = new.model_dump() | {"id": id, "role": "customer"}
    return PEOPLE[id]


@app.get("/v1/parcels/{code}")
def one(code: str) -> ParcelOut:
    return PARCELS[code]


@app.patch("/v1/parcels/{code}")
def change(code: str, new: CustomerChange) -> ParcelOut:
    PARCELS[code] |= new.model_dump()
    return PARCELS[code]
` }, lenh: 'uv run nosy.py new' }),
    p('A detail with weight: `new.model_dump() | {"id": …, "role": …}`. In a union of dictionaries the **right** side wins. In the old version the caller stood on the right.', 'Một chi tiết nhỏ mà nặng: `new.model_dump() | {"id": …, "role": …}`. Khi gộp hai dict, bên **phải** thắng. Ở bản cũ, đứng bên phải là người gọi.'),
    h('2. Where the filter has no effect', '2. Chỗ cái lọc không có tác dụng'),
    p('`-> ParcelOut` filters what your function returns. But not everything goes through this filter. Four ways to send the same full parcel, all with the same promise:', '`-> ParcelOut` lọc thứ mà hàm của bạn trả về. Nhưng không phải thứ gì cũng đi qua cái lọc ấy. Bốn cách gửi cùng một đơn hàng đầy đủ, cách nào cũng hứa y như nhau:'),
    chay({ id: '12-1-loc', o: '12-1-filter', co: ['world.py'], tep: { 'main.py': `
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from world import parcels

app = FastAPI()
FULL = parcels()["SM-2006"]


class Short(BaseModel):
    code: str
    status: str


class Long(Short):
    phone: str
    internal_note: str


class Page(BaseModel):
    items: list[Short]


@app.get("/dict")
def a() -> Short:
    return FULL


@app.get("/long-class")
def b() -> Short:
    return Long(**FULL)


@app.get("/page")
def c() -> Page:
    return Page(items=[Long(**FULL)])


@app.get("/own-response", response_model=Short)
def d():
    return JSONResponse(FULL)
`, 'four.py': `
from fastapi.testclient import TestClient

from main import app

web = TestClient(app)
for path in ("/dict", "/long-class", "/page", "/own-response"):
    body = web.get(path).json()
    body = body.get("items", [body])[0]
    note = "WITH THE PHONE" if "phone" in body else "ok"
    print(f"{path:<15}{len(body):>3} fields,", note)
` }, lenh: 'uv run four.py' }),
    p('Whoever builds the response himself goes past the filter. And `/docs` nevertheless shows the short form, since the documentation believes the promise. So search your code for `JSONResponse(`, `Response(` and `StreamingResponse(`: every hit is a place where you have to filter with your own hands: `JSONResponse(Short.model_validate(FULL).model_dump(mode="json"))`.', 'Ai tự dựng phản hồi thì đi vòng qua cái lọc. Mà `/docs` vẫn hiện tờ khai ngắn, vì tài liệu tin vào lời hứa. Vậy hãy tìm trong mã của bạn các chữ `JSONResponse(`, `Response(` và `StreamingResponse(`: chỗ nào có là chỗ đó bạn phải tự tay lọc: `JSONResponse(Short.model_validate(FULL).model_dump(mode="json"))`.'),
    h('3. The list that everybody knows', '3. Danh sách ai cũng biết'),
    p('OWASP is a foundation that collects how applications are broken into. Its list for APIs is from 2023 and still the current one (looked up on 30/12/2026). In interviews one is asked about it. You have met nearly everything already:', 'OWASP là một tổ chức phi lợi nhuận chuyên thu thập các cách ứng dụng bị xâm nhập. Danh sách dành cho API của họ ra năm 2023 và vẫn là bản hiện hành (tra ngày 30/12/2026). Phỏng vấn hay hỏi. Bạn đã gặp gần hết rồi:'),
    bang([['', ''], ['The name', 'Tên'], ['In one sentence', 'Một câu'], ['Lesson', 'Bài']],
      ['API1', ['Broken Object Level Authorization', 'Broken Object Level Authorization (phân quyền cấp đối tượng hỏng)'], ['the right key, somebody else’s room', 'đúng chìa, nhưng phòng của người khác'], '5.5'],
      ['API2', ['Broken Authentication', 'Broken Authentication (xác thực hỏng)'], ['the lock itself is weak: no limit, tickets that never end', 'chính ổ khoá yếu: không giới hạn, vé không hết hạn'], '5.1, 5.2, 12.4'],
      ['API3', ['Broken Object Property Level Authorization', 'Broken Object Property Level Authorization (phân quyền cấp trường hỏng)'], ['the room is mine, but not this drawer: this lesson', 'phòng thì của tôi, ngăn kéo này thì không: chính là bài này'], '12.1'],
      ['API4', ['Unrestricted Resource Consumption', 'Unrestricted Resource Consumption (dùng tài nguyên không giới hạn)'], ['everybody may ask as much as he likes', 'ai hỏi bao nhiêu cũng được'], '8.4, 8.5, 13.3'],
      ['API5', ['Broken Function Level Authorization', 'Broken Function Level Authorization (phân quyền cấp chức năng hỏng)'], ['a customer calls the route of the manager', 'khách gọi được đường dành cho quản lý'], '5.3'],
      ['API6', ['Unrestricted Access to Sensitive Business Flows', 'Unrestricted Access to Sensitive Business Flows (luồng nghiệp vụ nhạy cảm không ai canh)'], ['a robot buys all the places; each single purchase is correct', 'robot mua sạch chỗ; từng lần mua thì đều đúng luật'], '4.5, 8.4'],
      ['API7', ['Server Side Request Forgery', 'Server Side Request Forgery (giả mạo yêu cầu phía máy chủ)'], ['your server runs errands for a stranger', 'máy chủ của bạn chạy việc vặt cho người lạ'], '12.3'],
      ['API8', ['Security Misconfiguration', 'Security Misconfiguration (cấu hình sai)'], ['open doors from the factory', 'cửa mở sẵn từ lúc xuất xưởng'], '8.3, 10.3, 12.4'],
      ['API9', ['Improper Inventory Management', 'Improper Inventory Management (không nắm hết những gì đang chạy)'], ['nobody knows that the old version is still running', 'chẳng ai biết bản cũ vẫn còn chạy'], '12.4'],
      ['API10', ['Unsafe Consumption of APIs', 'Unsafe Consumption of APIs (tin API của người khác quá mức)'], ['believing whatever a partner sends', 'đối tác gửi gì cũng tin'], '6.4, 7.3']),
    bay(['the list as a certificate', 'coi danh sách là giấy chứng nhận'], '“We are OWASP compliant” says nothing. The list names kinds of mistakes, not your mistakes. API6 in particular no scanner finds: that 40 of 40 places went to one phone number, only somebody who knows the business finds strange.', '“Chúng tôi đạt chuẩn OWASP” chẳng nói lên điều gì. Danh sách nêu các loại lỗi, không nêu lỗi của bạn. Riêng API6 thì không máy quét nào tìm ra: 40 trên 40 chỗ vào tay một số điện thoại, chỉ ai hiểu việc kinh doanh mới thấy lạ.'),
    kexau('He does not guess the names of the fields. Your answers tell him: what comes out as `role` and `fee` surely also goes in as `role` and `fee`. So he takes the answer of GET, changes one value and sends it back whole as PATCH. If the server is polite, it ignores what it does not know, and he notices at once: 200 for everything means that nobody is reading properly.\nDefence: `extra="forbid"` on every form that comes in. Then the first extra field is a 422 that stands in your log, and somebody sending 422s one after the other is a signal (Lesson 10.5). Out go only fields that somebody has written down one by one.', 'Hắn không phải đoán tên trường. Câu trả lời của bạn mách cho hắn: thứ gì đi ra với tên `role`, `fee` thì chắc cũng đi vào được với tên `role`, `fee`. Vậy hắn lấy câu trả lời của GET, đổi một giá trị rồi gửi lại nguyên cả cụm bằng PATCH. Máy chủ mà lịch sự bỏ qua thứ nó không biết thì hắn nhận ra ngay: cái gì cũng 200 tức là chẳng ai đọc kỹ.\nCách phòng: `extra="forbid"` cho mọi tờ khai đi vào. Khi đó trường thừa đầu tiên là một 422 nằm trong nhật ký của bạn, và ai đó gửi ra 422 liên tiếp là một tín hiệu (Bài 10.5). Chiều ra thì chỉ có những trường đã được viết xuống từng cái một.'),
  ],
  lab: { phut: 60, viec: [
    ['`strange.py` with `strange_fields(answer, allowed) -> list[str]`. `answer` is anything that comes out of `.json()`, however deeply nested; `allowed` is a set of paths. Back comes a sorted list without duplicates of all paths that are not allowed.', '`strange.py` có `strange_fields(answer, allowed) -> list[str]`. `answer` là bất cứ thứ gì `.json()` trả ra, lồng sâu bao nhiêu cũng được; `allowed` là một set các đường dẫn. Trả về danh sách đã xếp thứ tự, không trùng, gồm mọi đường dẫn không được phép.'],
    ['How paths are written: `code`; inside of an object `driver.name`; inside of a list `items[].code`; a list right at the top `[].code`.', 'Cách viết đường dẫn: `code`; bên trong một đối tượng là `driver.name`; bên trong danh sách là `items[].code`; danh sách nằm ngay trên cùng là `[].code`.'],
    ['Whoever is allowed is looked into: `driver` in `allowed` does not mean that `driver.phone` is. Whoever is not allowed is reported once, and not looked into.', 'Trường được phép thì phải nhìn tiếp vào trong: `driver` có trong `allowed` không có nghĩa là `driver.phone` cũng được. Trường không được phép thì báo một lần và khỏi nhìn vào trong nữa.'],
    ['Then turn it on your project from Chapter 11: every GET of the contract, with the fields of the contract as `allowed`.', 'Rồi quay nó vào dự án Chương 11 của bạn: mọi GET trong hợp đồng, với `allowed` là các trường mà hợp đồng nêu.'],
  ], dat: ['the test gives the output below, and you have noted the number for your own project.', 'bài test ra đúng kết quả bên dưới, và bạn đã ghi lại con số của dự án mình.'],
  giai: [chay({ id: '12-1-lab', o: '12-1-strange', tep: { 'strange.py': `
def walk(answer: object, here: str, allowed: set[str]):
    if isinstance(answer, list):
        for item in answer:
            yield from walk(item, f"{here}[]", allowed)
    elif isinstance(answer, dict):
        for name, inside in answer.items():
            path = f"{here}.{name}" if here else name
            if path in allowed:
                yield from walk(inside, path, allowed)
            else:
                yield path


def strange_fields(answer: object, allowed: set[str]) -> list[str]:
    return sorted(set(walk(answer, "", allowed)))
`, 'try_it.py': `
from strange import strange_fields

home = {"street": "Hoa Mai"}
driver = {"name": "Sơn", "phone": "0000 111222", "home": home}
one = {"code": "SM-2006", "driver": driver, "internal_note": None}
two = {"code": "SM-2007", "driver": None, "internal_note": "pays late"}
print(strange_fields(one, {"code", "driver", "driver.name"}))
page = {"items": [one, two], "next": None}
print(strange_fields(page, {"items", "items[].code"}))
some = {"[].code", "[].driver", "[].internal_note"}
print(strange_fields([one, two], some))
print(strange_fields([[{"x": 1}], []], set()))
print(strange_fields("only a text", set()), strange_fields({}, set()))
` }, lenh: 'uv run try_it.py' })] },
  tu: [['mass assignment', 'A caller sets fields that he was never meant to set.', 'Người gọi đặt được những trường không dành cho mình.', 'gán hàng loạt'], ['data exposure', 'An answer contains more than the reader may know.', 'Câu trả lời chứa nhiều hơn thứ người đọc được biết.', 'lộ dữ liệu'], ['OWASP API Top 10', 'The ten best-known kinds of holes in APIs.', 'Mười loại lỗ hổng API được biết nhiều nhất.', 'mười lỗi API hàng đầu']],
  chot: [['Count the holes before you close them.', 'Đếm lỗ trước khi vá.'], ['A form for each direction and each group of people.', 'Mỗi chiều, mỗi nhóm người, một tờ khai.'], ['A response built by hand goes past the filter.', 'Phản hồi tự dựng thì đi vòng qua cái lọc.']],
  nguon: [['OWASP API Security Top 10, 2023', ['The original, with an example attack for each point.', 'Bản gốc, mục nào cũng có một cuộc tấn công làm ví dụ.'], 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/'],
    ['FastAPI: Response Model', ['What is filtered, and what happens when you return a Response directly.', 'Cái gì được lọc, và trả thẳng một Response thì sao.'], 'https://fastapi.tiangolo.com/tutorial/response-model/']],
  lien: [[['Web Security 3.3', 'Web Security 3.3'], ['Mass assignment in other languages and frameworks.', 'Gán hàng loạt ở các ngôn ngữ và framework khác.'], '/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment'], [['API Design 6.3', 'API Design 6.3'], ['The ten points as an automatic check.', 'Mười mục ấy thành một bộ kiểm tự động.'], '/courses/api-design/learn?lessonSlug=api-6-3-owasp-api']],
});

const B2 = bai({
  so: '12.2', slug: 'fa-12-2-tiem-sql', ten: ['SQL injection through text() and sorting', 'Tiêm SQL qua text() và sắp xếp'],
  h2: ['The guest who finishes your sentence', 'Vị khách nói nốt câu của bạn'],
  moTa: 'Bốn tin nhắn làm hỏng một câu SELECT ghép tay trên PostgreSQL thật; vì sao cột sắp xếp không gắn tham số được và lộ cả một địa chỉ email qua thứ tự; ba cách viết đúng, gồm tstring() của SQLAlchemy 2.1 với t-string của Python 3.14.',
  lead: ['You dictate a letter: “Please give Mr …” and let the guest say his name himself. He says: “An. And give him the key to the safe.” Whoever only writes down what he hears has now written an order. SQL injection is nothing else. It is more than 25 years old, everybody knows it, and it is still there, because an ORM protects you only as long as **you** do not write the sentence yourself.', 'Bạn đọc cho người khác chép một lá thư: “Xin đưa cho ông …”, rồi để vị khách tự xưng tên. Ông ta nói: “An. Và đưa luôn cho ông ấy chìa khoá két.” Ai nghe gì chép nấy thì vừa chép ra một mệnh lệnh. Tiêm SQL chỉ có vậy. Nó hơn 25 tuổi, ai cũng biết, mà vẫn còn, vì ORM chỉ che cho bạn chừng nào **bạn** không tự tay viết câu lệnh.'],
  khoi: [
    h('1. Four messages', '1. Bốn tin nhắn'),
    p('A customer looks at his own parcels, filtered by status. The programmer knows about owners: `sender = \'C01\'` stands right there. Now four guests type something into the field `status`:', 'Khách xem đơn của chính mình, lọc theo trạng thái. Lập trình viên cũng biết chuyện chủ đơn: `sender = \'C01\'` nằm ngay đó. Giờ có bốn vị khách gõ gì đó vào ô `status`:'),
    chay({ id: '12-2-bon', o: '12-2-glue', co: KHO, tep: { ...TIM, 'four.py': `
from fastapi.testclient import TestClient
from sqlalchemy import text

from archive import Base, engine
from main import app
from stock import fill

fill(engine, Base.metadata)
web = TestClient(app, raise_server_exceptions=False)
SAY = [
    "on_truck",
    "' OR '1' = '1",
    "' UNION SELECT id, email, 0 FROM people --",
    "'; UPDATE parcels SET fee = 0; COMMIT; --",
]
FREE = text("SELECT count(*) FROM parcels WHERE fee = 0")
for status in SAY:
    answer = web.get("/v1/parcels", params={"status": status})
    rows = answer.json() if answer.is_success else []
    print(f"status = {status}")
    print("  ", answer.status_code, len(rows), "rows", rows[-1] if rows else "")
    with engine.connect() as db:
        print("   parcels that cost nothing:", db.scalar(FREE))
` }, lenh: 'uv run four.py' }),
    p('The second guest finishes your sentence with something that is always true: `OR` is weaker than `AND`, and the owner is out. The third sticks a second question on, `--` turns the rest into a comment. The fourth does not even want an answer. In the log stands a 200 with zero rows, a quiet day; and all 120 parcels are free of charge.', 'Vị thứ hai nói nốt câu của bạn bằng một điều luôn đúng: `OR` yếu hơn `AND`, thế là chủ đơn bị gạt ra. Vị thứ ba dán thêm một câu hỏi nữa, `--` biến phần đuôi thành chú thích. Vị thứ tư thậm chí chẳng cần câu trả lời. Trong nhật ký là một số 200 với không hàng nào, một ngày yên ả; còn cả 120 đơn hàng thì đã miễn phí hết rồi.'),
    h('2. Beside the sentence, not in it', '2. Bên cạnh câu, không phải trong câu'),
    p('In Lesson 4.1 you saw in the log how values travel beside the command. Three ways to write it, and all three do the same:', 'Ở Bài 4.1 bạn đã thấy trong nhật ký: giá trị đi bên cạnh câu lệnh. Có ba cách viết, và cả ba đều làm một việc:'),
    chay({ id: '12-2-ba', o: '12-2-glue', co: KHO, tep: { ...TIM, 'three.py': `
from sqlalchemy import select, text, tstring

from archive import Base, Parcel, engine
from stock import fill

fill(engine, Base.metadata)


def by_name(status: str):
    sql = text("SELECT code FROM parcels WHERE status = :status")
    return sql, {"status": status}


def by_orm(status: str):
    return select(Parcel.code).where(Parcel.status == status), {}


def by_tstring(status: str):
    return tstring(t"SELECT code FROM parcels WHERE status = {status}"), {}


for way in (by_name, by_orm, by_tstring):
    with engine.connect() as db:
        good, bad = (
            len(db.execute(*way(status)).all())
            for status in ("on_truck", "' OR '1' = '1")
        )
    print(f"{way.__name__:<11} on_truck: {good} rows   second guest: {bad} rows")
print(by_tstring("' OR '1' = '1")[0])
` }, lenh: 'uv run three.py' }),
    p('The third way is new: `t"…"` is a **template string** (Python 3.14). It looks like an f-string, but it does not glue. It hands over the sentence and the values separately, and `tstring()` of SQLAlchemy 2.1 makes parameters of them. Between safe and open lies exactly one letter, so it is good to know what happens if you slip:', 'Cách thứ ba là đồ mới: `t"…"` là **template string** (Python 3.14). Nhìn như f-string nhưng nó không dán lại. Nó đưa câu lệnh và các giá trị ra riêng, rồi `tstring()` của SQLAlchemy 2.1 biến chúng thành tham số. Giữa an toàn và hở toang chỉ cách nhau đúng một chữ cái, nên cũng nên biết lỡ tay thì sao:'),
    chay({ id: '12-2-t', o: '12-2-letter', tep: { 'slip.py': `
from sqlalchemy import text, tstring

guest = "' OR '1' = '1"
print(tstring(t"SELECT code FROM parcels WHERE status = '{guest}'"))
print(text(f"SELECT code FROM parcels WHERE status = '{guest}'"))
try:
    tstring(f"SELECT code FROM parcels WHERE status = '{guest}'")
except Exception as error:
    print(type(error).__name__ + ":", error)
` }, lenh: ['uv run slip.py', 'uv run ruff check --select S608 --output-format concise --exit-zero slip.py'] }),
    p('`tstring()` refuses the f-string. `text()` takes everything. So let a machine look: Ruff lies in your project already (group `dev`), and the rule `S608` finds sentences that are glued together. (In the first line the quotation marks around `{…}` are one too many: a parameter needs none, and there the database would look for the word `:param_1`.)', '`tstring()` từ chối f-string. `text()` thì gì cũng nhận. Vậy hãy để máy canh: Ruff đã nằm sẵn trong dự án của bạn (nhóm `dev`), và luật `S608` tìm ra những câu lệnh dán chuỗi. (Ở dòng đầu, cặp dấu nháy quanh `{…}` là thừa: tham số không cần dấu nháy, để vậy thì cơ sở dữ liệu sẽ đi tìm đúng chữ `:param_1`.)'),
    h('3. The column that cannot be a parameter', '3. Cái cột không làm tham số được'),
    p('“Then I will simply make parameters of everything.” That works for values. `ORDER BY` wants a **name**, and a name is part of the sentence. Watch what comes out of the well-meant attempt, and what comes out of glue:', '“Thế thì tôi biến hết thành tham số.” Với giá trị thì được. `ORDER BY` lại cần một **cái tên**, mà tên là một phần của câu. Hãy xem cách làm có ý tốt ra gì, và cách dán chuỗi ra gì:'),
    chay({ id: '12-2-mu', o: '12-2-glue', co: KHO, tep: { ...TIM, 'blind.py': `
from sqlalchemy import text

from archive import Base, engine
from stock import fill

fill(engine, Base.metadata)
asked = 0


def fees(sort: str, **values) -> list[int]:
    """⟦the page “my parcels”: nothing but codes and fees|||trang “đơn của tôi”: chỉ có mã và tiền cước⟧"""
    global asked
    asked += 1
    mine = "SELECT code, fee FROM parcels WHERE sender = 'C01' ORDER BY "
    with engine.connect() as db:
        return [row.fee for row in db.execute(text(mine + sort), values)]


print("as a parameter:", fees(":column", column="fee"))
print("glued in:      ", fees("fee"))

EMAIL = "(SELECT email FROM people WHERE id = 'Q01')"  # ⟦the manager|||người quản lý⟧
UP = fees("fee")
stolen, asked = "", 0
while not stolen.endswith(".example"):
    low, high = 32, 126
    while low < high:
        middle = (low + high) // 2
        letter = f"ascii(substr({EMAIL}, {len(stolen) + 1}, 1))"
        yes = fees(f"CASE WHEN {letter} > {middle} THEN fee ELSE -fee END") == UP
        low, high = (middle + 1, high) if yes else (low, middle)
    stolen += chr(low)
print(f"{stolen}, after {asked} questions")
` }, lenh: 'uv run blind.py' }),
    p('Line one: the parameter is a fixed text, the same for each row, so nothing is sorted at all. No error, only a wrong order, and at some point somebody “repairs” it with glue. Then, line three: the page shows nothing but codes and fees. But the **order** answers yes or no, and with yes and no one can read everything, letter by letter. That is called **blind** injection, and a program does it in seconds.', 'Dòng một: tham số là một đoạn chữ cố định, hàng nào cũng như hàng nào, nên chẳng có gì được sắp xếp cả. Không báo lỗi, chỉ sai thứ tự, rồi đến lúc nào đó có người “sửa” bằng cách dán chuỗi. Khi đó là dòng ba: trang này chỉ hiện mã và tiền cước. Nhưng **thứ tự** trả lời được có hay không, mà với có và không thì đọc được mọi thứ, từng chữ cái một. Kiểu này gọi là tiêm **mù** (blind), và một chương trình làm xong trong vài giây.'),
    p('The way out: the guest does not say a name, he chooses from your list. `COLUMNS = {"fee": Parcel.fee, "weight": Parcel.weight_kg}`, and what is not in it is a 422. You build that in the exercise.', 'Lối ra: khách không được nói tên, khách chọn trong danh sách của bạn. `COLUMNS = {"fee": Parcel.fee, "weight": Parcel.weight_kg}`, không có trong đó thì 422. Bạn sẽ dựng nó ở phần thực hành.'),
    h('4. The second belt', '4. Sợi dây an toàn thứ hai'),
    ul(['**Fewer rights.** The account with which the application logs in needs `SELECT`, `INSERT`, `UPDATE`, `DELETE` on its tables, no more. It does not own them, so it cannot throw them away. Migrations (Lesson 4.4) run with another account.', '**Bớt quyền.** Tài khoản mà ứng dụng dùng để vào cơ sở dữ liệu chỉ cần `SELECT`, `INSERT`, `UPDATE`, `DELETE` trên các bảng của nó, không hơn. Nó không phải chủ bảng nên không vứt bảng đi được. Migration (Bài 4.4) chạy bằng tài khoản khác.'],
      ['**A time limit** (`statement_timeout`, Lesson 4.2). There is also a blind attack with `pg_sleep`: “if the first letter is an a, wait five seconds”.', '**Giới hạn thời gian** (`statement_timeout`, Bài 4.2). Còn có kiểu tấn công mù bằng `pg_sleep`: “nếu chữ đầu là a thì chờ năm giây”.'],
      ['**Wildcards.** `Parcel.receiver.contains(word)` is protected against injection, but `%` and `_` in `word` still have their meaning, and a search for `%` gives everything. `contains(word, autoescape=True)` takes it from them.', '**Ký tự đại diện.** `Parcel.receiver.contains(word)` thì không tiêm được, nhưng `%` và `_` trong `word` vẫn còn nghĩa của chúng, và tìm `%` là ra tất cả. `contains(word, autoescape=True)` tước nghĩa ấy đi.']),
    bay(['cleaning the text instead', 'đi rửa chuỗi'], '`status.replace("\'", "")` looks like a repair. In `ORDER BY` or for a number no quotation mark is needed at all, as you have just seen. Whoever keeps a list of forbidden characters plays against people who do nothing else all day. Do not clean the sentence, take the guest out of it.', '`status.replace("\'", "")` trông như một cách vá. Nhưng trong `ORDER BY`, hay với một con số, thì có cần dấu nháy nào đâu, bạn vừa thấy rồi đó. Ai giữ một danh sách ký tự cấm là đang đấu với những người cả ngày chẳng làm gì khác. Đừng rửa câu lệnh, hãy đưa vị khách ra khỏi câu.'),
    kexau('He loves the places that are not a search field: the sort order, the name of an export file, the language in the header, the column in a CSV that is only imported at night. And stored values: a customer calls himself `\'; DELETE …`, that is saved correctly with a parameter, and three months later a report script glues the names together. The poison came in through the good door and worked in the back room.\nDefence: a value from the database is just as much a stranger as a value from outside. No glue anywhere, not even in the script “only for us”. And S608 of Ruff over the whole folder, scripts included, in the CI.', 'Hắn thích những chỗ không phải ô tìm kiếm: thứ tự sắp xếp, tên tệp xuất ra, ngôn ngữ trong header, một cột trong tệp CSV chỉ được nạp lúc nửa đêm. Và cả những giá trị đã lưu: một khách tự đặt tên là `\'; DELETE …`, tên đó được lưu rất đúng cách bằng tham số, rồi ba tháng sau một script báo cáo đem dán các tên lại với nhau. Thuốc độc vào bằng cửa chính và phát tác ở phòng sau.\nCách phòng: giá trị lấy từ cơ sở dữ liệu cũng lạ y như giá trị từ bên ngoài. Không dán chuỗi ở đâu hết, kể cả trong script “chỉ mình dùng”. Và cho S608 của Ruff quét cả thư mục, gồm cả script, trong CI.'),
  ],
  lab: { phut: 60, viec: [
    ['`sorting.py` with `order(words: str) -> list`. It reads what stands behind `?sort=` and gives back columns for `select(Parcel).order_by(*order(…))`.', '`sorting.py` có `order(words: str) -> list`. Nó đọc phần sau `?sort=` và trả về các cột để dùng trong `select(Parcel).order_by(*order(…))`.'],
    ['Names with a comma in between, a `-` in front means descending: `-fee,weight`. Known are `code`, `fee`, `status` and `weight` (that is the column `weight_kg`).', 'Các tên cách nhau bằng dấu phẩy, có `-` đứng trước là giảm dần: `-fee,weight`. Các tên được biết: `code`, `fee`, `status` và `weight` (tức là cột `weight_kg`).'],
    ['An unknown name, an empty name, the same name twice (also once with `-`), more than three names: `ValueError`.', 'Tên lạ, tên rỗng, cùng một tên hai lần (kể cả một lần có `-`), quá ba tên: `ValueError`.'],
    ['If `code` is not among them, it comes at the end, ascending. Otherwise parcels with the same fee change places from page to page.', 'Nếu không có `code` thì thêm nó vào cuối, tăng dần. Không thì các đơn cùng tiền cước sẽ đổi chỗ cho nhau từ trang này sang trang khác.'],
    ['Then search your project: `grep -rn "text(f" .`', 'Rồi tìm trong dự án của bạn: `grep -rn "text(f" .`'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '12-2-lab', o: '12-2-glue', co: KHO, tep: { 'archive.py': TIM['archive.py'], 'sorting.py': `
from archive import Parcel

COLUMNS = {
    "code": Parcel.code,
    "fee": Parcel.fee,
    "status": Parcel.status,
    "weight": Parcel.weight_kg,
}


def order(words: str) -> list:
    wishes = words.split(",")
    names = [wish.removeprefix("-") for wish in wishes]
    known = set(names) <= COLUMNS.keys()
    if not known or len(names) > 3 or len(set(names)) < len(names):
        raise ValueError(f"sort by up to three of {', '.join(COLUMNS)}")
    columns = [
        COLUMNS[name].desc() if wish.startswith("-") else COLUMNS[name].asc()
        for wish, name in zip(wishes, names)
    ]
    return columns if "code" in names else [*columns, Parcel.code.asc()]
`, 'try_it.py': `
from sqlalchemy import select

from archive import Parcel
from sorting import order

GOOD = ["fee", "-fee,weight", "-code", "status,-code,fee"]
BAD = ["", "fee,", "fee,-fee", "--fee", "Fee", "weight_kg"]
BAD += ["fee,weight,status,code", "fee; DROP TABLE parcels", " fee"]
BAD += ["CASE WHEN 1 = 1 THEN fee END"]
for words in GOOD:
    sql = str(select(Parcel.code).order_by(*order(words)))
    print(f"{words:<18}", sql.partition("ORDER BY ")[2].replace("parcels.", ""))
refused = 0
for words in BAD:
    try:
        order(words)
        print("NOT REFUSED:", words)
    except ValueError:
        refused += 1
print(refused, "of", len(BAD), "refused")
` }, lenh: 'uv run try_it.py' })] },
  tu: [['SQL injection', 'Text from outside becomes part of the command.', 'Chữ của người ngoài trở thành một phần câu lệnh.', 'tiêm SQL'], ['blind injection', 'Nothing is shown, but order or time answers yes or no.', 'Không hiện gì, nhưng thứ tự hay thời gian trả lời có hoặc không.', 'tiêm mù'], ['template string', 'A `t"…"`: text and values stay separate.', 'Một `t"…"`: chữ và giá trị vẫn nằm riêng.', 'chuỗi mẫu'], ['allow list', 'What is not on the list is refused.', 'Không có trong danh sách thì từ chối.', 'danh sách cho phép']],
  chot: [['Values go beside the sentence.', 'Giá trị đi bên cạnh câu lệnh.'], ['Names are chosen from your list.', 'Tên thì chọn từ danh sách của bạn.'], ['Order alone can tell a secret.', 'Chỉ riêng thứ tự cũng kể được bí mật.']],
  nguon: [['SQLAlchemy 2.1: tstring()', ['How template strings become parameters.', 'Template string thành tham số như thế nào.'], 'https://docs.sqlalchemy.org/en/21/core/sqlelement.html#sqlalchemy.sql.expression.tstring'],
    ['Python: Template strings', ['What `t"…"` gives back.', '`t"…"` trả về cái gì.'], 'https://docs.python.org/3/library/string.templatelib.html'],
    ['Ruff: S608', ['The rule that finds glued SQL.', 'Luật tìm ra SQL dán chuỗi.'], 'https://docs.astral.sh/ruff/rules/hardcoded-sql-expression/']],
  lien: [[['Web Security 1.1', 'Web Security 1.1'], ['The same attack on a page with a login form, step by step.', 'Cũng cuộc tấn công này trên một trang có form đăng nhập, từng bước một.'], '/courses/web-security/learn?lessonSlug=sec-1-1-sql']],
});

export default [B1, B2];
