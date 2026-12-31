/** Chương 4, Bài 4.3 và 4.4: quan hệ, N+1, giao dịch, rồi Alembic. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, SQLAlchemy 2.1.10, Alembic 1.20.1, psycopg 3.3.11, PostgreSQL 18. */
import { bai, h, p, ul, ol, bang, bay, kexau, hinh, ma, chay } from './_chung.mjs';

const KHO = ['world.py', 'pg.py', 'stock.py'];

const TABLES = `
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]
    role: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str] = mapped_column(ForeignKey("people.id"))
    receiver: Mapped[str]
    depot: Mapped[str]
    status: Mapped[str]
    driver: Mapped[str | None] = mapped_column(ForeignKey("people.id"))

    shop: Mapped[Person] = relationship(foreign_keys=[sender])
    events: Mapped[list[Event]] = relationship(order_by="Event.at, Event.id")


class Event(Base):
    __tablename__ = "events"
    id: Mapped[int] = mapped_column(primary_key=True)
    parcel: Mapped[str] = mapped_column(ForeignKey("parcels.code"), index=True)
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    kind: Mapped[str]
    by: Mapped[str] = mapped_column(ForeignKey("people.id"))
`;

const COUNTER = `
from contextlib import contextmanager

from sqlalchemy import event


@contextmanager
def counting(engine):
    seen = []

    def note(connection, cursor, statement, *rest):
        seen.append(statement)

    event.listen(engine, "before_cursor_execute", note)
    try:
        yield seen
    finally:
        event.remove(engine, "before_cursor_execute", note)
`;

export const B3 = bai({
  so: '4.3', slug: 'fa-4-3-quan-he', ten: ['Relationships and queries', 'Quan hệ dữ liệu và truy vấn'],
  h2: ['One hundred and twenty-one questions', 'Một trăm hai mươi mốt câu hỏi'],
  moTa: 'Khoá ngoài giữ luật, relationship cho tiện tay: một dòng parcel.events trông vô hại mà gửi 121 câu hỏi cho 120 đơn; tự viết bộ đếm câu SQL rồi đưa về 2; để cơ sở dữ liệu tự đếm thay vì kéo hết về; giao dịch: một đơn đổi trạng thái mà nhật ký không có gì, vì commit hai lần; đổi lỗi của PostgreSQL thành 404 và 409; và một dòng ghi nhật ký khiến email của người gửi lọt vào câu trả lời.',
  lead: ['For a page that lists 120 parcels with their last event, two questions are enough. The first version that almost everybody writes needs 121. It is correct, every test is green, and on your own computer you do not even notice. In the office of the customer it then takes six seconds.', 'Một trang liệt kê 120 đơn kèm sự kiện mới nhất chỉ cần hai câu hỏi là đủ. Bản đầu tiên mà gần như ai cũng viết thì cần 121. Nó đúng, bài test nào cũng xanh, và trên máy mình bạn còn không để ý. Tới văn phòng của khách thì nó mất sáu giây.'],
  khoi: [
    h('1. Two kinds of connection', '1. Hai kiểu nối'),
    hinh(`
 people                 parcels                 events
┌──────────┐ 1       n ┌─────────────┐ 1     n ┌──────────────┐
│ id    PK │◀──────────│ sender   FK │         │ id        PK │
│ name     │◀──────────│ driver   FK │◀────────│ parcel    FK │
│ role     │           │ code     PK │         │ at, kind     │
│ email    │◀──┐       │ status …    │         │ by        FK │
└──────────┘   │       └─────────────┘         └──────┬───────┘
               └──────────────────────────────────────┘
`),
    ul(['`ForeignKey("people.id")` is a rule **in the database**: no parcel without an existing sender. PostgreSQL watches over it, no matter which program writes.', '`ForeignKey("people.id")` là một luật **trong cơ sở dữ liệu**: không có đơn nào mà người gửi không tồn tại. PostgreSQL canh luật này, bất kể chương trình nào ghi vào.'],
      ['`relationship()` is a convenience **in Python**: from a parcel you get to the shop with `parcel.shop` and to its history with `parcel.events`. It adds no column and no rule.', '`relationship()` là sự tiện tay **trong Python**: từ một đơn, bạn tới cửa hàng gửi bằng `parcel.shop` và tới lịch sử bằng `parcel.events`. Nó không thêm cột nào, cũng không thêm luật nào.']),
    p('The tables stand in `tables.py`. In addition we write a small counter: it notes every statement that goes to the database while the block runs. You will still want to have this one in your job.', 'Các bảng nằm trong `tables.py`. Ta viết thêm một bộ đếm nhỏ: nó ghi lại mọi câu lệnh gửi tới cơ sở dữ liệu trong lúc khối đó chạy. Tới lúc đi làm bạn vẫn sẽ muốn có nó.'),
    chay({ id: '4-3-n1', o: '4-3-relations', co: KHO, tep: { 'tables.py': TABLES, 'counter.py': COUNTER, 'naive.py': `
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from counter import counting
from pg import url
from stock import fill
from tables import Base, Parcel

engine = create_engine(url())
fill(engine, Base.metadata)

with Session(engine) as db, counting(engine) as seen:
    parcels = db.scalars(select(Parcel).order_by(Parcel.code)).all()
    print("after the list:   ", len(seen))
    for parcel in parcels:
        last = parcel.events[-1].kind
    print("with last event:  ", len(seen))
    for parcel in parcels:
        name = parcel.shop.name
    print("with shop:        ", len(seen))
    print(parcel.code, last, len(name) > 0)
    print(" ".join(seen[5].split())[-72:])
` }, lenh: 'uv run naive.py' }),
    p('One question for the list, then one more for each parcel: **N+1**. The attribute `parcel.events` looks like a list that is already there. In truth SQLAlchemy fetches it at the moment you touch it (lazy loading). With the shops it is only 10 more, not 120: there are ten shops, and a session remembers whom it has already fetched.', 'Một câu hỏi cho danh sách, rồi mỗi đơn thêm một câu nữa: **N+1**. Thuộc tính `parcel.events` trông như một danh sách có sẵn. Thật ra SQLAlchemy chỉ đi lấy nó đúng lúc bạn chạm vào (lazy loading, tải lười). Với cửa hàng thì chỉ thêm 10 chứ không phải 120: có mười cửa hàng, và session nhớ những ai nó đã lấy về rồi.'),
    p('Why do you not notice it? Your database is on the same computer, and each question takes a fraction of a millisecond. If it stands in another building and every trip there and back takes 50 milliseconds, 121 trips are six seconds.', 'Vì sao bạn không nhận ra? Cơ sở dữ liệu nằm ngay trên máy bạn, mỗi câu hỏi chưa tới một mili giây. Nếu nó nằm ở toà nhà khác và mỗi lượt đi về mất 50 mili giây, thì 121 lượt là sáu giây.'),
    h('2. Say what you will need', '2. Nói trước mình sẽ cần gì'),
    p('The driver does not go back to the warehouse for each parcel. They take a list. That is what `options(…)` does: you say beforehand which connected things you will touch.', 'Tài xế không quay về kho cho từng kiện. Anh ấy cầm theo một danh sách. `options(…)` làm đúng việc đó: bạn nói trước sẽ chạm vào những thứ nối kèm nào.'),
    chay({ id: '4-3-eager', o: '4-3-relations', co: KHO, tep: { 'eager.py': `
from sqlalchemy import create_engine, func, select
from sqlalchemy.exc import InvalidRequestError
from sqlalchemy.orm import Session, joinedload, raiseload, selectinload

from counter import counting
from pg import url
from stock import fill
from tables import Base, Parcel, Person

engine = create_engine(url())
fill(engine, Base.metadata)
everything = select(Parcel).order_by(Parcel.code)
wanted = everything.options(selectinload(Parcel.events), joinedload(Parcel.shop))

with Session(engine) as db, counting(engine) as seen:
    for parcel in db.scalars(wanted):
        line = parcel.code, parcel.shop.name, parcel.events[-1].kind
    print("list, shop, events:", len(seen))

with Session(engine) as db:
    parcel = db.scalars(everything.options(raiseload("*"))).first()
    try:
        print(parcel.events)
    except InvalidRequestError as error:
        print("raiseload:", error)

with Session(engine) as db, counting(engine) as seen:
    number = func.count(Parcel.code)
    query = select(Parcel.status, number).group_by(Parcel.status)
    print(dict(db.execute(query.order_by(number.desc())).all()))
    query = select(Person.name, number).join(Parcel.shop).group_by(Person.id)
    print(db.execute(query.order_by(number.desc(), Person.id).limit(2)).all())
    print("two reports:", len(seen))
` }, lenh: 'uv run eager.py' }),
    bang([['', ''], ['What it sends', 'Nó gửi gì'], ['Good for', 'Hợp với']],
      ['`joinedload`', ['one question with a JOIN', 'một câu hỏi có JOIN'], ['a single thing: the shop of a parcel', 'một thứ duy nhất: cửa hàng của đơn']],
      ['`selectinload`', ['a second question: `… WHERE parcel IN (…)`', 'thêm một câu hỏi: `… WHERE parcel IN (…)`'], ['a list: the events of a parcel', 'một danh sách: các sự kiện của đơn']],
      ['`raiseload`', ['nothing; it complains', 'không gửi gì; nó báo lỗi'], ['tests, and everything with `await`', 'bài test, và mọi thứ có `await`']]),
    p('Why not JOIN the events as well? Because the row of the parcel would then come back once per event, three times over the line for nothing. And `raiseload` belongs in your toolbox because it turns a silent slowness into a loud mistake. In a table it can also stand permanently: `relationship(lazy="raise")`. With `AsyncSession` you need it anyway: there a hidden question ends in `MissingGreenlet` (Lesson 4.2).', 'Sao không JOIN luôn cả sự kiện? Vì khi đó dòng của đơn sẽ quay về một lần cho mỗi sự kiện, tức là chở ba lần cùng một thứ. Còn `raiseload` đáng có trong hộp đồ nghề vì nó biến sự chậm chạp im lặng thành một lỗi ồn ào. Có thể ghi cố định ngay trong bảng: `relationship(lazy="raise")`. Với `AsyncSession` thì đằng nào bạn cũng cần nó: ở đó một câu hỏi ẩn sẽ kết thúc bằng `MissingGreenlet` (Bài 4.2).'),
    p('And the last two lines are the best answer of all: **do not fetch at all what the database can count itself.** Whoever loads 120 parcels in order to put `len()` around them has moved the warehouse to count the shelves.', 'Còn hai dòng cuối mới là câu trả lời hay nhất: **thứ gì cơ sở dữ liệu tự đếm được thì đừng kéo về.** Tải 120 đơn chỉ để bọc `len()` thì chẳng khác nào dọn cả kho hàng đi để đếm kệ.'),
    h('3. Two stamps are one too many', '3. Hai con dấu là thừa một'),
    p('A driver brings SM-2078 back. That is two changes: the parcel becomes `returned`, and the history gets a line. The id of the driver is mistyped, `D99`, there is no such person. Two versions of the same work:', 'Một tài xế chở SM-2078 về lại. Việc đó gồm hai thay đổi: đơn thành `returned`, và lịch sử thêm một dòng. Mã tài xế gõ nhầm thành `D99`, không có ai như vậy. Cùng một việc, hai cách viết:'),
    chay({ id: '4-3-hai-dau', o: '4-3-relations', co: KHO, tep: { 'stamps.py': `
from datetime import datetime

from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from pg import url
from stock import fill
from tables import Base, Event, Parcel

engine = create_engine(url())
NOW = datetime.fromisoformat("2026-12-24T15:00:00+07:00")


def two_stamps(db: Session, code: str, by: str):
    db.get(Parcel, code).status = "returned"
    db.commit()
    db.add(Event(parcel=code, at=NOW, kind="returned", by=by))
    db.commit()


def one_stamp(db: Session, code: str, by: str):
    db.get(Parcel, code).status = "returned"
    db.add(Event(parcel=code, at=NOW, kind="returned", by=by))
    db.commit()


for work in (two_stamps, one_stamp):
    fill(engine, Base.metadata)
    with Session(engine) as db:
        try:
            work(db, "SM-2078", "D99")
        except IntegrityError as error:
            print(work.__name__, "->", error.orig.diag.constraint_name)
    with Session(engine) as db:
        parcel = db.get(Parcel, "SM-2078")
        print("   ", parcel.status, "| history ends with", parcel.events[-1].kind)
` }, lenh: 'uv run stamps.py' }),
    p('With two stamps the parcel says “returned” and its history says “on the truck”. Nobody knows who brought it back or when, and no program will ever repair that. With one stamp nothing has happened at all, and the driver simply tries again. Everything between two commits is a **transaction**: all or nothing.', 'Với hai con dấu, đơn thì ghi “đã hoàn” mà lịch sử lại ghi “đang trên xe”. Không ai biết ai chở về, lúc nào, và không chương trình nào sửa lại được. Với một con dấu thì coi như chưa có gì xảy ra, tài xế chỉ việc làm lại. Mọi thứ nằm giữa hai lần commit là một **giao dịch** (transaction): được cả, hoặc không gì cả.'),
    ul(['**One request, one `commit`**, at the end, in the route. Functions that help you must not commit: they do not know what else belongs to the same piece of work.', '**Một yêu cầu, một `commit`**, nằm ở cuối, trong đường. Hàm phụ thì không được commit: nó không biết còn việc gì khác cùng thuộc phần việc đó.'],
      ['Need the number of a new row before the end? `db.flush()` sends the `INSERT` but does not stamp it. `event.id` is there afterwards, and a `rollback` takes everything back.', 'Cần số của dòng mới trước khi kết thúc? `db.flush()` gửi câu `INSERT` đi nhưng chưa đóng dấu. Sau đó `event.id` đã có, và `rollback` thì vẫn rút lại được hết.'],
      ['A letter to the customer cannot be rolled back. First commit, then send (Chapter 6).', 'Thư gửi cho khách thì không rút lại được. Commit trước, gửi sau (Chương 6).']),
    h('4. The database says no', '4. Cơ sở dữ liệu nói không'),
    p('`IntegrityError` means: a rule of the tables was broken. Which one is told by `error.orig.diag.constraint_name`, and from that you make an answer that the caller can use.', '`IntegrityError` nghĩa là: một luật của bảng bị phạm. Luật nào thì xem `error.orig.diag.constraint_name`, rồi từ đó bạn dựng câu trả lời mà bên gọi dùng được.'),
    chay({ id: '4-3-khong', o: '4-3-no', co: [...KHO, 'ask.py'], app: 'main:app', tep: { 'tables.py': TABLES, 'main.py': `
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from pg import url
from stock import fill
from tables import Base, Event, Parcel

engine = create_engine(url())


@asynccontextmanager
async def lifespan(app: FastAPI):
    fill(engine, Base.metadata)
    yield


app = FastAPI(title="Tra Đơn", lifespan=lifespan)


def get_db():
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


class Note(BaseModel):
    kind: str
    by: str


BROKEN = {
    "events_parcel_fkey": (404, "no such parcel"),
    "events_by_fkey": (422, "no such person"),
}


@app.post("/parcels/{code}/events", status_code=201)
def note(code: str, form: Note, db: Db):
    event = Event(parcel=code, at=datetime.now(UTC), kind=form.kind, by=form.by)
    db.add(event)
    try:
        db.commit()
    except IntegrityError as error:
        name = error.orig.diag.constraint_name
        if name not in BROKEN:
            raise
        raise HTTPException(*BROKEN[name]) from None
    return {"number": event.id}


class Shop(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    name: str


class ParcelOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    code: str
    status: str
    shop: Shop


@app.get("/parcels/{code}", response_model=ParcelOut)
def show(code: str, db: Db):
    query = select(Parcel).where(Parcel.code == code)
    parcel = db.scalars(query.options(joinedload(Parcel.shop))).one_or_none()
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    return parcel


@app.get("/careless/{code}")
def careless(code: str, db: Db, verbose: bool = False):
    parcel = db.get(Parcel, code)
    if verbose:
        print("shown to", parcel.shop.name)  # ⟦only a line for the log|||chỉ là một dòng nhật ký⟧
    return parcel
` }, lenh: ['uv run ask.py POST /parcels/SM-2078/events kind=on_truck by=D03', 'uv run ask.py POST /parcels/SM-9999/events kind=on_truck by=D03', 'uv run ask.py POST /parcels/SM-2078/events kind=on_truck by=D99', 'uv run ask.py /parcels/SM-2078'] }),
    p('PostgreSQL names a foreign key by itself `table_column_fkey`, a unique column `table_column_key`. A rule that is not in our list is thrown on: a 500 that somebody looks at is better than a wrong excuse. And `from_attributes=True` allows the form to read from an object (`parcel.shop.name`) instead of a dictionary.', 'PostgreSQL tự đặt tên khoá ngoài là `bảng_cột_fkey`, cột duy nhất là `bảng_cột_key`. Luật nào không có trong danh sách của ta thì ném tiếp: một lỗi 500 có người xem vẫn hơn một lời giải thích sai. Còn `from_attributes=True` cho phép tờ khai đọc từ một đối tượng (`parcel.shop.name`) thay vì từ điển.'),
    bay(['after an error the session is stuck', 'sau một lỗi thì session bị kẹt'], 'If you catch an `IntegrityError` and go on working with the same session, the next question ends in `PendingRollbackError`. The transaction is broken, and PostgreSQL refuses everything until it is withdrawn: `db.rollback()`. In our route that is not needed, because we answer and the session is closed.', 'Nếu bạn bắt `IntegrityError` rồi làm tiếp với cùng session đó, câu hỏi kế tiếp kết thúc bằng `PendingRollbackError`. Giao dịch đã hỏng, và PostgreSQL từ chối mọi thứ cho tới khi nó được rút lại: `db.rollback()`. Trong đường của ta thì không cần, vì ta trả lời luôn và session được đóng.'),
    h('5. A line for the log, and an address too many', '5. Một dòng nhật ký, và một địa chỉ bị thừa'),
    p('The route `/careless` returns the row itself, without `response_model`. Same parcel, twice; the second time the only difference is one `print`. (The order of the fields may be different on your side.)', 'Đường `/careless` trả thẳng dòng dữ liệu, không có `response_model`. Cùng một đơn, hỏi hai lần; lần thứ hai chỉ khác đúng một câu `print`. (Thứ tự các trường trên máy bạn có thể khác.)'),
    chay({ id: '4-3-ro', o: '4-3-no', motLan: true, co: [...KHO, 'ask.py'], app: 'main:app', tep: {}, lenh: ['uv run ask.py /careless/SM-2078', 'uv run ask.py /careless/SM-2078 verbose==true'] }),
    kexau('FastAPI writes into the answer what is loaded in the object at that moment. The `print` has touched `parcel.shop`, so the whole shop is loaded, and its e-mail address goes out to everybody who knows a parcel code. The person who wrote the log line has not changed the route at all, and no test compares the complete answer. Whoever tries codes one after the other collects the address book of all customers.\nDefence: never return a row, always a form with `response_model` that lists what may go out; one test per route that compares the **set of the fields**, so that an additional one turns red.', 'FastAPI chép vào câu trả lời những gì đang được tải trong đối tượng đúng lúc đó. Câu `print` đã chạm vào `parcel.shop`, nên nguyên cửa hàng được tải lên, và địa chỉ email của họ đi ra ngoài cho bất cứ ai biết một mã đơn. Người viết dòng nhật ký không hề sửa đường này, và không bài test nào so trọn câu trả lời. Ai thử lần lượt từng mã thì gom được cả sổ địa chỉ khách hàng.\nCách phòng: không bao giờ trả thẳng một dòng, luôn trả một tờ khai qua `response_model` ghi rõ thứ gì được ra ngoài; mỗi đường có một bài test so **tập tên trường**, để thừa một trường là đỏ ngay.'),
  ],
  lab: { phut: 55, viec: [
    ['In `run.py` (next to `tables.py` and `counter.py` of this lesson), `GET /drivers/{id}/run`: `{"driver": name, "parcels": [{"code", "shop", "last"}, …]}` with the parcels `on_truck` of this driver, sorted by code; `shop` is the name of the sender, `last` the kind of the newest event. 404 if the person does not exist **or is no driver**.', 'Trong `run.py` (đặt cạnh `tables.py` và `counter.py` của bài này), `GET /drivers/{id}/run`: `{"driver": tên, "parcels": [{"code", "shop", "last"}, …]}` gồm các đơn đang `on_truck` của tài xế đó, xếp theo mã; `shop` là tên người gửi, `last` là loại của sự kiện mới nhất. Trả 404 nếu người đó không tồn tại **hoặc không phải tài xế**.'],
    ['At most 3 questions to the database, no matter how many parcels.', 'Nhiều nhất 3 câu hỏi tới cơ sở dữ liệu, dù có bao nhiêu đơn.'],
    ['`POST /drivers/{id}/run/{code}/delivered`: the parcel becomes `delivered` **and** gets an event `delivered` by this driver, in one transaction; the answer is 201 with `{"event": number}`. 404 if the parcel does not exist, 409 if it is not on the truck of this driver.', '`POST /drivers/{id}/run/{code}/delivered`: đơn thành `delivered` **và** có thêm sự kiện `delivered` do tài xế đó ghi, trong cùng một giao dịch; trả 201 kèm `{"event": số}`. 404 nếu đơn không tồn tại, 409 nếu đơn không nằm trên xe của tài xế này.'],
  ], dat: ['the test gives the output below: 5 parcels with 3 questions, and after the delivery 4 are left.', 'bài test ra đúng kết quả bên dưới: 5 đơn với 3 câu hỏi, và giao xong một đơn thì còn 4.'],
  giai: [chay({ id: '4-3-lab', o: '4-3-relations', co: KHO, tep: { 'run.py': `
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, joinedload, selectinload

from pg import url
from tables import Event, Parcel, Person

engine = create_engine(url())
app = FastAPI()


def get_db():
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


def the_driver(id: str, db: Db) -> Person:
    person = db.get(Person, id)
    if person is None or person.role != "driver":
        raise HTTPException(404, f"no driver {id}")
    return person


Driver = Annotated[Person, Depends(the_driver)]


@app.get("/drivers/{id}/run")
def run(driver: Driver, db: Db):
    mine = Parcel.driver == driver.id, Parcel.status == "on_truck"
    query = select(Parcel).where(*mine).order_by(Parcel.code)
    query = query.options(joinedload(Parcel.shop), selectinload(Parcel.events))
    return {
        "driver": driver.name,
        "parcels": [
            {
                "code": parcel.code,
                "shop": parcel.shop.name,
                "last": parcel.events[-1].kind,
            }
            for parcel in db.scalars(query)
        ],
    }


@app.post("/drivers/{id}/run/{code}/delivered", status_code=201)
def delivered(code: str, driver: Driver, db: Db):
    parcel = db.get(Parcel, code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    if (parcel.driver, parcel.status) != (driver.id, "on_truck"):
        raise HTTPException(409, f"{code} is not on your truck")
    now = datetime.now(UTC)
    event = Event(parcel=code, at=now, kind="delivered", by=driver.id)
    parcel.status = "delivered"
    db.add(event)
    db.commit()
    return {"event": event.id}
`, 'try_run.py': `
#---
from fastapi.testclient import TestClient

from counter import counting
from run import app, engine
from stock import fill
from tables import Base

fill(engine, Base.metadata)
with TestClient(app) as client:
    with counting(engine) as seen:
        run = client.get("/drivers/D04/run").json()
    print(run["driver"], len(run["parcels"]), "parcels")
    print(run["parcels"][0])
    print("questions:", len(seen), "ok" if len(seen) <= 3 else "too many")
    for path in ("D04/run/SM-2014", "D04/run/SM-2014", "D04/run/SM-2078"):
        answer = client.post(f"/drivers/{path}/delivered")
        print(path, answer.status_code)
    print(len(client.get("/drivers/D04/run").json()["parcels"]), "left")
    print([client.get(f"/drivers/{id}/run").status_code for id in ("P01", "X")])
` }, lenh: 'uv run try_run.py' })] },
  tu: [['foreign key', 'A column whose value must exist in another table.', 'Cột có giá trị bắt buộc phải tồn tại ở bảng khác.', 'khoá ngoài'], ['lazy loading', 'Fetching connected rows only when they are touched.', 'Chỉ đi lấy dòng nối kèm khi bị chạm tới.', 'tải lười'], ['N+1', 'One question for the list and one more for every line.', 'Một câu hỏi cho danh sách, rồi mỗi dòng thêm một câu.'], ['transaction', 'Several changes that count together or not at all.', 'Nhiều thay đổi cùng có hiệu lực, hoặc không gì cả.', 'giao dịch']],
  chot: [['Count the questions; the clock on your computer hides them.', 'Hãy đếm số câu hỏi; đồng hồ trên máy bạn che mất chúng.'], ['`selectinload` for lists, `joinedload` for a single thing.', '`selectinload` cho danh sách, `joinedload` cho một thứ duy nhất.'], ['One request, one commit.', 'Một yêu cầu, một lần commit.'], ['Never return a row; return a form.', 'Đừng trả thẳng một dòng; hãy trả một tờ khai.']],
  nguon: [['SQLAlchemy: Relationship Loading Techniques', ['All loading ways, with the SQL they send.', 'Mọi cách tải, kèm câu SQL chúng gửi đi.'], 'https://docs.sqlalchemy.org/en/21/orm/queryguide/relationships.html'], ['PostgreSQL: Error codes', ['The codes behind IntegrityError.', 'Các mã đứng sau IntegrityError.'], 'https://www.postgresql.org/docs/current/errcodes-appendix.html']],
  lien: [[['PostgreSQL 3.2', 'PostgreSQL 3.2'], ['Foreign keys and what happens on deletion.', 'Khoá ngoài và chuyện gì xảy ra khi xoá.'], '/courses/postgresql/learn?lessonSlug=postgresql-3-2-khoa-ngoai'], [['PostgreSQL 11.1', 'PostgreSQL 11.1'], ['Transactions in plain SQL.', 'Giao dịch bằng SQL thuần.'], '/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich']],
});

const BANG = (cot) => `
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
${cot}
`;
const V1 = BANG('    receiver: Mapped[str]\n    fee: Mapped[int]');
const V2 = BANG('    recipient: Mapped[str]\n    fee: Mapped[int]');
const V3 = BANG('    recipient: Mapped[str]\n    fee: Mapped[int]\n    district: Mapped[str]');
const DON = `INSERT INTO parcels VALUES ('SM-3001', 'Lan', 15000), ('SM-3002', 'Minh', 0)`;
/* Mỗi khối chạy trong thư mục mới: dựng lại những gì người học đã có sau các khối trước (init, bản 0001, dữ liệu, các bản viết tay). */
const DUNG_LAI = [
  'mv migrations da-go && uv run alembic init migrations && cp da-go/env.py migrations/env.py',
  `cp tables.py nay.py && cat > tables.py <<'HET'${V1}HET`,
  `uv run alembic revision --autogenerate -m parcels --rev-id 0001 && mv nay.py tables.py`,
  `uv run alembic upgrade head && uv run pg.py "${DON}"`,
];
const TU_VIET = 'if [ -d da-go/versions ]; then cp da-go/versions/*.py migrations/versions/; fi';
const sauHai = [...DUNG_LAI, 'cp da-go/versions/0002_recipient.py migrations/versions/ && uv run alembic upgrade head'];

export const B4 = bai({
  so: '4.4', slug: 'fa-4-4-alembic', ten: ['Migrations with Alembic', 'Migration với Alembic'],
  h2: ['The renovation while people live in the house', 'Sửa nhà khi người vẫn đang ở'],
  moTa: 'create_all không bao giờ sửa bảng đã có, và im lặng về chuyện đó; Alembic ghi mỗi lần đổi bảng thành một tệp có số thứ tự; đổi tên một cột thì máy hiểu thành xoá cột cũ, và tên khách mất sạch nếu bạn không đọc; thêm cột bắt buộc vào bảng đã có dữ liệu bằng ba bước; những thứ autogenerate bỏ sót; đổi bản khi bản cũ còn đang chạy; và vì sao tài khoản của web không được có quyền xoá bảng.',
  lead: ['Your program is easy to replace: stop the old one, start the new one. The table is not. It holds the parcels of three years, and there is only one of it. So whoever changes a table is renovating a house in which people live. For that you need a plan with numbered steps, and somebody who reads it before the first wall comes down.', 'Chương trình thì dễ thay: tắt bản cũ, bật bản mới. Cái bảng thì không. Nó giữ đơn hàng của ba năm, và chỉ có một. Vậy ai đổi một cái bảng là đang sửa căn nhà có người ở. Việc đó cần một bản kế hoạch đánh số từng bước, và một người đọc nó trước khi bức tường đầu tiên bị đập.'],
  khoi: [
    h('1. `create_all` keeps quiet', '1. `create_all` cứ im lặng'),
    p('So far `create_all` has made our tables. Yesterday’s model has two columns, today’s has a third one:', 'Tới giờ `create_all` vẫn tạo bảng cho ta. Model hôm qua có hai cột, model hôm nay thêm cột thứ ba:'),
    chay({ id: '4-4-im', o: '4-4-silent', co: ['pg.py'], tep: { 'silent.py': `
from sqlalchemy import create_engine, inspect, select
from sqlalchemy.exc import ProgrammingError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from pg import url


class Yesterday(DeclarativeBase):
    pass


class Today(DeclarativeBase):
    pass


class OldParcel(Yesterday):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    receiver: Mapped[str]


class Parcel(Today):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    receiver: Mapped[str]
    district: Mapped[str]


engine = create_engine(url())
Yesterday.metadata.create_all(engine)
Today.metadata.create_all(engine)
print("no error;", [c["name"] for c in inspect(engine).get_columns("parcels")])
with Session(engine) as db:
    try:
        db.scalars(select(Parcel)).all()
    except ProgrammingError as error:
        print(str(error.orig).splitlines()[0])
` }, lenh: 'uv run silent.py' }),
    p('`create_all` asks only: “is there a table of this name?”. If so, it goes on. The mistake shows up later, with the first visitor. For a table that is meant to stay, we need another tool.', '`create_all` chỉ hỏi: “có bảng nào tên này chưa?”. Có rồi thì nó đi tiếp. Lỗi chỉ lộ ra sau đó, với người dùng đầu tiên. Bảng nào cần giữ lại lâu dài thì ta phải dùng công cụ khác.'),
    h('2. The first numbered step', '2. Bước đầu tiên có đánh số'),
    p('**Alembic** comes from the makers of SQLAlchemy. Each change of the tables is a small Python file, a **migration**, with a way there (`upgrade`) and a way back (`downgrade`). The files lie in Git next to the code. In the database Alembic keeps a tiny table with a single line: how far have we got?', '**Alembic** do chính nhóm làm SQLAlchemy viết. Mỗi lần đổi bảng là một tệp Python nhỏ, gọi là **migration**, có đường đi (`upgrade`) và đường về (`downgrade`). Các tệp nằm trong Git cạnh mã nguồn. Còn trong cơ sở dữ liệu, Alembic giữ một bảng bé xíu chỉ có một dòng: đã tới bước nào rồi?'),
    chay({ id: '4-4-khoi-dau', o: '4-4-alembic', co: ['pg.py'], tep: { 'tables.py': V1 }, lenh: 'uv run alembic init migrations ⟨1⟩' }),
    p('That made `alembic.ini` and the folder `migrations`. In it replace the whole content of `env.py` with this shorter version. It says two things: where the database is, and what the tables should look like. `look.py` prints the interesting half of a migration; you may just as well open the file in your editor. (To begin this lesson again, take a new folder: `uv run fresh.py 4-4-again`.)', 'Lệnh đó tạo ra `alembic.ini` và thư mục `migrations`. Trong đó, thay toàn bộ nội dung `env.py` bằng bản ngắn dưới đây. Nó nói hai điều: cơ sở dữ liệu ở đâu, và các bảng cần trông ra sao. `look.py` in nửa đáng đọc của một migration; bạn mở thẳng tệp trong trình soạn thảo cũng được. (Muốn làm lại bài này từ đầu thì tạo thư mục mới: `uv run fresh.py 4-4-again`.)'),
    chay({ id: '4-4-dau-tien', o: '4-4-alembic', co: ['pg.py'], truoc: [DUNG_LAI[0]], tep: { 'migrations/env.py': `
from alembic import context
from sqlalchemy import create_engine

from pg import url
from tables import Base

# ⟦wait at most 3 seconds for a table that somebody is using|||chờ tối đa 3 giây nếu bảng đang có người dùng⟧
engine = create_engine(url(), connect_args={"options": "-c lock_timeout=3000"})

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
`, 'look.py': `
import sys
from pathlib import Path

for path in Path("migrations/versions").glob(f"{sys.argv[1]}*.py"):
    text = path.read_text(encoding="utf-8")
    print(text[text.index("def upgrade"):])
` }, lenh: ['uv run alembic revision --autogenerate -m parcels --rev-id 0001 ⟨1⟩', 'uv run look.py 0001', 'uv run alembic upgrade head', 'uv run alembic current', `uv run pg.py "${DON}"`] }),
    ul(['`revision --autogenerate` compares the model with the real database and writes down the difference. It **changes nothing**; it only makes a proposal.', '`revision --autogenerate` so model với cơ sở dữ liệu thật rồi ghi ra chỗ khác nhau. Nó **không đổi gì cả**; nó chỉ đưa ra đề nghị.'],
      ['`upgrade head` carries out all steps that are still missing, up to the newest one. `current` tells you how far you are.', '`upgrade head` làm hết các bước còn thiếu, tới bước mới nhất. `current` cho biết bạn đang ở đâu.'],
      ['Without `--rev-id`, Alembic invents a name such as `3f1c9a27be04`. That is better in a team, because two people would both choose `0002`. We number, so that you can follow.', 'Không có `--rev-id` thì Alembic tự đặt một cái tên kiểu `3f1c9a27be04`. Làm nhóm thì cách đó hơn, vì hai người sẽ cùng chọn `0002`. Ở đây ta đánh số cho dễ theo dõi.']),
    h('3. The machine does not know what you meant', '3. Máy không biết ý bạn là gì'),
    p('There are now two parcels in the table. A colleague thinks that `recipient` sounds better than `receiver` and renames the attribute. One word. Ask for the proposal and read it before you look at our remark:', 'Giờ trong bảng đã có hai đơn. Một bạn cùng nhóm thấy `recipient` nghe hay hơn `receiver` nên đổi tên thuộc tính. Đúng một chữ. Hãy xin bản đề nghị rồi đọc nó, trước khi xem lời của chúng tôi:'),
    chay({ id: '4-4-doi-ten', o: '4-4-alembic', co: ['pg.py'], truoc: DUNG_LAI, tep: { 'tables.py': V2 }, lenh: ['uv run alembic revision --autogenerate -m recipient --rev-id 0002 ⟨1⟩', 'uv run look.py 0002'] }),
    p('Make a new, empty column, and **drop the column `receiver`**. The names of all customers would be gone. The machine sees an old column that is missing and a new one that is additional; it cannot know that they are the same. Here the new column may not be empty, so PostgreSQL would at least refuse. Had we written `str | None`, it would have gone through without a word.', 'Tạo một cột mới trống trơn, rồi **xoá cột `receiver`**. Tên của toàn bộ khách sẽ mất. Máy chỉ thấy thiếu một cột cũ và thừa một cột mới; nó không thể biết hai cột đó là một. Ở đây cột mới không được phép trống nên ít ra PostgreSQL còn từ chối. Nếu ta viết `str | None` thì nó đã trót lọt mà không nói một lời.'),
    p('So the rule of this lesson is: **autogenerate writes the draft, you write the migration.** Replace the file with this:', 'Vậy luật của bài này là: **autogenerate viết bản nháp, còn bạn viết migration.** Thay tệp đó bằng:'),
    chay({ id: '4-4-sua', o: '4-4-alembic', co: ['pg.py'], truoc: [...DUNG_LAI, TU_VIET], tep: { 'migrations/versions/0002_recipient.py': `
"""rename receiver to recipient"""

from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.alter_column("parcels", "receiver", new_column_name="recipient")


def downgrade() -> None:
    op.alter_column("parcels", "recipient", new_column_name="receiver")
` }, lenh: ['uv run alembic upgrade head', 'uv run pg.py "SELECT * FROM parcels"', 'uv run alembic check'] }),
    p('Lan and Minh are still there. `alembic check` compares once more and finds no difference; it changes nothing and ends with an error if somebody has altered the model and forgotten the migration. That is a line for your CI (Chapter 11).', 'Lan và Minh vẫn còn đó. `alembic check` so lại một lần nữa và không thấy chỗ nào khác; nó không đổi gì, và kết thúc bằng lỗi nếu ai đó sửa model mà quên viết migration. Dòng đó đáng để vào CI (Chương 11).'),
    h('4. A required column in a full table', '4. Cột bắt buộc trong bảng đã có dữ liệu'),
    p('Every parcel is to get a district, and none may be without. In the model: `district: Mapped[str]`. The draft of the machine adds the column in one go:', 'Mỗi đơn phải có quận, không đơn nào được thiếu. Trong model: `district: Mapped[str]`. Bản nháp của máy thêm cột đó trong một nhát:'),
    chay({ id: '4-4-bat-buoc', o: '4-4-alembic', co: ['pg.py'], truoc: sauHai, tep: { 'tables.py': V3 }, lenh: ['uv run alembic revision --autogenerate -m district --rev-id 0003 ⟨1⟩', 'uv run alembic upgrade head ⟨3⟩', 'uv run alembic current'] }),
    p('What should PostgreSQL write into the two old lines? It does not know and refuses. It is a good refusal: with PostgreSQL a migration runs in a transaction, so we are still at 0002 and nothing is half done. The way out has three steps, like repainting an occupied room: first make space, then move, then lock the door.', 'PostgreSQL biết ghi gì vào hai dòng cũ? Nó không biết nên từ chối. Từ chối như vậy là tốt: với PostgreSQL, migration chạy trong một giao dịch, nên ta vẫn đang ở 0002 và không có gì dở dang. Lối ra gồm ba bước, như sơn lại căn phòng đang có người ở: trước hết chừa chỗ, rồi chuyển đồ, rồi mới khoá cửa.'),
    chay({ id: '4-4-ba-buoc', o: '4-4-alembic', co: ['pg.py'], truoc: [...sauHai, TU_VIET], tep: { 'migrations/versions/0003_district.py': `
"""every parcel has a district"""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"


def upgrade() -> None:
    op.add_column("parcels", sa.Column("district", sa.String()))
    op.execute("UPDATE parcels SET district = 'unknown' WHERE district IS NULL")
    op.alter_column("parcels", "district", nullable=False)


def downgrade() -> None:
    op.drop_column("parcels", "district")
` }, lenh: ['uv run alembic upgrade head', 'uv run pg.py "SELECT * FROM parcels"', 'uv run alembic check', 'uv run alembic downgrade 0002', 'uv run alembic current', 'uv run alembic upgrade head'] }),
    p('Try the way back as well, on your own computer, every time. A `downgrade` that has never run does not exist. And remember what it cannot do: whoever drops the column `district` loses the districts, and going up again brings back only `unknown`.', 'Lần nào cũng thử cả đường về, trên máy mình. Một `downgrade` chưa từng chạy thì coi như không có. Và nhớ điều nó không làm được: bỏ cột `district` là mất hết các quận đã ghi, đi lên lại thì chỉ còn `unknown`.'),
    h('5. What the machine overlooks', '5. Những thứ máy bỏ sót'),
    p('The model gets four new wishes: a shorter text, an index, a default value and a check. How many of them does Alembic notice? A new folder with a new, small database, so that yours stays as it is:', 'Model có thêm bốn mong muốn: chữ ngắn lại, một chỉ mục, một giá trị mặc định và một phép kiểm. Alembic nhận ra được mấy cái? Dùng thư mục mới với một cơ sở dữ liệu nhỏ mới, để cái của bạn vẫn nguyên:'),
    chay({ id: '4-4-bo-sot', o: '4-4-blind', co: ['pg.py'], tep: { 'blind.py': `
from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy import CheckConstraint, String, create_engine, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pg import url


class Base(DeclarativeBase):
    pass


class Parcel(Base):
    __tablename__ = "parcels"
    __table_args__ = (CheckConstraint("fee >= 0", name="fee_not_negative"),)
    code: Mapped[str] = mapped_column(primary_key=True)
    receiver: Mapped[str] = mapped_column(String(80), index=True)
    fee: Mapped[int] = mapped_column(server_default="15000")


OLD = "code varchar PRIMARY KEY, receiver varchar NOT NULL, fee int NOT NULL"
with create_engine(url()).connect() as connection:
    connection.execute(text(f"CREATE TABLE parcels ({OLD})"))
    seen = compare_metadata(MigrationContext.configure(connection), Base.metadata)
    for difference in seen:
        print(difference[0], difference[1].name)
    connection.rollback()
` }, lenh: 'uv run blind.py' }),
    p('One out of four: the index. The check, the default value and the new length are missing in the draft, without any hint. Defaults you can have compared with `compare_server_default=True` in `context.configure(…)`. Checks you write yourself: `op.create_check_constraint("fee_not_negative", "parcels", "fee >= 0")`. This is the second reason why you read every draft: not only for what stands there, but for what **does not**.', 'Được một trên bốn: cái chỉ mục. Phép kiểm, giá trị mặc định và độ dài mới đều thiếu trong bản nháp, không một lời nhắc. Giá trị mặc định thì có thể bảo nó so bằng `compare_server_default=True` trong `context.configure(…)`. Phép kiểm thì bạn tự viết: `op.create_check_constraint("fee_not_negative", "parcels", "fee >= 0")`. Đây là lý do thứ hai để đọc mọi bản nháp: không chỉ xem nó có gì, mà xem nó **thiếu** gì.'),
    h('6. Two versions at the same time', '6. Hai bản chạy cùng lúc'),
    p('When you bring out a new version, the old one goes on running for a while beside it (Chapter 10). Both work with the same tables. Our tidy renaming is a disaster in that minute: the old program asks for `receiver`, and that column is gone. So a change that breaks something is spread over several releases:', 'Khi bạn đưa bản mới lên, bản cũ còn chạy bên cạnh một lúc (Chương 10). Cả hai dùng chung các bảng. Vụ đổi tên gọn gàng của ta sẽ thành tai hoạ trong đúng phút đó: chương trình cũ hỏi cột `receiver`, mà cột ấy không còn. Vì vậy thay đổi nào làm hỏng bản cũ thì phải chia ra nhiều đợt:'),
    bang([['Release', 'Đợt'], ['The table', 'Cái bảng'], ['The program', 'Chương trình']],
      ['1', ['add `recipient`, may be empty', 'thêm `recipient`, được phép trống'], ['writes both, reads `receiver`', 'ghi cả hai, đọc `receiver`']],
      ['2', ['copy the old values over; then `recipient` becomes `NOT NULL`, and `receiver` may be empty', 'chép giá trị cũ sang; rồi `recipient` thành `NOT NULL`, còn `receiver` được phép trống'], ['writes both, reads `recipient`', 'ghi cả hai, đọc `recipient`']],
      ['3', ['nothing yet', 'chưa đổi gì'], ['knows only `recipient`', 'chỉ còn biết `recipient`']],
      ['4', ['drop `receiver`', 'bỏ `receiver`'], ['the same as in 3', 'như đợt 3']]),
    p('This is called expand and contract. And if you only want a nicer name in Python, leave the table alone: `recipient: Mapped[str] = mapped_column("receiver")`. No migration, no risk.', 'Cách này gọi là nới ra rồi thu lại (expand and contract). Còn nếu bạn chỉ muốn một cái tên đẹp hơn trong Python thì để yên cái bảng: `recipient: Mapped[str] = mapped_column("receiver")`. Không migration, không rủi ro.'),
    bay(['the whole site stands still because of one ALTER', 'cả trang đứng im vì một câu ALTER'], '`ALTER TABLE` needs the table for itself for a moment. If a long report is just reading, the ALTER waits, and **everybody who comes after it waits behind it**. That is why `lock_timeout=3000` stands in our `env.py`: after 3 seconds the migration gives up, and you try again at a quieter time.', '`ALTER TABLE` cần giữ riêng cái bảng trong chốc lát. Nếu đúng lúc đó có một báo cáo dài đang đọc thì câu ALTER đứng chờ, và **ai tới sau cũng phải chờ sau lưng nó**. Vì vậy trong `env.py` của ta có `lock_timeout=3000`: quá 3 giây thì migration bỏ cuộc, và bạn thử lại vào lúc vắng hơn.'),
    h('7. Who may pull down walls?', '7. Ai được phép đập tường?'),
    p('The web program reads and writes lines. It never has to build or drop a table. So let it have its own account in the database that cannot do so. This program creates such an account, tries things out, and at the end withdraws everything:', 'Chương trình web thì đọc và ghi các dòng. Nó không bao giờ phải dựng hay bỏ một cái bảng. Vậy hãy cho nó một tài khoản riêng trong cơ sở dữ liệu, không làm được hai việc đó. Chương trình dưới đây tạo một tài khoản như vậy, thử vài việc, rồi cuối cùng rút lại tất cả:'),
    chay({ id: '4-4-quyen', o: '4-4-roles', co: ['pg.py'], tep: { 'roles.py': `
from sqlalchemy import create_engine, text
from sqlalchemy.exc import ProgrammingError

from pg import url

PREPARE = (
    "CREATE TABLE parcels (code text PRIMARY KEY, receiver text)",
    "CREATE ROLE lesson_web",
    "GRANT SELECT, INSERT, UPDATE ON parcels TO lesson_web",
    "SET ROLE lesson_web",  # ⟦from here on we are the web program|||từ đây ta là chương trình web⟧
)
with create_engine(url()).connect() as connection:
    for line in PREPARE:
        connection.execute(text(line))
    for line in (
        "INSERT INTO parcels VALUES ('SM-3001', 'Lan')",
        "UPDATE parcels SET receiver = 'Minh'",
        "DELETE FROM parcels",
        "ALTER TABLE parcels DROP COLUMN receiver",
        "DROP TABLE parcels",
    ):
        try:
            with connection.begin_nested():
                connection.execute(text(line))
            print("ok   ", line)
        except ProgrammingError as error:
            print("no   ", line, "->", str(error.orig).splitlines()[0])
    connection.rollback()  # ⟦table and account are gone again|||bảng và tài khoản lại biến mất⟧
` }, lenh: 'uv run roles.py' }),
    kexau('Suppose someone finds a hole in the web program and can send SQL of their own (Lesson 12.2). With the account of the owner, one line is enough, `DROP TABLE parcels`, and the company has no parcels any more. With the account from above they read and change lines. That is bad enough, but the house still stands.\nDefence: two accounts. The owner is used only by the migration, for a few seconds per release; the web program gets its own, without `DROP`, `ALTER` and, where possible, without `DELETE`. And never call `create_all` or `alembic upgrade` when the web program starts: for that it would need the rights of the owner, and with four workers it would happen four times at once.', 'Giả sử có người tìm được một lỗ trong chương trình web và gửi được câu SQL của riêng họ (Bài 12.2). Với tài khoản của chủ sở hữu thì một dòng là đủ, `DROP TABLE parcels`, và công ty không còn đơn hàng nào. Với tài khoản ở trên thì họ đọc và sửa được các dòng. Thế đã đủ tệ, nhưng căn nhà vẫn còn.\nCách phòng: hai tài khoản. Tài khoản chủ chỉ dùng cho migration, vài giây mỗi lần ra bản; chương trình web có tài khoản riêng, không `DROP`, không `ALTER`, và nếu được thì không cả `DELETE`. Đừng bao giờ gọi `create_all` hay `alembic upgrade` lúc chương trình web khởi động: muốn thế nó phải có quyền của chủ, và với bốn worker thì việc đó xảy ra bốn lần cùng lúc.'),
  ],
  lab: { phut: 40, viec: [
    ['Go on in `4-4-alembic`. The model gets a required column `cod` (money to collect on delivery, a whole number; for old parcels 0) and a check `cod_not_negative`: `cod >= 0`.', 'Làm tiếp trong `4-4-alembic`. Model có thêm cột bắt buộc `cod` (tiền thu hộ, số nguyên; đơn cũ thì bằng 0) và một phép kiểm `cod_not_negative`: `cod >= 0`.'],
    ['Fetch a draft with the number 0004, read it, and write down what is wrong with it and what is missing. Then write the migration, with both ways.', 'Xin một bản nháp số 0004, đọc nó, ghi ra chỗ nào sai và chỗ nào thiếu. Rồi viết migration, đủ cả đường đi lẫn đường về.'],
    ['Go up, down and up again before you run the commands below.', 'Đi lên, đi xuống rồi lên lại trước khi chạy các lệnh bên dưới.'],
  ], dat: ['your output is the same, and PostgreSQL itself refuses the parcel with a negative amount.', 'kết quả của bạn giống như dưới, và chính PostgreSQL từ chối đơn có số tiền âm.'],
  giai: [chay({ id: '4-4-lab', o: '4-4-alembic', co: ['pg.py'], truoc: [...sauHai, 'cp da-go/versions/0003_district.py migrations/versions/ && uv run alembic upgrade head', TU_VIET], tep: { 'tables.py': `
from sqlalchemy import CheckConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Parcel(Base):
    __tablename__ = "parcels"
    __table_args__ = (CheckConstraint("cod >= 0", name="cod_not_negative"),)
    code: Mapped[str] = mapped_column(primary_key=True)
    recipient: Mapped[str]
    fee: Mapped[int]
    district: Mapped[str]
    cod: Mapped[int]
`, 'migrations/versions/0004_cod.py': `
"""money to collect on delivery"""

import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"


def upgrade() -> None:
    op.add_column("parcels", sa.Column("cod", sa.Integer()))
    op.execute("UPDATE parcels SET cod = 0")
    op.alter_column("parcels", "cod", nullable=False)
    op.create_check_constraint("cod_not_negative", "parcels", "cod >= 0")


def downgrade() -> None:
    op.drop_constraint("cod_not_negative", "parcels")
    op.drop_column("parcels", "cod")
` }, lenh: ['uv run alembic upgrade head', 'uv run alembic check', 'uv run alembic downgrade 0003', 'uv run alembic upgrade head', 'uv run alembic current', 'uv run pg.py "SELECT * FROM parcels"', `uv run pg.py "INSERT INTO parcels VALUES ('SM-3003', 'An', 0, 'Hue', -5)" ⟨2⟩`] })] },
  tu: [['migration', 'A numbered step that changes the tables, with a way back.', 'Một bước có đánh số để đổi bảng, có cả đường về.'], ['autogenerate', 'Alembic compares model and database and writes a draft.', 'Alembic so model với cơ sở dữ liệu rồi viết bản nháp.'], ['expand and contract', 'First add, later remove, so that old and new programs both run.', 'Thêm trước, bỏ sau, để bản cũ và bản mới đều chạy được.', 'nới ra rồi thu lại'], ['DDL', 'The part of SQL that builds and changes tables.', 'Phần SQL dùng để dựng và sửa bảng.']],
  chot: [['`create_all` never changes an existing table.', '`create_all` không bao giờ sửa bảng đã có.'], ['The machine drafts; you read for what is wrong and what is missing.', 'Máy viết nháp; bạn đọc xem sai gì và thiếu gì.'], ['Required column: add, fill, lock.', 'Cột bắt buộc: thêm, đổ đầy, rồi khoá.'], ['The web program does not own the tables.', 'Chương trình web không phải chủ của các bảng.']],
  nguon: [['Alembic: Auto Generating Migrations', ['The official list of what it does not notice.', 'Danh sách chính thức những gì nó không nhận ra.'], 'https://alembic.sqlalchemy.org/en/latest/autogenerate.html'], ['PostgreSQL: Explicit Locking', ['Which statement waits for which.', 'Câu lệnh nào phải chờ câu lệnh nào.'], 'https://www.postgresql.org/docs/current/explicit-locking.html']],
  lien: [[['PostgreSQL 16.1', 'PostgreSQL 16.1'], ['The same idea with Prisma, in a Node.js project.', 'Cũng ý này với Prisma, trong dự án Node.js.'], '/courses/postgresql/learn?lessonSlug=postgresql-16-1-prisma-migration'], [['API Design 12.2', 'API Design 12.2'], ['Migrations, rules and sample data in a whole service.', 'Migration, ràng buộc và dữ liệu mẫu trong cả một dịch vụ.'], '/courses/api-design/learn?lessonSlug=api-12-11-migration']],
});

export default [B3, B4];
