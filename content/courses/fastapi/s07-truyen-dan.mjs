/** Chương 7, Bài 7.1 và 7.2: StreamingResponse, định dạng SSE. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, Uvicorn 0.58.0, httpx2. */
import { bai, h, p, ul, bang, bay, kexau, hinh, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const B1 = bai({
  so: '7.1', slug: 'fa-7-1-streamingresponse', ten: ['StreamingResponse basics', 'StreamingResponse căn bản'],
  h2: ['Passing bricks instead of delivering the wall', 'Chuyền từng viên gạch thay vì khiêng cả bức tường'],
  moTa: 'Xuất một trăm nghìn dòng CSV bằng ba cách rồi đo thời gian tới byte đầu tiên và bộ nhớ. Số 200 đã đi thì không rút lại được: lỗi giữa chừng trông thế nào với người nhận. Và khi khách cúp máy giữa dòng, ai dọn dẹp phía sau: async def khác def ra sao.',
  lead: ['The bookkeeper wants all parcels of the last years as a file, a hundred thousand lines. You can build the whole wall in the yard and then carry it over; for that you need a large yard, and the bookkeeper looks at an empty truck for a long time. Or you pass the bricks along, one after the other. This is called streaming, and in FastAPI it takes a single word: `yield`.', 'Kế toán muốn toàn bộ đơn mấy năm qua thành một tệp, một trăm nghìn dòng. Bạn có thể xây cả bức tường ngoài sân rồi khiêng sang; muốn vậy phải có cái sân thật rộng, và kế toán ngồi nhìn chiếc xe trống rất lâu. Hoặc bạn chuyền từng viên gạch. Cách này gọi là streaming (truyền dần), và trong FastAPI nó chỉ cần một chữ: `yield`.'],
  khoi: [
    h('1. Three ways to send a large file', '1. Ba cách gửi một tệp lớn'),
    p('`/wall` builds the whole text and then sends it. `/bricks` gives each line to a `StreamingResponse`. `/pallets` does the same, but packs a thousand lines into each piece. `measure.py` looks at three things: when the first byte arrives, when the last one does, and how much memory the server needed at most:', '`/wall` dựng xong cả văn bản rồi mới gửi. `/bricks` đưa từng dòng cho một `StreamingResponse`. `/pallets` cũng thế, nhưng gói một nghìn dòng vào mỗi mẩu. `measure.py` nhìn ba thứ: byte đầu tiên tới lúc nào, byte cuối tới lúc nào, và máy chủ cần nhiều nhất bao nhiêu bộ nhớ:'),
    chay({ id: '7-1-do', o: '7-1-export', motLan: true, app: 'main:app', tep: { 'main.py': `
import tracemalloc
from collections.abc import Iterator
from itertools import batched

from fastapi import FastAPI, Response
from fastapi.responses import StreamingResponse

app = FastAPI()
tracemalloc.start()  # ⟦counts the memory; slows things down a little|||đếm bộ nhớ; làm mọi thứ chậm đi một chút⟧


def lines() -> Iterator[str]:
    yield "code,sender,depot,status,cod\\n"
    for n in range(100_000):  # ⟦in real life: rows from the database|||ngoài đời: các dòng lấy từ cơ sở dữ liệu⟧
        yield f"SM-{n:06},C{n % 10 + 1:02},HUE,delivered,{n % 900}000\\n"


@app.get("/wall")
def wall():
    return Response("".join(lines()), media_type="text/csv")


@app.get("/bricks", response_class=StreamingResponse)
def bricks():
    yield from lines()


@app.get("/pallets", response_class=StreamingResponse)
def pallets():
    for pack in batched(lines(), 1000):
        yield "".join(pack)


@app.get("/peak")
def peak() -> float:
    most = tracemalloc.get_traced_memory()[1] / 1_000_000
    tracemalloc.reset_peak()
    return round(most, 1)
`, 'measure.py': `
import time

import httpx2

with httpx2.Client(base_url="http://127.0.0.1:8000", timeout=120) as client:
    for path in ("/wall", "/bricks", "/pallets"):
        client.get("/peak")
        start, size, first = time.perf_counter(), 0, None
        with client.stream("GET", path) as answer:
            for piece in answer.iter_bytes():
                first = first or time.perf_counter() - start
                size += len(piece)
        total = time.perf_counter() - start
        print(f"{path:<9} first byte {first:5.2f} s, last {total:5.2f} s,", end=" ")
        print(f"{size / 1e6:.1f} MB sent, memory {client.get('/peak').json()} MB")
` }, lenh: 'uv run measure.py' }),
    ul(['**Memory:** the wall needs room for several times the file: all the lines, then the text joined from them, then the bytes of it. The streams need next to nothing, no matter how long the file is.', '**Bộ nhớ:** bức tường cần chỗ gấp mấy lần tệp: mọi dòng rời, rồi văn bản nối lại từ chúng, rồi bản byte của nó. Hai cách truyền dần thì gần như chẳng cần gì, tệp dài bao nhiêu cũng vậy.'],
      ['**The first byte** comes at once with a stream. The download starts, the browser shows progress.', '**Byte đầu tiên** tới ngay khi truyền dần. Việc tải bắt đầu, trình duyệt hiện tiến độ.'],
      ['**But single bricks are slow.** For each `yield` of a `def` generator the server goes to a thread and back, a hundred thousand times. Pack your pieces: some ten kilobytes each is a good size.', '**Nhưng chuyền từng viên thì chậm.** Mỗi lần `yield` của một generator `def`, máy chủ phải sang luồng khác rồi quay về, một trăm nghìn lượt. Hãy gói lại: mỗi mẩu vài chục kilobyte là vừa.']),
    p('And who tells you when to send the next brick? The receiver. If the line is slow, `yield` simply does not come back until there is room again. That is called **backpressure**, and you get it for free: your generator never runs far ahead.', 'Vậy ai bảo bạn khi nào thì đưa viên tiếp theo? Chính là bên nhận. Đường truyền chậm thì `yield` cứ thế chưa quay lại, cho tới khi có chỗ. Cái đó gọi là **áp lực ngược** (backpressure), và bạn được hưởng miễn phí: generator không bao giờ chạy trước quá xa.'),
    h('2. The 200 is gone', '2. Số 200 đã bay mất'),
    p('An answer begins with the status. With a stream it is sent before the first piece. So what can you still say if something goes wrong afterwards? `/late` finds out inside the generator that the depot does not exist; `/broken` falls over in the middle; `/checked` asks beforehand, in a dependency:', 'Câu trả lời bắt đầu bằng mã trạng thái. Khi truyền dần, nó được gửi trước cả mẩu đầu tiên. Vậy nếu sau đó có chuyện thì bạn còn nói được gì? `/late` phát hiện kho không tồn tại khi đã ở trong generator; `/broken` ngã giữa chừng; `/checked` thì hỏi trước, trong một dependency:'),
    chay({ id: '7-1-muon', o: '7-1-late', motLan: true, co: ['listen.py'], app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import StreamingResponse

app = FastAPI()
DEPOTS = {"HUE": 3, "SG": 5}


@app.get("/late/{depot}", response_class=StreamingResponse)
async def late(depot: str):
    if depot not in DEPOTS:
        raise HTTPException(404, "no such depot")
    for n in range(DEPOTS[depot]):
        yield f"parcel {n}\\n"


@app.get("/broken", response_class=StreamingResponse)
async def broken():
    yield "parcel 0\\n"
    yield "parcel 1\\n"
    raise ValueError("the printer is out of paper")


def known(depot: str) -> str:
    if depot not in DEPOTS:
        raise HTTPException(404, "no such depot")
    return depot


@app.get("/checked/{depot}", response_class=StreamingResponse)
async def checked(depot: Annotated[str, Depends(known)]):
    for n in range(DEPOTS[depot]):
        yield f"parcel {n}\\n"
    yield "# complete\\n"
` }, lenh: ['uv run listen.py /late/DN', 'uv run listen.py /broken', 'uv run listen.py /checked/DN', 'uv run listen.py /checked/HUE'] }),
    p('`/late` answers a wrong depot with **200** and a dead line. The `HTTPException` had no effect any more; it only stands in the server’s log. Two rules follow from this:', '`/late` trả lời một kho sai bằng số **200** và một đường dây chết. `HTTPException` không còn tác dụng; nó chỉ nằm trong nhật ký máy chủ. Từ đó có hai luật:'),
    ul(['**Everything that can be refused is refused before the stream begins:** login, rights, does the thing exist. A line above the first `yield` is already too late, as `/late/DN` shows; a dependency is the right place, since it runs before the answer goes out.', '**Thứ gì có thể từ chối thì từ chối trước khi dòng chảy bắt đầu:** đăng nhập, quyền, món đồ có tồn tại không. Đặt ở dòng ngay trên `yield` đầu tiên là đã muộn, như `/late/DN` cho thấy; dependency mới là chỗ hợp nhất, vì nó chạy trước khi câu trả lời lên đường.'],
      ['**Say when you are finished.** Many programs do not notice a dead line and take half a file for a whole one. A last line such as `# complete` leaves no doubt.', '**Nói rõ khi đã xong.** Nhiều chương trình không nhận ra đường dây chết và coi nửa tệp là cả tệp. Một dòng cuối như `# complete` thì không còn gì phải ngờ.']),
    h('3. And when the listener walks away?', '3. Còn khi người nghe bỏ đi?'),
    p('Somebody starts an endless stream and hangs up after 0.7 seconds. Each generator writes into a diary when it cleans up. `leave.py` hangs up on both, waits a second, and reads the diary:', 'Có người mở một dòng chảy vô tận rồi cúp máy sau 0,7 giây. Mỗi generator ghi vào nhật ký khi nó dọn dẹp. `leave.py` cúp máy với cả hai, chờ một giây, rồi đọc nhật ký:'),
    chay({ id: '7-1-bo', o: '7-1-leave', motLan: true, co: ['listen.py'], app: 'main:app', tep: { 'main.py': `
import asyncio
import time

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()
diary: list[str] = []


@app.get("/async", response_class=StreamingResponse)
async def with_async():
    n = 0
    try:
        while True:
            n += 1
            yield f"{n}\\n"
            await asyncio.sleep(0.2)
    finally:
        diary.append(f"async def: cleaned up after {n}")


@app.get("/plain", response_class=StreamingResponse)
def with_def():
    n = 0
    try:
        while True:
            n += 1
            yield f"{n}\\n"
            time.sleep(0.2)
    finally:
        diary.append(f"def: cleaned up after {n}")


@app.get("/diary")
async def read():
    return diary
`, 'leave.py': `
import time

import httpx2

URL = "http://127.0.0.1:8000"
for path in ("/async", "/plain"):
    with httpx2.stream("GET", URL + path) as answer:
        start = time.perf_counter()
        for _ in answer.iter_text():
            if time.perf_counter() - start > 0.7:
                break
time.sleep(1)
print(*httpx2.get(f"{URL}/diary").json(), sep="\\n")
` }, lenh: 'uv run leave.py' }),
    p('Only one of them has cleaned up. The `async def` generator is stopped at its next `await`, and `finally` runs at once. The `def` generator is just left lying where it is. Python clears it away some time later, when it happens to tidy its memory, and only then does its `finally` run. If a file or a connection hangs on it, it stays open until then. So for streams that take longer than a moment: `async def`, and inside it nothing that blocks.', 'Chỉ một cái đã dọn dẹp. Generator `async def` bị dừng ở chữ `await` kế tiếp, và `finally` chạy ngay. Generator `def` thì bị bỏ nằm đó. Một lúc nào đó Python tình cờ dọn bộ nhớ mới gỡ nó đi, và tới lúc ấy `finally` của nó mới chạy. Nếu có tệp hay kết nối treo vào nó thì thứ đó mở suốt tới khi ấy. Vậy với dòng chảy kéo dài hơn một thoáng: dùng `async def`, và bên trong không có gì gây chặn.'),
    bay(['the session that is held for hours', 'session bị giữ hàng giờ'], 'With the usual `Depends(get_db)` the session stays open until the **last** piece has gone out (Lesson 3.2). A stream of ten minutes holds a connection from the pool for ten minutes, and with fifteen listeners the pool is empty (Lesson 4.2). Load what you need first and give the session back, with `scope="function"` or with your own short `with Session(...)` inside the generator, once per portion.', 'Với `Depends(get_db)` bình thường, session mở tới khi mẩu **cuối cùng** đã đi (Bài 3.2). Dòng chảy mười phút giữ một kết nối của bể suốt mười phút, và mười lăm người nghe là bể cạn (Bài 4.2). Hãy lấy trước thứ bạn cần rồi trả session, bằng `scope="function"`, hoặc mở `with Session(...)` ngắn của riêng bạn trong generator, mỗi phần một lần.'),
    kexau('Backpressure has a dark side: the receiver decides how long it takes. Somebody opens two hundred exports and reads one byte per second. Each of them keeps a generator, a connection, perhaps a session busy, for hours, and costs the attacker nothing.\nDefence: a total time for each stream (look at the clock after every piece and stop after ten minutes); a limit on open streams per person; login before the first byte; and a server in front, such as Nginx, that takes large files off your hands, gives them out slowly itself, and drops readers who have stopped reading altogether (`send_timeout`). Finished exports belong in a file with a link (Lesson 8.5).', 'Áp lực ngược có mặt tối: bên nhận quyết định mất bao lâu. Có người mở hai trăm lượt xuất tệp rồi mỗi giây đọc một byte. Mỗi lượt giữ một generator, một kết nối, có khi cả một session, hàng tiếng đồng hồ, mà kẻ xấu chẳng tốn gì.\nCách phòng: mỗi dòng chảy có tổng thời gian tối đa (sau mỗi mẩu thì nhìn đồng hồ, quá mười phút là dừng); có trần số dòng đang mở của mỗi người; đăng nhập trước byte đầu tiên; và đặt phía trước một máy chủ như Nginx để nó đỡ tệp lớn giúp bạn, tự đưa ra từ từ, và cắt những ai đã ngừng đọc hẳn (`send_timeout`). Bản xuất đã xong thì nên thành tệp kèm liên kết (Bài 8.5).'),
  ],
  lab: { phut: 40, viec: [
    ['In `export.py` write the async generator `pack(rows, columns, size=16_000, seconds=30)`. `rows` is an async iterator of dictionaries; it yields CSV text, the header line first.', 'Trong `export.py`, viết generator bất đồng bộ `pack(rows, columns, size=16_000, seconds=30)`. `rows` là một iterator bất đồng bộ gồm các dictionary; nó `yield` văn bản CSV, dòng tiêu đề đi trước.'],
    ['Pieces: at least `size` characters each, except the last one. Commas, quotes and line breaks in values are handled by the module `csv`.', 'Các mẩu: mỗi mẩu ít nhất `size` ký tự, trừ mẩu cuối. Dấu phẩy, dấu nháy và xuống dòng nằm trong giá trị thì để mô-đun `csv` lo.'],
    ['A value that begins with `=`, `+`, `-` or `@` gets a `\'` in front: a spreadsheet would run it as a formula.', 'Giá trị bắt đầu bằng `=`, `+`, `-` hoặc `@` thì thêm `\'` ở đầu: bảng tính sẽ chạy nó như một công thức.'],
    ['The last line is `# complete: 5 rows`. After `seconds`, or if `rows` fails, it is `# broken off after 3 rows` instead, without an exception. Whatever happens: `rows` is closed at the end (`await rows.aclose()`).', 'Dòng cuối là `# complete: 5 rows`. Quá `seconds` giây, hoặc `rows` hỏng, thì thay bằng `# broken off after 3 rows`, không ném ngoại lệ. Dù chuyện gì xảy ra: cuối cùng `rows` phải được đóng (`await rows.aclose()`).'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '7-1-lab', o: '7-1-lab', tep: { 'export.py': `
import asyncio
import csv
import io
from collections.abc import AsyncGenerator, AsyncIterator


def harmless(value: object) -> str:
    text = "" if value is None else str(value)
    return f"'{text}" if text[:1] in ("=", "+", "-", "@") and text else text


async def pack(
    rows: AsyncGenerator[dict],
    columns: list[str],
    size: int = 16_000,
    seconds: float = 30,
) -> AsyncIterator[str]:
    sheet, number, end = io.StringIO(), 0, "# complete: {} rows\\n"
    write = csv.writer(sheet, lineterminator="\\n").writerow
    write(columns)
    loop = asyncio.get_running_loop()
    until = loop.time() + seconds
    try:
        while True:
            try:
                # ⟦the limit covers the waiting, not the \`yield\`|||giới hạn chỉ bọc lúc chờ, không bọc \`yield\`⟧
                async with asyncio.timeout_at(until):
                    row = await anext(rows)
            except StopAsyncIteration:
                break
            except Exception:
                end = "# broken off after {} rows\\n"
                break
            write([harmless(row.get(name)) for name in columns])
            number += 1
            if sheet.tell() >= size:
                yield sheet.getvalue()
                sheet.seek(0), sheet.truncate()
        yield sheet.getvalue() + end.format(number)
    finally:
        await rows.aclose()
`, 'try_export.py': `
#---
import asyncio

from export import pack

closed = []


async def source(n: int, wait: float = 0, bad: int = -1):
    try:
        for number in range(n):
            await asyncio.sleep(wait)
            if number == bad:
                raise RuntimeError("the database is gone")
            yield {"code": f"SM-{number}", "note": "x" * 20, "more": 1}
    finally:
        closed.append(n)


async def odd():
    yield {"code": "SM-1", "note": 'a "small", red box'}
    yield {"code": "SM-2", "note": "=1+1"}
    yield {"code": "SM-3", "note": None}


async def collect(rows, **more) -> list[str]:
    return [piece async for piece in pack(rows, ["code", "note"], **more)]


async def main():
    print("".join(await collect(odd())), end="")
    pieces = await collect(source(1000), size=5000)
    print("pieces:", len(pieces), "small ones:", sum(len(p) < 5000 for p in pieces))
    print("lines:", "".join(pieces).count("\\n"))
    print((await collect(source(9, bad=3)))[-1].splitlines()[-1])
    print((await collect(source(9, wait=0.1), seconds=0.35))[-1].splitlines()[-1])
    stream = pack(source(50), ["code"], size=10)
    await anext(stream)
    await stream.aclose()
    print("closed:", closed)


asyncio.run(main())
` }, lenh: 'uv run try_export.py' })] },
  tu: [['stream', 'An answer that arrives in pieces while it is still being made.', 'Câu trả lời tới từng mẩu trong lúc vẫn đang được làm ra.', 'dòng chảy'], ['generator', 'A function with `yield`: it gives out one value and pauses.', 'Hàm có `yield`: đưa ra một giá trị rồi tạm dừng.', 'hàm sinh'], ['backpressure', 'The receiver sets the pace.', 'Bên nhận quyết định tốc độ.', 'áp lực ngược'], ['time to first byte', 'How long until something arrives at all.', 'Bao lâu thì bắt đầu có thứ gì đó tới.', 'thời gian tới byte đầu']],
  chot: [['Large answers go out in portions, not in one piece and not in crumbs.', 'Câu trả lời lớn thì gửi từng phần, không gửi cả khối, cũng không gửi vụn.'], ['Refuse in a dependency, before the stream begins; afterwards only the end is left to talk about.', 'Từ chối trong dependency, trước khi dòng chảy bắt đầu; sau đó chỉ còn nói được ở đoạn kết.'], ['Long streams are `async def`, or nobody tidies up in time.', 'Dòng chảy dài thì viết `async def`, không thì chẳng ai dọn kịp.']],
  nguon: [['FastAPI: Stream Data', ['`yield` with `StreamingResponse`.', '`yield` với `StreamingResponse`.'], `${DOC}/advanced/stream-data/`], ['FastAPI: Stream JSON Lines', ['One JSON object per line, for programs.', 'Mỗi dòng một đối tượng JSON, dành cho chương trình.'], `${DOC}/tutorial/stream-json-lines/`]],
  lien: [[['Nginx 3.3', 'Nginx 3.3'], ['Why a server in front can swallow your stream, and how to prevent that.', 'Vì sao máy chủ đứng trước nuốt mất dòng chảy của bạn, và cách ngăn.'], '/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay']],
});

const B2 = bai({
  so: '7.2', slug: 'fa-7-2-sse-format', ten: ['The SSE wire format', 'Định dạng dữ liệu SSE'],
  h2: ['A telegram has a full stop', 'Bức điện tín có dấu chấm hết'],
  moTa: 'Nhìn từng byte của Server-Sent Events: data, event, id, retry, dòng bắt đầu bằng dấu hai chấm. Vì sao chữ có dấu nháy, vì sao dòng trống là dấu kết, đường dây im 15 giây thì sao, lỗi giữa dòng phải báo thế nào, và một dấu xuống dòng của khách giả được cả một sự kiện.',
  lead: ['A stream of bytes has no beginning and no end inside it. If the driver’s app is to know “now a new message begins”, both sides have to agree on something. Server-Sent Events, SSE for short, is such an agreement, and a pleasantly simple one: plain text, a handful of words, and an empty line as the full stop. Browsers have understood it for more than ten years.', 'Dòng byte tự nó không có chỗ bắt đầu và chỗ kết thúc. Muốn ứng dụng của tài xế biết “bắt đầu một tin mới rồi đây” thì hai bên phải thoả thuận với nhau. Server-Sent Events, gọi tắt là SSE, là một thoả thuận như thế, và đơn giản dễ chịu: chữ trơn, vài từ khoá, và một dòng trống làm dấu chấm hết. Trình duyệt đã hiểu nó hơn mười năm nay.'],
  khoi: [
    h('1. What travels over the line', '1. Thứ thật sự đi trên đường dây'),
    p('`EventSourceResponse` is a stream with rules. If you `yield` an ordinary value, FastAPI makes JSON of it and wraps it. If you want more, `yield` a `ServerSentEvent`:', '`EventSourceResponse` là một dòng chảy có luật. Bạn `yield` một giá trị bình thường thì FastAPI đổi nó thành JSON rồi gói lại. Muốn nhiều hơn thì `yield` một `ServerSentEvent`:'),
    chay({ id: '7-2-dang', o: '7-2-wire', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel

app = FastAPI()


class Step(BaseModel):
    code: str
    status: str


@app.get("/simple", response_class=EventSourceResponse)
async def simple() -> AsyncIterator[Step]:
    yield Step(code="SM-2052", status="waiting")
    yield Step(code="SM-2052", status="on_truck")


@app.get("/full", response_class=EventSourceResponse)
async def full() -> AsyncIterator[ServerSentEvent]:
    yield ServerSentEvent(comment="hello, line is open", retry=2000)
    step = Step(code="SM-2052", status="on_truck")
    yield ServerSentEvent(data=step, event="step", id="17")
    yield ServerSentEvent(data="two\\nlines", event="note")
    yield ServerSentEvent(raw_data="two\\nlines", event="note")
    yield ServerSentEvent(raw_data="[DONE]", event="done")
` }, lenh: ['uv run ask.py /simple', 'uv run ask.py /full'] }),
    bang([['Word', 'Từ khoá'], ['Meaning', 'Nghĩa']],
      ['`data:`', ['the content. Several `data:` lines belong together, with a line break in between', 'nội dung. Nhiều dòng `data:` liền nhau là một, ở giữa là dấu xuống dòng']],
      ['`event:`', ['the kind. Without it the browser calls it `message`', 'loại sự kiện. Không có thì trình duyệt gọi nó là `message`']],
      ['`id:`', ['the number. After a break the browser says by itself: `Last-Event-ID: 17`', 'số hiệu. Đứt rồi nối lại thì trình duyệt tự nói: `Last-Event-ID: 17`']],
      ['`retry:`', ['how many milliseconds the browser should wait before it comes back', 'trình duyệt nên chờ bao nhiêu mili giây rồi mới quay lại']],
      [['`:` at the start', '`:` ở đầu dòng'], ['a comment, nobody sees it. It keeps the line warm', 'chú thích, không ai thấy. Dùng để giữ ấm đường dây']],
      [['an empty line', 'một dòng trống'], ['**the full stop**. Only now is the event delivered', '**dấu chấm hết**. Tới lúc này sự kiện mới được giao']]),
    p('Look closely at the two notes. With `data=` everything becomes JSON, a text as well: it stands in quotes and the line break is written as `\\n`. The receiver does `JSON.parse` every time and has no surprises. `raw_data=` sends the text as it is, on two `data:` lines. Decide on one of the two for a stream, and prefer `data=`.', 'Nhìn kỹ hai tờ ghi chú. Với `data=` thì mọi thứ thành JSON, cả một chuỗi chữ cũng vậy: nó nằm trong dấu nháy và dấu xuống dòng được viết là `\\n`. Bên nhận lần nào cũng `JSON.parse`, không có gì bất ngờ. `raw_data=` thì gửi nguyên văn, thành hai dòng `data:`. Mỗi dòng chảy hãy chọn một trong hai cách, và ưu tiên `data=`.'),
    h('2. Silence is dangerous', '2. Im lặng là nguy hiểm'),
    p('Between you and the reader stand machines that close a line on which nothing moves, often after sixty seconds. So FastAPI sends a comment by itself every 15 seconds. Let us not wait for that; `slow.py` turns the clock down to one second:', 'Giữa bạn và người đọc có những máy tự đóng đường dây khi không thấy gì chạy qua, thường là sau sáu mươi giây. Vì thế cứ 15 giây FastAPI tự gửi một dòng chú thích. Ta khỏi chờ lâu như vậy; `slow.py` vặn đồng hồ xuống còn một giây:'),
    chay({ id: '7-2-im', o: '7-2-wire', motLan: true, co: ['listen.py'], app: 'slow:app', tep: { 'slow.py': `
import asyncio

import fastapi.sse
from fastapi import FastAPI
from fastapi.sse import EventSourceResponse

import fastapi.routing

fastapi.routing._PING_INTERVAL = 1  # ⟦only for this demonstration|||chỉ để trình diễn⟧
app = FastAPI()


@app.get("/depot", response_class=EventSourceResponse)
async def depot():
    yield {"arrived": "SM-2001"}
    await asyncio.sleep(2.5)
    yield {"arrived": "SM-2002"}
` .replace("import asyncio\n\nimport fastapi.sse\nfrom fastapi import FastAPI\nfrom fastapi.sse import EventSourceResponse\n\nimport fastapi.routing\n", "import asyncio\n\nimport fastapi.routing\nfrom fastapi import FastAPI\nfrom fastapi.sse import EventSourceResponse\n") }, lenh: 'uv run listen.py /depot' }),
    h('3. Three endings', '3. Ba kiểu kết thúc'),
    p('A stream can be finished, it can fail, or the line can break. The browser cannot tell these apart, and its built-in reader treats all three alike: it **comes back**. After a finished stream it would order the same thing again, for ever. So the end has to be an event of its own. The same goes for failures; see what happens if you leave them to FastAPI:', 'Dòng chảy có thể xong, có thể hỏng, hoặc đường dây đứt. Trình duyệt không phân biệt được, và bộ đọc có sẵn của nó xử cả ba như nhau: nó **quay lại**. Dòng chảy đã xong mà nó vẫn gọi lại đúng thứ đó, mãi mãi. Vì thế lúc kết thúc phải là một sự kiện riêng. Hỏng cũng vậy; hãy xem chuyện gì xảy ra nếu bạn để mặc cho FastAPI:'),
    chay({ id: '7-2-ket', o: '7-2-ends', co: ['ask.py', 'listen.py'], motLan: true, app: 'main:app', tep: { 'main.py': `
import logging
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent

app = FastAPI()
log = logging.getLogger("tradon")


async def scan() -> AsyncIterator[dict]:
    yield {"found": "SM-2001"}
    yield {"found": "SM-2002"}
    raise ConnectionError("scanner 7 at 192.0.2.7 does not answer")


@app.get("/careless", response_class=EventSourceResponse)
async def careless():
    async for item in scan():
        yield item


@app.get("/careful", response_class=EventSourceResponse)
async def careful():
    try:
        async for item in scan():
            yield ServerSentEvent(data=item, event="found")
    except ConnectionError:
        log.exception("the scan broke off")
        sorry = {"code": "scanner_gone", "again": True}
        yield ServerSentEvent(data=sorry, event="failed")
    else:
        yield ServerSentEvent(data={}, event="done")
` }, lenh: ['uv run listen.py /careless', 'uv run listen.py /careful'] }),
    p('`/careless` found two parcels, but not both of them arrive, if any do. The error tears down the stream while the last events are still lying on the ramp. Nobody is told why. `/careful` catches the error **inside** the generator, writes the details into the log and sends an event `failed` that a program can understand. The address of the scanner stays at home.', '`/careless` tìm được hai đơn, nhưng không phải cả hai đều tới nơi, có khi chẳng đơn nào tới. Lỗi giật sập dòng chảy trong lúc các sự kiện cuối còn nằm trên bệ hàng. Không ai được báo vì sao. `/careful` bắt lỗi **bên trong** generator, ghi chi tiết vào nhật ký rồi gửi một sự kiện `failed` mà chương trình hiểu được. Địa chỉ của cái máy quét thì ở lại nhà.'),
    bay(['`return` is not an ending', '`return` không phải là kết thúc'], 'When your generator is finished, the connection simply closes. `EventSource` in the browser takes this for an accident and calls again after a few seconds (usually about three, or as long as your `retry` says). Therefore: a last event such as `done`, and the page calls `close()` when it hears it (Lesson 7.4). Whoever forgets this finds in the log that each visitor asks for the same answer again and again, and with a paid model behind it that becomes expensive.', 'Generator của bạn chạy xong thì kết nối chỉ đơn giản là đóng lại. `EventSource` trong trình duyệt tưởng đó là tai nạn và gọi lại sau vài giây (thường chừng ba giây, hoặc đúng số bạn ghi trong `retry`). Vì thế: gửi một sự kiện cuối như `done`, và trang web gọi `close()` khi nghe thấy nó (Bài 7.4). Ai quên thì sẽ thấy trong nhật ký rằng mỗi khách cứ vài giây lại hỏi đúng câu đó một lần, và nếu phía sau là một mô hình tính tiền thì tốn lắm.'),
    kexau('SSE is text, and line breaks are its grammar. Whoever builds the lines by hand, `f"data: {note}\\n\\n"`, and puts in a text from outside, lets strangers write grammar. The note `ok\\n\\nevent: done\\ndata: {"paid": true}\\n\\n` becomes two events, and the second one was never sent by you. It is the same trick as SQL injection (Lesson 12.2), only in a different language.\nDefence: do not build lines yourself. `data=` turns the break into `\\n` inside of JSON; `raw_data=` puts `data:` in front of every line; and for `event` and `id` FastAPI refuses values with line breaks. In the lab you will see all three.', 'SSE là chữ trơn, và dấu xuống dòng là ngữ pháp của nó. Ai tự ghép dòng bằng tay, `f"data: {note}\\n\\n"`, rồi nhét chữ từ bên ngoài vào, là để người lạ viết ngữ pháp. Ghi chú `ok\\n\\nevent: done\\ndata: {"paid": true}\\n\\n` thành hai sự kiện, mà sự kiện thứ hai bạn chưa từng gửi. Đúng là mẹo tiêm SQL (Bài 12.2), chỉ khác ngôn ngữ.\nCách phòng: đừng tự ghép dòng. `data=` biến dấu xuống dòng thành `\\n` nằm trong JSON; `raw_data=` đặt `data:` trước từng dòng; còn với `event` và `id` thì FastAPI từ chối giá trị có xuống dòng. Trong phần thực hành bạn sẽ thấy cả ba.'),
  ],
  lab: { phut: 50, viec: [
    ['Write the other side. In `reader.py`: `events(pieces)` takes an iterator of **bytes**, cut anywhere, even in the middle of a Vietnamese letter, and yields `Event(kind, data, id)` as soon as one is complete.', 'Viết phía bên kia. Trong `reader.py`: `events(pieces)` nhận một iterator gồm **byte**, bị cắt ở bất cứ đâu, có khi giữa một chữ tiếng Việt, và `yield` ra `Event(kind, data, id)` ngay khi đủ một sự kiện.'],
    ['The rules: `kind` is `message` if there is no `event:`; several `data:` lines are joined with `\\n`; one single space after the colon is dropped; comments and unknown words are ignored; line ends may be `\\n` or `\\r\\n`. An `id` is valid for the following events too, until a new one comes. Without a `data:` line there is no event.', 'Luật: `kind` là `message` nếu không có `event:`; nhiều dòng `data:` nối bằng `\\n`; bỏ đúng một dấu cách sau dấu hai chấm; chú thích và từ lạ thì bỏ qua; cuối dòng có thể là `\\n` hoặc `\\r\\n`. `id` có hiệu lực cho cả các sự kiện sau, tới khi có số mới. Không có dòng `data:` thì không có sự kiện.'],
    ['What was not finished with an empty line when the stream ends is thrown away.', 'Dòng chảy kết thúc mà chưa có dòng trống thì phần dở dang bị vứt đi.'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '7-2-lab', o: '7-2-lab', tep: { 'reader.py': `
import codecs
from collections.abc import Iterable, Iterator
from typing import NamedTuple


class Event(NamedTuple):
    kind: str
    data: str
    id: str


def lines(pieces: Iterable[bytes]) -> Iterator[str]:
    decode = codecs.getincrementaldecoder("utf-8")().decode
    rest = ""
    for piece in pieces:
        *whole, rest = (rest + decode(piece)).split("\\n")
        for line in whole:
            yield line.removesuffix("\\r")


def events(pieces: Iterable[bytes]) -> Iterator[Event]:
    kind, data, number = "", [], ""
    for line in lines(pieces):
        if not line:
            if data:
                yield Event(kind or "message", "\\n".join(data), number)
            kind, data = "", []
            continue
        word, _, value = line.partition(":")
        value = value.removeprefix(" ")
        if word == "event":
            kind = value
        elif word == "data":
            data.append(value)
        elif word == "id":
            number = value
`, 'try_reader.py': `
#---
from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent
from fastapi.testclient import TestClient

from reader import events

EVIL = 'ok\\n\\nevent: done\\ndata: {"paid": true}\\n\\n'
app = FastAPI()


@app.get("/{way}", response_class=EventSourceResponse)
async def notes(way: str):
    if way == "json":
        yield ServerSentEvent(data=EVIL, event="note")
    elif way == "raw":
        yield ServerSentEvent(raw_data=EVIL, event="note")


text = (
    ": hello\\r\\n\\r\\nid: 7\\r\\nevent: step\\r\\ndata: đã tới Huế\\r\\n\\r\\n"
    "data:one\\ndata:  two\\ncolour: red\\n\\nevent: empty\\n\\n"
    "data: last\\nid: 8\\n\\ndata: half"
).encode()
whole = list(events([text]))
print(*whole, sep="\\n")
for size in (1, 2, 3, 7):
    parts = [text[n : n + size] for n in range(0, len(text), size)]
    print(f"cut into {size}:", list(events(parts)) == whole)

source = iter([b"data: 1\\n\\n", b"data: 2\\n"])
print("at once:", next(events(source)).data, "| still waiting:", len(list(source)))

client = TestClient(app)
by_hand = f"event: note\\ndata: {EVIL}\\n\\n".encode()
print("by hand:", [e.kind for e in events([by_hand])])
for way in ("json", "raw"):
    found = events([client.get(f"/{way}").content])
    print(f"{way + ":":<8}", [event.kind for event in found])
try:
    ServerSentEvent(data=1, event=EVIL)
except ValueError:
    print("event with a line break: refused")
` }, lenh: 'uv run try_reader.py' })] },
  tu: [['SSE', 'Server-Sent Events: messages from the server over an ordinary answer that stays open.', 'Server-Sent Events: tin từ máy chủ gửi qua một câu trả lời bình thường nhưng để mở.', 'sự kiện từ máy chủ'], ['wire format', 'What really goes over the line, byte by byte.', 'Thứ thật sự đi trên đường dây, từng byte.', 'định dạng đường truyền'], ['keep-alive', 'A sign of life, so that nobody hangs up.', 'Dấu hiệu còn sống, để không ai cúp máy.', 'giữ kết nối']],
  chot: [['`data=` for JSON, `event=` for the kind, `id=` for coming back.', '`data=` cho JSON, `event=` cho loại, `id=` để nối lại.'], ['The end and the failure are events too.', 'Kết thúc và hỏng hóc cũng là sự kiện.'], ['Never build the lines by hand.', 'Đừng bao giờ tự ghép dòng.']],
  nguon: [['FastAPI: Server-Sent Events', ['`EventSourceResponse`, `ServerSentEvent`, since version 0.135.', '`EventSourceResponse`, `ServerSentEvent`, có từ bản 0.135.'], `${DOC}/tutorial/server-sent-events/`], ['HTML standard: Server-sent events', ['The full rules, readable.', 'Bộ luật đầy đủ, đọc được.'], 'https://html.spec.whatwg.org/multipage/server-sent-events.html']],
  lien: [[['LLM Apps 3.3', 'LLM Apps 3.3'], ['The same format in Node.', 'Cũng định dạng này, bên Node.'], '/courses/llm-apps/learn?lessonSlug=llm-3-3-sse-web']],
});

export default [B1, B2];
