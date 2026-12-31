/** Chương 5, Bài 5.1 và 5.2: mật khẩu, đăng nhập, JWT. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, pwdlib 0.4.2, PyJWT 2.15.1, SQLAlchemy 2.1.10, PostgreSQL 18. */
import { bai, h, p, ul, bang, bay, kexau, hinh, ma, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';
const KHO = ['world.py', 'pg.py', 'stock.py'];
const HOI = [...KHO, 'ask.py', 'login.py'];

export const STORE = `
from collections.abc import Iterator
from datetime import datetime
from typing import Annotated

from fastapi import Depends
from sqlalchemy import DateTime, ForeignKey, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from pg import url

# ⟦pre_ping: tries a line from the pool before using it|||pre_ping: thử đường dây trong bể trước khi dùng⟧
engine = create_engine(url(), pool_pre_ping=True)


class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True)}


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    role: Mapped[str]
    depot: Mapped[str | None]


class Account(Base):
    __tablename__ = "accounts"
    person: Mapped[str] = mapped_column(ForeignKey("people.id"), primary_key=True)
    password: Mapped[str]  # ⟦never the password, only its hash|||không bao giờ là mật khẩu, chỉ là bản băm⟧


class Login(Base):
    __tablename__ = "logins"
    key: Mapped[str] = mapped_column(primary_key=True)
    person: Mapped[str] = mapped_column(ForeignKey("people.id"))
    until: Mapped[datetime]


def get_db() -> Iterator[Session]:
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]
`;
export const PASSWORDS = `
from pwdlib import PasswordHash

hasher = PasswordHash.recommended()  # Argon2id
NOBODY = hasher.hash("the password of nobody")


def right(password: str, kept: str | None) -> bool:
    """⟦takes just as long when there is no such account|||không có tài khoản đó thì cũng mất chừng ấy thời gian⟧"""
    fits = hasher.verify(password, kept or NOBODY)
    return fits and kept is not None
`;
export const START = `
from sqlalchemy import select
from sqlalchemy.orm import Session

import pg
from passwords import hasher
from stock import fill
from store import Account, Base, Person, engine

pg.empty()  # ⟦away with the tables of yesterday as well|||bỏ luôn cả những bảng của hôm trước⟧
fill(engine, Base.metadata)
with Session(engine) as db:
    for person in db.scalars(select(Person.id)).all():
        db.add(Account(person=person, password=hasher.hash(f"pretend-{person}")))
    db.commit()
print("everybody has a password now")
`;

const B1 = bai({
  so: '5.1', slug: 'fa-5-1-oauth2-form', ten: ['OAuth2PasswordBearer and the login endpoint', 'OAuth2PasswordBearer và endpoint đăng nhập'],
  h2: ['Name tags out, locks in', 'Bỏ thẻ tên, lắp ổ khoá'],
  moTa: 'Thẻ tên X-User ra về, mật khẩu bước vào: thử đoán mật khẩu từ một bản băm nhanh và một bản băm chậm trên chính máy này; Argon2 qua pwdlib; endpoint /token theo mẫu OAuth2, vé ngẫu nhiên chỉ lưu dấu vân tay; nút Authorize trong /docs; và vì sao câu trả lời nhanh hơn 25 mili giây lại tiết lộ ai có tài khoản.',
  lead: ['Since Chapter 3 people have been walking in with a name tag: `X-User: Q01`, and you were the boss. Today the tags go into the bin. Whoever wants in names a password once and receives a ticket; after that only the ticket counts. And we do it in such a way that a thief who carries off the whole database still cannot log in as anybody.', 'Từ Chương 3 tới giờ, ai cũng đi vào bằng một cái thẻ tên: `X-User: Q01`, thế là thành sếp. Hôm nay vứt thẻ vào thùng rác. Ai muốn vào thì đọc mật khẩu một lần và nhận một tấm vé; từ đó chỉ tấm vé có giá trị. Và ta làm sao cho kẻ trộm có bê đi cả cơ sở dữ liệu cũng không đăng nhập được bằng tên ai.'],
  khoi: [
    p('This chapter needs two more packages. In the folder `tra-don` type `uv sync --all-groups`; that brings everything for the rest of the course. (`uv sync --group login` alone would throw the packages of Chapter 4 out again.)', 'Chương này cần thêm hai gói. Trong thư mục `tra-don`, gõ `uv sync --all-groups`; lệnh đó lấy đủ gói cho phần còn lại của khoá. (Chỉ gõ `uv sync --group login` thì các gói của Chương 4 lại bị gỡ ra.)'),
    h('1. Suppose the table is stolen', '1. Giả sử cái bảng bị trộm'),
    p('It happens: a backup on an open disk, a hole like in Lesson 12.2. So nobody stores passwords, everybody stores a **hash**: easy to compute, impossible to turn round. But the thief does not have to turn it round. They try out: is it `123456`? Is it `hanoi2026`? What counts is **how many tries per second**. Here one core of this computer guesses, against a fast hash and against one that was made for passwords:', 'Chuyện có thật: một bản sao lưu nằm trên ổ đĩa để ngỏ, một cái lỗ như ở Bài 12.2. Vì thế không ai lưu mật khẩu, người ta lưu **bản băm** (hash): tính thì dễ, lần ngược thì không được. Nhưng kẻ trộm đâu cần lần ngược. Nó thử: có phải `123456` không? Có phải `hanoi2026` không? Điều quyết định là **mỗi giây thử được bao nhiêu lần**. Dưới đây một nhân của máy này ngồi đoán, một bên là hàm băm nhanh, một bên là hàm làm riêng cho mật khẩu:'),
    chay({ id: '5-1-doan', o: '5-1-guess', motLan: true, tep: { 'guess.py': `
import hashlib
from time import perf_counter

from pwdlib import PasswordHash


def speed(check, seconds: float = 1.0) -> float:
    start, tries = perf_counter(), 0
    while perf_counter() - start < seconds:
        check(f"guess{tries}")
        tries += 1
    return tries / (perf_counter() - start)


def fast(word: str) -> str:
    return hashlib.sha256(word.encode()).hexdigest()


slow = PasswordHash.recommended()
kept = slow.hash("hanoi2026")

print("two people, one password, SHA-256: ", fast("hanoi2026") == fast("hanoi2026"))
print("two people, one password, Argon2id:", kept == slow.hash("hanoi2026"))
quick, tough = speed(fast), speed(lambda word: slow.verify(word, kept))
print(f"SHA-256:  {quick:>12,.0f} guesses per second")
print(f"Argon2id: {tough:>12,.0f} guesses per second")
print("what is kept:", kept[:31] + "…")
` }, lenh: 'uv run guess.py' }),
    p('A list with ten million well-known passwords: with SHA-256 a matter of seconds, with Argon2id several days, and that **for each single person**. Because the second difference stands in the first two lines: Argon2id mixes in random **salt**. The same password gives a different hash each time, so nobody can compute one big table once and look up everybody in it.', 'Một danh sách mười triệu mật khẩu quen thuộc: với SHA-256 là chuyện vài giây, với Argon2id là nhiều ngày, mà đó mới là **cho một người**. Vì khác biệt thứ hai nằm ở hai dòng đầu: Argon2id trộn thêm **muối** (salt) ngẫu nhiên. Cùng một mật khẩu, mỗi lần ra một bản băm khác, nên không ai tính sẵn được một bảng lớn rồi tra cho tất cả mọi người.'),
    p('In the last line you see how it works: the recipe stands in the hash itself. `m=65536` counts in KiB, so 64 MB of memory, `t=3` three rounds, `p=4` four lanes. `verify` reads the recipe from there. So one day you can make it harder, and old hashes go on working.', 'Dòng cuối cho thấy cách nó làm việc: công thức nằm ngay trong bản băm. `m=65536` tính bằng KiB, tức 64 MB bộ nhớ, `t=3` là ba vòng, `p=4` là bốn làn. `verify` đọc công thức từ đó. Vậy sau này bạn có thể làm nó khó hơn mà bản băm cũ vẫn dùng được.'),
    h('2. The door', '2. Cánh cửa'),
    p('Four files. `store.py` has the tables: people, their accounts, and the tickets that have been given out. `passwords.py` does the comparing. `start.py` throws the old database away, fills everything and gives everybody the password `pretend-` plus their id; run it whenever you want to begin from scratch. This folder stays with us until Lesson 5.5.', 'Bốn tệp. `store.py` chứa các bảng: người, tài khoản của họ, và những tấm vé đã phát. `passwords.py` lo việc so. `start.py` bỏ cơ sở dữ liệu cũ, đổ dữ liệu rồi cho mỗi người mật khẩu là `pretend-` cộng với mã của họ; muốn làm lại từ đầu lúc nào thì chạy nó lúc đó. Thư mục này theo ta tới Bài 5.5.'),
    chay({ id: '5-1-cua', o: '5-gate', co: HOI, app: 'main:app', tep: { 'store.py': STORE, 'passwords.py': PASSWORDS, 'start.py': START, 'main.py': `
import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel

from passwords import right
from store import Account, Db, Login, Person

app = FastAPI(title="Tra Đơn")
bearer = OAuth2PasswordBearer(tokenUrl="token")
EIGHT_HOURS = timedelta(hours=8)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


def fingerprint(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def stop(why: str) -> HTTPException:
    return HTTPException(401, why, headers={"WWW-Authenticate": "Bearer"})


@app.post("/token")
def log_in(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: Db) -> Token:
    account = db.get(Account, form.username)
    if not right(form.password, account and account.password):
        raise stop("wrong name or password")
    token = secrets.token_urlsafe(32)
    until = datetime.now(UTC) + EIGHT_HOURS
    db.add(Login(key=fingerprint(token), person=form.username, until=until))
    db.commit()
    return Token(access_token=token, expires_in=int(EIGHT_HOURS.total_seconds()))


def get_me(token: Annotated[str, Depends(bearer)], db: Db) -> Person:
    login = db.get(Login, fingerprint(token))
    if login is None or login.until < datetime.now(UTC):
        raise stop("please log in")
    return db.get(Person, login.person)


Me = Annotated[Person, Depends(get_me)]


@app.get("/me")
def me(me: Me):
    return {"id": me.id, "name": me.name, "role": me.role}
` }, lenh: ['uv run start.py', 'uv run ask.py /me', 'uv run login.py C01', 'uv run login.py C01 /me', 'uv run login.py C01 --password 123456', 'uv run login.py X99', 'uv run ask.py /me "Authorization:Bearer abc"', 'uv run pg.py "SELECT person, length(key), until > now() AS valid FROM logins"'] }),
    p('Read the answers from top to bottom:', 'Đọc các câu trả lời từ trên xuống:'),
    ul(['**No ticket, no entry.** `OAuth2PasswordBearer` does very little: it takes what stands behind `Authorization: Bearer`, or answers 401. It checks **nothing**. The checking is done by our `get_me`.', '**Không vé, không vào.** `OAuth2PasswordBearer` làm rất ít: lấy phần đứng sau `Authorization: Bearer`, không có thì trả 401. Nó **không** kiểm gì cả. Việc kiểm là của `get_me` do ta viết.'],
      ['**The login is a form**, not JSON: `username`, `password`, in the old way of web pages. The standard OAuth2 wants it like that, and because we follow it, foreign tools know the way. The form has no JSON, so `ask.py` does not help here; `login.py` sends it for you.', '**Đăng nhập là một form**, không phải JSON: `username`, `password`, kiểu cũ của trang web. Chuẩn OAuth2 muốn vậy, và nhờ ta theo chuẩn nên công cụ của người khác biết đường mà dùng. Form không phải JSON nên `ask.py` không giúp được ở đây; `login.py` gửi hộ bạn.'],
      ['**One sentence for two mistakes.** Wrong password and unknown person give the same text. Otherwise the door tells who has an account.', '**Hai lỗi, một câu trả lời.** Sai mật khẩu hay không có người đó đều ra cùng một câu. Nếu không, cái cửa sẽ mách ai có tài khoản.'],
      ['**The table has no tickets**, only their fingerprints, 64 characters. Whoever steals the table can open nothing with it. SHA-256 is enough here, unlike for passwords: nobody guesses 32 random bytes.', '**Trong bảng không có vé**, chỉ có dấu vân tay của vé, 64 ký tự. Trộm được cái bảng cũng không mở được gì. Ở đây SHA-256 là đủ, khác với mật khẩu: 32 byte ngẫu nhiên thì không ai đoán nổi.']),
    hinh(`
 once, with the password            from then on, with the ticket
 ───────────────────────            ─────────────────────────────
 POST /token                        GET /me
   username, password                 Authorization: Bearer 9f…
      │                                  │
      ▼                                  ▼
   Argon2id: slow, on purpose         fingerprint: fast
      │                                  │
      ▼                                  ▼
   new ticket ──▶ fingerprint ──▶ [ logins ] ──▶ who is it?
      │                                             until when?
      ▼
   goes to the caller, once
`, `
 một lần, bằng mật khẩu             từ đó trở đi, bằng vé
 ──────────────────────             ─────────────────────
 POST /token                        GET /me
   username, password                 Authorization: Bearer 9f…
      │                                  │
      ▼                                  ▼
   Argon2id: chậm có chủ ý            dấu vân tay: nhanh
      │                                  │
      ▼                                  ▼
   vé mới ──▶ dấu vân tay ──────▶ [ logins ] ──▶ là ai?
      │                                             tới khi nào?
      ▼
   trao cho bên gọi, một lần duy nhất
`),
    p('Now open `/docs` in the browser. There is a button **Authorize** and a small lock at `/me`. FastAPI has read both from `OAuth2PasswordBearer(tokenUrl="token")`. Log in there as `C01` with `pretend-C01`; from then on the page sends the ticket along.', 'Giờ mở `/docs` trong trình duyệt. Ở đó có nút **Authorize** và một ổ khoá nhỏ cạnh `/me`. FastAPI đọc cả hai từ `OAuth2PasswordBearer(tokenUrl="token")`. Đăng nhập ở đó bằng `C01` với `pretend-C01`; từ đó trang này tự gửi kèm vé.'),
    bay(['the slow hash under async def', 'hàm băm chậm nằm dưới async def'], 'Argon2id computes, it does not wait. Under `async def` it would hold up the whole server for its 25 milliseconds, at every login (Lesson 1.6). So `log_in` is a plain `def` and runs in a thread. And think of the 64 MB: forty logins at the same moment want 2.5 GB. `Depends(…, max_concurrency=4)` from Lesson 3.4 at this one route keeps the crowd in line.', 'Argon2id tính toán chứ không chờ. Nằm dưới `async def` thì lần đăng nhập nào nó cũng giữ chân cả máy chủ trong 25 mili giây (Bài 1.6). Vì thế `log_in` là `def` thường, chạy trong một luồng. Và nhớ con số 64 MB: bốn mươi người đăng nhập cùng lúc đòi 2,5 GB. `Depends(…, max_concurrency=4)` của Bài 3.4 đặt ở đúng đường này sẽ bắt đám đông xếp hàng.'),
    h('3. The stopwatch as a spy', '3. Đồng hồ bấm giờ làm gián điệp'),
    p('Why does `right` compare with the password of nobody when there is no account at all? Take the comparison out, and the sentence stays the same, but the time does not:', 'Vì sao `right` lại đi so với mật khẩu của một người không có thật, khi tài khoản không hề tồn tại? Bỏ phép so đó đi thì câu trả lời vẫn y nguyên, nhưng thời gian thì không:'),
    chay({ id: '5-1-dong-ho', o: '5-gate', motLan: true, co: KHO, tep: { 'stopwatch.py': `
from statistics import median
from time import perf_counter

from passwords import hasher, right

ACCOUNTS = {"C01": hasher.hash("pretend-C01")}


def naive(password: str, kept: str | None) -> bool:
    return kept is not None and hasher.verify(password, kept)


def milliseconds(check, name: str) -> float:
    times = []
    for _ in range(9):
        start = perf_counter()
        check("123456", ACCOUNTS.get(name))
        times.append(perf_counter() - start)
    return median(times) * 1000


for check in (naive, right):
    known, unknown = milliseconds(check, "C01"), milliseconds(check, "X99")
    print(f"{check.__name__}: C01 {known:5.1f} ms   X99 {unknown:5.1f} ms")
` }, lenh: 'uv run stopwatch.py' }),
    kexau('With the first version nobody needs a password to learn something. The attacker sends each address of a stolen list once with any password and looks at the watch: an answer at once means “unknown”, an answer after 25 milliseconds means “has an account here”. For a shop that is a nuisance; for a clinic it is a catastrophe. And with the names that are left over, the real work begins: trying out passwords that these people have used **elsewhere**.\nDefence: the same sentence and the same amount of work on every way out, as in `right`; the same care at “forgot password” and at signing up; a limit on tries per name **and** per address (Lesson 8.4). Against passwords leaked elsewhere only a second factor really helps.', 'Với bản đầu, kẻ xấu chưa cần mật khẩu đã biết được một điều. Nó lấy từng địa chỉ trong một danh sách ăn trộm, gửi một lần với mật khẩu bất kỳ, rồi nhìn đồng hồ: trả lời ngay nghĩa là “không quen”, trả lời sau 25 mili giây nghĩa là “có tài khoản ở đây”. Với một cửa hàng thì đó là phiền; với một phòng khám thì là thảm hoạ. Và với những cái tên còn lại, việc chính mới bắt đầu: thử các mật khẩu mà những người này từng dùng **ở chỗ khác**.\nCách phòng: lối ra nào cũng cùng một câu và cùng một lượng việc, như trong `right`; cẩn thận y như vậy ở chỗ “quên mật khẩu” và chỗ đăng ký; giới hạn số lần thử theo tên **và** theo địa chỉ (Bài 8.4). Còn với mật khẩu lộ từ nơi khác thì chỉ yếu tố thứ hai mới thật sự giúp được.'),
  ],
  lab: { phut: 40, viec: [
    ['In `change.py` (in the folder `5-gate`) an `APIRouter` with `POST /me/password` and the JSON form `{"old": …, "new": …}`. It needs a ticket. Wrong old password: 403. The new one needs 12 to 128 characters and must not contain the id of the person (upper or lower case makes no difference): 422 otherwise. Success: 204, no content.', 'Trong `change.py` (ở thư mục `5-gate`), viết một `APIRouter` có `POST /me/password` nhận JSON `{"old": …, "new": …}`. Phải có vé. Sai mật khẩu cũ: 403. Mật khẩu mới dài từ 12 tới 128 ký tự và không được chứa mã của người đó (không phân biệt hoa thường): sai thì 422. Thành công: 204, không nội dung.'],
    ['Whoever changes the password often does so because somebody else knows it. So all **other** tickets of this person end; the one with which the question came goes on.', 'Người ta đổi mật khẩu thường là vì có kẻ khác biết nó. Vậy mọi tấm vé **khác** của người này hết hiệu lực; tấm vé dùng để gửi yêu cầu này thì vẫn sống.'],
    ['Change and ending happen in one single `commit()`.', 'Đổi mật khẩu và huỷ vé nằm trong đúng một lần `commit()`.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-1-lab', o: '5-gate', co: KHO, tep: { 'change.py': `
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import delete

from main import Me, bearer, fingerprint
from passwords import hasher, right
from store import Account, Db, Login

router = APIRouter()


class Change(BaseModel):
    old: str
    new: Annotated[str, Field(min_length=12, max_length=128)]


@router.post("/me/password", status_code=204)
def change(form: Change, me: Me, token: Annotated[str, Depends(bearer)], db: Db):
    account = db.get(Account, me.id)
    if not right(form.old, account.password):
        raise HTTPException(403, "the old password is wrong")
    if me.id.lower() in form.new.lower():
        raise HTTPException(422, "your id must not be part of the password")
    account.password = hasher.hash(form.new)
    others = Login.key != fingerprint(token)
    db.execute(delete(Login).where(Login.person == me.id, others))
    db.commit()
`, 'try_change.py': `
#---
import start  # noqa: F401
from fastapi import FastAPI
from fastapi.testclient import TestClient

from change import router
from main import app

app.include_router(router)
client = TestClient(app)


def log_in(password: str, who: str = "C01") -> dict:
    form = {"username": who, "password": password}
    answer = client.post("/token", data=form)
    print("   log in:", answer.status_code)
    return {"Authorization": f"Bearer {answer.json().get('access_token')}"}


phone, laptop, stranger = log_in("pretend-C01"), log_in("pretend-C01"), {}
other = log_in("pretend-C02", "C02")
for ticket, old, new in (
    (stranger, "pretend-C01", "a whole new sentence"),
    (phone, "123456", "a whole new sentence"),
    (phone, "pretend-C01", "too short"),
    (phone, "pretend-C01", "hello, I am c01 again"),
    (phone, "pretend-C01", "a whole new sentence"),
):
    form = {"old": old, "new": new}
    answer = client.post("/me/password", json=form, headers=ticket)
    print(answer.status_code, answer.text[:52])
for name, ticket in (("phone", phone), ("laptop", laptop), ("C02", other)):
    print(name, client.get("/me", headers=ticket).status_code)
log_in("pretend-C01")
log_in("a whole new sentence")
` }, lenh: 'uv run try_change.py' })] },
  tu: [['hash', 'A fingerprint: easy to compute, impossible to turn round.', 'Dấu vân tay: tính thì dễ, lần ngược thì không được.', 'bản băm'], ['salt', 'Random bytes that make every hash different.', 'Các byte ngẫu nhiên khiến bản băm nào cũng khác nhau.', 'muối'], ['bearer token', 'A ticket: whoever holds it is let in.', 'Tấm vé: ai cầm thì người đó được vào.', 'vé']],
  chot: [['Passwords: Argon2id. Random tickets: SHA-256 is enough.', 'Mật khẩu: Argon2id. Vé ngẫu nhiên: SHA-256 là đủ.'], ['`OAuth2PasswordBearer` only fetches the ticket. You do the checking.', '`OAuth2PasswordBearer` chỉ đi lấy tấm vé. Kiểm là việc của bạn.'], ['Same sentence, same time, whatever is wrong.', 'Sai chỗ nào cũng cùng một câu, cùng một khoảng thời gian.']],
  nguon: [['FastAPI: Simple OAuth2 with password', ['The form and the bearer header.', 'Form và header bearer.'], `${DOC}/tutorial/security/simple-oauth2/`], ['pwdlib', ['Argon2 and bcrypt behind one small interface.', 'Argon2 và bcrypt sau một giao diện nhỏ.'], 'https://frankie567.github.io/pwdlib/']],
  lien: [[['Authentication 2.2', 'Xác thực 2.2'], ['How to choose and tune the hash, by measuring.', 'Chọn và chỉnh hàm băm, bằng phép đo.'], '/courses/authentication/learn?lessonSlug=auth-2-2-chon-va-chinh'], [['Authentication 6.4', 'Xác thực 6.4'], ['Finding out who has an account, in all variants.', 'Dò xem ai có tài khoản, đủ mọi kiểu.'], '/courses/authentication/learn?lessonSlug=auth-6-4-do-tai-khoan']],
});

export const TOKENS = `
import os
import secrets
from datetime import UTC, datetime, timedelta

import jwt

KEY = os.environ.get("TRADON_KEY") or secrets.token_hex(32)
MINUTES = 15


def write(person: str, use: str = "api", minutes: int = MINUTES, **more) -> str:
    now = datetime.now(UTC)
    claims = {"sub": person, "aud": use, "iat": now, **more}
    claims["exp"] = now + timedelta(minutes=minutes)
    return jwt.encode(claims, KEY, algorithm="HS256")


def read(token: str, use: str = "api") -> dict:
    """⟦the claims, or jwt.InvalidTokenError|||các lời khai, hoặc jwt.InvalidTokenError⟧"""
    must = {"require": ["exp", "sub", "aud"]}
    return jwt.decode(token, KEY, algorithms=["HS256"], audience=use, options=must)
`;

const B2 = bai({
  so: '5.2', slug: 'fa-5-2-jwt-tao-doc', ten: ['Creating and verifying JWTs', 'Tạo và xác minh JWT'],
  h2: ['A letter with a seal', 'Bức thư có con dấu'],
  moTa: 'Mở một JWT mà không cần khoá để thấy ai cũng đọc được nó; chín tấm vé giả thử lần lượt với PyJWT, có tấm không hạn dùng lọt qua nếu quên một tuỳ chọn; đếm câu hỏi tới cơ sở dữ liệu trước và sau; người bị cho nghỉ việc vẫn vào được thêm bao lâu; và một khoá yếu bị đoán ra trong chưa đầy một giây mà không cần đụng tới máy chủ.',
  lead: ['The ticket from Lesson 5.1 is a number like at a cloakroom: worthless without the table that says who it belongs to. So the door asks the table, for each single request. There is another kind: a letter that says itself who the bearer is, with a seal on it. The door then only looks at the seal. That is quick. It also has a price, and nobody should buy it without having seen the bill.', 'Tấm vé ở Bài 5.1 giống số gửi áo: vô nghĩa nếu không có cuốn sổ ghi số đó của ai. Vì thế người gác cửa phải tra sổ, với từng yêu cầu một. Có một kiểu khác: một bức thư tự nói người cầm nó là ai, có đóng dấu. Người gác cửa chỉ cần nhìn con dấu. Vậy thì nhanh. Nó cũng có giá của nó, và đừng ai mua khi chưa xem hoá đơn.'],
  khoi: [
    h('1. Open one, without the key', '1. Mở thử một cái, không cần khoá'),
    p('A **JWT** (JSON Web Token) has three parts with a dot between them: which kind of seal, the content, the seal. We write one and take it apart with nothing but `base64`:', '**JWT** (JSON Web Token) có ba phần, ngăn nhau bằng dấu chấm: loại con dấu, nội dung, con dấu. Ta viết một cái rồi tháo ra, chỉ dùng `base64`:'),
    chay({ id: '5-2-mo', o: '5-2-letter', motLan: true, tep: { 'tokens.py': TOKENS, 'open_it.py': `
import base64
import json

from tokens import write


def unpack(part: str) -> dict:
    return json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))


head, body, seal = write("C01").split(".")
print("head:", unpack(head))
print("body:", unpack(body))
print("seal:", len(seal), "characters, from the first two parts and the key")
` }, lenh: 'uv run open_it.py' }),
    p('Nobody needed the key to read. **A JWT is a postcard, not an envelope.** Whoever holds it reads everything: the browser, every extension in it, whoever finds it in a log. So no telephone number goes into it, no note, no price. What the seal does promise: nobody has changed a character.', 'Đọc thì không ai cần khoá. **JWT là tấm bưu thiếp, không phải phong bì.** Ai cầm nó đều đọc được hết: trình duyệt, mọi tiện ích gắn trong đó, ai nhặt được nó trong nhật ký. Vậy đừng để số điện thoại, ghi chú hay giá tiền vào. Điều con dấu bảo đảm là: chưa ai sửa một chữ nào.'),
    bang([['Claim', 'Lời khai'], ['Means', 'Nghĩa là'], ['What happens without it', 'Thiếu thì sao']],
      ['`sub`', ['subject: who', 'subject: ai'], ['you do not know who is standing there', 'không biết ai đang đứng đó']],
      ['`exp`', ['expires: until when', 'expires: tới khi nào'], ['valid for ever', 'dùng được mãi mãi']],
      ['`aud`', ['audience: for whom, for what', 'audience: dành cho ai, cho việc gì'], ['a ticket for one thing opens another as well', 'vé làm việc này mở được cả việc khác']],
      ['`iat`', ['issued at', 'viết lúc nào'], ['harder to say later which ones to throw out', 'sau này khó nói cần bỏ những cái nào']]),
    h('2. Nine forgeries', '2. Chín tấm vé giả'),
    p('`read` in `tokens.py` looks a bit fussy: a list of algorithms, an audience, a list `require`. Is all that necessary? Let us see what a trusting reader lets through, and what ours does:', 'Hàm `read` trong `tokens.py` trông hơi kỹ tính: danh sách thuật toán, người nhận, danh sách `require`. Có cần tới vậy không? Xem một người đọc dễ tin cho lọt những gì, và hàm của ta thì sao:'),
    chay({ id: '5-2-gia', o: '5-2-letter', tep: { 'forgeries.py': `
import base64
import json

import jwt

from tokens import KEY, read, write


def pack(value: dict) -> str:
    raw = base64.urlsafe_b64encode(json.dumps(value).encode())
    return raw.decode().rstrip("=")


good = write("C01")
head, body, seal = good.split(".")
boss = pack({"sub": "Q01", "aud": "api", "exp": 9_999_999_999})
no_end = jwt.encode({"sub": "C01", "aud": "api"}, KEY, algorithm="HS256")
no_use = jwt.encode({"sub": "C01", "exp": 9_999_999_999}, KEY, algorithm="HS256")
TICKETS = {
    "a good one": good,
    "somebody else's name": f"{head}.{boss}.{seal}",
    "seal cut off": f"{head}.{body}.",
    "head says: no seal": f"{pack({'alg': 'none'})}.{boss}.",
    "sealed with another key": jwt.encode({"sub": "Q01"}, "x" * 32),
    "expired a minute ago": write("C01", minutes=-1),
    "never expires": no_end,
    "only for a tracking link": write("C01", use="track"),
    "does not say what for": no_use,
    "not a ticket at all": "hello",
}


def trusting(token: str) -> dict:
    easy = {"verify_aud": False}
    return jwt.decode(token, KEY, algorithms=["HS256"], options=easy)


def says(reader, token: str) -> str:
    try:
        return f"IN as {reader(token)['sub']}"
    except jwt.InvalidTokenError as error:
        return type(error).__name__


print(f"{'':<26}{'trusting':<24}ours")
for name, token in TICKETS.items():
    print(f"{name:<26}{says(trusting, token):<24}{says(read, token)}")
` }, lenh: 'uv run forgeries.py' }),
    p('The library catches the crude ones by itself. Three slip through with the trusting reader: the ticket that **never expires**, and two that were written for something else or for nobody knows what. All three carry a genuine seal, because your own program has written them, perhaps in another corner, perhaps two years ago. The seal says “this is from us”. It does not say “this is for here”.', 'Những tấm giả thô thì thư viện tự bắt. Với người đọc dễ tin, có ba tấm lọt: tấm **không bao giờ hết hạn**, và hai tấm viết cho việc khác hoặc chẳng rõ cho việc gì. Cả ba đều mang con dấu thật, vì chính chương trình của bạn viết ra, có thể ở một góc khác, có thể từ hai năm trước. Con dấu nói “cái này là của chúng tôi”. Nó không nói “cái này dùng ở đây”.'),
    bay(['the ticket chooses its own lock', 'tấm vé tự chọn ổ khoá'], '`algorithms=["HS256"]` stands in **your** program, as a list with one entry. Never take the value from the head of the ticket (`jwt.get_unverified_header(token)["alg"]`): then the forger decides how the forgery is checked.', '`algorithms=["HS256"]` nằm trong chương trình **của bạn**, là một danh sách đúng một mục. Đừng bao giờ lấy giá trị đó từ phần đầu của tấm vé (`jwt.get_unverified_header(token)["alg"]`): làm vậy là để kẻ làm giả quyết định cách kiểm đồ giả.'),
    h('3. Into the door', '3. Lắp vào cửa'),
    p('Back to the folder `5-gate`. `main.py` becomes shorter: the table `logins` is not needed any more, `log_in` writes a letter, `get_me` reads it. The new route `/door` does the same as `/me` but only looks at the seal. `count.py` counts the questions to PostgreSQL:', 'Trở lại thư mục `5-gate`. `main.py` ngắn đi: không cần bảng `logins` nữa, `log_in` viết một bức thư, `get_me` đọc nó. Đường mới `/door` làm y như `/me` nhưng chỉ nhìn con dấu. `count.py` đếm số câu hỏi gửi tới PostgreSQL:'),
    chay({ id: '5-2-cua', o: '5-gate', co: KHO, tep: { 'tokens.py': TOKENS, 'main.py': `
from typing import Annotated

import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel

from passwords import right
from store import Account, Db, Person
from tokens import MINUTES, read, write

app = FastAPI(title="Tra Đơn")
bearer = OAuth2PasswordBearer(tokenUrl="token")


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = MINUTES * 60


def stop(why: str) -> HTTPException:
    return HTTPException(401, why, headers={"WWW-Authenticate": "Bearer"})


@app.post("/token")
def log_in(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: Db) -> Token:
    account = db.get(Account, form.username)
    if not right(form.password, account and account.password):
        raise stop("wrong name or password")
    return Token(access_token=write(form.username))


def get_id(token: Annotated[str, Depends(bearer)]) -> str:
    try:
        return read(token)["sub"]
    except jwt.InvalidTokenError:
        raise stop("please log in") from None


def get_me(number: Annotated[str, Depends(get_id)], db: Db) -> Person:
    person = db.get(Person, number)
    if person is None:
        raise stop("please log in")
    return person


Me = Annotated[Person, Depends(get_me)]


@app.get("/me")
def me(me: Me):
    return {"id": me.id, "name": me.name, "role": me.role}


@app.get("/door")
def door(number: Annotated[str, Depends(get_id)]):
    return {"id": number}
`, 'count.py': `
import start  # noqa: F401
from fastapi.testclient import TestClient
from sqlalchemy import delete, event
from sqlalchemy.orm import Session

from main import app
from store import Account, Person, engine

seen = []


@event.listens_for(engine, "before_cursor_execute")
def note(connection, cursor, statement, *rest):
    seen.append(statement)


client = TestClient(app)
form = {"username": "D04", "password": "pretend-D04"}
ticket = client.post("/token", data=form).json()["access_token"]
headers = {"Authorization": f"Bearer {ticket}"}


def show(when: str) -> None:
    print(when)
    for path in ("/me", "/door"):
        seen.clear()
        answer = client.get(path, headers=headers)
        print(f"   {path:<6}{answer.status_code}   questions: {len(seen)}")


show("D04 at work:")
with Session(engine) as db:
    db.execute(delete(Account).where(Account.person == "D04"))
    db.execute(delete(Person).where(Person.id == "D04"))
    db.commit()
show("D04 has left the company:")
` }, lenh: 'uv run count.py' }),
    p('There is the bill. `/door` never asks, and therefore it never hears the news. The driver has been dismissed, the account is gone, and the letter still opens the door, for up to 15 minutes. No program can call back a letter that has been sent.', 'Hoá đơn đây rồi. `/door` không bao giờ hỏi, nên cũng không bao giờ biết tin mới. Tài xế đã nghỉ việc, tài khoản đã xoá, mà bức thư vẫn mở được cửa, tới 15 phút nữa. Thư đã gửi thì không chương trình nào gọi về được.'),
    bang([['', ''], ['number + table (5.1)', 'số + cuốn sổ (5.1)'], ['letter + seal (JWT)', 'bức thư + con dấu (JWT)']],
      [['Questions per request', 'Câu hỏi mỗi yêu cầu'], ['one', 'một'], ['none', 'không']],
      [['Lock somebody out', 'Khoá ai đó ở ngoài'], ['at once', 'ngay lập tức'], ['only when it expires', 'chỉ khi nó hết hạn']],
      [['Other services can check it', 'Dịch vụ khác tự kiểm được'], ['only with access to the table', 'chỉ khi đọc được cuốn sổ'], ['with the key alone', 'chỉ cần cái khoá']],
      [['Good for', 'Hợp với'], ['one program with one database', 'một chương trình, một cơ sở dữ liệu'], ['several services, very many requests', 'nhiều dịch vụ, rất nhiều yêu cầu']]),
    p('Be honest about which column you are in. A single FastAPI with a PostgreSQL next to it is well served by the left one; a question by primary key takes a fraction of a millisecond. This course goes on with the letter because you will meet it everywhere, but `get_me` keeps asking the table who the person is **now**. That costs one question and closes the gap. What remains is Lesson 5.4: short letters, and a slip in the table for getting new ones.', 'Hãy thật lòng xem bạn đang ở cột nào. Một ứng dụng FastAPI đứng cạnh một PostgreSQL thì dùng cột trái là đủ tốt; một câu hỏi theo khoá chính chỉ mất một phần của mili giây. Khoá này đi tiếp với bức thư vì đi đâu bạn cũng gặp nó, nhưng `get_me` vẫn hỏi bảng xem **lúc này** người đó là ai. Tốn một câu hỏi, và khe hở được đóng lại. Phần còn lại là chuyện của Bài 5.4: thư ngắn hạn, và một tờ phiếu trong bảng để xin thư mới.'),
    kexau('With HS256 the same key writes and checks. Whoever guesses it writes tickets for everybody, and **you will never see an attempt**: the attacker only needs one ticket of their own (sign up, look into the browser) and then guesses at home, offline, millions of times a second. Below it takes a list of four words with a few endings.', 'Với HS256, cùng một khoá vừa viết vừa kiểm. Ai đoán ra nó thì viết được vé cho bất kỳ ai, mà **bạn không thấy một lần thử nào**: kẻ xấu chỉ cần một tấm vé của chính nó (đăng ký tài khoản, mở trình duyệt ra xem) rồi ngồi nhà mà đoán, không cần mạng, mỗi giây rất nhiều lần. Dưới đây chỉ cần bốn từ với vài cái đuôi.'),
    chay({ id: '5-2-doan-khoa', o: '5-2-letter', motLan: true, tep: { 'weak.py': `
import hashlib
import hmac
import warnings
from base64 import urlsafe_b64decode, urlsafe_b64encode
from itertools import product
from time import perf_counter

import jwt

warnings.simplefilter("ignore", jwt.InsecureKeyLengthWarning)
stolen = jwt.encode({"sub": "C01"}, "tradon2026!", algorithm="HS256")
text, seal = stolen.rsplit(".", 1)
want = urlsafe_b64decode(seal + "=")

start = perf_counter()
words = ("secret", "password", "tradon", "saomai")
for tries, (word, year, end) in enumerate(product(words, range(3000), "!.#1"), 1):
    key = f"{word}{year}{end}".encode()
    if hmac.digest(key, text.encode(), "sha256") == want:
        break
seconds = perf_counter() - start
print(f"the key is {key.decode()!r}: {tries:,} tries in {seconds:.3f} s")

boss = jwt.encode({"sub": "Q01"}, key, algorithm="HS256")
print("and now I am", jwt.decode(boss, "tradon2026!", algorithms=["HS256"])["sub"])
` }, lenh: 'uv run weak.py' }),
    p('**Defence:** a key that nobody has thought up. `secrets.token_hex(32)` makes one; put it into the environment as `TRADON_KEY`, never into the repository (Lesson 2.4). PyJWT warns when a key is shorter than 32 bytes; we had to silence it for the demonstration. Without the variable `tokens.py` rolls a new key at every start: practical at home, since all tickets then end with a restart, and useless with two workers, because they do not know each other’s key. In production a missing key should be a reason not to start.', '**Cách phòng:** một cái khoá không do ai nghĩ ra. `secrets.token_hex(32)` tạo cho bạn một cái; đặt nó vào biến môi trường `TRADON_KEY`, đừng bao giờ để trong kho mã (Bài 2.4). PyJWT có cảnh báo khi khoá ngắn hơn 32 byte; để làm ví dụ này chúng tôi phải bịt miệng nó. Không đặt biến đó thì `tokens.py` tự tung ra khoá mới mỗi lần khởi động: ở nhà thì tiện, vì bật lại là mọi vé hết hiệu lực; có hai worker thì vô dụng, vì chúng không biết khoá của nhau. Trên máy chủ thật, thiếu khoá phải là lý do để không khởi động.'),
  ],
  lab: { phut: 45, viec: [
    ['The receiver of a parcel has no account, but is to see where it is. In `track.py` (folder `5-gate`) a router with `POST /parcels/{code}/link` for people who are logged in: 201 with `{"path": "/track/…"}`, where the dots are a letter for exactly this parcel, use `track`, valid for 7 days. (Whose parcel it is does not matter until Lesson 5.5; any code of the form `SM-` and four digits will do.)', 'Người nhận hàng không có tài khoản, nhưng cần xem đơn đang ở đâu. Trong `track.py` (thư mục `5-gate`), viết một router có `POST /parcels/{code}/link` cho người đã đăng nhập: trả 201 kèm `{"path": "/track/…"}`, chỗ ba chấm là một bức thư dành cho đúng đơn này, công dụng `track`, hạn 7 ngày. (Đơn của ai thì tới Bài 5.5 mới hỏi; mã nào đúng dạng `SM-` và bốn chữ số cũng được.)'],
    ['`GET /track/{token}` without login gives `{"code": …}`. If anything is wrong with the letter: 404, always the same text.', '`GET /track/{token}` không cần đăng nhập, trả `{"code": …}`. Bức thư có gì sai thì 404, lúc nào cũng cùng một câu.'],
    ['The two kinds must not be exchangeable: a login ticket opens no tracking page, a tracking letter does not open `/me`.', 'Hai loại không được đổi chỗ cho nhau: vé đăng nhập không mở được trang theo dõi, thư theo dõi không mở được `/me`.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-2-lab', o: '5-gate', co: KHO, tep: { 'track.py': `
from typing import Annotated

import jwt
from fastapi import APIRouter, HTTPException, Path

from main import Me
from tokens import read, write

router = APIRouter()
Code = Annotated[str, Path(pattern=r"^SM-[0-9]{4}$")]
WEEK = 7 * 24 * 60


@router.post("/parcels/{code}/link", status_code=201)
def link(code: Code, me: Me):
    return {"path": f"/track/{write(code, use='track', minutes=WEEK)}"}


@router.get("/track/{token}")
def track(token: str):
    try:
        return {"code": read(token, use="track")["sub"]}
    except jwt.InvalidTokenError:
        raise HTTPException(404, "this link does not work") from None
`, 'try_track.py': `
#---
import start  # noqa: F401
from fastapi.testclient import TestClient

from main import app
from tokens import read, write
from track import router

app.include_router(router)
client = TestClient(app)
form = {"username": "C01", "password": "pretend-C01"}
ticket = client.post("/token", data=form).json()["access_token"]
mine = {"Authorization": f"Bearer {ticket}"}

print(client.post("/parcels/SM-2020/link").status_code, "without login")
print(client.post("/parcels/2020/link", headers=mine).status_code, "a strange code")
answer = client.post("/parcels/SM-2020/link", headers=mine)
path = answer.json()["path"]
letter = path.removeprefix("/track/")
claims = read(letter, use="track")
print(answer.status_code, "days:", (claims["exp"] - claims["iat"]) // 86_400)
for name, url in (
    ("the link", path),
    ("the first letter changed", f"/track/x{letter[1:]}"),
    ("a login ticket", f"/track/{ticket}"),
    ("last week's link", f"/track/{write('SM-2020', 'track', -1)}"),
):
    answer = client.get(url)
    print(answer.status_code, name, answer.json())
headers = {"Authorization": f"Bearer {letter}"}
print(client.get("/me", headers=headers).status_code, "/me with the link")
` }, lenh: 'uv run try_track.py' })] },
  tu: [['JWT', 'Three parts: kind of seal, content, seal. Readable by everybody.', 'Ba phần: loại dấu, nội dung, con dấu. Ai cũng đọc được.', 'thư có dấu'], ['claim', 'A statement in the letter, such as `sub` or `exp`.', 'Một điều được khai trong thư, như `sub` hay `exp`.', 'lời khai'], ['signature', 'The seal: shows that nobody has changed anything.', 'Con dấu: cho thấy chưa ai sửa gì.', 'chữ ký']],
  chot: [['Signed is not secret. Put nothing into it that others may not read.', 'Có dấu không có nghĩa là bí mật. Đừng để vào đó thứ người khác không được đọc.'], ['Demand `exp` and `aud`; name the algorithm yourself.', 'Đòi cho được `exp` và `aud`; tự chỉ định thuật toán.'], ['What is not looked up cannot be called back.', 'Thứ không tra sổ thì không gọi về được.']],
  nguon: [['FastAPI: OAuth2 with JWT', ['The same with PyJWT and pwdlib.', 'Cũng phần này, với PyJWT và pwdlib.'], `${DOC}/tutorial/security/oauth2-jwt/`], ['PyJWT', ['`require`, `audience` and the errors.', '`require`, `audience` và các loại lỗi.'], 'https://pyjwt.readthedocs.io/en/stable/usage.html']],
  lien: [[['Authentication 4.3', 'Xác thực 4.3'], ['Each claim, and the attack if you leave it out.', 'Từng lời khai, và cú tấn công nếu bạn bỏ qua nó.'], '/courses/authentication/learn?lessonSlug=auth-4-3-cac-claim'], [['Web Security 4.3', 'Web Security 4.3'], ['The traps of JWT.', 'Những cái bẫy của JWT.'], '/courses/web-security/learn?lessonSlug=sec-4-3-jwt']],
});

export default [B1, B2];
