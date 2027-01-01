/** Chương 10, Bài 10.3 và 10.4: cấu hình khi chạy thật, hai câu hỏi sức khoẻ, Compose và Nginx. Chạy thật (30/12/2026) trừ khối Docker và Nginx, ghi rõ trên trang. */
import { bai, h, p, ul, ol, bang, bay, kexau, ma, chay, o, hinh } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const MAIN_PY = `
import asyncio
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse
from fastapi.sse import EventSourceResponse
from sqlalchemy import create_engine, make_url, text
from sqlalchemy.exc import SQLAlchemyError

place = make_url(os.environ["TRADON_DB"])
if file := os.environ.get("TRADON_DB_PASSWORD_FILE"):
    place = place.set(password=Path(file).read_text().strip())
limits = {"connect_timeout": 2}
engine = create_engine(place, pool_pre_ping=True, connect_args=limits)
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


@app.get("/health/live")
async def live() -> dict:
    return {"ok": True}


@app.get("/health/ready")
def ready() -> dict:
    try:
        with engine.connect() as db:
            db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(503, "not ready") from None
    return {"ok": True}


@app.get("/v1/parcels/{code}")
def parcel(code: str) -> dict:
    query = text("SELECT code, status FROM parcels WHERE code = :code")
    with engine.connect() as db:
        row = db.execute(query, {"code": code}).mappings().first()
    if row is None:
        raise HTTPException(404, "no such parcel")
    return dict(row)


@app.get("/v1/me")
async def me(request: Request) -> dict:
    return {"address": request.client.host, "scheme": request.url.scheme}


@app.post("/v1/echo")
async def echo(request: Request) -> int:
    return len(await request.body())


@app.get("/v1/ticks", response_class=EventSourceResponse)
async def ticks():
    for number in range(4):
        yield {"tick": number}
        await asyncio.sleep(0.3)


@app.get("/v1/ticks-by-hand")
async def ticks_by_hand():
    async def flow():
        for number in range(4):
            yield f"data: {number}\\n\\n"
            await asyncio.sleep(0.3)

    return StreamingResponse(flow(), media_type="text/event-stream")
`;
const STACK = `
import time
from contextlib import contextmanager

from sqlalchemy import Column, MetaData, Table, Text, create_engine

from pg import url
from serve import serving
from stock import fill


@contextmanager
def stack():
    place = url()
    tables = MetaData()
    Table("parcels", tables, Column("code", Text), Column("status", Text))
    fill(create_engine(place), tables)
    with (
        serving("main:app", TRADON_DB=place) as kitchen,
        serving("gate:app", "--no-proxy-headers", port=8080, GATE="8000") as gate,
    ):
        yield kitchen, gate


if __name__ == "__main__":
    with stack() as (kitchen, gate):
        print("kitchen", kitchen.url, " gate", gate.url, " stop with Ctrl+C")
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass
`;

const B3 = bai({
  so: '10.3', slug: 'fa-10-3-bien-moi-truong-prod', ten: ['Environment variables and secrets in production', 'Biến môi trường và secret ở production'],
  h2: ['Better not to open at all than to open with the door unlocked', 'Thà không mở cửa hàng còn hơn mở mà quên khoá két'],
  moTa: 'Ứng dụng từ chối khởi động khi thiếu khoá hay khi còn cấu hình tập. Khoá đưa vào bằng biến môi trường hay bằng tệp. “Còn sống không” khác “sẵn sàng chưa”: tắt cơ sở dữ liệu ba giây và nhìn hai câu trả lời. Kiểm sức khoẻ khi trong hộp không có curl.',
  lead: ['A pilot goes through a list before every take-off. Not because he does not know his plane, but because the one forgotten lever is what matters. Your app has such a list too: `Settings` from Lesson 2.3. Today it becomes strict: with a practice key, with open documentation, without a database it does not take off. And once in the air, two different questions are asked about it every few seconds.', 'Phi công trước lần cất cánh nào cũng đi hết một danh sách. Không phải vì anh ta không biết máy bay của mình, mà vì cái cần gạt duy nhất bị quên mới là thứ quyết định. Ứng dụng của bạn cũng có danh sách đó: `Settings` ở Bài 2.3. Hôm nay nó trở nên nghiêm khắc: còn khoá để tập, tài liệu còn mở, chưa có cơ sở dữ liệu thì không cất cánh. Và khi đã ở trên trời, cứ vài giây lại có hai câu hỏi khác nhau về nó.'],
  khoi: [
    h('1. The strict default', '1. Mặc định là nghiêm'),
    p('Which mode should apply when somebody forgets to set one? The strict one. Then forgetting costs you a minute at your desk and not a hole on the server:', 'Lỡ quên đặt chế độ thì nên rơi vào chế độ nào? Chế độ nghiêm. Khi đó, quên chỉ tốn một phút ở bàn của bạn, chứ không thành một lỗ hổng trên máy chủ:'),
    chay({ id: '10-3-nghiem', o: '10-3-strict', tep: { 'settings.py': `
from typing import Annotated, Literal

from pydantic import Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="TRADON_", hide_input_in_errors=True
    )

    mode: Literal["dev", "production"] = "production"
    database_url: SecretStr
    token_key: Annotated[SecretStr, Field(min_length=32)]
    show_docs: bool = False

    @model_validator(mode="after")
    def nothing_from_the_desk(self):
        if self.mode == "dev":
            return self
        if self.show_docs:
            raise ValueError("no open /docs in production")
        if "practice" in self.token_key.get_secret_value():
            raise ValueError("this token_key is a practice key")
        return self
`, 'take_off.py': `
import os
import secrets

from pydantic import ValidationError

from settings import Settings

fresh = secrets.token_urlsafe(32)  # ⟦made anew in every run|||mỗi lần chạy lại tạo mới⟧
place = "postgresql://api@db.tradon.example/tradon"
tries = {
    "nothing set": {},
    "the key from the desk": {
        "TRADON_DATABASE_URL": place,
        "TRADON_TOKEN_KEY": "practice-" * 4,
    },
    "docs left open": {
        "TRADON_DATABASE_URL": place,
        "TRADON_TOKEN_KEY": fresh,
        "TRADON_SHOW_DOCS": "true",
    },
    "complete": {"TRADON_DATABASE_URL": place, "TRADON_TOKEN_KEY": fresh},
}
for name, values in tries.items():
    os.environ.update(values)
    try:
        settings = Settings()
        print(f"{name}: takes off, mode {settings.mode}, key {settings.token_key}")
    except ValidationError as error:
        print(f"{name}: stays on the ground")
        for mistake in error.errors(include_input=False):
            print("   ", ".".join(mistake["loc"]) or "(whole)", "|", mistake["msg"])
    for word in values:
        del os.environ[word]
` }, lenh: 'uv run take_off.py' }),
    p('In `main.py` a single line follows from this: `app = FastAPI(docs_url="/docs" if settings.show_docs else None, openapi_url="/openapi.json" if settings.show_docs else None)`. Hiding `/docs` alone is not enough; the complete list of your paths stands in `openapi.json` (Lesson 12.4).', 'Trong `main.py` chỉ cần thêm một dòng từ đó: `app = FastAPI(docs_url="/docs" if settings.show_docs else None, openapi_url="/openapi.json" if settings.show_docs else None)`. Chỉ giấu `/docs` thì chưa đủ; danh sách đầy đủ các đường của bạn nằm trong `openapi.json` (Bài 12.4).'),
    h('2. How the key gets into the box', '2. Khoá vào trong hộp bằng đường nào'),
    bang([['Way', 'Cách'], ['Good', 'Được'], ['Watch out', 'Để ý']],
      [['environment variable', 'biến môi trường'], ['understood everywhere, one line in `compose.yaml`', 'chỗ nào cũng hiểu, một dòng trong `compose.yaml`'], ['`docker inspect` shows it, child processes inherit it, error reporters like to send it along', '`docker inspect` thấy, tiến trình con thừa hưởng, các bộ báo lỗi hay gửi kèm']],
      [['file, for example `/run/secrets/tradon_token_key`', 'tệp, ví dụ `/run/secrets/tradon_token_key`'], ['only who may read the file sees it', 'chỉ ai được đọc tệp mới thấy'], ['the file must be readable for the user `app` and nobody else', 'tệp phải cho người dùng `app` đọc được, và chỉ người đó']],
      [['a safe of the platform (Vault, cloud)', 'két của nền tảng (Vault, đám mây)'], ['keys can be changed centrally, and there is a list of who fetched them', 'đổi khoá tập trung được, và có sổ ghi ai đã lấy'], ['one more thing that must be running when you start', 'thêm một thứ phải đang chạy thì bạn mới khởi động được']]),
    p('Pydantic reads both of the first two without a change to the class: a folder is enough. An environment variable of the same name wins over the file.', 'Pydantic đọc được cả hai cách đầu mà không phải sửa lớp: chỉ cần cho nó một thư mục. Có biến môi trường cùng tên thì biến thắng tệp.'),
    chay({ id: '10-3-tep', o: '10-3-strict', tep: { 'from_files.py': `
import os
import secrets
from pathlib import Path

from settings import Settings

folder = Path("run_secrets")  # ⟦in the box: /run/secrets|||trong hộp là: /run/secrets⟧
folder.mkdir(exist_ok=True)
address = "postgresql://api@db.tradon.example/tradon"
(folder / "tradon_database_url").write_text(address)
(folder / "tradon_token_key").write_text(secrets.token_urlsafe(32) + "\\n")

settings = Settings(_secrets_dir=folder)
print(settings.token_key, len(settings.token_key.get_secret_value()), "characters")

os.environ["TRADON_TOKEN_KEY"] = "practice-" * 4
os.environ["TRADON_MODE"] = "dev"
key = Settings(_secrets_dir=folder).token_key.get_secret_value()
print("file and variable:", "variable wins" if "practice" in key else "file wins")
` }, lenh: 'uv run from_files.py' }),
    h('3. Alive, or ready?', '3. Còn sống, hay đã sẵn sàng?'),
    p('Two people ask about the health of your app, and they do different things with the answer:', 'Có hai người hỏi sức khoẻ của ứng dụng, và họ làm hai việc khác nhau với câu trả lời:'),
    bang([['Question', 'Câu hỏi'], ['Who asks', 'Ai hỏi'], ['If the answer is no', 'Nếu câu trả lời là không'], ['So check', 'Vậy nên kiểm']],
      [['`/health/live`: are you still there?', '`/health/live`: còn đó không?'], ['the one who restarts', 'người bật lại'], ['the process is **killed and started anew**', 'tiến trình bị **giết và bật mới**'], ['only itself, no database', 'chỉ chính nó, không đụng cơ sở dữ liệu']],
      [['`/health/ready`: may I send you guests?', '`/health/ready`: gửi khách vào được chưa?'], ['the one who distributes (Nginx, Kubernetes)', 'người chia khách (Nginx, Kubernetes)'], ['no guests for a while, the process stays', 'tạm không có khách, tiến trình vẫn ở đó'], ['whatever it cannot work without', 'thứ mà thiếu nó thì không làm việc được']]),
    p('For three seconds we close the door of the database, and somebody asks both questions the whole time. (`ALTER DATABASE … ALLOW_CONNECTIONS false` lets nobody in any more; `pg_terminate_backend` throws out those who are inside.)', 'Ta đóng cửa cơ sở dữ liệu ba giây, và suốt lúc đó có người hỏi cả hai câu. (`ALTER DATABASE … ALLOW_CONNECTIONS false` không cho ai vào nữa; `pg_terminate_backend` đuổi những người đang ở trong ra.)'),
    chay({ id: '10-3-hai', o: '10-3-health', motLan: true, co: ['pg.py', 'serve.py'], tep: { 'main.py': `
from fastapi import FastAPI, HTTPException
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError

from pg import url

app = FastAPI()
limits = {"connect_timeout": 2, "options": "-c statement_timeout=1000"}
more = {"pool_pre_ping": True, "pool_timeout": 1, "connect_args": limits}
engine = create_engine(url(), **more)


@app.get("/health/live")
async def live() -> dict:
    return {"ok": True}


@app.get("/health/ready")
def ready() -> dict:
    try:
        with engine.connect() as db:
            db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(503, "not ready") from None
    return {"ok": True}
`, 'close_the_door.py': `
import time
from contextlib import suppress
from urllib.parse import urlsplit

import httpx2
import psycopg

from pg import NAME, url
from serve import serving


def door(is_open: bool) -> None:
    office = urlsplit(url())._replace(path="/postgres").geturl()
    with psycopg.connect(office, autocommit=True) as db:
        db.execute(f"ALTER DATABASE {NAME} WITH ALLOW_CONNECTIONS {is_open}")
        if not is_open:
            query = "SELECT pg_terminate_backend(pid) FROM pg_stat_activity"
            db.execute(query + " WHERE datname = %s", [NAME])


url()
with serving("main:app") as server:
    start, last = time.perf_counter(), None
    todo = [(1, False), (4, True)]
    while (now := time.perf_counter() - start) < 6:
        if todo and now > todo[0][0]:
            _, is_open = todo.pop(0)
            door(is_open)
            word = "open" if is_open else "closed"
            print(f"{now:.0f} s  the door of the database is {word}")
        with suppress(httpx2.HTTPError):
            places = [f"{server.url}/health/{x}" for x in ("live", "ready")]
            both = [httpx2.get(place).status_code for place in places]
            if both != last:
                print("     live {}, ready {}".format(*both), flush=True)
            last = both
        time.sleep(0.1)
` }, lenh: 'uv run close_the_door.py' }),
    p('The process has lived through it and needed no restart: `pool_pre_ping` (Lesson 4.1) throws away the dead lines. If the one who restarts asked `/health/ready`, he would have killed a healthy app, and again after the next start, and all your servers at the same time. A database that is out for three seconds becomes an outage of minutes that way.', 'Tiến trình sống qua chuyện đó mà không cần bật lại: `pool_pre_ping` (Bài 4.1) vứt các đường dây đã chết. Nếu người bật lại mà hỏi `/health/ready` thì anh ta đã giết một ứng dụng khoẻ mạnh, bật lên rồi lại giết, và giết mọi máy chủ của bạn cùng lúc. Cơ sở dữ liệu nghỉ ba giây thế là thành web sập mấy phút.'),
    bay(['the box has no curl', 'trong hộp không có curl'], 'The slim image has neither `curl` nor `wget`. A health check with `curl` therefore fails for ever, and your container counts as “unhealthy” although everything is in order. Python is there: the line in Lesson 10.4 uses `urllib.request`, which raises an error, so ends with exit code 1, on everything from 400 up.', 'Ảnh slim không có cả `curl` lẫn `wget`. Vì vậy phép kiểm bằng `curl` sẽ hỏng mãi mãi, và container bị coi là “unhealthy” dù mọi thứ đều ổn. Python thì có: dòng lệnh ở Bài 10.4 dùng `urllib.request`, gặp mã từ 400 trở lên là nó báo lỗi, tức kết thúc với mã thoát 1.'),
    kexau('`/health` needs no login, so he asks there first. Some answer kindly: `{"db": "connection to 10.0.0.5 failed: password authentication failed for user api"}`. Now he knows the address, the user and the kind of database. And because each `/health/ready` takes a line to the database, he asks a thousand times per second.\nDefence: say only `ready` or `not ready` to the outside, and write the reason in the log. Nginx does not let `/health/` through from the outside at all (Lesson 10.4); a watcher outside the house gets one harmless path. And remember the result for a second instead of asking anew each time, as in the exercise.', '`/health` không cần đăng nhập, nên hắn hỏi ở đó trước tiên. Có chỗ trả lời rất tử tế: `{"db": "connection to 10.0.0.5 failed: password authentication failed for user api"}`. Giờ hắn biết địa chỉ, tên người dùng và loại cơ sở dữ liệu. Và vì mỗi `/health/ready` tốn một đường dây tới cơ sở dữ liệu, hắn hỏi một giây nghìn lần.\nCách phòng: với bên ngoài chỉ nói `ready` hoặc `not ready`, lý do thì ghi vào nhật ký. Nginx không cho `/health/` lọt từ ngoài vào (Bài 10.4); người canh ở ngoài nhà được một đường vô hại. Và nhớ kết quả trong một giây thay vì lần nào cũng hỏi lại, như ở bài tự làm.'),
  ],
  lab: { phut: 45, viec: [
    ['Your app needs the database, Redis and the text message provider. Write `readiness.py` with `async def look(checks, seconds)`. `checks` is a dictionary from name to an `async` function without arguments. All run **at the same time**, each has at most `seconds`.', 'Ứng dụng của bạn cần cơ sở dữ liệu, Redis và nhà cung cấp tin nhắn. Viết `readiness.py` có `async def look(checks, seconds)`. `checks` là dictionary từ tên tới một hàm `async` không tham số. Tất cả chạy **cùng lúc**, mỗi cái được nhiều nhất `seconds` giây.'],
    ['The result is a dictionary from name to `"ok"`, `"failed"` (the function raised an error) or `"too slow"`. The text of an error is never in it.', 'Kết quả là dictionary từ tên tới `"ok"`, `"failed"` (hàm báo lỗi) hoặc `"too slow"`. Không bao giờ có chữ của lỗi trong đó.'],
    ['Then a class `Remembered(checks, seconds, keep)` with `async def ask(self)`: like `look`, but within `keep` seconds after an answer the same answer comes again without anybody being asked. If ten callers come at the same moment, the checks run only once.', 'Rồi viết lớp `Remembered(checks, seconds, keep)` có `async def ask(self)`: như `look`, nhưng trong vòng `keep` giây sau một câu trả lời thì trả lại đúng câu đó mà không hỏi ai. Mười người gọi cùng lúc thì các phép kiểm chỉ chạy một lần.'],
  ], dat: ['the output is as below; the three checks together take no longer than the slowest is allowed to.', 'kết quả đúng như bên dưới; ba phép kiểm cộng lại không lâu hơn mức cho phép của cái chậm nhất.'],
  giai: [chay({ id: '10-3-lab', o: '10-3-lab', tep: { 'readiness.py': `
import asyncio
import time
from collections.abc import Awaitable, Callable

Checks = dict[str, Callable[[], Awaitable[object]]]


async def one(check: Callable[[], Awaitable[object]], seconds: float) -> str:
    try:
        async with asyncio.timeout(seconds):
            await check()
    except TimeoutError:
        return "too slow"
    except Exception:  # ⟦the reason belongs in the log, not in the answer|||lý do thuộc về nhật ký, không thuộc câu trả lời⟧
        return "failed"
    return "ok"


async def look(checks: Checks, seconds: float) -> dict[str, str]:
    said = await asyncio.gather(*(one(check, seconds) for check in checks.values()))
    return dict(zip(checks, said, strict=True))


class Remembered:
    def __init__(self, checks: Checks, seconds: float, keep: float) -> None:
        self.checks, self.seconds, self.keep = checks, seconds, keep
        self.last: dict[str, str] = {}
        self.until = 0.0
        self.lock = asyncio.Lock()

    async def ask(self) -> dict[str, str]:
        async with self.lock:
            if time.monotonic() >= self.until:
                self.last = await look(self.checks, self.seconds)
                self.until = time.monotonic() + self.keep
            return self.last
`, 'try_it.py': `
#---
import asyncio
import time

from readiness import Remembered, look

asked = 0


async def database():
    global asked
    asked += 1
    await asyncio.sleep(0.1)


async def redis():
    raise ConnectionError("password of user api refused at 10.0.0.5")


async def messages():
    await asyncio.sleep(60)


async def main():
    checks = {"database": database, "redis": redis, "messages": messages}
    start = time.perf_counter()
    print(await look(checks, 0.5))
    print("under one second:", time.perf_counter() - start < 1)

    global asked
    asked = 0
    health = Remembered({"database": database}, 0.5, keep=0.3)
    await asyncio.gather(*(health.ask() for _ in range(10)))
    print("ten callers, asked", asked)
    await asyncio.sleep(0.4)
    print(await health.ask(), "asked", asked)


asyncio.run(main())
` }, lenh: 'uv run try_it.py' })] },
  tu: [['liveness', 'Is the process still there? No means: start it anew.', 'Tiến trình còn đó không? Không thì bật lại.', 'còn sống'], ['readiness', 'May it get requests now? No means: wait a little.', 'Giờ nhận yêu cầu được chưa? Chưa thì đợi một chút.', 'sẵn sàng'], ['fail fast', 'Stop at the start with a clear message instead of failing later.', 'Dừng ngay lúc khởi động kèm lời báo rõ, thay vì hỏng về sau.', 'hỏng sớm']],
  chot: [['Whoever forgets something lands in the strict mode, and the app says what is missing.', 'Ai quên gì thì rơi vào chế độ nghiêm, và ứng dụng nói rõ đang thiếu gì.'], ['Keys come in at the start, from variables or files, never with the image.', 'Khoá đi vào lúc khởi động, từ biến hoặc tệp, không bao giờ theo ảnh.'], ['`live` asks only about itself, `ready` also about the database.', '`live` chỉ hỏi về chính nó, `ready` hỏi cả cơ sở dữ liệu.']],
  nguon: [['Pydantic Settings', ['Order of the sources, and `secrets_dir`.', 'Thứ tự các nguồn, và `secrets_dir`.'], 'https://pydantic.dev/docs/validation/latest/concepts/pydantic_settings/'], ['Kubernetes: Probes', ['Where the two words come from.', 'Nơi hai từ này ra đời.'], 'https://kubernetes.io/docs/concepts/workloads/pods/probes/']],
  lien: [[['Deploy VPS 4.5', 'Deploy VPS 4.5'], ['Changing a key without logging everybody out.', 'Đổi khoá mà không đá mọi người ra.'], '/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat']],
});

const B4 = bai({
  so: '10.4', slug: 'fa-10-4-checkpoint-deploy', ten: ['Deploying to a VPS behind Nginx', 'Deploy lên VPS phía sau Nginx'],
  h2: ['Three boxes, one door to the street', 'Ba cái hộp, một cánh cửa ra đường'],
  moTa: 'Compose với FastAPI, PostgreSQL 18 và Nginx: thứ tự khởi động, mật khẩu bằng tệp, chỉ một cổng mở ra ngoài. Người không có Docker dựng cùng cách sắp xếp đó bằng một cổng giả. Đứng từ ngoài kiểm: địa chỉ thật của khách, dòng SSE có bị gom không, thân quá lớn, đường nào bị giấu. Khối Docker và Nginx chưa chạy ở máy soạn, có ghi rõ.',
  lead: ['A restaurant has a kitchen, a store room and one entrance. Guests never stand in the store room, and nobody carries their plate in through the kitchen window. That is what we build today: the database is the store room, FastAPI the kitchen, Nginx the entrance. Then you go outside, stand in the street like a guest and check what can be seen and touched from there.', 'Một quán ăn có bếp, có kho và có một cửa vào. Khách không bao giờ đứng trong kho, cũng không ai chuyền đĩa qua cửa sổ bếp. Hôm nay ta dựng đúng như thế: cơ sở dữ liệu là kho, FastAPI là bếp, Nginx là cửa vào. Rồi bạn ra ngoài, đứng ngoài đường như một người khách, và kiểm xem từ đó nhìn thấy gì, chạm được vào gì.'],
  khoi: [
    h('1. The kitchen', '1. Căn bếp'),
    hinh(`
   the street         │          inside, nobody else gets in
                      │
  guest ── 80/443 ──▶ web ──── 8000 ───▶ api ──── 5432 ───▶ db
                    Nginx              FastAPI          PostgreSQL
                  HTTPS, 1 MB,        no door to        no door to
                  writes the          the street        the street
                  guest's address
`, `
   ngoài phố          │          bên trong, không ai khác vào được
                      │
  khách ── 80/443 ──▶ web ──── 8000 ───▶ api ──── 5432 ───▶ db
                    Nginx              FastAPI          PostgreSQL
                  HTTPS, 1 MB,       không có cửa      không có cửa
                  tự ghi địa         ra phố            ra phố
                  chỉ của khách
`),
    p('A small app with everything that likes to break behind a proxy: a question to the database, the address of the caller, and two streams. `/v1/ticks` uses `EventSourceResponse` (Lesson 7.2), `/v1/ticks-by-hand` was written with `StreamingResponse`, as in many older instructions. The two streams side by side; the whole file comes in part 4.', 'Một ứng dụng nhỏ có đủ các thứ hay hỏng khi đứng sau proxy: một câu hỏi tới cơ sở dữ liệu, địa chỉ của người gọi, và hai dòng chảy. `/v1/ticks` dùng `EventSourceResponse` (Bài 7.2), còn `/v1/ticks-by-hand` viết bằng `StreamingResponse`, như trong nhiều bài hướng dẫn cũ. Đây là hai dòng chảy đặt cạnh nhau; cả tệp thì ở mục 4.'),
    ma('python', MAIN_PY.slice(MAIN_PY.indexOf('@app.get("/v1/ticks"'))),
    h('2. The three boxes, with Docker', '2. Ba cái hộp, bằng Docker'),
    ma('yaml', `
services:
  db:
    image: postgres:18-trixie
    environment:
      POSTGRES_USER: api
      POSTGRES_DB: tradon
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]
    volumes: ["pg:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "api", "-d", "tradon"]
      interval: 5s
      retries: 10
    restart: unless-stopped

  api:
    build: .
    environment:
      TRADON_DB: postgresql+psycopg://api@db/tradon
      TRADON_DB_PASSWORD_FILE: /run/secrets/db_password
      FORWARDED_ALLOW_IPS: "*"
    secrets: [db_password]
    depends_on:
      db: { condition: service_healthy }
    healthcheck:
      test:
        - CMD
        - python
        - -c
        - import urllib.request as r; r.urlopen("http://127.0.0.1:8000/health/live", timeout=2)
      interval: 10s
      start_period: 20s
    stop_grace_period: 30s
    restart: unless-stopped

  web:
    image: nginx:1.30-alpine
    ports: ["80:80"]
    volumes: ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on:
      api: { condition: service_healthy }
    restart: unless-stopped

secrets:
  db_password: { file: ./db_password.txt }
volumes:
  pg:
`, 'compose.yaml'),
    ma('nginx', `
server {
    listen 80;
    server_name tradon.example;
    client_max_body_size 1m;

    location /health/ { return 404; }

    location / {
        proxy_pass http://api:8000;
        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
`, 'nginx.conf'),
    ul(['**One `ports:` only**, at `web`. The other two can be reached from the other boxes under their names (`db`, `api`), from outside not at all.', '**Chỉ một chỗ có `ports:`**, ở `web`. Hai hộp kia thì các hộp khác gọi được bằng tên (`db`, `api`), từ ngoài thì hoàn toàn không.'],
      ['**`condition: service_healthy`**: without it, the app starts while PostgreSQL is still making its first files, and dies.', '**`condition: service_healthy`**: thiếu nó thì ứng dụng khởi động trong lúc PostgreSQL còn đang tạo những tệp đầu tiên, và chết.'],
      ['**`/var/lib/postgresql`** is the right place for the volume since PostgreSQL 18. Older instructions say `/var/lib/postgresql/data`.', '**`/var/lib/postgresql`** là chỗ đúng để gắn volume kể từ PostgreSQL 18. Bài hướng dẫn cũ ghi `/var/lib/postgresql/data`.'],
      ['**`FORWARDED_ALLOW_IPS: "*"`**, which Lesson 10.1 warned about, is allowed here for one reason: nobody but Nginx reaches the box. If you ever add `ports:` to `api`, this line becomes a hole.', '**`FORWARDED_ALLOW_IPS: "*"`**, thứ Bài 10.1 đã cảnh báo, ở đây được phép vì một lý do duy nhất: ngoài Nginx không ai chạm được vào hộp. Lỡ có ngày bạn thêm `ports:` cho `api` thì dòng này thành lỗ hổng.'],
      ['**`proxy_read_timeout 60s`** ends a stream in which nothing has come for 60 seconds. That is what the little sign of life every 15 seconds was for (Lesson 7.2).', '**`proxy_read_timeout 60s`** cắt một dòng chảy đã 60 giây không có gì. Dấu hiệu sống nho nhỏ mỗi 15 giây (Bài 7.2) là để dành cho chuyện này.']),
    o('**Not run here.** No Docker is running on this machine. `docker compose config` has accepted `compose.yaml` (that checks the spelling, not the behaviour); `nginx.conf` has not been loaded by any Nginx. With Docker you put a password into `db_password.txt`, type `docker compose up --build`, and the program of part 4 then asks `http://127.0.0.1` instead of port 8080. For a real domain with HTTPS go on to [Deploy VPS 12.1 and 12.2](/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls).', '**Chưa chạy ở đây.** Máy này không có Docker đang chạy. `docker compose config` đã nhận `compose.yaml` (lệnh đó kiểm cách viết, không kiểm cách chạy); còn `nginx.conf` thì chưa Nginx nào nạp thử. Có Docker thì bạn ghi một mật khẩu vào `db_password.txt`, gõ `docker compose up --build`, rồi cho chương trình ở mục 4 hỏi `http://127.0.0.1` thay vì cổng 8080. Muốn tên miền thật có HTTPS thì đi tiếp tới [Deploy VPS 12.1 và 12.2](/courses/deploy-vps/learn?lessonSlug=deploy-12-2-reverse-proxy-tls).', 'warn'),
    h('3. The same arrangement without Docker', '3. Cùng cách sắp xếp, không cần Docker'),
    p('In your project folder there is `gate.py`: a pretend Nginx in about 100 lines. It listens at 8080, passes everything on to 8000, and has the same habits as the real one in the four points that matter here: it writes the address of the guest itself, it refuses bodies over 1 MB, it hides `/health/`, and it **collects an answer before it passes it on**. `stack.py` starts both, with one Ctrl+C for all. Both files are in part 4.', 'Trong thư mục dự án có `gate.py`: một Nginx giả chừng 100 dòng. Nó nghe ở 8080, chuyển mọi thứ tới 8000, và có cùng thói quen với bản thật ở bốn điểm quan trọng ở đây: tự ghi địa chỉ của khách, từ chối phần thân quá 1 MB, giấu `/health/`, và **gom câu trả lời rồi mới chuyển tiếp**. `stack.py` bật cả hai, một lần Ctrl+C tắt tất. Cả hai tệp ở mục 4.'),
    h('4. Standing in the street', '4. Đứng ngoài đường nhìn vào'),
    chay({ id: '10-4-ngoai', o: '10-4-stack', motLan: true, co: ['pg.py', 'stock.py', 'world.py', 'serve.py', 'gate.py'], nen: { lenh: 'python stack.py', cong: 8080 }, cuaSo: 'uv run stack.py', tep: { 'main.py': MAIN_PY, 'stack.py': STACK, 'street.py': `
import time

import httpx2

GATE, KITCHEN = "http://127.0.0.1:8080", "http://127.0.0.1:8000"
LIE = {"X-Forwarded-For": "203.0.113.9"}


def arrivals(path: str) -> str:
    """⟦when did the pieces come?|||các mẩu tới lúc nào?⟧"""
    start, times = time.perf_counter(), []
    with httpx2.stream("GET", GATE + path, timeout=30) as answer:
        for _ in (line for line in answer.iter_lines() if line.startswith("data")):
            times.append(f"{time.perf_counter() - start:.1f}")
    return ", ".join(times) + " s"


print("a parcel        ", httpx2.get(GATE + "/v1/parcels/SM-2001").json())
print("/health/ready   ", httpx2.get(GATE + "/health/ready").status_code)
big = httpx2.post(GATE + "/v1/echo", content=b"x" * 2_000_000)
print("2 MB            ", big.status_code)
print("ticks           ", arrivals("/v1/ticks"))
print("ticks by hand   ", arrivals("/v1/ticks-by-hand"))
print("I lie, gate     ", httpx2.get(GATE + "/v1/me", headers=LIE).json())
print("I lie, kitchen  ", httpx2.get(KITCHEN + "/v1/me", headers=LIE).json())
` }, lenh: 'uv run street.py' }),
    ul(['**The ticks by hand** come all at once, at the end. On your own computer without a gate they came one by one; this is the most frequent surprise on the first day of a chat. `EventSourceResponse` writes the header `X-Accel-Buffering: no` for you. If you stream by hand, write it yourself.', '**Các tick viết tay** tới cùng một lúc, ở cuối. Trên máy bạn không có cổng thì chúng tới từng cái một; đây là chuyện bất ngờ hay gặp nhất trong ngày đầu của một ứng dụng chat. `EventSourceResponse` tự ghi header `X-Accel-Buffering: no` cho bạn. Tự stream bằng tay thì phải tự ghi.'],
      ['**The lie** is worth nothing at the gate, because the gate writes the address itself. The kitchen believes it: it trusts everything that comes from `127.0.0.1`. That is why nobody from outside may get to port 8000.', '**Lời nói dối** ở cổng thì vô dụng, vì cổng tự ghi địa chỉ. Căn bếp thì tin: nó tin mọi thứ đến từ `127.0.0.1`. Vì vậy không ai từ ngoài được phép tới cổng 8000.']),
    p('If your guests all have the same address behind the real Nginx, something like `172.18.0.4`, then the app does not trust the gate: `FORWARDED_ALLOW_IPS` is missing. Your limit per address (Lesson 8.4) then throws everybody out together.', 'Đứng sau Nginx thật mà mọi khách đều cùng một địa chỉ, kiểu `172.18.0.4`, thì ứng dụng chưa tin cái cổng: thiếu `FORWARDED_ALLOW_IPS`. Khi đó giới hạn theo địa chỉ (Bài 8.4) sẽ đuổi tất cả mọi người cùng lúc.'),
    bay(['502 or 504 or 503?', '502, 504 hay 503?'], '**502**: the gate knocked and nobody opened, or the kitchen dropped dead in the middle; look into the log of the app. **504**: somebody opened but did not come back in time; look for the slow query. **503**: somebody says “not now” on purpose. And a **413** from the gate never reaches your app, so your neat JSON for errors does not apply to it, and it is not in the log of the app either.', '**502**: cổng gõ cửa mà không ai mở, hoặc bếp lăn ra giữa chừng; xem nhật ký của ứng dụng. **504**: có người mở nhưng mãi không quay lại; tìm câu truy vấn chậm. **503**: có người cố ý nói “lúc này thì chưa”. Còn **413** do cổng trả thì không bao giờ tới ứng dụng của bạn, nên khuôn JSON báo lỗi gọn gàng của bạn không áp dụng cho nó, và nhật ký ứng dụng cũng không có nó.'),
    kexau('He scans your server for open ports, that takes a few seconds: 80 and 443 are fine, but there stands 5432 too. Somebody had written `ports: ["5432:5432"]` at `db`, in order to look into the tables from his own computer. Docker opens this port past your firewall: `ufw` says “closed”, and it is open ([Deploy VPS 12.3](/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet)). From then on he tries passwords, night after night.\nDefence: no `ports:` at the database. If you have to look inside: `docker compose exec db psql -U api tradon`. If it has to be a program on your own computer: `ports: ["127.0.0.1:5432:5432"]`, which only the server itself can reach, and an SSH tunnel to it. After every change look at the server from **another** computer.', 'Hắn quét các cổng đang mở trên máy chủ của bạn, mất vài giây: 80 và 443 thì ổn, nhưng còn có cả 5432. Có người đã ghi `ports: ["5432:5432"]` ở `db`, để ngồi ở máy mình mà xem bảng. Docker mở cổng này vòng qua tường lửa của bạn: `ufw` báo “đóng”, mà nó vẫn mở ([Deploy VPS 12.3](/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet)). Từ đó đêm nào hắn cũng thử mật khẩu.\nCách phòng: cơ sở dữ liệu không có `ports:`. Cần xem bên trong thì: `docker compose exec db psql -U api tradon`. Nhất định phải dùng chương trình ở máy mình thì ghi `ports: ["127.0.0.1:5432:5432"]`, cổng ấy chỉ chính máy chủ gọi được, rồi đi vào bằng một đường hầm SSH. Sau mỗi thay đổi, hãy nhìn máy chủ từ **một máy khác**.'),
  ],
  lab: { phut: 60, viec: [
    ['Turn the look from the street into a program that a deployment can ask. Write `smoke.py` with `smoke(url) -> list[str]`: the list of what is wrong, empty if all is well. Stop the first terminal beforehand: the test below starts everything itself.', 'Biến cái nhìn từ ngoài đường thành một chương trình để lúc đưa bản mới lên thì hỏi. Viết `smoke.py` có `smoke(url) -> list[str]`: danh sách những gì sai, mọi thứ ổn thì trống. Tắt cửa sổ thứ nhất trước đã: bài thử bên dưới tự bật mọi thứ.'],
    ['In this order: `no parcels` (`/v1/parcels/SM-2001` does not answer 200), `health is open` (`/health/ready` answers 200), `big body let in` (2 MB to `/v1/echo` do not give 413), `stream held back` (`/v1/ticks`: less than 0.4 s between the first and the last `data` line), `believes a lie` (`/v1/me` with an invented `X-Forwarded-For` repeats this address).', 'Theo thứ tự: `no parcels` (`/v1/parcels/SM-2001` không trả 200), `health is open` (`/health/ready` trả 200), `big body let in` (2 MB gửi tới `/v1/echo` mà không ra 413), `stream held back` (`/v1/ticks`: từ dòng `data` đầu tới dòng `data` cuối chưa đầy 0,4 giây), `believes a lie` (`/v1/me` với một `X-Forwarded-For` bịa thì lặp lại địa chỉ đó).'],
    ['If nobody answers at all, the only entry is `nobody there`. If your file is started as a program, it prints the list for the address given, and ends with exit code 1 if something is wrong.', 'Nếu không ai trả lời cả thì mục duy nhất là `nobody there`. Khi tệp được chạy như một chương trình thì nó in danh sách cho địa chỉ được đưa vào, và kết thúc bằng mã thoát 1 nếu có gì sai.'],
    ['With Docker: bring up the three boxes and let `smoke.py` look at `http://127.0.0.1`. Write down which entries appear and why.', 'Có Docker thì: dựng ba cái hộp lên và cho `smoke.py` nhìn vào `http://127.0.0.1`. Ghi lại mục nào hiện ra và vì sao.'],
  ], dat: ['the gate is clean, the kitchen on its own has three entries, and an empty street says `nobody there`.', 'cổng thì sạch, riêng căn bếp có ba mục, còn phố vắng thì báo `nobody there`.'],
  giai: [chay({ id: '10-4-lab', o: '10-4-stack', co: ['pg.py', 'stock.py', 'world.py', 'serve.py', 'gate.py'], tep: { 'smoke.py': `
import sys
import time

import httpx2


def stream_time(web: httpx2.Client) -> float:
    times = []
    with web.stream("GET", "/v1/ticks") as answer:
        for line in answer.iter_lines():
            if line.startswith("data"):
                times.append(time.perf_counter())
    return times[-1] - times[0] if times else 0


def smoke(url: str) -> list[str]:
    lie = "203.0.113.9"
    with httpx2.Client(base_url=url, timeout=20) as web:
        try:
            parcel = web.get("/v1/parcels/SM-2001")
        except httpx2.ConnectError:
            return ["nobody there"]
        big = web.post("/v1/echo", content=b"x" * 2_000_000)
        me = web.get("/v1/me", headers={"X-Forwarded-For": lie})
        found = {
            "no parcels": parcel.status_code != 200,
            "health is open": web.get("/health/ready").status_code == 200,
            "big body let in": big.status_code != 413,
            "stream held back": stream_time(web) < 0.4,
            "believes a lie": lie in me.text,
        }
    return [name for name, wrong in found.items() if wrong]


if __name__ == "__main__":
    wrong = smoke(sys.argv[1])
    print(*wrong or ["all is well"], sep="\\n")
    sys.exit(bool(wrong))
`, 'try_it.py': `
#---
import subprocess
import sys

from smoke import smoke
from stack import stack

GATE, KITCHEN = "http://127.0.0.1:8080", "http://127.0.0.1:8000"
with stack():
    print("gate:   ", smoke(GATE))
    print("kitchen:", smoke(KITCHEN))
print("street: ", smoke(GATE))
print("exit code", subprocess.run([sys.executable, "smoke.py", GATE]).returncode)
` }, lenh: 'uv run try_it.py' })] },
  tu: [['reverse proxy', 'The program at the entrance: takes requests and passes them on inside.', 'Chương trình ở cửa vào: nhận yêu cầu rồi chuyển vào trong.', 'cổng phía trước'], ['upstream', 'What stands behind the proxy.', 'Thứ đứng sau proxy.'], ['buffering', 'Collecting an answer before sending it on.', 'Gom câu trả lời rồi mới gửi tiếp.', 'gom đệm'], ['smoke test', 'A few quick checks after a deployment: does it smoke?', 'Vài phép kiểm nhanh sau khi đưa bản mới lên: có bốc khói không?', 'thử khói']],
  chot: [['One entrance; the database and the app have no door to the street.', 'Một cửa vào; cơ sở dữ liệu và ứng dụng không có cửa ra đường.'], ['Behind a proxy three things change: address, buffering, size limit.', 'Đứng sau proxy thì ba thứ đổi: địa chỉ, chuyện gom đệm, trần kích thước.'], ['Check from the street, not from the kitchen.', 'Kiểm từ ngoài đường, đừng kiểm từ trong bếp.']],
  nguon: [['Compose: startup order', ['`depends_on` with conditions.', '`depends_on` kèm điều kiện.'], 'https://docs.docker.com/compose/how-tos/startup-order/'], ['Nginx: proxy module', ['Buffering, headers and times, from the source.', 'Gom đệm, header và các khoảng thời gian, từ trang gốc.'], 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html'], ['FastAPI: Behind a Proxy', ['Which headers are trusted, and from whom.', 'Header nào được tin, và tin ai.'], `${DOC}/advanced/behind-a-proxy/`]],
  lien: [[['Nginx 3.3', 'Nginx 3.3'], ['Buffering, tried out with the real Nginx.', 'Gom đệm, thử với Nginx thật.'], '/courses/nginx/learn?lessonSlug=nginx-3-3-dem-va-luong-chay'], [['Docker 9.3', 'Docker 9.3'], ['`depends_on` and health checks, run for real.', '`depends_on` và kiểm sức khoẻ, có chạy thật.'], '/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong']],
});

export default [B3, B4];
