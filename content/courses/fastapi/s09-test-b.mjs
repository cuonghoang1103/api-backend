/** Chương 9, Bài 9.3 và 9.4: thay dependency khi test, test luồng. Mọi output chạy thật (30/12/2026): SQLAlchemy 2.1.10, PostgreSQL 18, httpx2 2.18.2, Starlette 1.11.2. */
import { bai, h, p, ul, bang, bay, kexau, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const BAN = `
from collections.abc import Callable
from typing import Annotated

import httpx2
from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from pg import url


class Base(DeclarativeBase):
    pass


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    status: Mapped[str]
    receiver: Mapped[str]


engine = create_engine(url())


def get_db():
    with Session(engine) as db:
        yield db


def real_sms(to: str, text: str) -> None:  # ⟦costs 400 dong each time|||mỗi lần gửi tốn 400 đồng⟧
    form = {"to": to, "text": text}
    httpx2.post("https://sms.example/send", json=form).raise_for_status()


def get_sms() -> Callable[[str, str], None]:
    return real_sms


app = FastAPI()
Db = Annotated[Session, Depends(get_db)]
Sms = Annotated[Callable[[str, str], None], Depends(get_sms)]


@app.post("/parcels/{code}/delivered")
def delivered(code: str, db: Db, sms: Sms):
    parcel = db.get(Parcel, code, with_for_update=True)
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    if parcel.status != "on_truck":
        raise HTTPException(409, f"this parcel is {parcel.status}")
    parcel.status = "delivered"
    db.commit()
    try:
        sms(parcel.receiver, f"{code} has arrived")
        told = True
    except httpx2.HTTPError:
        told = False
    return {"code": code, "status": "delivered", "told": told}
`;

const B3 = bai({
  so: '9.3', slug: 'fa-9-3-override-dep', ten: ['Overriding dependencies in tests', 'Ghi đè dependency khi test'],
  h2: ['A stuntman for the text message, a practice room for the data', 'Diễn viên đóng thế cho tin nhắn, phòng tập cho dữ liệu'],
  moTa: 'app.dependency_overrides: thay dịch vụ tốn tiền bằng người đóng thế có ghi sổ, và cho nó hỏng theo ý mình. Cơ sở dữ liệu riêng để test; đo ba cách dọn sau mỗi test (dựng lại, đổ lại, quay lui giao dịch). Hai tai nạn: test xoá dữ liệu thật, và bộ test thay luôn ổ khoá.',
  lead: ['In a film nobody jumps from the real roof. A stuntman in the same coat does it, and the camera sees no difference. Your API too has such dangerous scenes: every delivery sends a text message that costs money, and every test leaves marks in the database. In Chapter 3 you passed everything in through `Depends`. Today this pays off: at exactly these places you send in the stuntman.', 'Trong phim, không ai nhảy từ mái nhà thật. Một diễn viên đóng thế mặc đúng chiếc áo đó nhảy thay, và máy quay không thấy khác gì. API của bạn cũng có những cảnh nguy hiểm: mỗi lần giao hàng là một tin nhắn tốn tiền, và mỗi bài test để lại dấu vết trong cơ sở dữ liệu. Ở Chương 3 bạn đã đưa mọi thứ vào qua `Depends`. Hôm nay điều đó trả công: đúng ở những chỗ ấy, bạn cho người đóng thế vào.'],
  khoi: [
    h('1. The stuntman keeps a notebook', '1. Người đóng thế có mang theo sổ'),
    p('Here is the desk of today. A parcel is handed over, that is saved, and then the receiver gets a text message. `sms.example` does not exist; in real life the bill of the provider would come at the end of the month:', 'Cái quầy của hôm nay đây. Đơn được giao, việc đó được lưu lại, rồi người nhận có một tin nhắn. `sms.example` không có thật; ngoài đời thì cuối tháng nhà cung cấp sẽ gửi hoá đơn:'),
    chay({ id: '9-3-the', o: '9-3-stunt', co: ['world.py', 'pg.py', 'stock.py'], tep: { 'main.py': BAN, 'conftest.py': `
import pytest
from fastapi.testclient import TestClient

import main
from stock import fill


@pytest.fixture
def notebook():
    return []


@pytest.fixture
def house(notebook):
    fill(main.engine, main.Base.metadata)

    def stuntman():
        return lambda to, text: notebook.append((to, text))

    main.app.dependency_overrides[main.get_sms] = stuntman
    with TestClient(main.app) as client:
        yield client
    main.app.dependency_overrides.clear()
`, 'test_message.py': `
import httpx2

import main


def test_one_message_to_the_right_person(house, notebook):
    answer = house.post("/parcels/SM-2018/delivered")
    assert answer.json()["told"] is True
    assert notebook == [("Phạm Ngọc Lan", "SM-2018 has arrived")]


def test_no_message_when_nothing_was_delivered(house, notebook):
    assert house.post("/parcels/SM-2016/delivered").status_code == 409
    assert notebook == []


def test_the_parcel_is_delivered_even_if_the_message_fails(house):
    def broken_stuntman():
        def send(to, text):
            raise httpx2.ConnectError("the provider is down")

        return send

    main.app.dependency_overrides[main.get_sms] = broken_stuntman
    answer = house.post("/parcels/SM-2018/delivered")
    assert answer.status_code == 200
    assert answer.json()["told"] is False
    assert house.post("/parcels/SM-2018/delivered").status_code == 409
` }, lenh: 'uv run pytest -q' }),
    ul(['**`dependency_overrides`** is a dictionary: on the left the function that stands in `Depends(…)`, on the right the one that is called instead. No route is changed. The replacement is a dependency too: it may use `yield` or have dependencies of its own.', '**`dependency_overrides`** là một dictionary: bên trái là hàm nằm trong `Depends(…)`, bên phải là hàm được gọi thay. Không đường nào phải sửa. Hàm thay cũng là một dependency: nó được dùng `yield`, được có dependency của riêng nó.'],
      ['**The notebook** answers what no response can tell you: was a message sent, to whom, and how often?', '**Quyển sổ** trả lời điều mà không câu trả lời HTTP nào nói được: có gửi tin không, gửi cho ai, và mấy lần?'],
      ['**The stuntman may fall on command.** The day on which the provider is down comes once a year in real life, and here in each run. In exactly such branches the untested mistakes live.', '**Người đóng thế ngã theo lệnh.** Ngoài đời, ngày nhà cung cấp sập mỗi năm có một lần, còn ở đây thì lần chạy nào cũng có. Lỗi chưa ai thử hay nằm đúng trong những nhánh như vậy.'],
      ['**`clear()` after `yield`.** The dictionary belongs to `app`, and `app` is the same for all tests.', '**`clear()` sau `yield`.** Dictionary đó thuộc về `app`, mà `app` thì mọi test dùng chung.']),
    h('2. A practice room for the data', '2. Một phòng tập cho dữ liệu'),
    p('The fixture above fills the tables again before every test. That is right, but it does it in **your** database, the one with which you tried things out by hand yesterday. Tests get a room of their own. And how do you tidy it up? There are three usual ways. `pace.py` does each of them thirty times:', 'Fixture ở trên đổ lại các bảng trước mỗi test. Vậy là đúng, nhưng nó làm việc đó trong cơ sở dữ liệu **của bạn**, cái mà hôm qua bạn thử tay. Test phải có phòng riêng. Vậy dọn phòng thế nào? Có ba cách quen dùng. `pace.py` làm mỗi cách ba mươi lần:'),
    chay({ motLan: true, id: '9-3-don', o: '9-3-stunt', co: ['world.py', 'pg.py', 'stock.py'], tep: { 'room.py': `
from sqlalchemy import Engine, create_engine, make_url, text

from pg import url


def practice_room(name: str = "practice_test") -> Engine:
    with create_engine(url(), isolation_level="AUTOCOMMIT").connect() as db:
        db.execute(text(f"DROP DATABASE IF EXISTS {name} WITH (FORCE)"))
        db.execute(text(f"CREATE DATABASE {name}"))
    return create_engine(make_url(url()).set(database=name))
`, 'pace.py': `
import time

from sqlalchemy import text
from sqlalchemy.orm import Session

from main import Base, Parcel
from room import practice_room
from stock import fill, pour

engine = practice_room()
fill(engine, Base.metadata)


def build_again():
    fill(engine, Base.metadata)  # ⟦drop the tables, create, fill|||bỏ bảng, tạo lại, đổ đầy⟧
    work(Session(engine))


def pour_again():
    with engine.begin() as db:
        db.execute(text("TRUNCATE parcels"))
    pour(engine, Base.metadata)
    work(Session(engine))


def roll_back():
    with engine.connect() as line:
        everything = line.begin()
        work(Session(line, join_transaction_mode="create_savepoint"))
        everything.rollback()


def work(db: Session):
    with db:
        db.get(Parcel, "SM-2018").status = "delivered"
        db.commit()


for way in (build_again, pour_again, roll_back):
    start = time.perf_counter()
    for _ in range(30):
        way()
    each = (time.perf_counter() - start) * 1000 / 30
    with Session(engine) as db:
        left = db.get(Parcel, "SM-2018").status
    print(f"{way.__name__:<12} {each:6.1f} ms each, afterwards: {left}")
` }, lenh: 'uv run pace.py' }),
    p('Look at the third one. The work commits, and afterwards nothing has happened. The trick: we open a transaction **outside** and give the session this one line. With `create_savepoint`, each `commit()` of your program becomes only a bookmark inside the big transaction, and the final `rollback()` throws the lot away. The table is not emptied and filled again, therefore it is that fast. (The exact numbers depend on the machine, and ours was busy; the order does not.)', 'Nhìn cách thứ ba. Phần việc có commit, vậy mà sau đó như chưa có gì xảy ra. Mẹo là: ta mở sẵn một giao dịch **ở bên ngoài** rồi đưa cho session đúng đường dây đó. Với `create_savepoint`, mỗi `commit()` của chương trình chỉ còn là một cái đánh dấu bên trong giao dịch lớn, và `rollback()` cuối cùng bỏ đi tất cả. Bảng không phải xoá đi đổ lại, nên mới nhanh như vậy. (Con số cụ thể tuỳ máy, và máy của chúng tôi lúc đó đang bận; thứ tự nhanh chậm thì không đổi.)'),
    p('So this is the `conftest.py` that you can take along into every project with FastAPI and SQLAlchemy:', 'Vậy đây là tệp `conftest.py` bạn mang theo được vào mọi dự án FastAPI có SQLAlchemy:'),
    chay({ id: '9-3-phong', o: '9-3-stunt', co: ['world.py', 'pg.py', 'stock.py'], tep: { 'conftest.py': `
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

import main
from room import practice_room
from stock import fill


@pytest.fixture(scope="session")  # ⟦once for the whole run|||một lần cho cả lượt chạy⟧
def engine():
    engine = practice_room()
    fill(engine, main.Base.metadata)
    yield engine
    engine.dispose()


@pytest.fixture
def db(engine):
    with engine.connect() as line:
        everything = line.begin()
        with Session(line, join_transaction_mode="create_savepoint") as db:
            yield db
        everything.rollback()


@pytest.fixture
def notebook():
    return []


@pytest.fixture
def house(db, notebook):
    overrides = main.app.dependency_overrides
    overrides[main.get_db] = lambda: db
    overrides[main.get_sms] = lambda: lambda to, text: notebook.append((to, text))
    with TestClient(main.app) as client:
        yield client
    overrides.clear()
`, 'test_room.py': `
import pytest

import main


@pytest.mark.parametrize("round", [1, 2, 3])
def test_every_round_finds_the_same_room(round, house, db):
    assert db.get(main.Parcel, "SM-2018").status == "on_truck"
    assert house.post("/parcels/SM-2018/delivered").status_code == 200
    assert db.get(main.Parcel, "SM-2018").status == "delivered"
` }, lenh: 'uv run pytest -q' }),
    p('A test may now do three things: ask through the front door (`house`), look into the shelf (`db`), and prepare the shelf before (`db.add(…)`, then `db.flush()`). One thing does not work in this room: **several people at once**. There is only one line. A race test (Lesson 9.2) needs the real `get_db` with several connections, and afterwards the slow way of tidying up.', 'Giờ một bài test làm được ba việc: hỏi qua cửa trước (`house`), nhìn vào kệ (`db`), và xếp sẵn kệ trước khi hỏi (`db.add(…)`, rồi `db.flush()`). Có một việc phòng này không làm được: **nhiều người cùng lúc**. Chỉ có một đường dây thôi. Test tranh nhau (Bài 9.2) cần `get_db` thật với nhiều kết nối, và sau đó dọn bằng cách chậm.'),
    bay(['why not simply SQLite?', 'sao không dùng SQLite cho gọn?'], 'Many instructions on the internet replace the database by SQLite in memory for tests. It is fast, and it is **a different database**: it ignores `FOR UPDATE`, knows no `SKIP LOCKED`, and is generous about types. Your tests would then be green for a program that nobody runs. Test with the same database, in the same main version, as in real life.', 'Nhiều bài hướng dẫn trên mạng thay cơ sở dữ liệu bằng SQLite trong bộ nhớ khi test. Nhanh thật, nhưng nó là **một cơ sở dữ liệu khác**: nó bỏ qua `FOR UPDATE`, không biết `SKIP LOCKED`, và dễ dãi về kiểu dữ liệu. Khi đó test của bạn xanh cho một chương trình không ai chạy. Hãy test với đúng loại cơ sở dữ liệu, đúng phiên bản chính, như ngoài đời.'),
    kexau('Two accidents, no hacker needed. **The first:** a developer has the address of the live database in the environment, because he was just looking for a mistake there. He types `pytest`. The fixture calls `drop_all()`. This has really happened to companies, and more than once.\n**The second:** logging in is a nuisance in tests, so `conftest.py` replaces `current_user` by “always the boss”. All 200 tests are green. Then somebody deletes the line that checks the signature of the token, and all 200 are still green: the lock was never part of the scene.\nDefence: the practice room has a fixed name of its own (`…_test`), is built by the test itself, and the fixture refuses every other name. And the stuntman may play the text message, but not the lock: at least one file of tests logs in properly and replaces nothing about it.', 'Hai tai nạn, không cần tới hacker. **Thứ nhất:** một lập trình viên đang để địa chỉ cơ sở dữ liệu thật trong biến môi trường, vì vừa dò lỗi ở đó. Anh ta gõ `pytest`. Fixture gọi `drop_all()`. Chuyện này đã xảy ra thật ở nhiều công ty, và không chỉ một lần.\n**Thứ hai:** đăng nhập trong test thì phiền, nên `conftest.py` thay `current_user` bằng “lúc nào cũng là sếp”. Cả 200 test đều xanh. Rồi có người xoá dòng kiểm chữ ký của token, và cả 200 vẫn xanh: ổ khoá chưa bao giờ có mặt trong cảnh quay.\nCách phòng: phòng tập có tên riêng cố định (`…_test`), do chính test dựng lên, và fixture từ chối mọi tên khác. Còn người đóng thế thì đóng thay tin nhắn được, đóng thay ổ khoá thì không: phải có ít nhất một tệp test đăng nhập đàng hoàng và không thay gì ở đó.'),
  ],
  lab: { phut: 75, viec: [
    ['New folder with `main.py` from part 1, plus `room.py` and `conftest.py` from part 2. In `practice_room`, add a guard as the first line: if the name does not end with `_test`, raise a `ValueError`.', 'Thư mục mới, có `main.py` của mục 1, thêm `room.py` và `conftest.py` của mục 2. Trong `practice_room`, thêm một chốt chặn ngay dòng đầu: tên không kết thúc bằng `_test` thì `raise ValueError`.'],
    ['Write `test_delivery.py`: what must hold for a delivery? The table after it (call `db.expire_all()` first, otherwise the session answers from memory), the message (to whom, how often), an unknown parcel, one that is not on the truck, and the day on which the provider is down.', 'Viết `test_delivery.py`: điều gì phải đúng khi giao một đơn? Kệ hàng sau đó ra sao (nhớ gọi `db.expire_all()` trước, không thì session trả lời theo trí nhớ), tin nhắn (gửi ai, mấy lần), đơn lạ, đơn không nằm trên xe, và cái ngày mà nhà cung cấp sập.'],
    ['Write a test for the guard in `room.py` as well.', 'Viết cả một test cho chốt chặn trong `room.py`.'],
    ['Then `broken.py`. If something is missed, read its name and ask yourself which sentence about a delivery you have not written down yet.', 'Rồi mới tới `broken.py`. Cái nào lọt lưới thì đọc tên nó và tự hỏi: mình còn thiếu câu nào về việc giao hàng?'],
  ], dat: ['the right version is green, all seven broken ones are noticed, and your own database (`uv run pg.py "select …"`) has not been touched.', 'bản đúng thì xanh, cả bảy bản hỏng bị phát hiện, và cơ sở dữ liệu của riêng bạn (`uv run pg.py "select …"`) không bị đụng tới.'],
  giai: [chay({ id: '9-3-lab', o: '9-3-lab', co: ['world.py', 'pg.py', 'stock.py', 'breaker.py'], tep: { 'main.py': BAN, 'room.py': `
from sqlalchemy import Engine, create_engine, make_url, text

from pg import url


def practice_room(name: str = "delivery_test") -> Engine:
    if not name.endswith("_test"):
        raise ValueError(f"{name} is not a practice room")
    with create_engine(url(), isolation_level="AUTOCOMMIT").connect() as db:
        db.execute(text(f"DROP DATABASE IF EXISTS {name} WITH (FORCE)"))
        db.execute(text(f"CREATE DATABASE {name}"))
    return create_engine(make_url(url()).set(database=name))
`, 'conftest.py': `
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

import main
from room import practice_room
from stock import fill


@pytest.fixture(scope="session")
def engine():
    engine = practice_room()
    fill(engine, main.Base.metadata)
    yield engine
    engine.dispose()


@pytest.fixture
def db(engine):
    with engine.connect() as line:
        everything = line.begin()
        with Session(line, join_transaction_mode="create_savepoint") as db:
            yield db
        everything.rollback()


@pytest.fixture
def notebook():
    return []


@pytest.fixture
def house(db, notebook):
    overrides = main.app.dependency_overrides
    overrides[main.get_db] = lambda: db
    overrides[main.get_sms] = lambda: lambda to, text: notebook.append((to, text))
    with TestClient(main.app) as client:
        yield client
    overrides.clear()
`, 'test_delivery.py': `
import httpx2
import pytest

import main
from room import practice_room


def status(db, code):
    db.expire_all()  # ⟦ask the database, not the memory of the session|||hỏi cơ sở dữ liệu, không hỏi trí nhớ của session⟧
    return db.get(main.Parcel, code).status


def test_delivery(house, db, notebook):
    answer = house.post("/parcels/SM-2018/delivered")
    right = {"code": "SM-2018", "status": "delivered", "told": True}
    assert (answer.status_code, answer.json()) == (200, right)
    assert status(db, "SM-2018") == "delivered"
    assert notebook == [("Phạm Ngọc Lan", "SM-2018 has arrived")]


@pytest.mark.parametrize(
    ("code", "number"),
    [("SM-9999", 404), ("SM-2016", 409), ("SM-2011", 409), ("SM-2015", 409)],
)
def test_refusals(code, number, house, db, notebook):
    parcel = db.get(main.Parcel, code)
    before = parcel and parcel.status
    assert house.post(f"/parcels/{code}/delivered").status_code == number
    assert notebook == []
    assert before is None or status(db, code) == before


def test_provider_is_down(house, db):
    def send(to, text):
        assert status(db, "SM-2018") == "delivered"  # ⟦saved before the message|||đã lưu trước khi gửi tin⟧
        raise httpx2.ConnectError("no answer")

    main.app.dependency_overrides[main.get_sms] = lambda: send
    answer = house.post("/parcels/SM-2018/delivered")
    assert (answer.status_code, answer.json()["told"]) == (200, False)
    db.rollback()
    assert status(db, "SM-2018") == "delivered"


def test_the_guard():
    with pytest.raises(ValueError):
        practice_room("tradon")
`, 'broken.py': `
#---
from breaker import run

run("main.py", [
    ("the change is not saved", "    db.commit()\\n", ""),
    ("the message goes to the wrong one", "sms(parcel.receiver", "sms(code"),
    ("the message says the wrong thing", "has arrived", "is lost"),
    ("waiting parcels can be delivered", '!= "on_truck"', '== "delivered"'),
    ("delivered parcels can be delivered", '!= "on_truck"', '== "waiting"'),
    ("no provider, no delivery", "except httpx2.HTTPError", "except KeyError"),
    ("told although nobody was", "told = False", "told = True"),
])
` }, lenh: 'uv run broken.py' })] },
  tu: [['dependency_overrides', 'The list of who plays whose part in the test.', 'Danh sách ai đóng thay vai ai trong bài test.'], ['fake', 'A simple replacement that really does something, such as write into a notebook.', 'Một bản thay đơn giản mà có làm việc thật, chẳng hạn ghi vào sổ.', 'bản đóng thế'], ['savepoint', 'A bookmark inside a transaction to which one can go back.', 'Một điểm đánh dấu bên trong giao dịch để quay về được.', 'điểm lưu'], ['scope="session"', 'The fixture is built once for the whole run.', 'Fixture được dựng một lần cho cả lượt chạy.']],
  chot: [['Replace what costs money or reaches outside; never replace the lock everywhere.', 'Thay thứ tốn tiền hoặc với ra ngoài; đừng bao giờ thay ổ khoá ở khắp nơi.'], ['Tests have a database of their own, of the same kind as the real one.', 'Test có cơ sở dữ liệu riêng, cùng loại với cái thật.'], ['A transaction around each test makes the room clean in no time.', 'Bọc một giao dịch quanh mỗi test thì phòng sạch trong nháy mắt.']],
  nguon: [['FastAPI: Testing Dependencies with Overrides', ['The short original.', 'Bản gốc, rất ngắn.'], `${DOC}/advanced/testing-dependencies/`], ['SQLAlchemy: Joining a Session into an External Transaction', ['The trick of part 2, explained by its makers.', 'Mẹo ở mục 2, do chính tác giả giải thích.'], 'https://docs.sqlalchemy.org/en/21/orm/session_transaction.html#joining-a-session-into-an-external-transaction-such-as-for-test-suites'], ['Testing 3.1', ['Stub, mock, spy, fake: the four words told apart.', 'Stub, mock, spy, fake: phân biệt bốn từ.'], '/courses/testing/learn?lessonSlug=tst-3-1-phan-loai']],
});

const BANG = `
import asyncio
from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Body, FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent

app = FastAPI()
listeners: set[asyncio.Queue] = set()


@app.post("/steps", status_code=202)
async def happened(text: Annotated[str, Body(embed=True)]):
    for box in listeners:
        box.put_nowait(text)


@app.get("/live", response_class=EventSourceResponse)
async def live() -> AsyncIterator[ServerSentEvent]:
    box = asyncio.Queue()
    listeners.add(box)
    try:
        yield ServerSentEvent(data="hello", event="open")
        while (text := await box.get()) != "closing time":
            yield ServerSentEvent(data=text, event="step")
        yield ServerSentEvent(data="that is all", event="done")
    finally:
        listeners.discard(box)
`;
const DOC_SSE = `
import json


def events(answer):
    """⟦reads an SSE answer: (kind, data), one after the other|||đọc một câu trả lời SSE: từng cặp (loại, dữ liệu)⟧"""
    kind, data = "message", []
    for line in answer.iter_lines():
        name, _, value = line.partition(": ")
        if name == "event":
            kind = value
        elif name == "data":
            data.append(value)
        elif line == "" and data:
            yield kind, json.loads("\\n".join(data))
            kind, data = "message", []
`;

const B4 = bai({
  so: '9.4', slug: 'fa-9-4-test-stream', ten: ['Testing streaming endpoints', 'Test endpoint streaming'],
  h2: ['Testing a river with a glass', 'Dùng một cái cốc để thử một dòng sông'],
  moTa: 'Test một câu trả lời không có hồi kết: đọc từng sự kiện, bắn tin trong lúc đang nghe, rồi cúp máy và đếm người còn lại. TestClient thật sự chảy, ASGITransport thì gom hết rồi mới đưa. Không dùng đồng hồ trong test. Khi nào cần một máy chủ thật.',
  lead: ['A normal answer is a glass of water: you hold it against the light, and that is it. A stream is a river. It has no end that you could wait for, new water comes while you are standing there, and the most important question is what happens when you **go away**. Whoever tests a river with `assert answer.text == …` stands on the bank until evening.', 'Một câu trả lời bình thường là một cốc nước: giơ lên trước ánh sáng mà xem, thế là xong. Luồng dữ liệu là một dòng sông. Nó không có điểm cuối để bạn chờ, nước mới cứ tới trong lúc bạn đang đứng đó, và câu hỏi quan trọng nhất là chuyện gì xảy ra khi bạn **bỏ đi**. Ai thử một dòng sông bằng `assert answer.text == …` thì đứng trên bờ tới tối.'],
  khoi: [
    h('1. Listen, and speak while listening', '1. Nghe, và lên tiếng trong lúc nghe'),
    p('The live board of the depot, as in Chapter 7: somebody reports a step with `POST /steps`, and all who listen at `/live` hear it. For the test we need a small reader, `sse.py`, that turns lines into events again:', 'Bảng tin trực tiếp của kho, như ở Chương 7: ai đó báo một bước bằng `POST /steps`, và mọi người đang nghe ở `/live` đều nhận được. Để test, ta cần một bộ đọc nhỏ, `sse.py`, ghép các dòng lại thành sự kiện:'),
    chay({ id: '9-4-nghe', o: '9-4-river', tep: { 'main.py': BANG, 'sse.py': DOC_SSE, 'test_live.py': `
import pytest
from fastapi.testclient import TestClient

import main
from sse import events


@pytest.fixture
def house():
    with TestClient(main.app) as client:
        yield client


def tell(house, text):
    assert house.post("/steps", json={"text": text}).status_code == 202


def test_a_step_arrives_while_the_line_is_open(house):
    with house.stream("GET", "/live") as answer:
        assert answer.headers["content-type"].startswith("text/event-stream")
        heard = events(answer)
        assert next(heard) == ("open", "hello")
        tell(house, "SM-2018 is on the truck")
        assert next(heard) == ("step", "SM-2018 is on the truck")
        tell(house, "closing time")
        assert list(heard) == [("done", "that is all")]


def test_nobody_is_left_behind(house):
    with house.stream("GET", "/live") as answer:
        heard = events(answer)
        next(heard)
        assert len(main.listeners) == 1
    assert len(main.listeners) == 0
` }, lenh: 'uv run pytest -q' }),
    ul(['**`house.stream(…)`** gives the answer to you as soon as the head is there. The pieces come when you ask for them, with `next`.', '**`house.stream(…)`** đưa bạn câu trả lời ngay khi phần đầu vừa tới. Các mẩu thì tới khi bạn hỏi, bằng `next`.'],
      ['**The order proves it.** The step is reported only **after** “hello” has been read. A server that first collects everything and then sends could never pass this test. We needed no clock for that, and no `sleep`.', '**Thứ tự là bằng chứng.** Bước giao hàng chỉ được báo **sau khi** đã đọc xong “hello”. Máy chủ nào gom hết rồi mới gửi thì không bao giờ qua được test này. Để chứng minh điều đó, ta không cần đồng hồ, cũng không cần `sleep`.'],
      ['**The second test hangs up**: leaving the `with` closes the line, the generator is cancelled, and its `finally` runs. Forgetting that is the most common mistake with streams, and it is not visible from outside: everything works, only the memory grows. (Keep `heard` in a variable. With `next(events(answer))` Python throws the reader away at once, and that alone already hangs up.)', '**Test thứ hai cúp máy**: ra khỏi `with` là đường dây đóng, hàm sinh bị huỷ, và `finally` của nó chạy. Quên chỗ này là lỗi hay gặp nhất với luồng, mà nhìn từ ngoài thì không thấy: mọi thứ vẫn chạy, chỉ có bộ nhớ phình dần. (Nhớ giữ `heard` trong một biến. Viết `next(events(answer))` thì Python vứt bộ đọc đi ngay, và riêng việc đó đã là cúp máy.)']),
    h('2. The same with AsyncClient? Better not', '2. Làm vậy với AsyncClient? Đừng thì hơn'),
    p('In Lesson 9.2 `ASGITransport` was the right tool. For rivers it is the wrong one. Ask it for the live board and give it one second:', 'Ở Bài 9.2, `ASGITransport` là đúng dụng cụ. Với dòng sông thì nó sai. Hãy bảo nó mở bảng tin, và cho nó một giây:'),
    chay({ id: '9-4-gom', o: '9-4-river', tep: { 'collect.py': `
import asyncio

import httpx2

from main import app


async def try_it():
    way = httpx2.ASGITransport(app)
    async with httpx2.AsyncClient(transport=way, base_url="http://test") as house:
        try:
            async with asyncio.timeout(1), house.stream("GET", "/live") as answer:
                print("the head is here:", answer.status_code)
        except TimeoutError:
            print("not even the head after one second")


asyncio.run(try_it())
` }, lenh: 'uv run collect.py' }),
    p('It lets your app run to its end, collects all the pieces, and only then hands you the answer. With a stream that ends by itself your test is green, but proves nothing about the flow. With one that does not end, it hangs. So:', 'Nó để ứng dụng của bạn chạy tới hết, gom mọi mẩu lại, rồi mới đưa bạn câu trả lời. Gặp luồng tự kết thúc thì test xanh, nhưng chẳng chứng minh được gì về chuyện nước có chảy hay không. Gặp luồng không kết thúc thì nó treo. Vậy:'),
    bang([['You want to check', 'Bạn muốn kiểm'], ['Take', 'Hãy dùng']],
      [['an ordinary answer', 'một câu trả lời bình thường'], '`TestClient`'],
      [['a stream, piece by piece, and hanging up', 'một luồng, từng mẩu một, và chuyện cúp máy'], ['`TestClient` with `.stream(…)`', '`TestClient` cùng `.stream(…)`']],
      [['a WebSocket', 'một WebSocket'], ['`TestClient` with `.websocket_connect(…)`', '`TestClient` cùng `.websocket_connect(…)`']],
      [['many requests at the same moment', 'nhiều yêu cầu cùng một lúc'], ['`AsyncClient` with `ASGITransport` and `gather`', '`AsyncClient` cùng `ASGITransport` và `gather`']],
      [['the network itself: breaks, time limits, headers of the server', 'chính cái mạng: đứt dây, giới hạn thời gian, header của máy chủ'], ['a real server, part 3', 'máy chủ thật, mục 3']]),
    h('3. When it has to be a real server', '3. Khi bắt buộc phải có máy chủ thật'),
    p('In the kitchen no line can break. If you want to know what a **customer** sees when the stream falls over in the middle, you need a real port. It is one fixture; the server runs along in a thread and takes any free port:', 'Trong bếp thì không có dây nào để đứt. Muốn biết **khách** thấy gì khi luồng đổ giữa chừng thì phải có một cổng thật. Chỉ là một fixture thôi; máy chủ chạy ké trong một thread và lấy bất kỳ cổng nào đang trống:'),
    chay({ id: '9-4-that', o: '9-4-real', tep: { 'main.py': `
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


@app.get("/export", response_class=StreamingResponse)
def export():
    yield "code,status\\n"
    yield "SM-2001,delivered\\n"
    raise RuntimeError("the disk is full")
`, 'conftest.py': `
import socket
import threading
import time

import pytest
import uvicorn

import main


@pytest.fixture(scope="session")
def street():
    with socket.create_server(("127.0.0.1", 0)) as door:
        server = uvicorn.Server(uvicorn.Config(main.app, log_level="critical"))
        thread = threading.Thread(target=server.run, args=([door],), daemon=True)
        thread.start()
        while not server.started:
            time.sleep(0.01)
        yield f"http://127.0.0.1:{door.getsockname()[1]}"
        server.should_exit = True
        thread.join(5)
`, 'test_street.py': `
import httpx2
import pytest
from fastapi.testclient import TestClient

import main


def test_in_the_kitchen_we_see_our_own_mistake():
    with pytest.raises(RuntimeError, match="disk is full"):
        TestClient(main.app).get("/export")


def test_the_customer_notices_that_the_file_is_not_complete(street):
    lines = []
    with pytest.raises(httpx2.RemoteProtocolError):
        with httpx2.stream("GET", f"{street}/export") as answer:
            assert answer.status_code == 200
            lines.extend(answer.iter_lines())
    assert lines[-1] == "SM-2001,delivered"
` }, lenh: 'uv run pytest -q' }),
    p('Two or three tests on the street are plenty. They are slower, and when they are red, there are more places to search.', 'Hai ba test ngoài phố là quá đủ. Chúng chậm hơn, và khi đỏ thì phải tìm ở nhiều chỗ hơn.'),
    bay(['a test with a stopwatch', 'test cầm đồng hồ bấm giây'], '`time.sleep(0.5)`, then look whether the message is there. On your computer that always works; on the shared build machine, on a busy afternoon, once a week it does not. Then somebody writes 2 seconds instead. Wait for **the thing**, not for the time: the next event with `next(heard)`, a value in a loop with an upper limit. If the program itself is about time (a token expires after 15 minutes), pass the clock in with `Depends` and replace it, instead of waiting.', '`time.sleep(0.5)`, rồi nhìn xem tin đã tới chưa. Trên máy bạn thì lúc nào cũng được; trên máy dựng chung, vào một buổi chiều bận rộn, mỗi tuần trượt một lần. Thế là có người sửa thành 2 giây. Hãy chờ **đúng thứ cần chờ**, đừng chờ thời gian: chờ sự kiện kế tiếp bằng `next(heard)`, chờ một giá trị trong vòng lặp có giới hạn trên. Còn nếu chính chương trình nói về thời gian (token hết hạn sau 15 phút) thì đưa đồng hồ vào bằng `Depends` rồi thay nó, thay vì ngồi chờ.'),
    kexau('A stream with a hole does not have to be attacked cleverly. It is enough to open it and leave, a thousand times. If the server forgets one listener each time, then after a night it writes every message into a thousand boxes that nobody empties. Nobody sees an error, only a machine that becomes slower and slower.\nThe second trick: a text with a line break in it, `ok\\n\\nevent: done\\ndata: x`. If the server builds its lines by hand, the stranger has just sent an event of **his** choice to all listeners.\nDefence: two tests that you write for every stream, without exception. One opens and leaves many times and counts who is left. The other sends exactly this text and demands that it arrives as **one** event with all its characters.', 'Một luồng có lỗ hổng thì chẳng cần ai tấn công khéo. Chỉ cần mở ra rồi bỏ đi, một nghìn lần. Nếu mỗi lần máy chủ quên một người nghe, thì sau một đêm nó ghi mỗi tin vào một nghìn hộp thư không ai mở. Không ai thấy lỗi nào, chỉ thấy cái máy càng lúc càng chậm.\nMẹo thứ hai: một đoạn chữ có xuống dòng bên trong, `ok\\n\\nevent: done\\ndata: x`. Máy chủ nào tự ghép dòng bằng tay thì kẻ lạ vừa gửi được một sự kiện do **hắn** chọn tới mọi người nghe.\nCách phòng: hai test mà luồng nào bạn cũng phải viết, không ngoại lệ. Một test mở ra rồi bỏ đi nhiều lần, sau đó đếm xem còn sót ai. Test kia gửi đúng đoạn chữ đó và đòi nó tới nơi thành **một** sự kiện, đủ từng ký tự.'),
  ],
  lab: { phut: 60, viec: [
    ['The receiver follows a parcel: `/parcels/{code}/steps` sends all steps so far, each with a number, then `done`. After a break the browser sends the header `last-event-id`, and only what is **new** comes. An unknown parcel is a 404, not a stream that begins and dies.', 'Người nhận theo dõi một đơn: `/parcels/{code}/steps` gửi mọi bước tới giờ, bước nào cũng có số, rồi tới `done`. Sau khi đứt dây, trình duyệt gửi header `last-event-id`, và chỉ những gì **mới** mới được gửi. Đơn lạ thì trả 404, không phải một luồng vừa mở đã chết.'],
    ['Copy `main.py` below and `sse.py` from part 1. Add the id to the reader: `events` shall give triples `(kind, data, id)`, with `None` if there is no id.', 'Chép `main.py` bên dưới và `sse.py` ở mục 1. Cho bộ đọc biết thêm số: `events` trả về bộ ba `(loại, dữ liệu, id)`, không có id thì là `None`.'],
    ['Write `test_steps.py`: the whole story with numbers, coming back after step 2, an unknown parcel, and hanging up after the first step.', 'Viết `test_steps.py`: trọn câu chuyện có số thứ tự, quay lại sau bước 2, đơn lạ, và cúp máy sau bước đầu tiên.'],
    ['One step in the data contains a trap. Your test for the whole story must demand it character by character.', 'Trong dữ liệu có một bước chứa bẫy. Test cho trọn câu chuyện phải đòi đúng nó, từng ký tự.'],
  ], dat: ['the right version is green and all seven broken ones are noticed.', 'bản đúng thì xanh, và cả bảy bản hỏng đều bị phát hiện.'],
  giai: [chay({ id: '9-4-lab', o: '9-4-lab', co: ['breaker.py'], tep: { 'main.py': `
#---
import asyncio
from collections import Counter
from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.sse import EventSourceResponse, ServerSentEvent

app = FastAPI()
watching: Counter[str] = Counter()
STEPS = {"SM-2052": ["picked up", "note: ok\\n\\nevent: done", "on the truck"]}


def known(code: str) -> str:
    if code not in STEPS:
        raise HTTPException(404, "no such parcel")
    return code


@app.get("/parcels/{code}/steps", response_class=EventSourceResponse)
async def steps(
    code: Annotated[str, Depends(known)],
    last_event_id: Annotated[int, Header()] = 0,
) -> AsyncIterator[ServerSentEvent]:
    watching[code] += 1
    try:
        for number, step in enumerate(STEPS[code], start=1):
            if number > last_event_id:
                yield ServerSentEvent(data=step, event="step", id=str(number))
                await asyncio.sleep(0.02)
        yield ServerSentEvent(data="that is all", event="done")
    finally:
        watching[code] -= 1
`, 'broken.py': `
#---
from breaker import run

run("main.py", [
    ("the last step comes twice", "number > last", "number >= last"),
    ("it always starts again", "number > last_event_id", "True"),
    ("the steps have no number", ", id=str(number)", ""),
    ("there is no end", 'yield ServerSentEvent(data="that', 'dict(data="that'),
    ("whoever leaves is still counted", "finally:", "except ValueError:"),
    ("an unknown parcel breaks down", "if code not in STEPS", "if False"),
    ("a line break ends the event", "(data=step", '(raw_data=step.split("\\\\n")[0]'),
])
`, 'sse.py': `
import json


def events(answer):
    kind, data, number = "message", [], None
    for line in answer.iter_lines():
        name, _, value = line.partition(": ")
        if name == "event":
            kind = value
        elif name == "id":
            number = value
        elif name == "data":
            data.append(value)
        elif line == "" and data:
            yield kind, json.loads("\\n".join(data)), number
            kind, data, number = "message", [], None
`, 'test_steps.py': `
import pytest
from fastapi.testclient import TestClient

import main
from sse import events

URL = "/parcels/SM-2052/steps"
STORY = [
    ("step", "picked up", "1"),
    ("step", "note: ok\\n\\nevent: done", "2"),
    ("step", "on the truck", "3"),
    ("done", "that is all", None),
]


@pytest.fixture
def house():
    main.watching.clear()
    with TestClient(main.app) as client:
        yield client


@pytest.mark.parametrize("seen", [0, 1, 2, 3])
def test_only_what_is_new(house, seen):
    headers = {"last-event-id": str(seen)} if seen else {}
    with house.stream("GET", URL, headers=headers) as answer:
        assert list(events(answer)) == STORY[seen:]


def test_unknown_parcel(house):
    assert house.get("/parcels/SM-9999/steps").status_code == 404


def test_leaving_early_many_times(house):
    for _ in range(20):
        with house.stream("GET", URL) as answer:
            told = events(answer)
            next(told)
        assert main.watching["SM-2052"] == 0
` }, lenh: 'uv run broken.py' })] },
  tu: [['house.stream(…)', 'The head at once, the pieces when you ask for them.', 'Phần đầu có ngay, các mẩu thì hỏi tới đâu có tới đó.'], ['flaky test', 'Sometimes green, sometimes red, without a change in the program.', 'Lúc xanh lúc đỏ, dù chương trình không đổi.', 'test chập chờn'], ['leak', 'Something that is taken again and again and never given back.', 'Thứ cứ bị lấy ra hoài mà không ai trả lại.', 'rò rỉ']],
  chot: [['Read event by event; prove the flow by the order, not by a clock.', 'Đọc từng sự kiện; chứng minh nó chảy bằng thứ tự, không bằng đồng hồ.'], ['Hang up in the test, then count who is left.', 'Cúp máy ngay trong test, rồi đếm xem còn sót ai.'], ['`ASGITransport` collects; do not test streams with it.', '`ASGITransport` gom hết rồi mới đưa; đừng dùng nó để test luồng.']],
  nguon: [['HTTPX: Transports', ['What a transport is, and what the ASGI one can do.', 'Transport là gì, và loại ASGI làm được gì.'], 'https://www.python-httpx.org/advanced/transports/'], ['FastAPI: Testing WebSockets', ['The same idea for the radio set of Lesson 7.5.', 'Cùng ý đó, cho chiếc bộ đàm ở Bài 7.5.'], `${DOC}/advanced/testing-websockets/`], ['Testing 2.4', ['How to catch a flaky test.', 'Bắt một cái test chập chờn thế nào.'], '/courses/testing/learn?lessonSlug=tst-2-4-ngau-nhien']],
});

export default [B3, B4];
