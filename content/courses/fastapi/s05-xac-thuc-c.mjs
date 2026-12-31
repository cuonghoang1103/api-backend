/** Chương 5, Bài 5.5: BOLA. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, SQLAlchemy 2.1.10, PostgreSQL 18. */
import { bai, h, p, ul, bang, bay, kexau, chay } from './_chung.mjs';

const KHO = ['world.py', 'pg.py', 'stock.py'];
const HOI = [...KHO, 'ask.py', 'login.py'];

const HOLEY = `
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict

from entrance import router
from gate import Me
from store import Db, Parcel

app = FastAPI(title="Tra Đơn, with holes")
app.include_router(router)


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: str | None = None
    cod: int | None = None


@app.get("/parcels/{code}")
def show(code: str, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    return parcel


@app.patch("/parcels/{code}")
def change(code: str, form: Change, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    for name, value in form.model_dump(exclude_unset=True).items():
        setattr(parcel, name, value)
    db.commit()
    return {"code": code, "status": parcel.status, "cod": parcel.cod}
`;
export const VISIBLE = `
from typing import Annotated

from fastapi import Depends, HTTPException
from sqlalchemy import Select, false, select

from gate import Me, Visitor
from store import Db, Parcel


def visible(me: Visitor) -> Select[tuple[Parcel]]:
    query = select(Parcel)
    match me.role:
        case "manager":
            return query
        case "dispatcher":
            return query.where(Parcel.depot == me.depot)
        case "driver":
            return query.where(Parcel.driver == me.id)
        case "customer":
            return query.where(Parcel.sender == me.id)
    return query.where(false())  # ⟦an unknown role sees nothing|||vai trò lạ thì không thấy gì⟧


def get_parcel(code: str, me: Me, db: Db) -> Parcel:
    parcel = db.scalar(visible(me).where(Parcel.code == code))
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    return parcel


MyParcel = Annotated[Parcel, Depends(get_parcel)]
`;
export const MAIN_5 = `
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict

from entrance import router
from gate import Me, Visitor
from store import Db, Parcel
from visible import MyParcel, visible

app = FastAPI(title="Tra Đơn")
app.include_router(router)

BASE = ("code", "receiver", "address", "status", "cod")
SHOWN = {
    "customer": (*BASE, "fee"),
    "driver": (*BASE, "internal_note"),
    "dispatcher": (*BASE, "fee", "driver", "internal_note"),
    "manager": (*BASE, "fee", "driver", "sender", "internal_note"),
}
CHANGES = {
    "driver": {"status"}, "dispatcher": {"status"}, "manager": {"status", "cod"}
}


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: str | None = None
    cod: int | None = None


def view(parcel: Parcel, me: Visitor) -> dict:
    return {name: getattr(parcel, name) for name in SHOWN[me.role]}


@app.get("/parcels")
def every(me: Me, db: Db):
    return [view(one, me) for one in db.scalars(visible(me).order_by(Parcel.code))]


@app.get("/parcels/{code}")
def show(parcel: MyParcel, me: Me):
    return view(parcel, me)


@app.patch("/parcels/{code}")
def change(form: Change, parcel: MyParcel, me: Me, db: Db):
    wishes = form.model_dump(exclude_unset=True)
    if extra := set(wishes) - CHANGES.get(me.role, set()):
        raise HTTPException(403, f"not yours to change: {', '.join(sorted(extra))}")
    for name, value in wishes.items():
        setattr(parcel, name, value)
    db.commit()
    return view(parcel, me)
`;
const HOLES = `
from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select

from gate import Me
from store import Db, Parcel, Person

router = APIRouter()


@router.get("/people/{number}/parcels")
def of_person(number: str, me: Me, db: Db) -> list[str]:
    query = select(Parcel.code).where(Parcel.sender == number)
    return db.scalars(query.order_by(Parcel.code)).all()


@router.get("/takings")
def takings(depot: str, me: Me, db: Db) -> int:
    if me.role not in ("dispatcher", "manager"):
        raise HTTPException(403, "not for you")
    query = select(func.sum(Parcel.fee)).where(Parcel.depot == depot)
    return db.scalar(query)


@router.put("/parcels/{code}/driver/{driver}")
def give(code: str, driver: str, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    if me.role != "dispatcher" or parcel.depot != me.depot:
        raise HTTPException(403, f"{code} is in {parcel.depot}, you are not")
    if db.get(Person, driver) is None:
        raise HTTPException(422, "no such driver")
    parcel.driver = driver
    db.commit()
    return {"code": code, "driver": driver}


@router.delete("/parcels/{code}", status_code=204)
def cancel(code: str, me: Me, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None or parcel.status != "waiting":
        raise HTTPException(404, "no such parcel")
    if me.role == "customer" and parcel.sender != me.id:
        raise HTTPException(404, "no such parcel")
    db.delete(parcel)
    db.commit()
`;
const TRY = `
#---
import start  # noqa: F401
from fastapi.testclient import TestClient

from holes import router
from main import app
from tokens import write

app.include_router(router)
client = TestClient(app)
bad = 0


def ask(who: str, method: str, path: str, want: int, why: str) -> None:
    global bad
    headers = {"Authorization": f"Bearer {write(who)}"}
    answer = client.request(method, path, headers=headers)
    fine = answer.status_code == want
    bad += not fine
    mark = "ok   " if fine else "WRONG"
    print(f"{mark} {who} {method} {path}: {answer.status_code}   {why}")


ask("C02", "GET", "/people/C02/parcels", 200, "one's own")
ask("Q01", "GET", "/people/C02/parcels", 200, "the manager")
ask("C09", "GET", "/people/C02/parcels", 404, "a neighbour")
ask("D01", "GET", "/people/C02/parcels", 404, "a driver")
ask("P01", "GET", "/takings?depot=HN", 200, "one's own depot")
ask("P01", "GET", "/takings?depot=SG", 403, "another depot")
ask("Q01", "GET", "/takings?depot=SG", 200, "the manager")
ask("P01", "PUT", "/parcels/SM-2052/driver/D04", 200, "both from HN")
ask("P01", "PUT", "/parcels/SM-2052/driver/D03", 422, "a driver from SG")
ask("P01", "PUT", "/parcels/SM-2052/driver/C09", 422, "not a driver")
ask("P02", "PUT", "/parcels/SM-2052/driver/D02", 404, "a parcel from HN")
ask("C10", "PUT", "/parcels/SM-2006/driver/D04", 403, "own parcel, wrong role")
ask("D06", "DELETE", "/parcels/SM-2006", 404, "a driver without it")
ask("P01", "DELETE", "/parcels/SM-2006", 404, "a parcel from SG")
ask("C09", "DELETE", "/parcels/SM-2006", 404, "a neighbour")
ask("C10", "DELETE", "/parcels/SM-2006", 204, "one's own")
print("wrong:", bad)
`;

const B5 = bai({
  so: '5.5', slug: 'fa-5-5-bola-idor', ten: ['Broken object-level authorization (BOLA/IDOR): the most common API vulnerability', 'Lỗi phân quyền cấp đối tượng (BOLA/IDOR): lỗ hổng API phổ biến nhất'],
  h2: ['The right key, the wrong room', 'Đúng chìa, sai phòng'],
  moTa: 'Đăng nhập đàng hoàng rồi đổi một con số trên đường dẫn: đọc được ghi chú nội bộ về tiệm hàng xóm, và một tài xế sửa tiền thu hộ của mình về 0; luật ai thấy đơn nào nằm ngay trong câu truy vấn, một chỗ cho mọi đường; quyền theo từng trường; một bảng ma trận tám vai thử mọi đường lấy từ OpenAPI; và một tệp có sẵn lỗ để vá.',
  lead: ['Everybody is logged in now, everybody has a role, no door stands open. And still the owner of “Đồ da Thợ Hai” can read tonight what we write internally about the shop next door. They need no tool for it. They change one digit in the address. This is the most common serious mistake in APIs, number 1 on the OWASP list, and no library protects you from it, because no library knows whose parcel that is.', 'Giờ ai cũng đã đăng nhập, ai cũng có vai trò, không cửa nào để ngỏ. Vậy mà tối nay chủ tiệm “Đồ da Thợ Hai” vẫn đọc được điều ta ghi nội bộ về tiệm bên cạnh. Chẳng cần công cụ gì. Họ sửa một chữ số trên đường dẫn. Đây là lỗi nặng thường gặp nhất trong API, đứng số 1 trong danh sách của OWASP, và không thư viện nào che cho bạn, vì không thư viện nào biết đơn đó là của ai.'],
  khoi: [
    h('1. Change one digit', '1. Sửa một chữ số'),
    p('`holey.py` in the folder `5-gate` is an API as one writes it on a good day: login, letter, lookup, 404. Two people try it out. `C10` is the leather shop, `D02` a driver from Hue; the parcel `SM-2052` belongs to neither of them:', '`holey.py` trong thư mục `5-gate` là một API như ta vẫn viết vào một ngày đẹp trời: đăng nhập, thư, tra cứu, 404. Hai người thử nó. `C10` là tiệm đồ da, `D02` là tài xế ở Huế; đơn `SM-2052` không thuộc về ai trong hai người:'),
    chay({ id: '5-5-lo', o: '5-gate', co: HOI, app: 'holey:app', tep: { 'holey.py': HOLEY }, lenh: ['uv run start.py', 'uv run login.py C10 /parcels/SM-2052', 'uv run login.py D02 PATCH /parcels/SM-2052 cod=0'] }),
    p('Three things went wrong, and they have names:', 'Có ba chuyện sai, và chúng có tên:'),
    ul(['**The wrong object** (Broken Object Level Authorization, BOLA; the older name is IDOR). C10 may read parcels, but not **this one**.', '**Sai món đồ** (Broken Object Level Authorization, BOLA; tên cũ là IDOR). C10 được đọc đơn, nhưng không phải **đơn này**.'],
      ['**The wrong field, reading.** `return parcel` sends every column. `internal_note` is not meant even for the owner of the parcel; and tomorrow somebody adds a column.', '**Sai trường, khi đọc.** `return parcel` gửi đi mọi cột. `internal_note` thì ngay cả chủ đơn cũng không được xem; mà ngày mai lại có người thêm một cột nữa.'],
      ['**The wrong field, writing.** A driver may report a status. The money they are supposed to collect should not be theirs to change. D02 has just turned 120,000 VND into nothing.', '**Sai trường, khi ghi.** Tài xế được báo trạng thái. Số tiền họ phải thu thì không phải của họ mà sửa. D02 vừa biến 120.000 đồng thành số 0.']),
    h('2. Put the rule into the question', '2. Đặt luật vào ngay trong câu hỏi'),
    p('One could write an `if` into each route. With thirty routes one of them will be forgotten; and with lists an `if` does not help at all. Better: one function that says **which parcels exist at all for this person**. Every route starts from there.', 'Có thể viết một câu `if` vào từng đường. Có ba mươi đường thì thế nào cũng quên một; còn với danh sách thì `if` chẳng giúp được gì. Cách tốt hơn: một hàm nói **với người này thì có những đơn nào**. Đường nào cũng bắt đầu từ đó.'),
    chay({ id: '5-5-va', o: '5-gate', co: HOI, app: 'main:app', tep: { 'visible.py': VISIBLE, 'main.py': MAIN_5 }, lenh: ['uv run start.py', 'uv run login.py C10 /parcels/SM-2052', 'uv run login.py C09 /parcels/SM-2052', 'uv run login.py D02 PATCH /parcels/SM-2052 cod=0', 'uv run login.py D07 PATCH /parcels/SM-2052 cod=0', 'uv run login.py D07 PATCH /parcels/SM-2052 status=delivered'] }),
    ul(['**404, not 403, for somebody else’s parcel.** A 403 would say: this parcel exists. The question to the database finds nothing, so the honest answer is the same as for a number that has never been given out.', '**404 chứ không phải 403 với đơn của người khác.** Trả 403 tức là nói: đơn này có thật. Câu hỏi gửi xuống cơ sở dữ liệu không tìm thấy gì, nên câu trả lời đúng cũng y như với một mã chưa từng được cấp.'],
      ['**403 for one’s own parcel, wrong field.** Here there is nothing left to hide: D07 sees the parcel. So the answer says what is not allowed.', '**403 với đơn của mình nhưng sai trường.** Ở đây không còn gì để giấu: D07 nhìn thấy đơn đó. Vậy câu trả lời nói rõ điều không được phép.'],
      ['**`SHOWN` lists what may go out**, not what must stay in. A new column is invisible until somebody writes its name there. A list of forbidden fields works the other way round and is wrong on the day after the next migration.', '**`SHOWN` liệt kê thứ được đưa ra**, không phải thứ phải giữ lại. Cột mới thì vô hình cho tới khi có người ghi tên nó vào đó. Danh sách trường cấm thì ngược lại, và sẽ sai ngay hôm sau lần migration kế tiếp.']),
    bay(['the check after the lookup', 'kiểm sau khi đã tra'], '`parcel = db.get(…)` and then `if parcel.sender != me.id` is correct as long as nobody forgets the second line, and nobody writes `403, f"belongs to {parcel.sender}"`. With `visible(me).where(…)` the foreign parcel never gets into the program. What is not there cannot be leaked by a log line, an error text or a colleague in a hurry.', 'Viết `parcel = db.get(…)` rồi `if parcel.sender != me.id` thì vẫn đúng, miễn là không ai quên dòng thứ hai, và không ai viết `403, f"của {parcel.sender}"`. Với `visible(me).where(…)`, đơn của người khác không bao giờ vào tới chương trình. Thứ không có ở đó thì không dòng nhật ký, câu báo lỗi hay đồng nghiệp vội vàng nào làm lộ được.'),
    h('3. Eight people rattle at every door', '3. Tám người đi lay từng cánh cửa'),
    p('Reading code does not find a forgotten check, because something that is missing does not catch the eye. But a machine can try. `matrix.py` takes every route with `{code}` out of the contract of the app, sends eight people to one and the same parcel and writes down who gets in. Which of them belong there we write by hand, once:', 'Đọc mã không tìm ra phép kiểm bị quên, vì thứ bị thiếu thì không đập vào mắt. Nhưng máy thì thử được. `matrix.py` lấy mọi đường có `{code}` từ bản hợp đồng của ứng dụng, cho tám người đến cùng một đơn hàng, rồi ghi lại ai vào được. Còn ai thuộc về chỗ đó thì ta viết tay, một lần:'),
    chay({ id: '5-5-ma-tran', o: '5-gate', co: KHO, tep: { 'matrix.py': `
import sys
from importlib import import_module

import start  # noqa: F401
from fastapi.testclient import TestClient

from tokens import write

CODE = "SM-2052"  # ⟦sent by C09, depot HN, driver D07|||C09 gửi, kho HN, tài xế D07⟧
BELONG = {"C09", "D07", "P01", "Q01"}
PEOPLE = ["C09", "C10", "D07", "D02", "P01", "P02", "Q01", "nobody"]

app = import_module(sys.argv[1]).app
client = TestClient(app)
holes = 0
print(f"{'':<24}" + "".join(f"{who:<8}" for who in PEOPLE))
for path, ways in app.openapi()["paths"].items():
    for method in ways:
        if "{code}" not in path:
            continue
        line = f"{method.upper()} {path}".ljust(24)
        for who in PEOPLE:
            headers = {"Authorization": f"Bearer {write(who)}"}
            url = path.replace("{code}", CODE)
            answer = client.request(
                method, url, json={}, headers=headers if who != "nobody" else {}
            )
            wrong = answer.is_success and who not in BELONG
            holes += wrong
            line += f"{answer.status_code}{'!' if wrong else ''}".ljust(8)
        print(line)
print("holes:", holes)
` }, lenh: ['uv run matrix.py holey', 'uv run matrix.py main'] }),
    p('Each `!` is a stranger who got in. The body is only `{}` on purpose, so that the routes change nothing. In a project this belongs into the tests with `assert holes == 0`, and since the routes come from the contract, a route added tomorrow is tested tomorrow, without anybody thinking of it.', 'Mỗi dấu `!` là một người lạ lọt vào. Phần thân cố ý chỉ là `{}`, để các đường không thay đổi gì. Trong dự án thì chỗ của nó là trong bộ test với `assert holes == 0`, và vì các đường lấy từ hợp đồng, một đường thêm vào ngày mai thì ngày mai cũng bị thử, chẳng cần ai nhớ ra.'),
    kexau('Attackers do exactly what the matrix does. They open two accounts, note all addresses the page calls, and swap the numbers. With codes that count upwards (`SM-2001`, `SM-2002`…) a loop is enough to fetch everything. They also look where the number does not stand in the path: in the body, in a filter `?sender=C09`, in a file name, in an export.\nDefence: `visible(me)` in front of **every** query, lists and exports as well; ids from the body are looked up by the same rule as ids from the path. Long random ids (UUID) make guessing harder, but they get passed on, stand in logs and links; they are an extra, never the check. And a limit on tempo (Lesson 8.4) plus an eye on accounts with many 404s catches the loop.', 'Kẻ xấu làm đúng điều cái ma trận làm. Chúng mở hai tài khoản, ghi lại mọi địa chỉ mà trang web gọi, rồi tráo các mã số. Với mã đếm tăng dần (`SM-2001`, `SM-2002`…) thì một vòng lặp là lấy được tất cả. Chúng còn tìm cả những chỗ mã số không nằm trên đường dẫn: trong phần thân, trong bộ lọc `?sender=C09`, trong tên tệp, trong bản xuất dữ liệu.\nCách phòng: `visible(me)` đứng trước **mọi** câu truy vấn, kể cả danh sách và bản xuất; mã lấy từ phần thân cũng tra theo đúng luật như mã trên đường dẫn. Mã ngẫu nhiên dài (UUID) thì khó đoán hơn, nhưng chúng được chuyển tay, nằm trong nhật ký và liên kết; chúng là phần thêm, không bao giờ thay cho phép kiểm. Và giới hạn nhịp độ (Bài 8.4) cộng với việc để mắt tới tài khoản gặp nhiều 404 sẽ bắt được vòng lặp đó.'),
    h('4. A file from a colleague', '4. Tệp của một đồng nghiệp'),
    p('This one is for you to repair. Every route has some check, and it looks careful. The test sends sixteen requests; half of the answers are wrong:', 'Tệp này dành cho bạn sửa. Đường nào cũng có kiểm gì đó, trông cũng cẩn thận. Bài test gửi mười sáu yêu cầu; một nửa số câu trả lời là sai:'),
    chay({ id: '5-5-tep', o: '5-gate', co: KHO, tep: { 'holes.py': HOLES, 'try_holes.py': TRY.replace('\n#---', '') }, lenh: 'uv run try_holes.py' }),
  ],
  lab: { phut: 45, viec: [
    ['Repair `holes.py` until the test prints `wrong: 0`. Use `visible` and `MyParcel`; do not touch the test.', 'Sửa `holes.py` cho tới khi bài test in `wrong: 0`. Dùng `visible` và `MyParcel`; không đụng vào bài test.'],
    ['Somebody else’s person or parcel: 404. One’s own, but the wrong role: 403. A driver who does not fit: 422, one and the same text for “does not exist”, “is not a driver” and “belongs to another depot”.', 'Người hay đơn của người khác: 404. Của mình nhưng sai vai trò: 403. Tài xế không hợp: 422, dùng chung một câu cho “không tồn tại”, “không phải tài xế” và “thuộc kho khác”.'],
    ['Then look for a hole the test does **not** see: what may a driver do with a parcel of their own that is still `waiting`? Decide, and write the rule down in the code.', 'Sau đó tìm một lỗ mà bài test **không** thấy: tài xế được làm gì với đơn của chính họ khi nó còn `waiting`? Hãy tự quyết định, rồi ghi luật đó vào mã.'],
  ], dat: ['the test prints `wrong: 0`.', 'bài test in `wrong: 0`.'],
  giai: [p('For the third task: here only customers, dispatchers and the manager may cancel. Whatever you decide, a set of roles in the code is better than a silence that somebody has to interpret.', 'Về việc thứ ba: ở đây chỉ khách, điều phối viên và quản lý được huỷ đơn. Bạn quyết thế nào cũng được, miễn là có một tập vai trò ghi trong mã, hơn là một chỗ im lặng để người khác đoán.'), chay({ id: '5-5-lab', o: '5-gate', co: KHO, tep: { 'holes.py': `
from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select

from gate import Me
from store import Db, Parcel, Person
from visible import MyParcel

router = APIRouter()
MAY_CANCEL = {"customer", "dispatcher", "manager"}


@router.get("/people/{number}/parcels")
def of_person(number: str, me: Me, db: Db) -> list[str]:
    if me.role != "manager" and number != me.id:
        raise HTTPException(404, "no such person")
    query = select(Parcel.code).where(Parcel.sender == number)
    return db.scalars(query.order_by(Parcel.code)).all()


@router.get("/takings")
def takings(depot: str, me: Me, db: Db) -> int:
    if me.role != "manager" and (me.role != "dispatcher" or depot != me.depot):
        raise HTTPException(403, "not for you")
    query = select(func.sum(Parcel.fee)).where(Parcel.depot == depot)
    return db.scalar(query) or 0


@router.put("/parcels/{code}/driver/{driver}")
def give(driver: str, parcel: MyParcel, me: Me, db: Db):
    if me.role != "dispatcher":
        raise HTTPException(403, "only dispatchers do that")
    person = db.get(Person, driver)
    if not person or (person.role, person.depot) != ("driver", parcel.depot):
        raise HTTPException(422, "no such driver in this depot")
    parcel.driver = driver
    db.commit()
    return {"code": parcel.code, "driver": driver}


@router.delete("/parcels/{code}", status_code=204)
def cancel(parcel: MyParcel, me: Me, db: Db):
    if me.role not in MAY_CANCEL:
        raise HTTPException(403, "drivers do not cancel")
    if parcel.status != "waiting":
        raise HTTPException(409, f"{parcel.code} is {parcel.status}")
    db.delete(parcel)
    db.commit()
`, 'try_holes.py': TRY }, lenh: 'uv run try_holes.py' })] },
  tu: [['BOLA / IDOR', 'Logged in correctly, but reaching somebody else’s object.', 'Đăng nhập đúng, nhưng với tới món đồ của người khác.', 'với nhầm đồ người khác'], ['allow-list', 'Only what is on the list goes out; the rest stays in.', 'Chỉ thứ có trong danh sách mới được ra; còn lại ở trong.', 'danh sách cho phép'], ['access matrix', 'Who × what, tried out by a machine.', 'Ai × việc gì, do máy thử.', 'ma trận quyền']],
  chot: [['Put the owner into the WHERE, not into an `if` afterwards.', 'Đặt chủ sở hữu vào WHERE, đừng để cho một câu `if` về sau.'], ['Three questions: which object, which field to read, which field to write.', 'Ba câu hỏi: món nào, được đọc trường nào, được ghi trường nào.'], ['A missing check is found by trying, not by reading.', 'Phép kiểm bị thiếu thì tìm bằng cách thử, không phải bằng cách đọc.']],
  nguon: [['OWASP API1:2023', ['Broken Object Level Authorization, with examples.', 'Broken Object Level Authorization, kèm ví dụ.'], 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/'], ['OWASP API3:2023', ['The same for single fields.', 'Cũng chuyện đó, với từng trường.'], 'https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/']],
  lien: [[['Web Security 3.1', 'Web Security 3.1'], ['The same hole from the attacker’s side.', 'Cũng cái lỗ này, nhìn từ phía kẻ tấn công.'], '/courses/web-security/learn?lessonSlug=sec-3-1-idor'], [['API Design 6.2', 'Thiết kế API 6.2'], ['Exploit, repair, matrix in another system.', 'Khai thác, vá, ma trận trên một hệ thống khác.'], '/courses/api-design/learn?lessonSlug=api-6-2-phan-quyen']],
});

export default [B5];
