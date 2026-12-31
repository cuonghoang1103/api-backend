/** Chương 1, phần đầu: cái gì vào (đường dẫn, truy vấn, thân), cái gì ra, mã trạng thái, bản mô tả OpenAPI. Phần sau ở s01b. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay } from './_chung.mjs';

const TG = ['world.py', 'ask.py'];

const B1 = bai({
  so: '1.1', slug: 'fa-1-1-path-query', ten: ['Path and query parameters', 'Tham số path và query'],
  h2: ['Everything in an address is text, until you say otherwise', 'Mọi thứ trong địa chỉ đều là chữ, cho tới khi bạn nói khác'],
  moTa: 'Tham số đường dẫn và truy vấn có kiểu và có giới hạn; tập giá trị cho phép bằng StrEnum; danh sách, ngày, đúng sai được đọc từ chữ thế nào; đường nào khai trước thì thắng; `str | None` mà không có giá trị mặc định vẫn là bắt buộc; gõ sai tên bộ lọc thì nhận về mọi thứ; và vì sao danh sách không có trần là món quà cho kẻ xấu.',
  lead: ['The depot in Hue asks every morning: “Which parcels are still waiting here, and please not more than twenty, they have to fit on one page.” Three wishes in one sentence: a place, a state, a number. In HTTP all three arrive as letters behind a question mark. Today you teach the API to turn them into real values, and to say politely what it does not accept.', 'Sáng nào kho Huế cũng hỏi: “Còn những đơn nào đang chờ ở đây, đừng quá hai mươi đơn nhé, để in vừa một trang.” Một câu ba điều: một nơi, một trạng thái, một con số. Trong HTTP, cả ba tới dưới dạng chữ sau dấu hỏi. Hôm nay bạn dạy API biến chúng thành giá trị thật, và lịch sự từ chối thứ nó không nhận.'],
  khoi: [
    h('1. Types with a note attached', '1. Kiểu, kèm một tờ ghi chú'),
    p('From now on each example is one small `main.py` in a folder of its own, so that you can see everything at once. In a project that lives longer, the routes belong in the routers of Lesson 0.2.', 'Từ đây, mỗi ví dụ là một `main.py` nhỏ trong thư mục riêng, để bạn nhìn thấy hết trong một lần. Trong một dự án sống lâu hơn, các đường nằm ở router của Bài 0.2.'),
    chay({ id: '1-1-loc', o: '1-1-find', co: TG, app: 'main:app', tep: { 'main.py': `
from enum import StrEnum
from typing import Annotated

from fastapi import FastAPI, HTTPException, Path, Query

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


class Depot(StrEnum):
    HN = "HN"
    HUE = "HUE"
    SG = "SG"


@app.get("/parcels")
def find(
    depot: Depot | None = None,
    status: str | None = None,
    limit: Annotated[int, Query(ge=1, le=50)] = 10,
):
    found = [
        p["code"]
        for p in PARCELS.values()
        if depot in (None, p["depot"]) and status in (None, p["status"])
    ]
    return {"found": len(found), "codes": found[:limit]}


@app.get("/parcels/{code}")
def one_parcel(code: Annotated[str, Path(pattern=r"^SM-[0-9]{4}$")]):
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    return {"code": code, "status": PARCELS[code]["status"]}
` }, lenh: ['uv run ask.py /parcels depot==HUE status==waiting', 'uv run ask.py /parcels limit==3', 'uv run ask.py /parcels depot==DN limit==1000', 'uv run ask.py /parcels/SM-9999', 'uv run ask.py /parcels/2001'] }),
    p('A parameter whose name stands in braces in the path is a **path parameter**. Every other simple parameter is a **query parameter**. `Annotated[int, Query(ge=1, le=50)]` reads: an `int`, with a note for FastAPI (at least 1, at most 50). Python itself ignores the note, and so does your editor; the type stays an ordinary `int`. The `= 10` behind it is the usual default of Python.', 'Tham số có tên nằm trong ngoặc nhọn của đường dẫn là **tham số đường dẫn**. Mọi tham số đơn giản khác là **tham số truy vấn**. `Annotated[int, Query(ge=1, le=50)]` đọc là: một `int`, kèm tờ ghi chú cho FastAPI (ít nhất 1, nhiều nhất 50). Bản thân Python bỏ qua tờ ghi chú, trình soạn thảo cũng vậy; kiểu vẫn là `int` bình thường. `= 10` phía sau là giá trị mặc định quen thuộc của Python.'),
    p('Look at the third answer. Two things were wrong, and **both** are reported, each with its place (`loc`) and with what would be right. The caller repairs them in one go. The last two answers show the difference between “this code has the right form, but there is no such parcel” (404) and “this is not a code at all” (422). `StrEnum` is a list of allowed texts; because its members are real `str`, the comparison with the data works without any conversion, and `/docs` shows a menu of the three depots.', 'Nhìn câu trả lời thứ ba. Có hai chỗ sai, và **cả hai** được báo, mỗi chỗ kèm vị trí (`loc`) và kèm giá trị nào mới đúng. Bên gọi sửa một lần là xong. Hai câu cuối cho thấy khác nhau giữa “mã này đúng dạng, nhưng không có đơn đó” (404) và “đây không phải mã đơn” (422). `StrEnum` là danh sách những chữ được phép; vì các phần tử của nó là `str` thật nên so với dữ liệu được luôn, không cần đổi, và `/docs` hiện một menu gồm ba kho.'),
    h('2. How letters become values', '2. Chữ biến thành giá trị thế nào'),
    chay({ id: '1-1-doi', o: '1-1-values', co: ['world.py', 'ask.py'], app: 'main:app', tep: { 'main.py': `
from datetime import date
from typing import Annotated

from fastapi import FastAPI, Query

app = FastAPI()


@app.get("/echo")
def echo(
    number: int = 0,
    urgent: bool = False,
    day: date | None = None,
    status: Annotated[list[str], Query()] = [],
):
    return [repr(value) for value in (number, urgent, day, status)]
`, 'try_values.py': `
import httpx2

for query in (
    "number=5.0", "number=5.5", "number=1_000", "urgent=yes", "urgent=2",
    "day=2026-12-24", "day=24/12/2026", "status=waiting&status=lost",
    "status=waiting,lost", "number=",
):
    answer = httpx2.get(f"http://127.0.0.1:8000/echo?{query}")
    result = answer.json()
    if answer.status_code == 422:
        result = result["detail"][0]["msg"]
    print(f"{query:<28}{answer.status_code}  {result}")
` }, lenh: 'uv run try_values.py' }),
    ul(['`yes`, `on`, `true` and `1` are all true. A number may carry a harmless `.0`, but nothing is ever rounded.', '`yes`, `on`, `true` và `1` đều là đúng. Con số được phép mang theo `.0` vô hại, nhưng không bao giờ bị làm tròn.'],
      ['Dates are written with the year in front. A Vietnamese date like `24/12/2026` is refused, which is better than guessing between day and month.', 'Ngày viết năm trước. Ngày kiểu Việt Nam như `24/12/2026` bị từ chối, và thế vẫn hơn là đoán xem đâu là ngày đâu là tháng.'],
      ['A list is the same name several times. For a list the note `Query()` is required; without it FastAPI expects the list in the body. With commas you get **one** text.', 'Danh sách là cùng một cái tên lặp nhiều lần. Với danh sách thì bắt buộc phải có ghi chú `Query()`; thiếu nó, FastAPI chờ danh sách ở phần thân. Viết bằng dấu phẩy thì bạn nhận **một** chuỗi.'],
      ['An empty value (`number=`) is not the same as a missing one: it is an empty text, and that is not a number.', 'Giá trị rỗng (`number=`) khác với không gửi: nó là chuỗi rỗng, mà chuỗi rỗng thì không phải số.']),
    h('3. The first match wins', '3. Đường nào khớp trước thì thắng'),
    p('Somebody adds a page for late parcels, below the existing routes:', 'Có người thêm trang đơn trễ, đặt dưới các đường đang có:'),
    chay({ id: '1-1-thu-tu', o: '1-1-order', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI

from world import TODAY, parcels

app = FastAPI()
PARCELS = parcels()


@app.get("/parcels/{code}")
def one_parcel(code: str):
    return {"you asked for the parcel": code}


@app.get("/parcels/late")
def late():
    on_way = [p for p in PARCELS.values() if p["status"] in ("waiting", "on_truck")]
    return [p["code"] for p in on_way if p["promised"] < TODAY]
` }, lenh: ['uv run ask.py /parcels/late'] }),
    p('FastAPI goes through the routes from top to bottom and takes the first one that fits. `late` fits `{code}`. Put the fixed words **above** the braces. The pattern of part 1 would not have helped: the route would still have matched, and the caller would have got a 422 about a bad code.', 'FastAPI dò các đường từ trên xuống và lấy đường đầu tiên khớp. `late` khớp với `{code}`. Hãy đặt chữ cố định **phía trên** ngoặc nhọn. Mẫu ở mục 1 cũng không cứu được: đường vẫn khớp, và bên gọi nhận 422 báo mã đơn sai.'),
    h('4. Two silent traps', '4. Hai cái bẫy im lặng'),
    chay({ id: '1-1-bay', o: '1-1-traps', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI

from world import parcels

app = FastAPI()
PARCELS = parcels()


@app.get("/count")
def count(depot: str | None = None):
    return sum(depot in (None, p["depot"]) for p in PARCELS.values())


@app.get("/count-strange")
def count_strange(depot: str | None):
    return count(depot)
` }, lenh: ['uv run ask.py /count depot==HUE', 'uv run ask.py /count depott==HUE', 'uv run ask.py /count-strange'] }),
    p('**The typing mistake.** `depott==HUE` is not refused. FastAPI does not know the name, ignores it, and answers for all depots with a proud 200. If a program at the other end uses this number for the plan of the day, nobody notices for weeks. Lesson 1.2 closes this hole with one line.', '**Lỗi gõ.** `depott==HUE` không bị từ chối. FastAPI không biết cái tên đó nên bỏ qua, và trả lời cho mọi kho với số 200 đầy tự tin. Nếu bên kia có chương trình dùng con số này để lên kế hoạch trong ngày, thì mấy tuần sau vẫn chưa ai hay. Bài 1.2 bịt lỗ này bằng một dòng.'),
    p('**None is not “optional”.** `str | None` only says which values are allowed. What makes a parameter optional is the default, `= None`. Without it the caller has to send it.', '**None không có nghĩa là “tuỳ chọn”.** `str | None` chỉ nói giá trị nào được phép. Thứ làm cho một tham số thành tuỳ chọn là giá trị mặc định, `= None`. Thiếu nó thì bên gọi bắt buộc phải gửi.'),
    bay(['`depot: Depot = Query(None)`', '`depot: Depot = Query(None)`'], 'You will meet this older way of writing in many tutorials. It still works, but the function then lies: its default is a `Query` object, and whoever calls `find()` from another function gets that object instead of `None`. With `Annotated` the function stays an ordinary function, as `count_strange` has just shown by calling `count`.', 'Bạn sẽ gặp cách viết cũ này trong nhiều bài hướng dẫn. Nó vẫn chạy, nhưng khi đó hàm nói dối: giá trị mặc định là một đối tượng `Query`, và ai gọi `find()` từ một hàm khác sẽ nhận đối tượng ấy thay vì `None`. Viết bằng `Annotated` thì hàm vẫn là hàm bình thường, như `count_strange` vừa gọi thẳng `count` ở trên.'),
    kexau('A list without a ceiling is an invitation. `limit=100000000` costs the caller one line and you the whole table, sorted, turned into JSON and sent, as often as they like. The second gift is the code itself: SM-2001, SM-2002, SM-2003. Nobody has to guess; a loop of a hundred and twenty requests reads every parcel of the company.\nDefence: every list has `le=...`, from the first day. For the second gift the pattern does not help, because the codes they try are all well-formed; only a check of who is asking helps. That is Lesson 5.5, and the reason why this course does not wait with it until the end.', 'Danh sách không có trần là một lời mời. `limit=100000000` tốn của bên gọi một dòng, còn tốn của bạn cả bảng dữ liệu: đọc, sắp xếp, đổi ra JSON rồi gửi đi, bao nhiêu lần tuỳ thích. Món quà thứ hai là chính cái mã: SM-2001, SM-2002, SM-2003. Khỏi cần đoán; một vòng lặp một trăm hai mươi yêu cầu là đọc hết mọi đơn của công ty.\nCách phòng: danh sách nào cũng có `le=...`, ngay từ ngày đầu. Với món thứ hai thì mẫu mã đơn không giúp được, vì mã nào hắn thử cũng đúng dạng; chỉ có kiểm xem ai đang hỏi mới giúp. Đó là Bài 5.5, và là lý do khoá này không để dành nó tới cuối.'),
  ],
  lab: { phut: 35, viec: [
    ['Build `/drivers/{driver}/parcels`. The driver has the form D and two digits. Query: `status`, a list, empty means all; `newest` (true or false, default false): by code upwards, or downwards; `limit` from 1 to 20, default 5. Answer: `{"driver": …, "found": …, "codes": […]}`. A driver without parcels gets `found: 0`, not 404.', 'Dựng `/drivers/{driver}/parcels`. Mã tài xế có dạng D và hai chữ số. Truy vấn: `status`, một danh sách, để trống nghĩa là tất cả; `newest` (đúng hoặc sai, mặc định sai): sắp theo mã tăng dần, hay giảm dần; `limit` từ 1 tới 20, mặc định 5. Trả lời: `{"driver": …, "found": …, "codes": […]}`. Tài xế không có đơn nào thì `found: 0`, không phải 404.'],
    ['Add `/drivers/busiest`: the driver with the most parcels of status `on_truck`, as `{"driver": …, "on_truck": …}`; with a tie, the smaller code. Make sure that it is reachable.', 'Thêm `/drivers/busiest`: tài xế có nhiều đơn `on_truck` nhất, dạng `{"driver": …, "on_truck": …}`; bằng nhau thì lấy mã nhỏ hơn. Nhớ làm sao cho gọi tới được.'],
  ], dat: ['the six answers below are yours.', 'bạn có đúng sáu câu trả lời bên dưới.'],
  giai: [chay({ id: '1-1-lab', o: '1-1-lab', co: TG, app: 'main:app', tep: { 'main.py': `
from collections import Counter
from typing import Annotated

from fastapi import FastAPI, Path, Query

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


@app.get("/drivers/busiest")
def busiest():
    trucks = Counter(
        p["driver"] for p in PARCELS.values() if p["status"] == "on_truck"
    )
    driver = min(trucks, key=lambda d: (-trucks[d], d))
    return {"driver": driver, "on_truck": trucks[driver]}


@app.get("/drivers/{driver}/parcels")
def of_driver(
    driver: Annotated[str, Path(pattern=r"^D[0-9]{2}$")],
    status: Annotated[list[str], Query()] = [],
    newest: bool = False,
    limit: Annotated[int, Query(ge=1, le=20)] = 5,
):
    codes = sorted(
        (
            p["code"]
            for p in PARCELS.values()
            if p["driver"] == driver and (not status or p["status"] in status)
        ),
        reverse=newest,
    )
    return {"driver": driver, "found": len(codes), "codes": codes[:limit]}
` }, lenh: ['uv run ask.py /drivers/D01/parcels', 'uv run ask.py /drivers/D01/parcels status==lost status==returned newest==yes', 'uv run ask.py /drivers/D77/parcels', 'uv run ask.py /drivers/busiest', 'uv run ask.py /drivers/D01/parcels limit==0', 'uv run ask.py /drivers/1/parcels'] })] },
  tu: [['path parameter', 'A piece of the path that changes: /parcels/{code}.', 'Phần thay đổi của đường dẫn: /parcels/{code}.', 'tham số đường dẫn'], ['query parameter', 'name=value behind the question mark.', 'tên=giá_trị sau dấu hỏi.', 'tham số truy vấn'], ['Annotated', 'A type with a note for the tools that want to read it.', 'Một kiểu kèm ghi chú cho công cụ nào muốn đọc.'], ['422', 'Understood, but the values do not fit.', 'Hiểu yêu cầu, nhưng giá trị không hợp.']],
  chot: [['The default makes it optional, not `None` in the type.', 'Giá trị mặc định làm nên tuỳ chọn, không phải `None` trong kiểu.'], ['Fixed words above braces.', 'Chữ cố định đặt trên ngoặc nhọn.'], ['No list without a ceiling.', 'Không danh sách nào thiếu trần.']],
  nguon: [['FastAPI: Query parameters and validations', ['Annotated, Query, limits and lists.', 'Annotated, Query, giới hạn và danh sách.'], 'https://fastapi.tiangolo.com/tutorial/query-params-str-validations/'], ['Pydantic: Conversion table', ['Which text becomes which value.', 'Chữ nào thành giá trị nào.'], 'https://docs.pydantic.dev/latest/concepts/conversion_table/']],
  lien: [[['API Design 3.3', 'API Design 3.3'], ['How to design filters that last.', 'Thiết kế bộ lọc dùng được lâu.'], '/courses/api-design/learn?lessonSlug=api-3-3-loc']],
});

const B2 = bai({
  so: '1.2', slug: 'fa-1-2-pydantic-model', ten: ['Request bodies with Pydantic models', 'Body request với Pydantic model'],
  h2: ['The form at the counter', 'Tờ khai ở quầy'],
  moTa: 'Khai báo tờ gửi hàng bằng BaseModel; mọi lỗi được báo trong một lần, kể cả lỗi nằm sâu trong địa chỉ; Pydantic đổi kiểu tới đâu thì dừng, và số thập phân viết dấu phẩy; trường thừa mặc định bị bỏ im lặng, vì sao nên cấm; JSON hỏng và thiếu Content-Type; dùng luôn model cho phần truy vấn để bịt lỗ gõ sai; FastAPI quyết định thứ gì nằm ở đâu.',
  lead: ['A new parcel does not fit behind a question mark. It has a receiver, an address with several lines, a weight, an amount to collect. At the counter there is a form for that, and the clerk looks it over before the customer leaves. Today you write the form, and FastAPI becomes the clerk.', 'Một đơn hàng mới không nhét vừa sau dấu hỏi. Nó có người nhận, địa chỉ nhiều dòng, cân nặng, tiền thu hộ. Ở quầy có một tờ khai cho việc đó, và nhân viên soát lại trước khi khách ra về. Hôm nay bạn viết tờ khai, còn FastAPI làm nhân viên quầy.'],
  khoi: [
    h('1. The form', '1. Tờ khai'),
    chay({ id: '1-2-don', o: '1-2-form', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated, Literal

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Tra Đơn")


class Address(BaseModel):
    street: Annotated[str, Field(min_length=3, max_length=120)]
    district: Annotated[str, Field(min_length=2, max_length=40)]


class NewParcel(BaseModel):
    receiver: Annotated[str, Field(min_length=1, max_length=80)]
    address: Address
    depot: Literal["HN", "HUE", "SG"]
    weight_kg: Annotated[float, Field(gt=0, le=30)]
    cod: Annotated[int, Field(ge=0, le=20_000_000)] = 0


@app.post("/parcels")
def send(parcel: NewParcel):
    fee = 15000 + 3000 * int(parcel.weight_kg)
    where = f"{parcel.address.street}, {parcel.address.district}"
    return {"to": f"{parcel.receiver}, {where}", "fee": fee, "cod": parcel.cod}
`, 'good.json': `
{
  "receiver": "Lan",
  "address": {"street": "12 phố Hoa Sữa", "district": "Cầu Giấy"},
  "depot": "HN",
  "weight_kg": 2.5
}
`, 'bad.json': `
{
  "receiver": "",
  "address": {"street": "12 phố Hoa Sữa"},
  "depot": "HN",
  "weight_kg": "2,5",
  "cod": -1
}
`, 'send_file.py': `
import json
import sys

import httpx2

URL = "http://127.0.0.1:8000/parcels"
text = open(sys.argv[1], encoding="utf-8").read()
answer = httpx2.post(URL, json=json.loads(text))
print(answer.status_code)
if answer.status_code == 422:
    for error in answer.json()["detail"]:
        print(" ", ".".join(map(str, error["loc"])), "|", error["msg"])
else:
    print(json.dumps(answer.json(), ensure_ascii=False, indent=2))
` }, lenh: ['uv run send_file.py good.json', 'uv run send_file.py bad.json'] }),
    p('A parameter whose type is a `BaseModel` is read from the **body** of the request. In the function you have an object with real attributes: `parcel.weight_kg` is a `float`, and your editor knows it. In the bad form there were four mistakes, and all four came back at once, each with its full path. `body.address.district` is exactly what a web page needs to put the red line under the right box.', 'Tham số có kiểu là một `BaseModel` thì được đọc từ phần **thân** của yêu cầu. Trong hàm, bạn có một đối tượng với thuộc tính thật: `parcel.weight_kg` là `float`, và trình soạn thảo cũng biết thế. Tờ khai hỏng có bốn lỗi, và cả bốn quay về cùng lúc, mỗi lỗi kèm đường đi đầy đủ. `body.address.district` đúng là thứ một trang web cần để kẻ gạch đỏ dưới đúng ô.'),
    p('The `fee` is not in the form. It is worked out by us. **What the caller may not decide does not belong in the form.** For the same reason there is no `sender` in it: who sends is known from the login (Chapter 5), never from what somebody has typed.', '`fee` không có trong tờ khai. Ta tính. **Thứ gì bên gọi không được quyết thì không nằm trong tờ khai.** Cũng vì thế trong đó không có `sender`: ai gửi thì biết qua đăng nhập (Chương 5), không bao giờ qua thứ người ta gõ vào.'),
    h('2. How far does the clerk help along?', '2. Nhân viên quầy giúp tới đâu?'),
    chay({ id: '1-2-doi', o: '1-2-help', tep: { 'helpful.py': `
from pydantic import BaseModel, ValidationError


class Form(BaseModel):
    receiver: str = "Lan"
    weight_kg: float = 1
    cod: int = 0


for values in (
    {"weight_kg": "2.5"}, {"weight_kg": "2,5"}, {"weight_kg": True},
    {"cod": "7000"}, {"cod": 7000.0}, {"cod": 7000.5}, {"receiver": 84},
    {"receiver": "   "}, {"fee": 0, "status": "delivered"},
):
    try:
        print(f"{values!s:<40}", Form(**values))
    except ValidationError as e:
        print(f"{values!s:<40}", "REFUSED:", e.errors()[0]["msg"])
` }, lenh: 'uv run helpful.py' }),
    p('The line runs where information would be lost. `"2.5"` is clearly 2.5; `7000.5` as whole number would have to be rounded, so it is refused. `"2,5"`, as people here write it, is refused too: turn it into a point in the web page, before you send. Two lines should make you think. Three spaces are accepted as a name (Lesson 2.1 cleans that up). And in the last line somebody has sent a `fee` of 0 and the status `delivered`, and **nobody has objected**.', 'Ranh giới nằm ở chỗ thông tin bị mất. `"2.5"` rõ ràng là 2.5; `7000.5` mà thành số nguyên thì phải làm tròn, nên bị từ chối. `"2,5"`, theo lối viết ở ta, cũng bị từ chối: hãy đổi sang dấu chấm ở trang web trước khi gửi. Có hai dòng đáng suy nghĩ. Ba dấu cách được nhận làm tên người (Bài 2.1 dọn chuyện này). Và ở dòng cuối, có người gửi `fee` bằng 0 cùng trạng thái `delivered`, mà **chẳng ai phản đối**.'),
    h('3. Fields that nobody has asked for', '3. Những trường không ai hỏi tới'),
    p('By default Pydantic drops unknown fields without a word. Here that did no harm, because our form has no `fee`. But the sender believes that the parcel is free. And next month somebody adds a field `status` to the model, for another purpose, and suddenly the old trick works. Say no at once:', 'Mặc định Pydantic bỏ các trường lạ mà không nói gì. Ở đây chưa hại gì, vì tờ khai của ta không có `fee`. Nhưng người gửi thì tin là đơn của mình được miễn cước. Rồi tháng sau có người thêm trường `status` vào model để làm việc khác, và bỗng nhiên trò cũ thành công. Hãy từ chối ngay:'),
    chay({ id: '1-2-cam', o: '1-2-strict', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated, Literal

from fastapi import FastAPI, Query
from pydantic import BaseModel, ConfigDict, Field

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class NewParcel(Strict):
    receiver: Annotated[str, Field(min_length=1, max_length=80)]
    weight_kg: Annotated[float, Field(gt=0, le=30)]


class Filters(Strict):
    depot: Literal["HN", "HUE", "SG"] | None = None
    limit: Annotated[int, Field(ge=1, le=50)] = 10


@app.post("/parcels")
def send(parcel: NewParcel):
    return {"accepted": parcel}


@app.get("/parcels")
def find(filters: Annotated[Filters, Query()]):
    depot = filters.depot
    codes = [p["code"] for p in PARCELS.values() if depot in (None, p["depot"])]
    return {"found": len(codes), "codes": codes[: filters.limit]}
` }, lenh: ['uv run ask.py POST /parcels receiver=Lan weight_kg:=2.5 fee:=0', 'uv run ask.py /parcels depott==HUE', 'uv run ask.py /parcels depot==HUE limit==2'] }),
    p('`ask.py` writes `name=text` for a text and `name:=value` for a number in the body. The second question is the typing mistake of Lesson 1.1. A `BaseModel` with the note `Query()` is filled from the query, and with `extra="forbid"` it refuses names it does not know. `Strict` is our own little parent class; the forms from here on that must not let a typing mistake through inherit from it.', '`ask.py` viết `tên=chữ` cho chữ và `tên:=giá_trị` cho số trong phần thân. Câu hỏi thứ hai chính là lỗi gõ ở Bài 1.1. Một `BaseModel` có ghi chú `Query()` thì được điền từ phần truy vấn, và với `extra="forbid"` thì nó từ chối cái tên nó không biết. `Strict` là lớp cha nhỏ do ta tự viết; từ đây, tờ khai nào không được bỏ lọt lỗi gõ thì thừa kế nó.'),
    p('Is strict always right? For what **comes in** from strangers, yes. For what you **read from others** (the answer of a payment service) the default is better: they may add a field tomorrow, and your program should not fall over because of it.', 'Lúc nào cũng nghiêm thì có đúng không? Với thứ người lạ **gửi vào** thì đúng. Còn với thứ bạn **đọc từ nơi khác** (câu trả lời của dịch vụ thanh toán) thì để mặc định tốt hơn: mai họ thêm một trường, chương trình của bạn không nên ngã vì chuyện đó.'),
    h('4. When it is not even a form', '4. Khi nó còn chẳng phải tờ khai'),
    chay({ id: '1-2-hong', o: '1-2-broken', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class NewParcel(BaseModel):
    receiver: str
    weight_kg: float


@app.post("/parcels")
def send(parcel: NewParcel):
    return {"accepted": parcel}
`, 'broken.py': `
import httpx2

URL = "http://127.0.0.1:8000/parcels"
GOOD = '{"receiver": "Lan", "weight_kg": 2.5}'
JSON = {"content-type": "application/json"}

for name, text, headers in (
    ("cut off in the middle", GOOD[:20], JSON),
    ("empty", "", JSON),
    ("a list", "[]", JSON),
    ("right, but called plain text", GOOD, {"content-type": "text/plain"}),
    ("the same field twice", GOOD[:-1] + ', "weight_kg": 9}', JSON),
):
    answer = httpx2.post(URL, content=text, headers=headers)
    result = answer.json()
    if answer.status_code == 422:
        result = result["detail"][0]["msg"]
    print(f"{name:<30}{answer.status_code}  {result}")
` }, lenh: 'uv run broken.py' }),
    p('The fourth line costs beginners an hour. The JSON is right, but the header says that it is not JSON, so FastAPI hands it over as a plain text, and a text is no form. In `curl` this happens when you forget `-H "content-type: application/json"`. The strictness has a reason: a foreign web page can make a browser send `text/plain` to your API without asking, but not `application/json`. The last line is worth knowing, too: with the same field twice, the last one wins.', 'Dòng thứ tư làm người mới mất cả tiếng. JSON thì đúng, nhưng header lại nói đây không phải JSON, nên FastAPI đưa nó đi như một đoạn chữ, mà đoạn chữ thì không phải tờ khai. Với `curl`, chuyện này xảy ra khi bạn quên `-H "content-type: application/json"`. Nghiêm như vậy là có lý do: một trang web lạ có thể khiến trình duyệt gửi `text/plain` tới API của bạn mà không phải xin phép, còn `application/json` thì không. Dòng cuối cũng nên biết: cùng một trường xuất hiện hai lần thì cái sau thắng.'),
    h('5. Who looks where', '5. Tìm ở đâu'),
    dong([['1', '1'], ['Name in the braces of the path?', 'Tên nằm trong ngoặc nhọn của đường?'], ['path parameter', 'tham số đường dẫn']], [['2', '2'], ['Type is a BaseModel?', 'Kiểu là BaseModel?'], ['body, unless a note says `Query()`', 'phần thân, trừ khi có ghi chú `Query()`']], [['3', '3'], ['Anything simple?', 'Kiểu đơn giản?'], ['query', 'phần truy vấn']], [['4', '4'], ['A note is there', 'Có ghi chú'], ['the note decides: `Path`, `Query`, `Header`, `Cookie`, `Body`', 'ghi chú quyết định: `Path`, `Query`, `Header`, `Cookie`, `Body`']]),
    p('So one function may take all three: `def change(code: str, change: Change, notify: bool = False)` for `PATCH /parcels/{code}?notify=true` with a body.', 'Vậy một hàm có thể nhận cả ba: `def change(code: str, change: Change, notify: bool = False)` cho `PATCH /parcels/{code}?notify=true` kèm một phần thân.'),
    bay(['`parcel: dict`', '`parcel: dict`'], 'It accepts every JSON object, checks nothing, and `/docs` shows an empty form. It is tempting on the first day because it never complains. All the complaints arrive later, as `KeyError` in the middle of your function.', 'Nó nhận mọi đối tượng JSON, không kiểm gì, và `/docs` hiện một tờ khai trống. Ngày đầu nó rất hấp dẫn vì chẳng bao giờ càm ràm. Mọi lời càm ràm sẽ tới sau, dưới dạng `KeyError` giữa chừng hàm của bạn.'),
    kexau('An attacker reads `/docs`, sends each form once as it should be, and then once more with additional fields: `"fee": 0`, `"status": "delivered"`, `"sender": "C05"`, `"is_admin": true`. If one of them gets through and lands in the database, the caller has written where only asking was allowed. This is called mass assignment.\nDefence: a separate model for each kind of request, only with the fields that this caller may decide, `extra="forbid"`, and never `Parcel(**await request.json())`. Lesson 12.1 attacks your project in this way.', 'Kẻ tấn công đọc `/docs`, gửi mỗi tờ khai một lần cho đúng, rồi gửi lại kèm trường thừa: `"fee": 0`, `"status": "delivered"`, `"sender": "C05"`, `"is_admin": true`. Chỉ cần một trường lọt qua và nằm vào cơ sở dữ liệu là hắn đã ghi được vào nơi mà hắn chỉ có quyền hỏi. Chuyện này gọi là gán hàng loạt (mass assignment).\nCách phòng: mỗi loại yêu cầu một model riêng, chỉ có những trường mà bên gọi được quyền quyết, `extra="forbid"`, và không bao giờ `Parcel(**await request.json())`. Bài 12.1 sẽ tấn công dự án của bạn đúng kiểu đó.'),
  ],
  lab: { phut: 40, viec: [
    ['Build `POST /quotes`: a customer sends several parcels at once and wants to know the price. Body: `depot` (HN, HUE or SG), `parcels`: a list of 1 to 20, each with `weight_kg` (above 0, at most 30) and `fragile` (default false). Unknown fields are refused, at every level.', 'Dựng `POST /quotes`: khách gửi nhiều kiện một lúc và muốn biết giá. Phần thân: `depot` (HN, HUE hoặc SG), `parcels`: danh sách từ 1 tới 20 kiện, mỗi kiện có `weight_kg` (trên 0, tối đa 30) và `fragile` (mặc định sai). Trường lạ bị từ chối, ở mọi tầng.'],
    ['Price of one: 15,000 + 3,000 for each full kilogram; fragile costs 10,000 more. From five parcels on, 10 % is taken off the sum, rounded down to a whole number. Answer: `{"fees": […], "total": …}`.', 'Giá một kiện: 15.000 + 3.000 cho mỗi kilôgam tròn; hàng dễ vỡ thêm 10.000. Từ năm kiện trở lên thì giảm 10 % trên tổng, làm tròn xuống tới đồng. Trả lời: `{"fees": […], "total": …}`.'],
    ['Before you look: what will `loc` be for a mistake in the second parcel?', 'Trước khi xem: kiện thứ hai có lỗi thì `loc` sẽ là gì?'],
  ], dat: ['`try_quotes.py` prints the same with your server.', '`try_quotes.py` in ra đúng như dưới với máy chủ của bạn.'],
  giai: [chay({ id: '1-2-lab', o: '1-2-lab', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated, Literal

from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(title="Tra Đơn")


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Item(Strict):
    weight_kg: Annotated[float, Field(gt=0, le=30)]
    fragile: bool = False


class Quote(Strict):
    depot: Literal["HN", "HUE", "SG"]
    parcels: Annotated[list[Item], Field(min_length=1, max_length=20)]


def fee(item: Item) -> int:
    return 15000 + 3000 * int(item.weight_kg) + (10000 if item.fragile else 0)


@app.post("/quotes")
def quote(wanted: Quote):
    fees = [fee(item) for item in wanted.parcels]
    total = sum(fees)
    if len(fees) >= 5:
        total = total * 90 // 100
    return {"fees": fees, "total": total}
`, 'try_quotes.py': `
#---
import httpx2


def ask(**body):
    answer = httpx2.post("http://127.0.0.1:8000/quotes", json=body)
    result = answer.json()
    if answer.status_code == 422:
        result = [(e["loc"][1:], e["type"]) for e in result["detail"]]
    print(answer.status_code, result)


light, vase = {"weight_kg": 0.4}, {"weight_kg": 3.9, "fragile": True}
ask(depot="HN", parcels=[light, vase])
ask(depot="SG", parcels=[light] * 4 + [{"weight_kg": 1}])
ask(depot="SG", parcels=[light, {"weight_kg": 31, "fragile": "maybe"}])
ask(depot="HUE", parcels=[])
ask(depot="HUE", parcels=[light | {"fee": 0}], discount=90)
` }, lenh: 'uv run try_quotes.py' })] },
  tu: [['body', 'The part of a request after the headers; here JSON.', 'Phần của yêu cầu nằm sau các header; ở đây là JSON.', 'phần thân'], ['BaseModel', 'A class of Pydantic that checks and converts its fields when it is created.', 'Lớp của Pydantic, kiểm và đổi kiểu các trường ngay lúc được tạo.'], ['loc', 'The way to the wrong field: body, address, district.', 'Đường đi tới trường sai: body, address, district.'], ['mass assignment', 'A caller sets fields that he should not decide.', 'Bên gọi đặt được những trường mà họ không có quyền quyết.', 'gán hàng loạt']],
  chot: [['The form holds only what the caller may decide.', 'Tờ khai chỉ có những gì bên gọi được quyết.'], ['`extra="forbid"` for what comes in from strangers.', '`extra="forbid"` cho thứ người lạ gửi vào.'], ['Help with the form, never with the meaning: nothing is rounded or guessed.', 'Giúp về cách viết, không giúp về ý: không làm tròn, không đoán.']],
  nguon: [['FastAPI: Request Body', ['Models, nested models, body and path together.', 'Model, model lồng nhau, phần thân cùng đường dẫn.'], 'https://fastapi.tiangolo.com/tutorial/body/'], ['FastAPI: Query Parameter Models', ['A model for the query, with forbidden extras.', 'Dùng model cho truy vấn, cấm trường thừa.'], 'https://fastapi.tiangolo.com/tutorial/query-param-models/'], ['FastAPI: Strict Content-Type Checking', ['Why JSON without the header is refused.', 'Vì sao JSON thiếu header bị từ chối.'], 'https://fastapi.tiangolo.com/advanced/strict-content-type/']],
  lien: [[['Web Security 3.3', 'Web Security 3.3'], ['Mass assignment, attacked and repaired in Node.js.', 'Gán hàng loạt: tấn công rồi vá, bằng Node.js.'], '/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment']],
});

const B3 = bai({
  so: '1.3', slug: 'fa-1-3-response-model', ten: ['Response models and serialization', 'Response model và serialize dữ liệu'],
  h2: ['What may leave the house', 'Thứ gì được ra khỏi nhà'],
  moTa: 'Đếm xem bao nhiêu ghi chú nội bộ đang lọt ra ngoài; khai kiểu trả về để FastAPI chỉ gửi những trường có tên; danh sách cho phép thắng danh sách cấm khi tháng sau có thêm cột; response_model và chú thích kiểu trả về khác nhau chỗ nào; dữ liệu của chính mình hỏng thì trả 500 chứ không gửi bừa; một trang kết quả dùng lại được cho mọi danh sách.',
  lead: ['A customer writes: “Why does it say in my parcel that I still owe you money?” She has opened the developer tools of her browser. Our route returned the whole row, and in the row stood a note that a colleague had written for a colleague. Nobody has broken in. We have sent it to her.', 'Một khách viết: “Sao trong đơn của tôi ghi là shop đang nợ cước?” Chị ấy vừa mở công cụ lập trình của trình duyệt. Đường của ta trả về cả dòng dữ liệu, và trong dòng đó có một ghi chú mà đồng nghiệp viết cho đồng nghiệp. Chẳng ai đột nhập cả. Chính ta gửi cho chị ấy.'],
  khoi: [
    h('1. How much is leaving', '1. Đang lọt ra bao nhiêu'),
    chay({ id: '1-3-lot', o: '1-3-leak', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI

from world import parcels

app = FastAPI()
PARCELS = parcels()


@app.get("/parcels")
def everything():
    return list(PARCELS.values())
`, 'count_notes.py': `
import httpx2

answer = httpx2.get("http://127.0.0.1:8000/parcels").json()
notes = [p["internal_note"] for p in answer if p.get("internal_note")]
print(len(answer), "parcels,", len(answer[0]), "fields each,", len(notes), "notes")
for note in sorted(set(notes)):
    print(" ", notes.count(note), "x", note)
` }, lenh: 'uv run count_notes.py' }),
    p('Not one line of the web page shows these notes. But what an API sends is what the caller **has**, whether a page draws it or not.', 'Trang web không hiện dòng nào trong số đó. Nhưng API gửi gì thì bên gọi **có** cái đó, trang có vẽ ra hay không cũng vậy.'),
    h('2. Say what goes out', '2. Nói rõ cái gì được ra'),
    p('The return type of the function is a promise. FastAPI keeps it for you: it takes what you return, builds the promised model from it, and sends only that.', 'Kiểu trả về của hàm là một lời hứa. FastAPI giữ lời hộ bạn: nó lấy thứ bạn trả, dựng ra model đã hứa, và chỉ gửi đúng cái đó.'),
    chay({ id: '1-3-loc', o: '1-3-answer', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated, Any, Literal

from fastapi import FastAPI, Query
from pydantic import BaseModel

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


class PublicParcel(BaseModel):
    code: str
    receiver: str
    district: str
    weight_kg: float
    cod: int
    status: Literal["waiting", "on_truck", "delivered", "returned", "lost"]


class Page[T](BaseModel):
    items: list[T]
    total: int
    limit: int
    offset: int


@app.get("/parcels/{code}", response_model=PublicParcel)
def one_parcel(code: str) -> Any:
    return PARCELS[code]


@app.get("/parcels", response_model=Page[PublicParcel])
def find(
    limit: Annotated[int, Query(ge=1, le=50)] = 10,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Any:
    rows = sorted(PARCELS.values(), key=lambda p: p["code"])
    page = rows[offset : offset + limit]
    return {"items": page, "total": len(rows), "limit": limit, "offset": offset}
` }, lenh: ['uv run ask.py /parcels/SM-2001', 'uv run ask.py /parcels limit==2 offset==118'] }),
    p('Fourteen fields go into the function, six come out. The address, the telephone number and the note stay at home. There are two ways to write it:', 'Mười bốn trường đi vào hàm, sáu trường đi ra. Địa chỉ, số điện thoại và ghi chú ở lại nhà. Có hai cách viết:'),
    ul(['`-> PublicParcel`: when your function really returns such an object. Editor and type checker check it as well. Use this whenever you can.', '`-> PublicParcel`: khi hàm thật sự trả về một đối tượng như thế. Trình soạn thảo và công cụ kiểm kiểu cũng kiểm giúp. Dùng được cách này thì cứ dùng.'],
      ['`response_model=PublicParcel` with `-> Any`: when you return something else, here a dictionary or later a row of the database, and FastAPI should build the model. Written as `->`, that would be a lie, and pyright would say so.', '`response_model=PublicParcel` cùng với `-> Any`: khi bạn trả một thứ khác, ở đây là từ điển, sau này là một dòng của cơ sở dữ liệu, và để FastAPI dựng model. Viết bằng `->` thì là nói dối, và pyright sẽ mắng.']),
    p('`Page[T]` is written once and serves every list of the API: `Page[PublicParcel]`, `Page[Driver]`. Three numbers tell the caller where he stands. Pages with `offset` have a known weakness when somebody inserts rows meanwhile; [API Design 3.2](/courses/api-design/learn?lessonSlug=api-3-2-cursor) shows the cure.', '`Page[T]` viết một lần mà dùng cho mọi danh sách của API: `Page[PublicParcel]`, `Page[Driver]`. Ba con số cho bên gọi biết mình đang ở đâu. Phân trang bằng `offset` có một điểm yếu ai cũng biết, khi trong lúc đó có người thêm dòng mới; [API Design 3.2](/courses/api-design/learn?lessonSlug=api-3-2-cursor) chỉ cách chữa.'),
    h('3. A list of what is allowed, not of what is forbidden', '3. Danh sách được phép, không phải danh sách cấm'),
    p('Somebody could also have written: take the note out, send the rest. Then a month passes, and accounting adds a column.', 'Cũng có thể viết: gỡ ghi chú ra, còn lại gửi hết. Rồi một tháng trôi qua, và phòng kế toán thêm một cột.'),
    chay({ id: '1-3-cot-moi', o: '1-3-month', co: ['world.py'], tep: { 'next_month.py': `
from pydantic import BaseModel

from world import parcels

row = parcels()["SM-2001"]


def take_out(row: dict) -> dict:
    return {k: v for k, v in row.items() if k != "internal_note"}


class PublicParcel(BaseModel):
    code: str
    status: str


today = take_out(row)
row["profit"] = 6200  # ⟦the new column of accounting|||cột mới của phòng kế toán⟧
print("taken out:", set(take_out(row)) - set(today))
print("the model:", PublicParcel(**row).model_dump())
` }, lenh: 'uv run next_month.py' }),
    p('With the forbidden list, forgetting means **leaking**. With the model, forgetting means that a field is missing, somebody asks for it, and you decide.', 'Với danh sách cấm, quên nghĩa là **lộ**. Với model, quên nghĩa là thiếu một trường, có người hỏi tới, và bạn quyết định.'),
    h('4. When our own data are broken', '4. Khi dữ liệu của chính ta bị hỏng'),
    p('The promise is also checked against us. Let us damage one row, as a bad import might do:', 'Lời hứa cũng được đem ra kiểm chính ta. Hãy làm hỏng một dòng, như một lần nhập dữ liệu lỗi có thể gây ra:'),
    chay({ id: '1-3-hong', o: '1-3-damage', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Any, Literal

from fastapi import FastAPI
from fastapi.exceptions import ResponseValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from world import parcels

app = FastAPI()
PARCELS = parcels()
PARCELS["SM-2002"]["status"] = "delivred"


class PublicParcel(BaseModel):
    code: str
    status: Literal["waiting", "on_truck", "delivered", "returned", "lost"]


@app.exception_handler(ResponseValidationError)
def our_fault(request, error):
    print("OUR DATA:", request.url.path, error.errors()[0]["loc"])
    return JSONResponse({"detail": "something is wrong on our side"}, 500)


@app.get("/parcels/{code}", response_model=PublicParcel)
def one_parcel(code: str) -> Any:
    return PARCELS[code]
` }, log: true, lenh: ['uv run ask.py /parcels/SM-2002'] }),
    p('Why 500 and not 422? Because the caller has done nothing wrong. They get a short sentence, and we get the place in the log. (Without the handler it works as well: the caller sees `Internal Server Error`, and the log shows a long traceback. Handlers are the topic of the next lesson.) An honest 500 is worth more than a wrong status in ten other programs.', 'Vì sao là 500 mà không phải 422? Vì bên gọi có làm gì sai đâu. Họ nhận một câu ngắn, còn ta có chỗ hỏng trong nhật ký. (Không có trình xử lý thì cũng vẫn vậy: họ thấy `Internal Server Error`, còn nhật ký hiện một vết lỗi dài. Trình xử lý là chuyện của bài sau.) Một số 500 thành thật đáng giá hơn một trạng thái sai nằm trong mười chương trình khác.'),
    bay(['one model for everything', 'một model dùng cho tất cả'], 'It is tempting to use one `Parcel` for the form, for the storage and for the answer. Then `fee` appears in the form and `internal_note` in the answer. Take three small ones: `NewParcel` (what may come in), the row (what we know), `PublicParcel` (what may go out). They look alike today, and they grow apart.', 'Rất muốn dùng một `Parcel` cho cả tờ khai, chỗ lưu và câu trả lời. Khi đó `fee` xuất hiện trong tờ khai, còn `internal_note` xuất hiện trong câu trả lời. Hãy dùng ba model nhỏ: `NewParcel` (cái được vào), dòng dữ liệu (cái ta biết), `PublicParcel` (cái được ra). Hôm nay chúng giống nhau, rồi sẽ khác dần.'),
    kexau('The easiest “attack” of all is reading. Open the network tab, look at the answers, search for words like `note`, `role`, `email`, `password_hash`, `deleted`. The OWASP list for APIs has a place of its own for this: broken object **property** level authorization, number 3 of 2023.\nDefence: a response model for every route, without exception. It can be checked by program: a route whose description says nothing about its answer has none. You will write this check in a moment. (Like `guard.py`, it sees only the routes on the paper.)', 'Kiểu “tấn công” dễ nhất là đọc. Mở thẻ mạng, xem các câu trả lời, tìm những chữ như `note`, `role`, `email`, `password_hash`, `deleted`. Danh sách OWASP dành cho API có hẳn một mục cho chuyện này: phân quyền hỏng ở cấp **thuộc tính** của đối tượng, số 3 của bản 2023.\nCách phòng: đường nào cũng có model trả về, không trừ đường nào. Kiểm được bằng chương trình: đường nào mà bản mô tả không nói gì về câu trả lời thì đường đó chưa có. Lát nữa bạn sẽ viết phép kiểm này. (Cũng như `guard.py`, nó chỉ thấy các đường có trên tờ mô tả.)'),
  ],
  lab: { phut: 40, viec: [
    ['Build `/depots/{depot}/board`, the screen on the wall of a depot: all its parcels that are `waiting` or `on_truck`, sorted by code, as `Page[BoardLine]` (query `limit` 1 to 50, default 3, and `offset`). A line has exactly `code`, `district`, `status`, and `late`: true if `promised` lies before `TODAY`. Everybody in the hall can read this screen, so there must be no name on it.', 'Dựng `/depots/{depot}/board`, màn hình treo tường của một kho: mọi đơn của kho đang `waiting` hoặc `on_truck`, sắp theo mã, dạng `Page[BoardLine]` (truy vấn `limit` từ 1 tới 50, mặc định 3, và `offset`). Một dòng có đúng `code`, `district`, `status`, và `late`: đúng nếu `promised` trước `TODAY`. Ai đứng trong sảnh cũng đọc được màn hình này, nên không được có tên người.'],
    ['Write `check_answers.py`: for every route of `app`, find out whether its description promises a form for the answer 200 (`responses` → `200` → `content` → `application/json` → `schema`; for a route without a model `schema` is `{}`). Print the routes without one. Leave one route without a model to see it work.', 'Viết `check_answers.py`: với mỗi đường của `app`, tìm xem bản mô tả có hứa dạng của câu trả lời 200 không (`responses` → `200` → `content` → `application/json` → `schema`; đường không có model thì `schema` là `{}`). In ra những đường không có. Hãy để một đường không có model để thấy nó hoạt động.'],
  ], dat: ['your board and your check print the same.', 'màn hình và phép kiểm của bạn in ra y như vậy.'],
  giai: [chay({ id: '1-3-lab', o: '1-3-lab', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated, Literal

from fastapi import FastAPI, Query
from pydantic import BaseModel

from world import TODAY, parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


class BoardLine(BaseModel):
    code: str
    district: str
    status: str
    late: bool


class Page[T](BaseModel):
    items: list[T]
    total: int
    limit: int
    offset: int


@app.get("/depots/{depot}/board")
def board(
    depot: Literal["HN", "HUE", "SG"],
    limit: Annotated[int, Query(ge=1, le=50)] = 3,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Page[BoardLine]:
    rows = [
        BoardLine(
            code=p["code"],
            district=p["district"],
            status=p["status"],
            late=p["promised"] < TODAY,
        )
        for p in sorted(PARCELS.values(), key=lambda p: p["code"])
        if p["depot"] == depot and p["status"] in ("waiting", "on_truck")
    ]
    page = rows[offset : offset + limit]
    return Page(items=page, total=len(rows), limit=limit, offset=offset)


@app.get("/hello")
def hello():
    return {"hello": "world"}
`, 'check_answers.py': `
from main import app

for path, methods in app.openapi()["paths"].items():
    for method, about in methods.items():
        content = about["responses"].get("200", {}).get("content", {})
        if not content.get("application/json", {}).get("schema"):
            print("no form for the answer:", method.upper(), path)
` }, lenh: ['uv run ask.py /depots/HUE/board', 'uv run ask.py /depots/HUE/board limit==1 offset==99', 'uv run check_answers.py'] })] },
  tu: [['response model', 'The form of the answer; what is not in it stays at home.', 'Dạng của câu trả lời; thứ gì không có trong đó thì ở lại nhà.'], ['serialization', 'Turning an object into JSON.', 'Biến một đối tượng thành JSON.'], ['allowlist', 'Naming what is permitted; the rest is not.', 'Kể tên thứ được phép; còn lại thì không.', 'danh sách cho phép'], ['generic model', 'A model with a gap that is filled in later: Page[T].', 'Model có một chỗ trống, điền sau: Page[T].', 'model tổng quát']],
  chot: [['What you send, the caller has.', 'Bạn gửi gì thì bên gọi có cái đó.'], ['Three small models: in, inside, out.', 'Ba model nhỏ: vào, bên trong, ra.'], ['Broken data on our side are a 500, not an answer.', 'Dữ liệu của ta hỏng thì là 500, không phải một câu trả lời.']],
  nguon: [['FastAPI: Response Model', ['Return type, response_model and what is filtered.', 'Kiểu trả về, response_model và những gì bị lọc.'], 'https://fastapi.tiangolo.com/tutorial/response-model/'], ['OWASP API3:2023', ['Broken object property level authorization.', 'Phân quyền hỏng ở cấp thuộc tính.'], 'https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/']],
  lien: [[['API Design 2.3', 'API Design 2.3'], ['null or absent, and how to wrap lists.', 'null hay vắng mặt, và bọc danh sách thế nào.'], '/courses/api-design/learn?lessonSlug=api-2-3-envelope']],
});

const B4 = bai({
  so: '1.4', slug: 'fa-1-4-http-status', ten: ['Status codes and raising HTTPException', 'Mã trạng thái HTTP và HTTPException'],
  h2: ['Saying no in a way that a program understands', 'Nói “không” sao cho máy cũng hiểu'],
  moTa: '201 kèm Location, 204 không thân, 409 khi trạng thái không cho phép; `return HTTPException(...)` và thói quen Flask đều ra 200; một dạng lỗi duy nhất cho cả API theo RFC 9457, kể cả 404 của đường không tồn tại; con số 1e999 biến lời từ chối thành lỗi 500; 422 chép lại mật khẩu người dùng vừa gõ; và debug=True trao mã nguồn cho người lạ.',
  lead: ['A shop cancels a parcel. Our API answers 200 and, in the text, “sorry, it is already on the truck”. The program of the shop reads the 200, ticks the order off and pays its customer back. At noon the parcel is delivered. The sentence was right. But nobody reads sentences; programs read the number.', 'Một cửa hàng huỷ đơn. API của ta trả 200, và trong nội dung ghi “rất tiếc, đơn đã lên xe”. Chương trình của cửa hàng đọc số 200, đánh dấu đã huỷ, và hoàn tiền cho khách. Tới trưa thì hàng được giao. Câu chữ thì đúng. Nhưng chẳng ai đọc câu chữ; chương trình đọc con số.'],
  khoi: [
    h('1. Four answers besides 200', '1. Bốn câu trả lời ngoài 200'),
    chay({ id: '1-4-ma', o: '1-4-codes', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


class NewParcel(BaseModel):
    receiver: str
    weight_kg: float


def get_or_404(code: str) -> dict:
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    return PARCELS[code]


@app.post("/parcels", status_code=201)
def send(new: NewParcel, response: Response):
    code = f"SM-{2001 + len(PARCELS)}"
    PARCELS[code] = new.model_dump() | {"code": code, "status": "waiting"}
    response.headers["location"] = f"/parcels/{code}"
    return PARCELS[code]


@app.delete("/parcels/{code}", status_code=204)
def cancel(code: str):
    parcel = get_or_404(code)
    now = parcel["status"]
    if now != "waiting":
        raise HTTPException(409, f"{code} is {now}, too late to cancel")
    parcel["status"] = "cancelled"
` }, lenh: ['uv run ask.py POST /parcels receiver=Lan weight_kg:=2.5', 'uv run ask.py DELETE /parcels/SM-2121', 'uv run ask.py DELETE /parcels/SM-2001', 'uv run ask.py DELETE /parcels/SM-1'] }),
    bang([['Code', 'Mã'], ['We say', 'Ta nói'], ['The program at the other end', 'Chương trình bên kia']],
      ['201', ['created; `location` says where it lies', 'đã tạo; `location` cho biết nó nằm ở đâu'], ['remembers the address', 'nhớ địa chỉ']], ['204', ['done, there is nothing to tell', 'xong, không có gì để kể'], ['does not look for a body', 'không tìm phần thân']], ['409', ['well asked, but the state of things forbids it', 'hỏi đúng cách, nhưng tình trạng hiện giờ không cho phép'], ['looks at the parcel again', 'xem lại đơn hàng']], ['404', ['there is no such thing', 'không có thứ đó'], ['stops asking', 'thôi không hỏi nữa']]),
    p('Which number for which case is a question of design, not of FastAPI; [API Design 1.3](/courses/api-design/learn?lessonSlug=api-1-3-status) goes through all of them. Here it is about how to say it. `status_code=` in the decorator is the number for the good end. For every other end you `raise HTTPException(number, text)`, from any depth: `get_or_404` is called by a route and ends the request by itself.', 'Trường hợp nào dùng số nào là chuyện thiết kế, không phải chuyện của FastAPI; [API Design 1.3](/courses/api-design/learn?lessonSlug=api-1-3-status) đi hết từng số. Ở đây chỉ bàn cách nói ra. `status_code=` trong decorator là con số cho kết thúc tốt đẹp. Mọi kết thúc khác thì `raise HTTPException(số, chữ)`, ở độ sâu nào cũng được: `get_or_404` được một đường gọi tới và tự nó kết thúc yêu cầu.'),
    h('2. Two errors that answer 200', '2. Hai lỗi trả về 200'),
    chay({ id: '1-4-200', o: '1-4-200', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI, HTTPException

app = FastAPI()


@app.get("/returned")
def returned():
    return HTTPException(404, "no parcel SM-1")


@app.get("/from-flask")
def from_flask():
    return {"error": "no parcel SM-1"}, 404
` }, lenh: ['uv run ask.py /returned', 'uv run ask.py /from-flask'] }),
    p('`return` instead of `raise` is one word, and the exception goes out as an ordinary object. The second one is the habit of people who come from Flask: there a pair of body and number means a status; here it is a list with two entries. Both have the right words in the text and the wrong number on top. Our `PublicParcel` from Lesson 1.3 as response model turns both into a loud 500 during your first test, because they lack its fields. (A model in which every field is optional would let them pass.)', '`return` thay cho `raise` chỉ khác một chữ, và ngoại lệ đi ra ngoài như một đối tượng bình thường. Cái thứ hai là thói quen của người từ Flask sang: ở đó một cặp gồm thân và số nghĩa là mã trạng thái; ở đây nó là danh sách hai phần tử. Cả hai đều có đúng chữ trong nội dung và sai con số ở trên đầu. Khai `PublicParcel` của Bài 1.3 làm model trả về thì cả hai thành lỗi 500 to tướng ngay lần thử đầu tiên, vì thiếu các trường của nó. (Model mà trường nào cũng tuỳ chọn thì vẫn cho qua.)'),
    h('3. One form for every refusal', '3. Một dạng cho mọi lời từ chối'),
    p('Until now `detail` is sometimes a text and sometimes a list, depending on who refuses. Whoever writes the web page needs two ways of reading. There is a standard for this, **Problem Details** (RFC 9457), and [API Design 2.1](/courses/api-design/learn?lessonSlug=api-2-1-problem-details) explains its fields. In FastAPI one file is enough:', 'Tới giờ, `detail` lúc là chữ, lúc là danh sách, tuỳ xem ai từ chối. Người viết trang web phải có hai cách đọc. Có một chuẩn cho chuyện này, **Problem Details** (RFC 9457), và [API Design 2.1](/courses/api-design/learn?lessonSlug=api-2-1-problem-details) giải thích các trường. Trong FastAPI, một tệp là đủ:'),
    chay({ id: '1-4-mot-dang', o: '1-4-problems', co: TG, app: 'main:app', tep: { 'problems.py': `
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


def problem(status: int, detail: str, headers=None, **more) -> JSONResponse:
    title = HTTPStatus(status).phrase
    body = {"title": title, "status": status, "detail": detail} | more
    kind = "application/problem+json"
    return JSONResponse(body, status, headers=headers, media_type=kind)


def refused(request: Request, error: HTTPException):
    return problem(error.status_code, error.detail, error.headers)


def bad_form(request: Request, error: RequestValidationError):
    errors = [
        {"field": ".".join(map(str, e["loc"][1:])), "message": e["msg"]}
        for e in error.errors()
    ]
    return problem(422, "some values do not fit", errors=errors)


def install(app: FastAPI) -> None:
    app.add_exception_handler(HTTPException, refused)
    app.add_exception_handler(RequestValidationError, bad_form)
`, 'main.py': `
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

import problems

app = FastAPI(title="Tra Đơn")
problems.install(app)


class NewParcel(BaseModel):
    receiver: str
    weight_kg: float


@app.post("/parcels", status_code=201)
def send(new: NewParcel):
    raise HTTPException(409, "the depot is full")
` }, lenh: ['uv run ask.py POST /parcels receiver=Lan weight_kg:=2.5', 'uv run ask.py POST /parcels weight_kg=heavy', 'uv run ask.py /nothing-here', 'uv run ask.py -v DELETE /parcels'] }),
    p('Look at the import: the `HTTPException` in `problems.py` is the one of **Starlette**, the layer below. The one of FastAPI is a child of it. If you register the child, your own refusals look right, and the 404 of an unknown path and the 405 of a wrong method keep the old form, because Starlette raises those. You usually find out from an angry message by the person who writes the app.', 'Nhìn dòng import: `HTTPException` trong `problems.py` là của **Starlette**, tầng bên dưới. Cái của FastAPI là con của nó. Nếu bạn đăng ký cái con, lời từ chối của chính bạn sẽ đúng dạng, còn 404 của đường lạ và 405 của phương thức sai vẫn giữ dạng cũ, vì hai cái đó do Starlette ném ra. Thường thì bạn biết chuyện này qua một tin nhắn bực bội của người viết ứng dụng.'),
    p('The headers are passed on, too. A 405 without `allow`, or a 401 without `www-authenticate`, is only half an answer.', 'Các header cũng được chuyển tiếp. Một số 405 thiếu `allow`, hay 401 thiếu `www-authenticate`, mới chỉ là nửa câu trả lời.'),
    h('4. The refusal that falls over', '4. Lời từ chối bị ngã'),
    p('Our `bad_form` leaves out `input`, the value that the caller has sent. There are two reasons for that. Here is FastAPI without our file:', '`bad_form` của ta bỏ `input` ra, tức là giá trị mà bên gọi đã gửi. Có hai lý do. Đây là FastAPI khi không có tệp của ta:'),
    chay({ id: '1-4-1e999', o: '1-4-quote', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class Login(BaseModel):
    email: str
    password: Annotated[str, Field(min_length=12)]


class Weight(BaseModel):
    weight_kg: Annotated[float, Field(gt=0, le=30)]


@app.post("/login")
def login(form: Login):
    return "welcome"


@app.post("/weigh")
def weigh(form: Weight):
    return form.weight_kg
`, 'infinity.py': `
import httpx2

HEADERS = {"content-type": "application/json"}
URL = "http://127.0.0.1:8000/weigh"
for text in ('{"weight_kg": 1e3}', '{"weight_kg": 1e999}'):
    answer = httpx2.post(URL, content=text, headers=HEADERS)
    print(text, answer.status_code, answer.text[:60])
` }, lenh: ['uv run ask.py POST /login email=lan@tradon.example password=meo-luoi', 'uv run ask.py POST /weigh weight_kg:=31', 'uv run infinity.py'] }),
    p('First, the password comes back in clear text. From there it lands in the log of the browser, of a proxy, of an error collector. Second, `1e999` is larger than the largest `float`, so Python reads it as infinity. Our limit refuses infinity correctly. Then FastAPI wants to quote the value in its refusal, JSON has no word for infinity, and out of a 422 comes a **500**: one line by a stranger, and your alarm rings at night. Both disappear when the refusal does not quote.', 'Thứ nhất, mật khẩu quay về dưới dạng chữ rõ. Từ đó nó nằm vào nhật ký của trình duyệt, của proxy, của chỗ gom lỗi. Thứ hai, `1e999` lớn hơn số `float` lớn nhất, nên Python đọc nó là vô cực. Giới hạn của ta từ chối vô cực, đúng. Rồi FastAPI muốn trích lại giá trị đó trong lời từ chối, mà JSON không có chữ nào cho vô cực, và thế là từ 422 thành **500**: một dòng của người lạ, và chuông báo động của bạn reo giữa đêm. Lời từ chối không trích lại thì cả hai chuyện đều biến mất.'),
    bay(['catching everything', 'bắt hết mọi lỗi'], '`except Exception: return {"error": "something went wrong"}` in every route looks tidy, and answers 200 to every disaster. Let unexpected errors go up. FastAPI answers 500 without details, and the log keeps the whole story. Catch only what you can say something sensible about.', '`except Exception: return {"error": "something went wrong"}` trong mọi đường trông gọn gàng, và trả 200 cho mọi thảm hoạ. Cứ để lỗi bất ngờ đi lên. FastAPI trả 500 không kèm chi tiết, còn nhật ký giữ nguyên cả câu chuyện. Chỉ bắt lỗi nào mà bạn nói được điều gì có nghĩa về nó.'),
    kexau('Some people switch on `FastAPI(debug=True)` to find an error, and forget it. From then on every 500 sends the caller the whole traceback: paths of files, names of functions, lines of the source. An attacker does not need to find a hole; he only needs any request that makes something fall over, and you have just seen one.\nDefence: never write `debug=True` into the code. In your own terminal you see the traceback anyway. And test the opposite: your practice today sends broken input and looks at whether anything of the inside comes out.', 'Có người bật `FastAPI(debug=True)` để tìm lỗi rồi quên. Từ đó mỗi số 500 gửi cho bên gọi nguyên cả vết lỗi: đường dẫn tệp, tên hàm, từng dòng mã nguồn. Kẻ tấn công không cần tìm lỗ; hắn chỉ cần một yêu cầu bất kỳ làm thứ gì đó ngã, và bạn vừa thấy một cái.\nCách phòng: đừng bao giờ viết `debug=True` vào mã. Trong cửa sổ lệnh của bạn, vết lỗi lúc nào cũng có sẵn. Và hãy thử chiều ngược lại: phần thực hành hôm nay gửi đầu vào hỏng rồi xem có gì bên trong lọt ra không.'),
  ],
  lab: { phut: 45, viec: [
    ['Use `problems.py`. Build `POST /parcels/{code}/status` with the body `{"to": …}`. Allowed steps: `waiting` → `on_truck`; `on_truck` → `delivered` or `returned`; everything else is 409 with the detail `SM-2001 is delivered, cannot become waiting`. An unknown target word is 422, an unknown parcel 404. The good answer is 200 with `{"code": …, "status": …}`.', 'Dùng `problems.py`. Dựng `POST /parcels/{code}/status` với phần thân `{"to": …}`. Bước được phép: `waiting` → `on_truck`; `on_truck` → `delivered` hoặc `returned`; mọi bước khác là 409 với detail là `SM-2001 is delivered, cannot become waiting`. Trạng thái đích lạ là 422, đơn lạ là 404. Câu trả lời tốt là 200 với `{"code": …, "status": …}`.'],
    ['Add to `problems.py` a handler for `Exception` that answers with 500 in the same form, detail `something is wrong on our side`, nothing more. Add a route `/boom` that divides by zero.', 'Thêm vào `problems.py` một trình xử lý cho `Exception`, trả 500 cùng dạng, detail là `something is wrong on our side`, không gì hơn. Thêm đường `/boom` chia cho không.'],
    ['Let `knock.py` run against your server. It knocks nine times, and reports each answer that is not in the common form or that quotes something from the inside.', 'Cho `knock.py` chạy với máy chủ của bạn. Nó gõ cửa chín lần, và báo mỗi câu trả lời không theo dạng chung hoặc trích thứ gì đó từ bên trong.'],
  ], dat: ['nine lines, and no `!!` in them.', 'chín dòng, và không có `!!` nào.'],
  giai: [chay({ id: '1-4-lab', o: '1-4-lab', co: TG, app: 'main:app', tep: { 'problems.py': `
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


def problem(status: int, detail: str, headers=None, **more) -> JSONResponse:
    title = HTTPStatus(status).phrase
    body = {"title": title, "status": status, "detail": detail} | more
    kind = "application/problem+json"
    return JSONResponse(body, status, headers=headers, media_type=kind)


def refused(request: Request, error: HTTPException):
    return problem(error.status_code, error.detail, error.headers)


def bad_form(request: Request, error: RequestValidationError):
    errors = [
        {"field": ".".join(map(str, e["loc"][1:])), "message": e["msg"]}
        for e in error.errors()
    ]
    return problem(422, "some values do not fit", errors=errors)


def our_fault(request: Request, error: Exception):
    return problem(500, "something is wrong on our side")


def install(app: FastAPI) -> None:
    app.add_exception_handler(HTTPException, refused)
    app.add_exception_handler(RequestValidationError, bad_form)
    app.add_exception_handler(Exception, our_fault)
`, 'main.py': `
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

import problems
from world import parcels

app = FastAPI(title="Tra Đơn")
problems.install(app)
PARCELS = parcels()
NEXT = {"waiting": {"on_truck"}, "on_truck": {"delivered", "returned"}}


class Step(BaseModel):
    to: Literal["waiting", "on_truck", "delivered", "returned", "lost"]


@app.post("/parcels/{code}/status")
def move(code: str, step: Step):
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    now = PARCELS[code]["status"]
    if step.to not in NEXT.get(now, set()):
        raise HTTPException(409, f"{code} is {now}, cannot become {step.to}")
    PARCELS[code]["status"] = step.to
    return {"code": code, "status": step.to}


@app.get("/boom")
def boom():
    return 1 / 0
`, 'knock.py': `
#---
import httpx2

HOUSE = httpx2.Client(base_url="http://127.0.0.1:8000")
INSIDE = ("Traceback", ".py", "Error:", "meo-luoi", "ZeroDivision")


def knock(method, path, text=None):
    headers = {"content-type": "application/json"}
    a = HOUSE.request(method, path, content=text, headers=headers)
    say, body = "", {}
    if a.status_code >= 400:
        if a.headers["content-type"] != "application/problem+json":
            say += "  !! other form"
        else:
            body = a.json()
        if any(word in a.text for word in INSIDE):
            say += "  !! shows the inside"
    print(a.status_code, method, path, "|", body.get("detail", "") + say)


knock("POST", "/parcels/SM-2001/status", '{"to": "waiting"}')
knock("POST", "/parcels/SM-2011/status", '{"to": "lost"}')
knock("POST", "/parcels/SM-2001/status", '{"to": "meo-luoi"}')
knock("POST", "/parcels/SM-2001/status", '{"to": 1e999}')
knock("POST", "/parcels/SM-2001/status", "{broken")
knock("POST", "/parcels/SM-1/status", '{"to": "lost"}')
knock("GET", "/nothing-here")
knock("DELETE", "/boom")
knock("GET", "/boom")
` }, lenh: 'uv run knock.py' })] },
  tu: [['Location', 'The header that says where the new thing lies.', 'Header cho biết thứ vừa tạo nằm ở đâu.'], ['409 Conflict', 'The request is fine, the present state is against it.', 'Yêu cầu ổn, tình trạng hiện tại thì không cho.'], ['exception handler', 'A function that turns an exception into an answer.', 'Hàm biến một ngoại lệ thành câu trả lời.', 'trình xử lý ngoại lệ'], ['Problem Details', 'The standard form of an error in JSON, RFC 9457.', 'Dạng chuẩn của một lỗi viết bằng JSON, RFC 9457.']],
  chot: [['Programs read the number, not the sentence.', 'Chương trình đọc con số, không đọc câu chữ.'], ['`raise`, not `return`.', '`raise`, không phải `return`.'], ['A refusal does not quote what was sent.', 'Lời từ chối không trích lại thứ người ta đã gửi.']],
  nguon: [['FastAPI: Handling Errors', ['HTTPException, handlers, and the difference to Starlette.', 'HTTPException, trình xử lý, và khác gì với Starlette.'], 'https://fastapi.tiangolo.com/tutorial/handling-errors/'], ['RFC 9457', ['Problem Details for HTTP APIs.', 'Problem Details cho API dùng HTTP.'], 'https://www.rfc-editor.org/rfc/rfc9457.html']],
});

const B5 = bai({
  so: '1.5', slug: 'fa-1-5-openapi-versioning', ten: ['OpenAPI in practice: the generated docs, API versioning and generating typed clients', 'OpenAPI trong thực tế: tài liệu tự sinh, đánh phiên bản API và sinh client có kiểu'],
  h2: ['The contract that writes itself, and what it keeps quiet about', 'Bản hợp đồng tự viết, và những điều nó giấu'],
  moTa: 'Đọc bản mô tả OpenAPI mà FastAPI sinh ra; nó không biết những lỗi 404, 409 bạn tự ném, nên phải khai; tên thao tác cho dễ dùng; giữ hợp đồng trong Git và để chương trình báo khi có thay đổi làm vỡ bên gọi; chạy /v1 và /v2 cạnh nhau trên cùng một lõi; sinh kiểu TypeScript cho giao diện và thấy nó bắt lỗi.',
  lead: ['Two people work on our service: you, and Minh, who writes the web page in TypeScript. On Monday you rename `cod` to `cash`, because it is clearer. On Tuesday the page shows “undefined đ”. Both of you had done good work. What was missing is a piece of paper between you. FastAPI has been writing it all along; today you start to use it.', 'Có hai người làm Tra Đơn: bạn, và Minh, người viết trang web bằng TypeScript. Thứ hai bạn đổi `cod` thành `cash` cho rõ nghĩa. Thứ ba trang web hiện “undefined đ”. Cả hai đều làm tốt việc của mình. Thiếu là thiếu một tờ giấy nằm giữa hai người. FastAPI vẫn đang viết tờ giấy đó từ đầu tới giờ; hôm nay bạn bắt đầu dùng nó.'],
  khoi: [
    h('1. Reading the paper', '1. Đọc tờ giấy'),
    chay({ id: '1-5-doc', o: '1-5-paper', tep: { 'main.py': `
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field


class Problem(BaseModel):
    title: str
    status: int
    detail: str


class PublicParcel(BaseModel):
    code: Annotated[str, Field(examples=["SM-2001"])]
    status: Literal["waiting", "on_truck", "delivered", "returned", "lost"]
    cod: Annotated[int, Field(description="đồng to collect at the door")]


def short_name(route) -> str:
    return route.name


app = FastAPI(title="Tra Đơn", version="1", generate_unique_id_function=short_name)


@app.get("/parcels/{code}", tags=["parcels"])
def quiet(code: str) -> PublicParcel:
    raise HTTPException(404, f"no parcel {code}")


@app.get(
    "/v1/parcels/{code}",
    tags=["parcels"],
    summary="One parcel by its code",
    responses={404: {"model": Problem, "description": "There is no such parcel"}},
)
def get_parcel(code: str) -> PublicParcel:
    """Shows what the **receiver** may know. No address, no telephone number."""
    raise HTTPException(404, f"no parcel {code}")
`, 'read_paper.py': `
import json

from main import app

paper = app.openapi()
for path, methods in paper["paths"].items():
    about = methods["get"]
    print(path, "|", about["operationId"], "|", about["summary"])
    for number, answer in about["responses"].items():
        print("   ", number, answer["description"])
form = paper["components"]["schemas"]["PublicParcel"]
for field, about in form["properties"].items():
    print(field, json.dumps(about, ensure_ascii=False))
print("required:", form["required"])
` }, lenh: 'uv run read_paper.py' }),
    p('Names, types, limits, allowed words: all of it is taken from your annotations. That is why the paper cannot grow old while the code moves on, the way a written document does. But look at the first route. It can only answer 404, and the paper says: 200 or 422. **FastAPI does not read the inside of your function.** What you raise, you have to declare under `responses`. The caller plans for what is written there, and is surprised by the rest.', 'Tên, kiểu, giới hạn, chữ được phép: tất cả lấy từ chú thích của bạn. Vì thế tờ giấy không cũ đi trong lúc mã thay đổi, như tài liệu viết tay vẫn bị. Nhưng nhìn đường đầu tiên. Nó chỉ biết trả 404, mà giấy ghi: 200 hoặc 422. **FastAPI không đọc bên trong hàm của bạn.** Bạn ném ra cái gì thì phải khai ở `responses`. Bên gọi chuẩn bị cho những gì ghi ở đó, còn lại thì họ bất ngờ.'),
    p('`operationId` is the name that generated programs use for a route. By default it is `get_parcel_v1_parcels__code__get`. The three lines of `short_name` make it `get_parcel`. The price: two functions may then no longer have the same name.', '`operationId` là cái tên mà chương trình được sinh ra dùng để gọi một đường. Mặc định nó là `get_parcel_v1_parcels__code__get`. Ba dòng `short_name` biến nó thành `get_parcel`. Cái giá: từ đó hai hàm không được trùng tên nữa.'),
    h('2. Put the paper into Git', '2. Cho tờ giấy vào Git'),
    p('If the description lies as a file next to the code, then every change of the contract is visible in the review. And a program can say whether it breaks something for the caller. The basic rule from [API Design 4.1](/courses/api-design/learn?lessonSlug=api-4-1-thay-doi): in an **answer** you may add, but not take away or change; in a **question** you may accept more, but not demand more.', 'Khi bản mô tả nằm thành một tệp cạnh mã, mọi thay đổi của hợp đồng đều hiện ra lúc duyệt mã. Và một chương trình có thể nói thay đổi đó có làm vỡ bên gọi không. Luật căn bản lấy từ [API Design 4.1](/courses/api-design/learn?lessonSlug=api-4-1-thay-doi): trong **câu trả lời**, bạn được thêm, không được bớt hay đổi; trong **câu hỏi**, bạn được nhận nhiều hơn, không được đòi nhiều hơn.'),
    chay({ id: '1-5-so', o: '1-5-compare', tep: { 'before.py': `
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class NewParcel(BaseModel):
    receiver: str
    weight_kg: float


class PublicParcel(BaseModel):
    code: str
    cod: int


@app.post("/parcels")
def send(new: NewParcel) -> PublicParcel: ...
`, 'after.py': `
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class NewParcel(BaseModel):
    receiver: str
    weight_kg: float
    phone: str
    gift: bool = False


class PublicParcel(BaseModel):
    code: str
    cash: int


@app.post("/parcels")
def send(new: NewParcel) -> PublicParcel: ...
`, 'compare.py': `
def models(paper: dict) -> dict:
    """⟦all forms on the paper, by name|||mọi dạng dữ liệu trên tờ giấy, theo tên⟧"""
    return paper.get("components", {}).get("schemas", {})


def used(paper: dict) -> tuple[set[str], set[str]]:
    """⟦names of the models in questions and in answers|||tên các model dùng trong câu hỏi và trong câu trả lời⟧"""
    asked, told = set(), set()
    for methods in paper["paths"].values():
        for about in methods.values():
            body = about.get("requestBody", {}).get("content", {})
            good = [a for n, a in about["responses"].items() if n[0] == "2"]
            for where, contents in [(asked, body)] + [
                (told, a.get("content", {})) for a in good
            ]:
                for content in contents.values():
                    ref = content.get("schema", {}).get("$ref", "")
                    where.add(ref.split("/")[-1])
    return asked, told


def breaks(old: dict, new: dict) -> list[str]:
    """⟦three questions: is a route gone, is a field gone, is a field demanded|||ba câu hỏi: mất đường nào, mất trường nào, đòi thêm trường nào⟧"""
    found = []
    for path, methods in old["paths"].items():
        for method in methods.keys() - new["paths"].get(path, {}).keys():
            found.append(f"{method.upper()} {path} is gone")
    asked, told = used(new)
    for name, form in models(new).items():
        was = models(old).get(name)
        if was is None:
            continue
        now, before = form.get("properties", {}), was.get("properties", {})
        if name in told:
            found += [f"{name}.{f} is gone" for f in before if f not in now]
        if name in asked:
            more = set(form.get("required", [])) - set(was.get("required", []))
            found += [f"{name}.{f} is demanded now" for f in sorted(more)]
        for f in before.keys() & now.keys():
            if before[f].get("type") != now[f].get("type"):
                found.append(f"{name}.{f} has another type")
    return found


if __name__ == "__main__":
    import after
    import before

    for line in breaks(before.app.openapi(), after.app.openapi()):
        print("BREAKS:", line)
` }, lenh: 'uv run compare.py' }),
    p('Three things have changed (`phone`, `gift`, and `cod` became `cash`), and two of them break somebody. `gift` has a default, so nobody has to send it. This little program sees the most frequent cases, not all of them (a new limit, a narrower list of words, lists inside lists). For a team there are finished tools, such as `oasdiff`. The point is that it runs by itself before the merge, not which one it is.', 'Có ba thứ thay đổi (`phone`, `gift`, và `cod` thành `cash`), hai trong số đó làm vỡ ai đó. `gift` có giá trị mặc định nên không ai phải gửi. Chương trình nhỏ này thấy được những trường hợp hay gặp nhất, không phải tất cả (giới hạn mới, danh sách chữ bị thu hẹp, danh sách lồng nhau). Cho cả đội thì có công cụ làm sẵn, chẳng hạn `oasdiff`. Điều đáng kể là nó tự chạy trước khi gộp mã, chứ không phải dùng cái nào.'),
    h('3. Two versions, one core', '3. Hai phiên bản, một lõi'),
    p('Sometimes you have to break something: `cod` really is a bad name. Then the old form stays alive next to the new one until nobody uses it any more. In FastAPI that is two routers with two prefixes. What they share lies one drawer down.', 'Có lúc bạn buộc phải làm vỡ: `cod` đúng là cái tên dở. Khi đó dạng cũ vẫn sống cạnh dạng mới cho tới khi không còn ai dùng. Trong FastAPI, đó là hai router với hai tiền tố. Phần dùng chung nằm ở ngăn dưới.'),
    chay({ id: '1-5-hai', o: '1-5-versions', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import APIRouter, FastAPI, HTTPException, Response
from pydantic import BaseModel

from world import parcels

PARCELS = parcels()


def look_up(code: str) -> dict:  # ⟦the core: knows no version|||phần lõi: không biết phiên bản nào⟧
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    return PARCELS[code]


class ParcelV1(BaseModel):
    code: str
    cod: int


class Money(BaseModel):
    amount: int
    currency: str = "VND"


class ParcelV2(BaseModel):
    code: str
    cash_on_delivery: Money


v1 = APIRouter(prefix="/v1", tags=["v1"], deprecated=True)
v2 = APIRouter(prefix="/v2", tags=["v2"])


@v1.get("/parcels/{code}")
def get_parcel_v1(code: str, response: Response) -> ParcelV1:
    response.headers["link"] = f'</v2/parcels/{code}>; rel="successor-version"'
    row = look_up(code)
    return ParcelV1(code=code, cod=row["cod"])


@v2.get("/parcels/{code}")
def get_parcel_v2(code: str) -> ParcelV2:
    row = look_up(code)
    return ParcelV2(code=code, cash_on_delivery=Money(amount=row["cod"]))


app = FastAPI(title="Tra Đơn")
app.include_router(v1)
app.include_router(v2)
` }, lenh: ['uv run ask.py -v /v1/parcels/SM-2001', 'uv run ask.py /v2/parcels/SM-2001'] }),
    p('`deprecated=True` strikes the old routes through in `/docs`. It does not switch anything off and it does not tell any program. For that there are headers with a date, and above all you have to know who still calls; [API Design 4.3](/courses/api-design/learn?lessonSlug=api-4-3-deprecation) is about that part.', '`deprecated=True` gạch ngang các đường cũ trong `/docs`. Nó không tắt gì cả, cũng không báo cho chương trình nào. Muốn vậy thì có các header kèm ngày tháng, và trên hết bạn phải biết ai còn đang gọi; [API Design 4.3](/courses/api-design/learn?lessonSlug=api-4-3-deprecation) nói về phần đó.'),
    h('4. Types for Minh', '4. Kiểu dữ liệu cho Minh'),
    p('From the paper one can generate a program part for the other side. For TypeScript this takes one command. (You need Node.js for it; if you have none, just read along.)', 'Từ tờ giấy, có thể sinh ra một phần chương trình cho phía bên kia. Với TypeScript thì chỉ một lệnh. (Cần có Node.js; chưa có thì cứ đọc theo.)'),
    chay({ id: '1-5-ts', o: '1-5-types', motLan: true, tep: { 'main.py': `
from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel


class PublicParcel(BaseModel):
    code: str
    status: Literal["waiting", "on_truck", "delivered", "returned", "lost"]
    cash: int


def short_name(route) -> str:
    return route.name


app = FastAPI(title="Tra Đơn", generate_unique_id_function=short_name)


@app.get("/parcels/{code}")
def get_parcel(code: str) -> PublicParcel: ...
`, 'save_paper.py': `
import json
from pathlib import Path

from main import app

text = json.dumps(app.openapi(), indent=2, ensure_ascii=False)
Path("openapi.json").write_text(text + "\\n", encoding="utf-8")
`, 'page.ts': `
import type { components } from "./api";

type Parcel = components["schemas"]["PublicParcel"];

export const line = (p: Parcel) => p.code + ": " + p.cod + " đ";
`, 'show.py': `
text = open("api.d.ts", encoding="utf-8").read()
start = text.index("PublicParcel: {")
print("        " + text[start : text.index("};", start) + 2])
` }, lenh: ['uv run save_paper.py', 'npx --yes openapi-typescript@7.13.0 openapi.json -o api.d.ts', 'uv run show.py', 'npx --yes -p typescript@5.9.3 tsc --noEmit --strict page.ts'] }),
    p('`show.py` only prints the piece of `api.d.ts` that belongs to our model. Minh’s page still says `p.cod`. Now his computer tells him so on Monday, before anybody opens the page. (The guess at the end is wrong; the line and the word are right.) Nobody had to send a message. This is what the short name of part 1 was for as well: in `api.d.ts` the route is called `operations["get_parcel"]`, and his editor offers that name.', '`show.py` chỉ in ra mẩu của `api.d.ts` ứng với model của ta. Trang của Minh vẫn viết `p.cod`. Giờ máy của Minh báo ngay từ thứ hai, trước khi có ai mở trang. (Câu đoán ở cuối thì sai; dòng và chữ bị lỗi thì đúng.) Không ai phải nhắn tin. Cái tên ngắn ở mục 1 cũng để làm việc này: trong `api.d.ts`, đường này là `operations["get_parcel"]`, và trình soạn thảo của Minh gợi ý đúng tên đó.'),
    bay(['the paper promises, nobody checks', 'giấy hứa, không ai kiểm'], 'A route with a response model keeps its word, because FastAPI builds the answer from it. A `JSONResponse` that you return yourself goes past all of that, whatever is written on the paper. That holds for the error handlers of Lesson 1.4, too: declare `Problem` under `responses`, and test it (Chapter 9).', 'Đường có model trả về thì giữ lời, vì FastAPI dựng câu trả lời từ model đó. Còn `JSONResponse` do bạn tự trả thì đi vòng qua tất cả, giấy ghi gì cũng mặc. Các trình xử lý lỗi ở Bài 1.4 cũng vậy: hãy khai `Problem` ở `responses`, và viết test cho nó (Chương 9).'),
    kexau('For an attacker `/openapi.json` is the map of the house: every door, every field, every limit, also the ones for the staff. Should one hide it? For an API that only your own page uses, yes, it costs nothing (Lesson 0.2). But do not rest on it. The addresses are in the JavaScript of the page anyway, and `/v1` stays reachable when nobody remembers it.\nDefence: every door locks by itself, whether it is on the map or not (Chapter 5). And use the map yourself: the list of all routes is the list of what has to be tested. Forgotten old versions have a place of their own in the OWASP list, API9: improper inventory management.', 'Với kẻ tấn công, `/openapi.json` là bản đồ ngôi nhà: mọi cánh cửa, mọi trường, mọi giới hạn, kể cả phần dành cho nhân viên. Có nên giấu không? API chỉ để trang của chính bạn dùng thì nên, chẳng tốn gì (Bài 0.2). Nhưng đừng yên tâm vì thế. Các địa chỉ đằng nào cũng nằm trong JavaScript của trang, còn `/v1` thì vẫn mở được dù chẳng ai nhớ tới.\nCách phòng: cửa nào tự khoá cửa đó, có trên bản đồ hay không cũng vậy (Chương 5). Và hãy tự dùng tấm bản đồ: danh sách mọi đường chính là danh sách những thứ phải thử. Phiên bản cũ bị bỏ quên có hẳn một mục trong danh sách OWASP, API9: quản lý danh mục không đúng cách.'),
  ],
  lab: { phut: 45, viec: [
    ['Take `compare.py` and extend it: it also has to find when a **query parameter** has become required, and when an allowed word has disappeared from an `enum` in a **question**. A word that has been added to a question is harmless.', 'Lấy `compare.py` và mở rộng: nó còn phải tìm ra khi một **tham số truy vấn** thành bắt buộc, và khi một chữ được phép biến mất khỏi `enum` trong **câu hỏi**. Chữ được thêm vào câu hỏi thì vô hại.'],
    ['Let `try_compare.py` run. The papers in it are written by hand and as short as possible.', 'Cho `try_compare.py` chạy. Các tờ giấy trong đó viết tay và ngắn hết mức.'],
    ['Think: a new word in the `enum` of an **answer** is not found by us. Is it harmless?', 'Nghĩ thử: thêm một chữ vào `enum` của **câu trả lời** thì phép kiểm của ta không báo. Vậy có vô hại không?'],
  ], dat: ['your output is the one below. (On the third question: no. A program that knows five states meets a sixth. [API Design 4.4](/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong) has the way out.)', 'kết quả của bạn giống bên dưới. (Về câu thứ ba: không. Chương trình chỉ biết năm trạng thái mà gặp cái thứ sáu. Lối ra có ở [API Design 4.4](/courses/api-design/learn?lessonSlug=api-4-4-app-di-dong).)'],
  giai: [chay({ id: '1-5-lab', o: '1-5-compare', tep: { 'better_compare.py': `
def parameters(paper: dict) -> dict:
    return {
        (method.upper(), path, p["name"]): p
        for path, methods in paper["paths"].items()
        for method, about in methods.items()
        for p in about.get("parameters", [])
        if p["in"] == "query"
    }


def breaks_in_query(old: dict, new: dict) -> list[str]:
    found, before = [], parameters(old)
    for key, now in parameters(new).items():
        method, path, name = key
        was = before.get(key, {})
        where = f"{method} {path} ?{name}"
        if now.get("required") and not was.get("required"):
            found.append(f"{where} is demanded now")
        words, had = (set(p.get("schema", {}).get("enum", [])) for p in (now, was))
        if words and had - words:
            found.append(f"{where} refuses {', '.join(sorted(had - words))}")
        elif words and was and not had:
            found.append(f"{where} takes only certain words now")
    return found
`, 'try_compare.py': `
#---
from better_compare import breaks_in_query


def paper(*parameters):
    return {"paths": {"/parcels": {"get": {"parameters": list(parameters)}}}}


def query(name, required=False, **schema):
    about = {"name": name, "in": "query", "schema": schema}
    return about | {"required": required}


old = paper(query("limit"), query("depot", enum=["HN", "HUE", "SG"]), query("q"))
for title, new in {
    "nothing": old,
    "a new one, optional": paper(*old["paths"]["/parcels"]["get"]["parameters"],
                                 query("late")),
    "a new one, required": paper(query("limit"), query("shop", True)),
    "limit required": paper(query("limit", True)),
    "Huế closed": paper(query("depot", enum=["HN", "SG"])),
    "Đà Nẵng opened": paper(query("depot", enum=["HN", "HUE", "SG", "DN"])),
    "q with two words": paper(query("q", enum=["late", "lost"])),
}.items():
    print(f"{title:<22}", breaks_in_query(old, new) or "fine")
` }, lenh: 'uv run try_compare.py' })] },
  tu: [['OpenAPI', 'A standard for describing an HTTP API as one JSON file.', 'Chuẩn mô tả một API HTTP bằng một tệp JSON.'], ['operationId', 'The name of a route for generated programs.', 'Tên của một đường, dành cho chương trình được sinh ra.'], ['breaking change', 'A change after which an old caller no longer works.', 'Thay đổi khiến bên gọi cũ không chạy được nữa.', 'thay đổi phá vỡ'], ['deprecated', 'Still there, but on its way out.', 'Vẫn còn, nhưng sắp bỏ.', 'sắp khai tử']],
  chot: [['The paper knows your annotations, not the inside of your functions.', 'Tờ giấy biết chú thích của bạn, không biết bên trong hàm.'], ['Compare the contract before you merge.', 'So hợp đồng trước khi gộp mã.'], ['Two versions are two thin routers over one core.', 'Hai phiên bản là hai router mỏng trên cùng một lõi.']],
  nguon: [['FastAPI: Additional Responses', ['Declaring 404 and friends.', 'Khai báo 404 và các bạn của nó.'], 'https://fastapi.tiangolo.com/advanced/additional-responses/'], ['FastAPI: Generating SDKs', ['Clients from OpenAPI, operation names.', 'Sinh client từ OpenAPI, tên thao tác.'], 'https://fastapi.tiangolo.com/advanced/generate-clients/'], ['openapi-typescript', ['The generator used here.', 'Công cụ sinh dùng ở đây.'], 'https://openapi-ts.dev/introduction'], ['OWASP API9:2023', ['Improper inventory management.', 'Quản lý danh mục không đúng cách.'], 'https://owasp.org/API-Security/editions/2023/en/0xa9-improper-inventory-management/']],
  lien: [[['API Design 7.1', 'API Design 7.1'], ['Writing an OpenAPI file by hand.', 'Tự tay viết một tệp OpenAPI.'], '/courses/api-design/learn?lessonSlug=api-7-1-openapi']],
});

export default [B1, B2, B3, B4, B5];
