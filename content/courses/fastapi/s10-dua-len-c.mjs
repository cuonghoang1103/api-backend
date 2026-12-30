/** Chương 10, Bài 10.5 tới 10.7: nhìn vào ứng dụng đang chạy, đổi bản không rơi yêu cầu, quiz. Chạy thật (30/12/2026): FastAPI 0.168.4, opentelemetry-sdk 1.46.2, Uvicorn 0.58.0. */
import { bai, quiz, h, p, ul, ol, bang, bay, kexau, ma, chay, o, hinh } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const B5 = bai({
  so: '10.5', slug: 'fa-10-5-opentelemetry', ten: ['Observability for FastAPI: request IDs, structured logs, metrics and OpenTelemetry traces', 'Quan sát FastAPI: request id, log có cấu trúc, chỉ số và trace OpenTelemetry'],
  h2: ['“Yesterday at eight it was slow.” And now?', '“Hôm qua lúc tám giờ nó chậm.” Rồi sao nữa?'],
  moTa: 'Nhật ký mỗi dòng một JSON, mang số của yêu cầu, để lần lại câu chuyện của đúng một khách. Từ nhật ký tính ra bốn con số đáng xem, thêm tuổi của việc cũ nhất. OpenTelemetry có sẵn trong FastAPI: vẽ cây thời gian của một yêu cầu, thấy ngay các câu SQL thừa. Thứ gì không được ghi vào nhật ký.',
  lead: ['A customer calls: “Yesterday at eight your site was slow.” You open the server: thousands of lines that say `200 OK`. Which one was his? What did it wait for? Was it only him? Three kinds of notes answer three kinds of questions: the **log** tells one story, the **numbers** tell whether it concerns everybody, and the **trace** tells where the time went.', 'Khách gọi: “Hôm qua lúc tám giờ web bên bạn chậm lắm.” Bạn mở máy chủ: hàng nghìn dòng ghi `200 OK`. Dòng nào là của anh ấy? Nó đã chờ cái gì? Chỉ mình anh ấy bị? Ba loại ghi chép trả lời ba loại câu hỏi: **nhật ký** (log) kể một câu chuyện, **con số** (metrics) cho biết có phải ai cũng bị, còn **dấu vết** (trace) cho biết thời gian đi đâu.'],
  khoi: [
    h('1. One line, one object, one number', '1. Một dòng, một đối tượng, một con số'),
    p('Two decisions make a log usable. First: each line is a JSON object, so a program can read it. Second: every line that belongs to a request carries its number. It is the number from Lesson 8.1. It lies in a `ContextVar`: a variable of which each request sees its own copy, also after an `await`. So nobody has to pass it along through ten functions.', 'Hai quyết định làm nhật ký trở nên dùng được. Một: mỗi dòng là một đối tượng JSON, để chương trình đọc được. Hai: dòng nào thuộc về một yêu cầu thì mang con số của yêu cầu đó. Đó là con số của Bài 8.1. Nó nằm trong một `ContextVar`: một biến mà mỗi yêu cầu thấy bản riêng của mình, kể cả sau `await`. Nhờ vậy không ai phải chuyền nó qua mười hàm.'),
    chay({ id: '10-5-dong', o: '10-5-log', motLan: true, nen: { lenh: 'python -m uvicorn main:app --port 8000 --log-level warning --no-access-log', cong: 8000, hien: 1 }, cuaSo: 'uv run uvicorn main:app --port 8000 --log-level warning --no-access-log', tep: { 'logs.py': `
import json
import logging
import re
import sys
import time
import uuid
from contextvars import ContextVar

request_id: ContextVar[str] = ContextVar("request_id", default="-")
log = logging.getLogger("tradon")


class JsonLine(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        line = {
            "time": time.strftime("%H:%M:%S", time.localtime(record.created)),
            "level": record.levelname,
            "what": record.getMessage(),
            "request_id": request_id.get(),
        }
        line |= getattr(record, "more", {})
        if record.exc_info:
            line["error"] = record.exc_info[0].__name__
        return json.dumps(line, ensure_ascii=False)


def set_up() -> None:
    paper = logging.StreamHandler(sys.stderr)
    paper.setFormatter(JsonLine())
    log.handlers, log.propagate = [paper], False
    log.setLevel(logging.INFO)


class Diary:
    """⟦a number for each request, and one line at its end|||mỗi yêu cầu một con số, và một dòng khi nó xong⟧"""

    def __init__(self, app) -> None:
        self.app = app

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        given = dict(scope["headers"]).get(b"x-request-id", b"").decode("latin-1")
        good = re.fullmatch(r"[A-Za-z0-9-]{8,64}", given)
        number = given if good else uuid.uuid4().hex[:16]
        request_id.set(number)
        start, status = time.perf_counter(), 500

        async def note(message) -> None:
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
                message["headers"].append((b"x-request-id", number.encode()))
            await send(message)

        try:
            await self.app(scope, receive, note)
        finally:
            route = scope.get("route")
            more = {
                "method": scope["method"],
                "route": getattr(route, "path", "(none)"),
                "status": status,
                "ms": round((time.perf_counter() - start) * 1000),
            }
            log.info("request", extra={"more": more})
`, 'main.py': `
import asyncio

from fastapi import FastAPI

from logs import Diary, log, set_up

set_up()
app = FastAPI()
app.add_middleware(Diary)


async def price(code: str) -> int:
    log.info("asked the price list", extra={"more": {"parcel": code}})
    await asyncio.sleep(0.05)
    return 21000


@app.get("/v1/parcels/{code}/fee")
async def fee(code: str) -> dict:
    fee = await price(code)
    if code == "SM-2003":
        log.warning("no zone for this parcel", extra={"more": {"parcel": code}})
    return {"fee": fee}
`, 'crowd.py': `
import asyncio

import httpx2


async def main() -> None:
    async with httpx2.AsyncClient(base_url="http://127.0.0.1:8000") as web:
        mine = {"X-Request-ID": "call-from-hue-0815"}
        fee = "/v1/parcels/SM-200%d/fee"
        jobs = [web.get(fee % 1), web.get(fee % 2)]
        jobs += [web.get(fee % 3, headers=mine), web.get("/nothing")]
        answers = await asyncio.gather(*jobs)
    print([answer.status_code for answer in answers])
    print(answers[2].headers["x-request-id"])


asyncio.run(main())
` }, lenh: 'uv run crowd.py' }),
    p('All mixed up, as in real life; but whoever looks for `call-from-hue-0815` has the entire story of one customer in three lines. The number is in the answer too. So put it on the page with the error message: “Please tell us this number.” Your worker (Lesson 6.4) gets it along with the job and sets it before it begins; then the story goes on there.', 'Lộn xộn cả lên, đúng như ngoài đời; nhưng ai tìm `call-from-hue-0815` thì có trọn câu chuyện của một khách trong ba dòng. Con số cũng nằm trong câu trả lời. Vậy hãy in nó lên trang báo lỗi: “Nhờ bạn đọc giúp con số này.” Worker của bạn (Bài 6.4) nhận nó kèm theo việc và đặt lại trước khi làm; thế là câu chuyện kể tiếp ở đó.'),
    p('Notice `"route"`: there stands `/v1/parcels/{code}/fee`, not `/v1/parcels/SM-2001/fee`. Only this way can you count “how often this route” afterwards.', 'Để ý `"route"`: ở đó ghi `/v1/parcels/{code}/fee`, không phải `/v1/parcels/SM-2001/fee`. Có thế thì sau này mới đếm được “đường này được gọi mấy lần”.'),
    h('2. Four numbers, and a fifth', '2. Bốn con số, và số thứ năm'),
    p('Nobody reads a million lines. But from the same lines one can calculate, per route: how **many** requests, how many **errors**, how long for the **middle** customer (p50) and for the unlucky ones (p95: 95 of 100 were faster). `night.py` invents 2,000 lines of a night with a fault in it:', 'Không ai đọc một triệu dòng. Nhưng cũng từ các dòng ấy tính được, theo từng đường: **bao nhiêu** yêu cầu, bao nhiêu **lỗi**, khách **ở giữa** chờ bao lâu (p50) và khách xui chờ bao lâu (p95: 95 trên 100 người nhanh hơn). `night.py` bịa ra 2.000 dòng của một đêm có sự cố:'),
    chay({ id: '10-5-so', o: '10-5-numbers', tep: { 'night.py': `
import json
import random


def night() -> list[str]:
    dice, lines = random.Random(8), []
    routes = {"/v1/parcels/{code}": 12, "/v1/quote": 5, "/v1/rounds": 60}
    for second in range(2000):
        route = dice.choices(list(routes), [70, 25, 5])[0]
        ms = max(1, round(dice.gauss(routes[route], routes[route] / 5)))
        status = 200
        if route == "/v1/parcels/{code}" and dice.random() < 0.08:
            ms += 1900  # ⟦waits for something|||chờ một thứ gì đó⟧
        if route == "/v1/rounds" and dice.random() < 0.2:
            status = 500
        lines.append(json.dumps({"route": route, "status": status, "ms": ms}))
    return lines
`, 'summary.py': `
import json
from collections import defaultdict

from night import night

found = defaultdict(list)
for line in night():
    entry = json.loads(line)
    found[entry["route"]].append(entry)

print(f"{'route':<22}{'number':>7}{'errors':>8}{'average':>9}{'p50':>6}{'p95':>7}")
for route, entries in found.items():
    times = sorted(entry["ms"] for entry in entries)
    errors = sum(entry["status"] >= 500 for entry in entries) / len(entries)
    average = sum(times) / len(times)
    p50, p95 = (times[int(len(times) * share)] for share in (0.5, 0.95))
    print(
        f"{route:<22}{len(entries):>7}{errors:>8.0%}{average:>9.0f}{p50:>6}{p95:>7}"
    )
` }, lenh: 'uv run summary.py' }),
    p('Look at the first route. The average of about 130 ms describes nobody: most wait 12 ms, a few wait two seconds. Only p50 and p95 side by side show the two groups. And one route fails in one case out of seven, while the site as a whole has “99 % success”.', 'Nhìn đường thứ nhất. Con số trung bình chừng 130 ms chẳng tả ai cả: phần đông chờ 12 ms, một ít người chờ hai giây. Phải đặt p50 và p95 cạnh nhau mới thấy hai nhóm. Lại có một đường cứ bảy lần thì hỏng một, trong khi cả trang thì “99 % thành công”.'),
    p('The fifth number does not come from requests at all: the **age of the oldest job** in the queue. If the worker is dead, every request is still 200 and fast, and no text message goes out any more. So ask the table once a minute, and raise the alarm from, say, ten minutes (Lesson 6.4 has it in Python):', 'Con số thứ năm hoàn toàn không đến từ các yêu cầu: **tuổi của việc cũ nhất** trong hàng đợi. Worker chết thì yêu cầu nào cũng vẫn 200, vẫn nhanh, mà chẳng tin nhắn nào được gửi nữa. Vậy hãy hỏi bảng mỗi phút một lần, và báo động từ mức, ví dụ, mười phút (Bài 6.4 có bản Python):'),
    ma('sql', `
SELECT count(*) AS waiting, now() - min(made) AS oldest
FROM jobs
WHERE done IS NULL;
`),
    h('3. Where did the time go?', '3. Thời gian đi đâu?'),
    p('A trace is a stopwatch with a tree: the request, inside it the dependencies, inside them the database. FastAPI has this built in, following the **OpenTelemetry** standard; you give it a place to which it hands the finished pieces, called **spans**. Ours prints them as a tree. For SQL we hang a stopwatch on SQLAlchemy ourselves:', 'Dấu vết là một chiếc đồng hồ bấm giờ có hình cây: yêu cầu, trong đó có các dependency, trong đó nữa là cơ sở dữ liệu. FastAPI có sẵn thứ này, theo chuẩn **OpenTelemetry**; bạn đưa cho nó một nơi để giao các mẩu đã xong, gọi là **span**. Nơi của ta in chúng ra thành cây. Còn SQL thì ta tự gắn đồng hồ vào SQLAlchemy:'),
    chay({ id: '10-5-cay', o: '10-5-trace', motLan: true, co: ['pg.py', 'stock.py', 'world.py'], tep: { 'tracing.py': `
import re
from collections import defaultdict

from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor, SpanExporter
from sqlalchemy import event


class Tree(SpanExporter):
    """⟦prints each finished request as a tree: from ms, to ms, what|||in mỗi yêu cầu đã xong thành cây: từ ms, tới ms, việc gì⟧"""

    def __init__(self) -> None:
        self.inside = defaultdict(list)

    def export(self, spans) -> None:
        for span in spans:
            if span.parent:
                self.inside[span.parent.span_id].append(span)
            else:
                self.show(span, span.start_time, 0)

    def show(self, span, zero: int, deep: int) -> None:
        begin, end = ((t - zero) / 1e6 for t in (span.start_time, span.end_time))
        print(f"{begin:6.1f} {end:6.1f}  {'  ' * deep}{span.name}")
        children = self.inside.pop(span.context.span_id, [])
        for child in sorted(children, key=lambda child: child.start_time):
            self.show(child, zero, deep + 1)


provider = TracerProvider()
provider.add_span_processor(SimpleSpanProcessor(Tree()))
tracer = provider.get_tracer("tradon")


def watch_sql(engine) -> None:
    @event.listens_for(engine, "before_cursor_execute")
    def begin(connection, cursor, sql, values, context, many) -> None:
        context.span = None
        # ⟦only inside a request|||chỉ khi đang trong một yêu cầu⟧
        if trace.get_current_span().is_recording():
            table = re.search(r"(?:FROM|INTO|UPDATE)\\s+(\\w+)", sql)
            name = f"{sql.split()[0]} {table and table[1]}"
            context.span = tracer.start_span(name)

    @event.listens_for(engine, "after_cursor_execute")
    def end(connection, cursor, sql, values, context, many) -> None:
        if context.span:
            context.span.end()
`, 'main.py': `
from fastapi import Depends, FastAPI
from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session
from sqlalchemy.orm import mapped_column, relationship

from pg import url
from tracing import provider, watch_sql


class Base(DeclarativeBase):
    pass


class Person(Base):
    __tablename__ = "people"
    id: Mapped[str] = mapped_column(primary_key=True)
    name: Mapped[str]


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str] = mapped_column(ForeignKey("people.id"))
    shop: Mapped[Person] = relationship()


engine = create_engine(url())
watch_sql(engine)
app = FastAPI(telemetry={"tracer_provider": provider})


def get_db():
    with Session(engine) as db:
        yield db


@app.get("/v1/parcels")
def parcels(db: Session = Depends(get_db)) -> list[str]:
    found = db.scalars(select(Parcel).order_by(Parcel.code).limit(12))
    return [f"{parcel.code} {parcel.shop.name}" for parcel in found]
`, 'one_request.py': `
from fastapi.testclient import TestClient

from main import Base, app, engine
from stock import fill

fill(engine, Base.metadata)
print("  from     to")
with TestClient(app) as house:
    house.get("/v1/parcels")
` }, lenh: 'uv run one_request.py' }),
    p('The staircase of equal lines is the N+1 of Lesson 4.3: one question for the list, then one more for each shop. In the code it is a harmless `.shop.name`; in the tree nobody can miss it.', 'Cái cầu thang gồm những dòng giống nhau chính là N+1 ở Bài 4.3: một câu hỏi lấy danh sách, rồi thêm một câu cho mỗi cửa hàng. Trong mã nó là một `.shop.name` vô hại; trên cây thì không ai bỏ sót được.'),
    p('In a company the tree does not go to the screen but to a collector (Jaeger, Grafana, Sentry and others understand the same language). Then you need no code at all, only variables at the start: `FASTAPI_OTEL_AUTO_CONFIGURE=true`, `OTEL_SERVICE_NAME=tradon`, `OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318`. **Not run here:** we have no collector on this machine; the names come from the documentation (30/12/2026).', 'Ở công ty, cây không in ra màn hình mà gửi tới một nơi thu gom (Jaeger, Grafana, Sentry và nhiều cái khác cùng hiểu một thứ tiếng). Khi đó bạn không cần dòng mã nào, chỉ cần biến lúc khởi động: `FASTAPI_OTEL_AUTO_CONFIGURE=true`, `OTEL_SERVICE_NAME=tradon`, `OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318`. **Chưa chạy ở đây:** máy này không có nơi thu gom nào; các tên trên lấy từ tài liệu (30/12/2026).'),
    bay(['an alarm that nobody hears any more', 'chuông báo động không ai còn nghe'], 'Whoever sets an alarm on “processor above 80 %” gets thirty messages per night and soon switches the phone to silent. Only wake somebody up for what a customer notices: errors above 1 % for five minutes, p95 above one second, oldest job above ten minutes. Everything else goes into a picture for the next morning.', 'Ai đặt báo động ở mức “bộ xử lý trên 80 %” thì mỗi đêm nhận ba mươi tin, rồi sớm muộn cũng tắt tiếng điện thoại. Chỉ đánh thức người ta vì thứ khách hàng cảm thấy: lỗi trên 1 % suốt năm phút, p95 trên một giây, việc cũ nhất quá mười phút. Mọi thứ khác thì đưa vào một biểu đồ để sáng mai xem.'),
    kexau('The log is the favourite place of the patient thief. It is read by many, kept for months, copied to a foreign service, and in it stands what nobody meant to write: `POST /login {"password": …}` from a debugging session, `GET /reset?token=…` with the link still valid, telephone numbers, the `Authorization` header. FastAPI’s spans contain the real path (`url.path`), and the error logs of a library may contain values.\nDefence: write down what you have **chosen** (route, status, time, number of the request), never whole bodies, headers or addresses with `?`. Nothing secret in the path. Codes instead of names and telephone numbers. And test it: send a password with a rare word in it and search all logs for that word.', 'Nhật ký là chỗ ưa thích của tên trộm kiên nhẫn. Nhiều người đọc nó, nó được giữ hàng tháng, được chép sang dịch vụ bên ngoài, và trong đó có thứ chẳng ai định viết: `POST /login {"password": …}` từ một buổi dò lỗi, `GET /reset?token=…` với đường dẫn còn hạn, số điện thoại, header `Authorization`. Span của FastAPI có chứa đường dẫn thật (`url.path`), còn nhật ký lỗi của một thư viện thì có thể chứa giá trị.\nCách phòng: ghi những gì bạn đã **chọn** (đường, mã, thời gian, số của yêu cầu), không bao giờ ghi cả phần thân, header hay địa chỉ có `?`. Trong đường dẫn không có gì bí mật. Dùng mã thay cho tên và số điện thoại. Và hãy thử: gửi một mật khẩu chứa một từ hiếm rồi tìm từ đó trong mọi nhật ký.'),
  ],
  lab: { phut: 50, viec: [
    ['You are on call, and all you have is a pile of log lines. Write `oncall.py` with three functions. Lines that are not a JSON object (somebody has used `print`) are skipped without a word.', 'Bạn đang trực, và trong tay chỉ có một đống dòng nhật ký. Viết `oncall.py` có ba hàm. Dòng nào không phải một đối tượng JSON (có người đã dùng `print`) thì lặng lẽ bỏ qua.'],
    ['`story(lines, number)`: the entries with this `request_id`, in their order, each as a text `"<service>: <what>"`.', '`story(lines, number)`: các mục có `request_id` này, đúng thứ tự, mỗi mục là một chuỗi `"<service>: <what>"`.'],
    ['`worst(lines)`: among the entries whose `what` is `request`, the route with the largest share of status 500 and above, as a pair of route and share, the share rounded to two places. Routes with fewer than 5 requests do not count. If none is left: `None`.', '`worst(lines)`: trong các mục có `what` là `request`, đường có tỉ lệ mã từ 500 trở lên cao nhất, dạng cặp đường và tỉ lệ, tỉ lệ làm tròn hai chữ số. Đường có dưới 5 yêu cầu thì không tính. Không còn đường nào thì trả `None`.'],
    ['`silent(lines, now, limit)`: the names of all services whose last entry (`at`, in seconds) is more than `limit` seconds before `now`, sorted by the alphabet.', '`silent(lines, now, limit)`: tên mọi dịch vụ mà mục cuối cùng của nó (`at`, tính bằng giây) cách `now` hơn `limit` giây, xếp theo bảng chữ cái.'],
  ], dat: ['the output is as below. Then say in one sentence what happened in this night.', 'kết quả đúng như bên dưới. Rồi nói trong một câu đêm đó đã xảy ra chuyện gì.'],
  giai: [chay({ id: '10-5-lab', o: '10-5-oncall', tep: { 'oncall.py': `
import json
from collections import defaultdict
from collections.abc import Iterable, Iterator


def entries(lines: Iterable[str]) -> Iterator[dict]:
    for line in lines:
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        if isinstance(entry, dict):
            yield entry


def story(lines: Iterable[str], number: str) -> list[str]:
    found = (e for e in entries(lines) if e.get("request_id") == number)
    return [f"{e['service']}: {e['what']}" for e in found]


def worst(lines: Iterable[str]) -> tuple[str, float] | None:
    seen = defaultdict(list)
    for entry in entries(lines):
        if entry.get("what") == "request":
            seen[entry["route"]].append(entry["status"] >= 500)
    shares = {
        route: round(sum(bad) / len(bad), 2)
        for route, bad in seen.items()
        if len(bad) >= 5
    }
    if not shares:
        return None
    route = max(shares, key=shares.get)
    return route, shares[route]


def silent(lines: Iterable[str], now: float, limit: float) -> list[str]:
    last: dict[str, float] = {}
    for entry in entries(lines):
        last[entry["service"]] = max(entry["at"], last.get(entry["service"], 0))
    return sorted(name for name, at in last.items() if now - at > limit)
`, 'try_it.py': `
#---
import json

from oncall import silent, story, worst


def line(at, service, what, number="-", **more):
    more = {"at": at, "service": service, "what": what, "request_id": number} | more
    return json.dumps(more)


def request(at, route, status, number="-"):
    return line(at, "api", "request", number, route=route, status=status)


log = [request(n, "/v1/parcels/{code}", 500 if n == 7 else 200) for n in range(40)]
log += [
    line(41, "worker", "message sent", "r-1"),
    "debug: I was here",
    line(50, "api", "parcel delivered", "r-2"),
    line(50, "api", "job written", "r-2"),
    request(50, "/v1/delivered", 200, "r-2"),
    line(52, "worker", "provider does not answer", "r-2"),
    "42",
]
log += [request(60 + n, "/v1/quote", 503 if n % 2 else 200) for n in range(6)]
log += [request(70, "/v1/new", 500)]
print(story(log, "r-2"))
print(worst(log), worst(log[:3]))
print(silent(log, now=700, limit=640), silent(log, now=80, limit=60))
` }, lenh: 'uv run try_it.py' })] },
  tu: [['structured log', 'Log lines that a program can read, for example one JSON object each.', 'Dòng nhật ký mà chương trình đọc được, ví dụ mỗi dòng một đối tượng JSON.', 'nhật ký có cấu trúc'], ['metric', 'A number over time.', 'Một con số theo thời gian.', 'chỉ số'], ['trace, span', 'The tree of one request, and one branch of it with beginning and end.', 'Cây của một yêu cầu, và một nhánh của nó có lúc bắt đầu, lúc kết thúc.', 'dấu vết'], ['p95', '95 of 100 were faster than this.', '95 trên 100 lần nhanh hơn mức này.']],
  chot: [['Every line carries the number of its request; the customer gets the number too.', 'Dòng nào cũng mang số của yêu cầu; khách cũng được đưa con số đó.'], ['Count, errors, p50, p95 per route; and the age of the oldest job.', 'Số lần, lỗi, p50, p95 cho từng đường; và tuổi của việc cũ nhất.'], ['Write down what you have chosen, never everything.', 'Ghi thứ mình đã chọn, đừng bao giờ ghi tất cả.']],
  nguon: [['FastAPI: OpenTelemetry', ['The built-in traces, numbers and logs.', 'Dấu vết, con số và nhật ký có sẵn.'], `${DOC}/advanced/opentelemetry/`], ['OpenTelemetry: Python', ['The standard and its words.', 'Chuẩn này và các từ của nó.'], 'https://opentelemetry.io/docs/languages/python/']],
  lien: [[['Deploy VPS 9.4', 'Deploy VPS 9.4'], ['Alerting on the trend, not the threshold.', 'Báo động theo xu hướng, không theo ngưỡng.'], '/courses/deploy-vps/learn?lessonSlug=deploy-9-4-bao-dong'], [['Nginx 10.2', 'Nginx 10.2'], ['The gate writes JSON lines too.', 'Cổng phía trước cũng ghi dòng JSON.'], '/courses/nginx/learn?lessonSlug=nginx-10-2-log-json-escape']],
});

const HOUSE = `
import asyncio
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException

from version import VERSION

PORT = os.environ.get("PORT", "")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await asyncio.sleep(1)  # ⟦loads a price list|||nạp một bảng giá⟧
    yield


app = FastAPI(lifespan=lifespan)


@app.get("/health/ready")
async def ready() -> dict:
    note = Path("leaving.txt")
    if note.exists() and PORT in note.read_text().split():
        raise HTTPException(503, "I am leaving")
    return {"ok": True}


@app.get("/v1/version")
async def version() -> str:
    return VERSION


@app.get("/v1/report")
async def report() -> str:
    await asyncio.sleep(2)
    return VERSION
`;
const TRAFFIC = `
import threading
import time
from collections import Counter
from contextlib import contextmanager

import httpx2


@contextmanager
def guests(url: str):
    """⟦four guests who ask all the time; counts what they get|||bốn khách hỏi liên tục; đếm xem họ nhận được gì⟧"""
    seen, stop = Counter(), threading.Event()

    def guest() -> None:
        new_line_each_time = httpx2.Limits(max_keepalive_connections=0)
        with httpx2.Client(limits=new_line_each_time, timeout=10) as web:
            while not stop.is_set():
                try:
                    answer = web.get(url + "/v1/version")
                    good = answer.status_code == 200
                    seen["version " + answer.json() if good else "turned away"] += 1
                except httpx2.HTTPError:
                    seen["turned away"] += 1
                time.sleep(0.01)

    crowd = [threading.Thread(target=guest) for _ in range(4)]
    for one in crowd:
        one.start()
    try:
        yield seen
    finally:
        stop.set()
        for one in crowd:
            one.join()
`;

const B6 = bai({
  so: '10.6', slug: 'fa-10-6-doi-ban-khong-roi', ten: ['A new version without a lost request', 'Đổi bản mới mà không rơi yêu cầu nào'],
  h2: ['Changing the wheel while the car is driving', 'Thay bánh trong lúc xe đang chạy'],
  moTa: 'Bốn khách hỏi liên tục trong lúc bạn đổi bản, và ta đếm số bị từ chối: tắt rồi bật, đổi worker gối đầu bằng SIGHUP, hai bản sau một cổng, và bản cũ biết chào trước khi đi. Dòng chảy không hồi kết giữ bản cũ lại. Migration chạy trước hay mã chạy trước.',
  lead: ['The shop is open around the clock, and still the cook has to be replaced now and then. Whoever sends the old one home first and only then calls the new one has a queue in front of a closed kitchen. Good houses do it differently: the new one comes, puts on the apron, tastes the soup. Then the new guests go to him, the old one finishes his plates, and leaves. Today four guests ask without a pause, and we count how many are turned away.', 'Quán mở cửa suốt ngày đêm, mà thỉnh thoảng vẫn phải thay đầu bếp. Ai cho người cũ về trước rồi mới gọi người mới thì sẽ có một hàng khách đứng trước căn bếp đóng cửa. Quán tử tế làm khác: người mới tới, mặc tạp dề, nếm nồi nước. Rồi khách mới vào thì đưa sang anh ấy, người cũ làm nốt mấy đĩa đang dở, và ra về. Hôm nay có bốn khách hỏi không ngơi, còn ta đếm xem mấy người bị từ chối.'],
  khoi: [
    h('1. Three ways, counted', '1. Ba cách, có đếm'),
    p('The app needs one second to start, like a real one that loads something. `traffic.py` plays the four guests. `switch.py` changes from version 1 to version 2 in three ways: stop and start; replace the workers one after the other (`SIGHUP`, not on Windows); and two versions behind `gate.py` from Lesson 10.4, which asks `/health/ready` of both all the time.', 'Ứng dụng cần một giây để khởi động, giống một ứng dụng thật phải nạp thứ gì đó. `traffic.py` đóng vai bốn người khách. `switch.py` đổi từ bản 1 sang bản 2 theo ba cách: tắt rồi bật; thay từng worker một (`SIGHUP`, không có trên Windows); và hai bản đứng sau `gate.py` của Bài 10.4, cổng này liên tục hỏi `/health/ready` ở cả hai.'),
    chay({ id: '10-6-dem', o: '10-6-switch', motLan: true, co: ['serve.py', 'gate.py'], tep: { 'main.py': HOUSE, 'version.py': `
VERSION = "1"
`, 'traffic.py': TRAFFIC, 'switch.py': `
import signal
import time
from pathlib import Path

from serve import serving, start, stop
from traffic import guests

NOTE = Path("leaving.txt")


def write(version: str) -> None:
    Path("version.py").write_text(f'VERSION = "{version}"\\n')


def stop_and_start() -> None:
    write("1")
    old = start("main:app")
    with guests(old.url) as seen:
        time.sleep(1)
        write("2")
        stop(old)
        new = start("main:app")
        time.sleep(1)
    stop(new)
    print("stop, then start:".ljust(30), dict(seen))


def one_after_the_other() -> None:
    write("1")
    with serving("main:app", "--workers", "2") as house:
        time.sleep(3)
        with guests(house.url) as seen:
            time.sleep(1)
            write("2")
            house.process.send_signal(signal.SIGHUP)
            time.sleep(6)
    print("workers one by one:".ljust(30), dict(seen))


def two_versions(says_goodbye: bool) -> None:
    write("1")
    NOTE.write_text("")
    old = start("main:app", port=8001, PORT="8001")
    gate = start("gate:app", port=8080, GATE="8001 8002")
    time.sleep(1)
    with guests(gate.url) as seen:
        time.sleep(1)
        write("2")
        new = start("main:app", port=8002, PORT="8002")
        time.sleep(1)  # ⟦the gate has noticed the new one|||cổng đã nhận ra bản mới⟧
        if says_goodbye:
            NOTE.write_text("8001")
            time.sleep(1)  # ⟦the gate sends nobody there any more|||cổng không gửi ai tới đó nữa⟧
        stop(old)
        time.sleep(1)
    stop(gate)
    stop(new)
    word = "goodbye first" if says_goodbye else "just stopped"
    print(f"two versions, {word}: ".ljust(30), dict(seen))


stop_and_start()
if hasattr(signal, "SIGHUP"):
    one_after_the_other()
two_versions(says_goodbye=False)
two_versions(says_goodbye=True)
` }, lenh: 'uv run switch.py' }),
    ul(['**Stop, then start:** for more than a second every guest finds a closed door. With a big app it is twenty seconds.', '**Tắt rồi bật:** hơn một giây, khách nào tới cũng gặp cửa đóng. Ứng dụng lớn thì là hai mươi giây.'],
      ['**Workers one by one:** Uvicorn starts a new one, waits until it is ready, and only then sends an old one home. Nobody notices. Simple, and enough for one server without Docker. It does not work if the packages change (new `.venv`), and there is no way back except a second time forward.', '**Thay từng worker:** Uvicorn bật một cái mới, chờ nó sẵn sàng, rồi mới cho một cái cũ về. Không ai hay biết. Đơn giản, và đủ dùng cho một máy chủ không có Docker. Nó không dùng được khi các gói thay đổi (`.venv` mới), và muốn quay lại thì chỉ có cách làm thêm một lượt nữa.'],
      ['**Two versions, just stopped:** for a moment the gate still believes the old one is there. A few guests get 502.', '**Hai bản, tắt ngang:** trong một thoáng, cổng vẫn tưởng bản cũ còn đó. Vài người khách nhận 502.'],
      ['**With a goodbye:** the old one first says “not ready” although it still works. The gate sends nobody there any more, and then it stops. Zero.', '**Có chào trước:** bản cũ báo “chưa sẵn sàng” trước, dù nó vẫn làm việc được. Cổng thôi không gửi ai tới, rồi nó mới tắt. Không ai bị từ chối.']),
    hinh(`
                    time ──▶
  old version  ████ takes guests ████│ "not ready" │ finishes │ gone
  new version        starts │ ready █│█████ takes guests █████████████
                                     ▲
                          the gate sends everybody to the new one
`, `
                    thời gian ──▶
  bản cũ    █████ tiếp khách ████│ "chưa sẵn sàng" │ làm nốt │ đi
  bản mới     khởi động │ xong ██│████████ tiếp khách ██████████████
                                 ▲
                    cổng gửi mọi người sang bản mới
`),
    p('With the real Nginx you change the list of `upstream` and type `nginx -s reload`; it lets running answers finish. In Kubernetes the notice that a pod is leaving and the signal to stop go out **at the same time**; there `--timeout-lame-duck 5` helps: after the signal Uvicorn goes on accepting guests for five seconds. The idea is always the same: first leave the list, then leave the house.', 'Với Nginx thật thì bạn sửa danh sách `upstream` rồi gõ `nginx -s reload`; nó để các câu trả lời đang dở chạy nốt. Trong Kubernetes, tin báo một pod sắp đi và tín hiệu bảo dừng được phát ra **cùng lúc**; ở đó `--timeout-lame-duck 5` có ích: nhận tín hiệu rồi Uvicorn vẫn tiếp khách thêm năm giây. Ý thì luôn là một: ra khỏi danh sách trước, ra khỏi nhà sau.'),
    h('2. The guest who does not go home', '2. Người khách không chịu về'),
    p('Uvicorn waits for running answers before it stops: the report that takes two seconds is finished. But a chat window or a live board (Chapter 7) never finishes. How long does the old version stay?', 'Uvicorn chờ các câu trả lời đang dở rồi mới dừng: bản báo cáo mất hai giây được làm cho xong. Nhưng khung chat hay bảng trực tiếp (Chương 7) thì chẳng bao giờ xong. Bản cũ còn ở lại bao lâu?'),
    chay({ id: '10-6-khach', o: '10-6-stay', motLan: true, co: ['serve.py'], tep: { 'main.py': `
import asyncio

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse

app = FastAPI()


@app.get("/v1/live", response_class=EventSourceResponse)
async def live():
    while True:
        yield {"parcels": 3}
        await asyncio.sleep(0.2)


@app.get("/v1/report")
async def report() -> str:
    await asyncio.sleep(2)
    return "all rows"
`, 'leave.py': `
import threading
import time

import httpx2

from serve import start, stop


def look(url: str, said: list) -> None:
    try:
        with httpx2.stream("GET", url, timeout=30) as answer:
            text = "".join(answer.iter_text())
        said.append(text if len(text) < 20 else "closed properly")
    except httpx2.HTTPError as error:
        said.append(type(error).__name__)


for path in ("/v1/report", "/v1/live"):
    for words in ([], ["--timeout-graceful-shutdown", "3"]):
        server, said = start("main:app", *words), []
        guest = threading.Thread(target=look, args=(server.url + path, said))
        guest.start()
        time.sleep(0.5)
        begin = time.perf_counter()
        stop(server, seconds=8)  # ⟦then it is killed|||quá thì giết⟧
        took = time.perf_counter() - begin
        guest.join()
        print(f"{path:<11} {' '.join(words):<31} {took:3.0f} s  guest: {said[0]}")
` }, lenh: 'uv run leave.py' }),
    p('Without a limit the live board holds the old version until somebody kills it, and then everything in it dies at once, including a report that would have needed one second more. With `--timeout-graceful-shutdown` it is in order: short things finish, endless ones are cut. For the live board that is no harm, because the browser comes back by itself with `Last-Event-ID` (Lesson 7.2), to the new version. The person who kills (Docker: `stop_grace_period`) must wait longer than your limit.', 'Không đặt hạn thì bảng trực tiếp giữ chân bản cũ tới khi có người giết nó, và lúc đó mọi thứ bên trong chết cùng lúc, kể cả một báo cáo chỉ cần thêm một giây. Có `--timeout-graceful-shutdown` thì đâu vào đấy: việc ngắn được làm xong, việc không hồi kết bị cắt. Với bảng trực tiếp thì chẳng sao, vì trình duyệt tự quay lại kèm `Last-Event-ID` (Bài 7.2), và gặp bản mới. Người đi giết (Docker: `stop_grace_period`) phải chờ lâu hơn hạn của bạn.'),
    h('3. The table changes too', '3. Bảng cũng thay đổi'),
    p('While both versions are running, both work with the same tables. Version 2 wants to call the column `receiver` by the name `receiver_name`. Three states of the table, two versions of the code:', 'Trong lúc hai bản cùng chạy, cả hai làm việc với cùng những bảng ấy. Bản 2 muốn đổi tên cột `receiver` thành `receiver_name`. Ba trạng thái của bảng, hai bản mã:'),
    chay({ id: '10-6-bang', o: '10-6-table', co: ['pg.py'], tep: { 'three_states.py': `
import psycopg

from pg import url

OLD = [
    "INSERT INTO parcels (code, receiver) VALUES ('SM-1', 'Lan')",
    "SELECT receiver FROM parcels WHERE code = 'SM-1'",
]
NEW = [
    "INSERT INTO parcels (code, receiver_name) VALUES ('SM-1', 'Lan')",
    "SELECT receiver_name FROM parcels WHERE code = 'SM-1'",
]
BEFORE = "CREATE TABLE parcels (code text PRIMARY KEY, receiver text NOT NULL)"
WIDER = """
ALTER TABLE parcels ADD COLUMN receiver_name text;
ALTER TABLE parcels ALTER COLUMN receiver DROP NOT NULL
"""
NARROWER = "ALTER TABLE parcels DROP COLUMN receiver"
states = {
    "before": [BEFORE],
    "wider (both columns)": [BEFORE, WIDER],
    "narrower (only the new one)": [BEFORE, WIDER, NARROWER],
}


def runs(state: list[str], code: list[str]) -> str:
    with psycopg.connect(url(), autocommit=True) as db:
        db.execute("DROP TABLE IF EXISTS parcels")
        for step in state:
            db.execute(step)
        try:
            for question in code:
                db.execute(question)
        except psycopg.errors.UndefinedColumn:
            return "500"
    return "ok"


print(f"{'table':<30}{'version 1':<11}version 2")
for name, state in states.items():
    print(f"{name:<30}{runs(state, OLD):<11}{runs(state, NEW)}")
` }, lenh: 'uv run three_states.py' }),
    p('Only in the middle row do both run. So the order is: **1.** migration “wider”, **2.** bring out the new code, **3.** weeks later, when nobody needs the way back any more, migration “narrower”. Between 1 and 3 version 2 writes both columns, so that the way back stays open, and a job copies the old rows (Lesson 4.5; in detail [Deploy VPS 5.2](/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep)). The migration runs once, as a step of its own before the start, not in the `lifespan` of four workers.', 'Chỉ ở hàng giữa thì cả hai cùng chạy. Vậy thứ tự là: **1.** migration “rộng ra”, **2.** đưa mã mới lên, **3.** vài tuần sau, khi không ai cần đường lùi nữa, migration “thu hẹp”. Giữa bước 1 và 3, bản 2 ghi cả hai cột để đường lùi còn mở, và một việc nền chép các hàng cũ (Bài 4.5; chi tiết ở [Deploy VPS 5.2](/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep)). Migration chạy đúng một lần, thành một bước riêng trước khi bật, không nằm trong `lifespan` của bốn worker.'),
    bay(['the green deployment that delivers the old version', 'báo thành công mà vẫn là bản cũ'], 'The log says “done”, the page answers 200, and yet the old version is running: an image not rebuilt, a worker that did not restart, a cache in front. So have the app say who it is (`/v1/version` with the short commit number, set when building), and let the last step of the deployment compare: is what answers outside really what I have just brought out?', 'Nhật ký ghi “xong”, trang trả 200, mà bản đang chạy vẫn là bản cũ: ảnh chưa được dựng lại, một worker không khởi động lại, một bộ nhớ đệm đứng phía trước. Vậy hãy để ứng dụng nói nó là ai (`/v1/version` kèm mã commit ngắn, đặt vào lúc dựng), và để bước cuối của lần đưa lên so lại: thứ đang trả lời ngoài kia có đúng là thứ mình vừa đưa lên không?'),
    kexau('He reads your changes. In an open project, or with a stolen account, he sees: “fix: missing check on /v1/refunds”, committed at ten, brought out at six in the evening. Eight hours in which he knows exactly where the hole is. And during the switch the old version, with the hole, goes on running beside the new one for as long as you let it.\nDefence: a security fix goes out before it is explained, and the short way (one command, minutes) must be practised on quiet days. After such a fix, stop the old version at once rather than gently. Keep the way back closed for it: whoever goes back to yesterday’s version brings the hole back too.', 'Hắn đọc các thay đổi của bạn. Ở một dự án mở, hoặc với một tài khoản lấy trộm, hắn thấy: “fix: thiếu kiểm quyền ở /v1/refunds”, commit lúc mười giờ, đưa lên lúc sáu giờ chiều. Tám tiếng hắn biết chính xác cái lỗ ở đâu. Và trong lúc đổi bản, bản cũ còn lỗ vẫn chạy bên cạnh bản mới, bạn để bao lâu thì nó chạy bấy lâu.\nCách phòng: bản vá bảo mật thì đưa lên trước rồi mới giải thích, và con đường ngắn (một lệnh, vài phút) phải được tập vào những ngày yên ả. Vá xong loại lỗi này thì tắt bản cũ ngay, đừng từ từ. Và khoá luôn đường lùi về nó: ai quay lại bản hôm qua là mang cái lỗ trở lại.'),
  ],
  lab: { phut: 75, viec: [
    ['Write `release.py` with a class `Shop`. `Shop("good_1:app")` starts this app at port 8001 and `gate:app` at port 8080 with `GATE="8001 8002"`. `shop.url` is the address of the gate. `shop.close()` stops everything.', 'Viết `release.py` có lớp `Shop`. `Shop("good_1:app")` bật ứng dụng đó ở cổng 8001, và `gate:app` ở cổng 8080 với `GATE="8001 8002"`. `shop.url` là địa chỉ của cổng. `shop.close()` tắt tất cả.'],
    ['`shop.bring_out("good_2:app") -> bool`: starts the new app at the free one of the two ports and waits until its `/health/ready` answers 200, at most 4 seconds. If it does: the old one says goodbye (its port into `leaving.txt`), and after a moment it is stopped; the result is `True`. If not: the new one is stopped, the old one goes on as if nothing had happened, and the result is `False`.', '`shop.bring_out("good_2:app") -> bool`: bật ứng dụng mới ở cổng còn trống trong hai cổng, và chờ tới khi `/health/ready` của nó trả 200, nhiều nhất 4 giây. Được thì: bản cũ chào (ghi cổng của nó vào `leaving.txt`), một lát sau thì bị tắt; kết quả là `True`. Không được thì: tắt bản mới, bản cũ chạy tiếp như chưa có chuyện gì, và kết quả là `False`.'],
    ['An app that does not even start ends in `serve.start` with `SystemExit`; catch it, that is a `False` too. And think of `leaving.txt` when a port is used again: a note from last time sends the newcomer home at once.', 'Ứng dụng mà đến khởi động cũng không nổi thì `serve.start` kết thúc bằng `SystemExit`; bắt lấy nó, đó cũng là `False`. Và nhớ `leaving.txt` khi một cổng được dùng lại: tờ ghi chú lần trước sẽ đuổi người mới về ngay.'],
    ['Start the app with `PORT=str(port)`, as in `switch.py`.', 'Bật ứng dụng kèm `PORT=str(port)`, như trong `switch.py`.'],
  ], dat: ['four releases, two of them broken, and nobody is turned away.', 'bốn lần đưa bản lên, hai lần hỏng, và không ai bị từ chối.'],
  giai: [chay({ id: '10-6-lab', o: '10-6-release', motLan: true, co: ['serve.py', 'gate.py'], tep: { 'traffic.py': TRAFFIC, 'release.py': `
import time
from pathlib import Path

import httpx2

from serve import Server, start, stop

PORTS = {8001, 8002}
NOTE = Path("leaving.txt")


def becomes_ready(server: Server, seconds: float) -> bool:
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        try:
            answer = httpx2.get(server.url + "/health/ready", timeout=1)
            if answer.status_code == 200:
                return True
        except httpx2.HTTPError:
            pass
        time.sleep(0.1)
    return False


class Shop:
    def __init__(self, app: str) -> None:
        NOTE.write_text("")
        self.port = 8001
        self.now = start(app, port=self.port, PORT=str(self.port))
        self.gate = start("gate:app", port=8080, GATE="8001 8002")
        self.url = self.gate.url

    def bring_out(self, app: str) -> bool:
        port = (PORTS - {self.port}).pop()
        NOTE.write_text("")
        try:
            new = start(app, port=port, PORT=str(port))
        except SystemExit:
            return False
        if not becomes_ready(new, 4):
            stop(new)
            return False
        time.sleep(0.6)
        NOTE.write_text(str(self.port))
        time.sleep(0.6)
        stop(self.now)
        self.now, self.port = new, port
        return True

    def close(self) -> None:
        stop(self.gate)
        stop(self.now)
`, 'house.py': `
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException


def build(version: str, works: bool = True) -> FastAPI:
    app = FastAPI()

    @app.get("/health/ready")
    async def ready() -> dict:
        note = Path("leaving.txt").read_text().split()
        if not works or os.environ["PORT"] in note:
            raise HTTPException(503, "not ready")
        return {"ok": True}

    @app.get("/v1/version")
    async def answer() -> str:
        return version

    return app
`, 'good_1.py': `
from house import build

app = build("1")
`, 'good_2.py': `
from house import build

app = build("2")
`, 'never_ready.py': `
from house import build

app = build("3", works=False)
`, 'does_not_start.py': `
from house import build

app = build(version=4 / 0)
`, 'good_5.py': `
from house import build

app = build("5")
`, 'try_it.py': `
#---
import time

from release import Shop
from traffic import guests

shop = Shop("good_1:app")
time.sleep(0.5)
with guests(shop.url) as seen:
    for app in ("good_2", "never_ready", "does_not_start", "good_5"):
        print(app, shop.bring_out(app + ":app"))
    time.sleep(0.5)
shop.close()
print("answers from:", sorted(name for name in seen if "version" in name))
print("turned away:", seen["turned away"])
` }, lenh: 'uv run try_it.py' })] },
  tu: [['rolling restart', 'Replace the processes one after the other.', 'Thay từng tiến trình một.', 'đổi gối đầu'], ['blue-green', 'Two complete versions side by side; the gate switches over.', 'Hai bản đầy đủ đứng cạnh nhau; cổng chuyển từ bản này sang bản kia.', 'xanh lam và xanh lục'], ['draining', 'No new guests, the present ones finish.', 'Không nhận khách mới, khách đang có thì phục vụ nốt.', 'rút dần'], ['expand, contract', 'First widen the table, much later narrow it.', 'Mở rộng bảng trước, mãi sau mới thu hẹp.']],
  chot: [['First the new one is ready, then the old one leaves the list, then the house.', 'Bản mới sẵn sàng trước, rồi bản cũ ra khỏi danh sách, rồi mới ra khỏi nhà.'], ['Set a limit for stopping; whoever kills waits a little longer than that.', 'Đặt hạn cho việc dừng; người đi giết phải chờ lâu hơn hạn đó một chút.'], ['The table is widened before the code, and narrowed long after it.', 'Bảng được mở rộng trước khi đổi mã, và thu hẹp rất lâu sau đó.']],
  nguon: [['Uvicorn: Settings', ['`--timeout-graceful-shutdown` and `--timeout-lame-duck`.', '`--timeout-graceful-shutdown` và `--timeout-lame-duck`.'], 'https://uvicorn.dev/settings/'], ['Nginx: Controlling nginx', ['What `reload` does with running answers.', '`reload` làm gì với các câu trả lời đang dở.'], 'https://nginx.org/en/docs/control.html']],
  lien: [[['Deploy VPS 13.4', 'Deploy VPS 13.4'], ['The same with containers.', 'Cũng chuyện này, với container.'], '/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container'], [['Nginx 9.5', 'Nginx 9.5'], ['The same with the real Nginx.', 'Cũng chuyện này, với Nginx thật.'], '/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request']],
});

const B7 = quiz({
  so: '10.7', slug: 'fa-10-7-quiz', ten: ['Chapter 10 quiz', 'Kiểm tra Chương 10'],
  moTa: '10 câu: worker chết lúc ba giờ sáng, số kết nối nhân lên, thứ tự trong Dockerfile, khoá nằm trong ảnh, live và ready, SSE sau Nginx, trung bình và p95, chào trước khi tắt, migration, và địa chỉ bịa.',
  lead: ['Ten small scenes from the first week on a real server.', 'Mười cảnh nhỏ trong tuần đầu ở máy chủ thật.'],
  tuKiem: [['My app refuses to start with a practice key.', 'Ứng dụng của tôi từ chối khởi động khi còn khoá để tập.'], ['I have counted how many requests get lost when I change versions.', 'Tôi đã đếm xem mất bao nhiêu yêu cầu khi tôi đổi bản.'], ['I can name the paths that can be reached from the street.', 'Tôi kể được những đường mà từ ngoài phố chạm tới được.']],
  vt: [2, 0, 3, 1, 0, 2, 1, 3, 2, 0],
  cau: [
    [['The app runs as `uvicorn main:app`, one process, started by hand. At three at night it dies. What happens?', 'Ứng dụng chạy bằng `uvicorn main:app`, một tiến trình, bật bằng tay. Ba giờ sáng nó chết. Chuyện gì xảy ra?'], [['It stays dead until somebody starts it', 'Nó nằm đó tới khi có người bật'], ['Uvicorn starts a new process', 'Uvicorn bật một tiến trình mới'], ['The next request wakes it up', 'Yêu cầu tiếp theo đánh thức nó'], ['Nginx starts it again', 'Nginx bật nó lại']], ['Nobody was watching. `--workers` brings a parent that replaces dead children, and `systemd` or Docker watches the parent. Lesson 10.1.', 'Không ai trông cả. `--workers` có tiến trình cha thay con đã chết, còn `systemd` hay Docker thì trông tiến trình cha. Bài 10.1.']],
    [['4 workers, `pool_size=5, max_overflow=10`, and during a release both versions run. How many connections can that be?', '4 worker, `pool_size=5, max_overflow=10`, và lúc đổi bản thì hai bản cùng chạy. Có thể tới bao nhiêu kết nối?'], [['120', '120'], ['60', '60'], ['15', '15'], ['20', '20']], ['4 × 15 = 60 for each version, and there are two of them. PostgreSQL allows 100 by default, so the new version may be unable to start exactly at the moment of the release. Lessons 4.1 and 10.1.', '4 × 15 = 60 cho mỗi bản, mà đang có hai bản. PostgreSQL mặc định cho 100, nên đúng lúc đổi bản thì bản mới có thể không khởi động nổi. Bài 4.1 và 10.1.']],
    [['Every change of one letter in `main.py` makes the image install all packages again. What do you look at first?', 'Mỗi lần sửa một chữ trong `main.py` là ảnh lại cài lại mọi gói. Bạn nhìn vào đâu trước?'], [['Whether `COPY . ./` stands before `uv sync`', '`COPY . ./` có đứng trước `uv sync` không'], ['Whether `uv.lock` is too long', '`uv.lock` có dài quá không'], ['Whether `USER` stands at the end', '`USER` có đứng cuối không'], ['Whether the base image is `slim`', 'Ảnh nền có phải `slim` không']], ['As soon as one layer is new, everything after it is new. So copy `pyproject.toml` and `uv.lock` first, then install, then the code. Lesson 10.2.', 'Hễ một lớp mới thì mọi thứ sau nó đều phải làm lại. Vậy chép `pyproject.toml` và `uv.lock` trước, rồi cài, rồi mới tới mã. Bài 10.2.']],
    [['A key was copied into the image by mistake. A colleague adds `RUN rm key.pem`, builds again and pushes. Is it good now?', 'Một khoá bị chép nhầm vào ảnh. Đồng nghiệp thêm `RUN rm key.pem`, dựng lại rồi đẩy lên. Ổn chưa?'], [['No, it is still in the earlier layer; make a new key', 'Chưa, nó vẫn ở lớp trước; phải tạo khoá mới'], ['Yes, the file is gone in the container', 'Rồi, trong container không còn tệp đó'], ['Yes, provided the image is private', 'Rồi, miễn là ảnh để riêng tư'], ['No, `rm` needs `USER root` before it', 'Chưa, trước `rm` phải có `USER root`']], ['Layers are only put on top of each other, nothing is ever taken out. Whoever can download the image can unpack the old layer. Lesson 10.2.', 'Các lớp chỉ chồng lên nhau, không thứ gì được lấy ra. Ai tải được ảnh thì bung được lớp cũ. Bài 10.2.']],
    [['Docker restarts the container if `/health` answers 503. `/health` asks the database. The database is being updated for a minute. What do you see?', 'Docker bật lại container khi `/health` trả 503. `/health` có hỏi cơ sở dữ liệu. Cơ sở dữ liệu đang được cập nhật, mất một phút. Bạn sẽ thấy gì?'], [['Healthy apps are killed again and again', 'Các ứng dụng khoẻ mạnh bị giết đi giết lại'], ['The app waits quietly for a minute', 'Ứng dụng lặng lẽ chờ một phút'], ['Docker starts the database anew', 'Docker bật lại cơ sở dữ liệu'], ['Requests are kept and answered later', 'Yêu cầu được giữ lại rồi trả lời sau']], ['Whoever restarts may only ask “are you alive?”. The question about the database belongs to `ready`, which only takes the guests away for a while. Lesson 10.3.', 'Người có quyền bật lại thì chỉ được hỏi “còn sống không?”. Câu hỏi về cơ sở dữ liệu thuộc về `ready`, thứ chỉ tạm ngưng đưa khách tới. Bài 10.3.']],
    [['At your desk the chat writes word by word. Behind Nginx the whole answer comes at once after eight seconds. What is it?', 'Ở bàn của bạn, khung chat viết ra từng từ. Đứng sau Nginx thì cả câu trả lời hiện một lúc sau tám giây. Vì sao?'], [['Nginx collects the answer; `X-Accel-Buffering: no` is missing', 'Nginx gom câu trả lời; thiếu `X-Accel-Buffering: no`'], ['Nginx does not know SSE and changes it into JSON', 'Nginx không biết SSE nên đổi nó thành JSON'], ['The model is slower on the server', 'Mô hình ở máy chủ chậm hơn'], ['`proxy_read_timeout` is too short', '`proxy_read_timeout` ngắn quá']], ['`EventSourceResponse` writes this header for you, a `StreamingResponse` by hand does not. Lesson 10.4.', '`EventSourceResponse` tự ghi header này, còn `StreamingResponse` viết tay thì không. Bài 10.4.']],
    [['A route has an average of 160 ms, p50 of 12 ms and p95 of 1,900 ms. What do you tell your team?', 'Một đường có trung bình 160 ms, p50 là 12 ms, p95 là 1.900 ms. Bạn nói gì với nhóm?'], [['Most are fast, but a small group waits two seconds', 'Phần đông thì nhanh, nhưng một nhóm nhỏ chờ hai giây'], ['The route needs about 160 ms, that is fine', 'Đường này mất chừng 160 ms, thế là ổn'], ['Half of the customers wait two seconds', 'Một nửa số khách chờ hai giây'], ['The numbers contradict each other', 'Các con số mâu thuẫn nhau']], ['The average describes nobody here. Look for what the slow group has in common, for example with a trace. Lesson 10.5.', 'Con số trung bình ở đây chẳng tả ai. Hãy tìm điểm chung của nhóm chậm, ví dụ bằng một dấu vết. Bài 10.5.']],
    [['Two versions run behind the gate, the new one is ready. What is the next step so that nobody gets a 502?', 'Hai bản chạy sau cổng, bản mới đã sẵn sàng. Bước tiếp theo là gì để không ai nhận 502?'], [['The old one says “not ready”, a moment later it is stopped', 'Bản cũ báo “chưa sẵn sàng”, một lát sau mới tắt'], ['Stop the old one at once, the new one is there', 'Tắt ngay bản cũ, vì đã có bản mới'], ['Restart the gate', 'Khởi động lại cổng'], ['Wait until no request comes any more', 'Chờ tới khi không còn yêu cầu nào']], ['First leave the list, then leave the house. Otherwise the gate goes on sending guests to a door that is closed already. Lesson 10.6.', 'Ra khỏi danh sách trước, ra khỏi nhà sau. Không thì cổng vẫn gửi khách tới một cánh cửa đã đóng. Bài 10.6.']],
    [['Version 2 no longer needs the column `receiver`. When do you drop it?', 'Bản 2 không cần cột `receiver` nữa. Khi nào thì bỏ cột?'], [['Weeks later, when nobody goes back to version 1', 'Vài tuần sau, khi không ai quay lại bản 1 nữa'], ['Before version 2 starts', 'Trước khi bản 2 khởi động'], ['In the `lifespan` of version 2', 'Trong `lifespan` của bản 2'], ['In the same migration that adds the new column', 'Trong đúng migration thêm cột mới']], ['As long as version 1 is running or you might go back to it, it asks for the old column. Lesson 10.6.', 'Chừng nào bản 1 còn chạy, hoặc bạn còn có thể quay lại nó, thì nó còn hỏi cột cũ. Bài 10.6.']],
    [['In the table of login attempts each attempt comes from a different address, and all of them were typed by one person. How is that possible?', 'Trong bảng các lần thử đăng nhập, mỗi lần đến từ một địa chỉ khác nhau, mà tất cả là do một người gõ. Sao lại thế được?'], [['The app believes `X-Forwarded-For` from anybody', 'Ứng dụng tin `X-Forwarded-For` của bất kỳ ai'], ['He has a thousand computers', 'Hắn có một nghìn máy tính'], ['Nginx gives each request a new address', 'Nginx cấp cho mỗi yêu cầu một địa chỉ mới'], ['PostgreSQL has mixed up the rows', 'PostgreSQL đã xếp nhầm các hàng']], ['`--forwarded-allow-ips "*"` together with a port that can be reached from outside. The gate has to write the address itself, and nobody may get past the gate. Lessons 10.1 and 10.4.', '`--forwarded-allow-ips "*"` cộng với một cổng mà bên ngoài chạm được. Cổng phía trước phải tự ghi địa chỉ, và không ai được đi vòng qua nó. Bài 10.1 và 10.4.']],
  ],
});

export default [B5, B6, B7];
