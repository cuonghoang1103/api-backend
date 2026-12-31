/** Chương 7, Bài 7.5: WebSocket. Mọi output chạy thật (30/12/2026): Uvicorn 0.58.0 với websockets 17.4. */
import { bai, h, p, ul, bang, bay, kexau, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const B5 = bai({
  so: '7.5', slug: 'fa-7-5-websocket', ten: ['WebSockets in FastAPI: two-way streaming, connection management and when SSE is enough', 'WebSocket trong FastAPI: truyền hai chiều, quản lý kết nối và khi nào SSE là đủ'],
  h2: ['The radio set in the truck', 'Bộ đàm trên xe tải'],
  moTa: 'Một đường dây để mở, hai bên cùng nói. Kiểm tra từng tin bằng Pydantic, phòng nhiều người và một người nghe chậm làm kẹt cả phòng, hai worker không nghe thấy nhau, và trang web lạ mượn cookie để mở bộ đàm của bạn. Kèm bảng chọn giữa hỏi lại, SSE và WebSocket.',
  lead: ['With SSE the server speaks and the page listens. A driver on the road needs more: report the position, receive a new order, ask back, all at the same time. For that there is the WebSocket: a line that stays open and on which **both sides** may speak whenever they like. It can do more than SSE, and it also gives you more to worry about. This lesson shows both.', 'Với SSE thì máy chủ nói, trang web nghe. Tài xế trên đường cần nhiều hơn: báo vị trí, nhận đơn mới, hỏi lại, tất cả cùng lúc. Vì thế có WebSocket: một đường dây để mở, trên đó **cả hai bên** muốn nói lúc nào cũng được. Nó làm được nhiều hơn SSE, và cũng bắt bạn lo nhiều hơn. Bài này cho thấy cả hai mặt.'],
  khoi: [
    h('1. One line, two voices', '1. Một đường dây, hai giọng nói'),
    p('The driver’s phone sends its position; the server answers with the nearest depot. A WebSocket begins as an ordinary request, `accept()` turns it into an open line, and after that there are no status codes and no routes any more, only messages:', 'Điện thoại của tài xế gửi vị trí; máy chủ trả lời kho gần nhất. WebSocket bắt đầu như một yêu cầu bình thường, `accept()` biến nó thành đường dây mở, và từ đó không còn mã trạng thái, không còn đường dẫn, chỉ còn tin nhắn:'),
    chay({ id: '7-5-day', o: '7-5-line', app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field, ValidationError

app = FastAPI()
DEPOTS = {"HN": (21.0, 105.8), "HUE": (16.5, 107.6), "SG": (10.8, 106.7)}
diary: list[str] = []


class Position(BaseModel):
    lat: float = Field(ge=8, le=24)
    lon: float = Field(ge=102, le=110)

    def nearest(self) -> str:
        return min(
            DEPOTS,
            key=lambda d: (
                (DEPOTS[d][0] - self.lat) ** 2 + (DEPOTS[d][1] - self.lon) ** 2
            ),
        )


@app.websocket("/drivers/{code}/line")
async def line(socket: WebSocket, code: str):
    await socket.accept()
    reports = 0
    try:
        while True:
            text = await socket.receive_text()
            try:
                here = Position.model_validate_json(text)
            except ValidationError as error:
                await socket.send_json({"error": error.errors()[0]["msg"]})
                continue
            reports += 1
            await socket.send_json({"nearest": here.nearest()})
    except WebSocketDisconnect as gone:
        diary.append(f"{code}: {reports} reports, hung up with code {gone.code}")


@app.get("/diary")
async def read() -> list[str]:
    return diary
`, 'drive.py': `
import httpx2
from websockets.sync.client import connect

with connect("ws://127.0.0.1:8000/drivers/D05/line") as line:
    for text in (
        '{"lat": 16.0, "lon": 108.2}',
        '{"lat": 11.9, "lon": 108.4}',
        '{"lat": 48.9, "lon": 2.4}',
        "I am here",
        '{"lat": 20.4, "lon": 106.2}',
    ):
        line.send(text)
        print(f"{text:<28} -> {line.recv()}")
print(httpx2.get("http://127.0.0.1:8000/diary").json())
` }, lenh: 'uv run drive.py' }),
    ul(['**Everything is checked by you.** With a normal route FastAPI answers 422 for you. Here one `receive_json()` without a safety net is enough, and a single wrong message kills the line.', '**Mọi thứ do bạn tự kiểm tra.** Ở đường bình thường, FastAPI trả 422 giúp bạn. Ở đây chỉ cần một `receive_json()` không có lưới đỡ, và một tin sai là chết cả đường dây.'],
      ['**`WebSocketDisconnect` is not an error**, it is the way every conversation ends. Here you clean up.', '**`WebSocketDisconnect` không phải là lỗi**, cuộc nói chuyện nào cũng kết thúc như vậy. Dọn dẹp ở đây.'],
      ['Every 20 seconds Uvicorn knocks by itself (a “ping”). Whoever does not answer for another 20 seconds is considered gone: the driver in the tunnel.', 'Cứ 20 giây Uvicorn tự gõ cửa một lần (“ping”). Ai không trả lời trong 20 giây nữa thì coi như đã đi: anh tài xế trong hầm.']),
    h('2. The room and the sleeper', '2. Căn phòng và người ngủ gật'),
    p('Many people on one line: whatever one says, all shall hear. The first attempt of nearly everybody is a list of sockets and a loop with `await other.send_text(…)`. That is `/naive`. In `/room` everyone has a letterbox of their own. `jam.py` puts three people in: one speaks, one listens, and one has **fallen asleep** and does not fetch anything:', 'Nhiều người trên một đường dây: ai nói gì thì mọi người đều nghe. Lần thử đầu tiên của hầu hết mọi người là một danh sách socket và một vòng lặp `await other.send_text(…)`. Đó là `/naive`. Trong `/room` thì mỗi người có hòm thư riêng. `jam.py` cho ba người vào: một người nói, một người nghe, và một người đã **ngủ gật**, không lấy gì cả:'),
    chay({ id: '7-5-phong', o: '7-5-room', motLan: true, app: 'main:app', tep: { 'main.py': `
import asyncio

from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()
sockets: set[WebSocket] = set()


@app.websocket("/naive")
async def naive(socket: WebSocket):
    await socket.accept()
    sockets.add(socket)
    try:
        while True:
            text = await socket.receive_text()
            for other in list(sockets):
                await other.send_text(text)
    except WebSocketDisconnect:
        sockets.discard(socket)


boxes: dict[WebSocket, asyncio.Queue] = {}


def tell_all(text: str) -> None:
    for box in list(boxes.values()):
        try:
            box.put_nowait(text)
        except asyncio.QueueFull:
            box.shutdown(immediate=True)  # ⟦too slow: out|||chậm quá: mời ra⟧
        except asyncio.QueueShutDown:
            pass


async def read(socket: WebSocket) -> None:
    while True:
        tell_all(await socket.receive_text())
        await asyncio.sleep(0)  # ⟦now it is the writers' turn|||giờ tới lượt các việc viết⟧


async def write(socket: WebSocket, box: asyncio.Queue) -> None:
    while True:
        text = await box.get()
        async with asyncio.timeout(1):
            await socket.send_text(text)


@app.websocket("/room")
async def room(socket: WebSocket):
    await socket.accept()
    box = boxes[socket] = asyncio.Queue(maxsize=50)
    try:
        async with asyncio.TaskGroup() as both:
            both.create_task(read(socket))
            both.create_task(write(socket, box))
    except* (WebSocketDisconnect, asyncio.QueueShutDown, TimeoutError):
        pass  # ⟦they left, or we let them go|||họ đi, hoặc ta mời đi⟧
    finally:
        del boxes[socket]


@app.get("/people")
async def people() -> dict[str, int]:
    return {"naive": len(sockets), "room": len(boxes)}
`, 'jam.py': `
import random
import time
from threading import Thread

import httpx2
from websockets.sync.client import connect

TEXT = random.randbytes(50_000).hex()  # ⟦100 kB, cannot be squeezed much|||100 kB, khó nén⟧


def fetch(line, basket: list) -> None:
    for text in line:
        basket.append(len(text))


for path in ("naive", "room"):
    url = f"ws://127.0.0.1:8000/{path}"
    # ⟦legacy=True: without \`with\`, open until the program ends|||legacy=True: không cần \`with\`, mở tới khi chương trình kết thúc⟧
    sleeper, listener, speaker = [connect(url, legacy=True) for _ in range(3)]
    heard, own = [], []
    Thread(target=fetch, args=(listener, heard), daemon=True).start()
    Thread(target=fetch, args=(speaker, own), daemon=True).start()

    def speak():
        for _ in range(200):
            speaker.send(TEXT)
            time.sleep(0.005)

    Thread(target=speak, daemon=True).start()
    time.sleep(4)
    print(f"/{path}: 200 messages spoken, the listener heard {len(heard)}")
print(httpx2.get("http://127.0.0.1:8000/people").json())
` }, lenh: 'uv run jam.py' }),
    p('In the naive room **everybody** stands still, because one person sleeps: the loop is waiting for their line to have room again. With letterboxes, `tell_all` never waits. Each line has two tasks, one reads and one writes, and a `TaskGroup` ends them together. Whoever does not empty their box is let out and can come back. And why `sleep(0)`? If a hundred messages are already waiting, `receive_text()` returns at once every time, and the writers would never get their turn (Lesson 1.6).', 'Ở phòng ngây thơ, **tất cả** đứng im chỉ vì một người ngủ: vòng lặp đang chờ đường dây của người đó có chỗ trở lại. Có hòm thư thì `tell_all` không bao giờ phải chờ. Mỗi đường dây có hai việc, một đọc một viết, và `TaskGroup` kết thúc chúng cùng nhau. Ai không chịu lấy thư thì được mời ra, và có thể quay lại. Còn `sleep(0)` để làm gì? Nếu đã có sẵn một trăm tin đang chờ, `receive_text()` lần nào cũng trả về ngay, và các việc viết không bao giờ tới lượt (Bài 1.6).'),
    h('3. Two workers, two rooms', '3. Hai worker, hai căn phòng'),
    p('In Lesson 6.3 three workers sent every letter three times. Here is the same trap from the other side: each process has its **own** `boxes`. Ten people enter, one says a single word. Let us do it ten times:', 'Ở Bài 6.3, ba worker gửi mỗi lá thư ba lần. Đây là cùng cái bẫy đó nhìn từ phía bên kia: mỗi tiến trình có `boxes` **riêng**. Mười người vào phòng, một người nói đúng một từ. Ta làm vậy mười lần:'),
    chay({ id: '7-5-worker', o: '7-5-room', motLan: true, nen: { lenh: 'python -m uvicorn main:app --port 8000 --workers 2 --log-level warning', cong: 8000 }, cuaSo: 'uv run uvicorn main:app --workers 2', tep: { 'ten.py': `
from contextlib import ExitStack

from websockets.sync.client import connect

heard = []
for _ in range(10):
    with ExitStack() as door:
        url = "ws://127.0.0.1:8000/room"
        lines = [door.enter_context(connect(url)) for _ in range(10)]
        lines[0].send("hello")
        count = 0
        for line in lines:
            try:
                count += line.recv(timeout=0.3) == "hello"
            except TimeoutError:
                pass
        heard.append(count)
print("of 10 people, so many heard it:", heard)
` }, lenh: 'uv run ten.py' }),
    p('Nothing has crashed, nothing is in the log, and in development with one process everything was fine. The cure: the processes need a common loudspeaker. Each one listens to it and passes on to its own boxes. That can be Redis with `PUBLISH` and `SUBSCRIBE`, or PostgreSQL with `NOTIFY` and `LISTEN`, which you have already. The same goes for SSE as soon as one person triggers what another one sees.', 'Không gì sập, nhật ký không ghi gì, và lúc phát triển với một tiến trình thì mọi thứ đều tốt. Cách chữa: các tiến trình cần một cái loa chung. Mỗi tiến trình nghe loa rồi chuyển vào các hòm thư của mình. Đó có thể là Redis với `PUBLISH` và `SUBSCRIBE`, hoặc PostgreSQL với `NOTIFY` và `LISTEN`, thứ bạn đã có sẵn. SSE cũng vậy, ngay khi việc người này làm phải hiện ở máy người kia.'),
    h('4. Which one do I take?', '4. Chọn cái nào?'),
    bang([['', ''], ['Ask again (polling)', 'Hỏi lại (polling)'], ['SSE', 'SSE'], ['WebSocket', 'WebSocket']],
      [['Who speaks', 'Ai nói'], ['the page asks', 'trang web hỏi'], ['the server', 'máy chủ'], ['both', 'cả hai']],
      [['Login, 422, status codes', 'Đăng nhập, 422, mã trạng thái'], ['as always', 'như thường'], ['as always, at the start', 'như thường, ở lúc đầu'], ['do it yourself', 'tự làm']],
      [['After a break', 'Khi đứt'], ['nothing to do', 'không phải làm gì'], ['comes back by itself', 'tự quay lại'], ['write it yourself', 'tự viết']],
      [['Take it for', 'Dùng khi'], ['every 10 seconds is enough', '10 giây một lần là đủ'], ['progress, notifications, words of a model', 'tiến độ, thông báo, lời của mô hình'], ['chat between people, games, drawing together, live position', 'chat giữa người với người, trò chơi, vẽ chung, vị trí trực tiếp']]),
    p('Rule of thumb: take the leftmost column that does the job. A surprising number of “we need WebSockets” is a status that changes three times a day.', 'Mẹo: lấy cột ngoài cùng bên trái mà vẫn đủ dùng. Rất nhiều lần “mình cần WebSocket” hoá ra là một trạng thái đổi ba lần mỗi ngày.'),
    bay(['the line that outlives the login', 'đường dây sống lâu hơn phiên đăng nhập'], 'You check the token once, before `accept()`. Then the line stays open for eight hours, even though the token was good for fifteen minutes, and even though the driver was dismissed at noon. Remember the time of expiry and close the line then (code 1008); the app fetches a new token and comes back. And check **before** `accept()`: a `WebSocketException` there becomes a plain 403.', 'Bạn kiểm tra token một lần, trước `accept()`. Rồi đường dây mở suốt tám tiếng, dù token chỉ có hạn mười lăm phút, và dù tài xế đã nghỉ việc từ trưa. Hãy nhớ giờ hết hạn và tới lúc đó thì đóng đường dây (mã 1008); ứng dụng lấy token mới rồi quay lại. Và hãy kiểm tra **trước** `accept()`: một `WebSocketException` ở đó sẽ thành một số 403 bình thường.'),
    kexau('The dispatcher is logged in with a cookie and opens a page with a prize draw. This page quietly does `new WebSocket("wss://api.tradon.example/dispatch")`. If the cookie has `SameSite=None`, the browser sends it along; if it has no mark at all (Lesson 5.4), that depends on the browser (Chrome treats it as `Lax`, others may send it). And the rules that otherwise keep pages apart (CORS, Lesson 8.3) **do not apply to WebSockets**. The foreign page now reads along and gives orders. This is called cross-site WebSocket hijacking. And `SameSite` alone does not save you: a forgotten subdomain of your own counts as the same site.\nDefence: the browser honestly writes down in the header `Origin` which page it was, and pages cannot forge it. Compare it with a list of your own pages before you accept. See for yourself:', 'Điều phối viên đang đăng nhập bằng cookie và mở một trang bốc thăm trúng thưởng. Trang này lặng lẽ gọi `new WebSocket("wss://api.tradon.example/dispatch")`. Cookie mang `SameSite=None` thì trình duyệt gửi kèm; không đánh dấu gì (Bài 5.4) thì tuỳ trình duyệt (Chrome coi như `Lax`, trình duyệt khác có thể vẫn gửi). Còn luật vẫn ngăn các trang với nhau (CORS, Bài 8.3) **không áp dụng cho WebSocket**. Trang lạ giờ nghe lén được và ra lệnh được. Kiểu này gọi là chiếm WebSocket chéo trang (cross-site WebSocket hijacking). Chỉ có `SameSite` thôi thì chưa đủ: một tên miền con bị bỏ quên của chính bạn vẫn được tính là cùng một trang.\nCách phòng: trình duyệt thật thà ghi vào header `Origin` rằng trang nào đang gọi, và trang web không giả được header đó. Hãy so nó với danh sách trang của bạn trước khi nhận. Xem tận mắt:'),
    chay({ id: '7-5-goc', o: '7-5-origin', app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Cookie, Depends, FastAPI, Header, WebSocket, WebSocketException

app = FastAPI()
OUR_PAGES = {"http://127.0.0.1:8000"}


def our_page(origin: Annotated[str | None, Header()] = None) -> None:
    if origin is not None and origin not in OUR_PAGES:
        raise WebSocketException(1008, "not one of our pages")


@app.websocket("/open")
async def without_check(socket: WebSocket, who: Annotated[str, Cookie()]):
    await socket.accept()
    await socket.send_text(f"good morning {who}, what shall I do?")


@app.websocket("/checked", dependencies=[Depends(our_page)])
async def with_check(socket: WebSocket, who: Annotated[str, Cookie()]):
    await socket.accept()
    await socket.send_text(f"good morning {who}, what shall I do?")
`, 'foreign.py': `
from websockets.exceptions import InvalidStatus
from websockets.sync.client import connect

COOKIE = {"Cookie": "who=P02"}  # ⟦the browser adds it by itself|||trình duyệt tự gắn vào⟧
for path in ("open", "checked"):
    for page in ("http://127.0.0.1:8000", "http://prizes.example"):
        url = f"ws://127.0.0.1:8000/{path}"
        try:
            with connect(url, additional_headers=COOKIE, origin=page) as line:
                said = line.recv()
        except InvalidStatus as answer:
            said = answer.response.status_code
        print(f"/{path:<8} from {page:<22} {said}")
` }, lenh: 'uv run foreign.py' }),
  ],
  lab: { phut: 75, viec: [
    ['Build the radio of the depots: `/depots/{depot}/live` in `main.py`. Before `accept()`: a header `Origin` that is not in `OUR_PAGES` is refused. Programs without `Origin` may come in.', 'Làm bộ đàm cho các kho: `/depots/{depot}/live` trong `main.py`. Trước `accept()`: header `Origin` không nằm trong `OUR_PAGES` thì từ chối. Chương trình không gửi `Origin` thì được vào.'],
    ['The first message is `{"name": "An"}` (1 to 20 characters). If it is wrong or does not come within one second, the line is closed with code 1008.', 'Tin đầu tiên là `{"name": "An"}` (1 tới 20 ký tự). Sai, hoặc sau một giây vẫn chưa tới, thì đóng đường dây với mã 1008.'],
    ['Everybody in the **same** depot, the sender too, receives `{"came": "An"}`, then `{"from": "An", "text": "…"}` for each `{"text": "…"}` (1 to 200 characters), and `{"left": "An"}`. A wrong message is answered only to the sender with `{"error": "…"}`, and the line stays open.', 'Mọi người trong **cùng** kho, kể cả người gửi, nhận `{"came": "An"}`, rồi `{"from": "An", "text": "…"}` cho mỗi `{"text": "…"}` (1 tới 200 ký tự), và `{"left": "An"}`. Tin sai thì chỉ người gửi nhận `{"error": "…"}`, và đường dây vẫn mở.'],
    ['`GET /depots` says how many are there: `{"HUE": 2}`. Empty depots do not appear. A sleeper does not hold anybody up.', '`GET /depots` cho biết có bao nhiêu người: `{"HUE": 2}`. Kho trống thì không xuất hiện. Người ngủ gật không làm kẹt ai.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '7-5-lab', o: '7-5-lab', app: 'main:app', tep: { 'main.py': `
import asyncio
from collections import defaultdict
from typing import Annotated

from fastapi import Depends, FastAPI, Header
from fastapi import WebSocket, WebSocketDisconnect, WebSocketException
from pydantic import BaseModel, Field, ValidationError

OUR_PAGES = {"http://127.0.0.1:8000"}
GONE = (WebSocketDisconnect, asyncio.QueueShutDown, TimeoutError)
app = FastAPI()
rooms: dict[str, set[asyncio.Queue]] = defaultdict(set)


class Hello(BaseModel):
    name: str = Field(min_length=1, max_length=20)


class Said(BaseModel):
    text: str = Field(min_length=1, max_length=200)


def our_page(origin: Annotated[str | None, Header()] = None) -> None:
    if origin is not None and origin not in OUR_PAGES:
        raise WebSocketException(1008, "not one of our pages")


def tell(boxes: set[asyncio.Queue], message: dict) -> None:
    for box in list(boxes):
        try:
            box.put_nowait(message)
        except asyncio.QueueFull:
            box.shutdown(immediate=True)
        except asyncio.QueueShutDown:
            pass


async def read(socket: WebSocket, box: asyncio.Queue, depot: str, name: str):
    while True:
        text = await socket.receive_text()
        try:
            said = Said.model_validate_json(text)
        except ValidationError as error:
            tell({box}, {"error": error.errors()[0]["msg"]})
        else:
            tell(rooms[depot], {"from": name, "text": said.text})
        await asyncio.sleep(0)


async def write(socket: WebSocket, box: asyncio.Queue):
    while True:
        message = await box.get()
        async with asyncio.timeout(1):
            await socket.send_json(message)


@app.websocket("/depots/{depot}/live", dependencies=[Depends(our_page)])
async def live(socket: WebSocket, depot: str):
    await socket.accept()
    try:
        async with asyncio.timeout(1):
            text = await socket.receive_text()
        name = Hello.model_validate_json(text).name
    except (TimeoutError, ValidationError):
        return await socket.close(1008)
    except WebSocketDisconnect:
        return
    box = asyncio.Queue(maxsize=50)
    rooms[depot].add(box)
    tell(rooms[depot], {"came": name})
    try:
        async with asyncio.TaskGroup() as both:
            both.create_task(read(socket, box, depot, name))
            both.create_task(write(socket, box))
    except* GONE:
        pass
    finally:
        rooms[depot].discard(box)
        tell(rooms[depot], {"left": name})
        if not rooms[depot]:
            del rooms[depot]


@app.get("/depots")
async def depots() -> dict[str, int]:
    return {depot: len(boxes) for depot, boxes in rooms.items()}
`, 'try_live.py': `
#---
import json
import random
import time
from threading import Thread

import httpx2
from websockets.exceptions import ConnectionClosed, InvalidStatus
from websockets.sync.client import connect

URL = "ws://127.0.0.1:8000/depots/{}/live"


def enter(depot: str, name: str, **more):
    line = connect(URL.format(depot), legacy=True, **more)
    line.send(json.dumps({"name": name}))
    return line


def hear(line) -> str:
    try:
        return json.dumps(json.loads(line.recv(timeout=2)), ensure_ascii=False)
    except TimeoutError:
        return "silence"
    except ConnectionClosed as end:
        return f"closed with {end.rcvd and end.rcvd.code}"


def count():
    return httpx2.get("http://127.0.0.1:8000/depots").json()


try:
    enter("HUE", "Mallory", origin="http://prizes.example")
except InvalidStatus as answer:
    print("foreign page:", answer.response.status_code)
silent = connect(URL.format("HUE"), legacy=True)
print("no name:", hear(silent))
print("name too long:", hear(enter("HUE", "x" * 21)))

an = enter("HUE", "An", origin="http://127.0.0.1:8000")
print("An hears", hear(an))
binh = enter("HUE", "Bình")
print("An hears", hear(an), "| Bình hears", hear(binh))
chi = enter("SG", "Chi")
print("Chi hears", hear(chi), "|", count())
an.send('{"text": "where are you?"}')
print("An hears", hear(an), "| Bình hears", hear(binh))
binh.send("hello?")
print("Bình hears", hear(binh)[:26])
binh.send('{"text": "at the bridge"}')
print("An hears", hear(an))
binh.close()
print("An hears", hear(an))
chi.close()
an.close()
time.sleep(0.3)
print("all gone:", count())

sleeper, dung, em = enter("HN", "Zzz"), enter("HN", "Dung"), enter("HN", "Em")
heard = []
Thread(target=lambda: heard.extend(em), daemon=True).start()
Thread(target=lambda: list(dung), daemon=True).start()
for number in range(20_000):
    dung.send(json.dumps({"text": random.randbytes(95).hex()}))
    if number % 50 == 0:
        time.sleep(0.002)
for _ in range(300):
    if len(heard) < 20_000:
        time.sleep(0.1)
print("with a sleeper in the room Em heard", len(heard) // 1000, "thousand")
print(count())
` }, lenh: 'uv run try_live.py' })] },
  tu: [['WebSocket', 'A line that stays open and on which both sides can send at any time.', 'Đường dây để mở, hai bên gửi lúc nào cũng được.', 'đường dây hai chiều'], ['broadcast', 'One message to everybody in the room.', 'Một tin gửi cho mọi người trong phòng.', 'phát cho tất cả'], ['pub/sub', 'A common loudspeaker: whoever listens hears, in whichever process.', 'Cái loa chung: ai nghe thì nghe được, dù ở tiến trình nào.', 'phát và nghe'], ['Origin', 'The header in which the browser says which page is asking.', 'Header mà trình duyệt dùng để nói trang nào đang gọi.', 'trang gốc']],
  chot: [['Take a WebSocket only if both sides really speak.', 'Chỉ dùng WebSocket khi hai bên thật sự cùng nói.'], ['A letterbox for each person, otherwise the slowest sets the pace for all.', 'Mỗi người một hòm thư, không thì người chậm nhất quyết định tốc độ của cả phòng.'], ['Check `Origin` before `accept()`; CORS does not help here.', 'Kiểm tra `Origin` trước `accept()`; CORS không giúp gì ở đây.']],
  nguon: [['FastAPI: WebSockets', ['Dependencies, `WebSocketException`, several clients.', 'Dependency, `WebSocketException`, nhiều khách.'], `${DOC}/advanced/websockets/`], ['OWASP: WebSocket security', ['Origin check, limits, what belongs into the log.', 'Kiểm tra Origin, các giới hạn, nên ghi gì vào nhật ký.'], 'https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html']],
  lien: [[['Redis 8.1', 'Redis 8.1'], ['Pub/sub: the loudspeaker for several processes.', 'Pub/sub: cái loa cho nhiều tiến trình.'], '/courses/redis/learn?lessonSlug=rd-8-1-pubsub'], [['Nginx 3.5', 'Nginx 3.5'], ['WebSockets through a server in front.', 'WebSocket đi qua máy chủ đứng trước.'], '/courses/nginx/learn?lessonSlug=nginx-3-5-websocket']],
});

export default [B5];
