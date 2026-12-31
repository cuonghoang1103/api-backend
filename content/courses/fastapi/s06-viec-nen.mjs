/** Chương 6, Bài 6.1 và 6.2: BackgroundTasks, hàng đợi trong bảng. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, Uvicorn 0.58.0, SQLAlchemy 2.1.10, PostgreSQL 18. */
import { bai, h, p, ul, bang, bay, kexau, hinh, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';
export const POST_PY = `
"""⟦A pretend post office: slow, and it writes everything into post.txt.|||Một bưu điện giả: chậm, và ghi mọi thư vào post.txt.⟧"""

import time
from pathlib import Path

BOX = Path(__file__).parent / "post.txt"


def send(to: str, text: str, seconds: float = 1.0) -> None:
    time.sleep(seconds)
    if "@" not in to:
        raise ValueError(f"no such address: {to}")
    with BOX.open("a", encoding="utf-8") as box:
        box.write(f"{to}: {text}\\n")


def received() -> list[str]:
    return BOX.read_text("utf-8").splitlines() if BOX.exists() else []
`;

const B1 = bai({
  so: '6.1', slug: 'fa-6-1-background-tasks', ten: ['BackgroundTasks built into FastAPI', 'BackgroundTasks có sẵn của FastAPI'],
  h2: ['Answer first, post the letter afterwards', 'Trả lời trước, gửi thư sau'],
  moTa: 'Một lá thư mất một giây thì đừng bắt tài xế đứng chờ: đo trước và sau khi dùng BackgroundTasks; nhìn thứ tự thật của route, việc nền và phần đóng của dependency; một việc hỏng thì các việc sau biến mất mà người gọi vẫn nhận 200; và tám mươi lá thư chiếm hết luồng khiến cả máy chủ đứng im.',
  lead: ['A driver hands over a parcel and presses “delivered”. We save that and send the shop a mail. The mail server takes a second. Should the driver stand in the rain for that second? The letter has nothing to do with them. So: answer first, then go to the post office. FastAPI has something built in for this, and it is good, as long as you know exactly what it does **not** promise.', 'Tài xế giao xong đơn, bấm “đã giao”. Ta lưu lại rồi gửi cho tiệm một lá thư. Máy chủ thư mất một giây. Tài xế có phải đứng dưới mưa chờ một giây đó không? Lá thư chẳng liên quan gì tới họ. Vậy: trả lời trước, rồi mới ra bưu điện. FastAPI có sẵn thứ cho việc này, và nó tốt, miễn là bạn biết rõ nó **không** hứa điều gì.'],
  khoi: [
    h('1. One second less', '1. Bớt một giây'),
    p('`post.py` is our pretend post office; one letter takes one second. Two routes do the same thing, `/now` and `/later`. `watch.py` looks at the clock and into the letter box:', '`post.py` là bưu điện giả của ta; mỗi lá thư mất một giây. Hai đường làm cùng một việc, `/now` và `/later`. `watch.py` nhìn đồng hồ và nhìn vào hộp thư:'),
    chay({ id: '6-1-giay', o: '6-1-post', motLan: true, app: 'main:app', tep: { 'post.py': POST_PY, 'main.py': `
from fastapi import BackgroundTasks, FastAPI

from post import send

app = FastAPI()
SHOP = "c09@tradon.example"


@app.post("/now/{code}")
def now(code: str):
    send(SHOP, f"{code} has arrived")
    return {"code": code, "status": "delivered"}


@app.post("/later/{code}")
def later(code: str, tasks: BackgroundTasks):
    tasks.add_task(send, SHOP, f"{code} has arrived")
    return {"code": code, "status": "delivered"}
`, 'watch.py': `
import time

import httpx2

from post import BOX, received

BOX.unlink(missing_ok=True)
for path in ("/now/SM-2052", "/later/SM-2052"):
    before, start = len(received()), time.perf_counter()
    answer = httpx2.post(f"http://127.0.0.1:8000{path}")
    seconds = time.perf_counter() - start
    print(f"{path}: {answer.status_code} after {seconds:.2f} s,", end=" ")
    print("letters so far:", len(received()) - before)
time.sleep(1.5)
print("a moment later:", len(received()), "letters in all")
` }, lenh: 'uv run watch.py' }),
    p('`add_task` takes the function **without** brackets, then its arguments. Nothing happens at that moment; the work is only written on a list. When the answer has gone out, Starlette goes through the list, one after the other. A `def` runs in a thread, an `async def` on the event loop, exactly as with routes (Lesson 1.6).', '`add_task` nhận tên hàm **không** có dấu ngoặc, rồi tới các tham số. Lúc đó chưa có gì xảy ra; việc chỉ được ghi vào một danh sách. Khi câu trả lời đã đi, Starlette làm lần lượt từng việc trong danh sách. Hàm `def` chạy trong một luồng, `async def` chạy trên vòng lặp sự kiện, y như với đường (Bài 1.6).'),
    h('2. What really happens, and in which order', '2. Thật ra chuyện gì xảy ra, theo thứ tự nào'),
    p('Three tasks, the second one fails. And because a route nearly always has a database session, a dependency with `yield` as well. Guess the order before you open the output:', 'Ba việc, việc thứ hai hỏng. Và vì đường nào cũng hay có một session cơ sở dữ liệu, thêm một dependency có `yield`. Hãy đoán thứ tự trước khi mở kết quả:'),
    chay({ id: '6-1-thu-tu', o: '6-1-order', kin: true, tep: { 'order.py': `
from typing import Annotated

from fastapi import BackgroundTasks, Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
seen = []


def get_db():
    seen.append("open")
    try:
        yield
    finally:
        seen.append("CLOSE")


def task(name: str):
    seen.append(name)
    if name == "second":
        raise ValueError("no such address")


def plan(tasks: BackgroundTasks) -> None:
    for name in ("first", "second", "third"):
        tasks.add_task(task, name)
    seen.append("route")


@app.get("/usual")
def usual(tasks: BackgroundTasks, db: Annotated[None, Depends(get_db)]):
    plan(tasks)


@app.get("/early")
def early(
    tasks: BackgroundTasks,
    db: Annotated[None, Depends(get_db, scope="function")],
):
    plan(tasks)


client = TestClient(app, raise_server_exceptions=False)
for path in ("/usual", "/early"):
    seen.clear()
    print(path, client.get(path).status_code, "·", " > ".join(seen))
` }, lenh: 'uv run order.py 2> errors.txt' }),
    ul(['**The caller hears 200, no matter what.** The answer had left before the second task failed. The error only stands in the log (here in `errors.txt`).', '**Bên gọi nghe thấy 200, dù thế nào đi nữa.** Câu trả lời đã đi trước khi việc thứ hai hỏng. Lỗi chỉ nằm trong nhật ký (ở đây là `errors.txt`).'],
      ['**The third task never happened.** One failure ends the whole list, and nobody tries again.', '**Việc thứ ba chưa từng xảy ra.** Một việc hỏng là hết cả danh sách, và không ai thử lại.'],
      ['**The session stays open while the letters are written.** With the usual `Depends(get_db)` the dependency closes only after the last task. If you have asked the database something and not committed yet, a connection from the pool sits next to you at the post office. With `scope="function"` it goes back first (Lesson 3.2).', '**Session vẫn mở trong lúc gửi thư.** Với `Depends(get_db)` bình thường, dependency chỉ đóng sau việc cuối cùng. Nếu bạn đã hỏi cơ sở dữ liệu mà chưa commit thì một kết nối của bể cũng ngồi chờ cùng bạn ở bưu điện. Dùng `scope="function"` thì nó được trả trước (Bài 3.2).']),
    bay(['passing the session on', 'đưa luôn session cho việc nền'], '`tasks.add_task(send_mail, parcel, db)` works on your computer and then, some day, with `scope="function"`, no longer: the session is closed and the parcel is a shell that cannot load anything any more. Give the task plain values (`parcel.code`, an address) and let it open its own session if it needs one.', '`tasks.add_task(send_mail, parcel, db)` chạy được trên máy bạn, rồi một ngày, khi có `scope="function"`, thì hết chạy: session đã đóng và `parcel` chỉ còn là cái vỏ, không nạp thêm được gì. Hãy đưa cho việc nền các giá trị trơn (`parcel.code`, một địa chỉ), và để nó tự mở session nếu cần.'),
    h('3. Eighty letters at once', '3. Tám mươi lá thư cùng lúc'),
    p('A truck comes back and reports eighty deliveries. Each answer goes out at once, wonderful. And then somebody asks a perfectly harmless question:', 'Một chiếc xe về kho và báo tám mươi đơn đã giao. Câu trả lời nào cũng đi ngay, tuyệt vời. Rồi có người hỏi một câu hoàn toàn vô hại:'),
    chay({ id: '6-1-dong', o: '6-1-post', motLan: true, app: 'main:app', tep: { 'main.py': `
from fastapi import BackgroundTasks, FastAPI

from post import send

app = FastAPI()
SHOP = "c09@tradon.example"


@app.post("/later/{code}")
def later(code: str, tasks: BackgroundTasks):
    tasks.add_task(send, SHOP, f"{code} has arrived")
    return {"code": code, "status": "delivered"}


@app.get("/hello")
def hello():
    return "hello"
`, 'rush.py': `
import asyncio
import time

import httpx2


async def seconds(client, method: str, path: str) -> float:
    start = time.perf_counter()
    await client.request(method, path)
    return time.perf_counter() - start


async def main():
    url = "http://127.0.0.1:8000"
    async with httpx2.AsyncClient(base_url=url, timeout=60) as client:
        await client.get("/hello")
        print(f"hello, before:  {await seconds(client, 'GET', '/hello'):.2f} s")
        jobs = (seconds(client, "POST", f"/later/{n}") for n in range(80))
        print(f"80 deliveries:  {max(await asyncio.gather(*jobs)):.2f} s")
        print(f"hello, after:   {await seconds(client, 'GET', '/hello'):.2f} s")


asyncio.run(main())
` }, lenh: 'uv run rush.py' }),
    p('The letters borrow from the same forty threads as your `def` routes (Lesson 1.6). Eighty letters of one second each: the first forty threads are taken, and so are they a second time. “Hello” stands in the queue behind all of them. “In the background” does not mean “somewhere else”. It is the same process, the same threads, the same memory.', 'Các lá thư mượn đúng bốn mươi luồng mà các đường `def` của bạn đang dùng (Bài 1.6). Tám mươi lá, mỗi lá một giây: bốn mươi luồng bị chiếm hết, rồi lại bị chiếm lần nữa. Câu “hello” đứng xếp hàng sau tất cả. “Chạy nền” không có nghĩa là “chạy ở nơi khác”. Vẫn là tiến trình đó, các luồng đó, bộ nhớ đó.'),
    kexau('An answer after three milliseconds, and behind it a second of work: for an attacker that is a lever. A hundred requests cost nothing and keep the server busy for minutes; the list grows in memory without any limit. The second favourite is your post office itself: “send the link to this address”, a thousand times, with the address of somebody they do not like. Then **you** are the one sending spam.\nDefence: background work has a price as well, so limit it per person and per recipient (Lesson 8.4); only send to addresses that belong to the account; and as soon as the work can pile up, put it into a queue whose length you can see and cap (Lesson 6.2).', 'Trả lời trong ba mili giây, mà phía sau là một giây làm việc: với kẻ xấu thì đó là cái đòn bẩy. Một trăm yêu cầu chẳng tốn gì mà giữ chân máy chủ hàng phút; danh sách việc thì phình trong bộ nhớ, không có giới hạn. Mục tiêu ưa thích thứ hai là chính bưu điện của bạn: “gửi liên kết tới địa chỉ này”, một nghìn lần, với địa chỉ của người mà nó ghét. Khi đó **bạn** là người gửi thư rác.\nCách phòng: việc nền cũng có giá, nên hãy giới hạn theo từng người và từng địa chỉ nhận (Bài 8.4); chỉ gửi tới địa chỉ thuộc về tài khoản đó; và khi việc có thể dồn đống thì đưa nó vào hàng đợi mà bạn nhìn được độ dài và đặt được trần (Bài 6.2).'),
  ],
  lab: { phut: 35, viec: [
    ['In `later.py` write `add(tasks, func, *args)`. It does the same as `tasks.add_task(func, *args)`, but one failing task no longer takes the others with it.', 'Trong `later.py`, viết `add(tasks, func, *args)`. Nó làm y như `tasks.add_task(func, *args)`, nhưng một việc hỏng không còn kéo các việc khác theo.'],
    ['Failures go to the logger `tradon` as an error, with the name of the function and the **kind** of the exception (`ValueError`), but without its text and without the arguments: addresses do not belong in a log.', 'Lỗi được ghi vào logger `tradon` ở mức error, gồm tên hàm và **loại** ngoại lệ (`ValueError`), nhưng không ghi nội dung của nó, cũng không ghi các tham số: địa chỉ không thuộc về nhật ký.'],
    ['It has to work with `def` and with `async def`, and a `def` must not block the event loop. (`fastapi.concurrency.run_in_threadpool` helps.)', 'Phải dùng được với cả `def` lẫn `async def`, và một hàm `def` không được chặn vòng lặp sự kiện. (`fastapi.concurrency.run_in_threadpool` giúp được.)'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '6-1-lab', o: '6-1-lab', tep: { 'later.py': `
import inspect
import logging

from fastapi import BackgroundTasks
from fastapi.concurrency import run_in_threadpool

log = logging.getLogger("tradon")


async def safely(func, *args) -> None:
    try:
        if inspect.iscoroutinefunction(func):
            await func(*args)
        else:
            await run_in_threadpool(func, *args)
    except Exception as error:
        log.error("%s failed: %s", func.__name__, type(error).__name__)
        log.debug("details", exc_info=error)


def add(tasks: BackgroundTasks, func, *args) -> None:
    tasks.add_task(safely, func, *args)
`, 'try_later.py': `
#---
import logging
import threading

from fastapi import BackgroundTasks, FastAPI
from fastapi.testclient import TestClient

from later import add

app, done, lines = FastAPI(), [], []
main_thread = []


class Note(logging.Handler):
    def emit(self, record):
        lines.append(f"{record.levelname} {record.getMessage()}")


logging.getLogger("tradon").addHandler(Note())
logging.getLogger("tradon").propagate = False


def letter(to: str):
    if "@" not in to:
        raise ValueError("bad address")
    done.append(f"letter, in the loop: {threading.current_thread() in main_thread}")


async def message(to: str):
    if to == "0000":
        raise TimeoutError("nobody picks up")
    done.append("message")


@app.post("/go")
async def go(tasks: BackgroundTasks):
    main_thread.append(threading.current_thread())
    for to in ("lan", "lan@tradon.example"):
        add(tasks, letter, to)
    for to in ("0000", "0001"):
        add(tasks, message, to)
    return "ok"


print(TestClient(app).post("/go").json())
print("done:", done)
for line in lines:
    print(line)
print("address in the log:", any("lan" in line for line in lines))
` }, lenh: 'uv run try_later.py' }), p('Why not the text? `ValueError("bad address: lan@…")` would carry the address straight back into the log. The details still exist, at the level `debug`, which is normally switched off in production; whoever switches it on lets the addresses in again.', 'Vì sao không ghi nội dung? `ValueError("bad address: lan@…")` sẽ mang thẳng địa chỉ trở lại nhật ký. Chi tiết vẫn còn đó, ở mức `debug`, mức thường tắt khi chạy thật; ai bật nó lên là cho địa chỉ vào nhật ký trở lại.')] },
  tu: [['background task', 'Work after the answer, in the same process.', 'Việc làm sau khi đã trả lời, trong cùng tiến trình.', 'việc nền'], ['fire and forget', 'Start it and never ask how it ended.', 'Cho chạy rồi không bao giờ hỏi kết cục.', 'bắn rồi quên']],
  chot: [['For small work that may get lost without harm.', 'Dành cho việc nhỏ, lỡ mất cũng không sao.'], ['The 200 has gone out before anybody knows whether it worked.', 'Số 200 đã đi trước khi ai biết việc có thành hay không.'], ['Same process, same threads: it can hold up everything.', 'Cùng tiến trình, cùng các luồng: nó có thể làm nghẽn tất cả.']],
  nguon: [['FastAPI: Background Tasks', ['Also with the caveat about larger tools.', 'Có cả lời dặn về công cụ lớn hơn.'], `${DOC}/tutorial/background-tasks/`]],
  lien: [[['Background Jobs, start here', 'Background Jobs, bài mở đầu'], ['Which work does not belong in a request at all.', 'Việc nào vốn không nên nằm trong một yêu cầu.'], '/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day']],
});

export const TABLES_6 = `
from datetime import datetime

from sqlalchemy import DateTime, func, create_engine
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pg import url

engine = create_engine(url(), pool_pre_ping=True)


class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True), dict: JSONB}


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str]
    status: Mapped[str]


class Job(Base):
    __tablename__ = "jobs"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str]
    data: Mapped[dict]
    made: Mapped[datetime] = mapped_column(server_default=func.now())
    done: Mapped[datetime | None] = mapped_column(index=True)
`.replace('DateTime, func, create_engine', 'DateTime, create_engine, func');

const B2 = bai({
  so: '6.2', slug: 'fa-6-2-khi-can-queue', ten: ['When you need a real queue', 'Khi nào cần hàng đợi thật'],
  h2: ['A list that survives a power cut', 'Danh sách sống sót qua cúp điện'],
  moTa: 'Hai mươi lần “đã giao”, rồi rút phích máy chủ: đếm xem bao nhiêu lá thư mất, khi tắt tử tế và khi bị giết; cũng vụ đó với danh sách việc nằm trong một bảng PostgreSQL và một worker dùng SKIP LOCKED; bảng chọn giữa BackgroundTasks, bảng việc và Celery; trả 202 kèm địa chỉ để hỏi thăm.',
  lead: ['`BackgroundTasks` keeps its list in memory. Memory is a blackboard: when the light goes out, somebody wipes it. In this lesson we pull the plug on purpose and count what is missing. Then we write the list somewhere else, into a place that has been surviving power cuts for thirty years.', '`BackgroundTasks` giữ danh sách trong bộ nhớ. Bộ nhớ là cái bảng phấn: tắt đèn là có người lau sạch. Trong bài này ta cố ý rút phích và đếm xem thiếu những gì. Rồi ta ghi danh sách đó vào một chỗ khác, nơi đã sống sót qua cúp điện suốt ba mươi năm nay.'],
  khoi: [
    h('1. Pull the plug', '1. Rút phích'),
    p('`crash.py` starts the server itself, reports twenty deliveries, one every 0.1 seconds, and then stops the server: once politely (as a deployment does it), once with a blow (as a power cut, a full memory or an impatient administrator does it). After that it starts the server again, waits, and counts the letters:', '`crash.py` tự bật máy chủ, báo hai mươi đơn đã giao, cứ 0,1 giây một đơn, rồi dừng máy chủ: một lần tử tế (như khi triển khai bản mới), một lần đánh gục (như khi cúp điện, hết bộ nhớ, hay gặp người quản trị nóng vội). Sau đó nó bật máy chủ lại, chờ, rồi đếm thư:'),
    chay({ id: '6-2-mat', o: '6-2-crash', motLan: true, tep: { 'post.py': POST_PY, 'main.py': `
from fastapi import BackgroundTasks, FastAPI

from post import send

app = FastAPI()


@app.get("/hello")
def hello():
    return "hello"


@app.post("/parcels/{code}/delivered")
def delivered(code: str, tasks: BackgroundTasks):
    tasks.add_task(send, "c09@tradon.example", f"{code} has arrived")
    return {"code": code, "status": "delivered"}
`, 'crash.py': `
import subprocess
import sys
import time

import httpx2

from post import BOX, received

URL = "http://127.0.0.1:8123"


def start() -> subprocess.Popen:
    words = "-m uvicorn main:app --port 8123 --log-level critical".split()
    server = subprocess.Popen([sys.executable, *words])
    while True:
        try:
            httpx2.get(f"{URL}/hello")
            return server
        except httpx2.ConnectError:
            time.sleep(0.05)


for name in ("politely", "with a blow"):
    BOX.unlink(missing_ok=True)
    server, fine = start(), 0
    for number in range(20):
        answer = httpx2.post(f"{URL}/parcels/SM-{2001 + number}/delivered")
        fine += answer.is_success
        time.sleep(0.1)
    server.terminate() if name == "politely" else server.kill()
    server.wait()
    server = start()
    time.sleep(1.5)
    print(f"stopped {name}: {fine} times 200, {len(received())} letters")
    server.kill()
` }, lenh: 'uv run crash.py' }),
    p('Politely it goes well: Uvicorn takes no new requests, finishes the list and only then goes (on Windows `terminate` is a blow as well). But nobody guarantees politeness; Docker, for instance, waits ten seconds and then strikes. And after a blow there is nothing left that could be repeated: no list, no error, no entry in the log. Twenty people have read “delivered”.', 'Dừng tử tế thì ổn: Uvicorn không nhận yêu cầu mới, làm nốt danh sách rồi mới đi (trên Windows thì `terminate` cũng là một cú đánh gục). Nhưng không ai bảo đảm được sự tử tế; Docker chẳng hạn, chờ mười giây rồi ra tay. Và sau cú đánh thì không còn gì để làm lại: không danh sách, không lỗi, không dòng nhật ký nào. Hai mươi người đã đọc thấy chữ “delivered”.'),
    h('2. The list becomes a table', '2. Danh sách thành một cái bảng'),
    p('A new folder, `6-jobs`, which stays with us until Lesson 6.4. The route now writes two things in **one** transaction: the new status, and a line in the table `jobs`. Either both are there or neither (Lesson 4.3). The letters are written by a second program, `worker.py`, that does nothing else:', 'Một thư mục mới, `6-jobs`, theo ta tới Bài 6.4. Giờ đường này ghi hai thứ trong **một** giao dịch: trạng thái mới, và một dòng trong bảng `jobs`. Hoặc có cả hai, hoặc không có gì (Bài 4.3). Còn thư thì do một chương trình thứ hai gửi, `worker.py`, và nó chỉ làm mỗi việc đó:'),
    chay({ id: '6-2-bang', o: '6-jobs', motLan: true, co: ['world.py', 'pg.py', 'stock.py'], tep: { 'post.py': POST_PY, 'tables.py': TABLES_6, 'start.py': `
import pg
from stock import fill
from tables import Base, engine

pg.empty()
fill(engine, Base.metadata)
`, 'main.py': `
from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy.orm import Session

from tables import Job, Parcel, engine

app = FastAPI()


def get_db() -> Iterator[Session]:
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


@app.get("/hello")
def hello():
    return "hello"


@app.post("/parcels/{code}/delivered")
def delivered(code: str, db: Db):
    parcel = db.get(Parcel, code, with_for_update=True)
    if parcel is None or parcel.status != "on_truck":
        raise HTTPException(409, "not on a truck")
    parcel.status = "delivered"
    to = f"{parcel.sender.lower()}@tradon.example"
    db.add(Job(kind="mail", data={"to": to, "text": f"{code} has arrived"}))
    db.commit()
    return {"code": code, "status": "delivered"}
`, 'worker.py': `
import time
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from post import send
from tables import Job, engine


def one(db: Session) -> bool:
    """⟦does the next job; False if there is none|||làm việc kế tiếp; False nếu hết việc⟧"""
    query = select(Job).where(Job.done.is_(None)).order_by(Job.id).limit(1)
    job = db.scalar(query.with_for_update(skip_locked=True))
    if job is None:
        return False
    send(job.data["to"], job.data["text"], seconds=0.2)
    job.done = datetime.now(UTC)
    db.commit()
    return True


def main() -> None:
    while True:
        with Session(engine) as db:
            found = one(db)
        if not found:
            time.sleep(0.2)


if __name__ == "__main__":
    main()
`, 'crash.py': `
import subprocess
import sys
import time

import httpx2

import start as _  # noqa: F401
from post import BOX, received
from sqlalchemy import select
from sqlalchemy.orm import Session
from tables import Parcel, engine

URL = "http://127.0.0.1:8123"
SERVER = "-m uvicorn main:app --port 8123 --log-level critical".split()


def run(*words: str) -> subprocess.Popen:
    return subprocess.Popen([sys.executable, *words])


def ready() -> None:
    while True:
        try:
            return httpx2.get(f"{URL}/hello") and None
        except httpx2.ConnectError:
            time.sleep(0.05)


BOX.unlink(missing_ok=True)
with Session(engine) as db:
    query = select(Parcel.code).where(Parcel.status == "on_truck")
    codes = db.scalars(query.order_by(Parcel.code).limit(20)).all()
server, worker, fine = run(*SERVER), run("worker.py"), 0
ready()
for code in codes:
    answer = httpx2.post(f"{URL}/parcels/{code}/delivered")
    fine += answer.is_success
    time.sleep(0.1)
server.kill(), worker.kill()
server.wait(), worker.wait()
print(f"both killed: {fine} times 200, {len(received())} letters")
worker = run("worker.py")
time.sleep(4)
worker.kill()
letters = received()
print(f"four seconds after the restart: {len(letters)} letters,", end=" ")
print(f"{len(set(letters))} different ones")
`.replace(`import start as _  # noqa: F401
from post import BOX, received
from sqlalchemy import select
from sqlalchemy.orm import Session
from tables import Parcel, engine
`, `import start  # noqa: F401
from post import BOX, received
from sqlalchemy import select
from sqlalchemy.orm import Session
from tables import Parcel, engine
`) }, lenh: 'uv run crash.py' }),
    p('The blow hits both programs in the middle of the work. After the restart the worker finds the open lines and goes on; nobody had to do anything. All twenty are there.', 'Cú đánh trúng cả hai chương trình ngay giữa lúc đang làm. Bật lại, worker thấy các dòng còn dở và làm tiếp; không ai phải động tay. Đủ hai mươi.'),
    ul(['**`with_for_update(skip_locked=True)`** is the heart. The worker lays its hand on a line (Lesson 4.5); a second worker does not wait there but takes the next free one. So you can start three of them, and none does the work of another.', '**`with_for_update(skip_locked=True)`** là trái tim. Worker đè tay lên một dòng (Bài 4.5); worker thứ hai không đứng chờ mà lấy dòng còn trống kế tiếp. Nhờ vậy bạn bật ba worker cũng được, không ai làm trùng việc của ai.'],
      ['**When a worker dies, its connection breaks**, the hand is gone and the line is free again. Nothing has to be cleaned up.', '**Worker chết thì kết nối đứt**, bàn tay nhấc lên và dòng lại trống. Không phải dọn gì.'],
      ['**But if it dies between `send` and `commit`,** the letter is in the box and the line is still open. The next one sends it again. This queue promises “at least once”, never “exactly once”. Remember this gap; Lab 6 is about it.', '**Nhưng nếu nó chết giữa `send` và `commit`** thì thư đã nằm trong hộp mà dòng kia vẫn còn mở. Người kế tiếp gửi lại lần nữa. Hàng đợi này hứa “ít nhất một lần”, không bao giờ hứa “đúng một lần”. Nhớ kỹ khe hở này; Lab 6 nói về nó.']),
    hinh(`
 driver                 API                    PostgreSQL            worker
   │  delivered          │                         │                    │
   │────────────────────▶│  one transaction:       │                    │
   │                     │   parcel ── delivered ─▶│                    │
   │                     │   job ───── a line ────▶│                    │
   │◀──────── 200 ───────│                         │◀── a free line? ───│
   │                     ×  may die now            │─── this one ──────▶│
                                                   │                    │──▶ letter
                                                   │◀── done, commit ───│
`, `
 tài xế                 API                    PostgreSQL            worker
   │  đã giao            │                         │                    │
   │────────────────────▶│  một giao dịch:         │                    │
   │                     │   đơn ───── delivered ─▶│                    │
   │                     │   việc ──── một dòng ──▶│                    │
   │◀──────── 200 ───────│                         │◀── dòng nào trống?─│
   │                     ×  giờ chết cũng được     │─── dòng này ──────▶│
                                                   │                    │──▶ thư
                                                   │◀── xong, commit ───│
`),
    h('3. Which one when?', '3. Khi nào dùng cái nào?'),
    bang([['', ''], ['Good for', 'Hợp với'], ['Costs', 'Phải trả']],
      ['`BackgroundTasks`', ['short work whose loss harms nobody: a line of statistics, warming a cache', 'việc ngắn, mất cũng không hại ai: một dòng thống kê, làm nóng cache'], ['nothing', 'không gì cả']],
      [['a table + worker', 'một bảng + worker'], ['everything that belongs together with a change in the database; up to some hundred jobs per second', 'mọi việc đi liền với một thay đổi trong cơ sở dữ liệu; tới vài trăm việc mỗi giây'], ['a second program to run and watch', 'thêm một chương trình để chạy và trông']],
      ['Celery, RQ, Dramatiq', ['many kinds of jobs, many machines, priorities, schedules, a ready-made dashboard', 'nhiều loại việc, nhiều máy, độ ưu tiên, lịch chạy, bảng theo dõi có sẵn'], ['a broker (Redis or RabbitMQ) as well; and the gap between “saved” and “handed over” is back', 'thêm một trạm trung chuyển (Redis hoặc RabbitMQ); và khe hở giữa “đã lưu” với “đã giao việc” quay trở lại']]),
    p('We only describe the third line here; we do not run Celery in this course. The idea is always the same: somebody writes down work, somebody else picks it up. If you have understood `worker.py`, you will find your way round in all of them. And the gap in the last cell is real: with a broker, the status goes into one system and the job into another, and between the two the light can go out. The way out is called an outbox, and you will build one in Lab 6.', 'Dòng thứ ba ở đây chúng tôi chỉ mô tả; khoá này không chạy Celery. Ý tưởng thì luôn như nhau: một người ghi việc ra, người khác nhặt lấy mà làm. Hiểu `worker.py` rồi thì vào công cụ nào bạn cũng tìm được đường. Còn khe hở ở ô cuối là có thật: dùng trạm trung chuyển thì trạng thái nằm ở hệ thống này, công việc nằm ở hệ thống kia, và giữa hai lần ghi đèn có thể tắt. Lối ra tên là outbox, và bạn sẽ dựng một cái ở Lab 6.'),
    bay(['a job full of data', 'nhét cả đống dữ liệu vào việc'], 'Put into `data` what the worker needs to **find** things (a code, an id), not a copy of the whole parcel. By the time the job runs, the address may have been corrected; and personal data in the table of jobs is the copy that everybody forgets when somebody asks to be deleted. In our letter the text is fixed on purpose: it says what was true at that moment.', 'Hãy để vào `data` thứ worker cần để **tìm** (một mã đơn, một id), không phải bản chép của cả đơn hàng. Lúc việc được chạy, địa chỉ có khi đã được sửa; và dữ liệu cá nhân nằm trong bảng việc là bản sao mà ai cũng quên khi có người đòi xoá thông tin của mình. Ở lá thư của ta, nội dung cố ý ghi cứng: nó nói điều đúng tại thời điểm đó.'),
    kexau('A worker obeys the table. Whoever can write a line into `jobs` gives it orders, so think about what a line can say. Celery with `pickle` as its format is the classic: a job is then not data but a program, and whoever reaches the broker runs what they like on your machine. Redis without a password on an open port has been the entrance more than once.\nDefence: only plain JSON in the queue; a fixed list of kinds, everything else is refused; the worker checks `data` again like a form from outside (Pydantic, Lesson 2.1); the broker is not reachable from the internet; and the worker has its own database user that may do only what its jobs need.', 'Worker nghe lời cái bảng. Ai ghi được một dòng vào `jobs` là ra lệnh được cho nó, nên hãy nghĩ xem một dòng nói được những gì. Celery dùng định dạng `pickle` là ví dụ kinh điển: khi đó một việc không phải dữ liệu mà là một chương trình, ai chạm được vào trạm trung chuyển thì chạy được bất cứ thứ gì trên máy bạn. Redis không mật khẩu trên cổng để ngỏ đã nhiều lần là lối vào.\nCách phòng: trong hàng đợi chỉ có JSON trơn; một danh sách loại việc cố định, ngoài ra từ chối hết; worker kiểm lại `data` như kiểm tờ khai từ bên ngoài (Pydantic, Bài 2.1); trạm trung chuyển không với tới được từ internet; và worker có tài khoản cơ sở dữ liệu riêng, chỉ làm được những gì việc của nó cần.'),
  ],
  lab: { phut: 45, viec: [
    ['A report takes seconds, and this time the caller **wants** the result. In `reports.py` (folder `6-jobs`) a router with `POST /reports` and `{"depot": "HN"}`: it writes a job of the kind `report` and answers at once with **202 Accepted**, `{"job": 7}` and the header `Location: /jobs/7`.', 'Một báo cáo mất vài giây, và lần này bên gọi **muốn** có kết quả. Trong `reports.py` (thư mục `6-jobs`), viết một router có `POST /reports` nhận `{"depot": "HN"}`: nó ghi một việc loại `report` rồi trả ngay **202 Accepted**, `{"job": 7}` và header `Location: /jobs/7`.'],
    ['`GET /jobs/{number}` says `{"state": "waiting"}` and, once done, `{"state": "done", "result": …}`; 404 for unknown numbers.', '`GET /jobs/{number}` trả `{"state": "waiting"}`, và khi xong thì `{"state": "done", "result": …}`; số không có thì 404.'],
    ['Write `do_one(db)`, which carries out a job of the kind `report` (the number of parcels per status in this depot) and stores the result in the job itself, not in a new column of `jobs`. (`Parcel` in `tables.py` needs the field `depot` for this; `start.py` fills it by itself.) Two reports for the same depot, asked while the first is still waiting: the second question gets the number of the first, even if ten ask at the same moment (Lesson 4.5).', 'Viết `do_one(db)` để làm một việc loại `report` (số đơn theo từng trạng thái của kho đó) và cất kết quả ngay trong việc đó, không thêm cột mới vào `jobs`. (`Parcel` trong `tables.py` cần có thêm trường `depot`; `start.py` tự đổ dữ liệu vào.) Hai báo cáo cho cùng một kho, hỏi trong lúc cái đầu còn đang chờ: câu hỏi thứ hai nhận số của cái đầu, kể cả khi mười người hỏi cùng một lúc (Bài 4.5).'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '6-2-lab', o: '6-jobs', co: ['world.py', 'pg.py', 'stock.py'], tep: { 'tables.py': TABLES_6.replace('    sender: Mapped[str]\n', '    sender: Mapped[str]\n    depot: Mapped[str]\n'), 'reports.py': `
from datetime import UTC, datetime
from typing import Literal

from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from main import Db
from tables import Job, Parcel

router = APIRouter()
OPEN = (Job.kind == "report", Job.done.is_(None))


class Order(BaseModel):
    depot: Literal["HN", "HUE", "SG"]


@router.post("/reports", status_code=202)
def order(form: Order, out: Response, db: Db):
    # ⟦looking and writing must be one step: one order per depot at a time|||nhìn và ghi phải là một bước: mỗi kho từng người một⟧
    db.execute(select(func.pg_advisory_xact_lock(func.hashtext(form.depot))))
    same = select(Job.id).where(*OPEN, Job.data["depot"].astext == form.depot)
    number = db.scalar(same.limit(1))
    if number is None:
        job = Job(kind="report", data=form.model_dump())
        db.add(job)
        db.commit()
        number = job.id
    out.headers["Location"] = f"/jobs/{number}"
    return {"job": number}


@router.get("/jobs/{number}")
def state(number: int, db: Db):
    job = db.get(Job, number)
    if job is None:
        raise HTTPException(404, "no such job")
    if job.done is None:
        return {"state": "waiting"}
    return {"state": "done", "result": job.data.get("result")}


def do_one(db: Session) -> bool:
    query = select(Job).where(*OPEN).order_by(Job.id).limit(1)
    job = db.scalar(query.with_for_update(skip_locked=True))
    if job is None:
        return False
    count = select(Parcel.status, func.count()).group_by(Parcel.status)
    count = count.where(Parcel.depot == job.data["depot"]).order_by(Parcel.status)
    # ⟦a new dict: a change inside the old one is not noticed|||một dict mới: sửa bên trong dict cũ thì không được nhận ra⟧
    job.data = {**job.data, "result": dict(db.execute(count).all())}
    job.done = datetime.now(UTC)
    db.commit()
    return True
`, 'try_reports.py': `
#---
import asyncio

import httpx2
import start  # noqa: F401
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from main import app
from reports import do_one, router
from tables import engine

app.include_router(router)
client = TestClient(app)


def order(depot: str) -> str:
    answer = client.post("/reports", json={"depot": depot})
    print(answer.status_code, answer.json(), answer.headers.get("location"))
    return answer.headers.get("location", "")


first, second, again = order("HN"), order("HUE"), order("HN")
order("DN")
print(first == again, client.get(first).json())
with Session(engine) as db:
    print("done:", do_one(db), client.get(first).json())
    print("done:", do_one(db), client.get(second).json()["state"])
    print("done:", do_one(db))
print("a new one now:", order("HN") != first)


async def ten_at_once() -> set[int]:
    way = httpx2.ASGITransport(app)
    home = "http://localhost"
    async with httpx2.AsyncClient(transport=way, base_url=home) as desk:
        form = {"depot": "SG"}
        jobs = (desk.post("/reports", json=form) for _ in range(10))
        return {answer.json()["job"] for answer in await asyncio.gather(*jobs)}


print("ten at once, different numbers:", len(asyncio.run(ten_at_once())))
print(client.get("/jobs/99").status_code)
` }, lenh: 'uv run try_reports.py' })] },
  tu: [['queue', 'A list of open work that lives outside the program.', 'Danh sách việc còn dở, nằm ngoài chương trình.', 'hàng đợi'], ['worker', 'A second program that picks up work and does it.', 'Chương trình thứ hai, nhặt việc ra làm.', 'thợ làm việc nền'], ['at least once', 'Nothing gets lost, but something may happen twice.', 'Không mất gì, nhưng có thứ có thể xảy ra hai lần.', 'ít nhất một lần']],
  chot: [['What must not get lost does not live in memory.', 'Thứ không được mất thì không ở trong bộ nhớ.'], ['Change and job in one transaction.', 'Thay đổi và việc nằm trong một giao dịch.'], ['`SKIP LOCKED` turns a table into a queue.', '`SKIP LOCKED` biến một cái bảng thành hàng đợi.']],
  nguon: [['PostgreSQL: SELECT … SKIP LOCKED', ['“can be used … with multiple consumers accessing a queue-like table”', 'Tài liệu chính thức nói rõ nó dùng được cho bảng kiểu hàng đợi có nhiều người lấy việc.'], 'https://www.postgresql.org/docs/current/sql-select.html'], ['Celery', ['When you need more than a table.', 'Khi một cái bảng không còn đủ.'], 'https://docs.celeryq.dev/en/stable/getting-started/introduction.html']],
  lien: [[['Background Jobs 7.4', 'Background Jobs 7.4'], ['Choosing between queues for your project.', 'Chọn hàng đợi cho dự án của bạn.'], '/courses/background-jobs/learn?lessonSlug=job-7-4-chon'], [['PostgreSQL 11.4', 'PostgreSQL 11.4'], ['Locks in plain SQL, in two windows.', 'Khoá bằng SQL thuần, trong hai cửa sổ.'], '/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock']],
});

export default [B1, B2];
