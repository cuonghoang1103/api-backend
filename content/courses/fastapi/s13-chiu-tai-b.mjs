/** Chương 13, Bài 13.2: tìm nút thắt. Đo trên một máy đang bận, chỉ kết luận theo tỉ lệ. 30/12/2026: FastAPI 0.168.4, SQLAlchemy 2.1.10, PostgreSQL 18, Python 3.14.6. */
import { bai, h, p, ul, ol, bang, bay, kexau, chay, hinh, o } from './_chung.mjs';

const CO = ['pg.py', 'serve.py', 'load.py', 'gauges.py'];
const NHA = {
  'main.py': `
import os
import time
from contextlib import asynccontextmanager

from anyio.to_thread import current_default_thread_limiter
from fastapi import FastAPI
from pydantic import BaseModel
from sqlalchemy import create_engine, text

import gauges
from pg import url

POOL = int(os.environ.get("POOL", 5))
THREADS = int(os.environ.get("THREADS", 40))
BACK = "BACK" in os.environ
PAGE = int(os.environ.get("PAGE", 3000))


class Parcel(BaseModel):
    code: str
    weight: float
    words: list[str]


ALL = [Parcel(code=f"SM-{n}", weight=n / 7, words=["a", "b"]) for n in range(3000)]
engine = create_engine(url(), pool_size=POOL, max_overflow=0)


@asynccontextmanager
async def lifespan(app: FastAPI):
    current_default_thread_limiter().total_tokens = THREADS
    yield


app = FastAPI(lifespan=lifespan)
gauges.install(app, engine)


def partner(weight: int) -> int:
    time.sleep(0.03)  # ⟦the price service of somebody else|||dịch vụ tính giá của nơi khác⟧
    return weight * 25_000


def weight_of(db, code: str) -> int:
    question = text("SELECT weight FROM parcels WHERE code = :code")
    return db.scalar(question, {"code": code})


@app.get("/price/{code}")
def price(code: str):
    with engine.connect() as db:
        weight = weight_of(db, code)
        if not BACK:
            return partner(weight)
    return partner(weight)


@app.get("/quote")
def quote():
    return partner(2)


@app.get("/history/{code}")
def history(code: str):
    question = text("SELECT words FROM events WHERE parcel = :code")
    with engine.connect() as db:
        return db.scalars(question, {"code": code}).all()


@app.get("/all")
def everything() -> list[Parcel]:
    return ALL[:PAGE]
`,
  'fill.py': `
from sqlalchemy import create_engine, text

from pg import url

engine = create_engine(url())
with engine.begin() as db:
    for sql in (
        "DROP TABLE IF EXISTS parcels, events",
        "CREATE TABLE parcels AS SELECT 'SM-' || n AS code, n % 30 AS weight"
        " FROM generate_series(1, 2000) n",
        "CREATE TABLE events AS SELECT 'SM-' || n % 40000 AS parcel,"
        " 'moved on' AS words FROM generate_series(1, 400000) n",
        "ANALYZE",
    ):
        db.execute(text(sql))
`,
  'look.py': `
import asyncio

import httpx2

from load import measure
from serve import serving

PATHS = ("/price/SM-7", "/quote", "/history/SM-7", "/all")


def under_load(house, path: str) -> tuple[float, dict]:
    httpx2.get(house.url + path).raise_for_status()
    httpx2.get(house.url + "/gauges")  # ⟦start from zero|||bắt đầu từ số không⟧
    result = asyncio.run(measure(house.url + path, users=80, seconds=2))
    return result.rate, httpx2.get(house.url + "/gauges").json()


if __name__ == "__main__":
    with serving("main:app") as house:
        for path in PATHS:
            rate, told = under_load(house, path)
            said = "  ".join(f"{name} {value:>4}" for name, value in told.items())
            print(f"{path:<14}{rate:5.0f}/s   {said}")
`,
};

const LAB2 = chay({ id: '13-2-lab', o: '13-2-doctor', tep: { 'doctor.py': `
def suspect(told: dict, pool: int = 5, threads: int = 40) -> str:
    if told["sql"] > 10:
        return "too many questions"
    if told["sql_ms"] >= 10:
        return "a slow question"
    if told["pool"] >= 0.9 * pool:
        return "connections held too long"
    if told["cpu"] >= 0.9:
        return "computing"
    if told["threads"] >= 0.9 * threads:
        return "threads waiting"
    return "not in here"
`, 'try_it.py': `
from doctor import suspect

NAMES = ("pool", "threads", "loop_ms", "cpu", "sql", "sql_ms")
for patient, numbers in {
    "price": (5.0, 38.6, 1.2, 0.14, 1.0, 0.9),
    "quote": (0.0, 39.6, 0.7, 0.26, 0.0, 0.0),
    "history": (4.9, 38.9, 0.5, 0.35, 1.0, 14.4),
    "all": (0.0, 36.1, 9.2, 1.01, 0.0, 0.0),
    "list": (4.8, 38.0, 2.0, 0.95, 51.0, 0.4),
    "quiet": (0.3, 1.2, 0.1, 0.05, 1.0, 0.8),
}.items():
    print(f"{patient:<8}", suspect(dict(zip(NAMES, numbers))))
print(suspect(dict(zip(NAMES, (5.0, 6.0, 0.1, 0.2, 1.0, 0.9))), pool=20))
print(suspect(dict(zip(NAMES, (0.0, 38.0, 0.1, 0.2, 0.0, 0.0))), threads=100))
` }, lenh: 'uv run try_it.py' });

const B2 = bai({
  so: '13.2', slug: 'fa-13-2-nut-that', ten: ['Finding the bottleneck: pool, threads, SQL, JSON', 'Tìm nút thắt: pool, luồng, SQL, JSON'],
  h2: ['The narrowest place decides', 'Chỗ hẹp nhất quyết định tất cả'],
  moTa: 'Bốn đường cùng chậm nhưng chậm vì bốn lý do khác nhau. Năm cái đồng hồ chỉ ra thứ nào cạn: đường dây cơ sở dữ liệu, luồng, câu SQL, hay việc tính toán. Đổi một thứ mỗi lần, và thấy tận mắt hai phần ba số ô trong bảng chẳng nhúc nhích.',
  lead: ['Four toll booths, and behind them the road becomes a single lane. The queue reaches back to the city. The mayor builds four more booths and is photographed there. The queue is as long as before, only the cars now stand a hundred metres further on. Before you build, walk along the queue to the place where it begins.', 'Bốn trạm thu phí, và ngay sau đó đường thu lại còn một làn. Xe xếp hàng tới tận thành phố. Ông thị trưởng cho xây thêm bốn trạm nữa rồi ra chụp ảnh. Hàng xe vẫn dài y như cũ, chỉ khác là giờ chúng đứng xa thêm một trăm mét. Trước khi xây, hãy đi dọc hàng xe tới đúng chỗ nó bắt đầu.'],
  khoi: [
    h('1. The way through your house', '1. Đường đi trong ngôi nhà của bạn'),
    hinh(`
 request ─▶ event loop ─▶ thread ─▶ connection ─▶ PostgreSQL
            1 per worker   40        5 (pool)      the disk, the index
            computes JSON                          and everybody's locks
`, `
 yêu cầu ─▶ vòng lặp ───────▶ luồng ─▶ đường dây ─▶ PostgreSQL
            1 cho mỗi worker   40       5 (pool)     đĩa, index
            tính JSON                                và ổ khoá của mọi người
`),
    p('Every request that uses `def` and a session goes through all of these places, and whoever waits at a later one **keeps** the earlier ones: who stands in line for a connection already holds a thread. That is why at the end everything looks full, and why guessing helps so little. You need a gauge at each place. The ready-made `gauges.py` (70 lines, read it) looks every 20 ms how many threads and connections are in use, and counts the questions to the database (Lesson 4.3) and the seconds of the processor.', 'Yêu cầu nào dùng `def` và session đều đi qua tất cả các chỗ này, và ai đứng chờ ở chỗ sau thì vẫn **giữ** các chỗ trước: đang xếp hàng chờ đường dây thì đã ôm sẵn một luồng rồi. Vì thế rốt cuộc cái gì trông cũng đầy, và đoán mò chẳng giúp được mấy. Bạn cần một cái đồng hồ ở mỗi chỗ. Tệp có sẵn `gauges.py` (70 dòng, hãy đọc nó) cứ 20 ms lại nhìn xem bao nhiêu luồng và đường dây đang bận, đếm số câu hỏi gửi tới cơ sở dữ liệu (Bài 4.3) và số giây bộ xử lý đã làm việc.'),
    h('2. Four slow routes', '2. Bốn đường chậm'),
    p('`/price` looks up a weight and asks a partner for the price. `/quote` only asks the partner. `/history` reads the ten events of a parcel. `/all` sends all 3,000 parcels as JSON. Before you look at the output, write down for each what will be exhausted first when 80 people come.', '`/price` tra cân nặng rồi hỏi giá một đối tác. `/quote` chỉ hỏi đối tác. `/history` đọc mười sự kiện của một đơn. `/all` gửi cả 3.000 đơn dưới dạng JSON. Trước khi nhìn kết quả, hãy ghi ra: khi 80 người cùng tới, mỗi đường sẽ cạn thứ gì trước.'),
    chay({ id: '13-2-bon', o: '13-2-toll', motLan: true, co: CO, tep: NHA, lenh: ['uv run fill.py', 'uv run look.py'] }),
    p('(`fill.py` prints nothing. It also makes the table of events large, 400,000 rows; with ten rows everything is fast.) Now read it like a doctor, not from left to right but in this order:', '(`fill.py` không in gì. Nó còn đổ bảng sự kiện cho thật to, 400.000 dòng; bảng mười dòng thì cái gì cũng nhanh.) Giờ hãy đọc như bác sĩ, không đọc từ trái qua phải mà theo thứ tự này:'),
    bang([['The trace', 'Dấu vết'], ['It means', 'Nghĩa là'], ['First repair', 'Sửa gì trước']],
      [['`sql` large (21, 51 …)', '`sql` lớn (21, 51 …)'], ['many small questions for one answer: N+1', 'nhiều câu hỏi nhỏ cho một câu trả lời: N+1'], ['`selectinload` (Lesson 4.3)', '`selectinload` (Bài 4.3)']],
      [['`sql_ms` large: `/history`', '`sql_ms` lớn: `/history`'], ['the database searches for a long time', 'cơ sở dữ liệu phải tìm lâu'], ['`EXPLAIN`, an index', '`EXPLAIN`, thêm index']],
      [['`pool` full although `sql_ms` is small: `/price`', '`pool` đầy dù `sql_ms` nhỏ: `/price`'], ['connections are held while something else happens', 'đường dây bị giữ trong lúc làm việc khác'], ['give the connection back first', 'trả đường dây trước đã']],
      [['`cpu` at 1: `/all`', '`cpu` chạm 1: `/all`'], ['Python computes; one process uses one core', 'Python đang tính; một tiến trình dùng một nhân'], ['compute less; then more workers', 'tính ít đi; rồi mới thêm worker']],
      [['`threads` full, everything else quiet: `/quote`', '`threads` đầy, còn lại đều rảnh: `/quote`'], ['40 threads stand and wait for somebody else', '40 luồng đứng chờ người khác'], ['`async def` with `await`, or more threads', '`async def` kèm `await`, hoặc thêm luồng']],
      [['nothing is full', 'không có gì đầy'], ['the line is somewhere else: a lock, the network, `load.py`', 'hàng người ở chỗ khác: một ổ khoá, mạng, `load.py`'], ['look there, change nothing here', 'tìm ở đó, đừng sửa gì ở đây']]),
    p('Why this order? Because the later place fills the earlier ones. `/history` has a full pool **and** full threads, but only because each question takes long. Repair the last place in the chain that is full; those in front of it often empty by themselves.', 'Vì sao theo thứ tự này? Vì chỗ sau làm đầy các chỗ trước. `/history` có pool đầy **và** luồng đầy, nhưng chỉ vì mỗi câu hỏi mất nhiều thời gian. Hãy sửa chỗ đầy nằm cuối dây chuyền; những chỗ trước nó thường tự vơi đi.'),
    h('3. Change one thing', '3. Đổi một thứ'),
    p('Now the experiment that you should see once in your life. Six changes, each of them alone, and with each of them all four routes. The number says how many times faster it became; 1.0 means: nothing.', 'Giờ tới thí nghiệm mà trong đời nên thấy một lần. Sáu thay đổi, mỗi lần chỉ một, và mỗi lần đo cả bốn đường. Con số cho biết nhanh lên mấy lần; 1.0 nghĩa là: chẳng được gì.'),
    chay({ id: '13-2-mot', o: '13-2-toll', motLan: true, co: CO, tep: { 'one.py': `
from sqlalchemy import create_engine, text

from look import PATHS, under_load
from pg import url
from serve import serving


def index(sql: str) -> None:
    with create_engine(url()).begin() as db:
        db.execute(text(sql))


def rates(*words: str, **env: str) -> list[float]:
    with serving("main:app", *words, **env) as house:
        return [under_load(house, path)[0] for path in PATHS]


index("DROP INDEX IF EXISTS by_parcel")
before = rates()
print(f"{'':<22}", *[f"{path.split('/')[1]:>8}" for path in PATHS])
for name, words, env in (
    ("pool 5 -> 20", [], {"POOL": "20"}),
    ("threads 40 -> 120", [], {"THREADS": "120"}),
    ("connection back early", [], {"BACK": "yes"}),
    ("index", [], {}),
    ("50 instead of 3000", [], {"PAGE": "50"}),
    ("4 workers", ["--workers", "4"], {}),
):
    if name == "index":
        index("CREATE INDEX by_parcel ON events (parcel)")
    after = rates(*words, **env)
    index("DROP INDEX IF EXISTS by_parcel")
    print(f"{name:<22}", *[f"{b / a:8.1f}" for a, b in zip(before, after)])
` }, lenh: ['uv run fill.py', 'uv run one.py'] }),
    p('Go through it line by line. In 16 of the 24 fields as good as nothing has happened, and each of those changes had a good reason. One field stands for one afternoon of work. `/price` is the best teacher: four times as many connections make it 4 times faster, but handing the connection back **before** the call to the partner makes it 8 times faster, and that costs nothing. (Now the 40 threads are its limit; the bottleneck has moved on. It always does.) Your numbers will differ, the pattern will not.', 'Hãy đi từng dòng. Trong 24 ô có 16 ô gần như chẳng xảy ra gì, dù thay đổi nào nghe cũng có lý. Mỗi ô là một buổi chiều làm việc. `/price` là người thầy tốt nhất: gấp bốn số đường dây thì nhanh lên 4 lần, còn trả đường dây lại **trước khi** gọi đối tác thì nhanh lên 8 lần mà chẳng tốn gì. (Giờ tới lượt 40 luồng thành giới hạn của nó; nút thắt đã dời sang chỗ khác. Lúc nào cũng vậy.) Số trên máy bạn sẽ khác, hình dạng của bảng thì không.'),
    h('4. Arithmetic instead of guessing', '4. Làm tính thay vì đoán'),
    p('How many connections does `/price` need? People in the room = people per second × how long each stays (**Little’s law**; Performance 1.2). Each one holds its connection for the 30 ms of the partner and a few more for the question, say 35 ms. With 5 connections at most 5 / 0.035 ≈ 140 can pass per second, and the measurement above says about that. No processor in the world changes it. Turned around: if you need 400 per second and hold for 35 ms, that is 14 connections. If you give the connection back and hold it for 2 ms, it is 0.8.', '`/price` cần bao nhiêu đường dây? Số người trong phòng = số người tới mỗi giây × mỗi người ở lại bao lâu (**định luật Little**; Performance 1.2). Mỗi lượt giữ đường dây suốt 30 ms của đối tác cộng vài ms cho câu hỏi, tính là 35 ms. Với 5 đường dây, mỗi giây lọt qua nhiều nhất 5 / 0,035 ≈ 140 người, và phép đo ở trên nói gần đúng như vậy. Không bộ xử lý nào trên đời đổi được điều đó. Tính ngược lại: cần 400 người mỗi giây và giữ 35 ms thì phải có 14 đường dây. Trả sớm, chỉ giữ 2 ms, thì cần 0,8.'),
    h('5. When more workers are useless', '5. Khi nào thêm worker là vô ích'),
    p('Four workers are the reflex of everybody who has read that Python uses only one core. Look at the last line of the table again:', 'Bốn worker là phản xạ của bất cứ ai từng đọc rằng Python chỉ dùng một nhân. Nhìn lại dòng cuối của bảng:'),
    ul(['**`/all`** computes. More processes, more cores: that is what workers are for.', '**`/all`** là việc tính toán. Thêm tiến trình là thêm nhân: worker sinh ra để làm việc này.'],
      ['**`/price`** became faster as well, but not because of the processor: each worker brings its own pool, so there are 20 connections now. The same effect without 4 times the memory stands in the first line. `/quote` likewise: 4 times 40 threads.', '**`/price`** cũng nhanh lên, nhưng không nhờ bộ xử lý: mỗi worker mang theo một pool riêng, nên giờ có 20 đường dây. Hiệu quả đó, mà không tốn gấp 4 bộ nhớ, nằm ngay ở dòng đầu tiên. `/quote` cũng thế: 4 lần 40 luồng.'],
      ['**`/history`** hardly moves. The work is done in PostgreSQL, and that is there only once. Four waiters, one cook.', '**`/history`** gần như đứng yên. Việc được làm ở PostgreSQL, mà PostgreSQL thì chỉ có một. Bốn người bồi bàn, một đầu bếp.']),
    p('And one trap in the measuring itself: with several workers `/gauges` answers for only **one** of them, whichever is asked by chance (Lesson 10.5). Look for the bottleneck with one worker.', 'Còn một cái bẫy trong chính việc đo: có nhiều worker thì `/gauges` chỉ trả lời thay cho **một** worker, trúng ai thì người ấy đáp (Bài 10.5). Hãy tìm nút thắt khi chỉ chạy một worker.'),
    bay(['making the pool larger because it is full', 'pool đầy thì tăng pool'], 'It is the first answer on every forum, and for `/history` it does nearly nothing: you can see it in the first line of the table. Twenty questions now search through the same table at the same time and take each other’s processor, so each one takes longer. The queue has only moved from your house into the database, where it also bothers everybody else.', 'Đó là câu trả lời đầu tiên trên mọi diễn đàn, và với `/history` nó gần như vô dụng: dòng đầu của bảng cho thấy rõ. Giờ hai mươi câu hỏi cùng lúc lục cùng một bảng và giành bộ xử lý của nhau, nên câu nào cũng lâu hơn. Hàng người chỉ dọn từ nhà bạn sang cơ sở dữ liệu, và ở đó nó làm phiền cả những người khác.'),
    kexau('He makes the same table as you, only from outside: which address costs him one line of `curl` and costs you a tenth of a second of computing or a held connection? That one he calls, from three laptops. He does not need a flood, only your `/all`. Search with `%a%`, exports, reports, `?limit=100000`, password checks: these are the popular ones.\nDefence: know your own most expensive route before he does; the table is made in a minute. Each such route gets an upper limit for the page size (Lesson 1.3), a limit per caller (Lesson 8.4) and a ceiling (the next lesson). And `/gauges` never answers strangers.', 'Hắn cũng lập đúng cái bảng này, chỉ là từ bên ngoài: địa chỉ nào khiến hắn tốn một dòng `curl` mà khiến bạn tốn một phần mười giây tính toán, hay một đường dây bị giữ? Hắn gọi đúng đường đó, từ ba cái laptop. Hắn không cần cơn lũ nào, chỉ cần `/all` của bạn. Tìm kiếm kiểu `%a%`, xuất dữ liệu, báo cáo, `?limit=100000`, kiểm mật khẩu: đó là những món được ưa chuộng.\nCách phòng: biết đường đắt nhất của mình trước hắn; lập bảng chỉ mất một phút. Đường nào như thế thì phải có trần cho cỡ trang (Bài 1.3), giới hạn theo người gọi (Bài 8.4) và một cái trần chung (bài sau). Và `/gauges` không bao giờ trả lời người lạ.'),
  ],
  lab: { phut: 60, viec: [
    ['In `doctor.py`: `suspect(told, pool=5, threads=40)` gets what `/gauges` says and returns the first diagnosis that fits, in this order: `sql` above 10: `too many questions`; `sql_ms` 10 or more: `a slow question`; `pool` at 90 % or more of the connections: `connections held too long`; `cpu` 0.9 or more: `computing`; `threads` at 90 % or more: `threads waiting`; otherwise `not in here`.', 'Trong `doctor.py`: `suspect(told, pool=5, threads=40)` nhận điều `/gauges` kể và trả về chẩn đoán đầu tiên khớp, theo thứ tự này: `sql` trên 10: `too many questions`; `sql_ms` từ 10 trở lên: `a slow question`; `pool` từ 90 % số đường dây trở lên: `connections held too long`; `cpu` từ 0.9 trở lên: `computing`; `threads` từ 90 % trở lên: `threads waiting`; còn lại `not in here`.'],
    ['Exchange two of the rules and run the test again. Which patient now gets the wrong medicine? That is the reason for the order.', 'Đổi chỗ hai luật rồi chạy lại bài thử. Bệnh nhân nào giờ bị cho sai thuốc? Đó là lý do phải có thứ tự.'],
    ['Install `gauges.py` in your project from Chapter 11 (behind the gate), put load on your slowest route, note the five numbers, name the bottleneck, change **one** thing, measure three times before and three times after with `verdict.py` from 13.1.', 'Gắn `gauges.py` vào dự án Chương 11 của bạn (phía sau cổng), dồn tải lên đường chậm nhất, ghi lại các con số, gọi tên nút thắt, đổi **một** thứ, đo ba lần trước ba lần sau bằng `verdict.py` của Bài 13.1.'],
  ], dat: ['the test gives the output below; for your own project one line: bottleneck, change, ratio or “cannot tell”.', 'bài thử ra đúng kết quả ở dưới; với dự án của bạn thì một dòng: nút thắt, thay đổi, tỉ lệ hoặc “chưa kết luận được”.'], giai: [LAB2] },
  tu: [['bottleneck', 'The narrowest place; only there does widening help.', 'Chỗ hẹp nhất; chỉ nới ở đó mới có ích.', 'nút thắt'], ['connection pool', 'The few open lines to the database that everybody shares.', 'Vài đường dây mở sẵn tới cơ sở dữ liệu mà mọi người dùng chung.', 'bể kết nối'], ['Little’s law', 'In the room = arriving per second × time of stay.', 'Trong phòng = số tới mỗi giây × thời gian ở lại.', 'định luật Little'], ['saturation', 'Everything of a kind is in use, and others wait.', 'Thứ gì đó đã dùng hết và người khác phải chờ.', 'bão hoà']],
  chot: [['A full place is a trace, not yet the cause.', 'Chỗ đầy là dấu vết, chưa phải là nguyên nhân.'], ['One change, then measure all routes.', 'Đổi một thứ, rồi đo mọi đường.'], ['Workers help computing. They do not help a slow question.', 'Worker giúp việc tính toán. Nó không giúp một câu SQL chậm.']],
  nguon: [['SQLAlchemy: Connection pooling', ['`pool_size`, `max_overflow`, and looking into the pool.', '`pool_size`, `max_overflow`, và cách nhìn vào pool.'], 'https://docs.sqlalchemy.org/en/21/core/pooling.html'], ['Starlette: Thread Pool', ['The 40 places, and how to change the number.', '40 chỗ, và cách đổi con số đó.'], 'https://starlette.dev/threadpool/']],
  lien: [[['Performance 8.4', 'Performance 8.4'], ['The right size of a pool, measured.', 'Chọn cỡ pool bằng phép đo.'], '/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool'], [['Performance 14.2', 'Performance 14.2'], ['The same search in a larger system.', 'Vẫn cuộc tìm này, trong một hệ thống lớn hơn.'], '/courses/performance-load-testing/learn?lessonSlug=perf-14-2-tim-nut-that']],
});

export default [B2];
