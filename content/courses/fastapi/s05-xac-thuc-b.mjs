/** Chương 5, Bài 5.3 và 5.4: scope, vai trò, refresh token. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, PyJWT 2.15.1, SQLAlchemy 2.1.10, PostgreSQL 18. */
import { bai, h, p, ul, bang, bay, kexau, hinh, ma, chay } from './_chung.mjs';
import { STORE } from './s05-xac-thuc.mjs';

const DOC = 'https://fastapi.tiangolo.com';
const KHO = ['world.py', 'pg.py', 'stock.py'];
const HOI = [...KHO, 'ask.py', 'login.py'];
const PARCEL = `
class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str] = mapped_column(ForeignKey("people.id"))
    receiver: Mapped[str]
    address: Mapped[str]
    depot: Mapped[str]
    status: Mapped[str]
    driver: Mapped[str | None] = mapped_column(ForeignKey("people.id"))
    fee: Mapped[int]
    cod: Mapped[int]
    internal_note: Mapped[str | None]


`;
const LOGIN_CU = /class Login\(Base\):[\s\S]*?\n\n\n/;
export const STORE_3 = STORE.replace(LOGIN_CU, PARCEL.trimStart());

export const GATE = `
from dataclasses import dataclass
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, SecurityScopes

from store import Db, Person
from tokens import read

RIGHTS = {
    "parcels:read": "look at parcels",
    "parcels:move": "report what happens to a parcel",
    "takings:read": "see the money",
}
ROLES = {
    "customer": {"parcels:read"},
    "driver": {"parcels:read", "parcels:move"},
    "dispatcher": {"parcels:read", "parcels:move"},
    "manager": set(RIGHTS),
}
bearer = OAuth2PasswordBearer(tokenUrl="token", scopes=RIGHTS)


@dataclass(frozen=True)
class Visitor:
    id: str
    name: str
    role: str
    depot: str | None
    rights: frozenset[str]


def stop(why: str) -> HTTPException:
    return HTTPException(401, why, headers={"WWW-Authenticate": "Bearer"})


def get_me(
    needs: SecurityScopes, token: Annotated[str, Depends(bearer)], db: Db
) -> Visitor:
    try:
        claims = read(token)
    except jwt.InvalidTokenError:
        raise stop("please log in") from None
    person = db.get(Person, claims["sub"])
    if person is None:
        raise stop("please log in")
    # ⟦what the ticket says AND what the role allows today|||điều tấm vé ghi VÀ điều vai trò cho phép hôm nay⟧
    rights = frozenset(claims.get("scope", "").split()) & ROLES[person.role]
    if missing := set(needs.scopes) - rights:
        raise HTTPException(403, f"this ticket lacks {', '.join(sorted(missing))}")
    return Visitor(person.id, person.name, person.role, person.depot, rights)


Me = Annotated[Visitor, Depends(get_me)]
`;

const B3 = bai({
  so: '5.3', slug: 'fa-5-3-phan-quyen', ten: ['Scopes and role-based access', 'Scope và phân quyền theo vai trò'],
  h2: ['A key that opens only one drawer', 'Chìa khoá chỉ mở một ngăn'],
  moTa: 'Vai trò nói người đó được làm gì, scope nói tấm vé này được làm gì: phần giao của hai thứ quyết định; máy chủ cấp đúng thứ người ta xin thì khách thành sếp trong một yêu cầu; SecurityScopes gom quyền dọc theo cây dependency; 401 và 403; và một chương trình đọc chính tài liệu OpenAPI để tìm ra đường bị quên khoá.',
  lead: ['The shop “Tiệm gốm Lửa Nhỏ” hangs a tablet in its window; it is to show which parcels are on their way. So the tablet needs a ticket. The ticket of the owner? Then whoever pulls the tablet off the wall holds everything the owner may do. What is needed is a ticket of the same person that can do **less** than the person.', 'Tiệm gốm Lửa Nhỏ treo một chiếc máy tính bảng ở cửa kính, cho khách xem đơn nào đang đi đường. Vậy máy đó cần một tấm vé. Vé của chủ tiệm ư? Thế thì ai giật được cái máy khỏi tường là cầm trong tay mọi thứ chủ tiệm được làm. Cái cần có là một tấm vé của chính người đó nhưng làm được **ít hơn** người đó.'],
  khoi: [
    h('1. Two questions, not one', '1. Hai câu hỏi, không phải một'),
    bang([['', ''], ['Role', 'Vai trò (role)'], ['Scope', 'Phạm vi (scope)']],
      [['Belongs to', 'Thuộc về'], ['the person', 'con người'], ['this one ticket', 'riêng tấm vé này']],
      [['Stands in', 'Nằm ở'], ['the table `people`', 'bảng `people`'], ['the letter, claim `scope`', 'bức thư, lời khai `scope`']],
      [['Decided by', 'Ai quyết định'], ['the company', 'công ty'], ['the person, at the login', 'chính người đó, lúc đăng nhập']],
      [['Example', 'Ví dụ'], ['D04 is a driver', 'D04 là tài xế'], ['this ticket only reads', 'tấm vé này chỉ được đọc']]),
    p('What somebody may really do is what is allowed by **both**. The program asks for scopes at the login, in one field with blanks in between: `scope=parcels:read takings:read`. And here the first server in this lesson makes a mistake that has been made many times. It hands out what is asked for:', 'Điều một người thật sự được làm là điều mà **cả hai** cùng cho phép. Lúc đăng nhập, chương trình xin scope trong một ô, cách nhau bằng dấu cách: `scope=parcels:read takings:read`. Và ngay đây, máy chủ đầu tiên của bài này mắc một lỗi đã có rất nhiều người mắc. Xin gì nó cấp nấy:'),
    chay({ id: '5-3-tham', o: '5-3-greedy', tep: { 'grant.py': `
ROLES = {
    "customer": {"parcels:read"},
    "driver": {"parcels:read", "parcels:move"},
    "manager": {"parcels:read", "parcels:move", "takings:read"},
}


def naive(role: str, asked: set[str]) -> set[str]:
    return asked


def ours(role: str, asked: set[str]) -> set[str]:
    return (asked or ROLES[role]) & ROLES[role]


for role, asked in (
    ("driver", {"parcels:read"}),
    ("driver", set()),
    ("customer", {"parcels:read", "takings:read"}),
    ("customer", {"takings:read"}),
):
    print(f"{role} asks for {sorted(asked)}")
    print("   naive:", sorted(naive(role, asked)))
    print("   ours: ", sorted(ours(role, asked)))
` }, lenh: 'uv run grant.py' }),
    p('The scope is a **wish** of the caller. It comes from outside, like every other field. `ours` cuts the wish down to the role; whoever asks for nothing in particular gets what the role has. An empty result is a valid ticket that opens nothing special.', 'Scope là **điều bên gọi mong muốn**. Nó đến từ bên ngoài, như mọi trường khác. `ours` cắt mong muốn đó cho vừa với vai trò; ai không xin gì cụ thể thì được những gì vai trò có. Kết quả rỗng vẫn là vé hợp lệ, chỉ là không mở được ngăn nào.'),
    h('2. In FastAPI', '2. Trong FastAPI'),
    p('Back in `5-gate`. The door gets a file of its own, `gate.py`; the table of parcels comes into `store.py`. New are two words: with `Security(get_me, scopes=[…])` a route says what it needs, and `get_me` gets the sum of all these wishes along the way in its parameter of type `SecurityScopes`.', 'Trở lại `5-gate`. Cánh cửa có tệp riêng, `gate.py`; bảng đơn hàng vào `store.py`. Có hai từ mới: bằng `Security(get_me, scopes=[…])`, một đường nói nó cần gì, và `get_me` nhận tổng các yêu cầu đó dọc đường đi, qua tham số kiểu `SecurityScopes`.'),
    chay({ id: '5-3-cua', o: '5-gate', co: HOI, app: 'main:app', tep: { 'store.py': STORE_3, 'gate.py': GATE, 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Security
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy import func, select

from gate import ROLES, Me, Visitor, get_me, stop
from passwords import right
from store import Account, Db, Parcel, Person
from tokens import MINUTES, write

app = FastAPI(title="Tra Đơn")
Reader = Annotated[Visitor, Security(get_me, scopes=["parcels:read"])]
Mover = Annotated[Visitor, Security(get_me, scopes=["parcels:move"])]
Cashier = Annotated[Visitor, Security(get_me, scopes=["takings:read"])]


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = MINUTES * 60
    scope: str


@app.post("/token")
def log_in(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: Db) -> Token:
    account = db.get(Account, form.username)
    if not right(form.password, account and account.password):
        raise stop("wrong name or password")
    allowed = ROLES[db.get(Person, form.username).role]
    scope = " ".join(sorted((set(form.scopes) or allowed) & allowed))
    return Token(access_token=write(form.username, scope=scope), scope=scope)


@app.get("/me")
def me(me: Me):
    return {"id": me.id, "role": me.role, "rights": sorted(me.rights)}


@app.get("/parcels/{code}")
def parcel(code: str, me: Reader, db: Db):
    found = db.get(Parcel, code)
    if found is None:
        raise HTTPException(404, f"no parcel {code}")
    return {"code": found.code, "status": found.status}


@app.post("/parcels/{code}/lost")
def lost(code: str, me: Mover, db: Db):
    found = db.get(Parcel, code)
    if found is None:
        raise HTTPException(404, f"no parcel {code}")
    found.status = "lost"
    db.commit()
    return {"code": code, "status": "lost"}


@app.get("/takings")
def takings(me: Cashier, db: Db) -> int:
    delivered = Parcel.status == "delivered"
    return db.scalar(select(func.sum(Parcel.fee)).where(delivered))


@app.get("/drivers")
def drivers(db: Db) -> list[str]:
    query = select(Person.name).where(Person.role == "driver")
    return db.scalars(query.order_by(Person.name)).all()
` }, lenh: ['uv run start.py', 'uv run login.py C01 --scope "parcels:read takings:read"', 'uv run login.py C01 --scope takings:read /takings', 'uv run login.py D04 --scope parcels:read /me', 'uv run login.py D04 --scope parcels:read POST /parcels/SM-2014/lost', 'uv run login.py D04 POST /parcels/SM-2014/lost', 'uv run ask.py /takings', 'uv run login.py Q01 /takings'] }),
    ul(['The customer asked for the money and got a ticket without it. The field `scope` in the answer says so honestly; the standard demands it when less is given than was asked for.', 'Khách xin xem tiền và nhận được tấm vé không có quyền đó. Ô `scope` trong câu trả lời nói thẳng ra như vậy; chuẩn bắt buộc phải nói khi cấp ít hơn thứ được xin.'],
      ['The same driver, two tickets: with one the parcel is lost, with the other only looked at. If the tablet with the reading ticket is stolen, no parcel moves.', 'Cùng một tài xế, hai tấm vé: vé này báo mất đơn được, vé kia chỉ được nhìn. Máy tính bảng cầm vé đọc có bị trộm thì cũng không đơn nào bị đụng tới.'],
      ['**401** says: I do not know who you are, come with a ticket. **403** says: I know you, but this is not allowed with what you hold. Showing the same ticket again will not help; a wider one helps only if your role permits it. (The example in the FastAPI documentation answers 401 for missing scopes as well; the standard for bearer tickets, RFC 6750, wants 403.)', '**401** nói: tôi không biết bạn là ai, hãy đưa vé. **403** nói: tôi biết bạn, nhưng thứ bạn cầm không cho phép việc này. Đưa lại đúng tấm vé đó cũng vậy thôi; xin vé rộng hơn thì chỉ được khi vai của bạn cho phép. (Ví dụ trong tài liệu FastAPI trả 401 cả khi thiếu scope; chuẩn về vé bearer, RFC 6750, thì muốn 403.)']),
    p('`get_me` looks up the role **today**. If the company makes a dispatcher into a customer, their old ticket still says `parcels:move`, but the intersection no longer does. This is the question to the table from Lesson 5.2, and here it pays off.', '`get_me` tra vai trò của **hôm nay**. Nếu công ty chuyển một điều phối viên thành khách, tấm vé cũ vẫn ghi `parcels:move`, nhưng phần giao thì không còn. Đó chính là câu hỏi tới bảng ở Bài 5.2, và ở đây nó đáng tiền.'),
    bay(['Depends instead of Security', 'viết Depends thay vì Security'], '`Annotated[Visitor, Depends(get_me)]` at a route compiles, runs and lets everybody with a ticket in: `needs.scopes` is simply empty. So give the combinations names, as with `Reader` and `Cashier`; a name that is missing catches the eye, a missing list does not.', '`Annotated[Visitor, Depends(get_me)]` đặt ở một đường thì vẫn chạy, và cho mọi người có vé vào: `needs.scopes` chỉ đơn giản là rỗng. Vậy hãy đặt tên cho từng tổ hợp, như `Reader` và `Cashier`; thiếu một cái tên thì dễ thấy, thiếu một danh sách thì không.'),
    h('3. Which door was forgotten?', '3. Cửa nào bị quên khoá?'),
    p('Have you noticed it? One route above has no `me` at all. In a file with six routes one can still see that; with sixty one cannot. But FastAPI writes down what each route demands, in the contract at `/openapi.json`. So let a program read it:', 'Bạn có để ý không? Có một đường ở trên không hề có `me`. Trong một tệp sáu đường thì còn nhìn ra; sáu mươi đường thì chịu. Nhưng FastAPI có ghi lại từng đường đòi gì, trong bản hợp đồng ở `/openapi.json`. Vậy để một chương trình đọc hộ:'),
    chay({ id: '5-3-quen', o: '5-gate', co: KHO, tep: { 'doors.py': `
from main import app

OPEN = {"POST /token"}  # ⟦open on purpose|||cố ý để mở⟧

forgotten = []
for path, ways in app.openapi()["paths"].items():
    for method, route in ways.items():
        name = f"{method.upper()} {path}"
        needs = [n for lock in route.get("security", []) for n in lock.values()]
        rights = ", ".join(needs[0]) or "any ticket" if needs else "OPEN"
        print(f"{name:<28}{rights}")
        if not needs and name not in OPEN:
            forgotten.append(name)
print("forgotten:", forgotten)
` }, lenh: 'uv run doors.py' }),
    p('Make a test of it (`assert forgotten == []`), and nobody can add an open route any more without writing its name into `OPEN`, where the reviewer sees it. That is better than any amount of care. Even better is a lock on the whole router (Lesson 3.3), so that a new route is closed from birth.', 'Biến nó thành bài test (`assert forgotten == []`), thì từ đó không ai thêm được một đường để mở mà không phải ghi tên nó vào `OPEN`, chỗ người duyệt mã nhìn thấy. Cách này hơn mọi lời dặn cẩn thận. Tốt hơn nữa là khoá cả router (Bài 3.3), để đường mới sinh ra đã đóng sẵn.'),
    kexau('Attackers love tickets that can do too much. The usual find is not a password but a ticket in an old script, in a chat, in the log of a build. If it comes from the all-powerful account “admin, just for the export”, valid for ten years, then a script for a list of parcels has become the key to everything. And they try out wishes: `scope=admin`, `scope=*`, `scope=takings:read`, because a server that hands out what is asked for shows no sign of it in normal use.\nDefence: cut the wish down to the role, as in `ours`; for every machine a ticket of its own, with one right and an end; compare the rights again at each request with those of today; a test for the list of open doors.', 'Kẻ xấu rất thích những tấm vé làm được quá nhiều. Thứ chúng nhặt được thường không phải mật khẩu mà là một tấm vé trong một script cũ, trong một đoạn chat, trong nhật ký của máy dựng. Nếu nó thuộc tài khoản toàn quyền “admin, chỉ để xuất dữ liệu thôi”, hạn mười năm, thì một script lấy danh sách đơn đã thành chìa khoá mở mọi thứ. Và chúng thử xin: `scope=admin`, `scope=*`, `scope=takings:read`, vì máy chủ xin gì cấp nấy thì dùng bình thường không lộ ra dấu hiệu gì.\nCách phòng: cắt mong muốn cho vừa vai trò, như trong `ours`; mỗi cái máy một tấm vé riêng, một quyền, có hạn; mỗi yêu cầu lại so quyền với vai trò hôm nay; một bài test cho danh sách cửa để mở.'),
  ],
  lab: { phut: 45, viec: [
    ['The tablet needs its ticket for longer than 15 minutes. In `machines.py` (folder `5-gate`) a router with `POST /me/tickets` and the form `{"rights": ["parcels:read"], "days": 30}`: at least one right, 1 to 90 days, nothing else in the form. 201 with `{"access_token": …, "scope": …, "days": …}`.', 'Máy tính bảng cần vé dùng lâu hơn 15 phút. Trong `machines.py` (thư mục `5-gate`), viết một router có `POST /me/tickets` nhận tờ khai `{"rights": ["parcels:read"], "days": 30}`: ít nhất một quyền, từ 1 tới 90 ngày, không nhận gì khác. Trả 201 kèm `{"access_token": …, "scope": …, "days": …}`.'],
    ['Nobody gets a right in this way that the ticket **with which they ask** does not have: 403, and the text names what is missing.', 'Không ai nhờ đường này mà có được quyền mà tấm vé **đang dùng để xin** không có: 403, và câu trả lời nêu tên quyền còn thiếu.'],
    ['A ticket for a machine must not be able to make further tickets, otherwise 30 days become eternity. Only a ticket from `/token` may do that. Find a way to tell them apart without a new table.', 'Vé cấp cho máy thì không được phép tạo thêm vé, nếu không 30 ngày sẽ thành vĩnh viễn. Chỉ vé từ `/token` mới được. Hãy tìm cách phân biệt hai loại mà không cần thêm bảng.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [p('Here a further right does it: `/token` hands out `tickets:new`, the new route demands it and never passes it on. Another way is a claim of its own in the letter, or another `aud`.', 'Ở đây dùng thêm một quyền: `/token` cấp `tickets:new`, đường mới đòi quyền đó và không bao giờ truyền nó đi tiếp. Cách khác là thêm một lời khai riêng trong thư, hoặc một `aud` khác.'), chay({ id: '5-3-lab', o: '5-gate', co: KHO, tep: { 'machines.py': `
from typing import Annotated

from fastapi import APIRouter, HTTPException, Security
from pydantic import BaseModel, ConfigDict, Field

from gate import RIGHTS, ROLES, Visitor, get_me
from tokens import write

NEW = "tickets:new"
RIGHTS[NEW] = "make tickets for machines"
for rights in ROLES.values():
    rights.add(NEW)

router = APIRouter()
Maker = Annotated[Visitor, Security(get_me, scopes=[NEW])]


class Machine(BaseModel):
    model_config = ConfigDict(extra="forbid")
    rights: Annotated[set[str], Field(min_length=1)]
    days: Annotated[int, Field(ge=1, le=90)]


@router.post("/me/tickets", status_code=201)
def ticket(form: Machine, me: Maker):
    if missing := form.rights - (me.rights - {NEW}):
        raise HTTPException(403, f"not yours to give: {', '.join(sorted(missing))}")
    scope = " ".join(sorted(form.rights))
    token = write(me.id, minutes=form.days * 24 * 60, scope=scope)
    return {"access_token": token, "scope": scope, "days": form.days}
`, 'try_machines.py': `
#---
import start  # noqa: F401
from fastapi.testclient import TestClient

from machines import router
from main import app

app.include_router(router)
client = TestClient(app)


def log_in(who: str, scope: str = "") -> dict:
    form = {"username": who, "password": f"pretend-{who}", "scope": scope}
    token = client.post("/token", data=form).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


driver, shop = log_in("D04"), log_in("C01")
for name, ticket, rights, days in (
    ("no ticket", {}, ["parcels:read"], 30),
    ("too long", shop, ["parcels:read"], 91),
    ("nothing at all", shop, [], 30),
    ("the tablet", shop, ["parcels:read"], 30),
    ("a shop wants more", shop, ["parcels:read", "parcels:move"], 30),
    ("a driver's phone", driver, ["parcels:move"], 1),
):
    form = {"rights": rights, "days": days}
    answer = client.post("/me/tickets", json=form, headers=ticket)
    body = answer.json()
    said = body.get("scope") or body["detail"]
    print(answer.status_code, name, "-", said if isinstance(said, str) else "form")
    if name == "the tablet":
        tablet = {"Authorization": f"Bearer {body['access_token']}"}

print("tablet reads:", client.get("/parcels/SM-2020", headers=tablet).json())
form = {"rights": ["parcels:read"], "days": 90}
answer = client.post("/me/tickets", json=form, headers=tablet)
print("tablet wants a new ticket:", answer.status_code)
` }, lenh: 'uv run try_machines.py' })] },
  tu: [['scope', 'What this one ticket may do, at most.', 'Tấm vé này được làm gì, nhiều nhất là chừng đó.', 'phạm vi'], ['role', 'What the person may do in the company.', 'Người đó được làm gì trong công ty.', 'vai trò'], ['least privilege', 'Nobody holds more rights than the task needs.', 'Không ai cầm nhiều quyền hơn mức công việc cần.', 'quyền tối thiểu']],
  chot: [['Allowed is what the role **and** the ticket allow.', 'Được phép là điều vai trò **và** tấm vé cùng cho phép.'], ['A scope from outside is a wish. Cut it down.', 'Scope từ ngoài gửi vào là một điều ước. Hãy cắt bớt.'], ['Let a program look for the open doors.', 'Để một chương trình đi tìm cửa còn mở.']],
  nguon: [['FastAPI: OAuth2 scopes', ['`Security`, `SecurityScopes` and how they add up.', '`Security`, `SecurityScopes` và cách chúng cộng dồn.'], `${DOC}/advanced/security/oauth2-scopes/`], ['RFC 6750', ['`invalid_token` is 401, `insufficient_scope` is 403.', '`invalid_token` là 401, `insufficient_scope` là 403.'], 'https://www.rfc-editor.org/rfc/rfc6750#section-3.1']],
  lien: [[['Authentication 9.2', 'Xác thực 9.2'], ['Roles, and why one boolean becomes forty.', 'Vai trò, và vì sao một biến đúng sai rồi thành bốn mươi.'], '/courses/authentication/learn?lessonSlug=auth-9-2-rbac'], [['Authentication 9.5', 'Xác thực 9.5'], ['Where the check stands so that nobody can forget it.', 'Đặt phép kiểm ở đâu để không ai quên được.'], '/courses/authentication/learn?lessonSlug=auth-9-5-dat-phep-kiem-o-dau']],
});

const SLIP = `
class Slip(Base):
    __tablename__ = "slips"
    key: Mapped[str] = mapped_column(primary_key=True)  # ⟦fingerprint|||dấu vân tay⟧
    family: Mapped[str] = mapped_column(index=True)  # ⟦one login, one family|||một lần đăng nhập, một bó⟧
    person: Mapped[str] = mapped_column(ForeignKey("people.id"))
    device: Mapped[str]
    made: Mapped[datetime]
    until: Mapped[datetime]
    used: Mapped[datetime | None]


`;
export const STORE_4 = STORE_3.replace(PARCEL.trimStart(), SLIP.trimStart() + PARCEL.trimStart());
export const GATE_4 = GATE.replace('    rights: frozenset[str]\n', '    rights: frozenset[str]\n    family: str | None = None\n')
  .replace('    return Visitor(person.id, person.name, person.role, person.depot, rights)\n', `    who = (person.id, person.name, person.role, person.depot)
    return Visitor(*who, rights, claims.get("family"))
`);
export const SLIPS = `
import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import Depends
from sqlalchemy import delete
from sqlalchemy.orm import Session

from store import Slip

LIFE = timedelta(days=30)
GRACE = timedelta(seconds=10)


class Refused(Exception):
    pass


class Stolen(Refused):
    pass


class JustUsed(Refused):
    pass


def clock() -> datetime:
    return datetime.now(UTC)


Now = Annotated[datetime, Depends(clock)]


def fingerprint(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def hand_out(
    db: Session, person: str, family: str, device: str, now: datetime
) -> str:
    token = secrets.token_urlsafe(32)
    who = {"person": person, "family": family, "device": device}
    db.add(Slip(key=fingerprint(token), made=now, until=now + LIFE, **who))
    return token


def exchange(db: Session, token: str, now: datetime) -> tuple[Slip, str]:
    slip = db.get(Slip, fingerprint(token), with_for_update=True)
    if slip is None or slip.until < now:
        raise Refused
    if slip.used is None:
        slip.used = now
        return slip, hand_out(db, slip.person, slip.family, slip.device, now)
    if now - slip.used <= GRACE:
        raise JustUsed
    end(db, slip.family)
    db.commit()  # ⟦before the raise, or it is all undone|||trước raise, nếu không mọi thứ bị huỷ⟧
    raise Stolen


def end(db: Session, family: str) -> None:
    db.execute(delete(Slip).where(Slip.family == family))
`;
export const ENTRANCE = `
import logging
import secrets
from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Header, HTTPException, Response
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel

import slips
from gate import ROLES, stop
from passwords import right
from slips import LIFE, Now
from store import Account, Db, Person
from tokens import MINUTES, write

log = logging.getLogger("tradon")
router = APIRouter()
Slip = Annotated[str, Cookie(alias="slip")]
WHERE = {"key": "slip", "path": "/token", "httponly": True, "secure": True}


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = MINUTES * 60


def answer(out: Response, db: Db, person: str, family: str, slip: str) -> Token:
    scope = " ".join(sorted(ROLES[db.get(Person, person).role]))
    age = int(LIFE.total_seconds())
    out.set_cookie(value=slip, max_age=age, samesite="strict", **WHERE)
    return Token(access_token=write(person, scope=scope, family=family))


@router.post("/token")
def log_in(
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    out: Response,
    db: Db,
    now: Now,
    user_agent: Annotated[str, Header()] = "unknown",
) -> Token:
    who = form.username
    account = db.get(Account, who)
    if not right(form.password, account and account.password):
        raise stop("wrong name or password")
    family = secrets.token_hex(8)
    slip = slips.hand_out(db, who, family, user_agent[:80], now)
    db.commit()
    return answer(out, db, who, family, slip)


@router.post("/token/refresh")
def refresh(slip: Slip, out: Response, db: Db, now: Now) -> Token:
    try:
        old, new = slips.exchange(db, slip, now)
    except slips.JustUsed:
        raise HTTPException(409, "somebody was faster, try again") from None
    except slips.Refused as error:
        if isinstance(error, slips.Stolen):
            log.warning("a used slip came back, family closed")
        raise stop("please log in") from None
    person, family = old.person, old.family
    db.commit()
    return answer(out, db, person, family, new)


@router.post("/token/end", status_code=204)
def log_out(out: Response, db: Db, slip: Slip = ""):
    if found := db.get(slips.Slip, slips.fingerprint(slip)):
        slips.end(db, found.family)
        db.commit()
    out.delete_cookie(**WHERE)
`;

const B4 = bai({
  so: '5.4', slug: 'fa-5-4-refresh-token', ten: ['Refresh tokens and logout', 'Refresh token và đăng xuất'],
  h2: ['A slip that can be used once', 'Tờ phiếu chỉ dùng được một lần'],
  moTa: 'Thư 15 phút đi cùng một tờ phiếu 30 ngày, mỗi phiếu đổi được đúng một lần; kẻ trộm dùng phiếu trước hay sau chủ nhân thì cả hai cùng ra ngoài; cookie HttpOnly, Secure, SameSite giữ phiếu; tám tab cùng đổi một lúc và khoảng ân hạn mười giây; đồng hồ là một dependency nên 30 ngày trôi trong một mili giây.',
  lead: ['The letter from Lesson 5.2 cannot be called back, so it must be short: 15 minutes. But nobody wants to type a password every 15 minutes. The solution is a second piece of paper: a slip that you exchange for a new letter. The slip is a number in our table, so we can tear it up. And it has one property that catches thieves: each slip works exactly once.', 'Bức thư ở Bài 5.2 không gọi về được, nên nó phải ngắn hạn: 15 phút. Nhưng chẳng ai muốn cứ 15 phút lại gõ mật khẩu. Lời giải là một mảnh giấy thứ hai: một tờ phiếu để đổi lấy bức thư mới. Phiếu là một con số nằm trong bảng của ta, nên ta xé được. Và nó có một tính chất bắt được kẻ trộm: mỗi tờ phiếu chỉ dùng đúng một lần.'],
  khoi: [
    h('1. Letter and slip', '1. Bức thư và tờ phiếu'),
    bang([['', ''], ['access token: the letter', 'access token: bức thư'], ['refresh token: the slip', 'refresh token: tờ phiếu']],
      [['Goes along with', 'Đi kèm với'], ['every request', 'mọi yêu cầu'], ['only the addresses under `/token`', 'chỉ các đường bắt đầu bằng `/token`']],
      [['Lives', 'Sống'], ['15 minutes', '15 phút'], ['30 days, but only until its first use', '30 ngày, nhưng chỉ tới lần dùng đầu tiên']],
      [['On our side', 'Phía ta'], ['nothing', 'không lưu gì'], ['its fingerprint in a table', 'dấu vân tay của nó trong một bảng']],
      [['Tear it up?', 'Xé được không?'], ['no', 'không'], ['yes, at once', 'được, ngay lập tức']]),
    hinh(`
 log in ──▶ slip 1 ──exchange──▶ slip 2 ──exchange──▶ slip 3 …   one family
              │                    │
              │ used               │ used
              │
              └── slip 1 comes back a second time?
                  Two people have it. Which one is the thief?
                  Nobody can say. Close the whole family:
                  slips 1, 2, 3 are gone, both must log in,
                  and only one of them knows the password.
`, `
 đăng nhập ─▶ phiếu 1 ──đổi──▶ phiếu 2 ──đổi──▶ phiếu 3 …   một bó
                │                │
                │ đã dùng        │ đã dùng
                │
                └── phiếu 1 quay lại lần thứ hai?
                    Có hai người cầm nó. Ai là kẻ trộm?
                    Không ai biết được. Huỷ cả bó:
                    phiếu 1, 2, 3 bỏ hết, cả hai phải đăng nhập,
                    mà chỉ một người biết mật khẩu.
`),
    p('In `5-gate` the table `slips` joins `store.py`, `slips.py` holds the rules, and `entrance.py` the three routes. Read `exchange` slowly; everything important stands there.', 'Trong `5-gate`, bảng `slips` vào `store.py`, `slips.py` giữ luật, còn `entrance.py` có ba đường. Hãy đọc hàm `exchange` thật chậm; mọi điều quan trọng nằm ở đó.'),
    chay({ id: '5-4-chuyen', o: '5-gate', co: KHO, tep: { 'store.py': STORE_4, 'gate.py': GATE_4, 'slips.py': SLIPS, 'entrance.py': ENTRANCE, 'main.py': `
from fastapi import FastAPI

from entrance import router
from gate import Me

app = FastAPI(title="Tra Đơn")
app.include_router(router)


@app.get("/me")
def me(me: Me):
    return {"id": me.id, "role": me.role}
`, 'theft.py': `
import re
from datetime import UTC, datetime, timedelta

import start  # noqa: F401
from fastapi.testclient import TestClient

from main import app
from slips import clock

now = datetime(2026, 12, 24, 8, tzinfo=UTC)
app.dependency_overrides[clock] = lambda: now


def browser(slip: str = "") -> TestClient:
    client = TestClient(app, base_url="https://tradon.example")
    if slip:
        client.cookies.set("slip", slip, domain="tradon.example", path="/token")
    return client


def exchange(name: str, client: TestClient) -> None:
    answer = client.post("/token/refresh")
    print(f"   {now:%d.%m. %H:%M} {name}: {answer.status_code}")


form = {"username": "C01", "password": "pretend-C01"}
for order in ("the shop first", "the thief first"):
    print(order)
    shop = browser()
    cookie = shop.post("/token", data=form).headers["set-cookie"]
    thief = browser(shop.cookies["slip"])
    pair = [("shop ", shop), ("thief", thief)]
    if order == "the thief first":
        pair.reverse()
    for name, client in (*pair, *pair):
        now += timedelta(minutes=14)
        exchange(name, client)
print(re.sub("slip=[^;]*", "slip=…", cookie))

shop = browser()
shop.post("/token", data=form)
now += timedelta(days=29)
exchange("shop, after 29 days", shop)
now += timedelta(days=31)
exchange("shop, after 31 days", shop)
` }, lenh: 'uv run theft.py' }),
    p('Both orders end in the same way: from the moment the copy comes up, **nobody** gets further. In the second case the thief even had the first go, and got a letter for 15 minutes. But as soon as the shop came with the same slip, the family was closed. A stolen slip is therefore good only until the shop exchanges again: a quarter of an hour, if its page is open. If the owner never comes back, nobody notices, and the thief goes on exchanging. That is why people should see where they are logged in (your lab).', 'Cả hai thứ tự đều kết thúc giống nhau: từ lúc tờ bản sao lộ ra, **không ai** đi tiếp được. Ở trường hợp hai, kẻ trộm còn được dùng trước và có một bức thư 15 phút. Nhưng ngay khi tiệm gốm đưa đúng tờ phiếu đó ra, cả bó bị huỷ. Vì vậy phiếu bị trộm chỉ dùng được tới lần tiệm gốm đổi phiếu kế tiếp: chừng mười lăm phút, nếu trang của tiệm đang mở. Còn nếu chủ nhân không quay lại thì không ai hay, và kẻ trộm cứ thế đổi tiếp. Vì thế người dùng cần nhìn thấy mình đang đăng nhập ở những đâu (bài lab của bạn).'),
    p('And look how the 31 days went by: `clock` is a dependency like the database (Lesson 3.5), so the test puts its own clock in. No test sleeps.', 'Và xem 31 ngày trôi qua thế nào: `clock` là một dependency như cơ sở dữ liệu (Bài 3.5), nên bài test thay đồng hồ của nó vào. Không bài test nào phải ngủ.'),
    bay(['the alarm that switches itself off', 'cái chuông tự tắt'], 'In `exchange` a `commit()` stands before `raise Stolen`. Without it: the exception leaves the route, `get_db` closes the session, everything open is rolled back, and the family that had just been closed is alive again. The answer would still be 401, so it all looks right. Whatever has to stay although the request fails must be committed **before** the exception.', 'Trong `exchange` có một `commit()` đứng trước `raise Stolen`. Thiếu nó thì: ngoại lệ bay ra khỏi đường, `get_db` đóng session, mọi thứ còn dở bị rollback, và cái bó vừa huỷ lại sống tiếp. Câu trả lời vẫn là 401, nên nhìn vẫn thấy đúng. Cái gì phải ở lại dù yêu cầu thất bại thì phải commit **trước** ngoại lệ.'),
    h('2. Where the browser keeps the slip', '2. Trình duyệt cất phiếu ở đâu'),
    p('The slip travels in a cookie, and each word in the output line above does a job:', 'Phiếu đi trong một cookie, và mỗi chữ trong dòng output ở trên đều có việc của nó:'),
    ul(['`HttpOnly`: JavaScript cannot read it. A script smuggled into the page finds no slip to send home.', '`HttpOnly`: JavaScript không đọc được. Một script lạ lọt vào trang không tìm thấy phiếu nào để gửi về nhà.'],
      ['`Secure`: only over HTTPS. (This is why the test uses an `https` address; with `http://` the client keeps the cookie to itself and you search for an hour. Chrome and Firefox make an exception for `localhost`.)', '`Secure`: chỉ gửi qua HTTPS. (Vì thế bài test dùng địa chỉ `https`; với `http://` thì client giữ cookie lại không gửi, và bạn mất một tiếng đi tìm. Chrome và Firefox có ngoại lệ cho `localhost`.)'],
      ['`SameSite=strict`: does not go along when another website triggers the request. Without it, a foreign page could exchange slips on your behalf (CSRF).', '`SameSite=strict`: không đi kèm khi yêu cầu do trang web khác gây ra. Thiếu nó, một trang lạ có thể thay bạn đi đổi phiếu (CSRF).'],
      ['`Path=/token`: only goes to these three routes, not along with every picture.', '`Path=/token`: chỉ đi tới ba đường này, không kèm theo từng tấm ảnh.']),
    p('The letter itself lives in a variable of the page, not in `localStorage`. After a reload it is gone; then the page first calls `/token/refresh`. A phone app or a script has no cookies in this sense; there the slip goes into the key store of the system.', 'Còn bức thư thì nằm trong một biến của trang, không để trong `localStorage`. Tải lại trang là mất; khi đó trang gọi `/token/refresh` trước tiên. Ứng dụng điện thoại hay script thì không có cookie kiểu này; ở đó phiếu cất trong kho khoá của hệ điều hành.'),
    h('3. Eight tabs wake up', '3. Tám tab cùng thức dậy'),
    p('Somebody opens the laptop in the morning. Eight tabs notice at the same moment that their letter has expired, and all eight send the same slip. One wins; the other seven come with a used slip. By the strict rule that is theft, and an innocent person is thrown out. This is what `GRACE` is for:', 'Buổi sáng có người mở máy ra. Tám tab cùng lúc thấy thư đã hết hạn, và cả tám gửi cùng một tờ phiếu. Một tab thắng; bảy tab còn lại đến với tờ phiếu đã dùng. Theo luật chặt thì đó là trộm, và một người vô tội bị đuổi ra. `GRACE` sinh ra vì chuyện này:'),
    chay({ id: '5-4-tab', o: '5-gate', co: KHO, tep: { 'tabs.py': `
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta

import start  # noqa: F401
from fastapi.testclient import TestClient

import slips
from main import app


def tab(slip: str) -> TestClient:
    client = TestClient(app, base_url="https://tradon.example")
    client.cookies.set("slip", slip, domain="tradon.example", path="/token")
    return client


form = {"username": "C01", "password": "pretend-C01"}
for grace in (-60, 10):
    slips.GRACE = timedelta(seconds=grace)
    client = TestClient(app, base_url="https://tradon.example")
    client.post("/token", data=form)
    tabs = [tab(client.cookies["slip"]) for _ in range(8)]
    with ThreadPoolExecutor(8) as pool:
        answers = list(pool.map(lambda one: one.post("/token/refresh"), tabs))
    codes = Counter(answer.status_code for answer in answers)
    winner = next(answer for answer in answers if answer.is_success)
    after = tab(winner.cookies["slip"]).post("/token/refresh").status_code
    name = "with ten seconds of grace" if grace > 0 else "without grace"
    print(f"{name}: {sorted(codes.items())}, then the winner: {after}")
` }, lenh: 'uv run tabs.py' }),
    p('Exactly one gets through in both cases: `with_for_update=True` locks the row, so the others have to wait and then see that it has been used (Lesson 4.5). With the grace period the seven receive 409, “somebody was faster”: no new slip, but no alarm either. All tabs share the cookie, so the new slip is already there when they try again.', 'Cả hai trường hợp đều có đúng một tab lọt qua: `with_for_update=True` khoá dòng đó lại, nên những tab khác phải chờ rồi thấy phiếu đã dùng (Bài 4.5). Có khoảng ân hạn thì bảy tab kia nhận 409, “có người nhanh hơn”: không được phiếu mới, nhưng cũng không báo động. Các tab dùng chung cookie, nên khi thử lại thì phiếu mới đã nằm sẵn ở đó.'),
    kexau('**An intruder inside the page.** `HttpOnly` prevents reading, not using. A foreign script in your page simply calls `/token/refresh` itself and the browser adds the cookie; the answer contains a fresh letter. As long as the page is open, the script can do everything the person can. So cookies are no excuse for a hole like in Web Security 2.1.\n**The last 15 minutes.** After logging out, a copied letter goes on working until it expires. For most things that is acceptable. For the dangerous ones it is not.\nDefence: let no foreign script in; short letters; for the money or a new password demand the password again, no matter how fresh the letter is; and show people where they are logged in, so that they notice a stranger themselves. That is your lab.', '**Kẻ xấu nằm ngay trong trang.** `HttpOnly` chặn việc đọc, không chặn việc dùng. Một script lạ trong trang chỉ cần tự gọi `/token/refresh`, trình duyệt tự kèm cookie, và câu trả lời chứa một bức thư mới tinh. Chừng nào trang còn mở, script đó làm được mọi thứ người dùng làm được. Vậy cookie không phải cớ để bỏ qua cái lỗ như ở Web Security 2.1.\n**Mười lăm phút cuối.** Đăng xuất rồi, một bức thư bị chép vẫn dùng được tới khi hết hạn. Với phần lớn việc thì chấp nhận được. Với việc nguy hiểm thì không.\nCách phòng: không để script lạ lọt vào; thư ngắn hạn; đụng tới tiền hay đổi mật khẩu thì hỏi lại mật khẩu, thư có mới tới đâu cũng mặc; và cho người ta thấy họ đang đăng nhập ở đâu, để tự họ nhận ra kẻ lạ. Đó là bài tự làm của bạn.'),
  ],
  lab: { phut: 50, viec: [
    ['In `devices.py` (folder `5-gate`): `GET /me/devices` lists where the person is logged in, newest first: `[{"id": …, "device": …, "since": …, "this": true}]`. One login is one entry, no matter how often it has exchanged its slip. `since` is the time of the **login**. `this` marks the one that asks (the letter carries `family`, `me.family`).', 'Trong `devices.py` (thư mục `5-gate`): `GET /me/devices` liệt kê những nơi người này đang đăng nhập, mới nhất đứng trước: `[{"id": …, "device": …, "since": …, "this": true}]`. Mỗi lần đăng nhập là một mục, dù đã đổi phiếu bao nhiêu lần. `since` là lúc **đăng nhập**. `this` đánh dấu nơi đang hỏi (bức thư có mang `family`, đọc ở `me.family`).'],
    ['`DELETE /me/devices/{id}` logs one of them out: 204. An `id` that does not belong to the person: 404, whether it exists or not.', '`DELETE /me/devices/{id}` cho một nơi đăng xuất: 204. `id` không thuộc người này: 404, dù nó có tồn tại hay không.'],
    ['`DELETE /me/devices` logs out all **others**, and answers `{"ended": 2}`, counted in logins, not in slips.', '`DELETE /me/devices` cho mọi nơi **khác** đăng xuất, trả `{"ended": 2}`, đếm theo số lần đăng nhập chứ không theo số phiếu.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-4-lab', o: '5-gate', co: KHO, tep: { 'devices.py': `
from fastapi import APIRouter, HTTPException
from sqlalchemy import delete, func, select

from gate import Me
from store import Db, Slip

router = APIRouter()


@router.get("/me/devices")
def devices(me: Me, db: Db):
    since = func.min(Slip.made).label("since")
    query = select(Slip.family, Slip.device, since).where(Slip.person == me.id)
    query = query.group_by(Slip.family, Slip.device).order_by(since.desc())
    return [
        {"id": one, "device": device, "since": since, "this": one == me.family}
        for one, device, since in db.execute(query)
    ]


@router.delete("/me/devices")
def end_others(me: Me, db: Db):
    others = (Slip.person == me.id, Slip.family != me.family)
    many = db.scalar(select(func.count(Slip.family.distinct())).where(*others))
    db.execute(delete(Slip).where(*others))
    db.commit()
    return {"ended": many}


@router.delete("/me/devices/{family}", status_code=204)
def end_one(family: str, me: Me, db: Db):
    mine = (Slip.person == me.id, Slip.family == family)
    if db.execute(delete(Slip).where(*mine)).rowcount == 0:
        raise HTTPException(404, "no such device")
    db.commit()
`, 'try_devices.py': `
#---
from datetime import UTC, datetime, timedelta

import start  # noqa: F401
from fastapi.testclient import TestClient

from devices import router
from main import app
from slips import clock

app.include_router(router)
now = datetime(2026, 12, 24, 8, tzinfo=UTC)
app.dependency_overrides[clock] = lambda: now


def log_in(who: str, device: str) -> TestClient:
    global now
    now += timedelta(hours=1)
    client = TestClient(app, base_url="https://tradon.example")
    client.headers["user-agent"] = device
    return keep(client, {"username": who, "password": f"pretend-{who}"})


def keep(client: TestClient, form: dict | None = None) -> TestClient:
    path = "/token" if form else "/token/refresh"
    token = client.post(path, data=form).json()["access_token"]
    client.headers["authorization"] = f"Bearer {token}"
    return client


def show(client: TestClient) -> list[str]:
    found = client.get("/me/devices").json()
    for one in found:
        since = datetime.fromisoformat(one["since"]).astimezone(UTC)
        print("->" if one["this"] else "  ", f"{since:%H:%M}", one["device"])
    return [one["id"] for one in found]


other = log_in("C02", "phone of C02")
tablet, laptop, phone = (log_in("C01", d) for d in ("tablet", "laptop", "phone"))
for _ in range(3):
    now += timedelta(minutes=15)
    keep(tablet)
print("C01 looks from the tablet:")
ids = show(tablet)
foreign = other.get("/me/devices").json()[0]["id"]
print("somebody else's:", tablet.delete(f"/me/devices/{foreign}").status_code)
print("the laptop:", tablet.delete(f"/me/devices/{ids[1]}").status_code)
print("the laptop again:", tablet.delete(f"/me/devices/{ids[1]}").status_code)
print("laptop wants a new letter:", laptop.post("/token/refresh").status_code)
log_in("C01", "a strange device")
print("all others:", tablet.delete("/me/devices").json())
show(tablet)
print("C02 is still in:", len(other.get("/me/devices").json()))
` }, lenh: 'uv run try_devices.py' })] },
  tu: [['refresh token', 'A slip to be exchanged for a new letter, once.', 'Tờ phiếu để đổi lấy bức thư mới, một lần.', 'phiếu đổi thư'], ['rotation', 'Every exchange gives a new slip, the old one is used up.', 'Mỗi lần đổi là có phiếu mới, phiếu cũ coi như đã dùng.', 'xoay vòng'], ['HttpOnly', 'A cookie that JavaScript cannot read.', 'Cookie mà JavaScript không đọc được.', 'cookie kín']],
  chot: [['Short letter, long slip, and each slip only once.', 'Thư ngắn hạn, phiếu dài hạn, và mỗi phiếu chỉ một lần.'], ['A used slip that comes back after the grace period closes the whole family.', 'Phiếu đã dùng mà quay lại sau khoảng ân hạn thì huỷ cả bó.'], ['What has to survive an exception is committed before it.', 'Cái gì phải sống sót qua ngoại lệ thì commit trước nó.']],
  nguon: [['RFC 9700: Best Current Practice for OAuth 2.0 Security', ['Section 4.14: rotation and recognising reuse.', 'Mục 4.14: xoay vòng và nhận ra phiếu dùng lại.'], 'https://www.rfc-editor.org/rfc/rfc9700#section-4.14'], ['FastAPI: Response Cookies', ['`set_cookie` and its parameters.', '`set_cookie` và các tham số.'], `${DOC}/advanced/response-cookies/`]],
  lien: [[['Authentication 5.2', 'Xác thực 5.2'], ['Catching theft when a slip comes back, step by step.', 'Bắt kẻ trộm khi phiếu quay lại, từng bước một.'], '/courses/authentication/learn?lessonSlug=auth-5-2-xoay-vong'], [['Web Security 5.1', 'Web Security 5.1'], ['CSRF, and what SameSite changed.', 'CSRF, và SameSite đã thay đổi điều gì.'], '/courses/web-security/learn?lessonSlug=sec-5-1-csrf']],
});

export default [B3, B4];
