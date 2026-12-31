/** Chương 4, Bài 4.5 tới 4.7: hai người cùng bấm, Lab 4, quiz. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, SQLAlchemy 2.1.10, psycopg 3.3.11, PostgreSQL 18. */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, hinh, ma, chay, phaiRa, giai, quiz, lay } from './_chung.mjs';

export const B5 = bai({
  so: '4.5', slug: 'fa-4-5-hai-nguoi-cung-bam', ten: ['Two people press at the same moment', 'Hai người cùng bấm một lúc'],
  h2: ['One place, twenty winners', 'Một chỗ, hai mươi người thắng'],
  moTa: 'Còn đúng một chỗ, hai mươi người bấm cùng lúc: đo thật thì cả hai mươi đều được báo “đã đặt”, mà con số trong bảng trông vẫn đẹp; ba cách sửa: câu UPDATE có điều kiện, khoá dòng, và số phiên bản cho người sửa lâu; khoá chéo nhau thì PostgreSQL bắn một người, và vì sao cứ xếp thứ tự là hết; người cố tình bấm hai mươi lần để rút tiền hai mươi lần.',
  lead: ['Sao Mai Express picks up parcels at the door; for this evening one single place is left. Twenty shops press “book” in the same second. Your code asks “is there a place left?” before it books. It asks every one of them, politely and correctly. And it says yes twenty times.', 'Sao Mai Express nhận hàng tận nhà; tối nay còn đúng một chỗ. Hai mươi cửa hàng bấm “đặt” trong cùng một giây. Mã của bạn có hỏi “còn chỗ không?” trước khi đặt. Nó hỏi từng người, lịch sự và đúng đắn. Và nó gật đầu hai mươi lần.'],
  khoi: [
    h('1. Ask, think, write', '1. Hỏi, nghĩ, ghi'),
    p('We leave HTTP aside and call the function that a route would call, from twenty threads at once. The `sleep` stands for what lies between question and answer in real life: calculating a price, asking another service.', 'Ta tạm gác HTTP qua một bên và gọi thẳng cái hàm mà một đường sẽ gọi, từ hai mươi luồng cùng lúc. Câu `sleep` đóng vai những việc nằm giữa lúc hỏi và lúc ghi ngoài đời: tính giá, hỏi một dịch vụ khác.'),
    chay({ id: '4-5-dua', o: '4-5-race', co: ['pg.py'], tep: { 'slots.py': `
from concurrent.futures import ThreadPoolExecutor

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from pg import url


class Base(DeclarativeBase):
    pass


class Slot(Base):
    __tablename__ = "slots"
    name: Mapped[str] = mapped_column(primary_key=True)
    places: Mapped[int]


engine = create_engine(url(), pool_size=20)


def rush(book):
    """⟦twenty people press at the same time; who gets a yes?|||hai mươi người bấm cùng lúc; ai được gật đầu?⟧"""
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        db.add(Slot(name="evening", places=1))
        db.commit()

    def one(_):
        with Session(engine) as db:
            return book(db)

    with ThreadPoolExecutor(20) as people:
        yes = sum(people.map(one, range(20)))
    with Session(engine) as db:
        left = db.get(Slot, "evening").places
    print(f"{book.__name__:<12} booked: {yes:>2}   places left: {left}")
`, 'ask_first.py': `
import time

from sqlalchemy.orm import Session

from slots import Slot, rush


def ask_first(db: Session) -> bool:
    slot = db.get(Slot, "evening")
    if slot.places == 0:
        return False
    time.sleep(0.05)
    slot.places -= 1
    db.commit()
    return True


rush(ask_first)
` }, lenh: 'uv run ask_first.py' }),
    hinh(`
   Lan                 table              Minh
    │  how many? ───▶  places: 1          │
    │◀── 1                 1  ◀─── how many?
    │                      1  ───▶ 1      │
    │  1 - 1 = 0           │      1 - 1 = 0
    │  write 0  ───▶       0              │
    │                      0  ◀─── write 0
    ▼                                     ▼
  "booked!"                          "booked!"
`, `
   Lan                cái bảng            Minh
    │  còn mấy? ───▶   places: 1          │
    │◀── 1                 1  ◀─── còn mấy?
    │                      1  ───▶ 1      │
    │  1 - 1 = 0           │      1 - 1 = 0
    │  ghi 0    ───▶       0              │
    │                      0  ◀─── ghi 0
    ▼                                     ▼
  "đã đặt!"                          "đã đặt!"
`),
    p('The mean thing is the second number. Nobody finds a minus 19 in the table. Zero places left, just as it should be. The mistake shows up only in the evening, when one driver has twenty addresses. And with one person at a time, as in every ordinary test, it never happens at all.', 'Oái oăm nằm ở con số thứ hai. Không ai thấy số âm 19 trong bảng. Còn 0 chỗ, y như phải thế. Lỗi chỉ lộ ra vào buổi tối, khi một tài xế cầm hai mươi địa chỉ. Còn nếu mỗi lúc một người, như trong mọi bài test bình thường, thì nó không bao giờ xảy ra.'),
    p('Does a transaction help? No, we have one already. With the usual setting of PostgreSQL (`READ COMMITTED`), it sees to “all or nothing”, but not to “nobody has changed this since I looked”.', 'Có giao dịch thì có đỡ không? Không, ta đang có sẵn rồi. Với mức mặc định của PostgreSQL (`READ COMMITTED`), giao dịch lo chuyện “được cả hoặc không gì cả”, chứ không lo chuyện “từ lúc tôi nhìn tới giờ chưa ai sửa”.'),
    h('2. Two ways to repair it', '2. Hai cách sửa'),
    chay({ id: '4-5-sua', o: '4-5-race', co: ['pg.py'], tep: { 'safe.py': `
import time

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from slots import Slot, rush


def in_one_go(db: Session) -> bool:
    time.sleep(0.05)
    free = Slot.name == "evening", Slot.places > 0
    change = update(Slot).where(*free).values(places=Slot.places - 1)
    left = db.scalar(change.returning(Slot.places))
    db.commit()
    return left is not None


def with_lock(db: Session) -> bool:
    query = select(Slot).where(Slot.name == "evening").with_for_update()
    slot = db.scalars(query).one()
    if slot.places == 0:
        return False
    time.sleep(0.05)
    slot.places -= 1
    db.commit()
    return True


for way in (in_one_go, with_lock):
    rush(way)
` }, lenh: 'uv run safe.py' }),
    ul(['**In one go.** `UPDATE … WHERE places > 0`: question and change are one single statement. PostgreSQL lets only one at a time at this line; the next one has the condition checked **again** on the new value. `returning` tells you whether you were lucky. This is the first choice whenever the condition fits into a `WHERE`.', '**Một nhát.** `UPDATE … WHERE places > 0`: câu hỏi và thay đổi nằm trong một câu lệnh. PostgreSQL chỉ cho mỗi lúc một người đụng vào dòng này; người kế tiếp được kiểm **lại** điều kiện trên giá trị mới. `returning` cho biết bạn có trúng không. Hễ điều kiện viết được vào `WHERE` thì đây là cách chọn đầu tiên.'],
      ['**With a lock.** `SELECT … FOR UPDATE` reads and puts a hand on the line until the commit. All others wait. For decisions that need several steps in Python. Keep it short: whoever asks another service while their hand is on the line makes everybody wait for that service.', '**Có khoá.** `SELECT … FOR UPDATE` vừa đọc vừa đặt tay lên dòng đó cho tới lúc commit. Người khác phải chờ. Dùng cho những quyết định cần nhiều bước trong Python. Giữ thật ngắn thôi: ai vừa đè tay lên dòng vừa đi hỏi dịch vụ khác là bắt tất cả chờ luôn dịch vụ đó.']),
    p('And as a last net, a rule in the table: `CheckConstraint("places >= 0")`. It catches what one day a colleague writes who has not read this lesson.', 'Và một tấm lưới cuối, đặt trong bảng: `CheckConstraint("places >= 0")`. Nó đỡ được thứ mà một ngày nào đó một đồng nghiệp chưa đọc bài này viết ra.'),
    h('3. When people think for minutes', '3. Khi người ta nghĩ mấy phút liền'),
    p('Two dispatchers open the same parcel. One corrects the address, the other writes a note. The second one saves the whole form, with the old address in it. The correction is lost, and nobody has done anything wrong (“lost update”). A lock does not help here: you cannot hold a line while somebody fetches a coffee.', 'Hai điều phối viên cùng mở một đơn. Một người sửa địa chỉ, người kia ghi chú thích. Người thứ hai lưu nguyên tờ khai, trong đó vẫn là địa chỉ cũ. Chỗ sửa mất tiêu, mà chẳng ai làm gì sai (gọi là “lost update”). Khoá dòng không giúp được: không thể giữ một dòng trong lúc người ta đi pha cà phê.'),
    p('Instead every line gets a **version number**. Whoever saves says which version they have seen:', 'Thay vào đó, mỗi dòng có một **số phiên bản**. Ai lưu thì phải nói mình đã xem bản nào:'),
    chay({ id: '4-5-phien-ban', o: '4-5-version', co: ['pg.py', 'ask.py'], app: 'main:app', tep: { 'main.py': `
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.orm.exc import StaleDataError

from pg import url


class Base(DeclarativeBase):
    pass


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    address: Mapped[str]
    note: Mapped[str]
    version: Mapped[int] = mapped_column()
    __mapper_args__ = {"version_id_col": version}


class Form(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    address: str
    note: str
    version: int


engine = create_engine(url())


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        db.add(Parcel(code="SM-2078", address="11 Bến Nước", note=""))
        db.commit()
    yield


app = FastAPI(lifespan=lifespan)


def get_db():
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


@app.get("/parcels/{code}", response_model=Form)
def show(code: str, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    return parcel


@app.put("/parcels/{code}", response_model=Form)
def save(code: str, form: Form, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    changed = HTTPException(409, "somebody was faster; load it again")
    if parcel.version != form.version:
        raise changed
    parcel.address, parcel.note = form.address, form.note
    try:
        db.commit()
    except StaleDataError:
        raise changed from None
    return parcel
` }, lenh: ['uv run ask.py /parcels/SM-2078', 'uv run ask.py PUT /parcels/SM-2078 "address=17 Bến Nước" note= version:=1', 'uv run ask.py PUT /parcels/SM-2078 "address=11 Bến Nước" "note=has a dog" version:=1'] }),
    p('`version_id_col` makes SQLAlchemy count up at every change and add `WHERE version = …` to the `UPDATE` that it writes for a changed object (an `update(Parcel)` that you write yourself is not guarded). If somebody slips in between `get` and `commit`, no line matches, and `StaleDataError` comes. So there are two checks: ours for the minutes in front of the screen, SQLAlchemy’s for the last milliseconds. In HTTP the same idea exists with the headers `ETag` and `If-Match`.', '`version_id_col` khiến SQLAlchemy tăng số này ở mỗi lần sửa và thêm `WHERE version = …` vào câu `UPDATE` mà nó viết cho đối tượng vừa bị sửa (câu `update(Parcel)` bạn tự viết thì không được canh). Nếu có ai chen vào giữa `get` và `commit` thì không dòng nào khớp, và `StaleDataError` bật ra. Vậy có hai lần kiểm: lần của ta cho mấy phút ngồi trước màn hình, lần của SQLAlchemy cho mấy mili giây cuối. Trong HTTP cũng có ý này với hai header `ETag` và `If-Match`.'),
    bang([['', ''], ['Use it when', 'Dùng khi'], ['The loser gets', 'Người thua nhận']],
      ['`UPDATE … WHERE`', ['the condition fits into the statement', 'điều kiện viết gọn được vào câu lệnh'], ['“sold out”, at once', '“hết chỗ”, ngay lập tức']],
      ['`with_for_update()`', ['several steps, but only milliseconds', 'nhiều bước, nhưng chỉ vài mili giây'], ['a short wait', 'chờ một chút']],
      [['version number', 'số phiên bản'], ['a person edits for minutes', 'con người sửa trong vài phút'], ['409, look again', '409, xem lại đi']],
      [['unique column', 'cột duy nhất'], ['something may exist only once', 'thứ chỉ được có một'], ['409, exists already', '409, đã có rồi']]),
    h('4. Two hands, two lines', '4. Hai bàn tay, hai dòng'),
    p('Locks have a trap of their own. Lan swaps places between A and B, Minh between B and A. Each has a hand on one line and reaches for the other:', 'Khoá cũng có cái bẫy riêng. Lan chuyển chỗ từ A sang B, Minh chuyển từ B sang A. Mỗi người đè tay lên một dòng rồi với sang dòng kia:'),
    chay({ id: '4-5-khoa-cheo', o: '4-5-race', co: ['pg.py'], tep: { 'crossed.py': `
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from sqlalchemy import update
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from slots import Base, Slot, engine

Base.metadata.drop_all(engine)
Base.metadata.create_all(engine)
with Session(engine) as db:
    db.add_all([Slot(name="A", places=5), Slot(name="B", places=5)])
    db.commit()


def move(steps, meet=None):
    with Session(engine) as db:
        try:
            for name, change in steps:
                line = update(Slot).where(Slot.name == name)
                db.execute(line.values(places=Slot.places + change))
                if meet:
                    meet.wait()  # ⟦both have one hand on a line|||cả hai đều đang đè tay lên một dòng⟧
                    meet = None
            db.commit()
            return "ok"
        except OperationalError as error:
            return type(error.orig).__name__


lan, minh = [("A", -1), ("B", +1)], [("B", -1), ("A", +1)]
both = Barrier(2)
with ThreadPoolExecutor(2) as people:
    print("crossed:", sorted(people.map(move, (lan, minh), (both, both))))
    print("sorted: ", list(people.map(move, (sorted(lan), sorted(minh)))))
` }, lenh: 'uv run crossed.py' }),
    p('That is a **deadlock**: each waits for the other, for ever. PostgreSQL looks for such knots after one second and cuts one of the two off; their whole transaction is withdrawn. They may simply try again. Better is to avoid the knot: **everybody takes the lines in the same order**, for example by name. Then the second one already waits at the first line and holds nothing that somebody needs.', 'Đó là **deadlock** (khoá chết): người này chờ người kia, mãi mãi. Sau một giây, PostgreSQL đi tìm những nút thắt như vậy và cắt một trong hai; toàn bộ giao dịch của người đó bị rút lại. Người đó chỉ việc làm lại. Tốt hơn là tránh luôn nút thắt: **ai cũng lấy các dòng theo cùng một thứ tự**, ví dụ theo tên. Khi đó người thứ hai đã đứng chờ ngay ở dòng đầu và không giữ thứ gì người khác cần.'),
    kexau('What happens by chance to ordinary people, others do on purpose. A voucher of 50,000 that is valid once; a credit of 100,000 to be paid out. A small script sends the same request twenty times in the same millisecond, and the naive code pays twenty times. This is called a race condition attack, it needs no special knowledge, and in the log everything looks like normal requests from a logged-in customer.\nDefence: money, stock and vouchers only with one of the ways from the table above; a unique column in the table of the payments (Lesson 5.1 of API Design calls it an idempotency key); a limit on the number of requests (Chapter 8); and a test with twenty threads for every place where something runs out.', 'Thứ người thường vướng phải do tình cờ thì có kẻ cố tình làm. Một phiếu giảm 50.000 chỉ dùng một lần; một khoản 100.000 được rút ra. Một đoạn mã nhỏ gửi cùng một yêu cầu hai mươi lần trong cùng một mili giây, và mã ngây thơ trả tiền hai mươi lần. Kiểu này gọi là tấn công race condition, không cần hiểu biết gì đặc biệt, và trong nhật ký thì trông hệt như yêu cầu bình thường của một khách đã đăng nhập.\nCách phòng: tiền, hàng tồn và phiếu giảm giá thì chỉ dùng các cách trong bảng ở trên; một cột duy nhất trong bảng thanh toán (Bài 5.1 của khoá API Design gọi nó là idempotency key); giới hạn số yêu cầu (Chương 8); và một bài test hai mươi luồng cho mọi chỗ có thứ gì đó có thể hết.'),
  ],
  lab: { phut: 50, viec: [
    ['In `wallet.py`: a shop has credit at Sao Mai Express, table `wallets` (`shop` primary key, `money`). Table `payments`: `key` (primary key, chosen by the caller), `shop`, `amount`.', 'Trong `wallet.py`: cửa hàng có tiền gửi sẵn ở Sao Mai Express, bảng `wallets` (`shop` là khoá chính, `money`). Bảng `payments`: `key` (khoá chính, do bên gọi chọn), `shop`, `amount`.'],
    ['`POST /shops/{shop}/pay` with `{"key": …, "amount": …}` (amount at least 1): takes the money away and writes the payment, both or neither. 201 with `{"left": …}`. 409 `not enough money`, also for an unknown shop; 409 `already paid` if the key exists, and then no money may be missing.', '`POST /shops/{shop}/pay` với `{"key": …, "amount": …}` (amount ít nhất là 1): trừ tiền và ghi khoản thanh toán, được cả hai hoặc không gì cả. Trả 201 kèm `{"left": …}`. 409 `not enough money`, cả khi cửa hàng không tồn tại; 409 `already paid` nếu key đã có, và khi đó không được mất đồng nào.'],
    ['It must stay correct with twenty callers at once. First write the version with `if` and see the test fail; then repair it.', 'Phải vẫn đúng khi hai mươi bên gọi cùng lúc. Hãy viết bản dùng `if` trước để thấy bài test đỏ; rồi mới sửa.'],
  ], dat: ['the test gives the output below, five times in a row.', 'bài test ra đúng kết quả bên dưới, năm lần liên tiếp.'],
  giai: [chay({ id: '4-5-lab', o: '4-5-wallet', co: ['pg.py'], tep: { 'wallet.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from pg import url


class Base(DeclarativeBase):
    pass


class Wallet(Base):
    __tablename__ = "wallets"
    shop: Mapped[str] = mapped_column(primary_key=True)
    money: Mapped[int]


class Payment(Base):
    __tablename__ = "payments"
    key: Mapped[str] = mapped_column(primary_key=True)
    shop: Mapped[str]
    amount: Mapped[int]


class Pay(BaseModel):
    key: str = Field(min_length=1, max_length=80)
    amount: int = Field(ge=1)


engine = create_engine(url())
app = FastAPI()


def get_db():
    with Session(engine) as db:
        yield db


@app.post("/shops/{shop}/pay", status_code=201)
def pay(shop: str, form: Pay, db: Annotated[Session, Depends(get_db)]):
    db.add(Payment(key=form.key, shop=shop, amount=form.amount))
    try:
        db.flush()  # ⟦a second caller with this key waits here|||bên gọi thứ hai cùng key sẽ chờ ở đây⟧
    except IntegrityError:
        raise HTTPException(409, "already paid") from None
    enough = Wallet.shop == shop, Wallet.money >= form.amount
    change = update(Wallet).where(*enough)
    change = change.values(money=Wallet.money - form.amount)
    left = db.scalar(change.returning(Wallet.money))
    if left is None:
        raise HTTPException(409, "not enough money")
    db.commit()
    return {"left": left}
`, 'try_wallet.py': `
#---
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from wallet import Base, Payment, Wallet, app, engine

Base.metadata.drop_all(engine)
Base.metadata.create_all(engine)
with Session(engine) as db:
    db.add_all([Wallet(shop="C01", money=100), Wallet(shop="C02", money=100)])
    db.commit()

client = TestClient(app)


def pay(shop, key, amount):
    path = f"/shops/{shop}/pay"
    answer = client.post(path, json={"key": key, "amount": amount})
    return answer.status_code, answer.json().get("detail")


def crowd(jobs):
    with ThreadPoolExecutor(20) as people:
        found = Counter(people.map(lambda job: pay(*job), jobs))
    return dict(sorted(found.items()))


print("different keys:", crowd([("C01", f"a{n}", 30) for n in range(20)]))
print("the same key:  ", crowd([("C02", "b", 30)] * 20))
print("unknown shop:  ", pay("C99", "c", 1), pay("C99", "c", 1))
with Session(engine) as db:
    wallets = select(Wallet.shop, Wallet.money).order_by(Wallet.shop)
    print("money left:    ", dict(db.execute(wallets).all()))
    print("payments:      ", db.scalar(select(func.count(Payment.key))))
` }, lenh: 'uv run try_wallet.py' })] },
  tu: [['race condition', 'The result depends on who happens to be faster.', 'Kết quả tuỳ vào ai tình cờ nhanh hơn.', 'tranh chấp'], ['lost update', 'A change that is silently written over by somebody else.', 'Một thay đổi bị người khác ghi đè mà không ai hay.'], ['row lock', 'A hand on the line until the commit; the others wait.', 'Đè tay lên dòng cho tới lúc commit; người khác chờ.', 'khoá dòng'], ['deadlock', 'Two transactions wait for each other.', 'Hai giao dịch chờ lẫn nhau.', 'khoá chết']],
  chot: [['Asking first and writing afterwards is not enough; do both in one statement.', 'Hỏi trước rồi ghi sau là chưa đủ; hãy làm cả hai trong một câu lệnh.'], ['Milliseconds: lock. Minutes: version number.', 'Vài mili giây: khoá dòng. Vài phút: số phiên bản.'], ['Take several lines always in the same order.', 'Lấy nhiều dòng thì luôn theo cùng một thứ tự.'], ['Where something can run out, test with twenty at once.', 'Chỗ nào có thứ có thể hết thì test hai mươi người cùng lúc.']],
  nguon: [['SQLAlchemy: Configuring a Version Counter', ['version_id_col with all its variants.', 'version_id_col cùng các biến thể.'], 'https://docs.sqlalchemy.org/en/21/orm/versioning.html'], ['PostgreSQL: Transaction Isolation', ['What READ COMMITTED promises and what not.', 'READ COMMITTED hứa gì và không hứa gì.'], 'https://www.postgresql.org/docs/current/transaction-iso.html']],
  lien: [[['PostgreSQL 11.4', 'PostgreSQL 11.4'], ['Locks and deadlocks in plain SQL, in two windows.', 'Khoá và deadlock bằng SQL thuần, trong hai cửa sổ.'], '/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock'], [['API Design 5.1', 'API Design 5.1'], ['The key that lets a caller try again safely.', 'Cái key cho phép bên gọi thử lại mà không sợ.'], '/courses/api-design/learn?lessonSlug=api-5-1-idempotency']],
});

const LG = (t) => fs.readFileSync(new URL(`./_du-lieu/lab4/a/${t}`, import.meta.url), 'utf8');
const TEP4 = ['tables.py', 'migrations/env.py', 'migrations/versions/0001_start.py', 'main.py'];
const MO = chay({ id: '4-6-mo', o: '4-6-lab', co: ['pg.py'], tep: {}, lenh: 'uv run alembic init migrations ⟨1⟩' });
const CHAM = chay({ id: '4-6-cham', o: '4-6-lab', co: ['world.py', 'pg.py', 'stock.py', 'check_lab4.py'], truoc: ['mv migrations da-go && uv run alembic init migrations && cp -R da-go/. migrations/'], tep: Object.fromEntries(TEP4.map((t) => [t, LG(t)])), lenh: 'uv run check_lab4.py' });

export const B6 = bai({
  so: '4.6', slug: 'fa-4-6-lab', ten: ['Lab 4: the parcels on PostgreSQL', 'Lab 4: Tra Đơn trên PostgreSQL'],
  h2: ['Moving day', 'Ngày dọn nhà'],
  moTa: 'Tra Đơn dọn sang PostgreSQL: ba bảng biết tự từ chối điều vô lý, một migration đi được cả hai chiều, sáu đường, danh sách dài mấy cũng nhiều nhất ba câu hỏi, và mỗi xe tối đa sáu đơn dù mười ba người bấm cùng lúc. Bộ chấm xoá sạch cơ sở dữ liệu của thư mục, chạy migration của bạn, gửi câu SQL thô vào bảng, đếm câu hỏi rồi cho cả đám đông ập tới.',
  lead: ['The pretend archive has served well. Today everything moves into a real database, and the marker is not content with polite questions: it writes nonsense straight into your tables, counts every query, and sends thirteen people for the last places on a truck.', 'Phòng lưu trữ giả đã làm xong phần việc của nó. Hôm nay mọi thứ dọn vào một cơ sở dữ liệu thật, và bộ chấm không chỉ hỏi lịch sự: nó ghi thẳng điều vô lý vào bảng của bạn, đếm từng câu truy vấn, và cho mười ba người tranh mấy chỗ cuối trên một chiếc xe.'],
  khoi: [
    h('1. What must be there', '1. Phải có những gì'),
    MO,
    ul(['`tables.py` with your tables and a name `metadata` (`metadata = Base.metadata`, or `SQLModel.metadata`). The address always comes from `pg.url()`.', '`tables.py` chứa các bảng của bạn và một tên `metadata` (`metadata = Base.metadata`, hoặc `SQLModel.metadata`). Địa chỉ luôn lấy từ `pg.url()`.'],
      ['The folder `migrations` with `env.py` and one or more migrations.', 'Thư mục `migrations` với `env.py` và một hoặc nhiều migration.'],
      ['`main.py` with `app`. It builds **no** tables; it must also start when the database is empty.', '`main.py` có `app`. Nó **không** tạo bảng nào; cơ sở dữ liệu trống thì nó vẫn phải bật lên được.']),
    p('Whether `def` or `async def`, SQLAlchemy or SQLModel, one file or five: that is your decision.', 'Dùng `def` hay `async def`, SQLAlchemy hay SQLModel, một tệp hay năm tệp: tuỳ bạn.'),
    bang([['Table', 'Bảng'], ['Columns (more are allowed, if they may be empty)', 'Cột (thêm cột khác cũng được, nếu cột đó được phép trống)']],
      ['`people`', '`id`, `name`, `role`, `depot`, `email`'],
      ['`parcels`', '`code`, `sender`, `receiver`, `depot`, `weight_kg`, `fee`, `status`, `driver`, `promised`'],
      ['`events`', ['`parcel`, `at` (a moment, with time zone), `kind`, `by`, and an automatic number', '`parcel`, `at` (thời điểm, có múi giờ), `kind`, `by`, và một số tự tăng']]),
    p('**The tables themselves refuse:** a code that exists already; a sender, driver, parcel or author (`by`) that does not exist; a weight of 0 or less; a negative fee; a status other than `waiting`, `on_truck`, `delivered`, `returned`, `lost`. Status, kind and the other texts are ordinary text columns.', '**Chính các bảng phải từ chối:** mã đơn đã có; người gửi, tài xế, đơn hay người ghi (`by`) không tồn tại; cân nặng từ 0 trở xuống; cước âm; trạng thái khác `waiting`, `on_truck`, `delivered`, `returned`, `lost`. Trạng thái, loại sự kiện và các chữ khác đều là cột chữ bình thường.'),
    h('2. The contract', '2. Hợp đồng'),
    p('Nobody has to log in this time; that comes in Chapter 5.', 'Lần này chưa ai phải đăng nhập; chuyện đó để Chương 5.'),
    bang([['Question', 'Câu hỏi'], ['Good answer', 'Câu trả lời tốt'], ['Refusals', 'Từ chối']],
      ['`GET /v1/health`', ['`{"ok": true}`, without asking the database', '`{"ok": true}`, không hỏi cơ sở dữ liệu'], ''],
      ['`GET /v1/parcels`', ['a list of lines', 'một danh sách dòng'], '422'],
      ['`GET /v1/parcels/{code}`', ['the card', 'thẻ đơn'], '404'],
      ['`GET /v1/depots/{depot}/numbers`', ['the numbers', 'các con số'], ''],
      ['`POST /v1/parcels`', ['201, the card', '201, thẻ đơn'], '409, 422'],
      ['`POST /v1/parcels/{code}/pickup`', ['the card afterwards', 'thẻ đơn sau đó'], '404, 409, 422'],
      ['`POST /v1/deliveries`', '`{"delivered": 5}`', '404, 409, 422']),
    ul(['**A line:** exactly `code`, `receiver`, `status`, `shop` (the name of the sender), `last` (the kind of the newest event). Sorted by code. `?depot=` and `?status=` filter; `?limit=` 1 to 100, normally 20; `?after=SM-2020` begins behind this code. Unknown depot or status here: 422.', '**Một dòng:** đúng `code`, `receiver`, `status`, `shop` (tên người gửi), `last` (loại của sự kiện mới nhất). Xếp theo mã. `?depot=` và `?status=` để lọc; `?limit=` từ 1 tới 100, bình thường là 20; `?after=SM-2020` thì bắt đầu ngay sau mã đó. Kho hay trạng thái lạ ở đây: 422.'],
      ['**The card:** exactly `code`, `receiver`, `depot`, `weight_kg`, `fee`, `status`, `driver`, `promised`, `shop`, `events`; each event `at` and `kind`, sorted by time; at the same time the one written first comes first.', '**Thẻ đơn:** đúng `code`, `receiver`, `depot`, `weight_kg`, `fee`, `status`, `driver`, `promised`, `shop`, `events`; mỗi sự kiện có `at` và `kind`, xếp theo giờ; trùng giờ thì cái nào ghi trước đứng trước.'],
      ['**The numbers:** the five statuses with their count, also when it is 0, and `fees`, the sum of the fees of the delivered parcels. An unknown depot has zeros everywhere.', '**Các con số:** năm trạng thái kèm số đơn, kể cả khi bằng 0, và `fees` là tổng cước của các đơn đã giao. Kho lạ thì mọi số bằng 0.'],
      ['**A new parcel:** `code` (`SM-` and four digits), `sender`, `receiver` (1 to 80 characters), `depot` (`HN`, `HUE`, `SG`), `weight_kg` (above 0, up to 30), `promised` (a date), nothing else. Fee: 15,000 plus 3,000 for every full kilogram. It is `waiting`, and there is an event `created` by the sender. 409 if the code exists, 422 if the sender does not.', '**Đơn mới:** `code` (`SM-` và bốn chữ số), `sender`, `receiver` (1 tới 80 ký tự), `depot` (`HN`, `HUE`, `SG`), `weight_kg` (trên 0, tới 30), `promised` (một ngày), không gì khác. Cước: 15.000 cộng 3.000 cho mỗi ki lô chẵn. Đơn ở trạng thái `waiting`, và có một sự kiện `created` do người gửi ghi. 409 nếu mã đã có, 422 nếu người gửi không tồn tại.'],
      ['**A pickup:** `{"driver": "D03"}`. A `waiting` parcel becomes `on_truck` with this driver, with an event `on_truck` by this driver. 422 if there is no such driver, 409 if the parcel is not waiting **or the driver has 6 parcels `on_truck` already**.', '**Lấy hàng:** `{"driver": "D03"}`. Đơn đang `waiting` thành `on_truck` với tài xế đó, kèm sự kiện `on_truck` do người ấy ghi. 422 nếu không có tài xế này, 409 nếu đơn không ở trạng thái chờ **hoặc tài xế đã có 6 đơn `on_truck`**.'],
      ['**Deliveries:** `{"codes": […]}`, 1 to 20 texts. All become `delivered`, each with an event by its driver, or none at all. 404 if one does not exist, 409 if one is not `on_truck`; the same code twice: 409 or 422.', '**Giao hàng:** `{"codes": […]}`, từ 1 tới 20 chuỗi. Tất cả thành `delivered`, mỗi đơn kèm một sự kiện do tài xế của nó ghi, hoặc không đơn nào cả. 404 nếu có đơn không tồn tại, 409 nếu có đơn không ở `on_truck`; cùng một mã hai lần: 409 hoặc 422.']),
    p('**The database:**', '**Chuyện cơ sở dữ liệu:**'),
    ul(['The list and the card: at most 3 questions, no matter how long the list. The numbers: at most 2, and counted by PostgreSQL.', 'Danh sách và thẻ đơn: nhiều nhất 3 câu hỏi, danh sách dài mấy cũng vậy. Các con số: nhiều nhất 2, và do PostgreSQL đếm.'],
      ['All these rules also hold when twelve people press at once. No crowd ever gets a 500.', 'Mọi luật trên vẫn đúng khi mười hai người bấm cùng lúc. Đông tới mấy cũng không ai nhận số 500.'],
      ['What was refused leaves no trace, and no transaction stays open.', 'Việc bị từ chối thì không để lại dấu vết, và không giao dịch nào bị bỏ ngỏ.']),
    hinh(`
 pickup of SM-2006 by D03
   │
   ▼
 a hand on the line of D03 ◀── the next one waits here
   │
   ▼
 a hand on the line of SM-2006
   │        └──▶ 404, or 409: not waiting ──┐
   ▼                                        │
 how many are on the truck?                 │
   │        └──▶ 6: 409 ────────────────────┤
   ▼                                        │
 status, driver, event                      │
   │                                        │
   ▼                                        ▼
 commit: hands off               rollback: hands off
`, `
 D03 lấy đơn SM-2006
   │
   ▼
 đè tay lên dòng của D03 ◀── người kế tiếp chờ ở đây
   │
   ▼
 đè tay lên dòng của SM-2006
   │        └──▶ 404, hoặc 409: không chờ ──┐
   ▼                                        │
 trên xe đang có mấy đơn?                   │
   │        └──▶ 6: 409 ────────────────────┤
   ▼                                        │
 trạng thái, tài xế, sự kiện                │
   │                                        │
   ▼                                        ▼
 commit: nhấc tay ra          rollback: nhấc tay ra
`),
    h('3. The marker and the points', '3. Bộ chấm và thang điểm'),
    p('You need not start your API; PostgreSQL is started if it is not running. **`check_lab4.py` empties the database of this folder** several times and fills it with the data of Sao Mai Express; your other folders have databases of their own and stay as they are. To make a crowd really collide, it hangs a small brake on your table `parcels`: every change takes 0.04 seconds.', 'Không cần bật API của bạn; PostgreSQL chưa chạy thì được bật lên. **`check_lab4.py` xoá sạch cơ sở dữ liệu của thư mục này** nhiều lần rồi đổ dữ liệu Sao Mai Express vào; các thư mục khác có cơ sở dữ liệu riêng nên vẫn nguyên. Để đám đông thật sự va vào nhau, nó gắn một cái phanh nhỏ vào bảng `parcels` của bạn: mỗi thay đổi mất 0,04 giây.'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Thirteen groups of questions, 5 points each', 'Mười ba nhóm câu hỏi, mỗi nhóm 5 điểm'], '`check_lab4.py`', '65'],
      [['Migration read and thought through: what would happen if 5 million parcels were in the table already?', 'Migration đã đọc và nghĩ kỹ: nếu trong bảng đã có sẵn 5 triệu đơn thì sao?'], ['a person', 'một người khác'], '10'],
      [['`test_crowd.py`: three tests of your own, one of them with many callers at once', '`test_crowd.py`: ba bài test của riêng bạn, một bài có nhiều bên gọi cùng lúc'], ['a person', 'một người khác'], '10'],
      [['Half a page: what the marker cannot see', 'Nửa trang giấy: những gì bộ chấm không thấy'], ['a person', 'một người khác'], '15']),
    p('How far to trust it: two solutions of different build (SQLAlchemy with `def`; SQLModel with `async def` and a migration in plain SQL) both get 65 points, and 75 mistakes that we planted ourselves one after the other all cost points. No stranger has tried it yet, so expect holes.', 'Tin nó tới đâu: hai lời giải dựng khác kiểu nhau (SQLAlchemy viết bằng `def`; SQLModel viết bằng `async def` với migration bằng SQL thuần) đều đủ 65 điểm, và 75 lỗi do chính chúng tôi cài vào lần lượt từng cái đều mất điểm. Chưa có người lạ nào thử nó, nên chắc vẫn còn lỗ.'),
    phaiRa(CHAM),
    bay(['the lock that blocks the wrong ones', 'cái khoá chặn nhầm người'], 'Whoever writes an event `by` D03 needs the line of D03 for a moment: the foreign key makes sure that this driver does not vanish. A plain `with_for_update()` on that line holds up all of these as well, and together with a round of deliveries it can even end in a deadlock. `with_for_update(key_share=True)` is the gentler hand: it stops other pickups, but not the foreign keys.', 'Ai ghi một sự kiện `by` là D03 thì cần dòng của D03 trong chốc lát: khoá ngoài phải chắc rằng người đó không biến mất. `with_for_update()` trơn trên dòng ấy chặn luôn tất cả những người này, và gặp một chuyến giao hàng thì có thể thành deadlock. `with_for_update(key_share=True)` là bàn tay nhẹ hơn: nó chặn các lượt lấy hàng khác, nhưng không chặn khoá ngoài.'),
    ma('text', `
⟦Stuck?|||Bí à?⟧
  ⟦a form accepts everything            4.1, parts 3 and 4|||tờ khai nhận mọi thứ              4.1, mục 3 và 4⟧
  ⟦MissingGreenlet                      4.2, part 4|||MissingGreenlet                    4.2, mục 4⟧
  ⟦more than 3 questions                4.3, part 2|||quá 3 câu hỏi                      4.3, mục 2⟧
  ⟦500 instead of 409                   4.3, part 4|||500 thay vì 409                    4.3, mục 4⟧
  ⟦alembic check finds something        4.4, parts 3 and 5|||alembic check còn thấy khác        4.4, mục 3 và 5⟧
  ⟦seven parcels on one truck           4.5, part 2|||bảy đơn trên một xe                4.5, mục 2⟧
  ⟦crossed rounds: 500                  4.5, part 4|||hai chuyến chéo nhau: 500          4.5, mục 4⟧
`),
  ],
  lab: { phut: 180, viec: [
    ['First the tables and the migration, until the first three groups are green; for that, a `main.py` with nothing but `app = FastAPI()` is enough. Only then the routes, one after the other.', 'Trước hết làm bảng và migration, tới khi ba nhóm đầu xanh; lúc này `main.py` chỉ cần có mỗi `app = FastAPI()`. Sau đó mới viết các đường, từng đường một.'],
    ['Write `test_crowd.py` with three tests of your own. Before that, take one lock out of your solution on purpose and look whether a test turns red.', 'Viết `test_crowd.py` với ba bài test của riêng bạn. Trước đó hãy cố ý bỏ một chỗ khoá trong lời giải, rồi xem có bài test nào đỏ không.'],
    ['Write the half page. Hints: your list is asked with `?after=` while new parcels keep coming in; does anybody miss one? The marker sees only answers and tables; which of your choices would nobody notice until there are a million parcels?', 'Viết nửa trang giấy. Gợi ý: có người lật danh sách bằng `?after=` trong khi đơn mới vẫn vào; họ có sót đơn nào không? Bộ chấm chỉ thấy câu trả lời và các bảng; lựa chọn nào của bạn sẽ không ai nhận ra cho tới khi có một triệu đơn?'],
  ], dat: ['`65 of 65 points`, your tests are green, and each of them has been red once.', '`65 of 65 points`, test của bạn xanh, và bài nào cũng từng đỏ một lần.'],
  giai: [p('One of many ways. The second solution, with which we tried the marker, counts with `count() FILTER (WHERE …)`, takes `last` from a subquery inside the list, and lets one single dependency open and stamp the transaction for every route: `async with new_session.begin() as db`, with `scope="function"`.', 'Một trong nhiều cách. Lời giải thứ hai mà chúng tôi dùng để thử bộ chấm thì đếm bằng `count() FILTER (WHERE …)`, lấy `last` từ một truy vấn con ngay trong danh sách, và để đúng một dependency mở rồi đóng dấu giao dịch cho mọi đường: `async with new_session.begin() as db`, với `scope="function"`.'), { ve: CHAM.ve }] },
  tu: [['constraint', 'A rule that the table itself watches over.', 'Luật do chính cái bảng canh giữ.', 'ràng buộc'], ['keyset pagination', 'The next page begins behind the last code, not at line 41.', 'Trang sau bắt đầu ngay sau mã cuối, không phải từ dòng 41.', 'phân trang theo khoá']],
  chot: [['The table is the last guard; give it the rules.', 'Cái bảng là người gác cuối cùng; hãy giao luật cho nó.'], ['Count questions, not seconds.', 'Hãy đếm câu hỏi, đừng đếm giây.'], ['A limit such as “at most 6” needs something that everybody has to lock.', 'Giới hạn kiểu “tối đa 6” cần một thứ mà ai cũng phải khoá.']],
});

const B7 = quiz({
  so: '4.7', slug: 'fa-4-7-quiz', ten: ['Chapter 4 quiz', 'Kiểm tra Chương 4'],
  moTa: '10 câu: lớp bảng không kiểm gì, async và bể kết nối, Session thường trong async def, đọc sau commit, N+1, hai lần commit, đổi tên cột, cột bắt buộc, còn một chỗ hai mươi người, deadlock.',
  lead: ['Ten small situations from the archive that now remembers everything.', 'Mười tình huống nhỏ từ phòng lưu trữ nay đã biết nhớ mọi thứ.'],
  tuKiem: [['My Lab 4 has 65 points, and my own tests have been red once.', 'Lab 4 của tôi được 65 điểm, và test của tôi từng đỏ một lần.'], ['I can say how many questions my list sends, without guessing.', 'Tôi nói được danh sách của mình gửi mấy câu hỏi, không phải đoán.'], ['I have read every line of my migration, the way back as well.', 'Tôi đã đọc từng dòng migration của mình, cả đường về.']],
  vt: [2, 0, 3, 1, 2, 1, 0, 3, 1, 2],
  cau: [
    [['`class Parcel(SQLModel, table=True)` has `weight_kg: float = Field(gt=0)` and is the form of a POST route. Somebody sends -2.5. What happens?', '`class Parcel(SQLModel, table=True)` có `weight_kg: float = Field(gt=0)` và được dùng làm tờ khai của một đường POST. Có người gửi -2.5. Chuyện gì xảy ra?'], [['The parcel is saved with -2.5', 'Đơn được lưu với -2.5'], ['422, the rule is broken', '422, phạm luật'], ['The database refuses with a CHECK', 'Cơ sở dữ liệu từ chối bằng CHECK'], ['The value is turned into 0', 'Giá trị bị đổi thành 0']], ['Table classes check nothing, and `gt=0` does not become a rule of the table either. Lesson 4.1.', 'Lớp bảng không kiểm gì, và `gt=0` cũng không thành luật của bảng. Bài 4.1.']],
    [['A route with `def` and one with `await` ask the same slow question, each with a pool of 5 + 10. A hundred people come at once. Which is faster?', 'Một đường viết bằng `def` và một đường dùng `await` cùng hỏi một câu chậm, mỗi bên có bể 5 + 10. Một trăm người tới cùng lúc. Bên nào nhanh hơn?'], [['About equal; the pool decides', 'Xấp xỉ nhau; bể kết nối quyết định'], ['`await`, by about ten times', '`await`, chừng mười lần'], ['`def`, because threads are faster', '`def`, vì luồng nhanh hơn'], ['`await`, as it needs no connection while waiting', '`await`, vì lúc chờ nó không cần kết nối']], ['Fifteen lines are fifteen lines. Lesson 4.2.', 'Mười lăm đường dây thì vẫn là mười lăm đường dây. Bài 4.2.']],
    [['An `async def` route uses an ordinary `Session`. In your own test everything is fine. What threatens in a rush?', 'Một đường `async def` dùng `Session` thường. Lúc bạn tự thử thì mọi thứ đều ổn. Lúc đông người thì có nguy cơ gì?'], [['The whole server can stand still', 'Cả máy chủ có thể đứng im'], ['Only this route becomes a bit slower', 'Chỉ đường này chậm đi một chút'], ['The answers get mixed up between callers', 'Câu trả lời bị lẫn giữa các bên gọi'], ['FastAPI moves it into a thread by itself', 'FastAPI tự chuyển nó vào một luồng']], ['It waits on the event loop, and giving a connection back is work for the same loop. Lesson 4.2.', 'Nó chờ ngay trên vòng lặp sự kiện, mà trả kết nối cũng là việc của vòng lặp đó. Bài 4.2.']],
    [['With `AsyncSession` you write `await db.commit()` and then `return parcel.status`. It ends in `MissingGreenlet`. Why?', 'Với `AsyncSession`, bạn viết `await db.commit()` rồi `return parcel.status`. Kết quả là `MissingGreenlet`. Vì sao?'], [['After the commit, reading wants to send a SELECT', 'Sau commit, việc đọc đòi gửi một câu SELECT'], ['The commit has failed without a message', 'Commit đã hỏng mà không báo'], ['The parcel was deleted by the commit', 'Đơn đã bị commit xoá'], ['`return` must not stand behind `await`', 'Không được đặt `return` sau `await`']], ['An attribute cannot `await`. `expire_on_commit=False` keeps the values. Lesson 4.2.', 'Thuộc tính thì không `await` được. `expire_on_commit=False` giữ lại các giá trị. Bài 4.2.']],
    [['`for parcel in db.scalars(select(Parcel)): print(parcel.events[-1])`, with 120 parcels. How many questions?', '`for parcel in db.scalars(select(Parcel)): print(parcel.events[-1])`, có 120 đơn. Gửi mấy câu hỏi?'], ['121', '1', '2', '240'], ['One for the list and one for the events of each parcel. With `selectinload` it is 2. Lesson 4.3.', 'Một câu cho danh sách và một câu cho sự kiện của mỗi đơn. Dùng `selectinload` thì còn 2. Bài 4.3.']],
    [['A route changes the status, commits, writes the event and commits again. The second commit fails. What is in the database?', 'Một đường đổi trạng thái, commit, ghi sự kiện rồi commit lần nữa. Lần commit thứ hai hỏng. Trong cơ sở dữ liệu có gì?'], [['The new status without an event', 'Trạng thái mới mà không có sự kiện'], ['Nothing of both, all is withdrawn', 'Không có gì cả, mọi thứ được rút lại'], ['Both, PostgreSQL tries again', 'Có cả hai, PostgreSQL tự thử lại'], ['The event without a new status', 'Có sự kiện mà trạng thái không đổi']], ['What has been committed stays. One request, one commit. Lesson 4.3.', 'Thứ đã commit thì ở lại. Một yêu cầu, một lần commit. Bài 4.3.']],
    [['You rename `receiver` to `recipient` in the model and run `alembic revision --autogenerate`. What does the draft contain?', 'Bạn đổi tên `receiver` thành `recipient` trong model rồi chạy `alembic revision --autogenerate`. Trong bản nháp có gì?'], [['Add one column, drop the other', 'Thêm một cột, bỏ cột kia'], ['A renaming with `new_column_name`', 'Một lệnh đổi tên bằng `new_column_name`'], ['Nothing, names are not compared', 'Không có gì, tên không được so'], ['A question whether it is a renaming', 'Một câu hỏi xem có phải đổi tên không']], ['It sees one column too few and one too many. You write the renaming yourself. Lesson 4.4.', 'Nó thấy thiếu một cột và thừa một cột. Lệnh đổi tên thì bạn tự viết. Bài 4.4.']],
    [['A table with a million lines is to get a required column `district`. Which order works?', 'Một bảng có một triệu dòng cần thêm cột bắt buộc `district`. Làm theo thứ tự nào thì được?'], [['Add it empty, fill it, then forbid empty', 'Thêm cột trống, đổ dữ liệu, rồi mới cấm trống'], ['Add it as required, then fill it', 'Thêm luôn cột bắt buộc, rồi đổ dữ liệu'], ['`create_all`, it does all steps by itself', '`create_all`, nó tự làm hết các bước'], ['Drop the table and build it anew', 'Bỏ bảng rồi dựng lại']], ['In the second way PostgreSQL would not know what to write into the old lines. Lesson 4.4.', 'Theo cách thứ hai, PostgreSQL không biết ghi gì vào các dòng cũ. Bài 4.4.']],
    [['One place is left, twenty people press. Which line sees to it that exactly one of them gets it?', 'Còn một chỗ, hai mươi người bấm. Dòng nào bảo đảm đúng một người được?'], ['`UPDATE … SET places = places - 1 WHERE places > 0`', '`if slot.places > 0: slot.places -= 1; db.commit()`', '`SELECT places FROM slots WHERE places > 0`', ['`db.refresh(slot)` right before the `if`', '`db.refresh(slot)` ngay trước `if`']], ['Question and change in a single statement; PostgreSQL checks the condition again for each one. Lesson 4.5.', 'Hỏi và đổi trong một câu lệnh; PostgreSQL kiểm lại điều kiện cho từng người. Bài 4.5.']],
    [['Two requests each lock the parcels A and B, one of them in the other order. PostgreSQL reports `DeadlockDetected`. What removes the cause?', 'Hai yêu cầu cùng khoá đơn A và B, nhưng một bên khoá theo thứ tự ngược lại. PostgreSQL báo `DeadlockDetected`. Cách nào trừ được gốc?'], [['Both take the lines in the same order', 'Cả hai lấy dòng theo cùng một thứ tự'], ['A larger pool, so that nobody has to wait', 'Bể lớn hơn, để không ai phải chờ'], ['A longer `statement_timeout`', '`statement_timeout` dài hơn'], ['A second `commit()` at the end', 'Thêm một lần `commit()` ở cuối']], ['Then the second one already waits at the first line and holds nothing. Lesson 4.5.', 'Khi đó người thứ hai đứng chờ ngay ở dòng đầu và chưa giữ gì. Bài 4.5.']],
  ],
});

export default [B5, B6, B7];
