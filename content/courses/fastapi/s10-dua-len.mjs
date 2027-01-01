/** Chương 10, Bài 10.1 và 10.2: worker, Dockerfile. Chạy thật (30/12/2026): Uvicorn 0.58.0, Gunicorn 27.0.1, uv 0.14.0. Khối Docker CHƯA chạy (máy soạn không có Docker): ghi thẳng trên trang. */
import { bai, h, p, ul, ol, bang, bay, kexau, ma, chay, o, hinh } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const B1 = bai({
  so: '10.1', slug: 'fa-10-1-uvicorn-gunicorn', ten: ['Uvicorn workers vs Gunicorn + Uvicorn', 'Uvicorn nhiều worker vs Gunicorn + Uvicorn'],
  h2: ['One cook, four cooks, and who looks after them', 'Một đầu bếp, bốn đầu bếp, và ai trông họ'],
  moTa: 'fastapi dev khác lệnh chạy thật ở đâu. Một tiến trình so với bốn: việc tính toán, số nhân viên thật sự làm, và chuyện gì xảy ra khi một worker chết. Gunicorn ngày nay còn cần không. Bao nhiêu worker, và phép nhân với số kết nối cơ sở dữ liệu.',
  lead: ['Up to now one cook stood in your kitchen, and you stood beside him all the time. If something burned, you saw it and started again. On a real server nobody stands there. At three at night the cook drops dead, and until you wake up every customer finds a locked door. Today you put several cooks into the kitchen, and somebody at the door who counts them.', 'Tới giờ, trong bếp của bạn có một đầu bếp, và bạn đứng cạnh ông ấy suốt. Có gì cháy là bạn thấy rồi bật lại. Trên máy chủ thật thì chẳng ai đứng đó. Ba giờ sáng đầu bếp lăn ra, và tới lúc bạn thức dậy, khách nào đến cũng gặp cửa khoá. Hôm nay bạn đưa vài đầu bếp vào bếp, và cử một người đứng ở cửa để đếm họ.'],
  khoi: [
    h('1. The command for work', '1. Lệnh dùng khi làm thật'),
    bang(['', '`fastapi dev`', '`fastapi run`', '`uvicorn main:app`'],
      [['restarts when a file changes', 'tệp đổi là tự bật lại'], ['yes', 'có'], ['no', 'không'], ['no', 'không']],
      [['listens at', 'nghe ở'], ['`127.0.0.1`, only this computer', '`127.0.0.1`, chỉ máy này'], ['`0.0.0.0`, the whole network', '`0.0.0.0`, cả mạng'], ['`127.0.0.1`, unless you say `--host`', '`127.0.0.1`, trừ khi ghi `--host`']],
      [['more than one process', 'nhiều hơn một tiến trình'], ['no', 'không'], '`--workers 4`', '`--workers 4`']),
    p('All three start Uvicorn. Behind a proxy on the same machine, the third one is the safest beginning: nobody from outside gets to port 8000 directly.', 'Cả ba đều bật Uvicorn. Đứng sau một proxy trên cùng máy thì lệnh thứ ba là khởi đầu an toàn nhất: không ai từ ngoài chạm thẳng được vào cổng 8000.'),
    h('2. Four times the hands', '2. Gấp bốn số tay'),
    hinh(`
              ┌── parent ──┐      asks its children all the time: still alive?
              │  no guests │
              └─────┬──────┘
     ┌─────────┬────┴────┬─────────┐
  worker 1  worker 2  worker 3  worker 4      each with a Python of its own,
     └─────────┴────┬────┴─────────┘          a pool of its own, a memory of its own
              one port, 8000
`, `
              ┌─ tiến trình cha ─┐   luôn hỏi các con: còn sống không?
              │ không tiếp khách │
              └────────┬─────────┘
     ┌─────────┬───────┴─┬─────────┐
  worker 1  worker 2  worker 3  worker 4      mỗi cái một Python riêng,
     └─────────┴────┬────┴─────────┘          pool riêng, bộ nhớ riêng
             một cổng, 8000
`),
    p('`/think` computes for 0.3 seconds, `/who` says which process has answered, and `/die` drops dead without a word, as after a mistake in a C library or when memory runs out. `crew.py` starts the app twice, with one process and with four, using the ready-made `serve.py`:', '`/think` tính toán mất 0,3 giây, `/who` cho biết tiến trình nào đã trả lời, còn `/die` lăn ra chết không một lời, giống khi một thư viện C gặp lỗi hoặc khi hết bộ nhớ. `crew.py` bật ứng dụng hai lần, với một tiến trình rồi với bốn, nhờ `serve.py` cho sẵn:'),
    chay({ id: '10-1-doi', o: '10-1-crew', motLan: true, co: ['serve.py'], tep: { 'main.py': `
import os
import time

from fastapi import FastAPI

app = FastAPI()


@app.get("/think")
def think() -> int:
    end = time.thread_time() + 0.3  # ⟦0.3 s of pure computing|||0,3 giây chỉ tính toán⟧
    while time.thread_time() < end:
        pass
    return os.getpid()


@app.get("/who")
def who() -> int:
    return os.getpid()


@app.get("/die")
def die():
    os._exit(1)
`, 'crew.py': `
import time
from concurrent.futures import ThreadPoolExecutor

import httpx2

from serve import serving


def count_cooks(url: str, number: int) -> set[int]:
    seen, end = set(), time.monotonic() + 10
    while len(seen) < number and time.monotonic() < end:
        seen.add(httpx2.get(url + "/who").json())
    return seen


for workers in ("1", "4"):
    with serving("main:app", "--workers", workers) as server:
        time.sleep(2)  # ⟦until all of them have arrived|||chờ mọi người tới đủ⟧
        ask = lambda path: httpx2.get(server.url + path, timeout=60).json()
        start = time.perf_counter()
        with ThreadPoolExecutor(8) as crowd:
            cooks = set(crowd.map(ask, ["/think"] * 8))
        took = time.perf_counter() - start
        print(f"{workers} worker(s): 8 guests, {took:.1f} s, {len(cooks)} cooks")

        before = count_cooks(server.url, int(workers))
        try:
            ask("/die")
        except httpx2.RemoteProtocolError:
            print("   one cook has dropped dead")
        turned_away = 0
        for _ in range(100):
            try:
                ask("/who")
            except httpx2.HTTPError:
                turned_away += 1
            time.sleep(0.03)
        print(f"   of the next 100 guests, {turned_away} were turned away")
        if turned_away < 100:
            now = count_cooks(server.url, int(workers))
            print(f"   cooks now: {len(now)}, new among them: {len(now - before)}")
` }, lenh: 'uv run crew.py' }),
    ul(['**Computing** profits from more processes, because each one has a Python of its own (Lesson 1.6). Waiting for the database does not need them: a single `async` process can wait for hundreds.', '**Việc tính toán** được lợi khi có thêm tiến trình, vì mỗi tiến trình có một Python riêng (Bài 1.6). Chờ cơ sở dữ liệu thì không cần: một tiến trình `async` chờ hộ được hàng trăm người.'],
      ['**Dying** is the second reason. With `--workers` a **parent process** stands at the door. It asks its children again and again whether they are still alive, and replaces the dead. With one process there is no parent: dead is dead.', '**Chuyện chết** là lý do thứ hai. Có `--workers` thì có một **tiến trình cha** đứng ở cửa. Nó liên tục hỏi các con xem còn sống không, và thay người đã chết. Chỉ một tiến trình thì không có cha: chết là hết.'],
      ['**And who watches the parent?** The operating system: `systemd` with `Restart=always` ([Deploy VPS 3.4](/courses/deploy-vps/learn?lessonSlug=deploy-3-4-trinh-quan-ly-dich-vu)), or Docker with `restart: unless-stopped`. One of the two must be there, also with only one worker.', '**Vậy ai trông tiến trình cha?** Hệ điều hành: `systemd` với `Restart=always` ([Deploy VPS 3.4](/courses/deploy-vps/learn?lessonSlug=deploy-3-4-trinh-quan-ly-dich-vu)), hoặc Docker với `restart: unless-stopped`. Phải có một trong hai, kể cả khi chỉ có một worker.']),
    h('3. And Gunicorn?', '3. Còn Gunicorn?'),
    p('In older instructions you read `gunicorn -k uvicorn.workers.UvicornWorker`. Uvicorn could not replace dead children in those days, so Gunicorn did it. Today Uvicorn does that itself, and `uvicorn.workers` is deprecated. If your company uses Gunicorn (many settings, a team that knows it), it has had an ASGI worker of its own for a while:', 'Trong các bài hướng dẫn cũ, bạn sẽ gặp `gunicorn -k uvicorn.workers.UvicornWorker`. Hồi đó Uvicorn chưa biết thay tiến trình con đã chết, nên Gunicorn làm hộ. Nay Uvicorn tự làm được, và `uvicorn.workers` đã bị đánh dấu là lỗi thời. Nếu công ty bạn dùng Gunicorn (nhiều tuỳ chỉnh, cả đội đã quen) thì từ lâu nó đã có loại worker ASGI của riêng mình:'),
    chay({ id: '10-1-gu', o: '10-1-crew', nen: { lenh: 'python -m gunicorn main:app -k asgi -w 2 -b 127.0.0.1:8000 --log-level warning', cong: 8000 }, cuaSo: 'uv run --group serve gunicorn main:app -k asgi -w 2 -b 127.0.0.1:8000', tep: { 'cooks.py': `
import httpx2

cooks = set()
for _ in range(2000):  # ⟦the kernel hands out the guests, not always fairly|||hệ điều hành chia khách, không phải lúc nào cũng đều⟧
    answer = httpx2.get("http://127.0.0.1:8000/who")
    cooks.add(answer.json())
    if len(cooks) == 2:
        break
print(answer.status_code, answer.headers["server"])
print(len(cooks), "different processes")
` }, lenh: 'uv run cooks.py' }),
    p('For a new project: Uvicorn alone. (Gunicorn does not run on Windows.)', 'Dự án mới thì: chỉ Uvicorn là đủ. (Gunicorn không chạy trên Windows.)'),
    h('4. How many?', '4. Bao nhiêu là vừa?'),
    ul(['**Begin with the number of processor cores**, and measure (Chapter 13). More than that only makes them stand in each other’s way.', '**Bắt đầu bằng số nhân của bộ xử lý**, rồi đo (Chương 13). Nhiều hơn thì chỉ giẫm chân nhau.'],
      ['**Memory:** each worker loads everything once more. If one needs 200 MB and the server has 1 GB, four do not fit beside the database.', '**Bộ nhớ:** mỗi worker nạp lại mọi thứ một lần. Một worker cần 200 MB mà máy chủ có 1 GB thì bốn worker không ở chung nổi với cơ sở dữ liệu.'],
      ['**Database:** the connections multiply (Lesson 4.1). 4 workers with `pool_size=10, max_overflow=10` are up to 80, and PostgreSQL allows 100 for everybody.', '**Cơ sở dữ liệu:** số kết nối nhân lên (Bài 4.1). 4 worker với `pool_size=10, max_overflow=10` là tới 80, mà PostgreSQL cho tất cả mọi người có 100.'],
      ['**Everything that lies in a dictionary** exists once per worker: counters, tickets, limits, listeners (Lessons 6.3, 7.5, 8.4). And what starts in the `lifespan` starts that many times, the seven o’clock mail too.', '**Mọi thứ nằm trong dictionary** thì mỗi worker có một bản: bộ đếm, phiếu, giới hạn, người nghe (Bài 6.3, 7.5, 8.4). Và thứ gì bật trong `lifespan` thì bật đúng ngần ấy lần, lá thư bảy giờ sáng cũng vậy.'],
      ['**In Kubernetes** one normally takes one worker per container and more containers instead; then Kubernetes does the counting.', '**Trong Kubernetes** người ta thường để mỗi container một worker rồi tăng số container; khi đó Kubernetes lo phần đếm.']),
    bay(['the worker that is alive and does nothing', 'worker còn sống mà không làm gì'], 'A process can also hang: an endless loop in an `async def`, a lock that nobody releases. Nobody has died, so a simple watcher is satisfied. Uvicorn’s parent asks its children for a sign of life and replaces those who are silent for 5 seconds (`--timeout-worker-healthcheck`); but the sign comes from a thread of its own and says nothing about whether your event loop still turns. So let somebody from outside ask `/health` as well (Lesson 10.3).', 'Tiến trình còn có thể bị treo: một vòng lặp vô tận trong `async def`, một ổ khoá không ai nhả. Chẳng ai chết cả, nên người canh đơn giản thì hài lòng. Tiến trình cha của Uvicorn hỏi các con một dấu hiệu sống và thay những đứa im quá 5 giây (`--timeout-worker-healthcheck`); nhưng dấu hiệu đó do một thread riêng trả lời, không nói gì về việc event loop của bạn còn quay hay không. Vậy hãy để cả một người bên ngoài hỏi `/health` nữa (Bài 10.3).'),
    kexau('He finds your address, tries the ports, and port 8000 answers: the app itself, next to Nginx instead of behind it. Somebody had written `--host 0.0.0.0`, because “otherwise it was not reachable”. Now nothing that Nginx does for you counts any more: no HTTPS, no size limit, no limit per address. And if `--forwarded-allow-ips "*"` stands there too, he writes any sender he likes into `X-Forwarded-For`, and each login attempt comes from a “new” customer.\nDefence: Nginx on the same machine means `--host 127.0.0.1`. In Docker, publish only the port of Nginx. Check from **another** computer: `curl http://your-address:8000/` must not get through.', 'Hắn tìm ra địa chỉ của bạn, thử các cổng, và cổng 8000 trả lời: chính ứng dụng, nằm cạnh Nginx chứ không phải sau Nginx. Có người đã ghi `--host 0.0.0.0`, vì “không thì không vào được”. Giờ mọi thứ Nginx làm cho bạn đều không còn tính: không HTTPS, không giới hạn cỡ, không giới hạn theo địa chỉ. Nếu còn thêm `--forwarded-allow-ips "*"` thì hắn ghi người gửi nào tuỳ thích vào `X-Forwarded-For`, và lần thử đăng nhập nào cũng đến từ một khách “mới”.\nCách phòng: Nginx cùng máy thì dùng `--host 127.0.0.1`. Trong Docker thì chỉ mở cổng của Nginx. Kiểm từ **một máy khác**: `curl http://dia-chi-cua-ban:8000/` phải không vào được.'),
  ],
  lab: { phut: 45, viec: [
    ['The person at the door, built by yourself, so that you know what happens inside. Write `door.py` with a function `keep_open(commands, seconds)`: it starts a program for each entry of the list, looks five times per second whether each one is still alive, and starts a dead one again. After `seconds` it stops all of them politely and returns how many new starts there were.', 'Người đứng cửa, do bạn tự dựng, để biết bên trong xảy ra chuyện gì. Viết `door.py` có hàm `keep_open(commands, seconds)`: với mỗi mục trong danh sách nó bật một chương trình, mỗi giây nhìn năm lần xem từng cái còn sống không, cái nào chết thì bật lại. Sau `seconds` giây, nó tắt tất cả một cách lịch sự và trả về số lần đã bật lại.'],
    ['`subprocess.Popen(command)` starts, `.poll()` is `None` as long as the program lives, `.terminate()` asks it to stop, `.wait()` waits for it.', '`subprocess.Popen(command)` để bật, `.poll()` là `None` chừng nào chương trình còn sống, `.terminate()` nhờ nó dừng, `.wait()` chờ nó.'],
    ['One program in the test dies at once, every time. If you start it again immediately, forever, that costs a whole processor core. After three deaths within the run, give up on this one and print `giving up on program 2` (counted from 0).', 'Trong bài thử có một chương trình lần nào cũng chết ngay. Bật lại liên tục, mãi mãi, thì mất trọn một nhân xử lý. Sau ba lần chết trong lượt chạy, hãy bỏ cuộc với cái đó và in `giving up on program 2` (đếm từ 0).'],
  ], dat: ['the output is as below, and no program is left over afterwards.', 'kết quả đúng như bên dưới, và sau đó không còn chương trình nào sót lại.'],
  giai: [chay({ id: '10-1-lab', o: '10-1-door', tep: { 'door.py': `
import subprocess
import time


def keep_open(commands: list[list[str]], seconds: float) -> int:
    programs = [subprocess.Popen(command) for command in commands]
    deaths = [0] * len(commands)
    starts = 0
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        for number, program in enumerate(programs):
            if program is None or program.poll() is None:
                continue
            deaths[number] += 1
            if deaths[number] == 3:
                print(f"giving up on program {number}", flush=True)
                programs[number] = None
            else:
                programs[number] = subprocess.Popen(commands[number])
                starts += 1
        time.sleep(0.2)
    alive = [program for program in programs if program]
    for program in alive:
        program.terminate()
    for program in alive:
        program.wait()
    return starts
`, 'try_it.py': `
#---
import sys

from door import keep_open

LIVES = "import time; time.sleep(60)"
DIES_ONCE = """
import pathlib, time
mark = pathlib.Path("was_here")
if mark.exists():
    mark.unlink()
    time.sleep(60)
mark.touch()
"""
DIES = "raise SystemExit(1)"
python = [sys.executable, "-c"]
starts = keep_open([[*python, x] for x in (LIVES, DIES_ONCE, DIES)], 3)
print("new starts:", starts)
` }, lenh: 'uv run try_it.py' })] },
  tu: [['worker', 'One of several equal processes that answer requests.', 'Một trong nhiều tiến trình giống nhau cùng trả lời yêu cầu.', 'tiến trình phục vụ'], ['supervisor', 'Watches processes and replaces the dead ones.', 'Trông các tiến trình và thay cái đã chết.', 'người trông'], ['0.0.0.0', 'Listen at all addresses of this computer, for the outside too.', 'Nghe ở mọi địa chỉ của máy, kể cả cho bên ngoài.']],
  chot: [['`dev` is for your desk; on the server, a process that is replaced when it dies.', '`dev` để dùng ở bàn; trên máy chủ thì cần tiến trình chết là có cái thay.'], ['More workers help with computing and with dying, not with waiting.', 'Thêm worker thì đỡ khi tính toán và khi có cái chết, không giúp gì cho việc chờ.'], ['Whatever exists once per worker, count it times the number of workers.', 'Thứ gì mỗi worker có một bản thì hãy nhân với số worker.']],
  nguon: [['FastAPI: Server Workers', ['The commands, from the source.', 'Các lệnh, từ trang gốc.'], `${DOC}/deployment/server-workers/`], ['Uvicorn: Deployment', ['Supervisors, signals and running behind a proxy.', 'Người trông, tín hiệu, và chạy sau proxy.'], 'https://uvicorn.dev/deployment/'], ['Gunicorn: ASGI Worker', ['The worker used in part 3.', 'Loại worker dùng ở mục 3.'], 'https://gunicorn.org/asgi/']],
});

const B2 = bai({
  so: '10.2', slug: 'fa-10-2-dockerfile-fastapi', ten: ['A production Dockerfile for FastAPI', 'Dockerfile production cho FastAPI'],
  h2: ['The packed lunch that tastes the same everywhere', 'Hộp cơm mở ở đâu cũng cùng một vị'],
  moTa: 'Ảnh Docker cho một API Python với uv, hai tầng, không chạy bằng root. Thứ tự các dòng quyết định lần dựng sau mất ba giây hay ba phút: một chương trình nhỏ tính đúng luật đó, không cần Docker. Trong hộp có gì và không được có gì. Khối nào chưa chạy bằng Docker thì ghi rõ.',
  lead: ['“It works on my computer.” Then pack your computer. A Docker **image** is a lunch box: Python, the packages in exactly these versions, your files, and a note on the lid with the command. Whoever opens it, on whatever server, gets the same lunch. Today you write the packing list. The machine on which this course is written has no running Docker, so the image itself has not been built here; what we show as output comes from steps that do run.', '“Trên máy em chạy được mà.” Vậy thì đóng gói luôn cái máy của em. Một **ảnh** (image) Docker là một hộp cơm: Python, các gói đúng từng phiên bản, tệp của bạn, và một mẩu giấy trên nắp ghi câu lệnh. Ai mở, ở máy chủ nào, cũng ra cùng một bữa. Hôm nay bạn viết tờ hướng dẫn đóng hộp. Máy soạn khoá này không có Docker đang chạy, nên bản thân cái ảnh chưa được dựng ở đây; thứ gì hiện ra dưới dạng kết quả thì là của những bước chạy được thật.'],
  khoi: [
    h('1. What belongs in the box', '1. Trong hộp cần có gì'),
    p('Your project has six groups of packages, but the server needs neither pytest nor ruff. `pack.py` does by hand what the Dockerfile will do in a moment: an empty folder, the two files `pyproject.toml` and `uv.lock`, and then `uv sync`:', 'Dự án của bạn có sáu nhóm gói, mà máy chủ thì đâu cần pytest hay ruff. `pack.py` làm bằng tay đúng việc lát nữa Dockerfile sẽ làm: một thư mục trống, hai tệp `pyproject.toml` và `uv.lock`, rồi `uv sync`:'),
    chay({ id: '10-2-hop', o: '10-2-box', motLan: true, tep: { 'pack.py': `
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

HOME = Path(__file__).resolve().parent.parent.parent  # ⟦tra-don|||thư mục tra-don⟧
here = ("VIRTUAL_ENV", "UV_PROJECT_ENVIRONMENT", "UV_NO_SYNC")
env = {name: value for name, value in os.environ.items() if name not in here}

for words in (["--all-groups"], ["--no-dev"]):
    with tempfile.TemporaryDirectory() as box:
        for name in ("pyproject.toml", "uv.lock"):
            shutil.copy(HOME / name, box)
        command = ["uv", "sync", "--locked", "--quiet", *words]
        subprocess.run(command, cwd=box, env=env, check=True)
        files = [f for f in Path(box, ".venv").rglob("*") if f.is_file()]
        packages = sum(f.match("*.dist-info/METADATA") for f in files)
        size = sum(f.stat().st_size for f in files) / 1_000_000
        print(f"uv sync {' '.join(words):<12} {packages} packages, {size:.0f} MB")
` }, lenh: 'uv run pack.py' }),
    p('`--locked` is the important word: uv installs exactly what `uv.lock` says, and stops with an error if the file does not fit `pyproject.toml` any more. Without it, two builds on two days can put two different FastAPIs into the box.', 'Từ quan trọng là `--locked`: uv cài đúng những gì `uv.lock` ghi, và dừng báo lỗi nếu tệp đó không còn khớp `pyproject.toml`. Thiếu nó, hai lần dựng ở hai ngày có thể bỏ vào hộp hai bản FastAPI khác nhau.'),
    h('2. The Dockerfile', '2. Dockerfile'),
    ma('dockerfile', `
# syntax=docker/dockerfile:1
# ⟦the kitchen: here we cook|||nhà bếp: chỗ nấu⟧
FROM python:3.14-slim-trixie AS build
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /bin/uv
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=never
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --group db
COPY main.py ./

# ⟦the lunch box: only what is eaten|||hộp cơm: chỉ những gì sẽ ăn⟧
FROM python:3.14-slim-trixie
RUN useradd --uid 10001 --no-create-home app
WORKDIR /app
COPY --from=build /app /app
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER app
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
`, 'Dockerfile'),
    hinh(`
  stage 1, the kitchen "build"           stage 2, the lunch box
 ┌──────────────────────────────┐       ┌──────────────────────────────┐
 │ python 3.14 slim             │       │ python 3.14 slim             │
 │ uv                           │       │ user app, not root           │
 │ pyproject.toml, uv.lock      │       │                              │
 │ /app/.venv, /app/main.py ────┼─copy─▶│ /app/.venv, /app/main.py     │
 └──────────────────────────────┘       └──────────────────────────────┘
        thrown away                          this is what is shipped
`, `
  tầng 1, căn bếp "build"                tầng 2, hộp cơm
 ┌──────────────────────────────┐       ┌──────────────────────────────┐
 │ python 3.14 slim             │       │ python 3.14 slim             │
 │ uv                           │       │ người dùng app, không root   │
 │ pyproject.toml, uv.lock      │       │                              │
 │ /app/.venv, /app/main.py ────┼─chép─▶│ /app/.venv, /app/main.py     │
 └──────────────────────────────┘       └──────────────────────────────┘
        bỏ đi                                thứ được gửi lên máy chủ
`),
    ul(['**Two `FROM`, two stages.** uv and its leftovers stay in the kitchen. Only `/app` goes into the box, with the finished `.venv`.', '**Hai `FROM`, hai tầng (stage).** uv và đồ thừa của nó ở lại trong bếp. Chỉ `/app` vào hộp, kèm `.venv` đã xong.'],
      ['**`python:3.14-slim-trixie`** says which Python and which Debian. `python:latest` is another lunch next month. Leave out `alpine`: it has a different C library, and a Python package that offers no finished version for it has to be compiled there ([Docker 6.2](/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen)).', '**`python:3.14-slim-trixie`** nói rõ Python nào, Debian nào. `python:latest` thì tháng sau là món khác. Đừng lấy `alpine`: thư viện C của nó khác, gói Python nào không có sẵn bản dựng cho nó thì phải biên dịch lại ([Docker 6.2](/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen)).'],
      ['**`USER app`**: from here on nobody is root. Whoever breaks into your app finds himself as a user with no rights.', '**`USER app`**: từ đây trở đi không ai là root. Ai đột nhập được vào ứng dụng thì cũng chỉ là một người dùng không có quyền gì.'],
      ['**`--host 0.0.0.0`** is right here, unlike in Lesson 10.1: inside the box, `127.0.0.1` would mean “only the box itself”. What the outside gets to see is decided by `ports:` in Lesson 10.4.', '**`--host 0.0.0.0`** ở đây lại đúng, khác với Bài 10.1: trong hộp, `127.0.0.1` nghĩa là “chỉ chính cái hộp”. Bên ngoài thấy gì là do `ports:` ở Bài 10.4 quyết định.'],
      ['**`CMD` with square brackets** starts Uvicorn directly, so Uvicorn itself hears the polite “please stop” (`SIGTERM`). Without brackets Docker starts a shell (`/bin/sh -c`) that starts Uvicorn, and a shell does not pass the signal on. Some shells give up their place to a single command, then it works by luck; do not build on that. If the signal gets stuck, Docker waits ten seconds and kills everything, in the middle of the answers.', '**`CMD` có ngoặc vuông** bật thẳng Uvicorn, nên chính Uvicorn nghe được lời nhờ dừng lịch sự (`SIGTERM`). Viết không ngoặc thì Docker bật một shell (`/bin/sh -c`), shell ấy mới bật Uvicorn, và shell không chuyển tín hiệu đi. Có shell tự nhường chỗ khi chỉ có một câu lệnh, lúc đó chạy đúng là nhờ may; đừng dựa vào đó. Tín hiệu mà kẹt lại thì Docker chờ mười giây rồi giết hết, ngay giữa lúc đang trả lời.'],
      ['**`--group db`** brings SQLAlchemy and the driver for our course project. It also brings the practice PostgreSQL from Lesson 4.1, which has no business on a server. In a project of your own, put `sqlalchemy` and `psycopg` into `dependencies`; then `--no-dev` is enough.', '**`--group db`** mang theo SQLAlchemy và trình điều khiển cho dự án của khoá. Nó cũng mang theo cái PostgreSQL để tập ở Bài 4.1, thứ chẳng có việc gì trên máy chủ. Ở dự án của riêng bạn, hãy để `sqlalchemy` và `psycopg` trong `dependencies`; khi đó `--no-dev` là đủ.']),
    o('**Not run here.** We have checked every line against the documentation of uv and FastAPI (30/12/2026), but not built the image: on this machine no Docker is running. If you have Docker, the three commands are `docker build -t tra-don .`, then `docker run --rm -p 127.0.0.1:8000:8000 tra-don`, then `uv run ask.py /who` in a second terminal, with the `main.py` from Lesson 10.1. `docker images tra-don` tells you the size.', '**Chưa chạy ở đây.** Từng dòng đã được đối chiếu với tài liệu của uv và FastAPI (30/12/2026), nhưng chưa dựng ảnh: máy này không có Docker đang chạy. Bạn có Docker thì ba lệnh là `docker build -t tra-don .`, rồi `docker run --rm -p 127.0.0.1:8000:8000 tra-don`, rồi `uv run ask.py /who` ở cửa sổ thứ hai, với `main.py` của Bài 10.1. `docker images tra-don` cho biết cỡ ảnh.', 'warn'),
    h('3. Three seconds or three minutes', '3. Ba giây hay ba phút'),
    p('Docker packs in **layers**, one per line. If neither a line nor the files it copies have changed since the last time, the old layer is used again. But as soon as one layer is new, everything after it must be done again. Which order is good follows from this rule alone, and the rule fits into 30 lines of Python:', 'Docker đóng hộp theo từng **lớp** (layer), mỗi dòng một lớp. Dòng đó và các tệp nó chép không đổi so với lần trước thì lớp cũ được dùng lại. Nhưng hễ một lớp mới thì mọi thứ sau nó phải làm lại. Thứ tự nào tốt suy ra được từ đúng một luật này, và luật đó viết gọn trong 30 dòng Python:'),
    chay({ id: '10-2-lop', o: '10-2-layers', tep: { 'slow.Dockerfile': `
FROM python:3.14-slim-trixie
WORKDIR /app
COPY . ./
RUN uv sync --locked --no-dev
CMD ["uvicorn", "main:app"]
`, 'fast.Dockerfile': `
FROM python:3.14-slim-trixie
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev
COPY . ./
CMD ["uvicorn", "main:app"]
`, 'layers.py': `
import hashlib
from fnmatch import fnmatch
from pathlib import Path


def packed(folder: Path, word: str) -> list[Path]:
    """⟦the files that COPY takes along|||những tệp mà COPY mang theo⟧"""
    note = folder / ".dockerignore"
    hidden = note.read_text().split() if note.exists() else []
    place = folder / word
    found = []
    for file in sorted(place.rglob("*")) if place.is_dir() else [place]:
        parts = file.relative_to(folder).parts
        if not any(fnmatch(part, rule) for part in parts for rule in hidden):
            found += [file] if file.is_file() else []
    return found


def layers(recipe: str, folder: Path) -> dict[str, str]:
    """⟦for each line a number that depends on everything before it|||mỗi dòng một con số, phụ thuộc mọi thứ trước nó⟧"""
    number, made = "", {}
    for line in recipe.strip().splitlines():
        seen = hashlib.sha256((number + line).encode())
        if line.startswith("COPY") and "--from" not in line:
            for word in line.split()[1:-1]:
                for file in packed(folder, word):
                    seen.update(file.name.encode() + file.read_bytes())
        made[line] = number = seen.hexdigest()
    return made
`, 'rebuild.py': `
import tempfile
from pathlib import Path

from layers import layers

for name in ("slow.Dockerfile", "fast.Dockerfile"):
    recipe = Path(name).read_text()
    with tempfile.TemporaryDirectory() as shop:
        shop = Path(shop)
        for file in ("pyproject.toml", "uv.lock", "main.py"):
            (shop / file).write_text("first")
        before = layers(recipe, shop)
        (shop / "main.py").write_text("one letter changed")
        after = layers(recipe, shop)
    print(name)
    for line in after:
        print("  kept " if after[line] == before[line] else "  AGAIN", line)
` }, lenh: 'uv run rebuild.py' }),
    p('One letter in `main.py`, and in the slow version all packages are installed again, every time. So: **first what changes rarely, last what changes every day.** (`layers.py` is a pretend: the real Docker looks at a few more things, for example the rights of the files. The rule is the same: [Docker 5.1 and 5.2](/courses/docker/learn?lessonSlug=dk-5-1-cache-quyet-dinh).)', 'Sửa một chữ trong `main.py`, và ở bản chậm thì mọi gói đều phải cài lại, lần nào cũng vậy. Vậy nên: **thứ ít đổi để trước, thứ ngày nào cũng đổi để sau cùng.** (`layers.py` là đồ giả: Docker thật nhìn thêm vài thứ, ví dụ quyền của tệp. Luật thì vẫn thế: [Docker 5.1 và 5.2](/courses/docker/learn?lessonSlug=dk-5-1-cache-quyet-dinh).)'),
    bay(['the box from another kitchen', 'hộp cơm nấu ở bếp khác'], '`COPY . ./` also takes along your own `.venv`: packages for a Mac or for Windows, in a box with Linux. In the best case it does not start; in the worst case it hides the good one. So a `.dockerignore` belongs beside the Dockerfile.', '`COPY . ./` chép luôn cả `.venv` của bạn: gói cho Mac hay Windows, nằm trong một cái hộp Linux. May thì nó không khởi động; xui thì nó đè lên bản tốt. Vì vậy cạnh Dockerfile phải có một tệp `.dockerignore`.'),
    ma('plaintext', `
**/.venv
.git
**/__pycache__
**/*.env
pg
uploads
lessons
`, '.dockerignore'),
    p('The two stars at the front matter. Without them a line only applies to the top folder: `*.env` keeps `local.env` out, but `config/local.env` gets into the box. `**/` means “in every folder, the top one included”. Is your file called `.env.local`? Then add `**/.env*`. (The rule comes from the documentation of Docker, 01/01/2027; not run here.)', 'Hai dấu sao ở đầu dòng rất quan trọng. Thiếu chúng, một dòng chỉ có tác dụng ở thư mục ngoài cùng: `*.env` chặn được `local.env`, nhưng `config/local.env` vẫn lọt vào hộp. `**/` nghĩa là “ở mọi thư mục, kể cả thư mục ngoài cùng”. Tệp của bạn tên là `.env.local`? Thì thêm `**/.env*`. (Luật này lấy từ tài liệu của Docker, 01/01/2027; chưa chạy ở đây.)'),
    kexau('An image is not a safe, it is a stack of transparent sheets. A key that is copied in on sheet 4 and deleted on sheet 5 is still there on sheet 4: `docker save` unpacks all of them. He only needs the right to download the image, and an image in a public registry can be downloaded by everybody. The same goes for `ARG TOKEN=…`: `docker history` reads it out.\nDefence: no secret ever gets into the image, neither as a file nor as `ENV` or `ARG`. `**/*.env` stands in `.dockerignore`. The app gets its keys when it **starts** (Lesson 10.3). A key that did get in counts as stolen: make a new one, deleting does not help.', 'Ảnh không phải cái két, nó là một xấp giấy trong. Khoá chép vào ở tờ 4 rồi xoá ở tờ 5 thì vẫn còn trên tờ 4: `docker save` bung ra hết. Hắn chỉ cần quyền tải ảnh, mà ảnh ở kho công khai thì ai cũng tải được. `ARG TOKEN=…` cũng vậy: `docker history` đọc ra ngay.\nCách phòng: không bí mật nào được vào ảnh, dù là tệp, là `ENV` hay `ARG`. `**/*.env` nằm trong `.dockerignore`. Ứng dụng nhận khoá lúc **khởi động** (Bài 10.3). Khoá nào lỡ vào rồi thì coi như đã mất: tạo khoá mới, xoá không ăn thua.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `inspect_box.py` with `complaints(recipe, files)`: `recipe` is the text of a Dockerfile, `files` the list of names that would be copied. It returns a list of short complaints, in the order of this table.', 'Viết `inspect_box.py` có `complaints(recipe, files)`: `recipe` là nội dung một Dockerfile, `files` là danh sách tên tệp sẽ được chép. Hàm trả về danh sách các lời chê ngắn, theo thứ tự dưới đây.'],
    ['`no version`: a `FROM` line whose image has no `:` or ends in `:latest`. `as root`: there is no `USER` line, or the last one says `root`. `through a shell`: the last `CMD` line does not begin with `CMD [`. `not locked`: a `uv sync` without `--locked` and without `--frozen`. `packages too late`: a `COPY . ` line comes before the first `uv sync`. `secret inside`: a file in `files` ends in `.env` or `.pem`, or an `ENV` or `ARG` line contains `KEY`, `TOKEN` or `PASSWORD`.', '`no version`: có dòng `FROM` mà tên ảnh không có `:` hoặc kết thúc bằng `:latest`. `as root`: không có dòng `USER` nào, hoặc dòng cuối cùng ghi `root`. `through a shell`: dòng `CMD` cuối cùng không bắt đầu bằng `CMD [`. `not locked`: có `uv sync` mà không có `--locked` lẫn `--frozen`. `packages too late`: có dòng `COPY . ` đứng trước `uv sync` đầu tiên. `secret inside`: có tệp trong `files` kết thúc bằng `.env` hoặc `.pem`, hoặc có dòng `ENV` hay `ARG` chứa `KEY`, `TOKEN` hoặc `PASSWORD`.'],
    ['Every complaint appears once at most. Then let it loose on the Dockerfile of part 2 and on one of your own.', 'Mỗi lời chê xuất hiện nhiều nhất một lần. Xong thì cho nó soi Dockerfile ở mục 2 và một cái của chính bạn.'],
  ], dat: ['both lists below come out exactly like this.', 'hai danh sách bên dưới ra đúng y như vậy.'],
  giai: [chay({ id: '10-2-lab', o: '10-2-inspect', tep: { 'inspect_box.py': `
from fnmatch import fnmatch

SECRET = ("*.env", "*.pem")


def complaints(recipe: str, files: list[str]) -> list[str]:
    lines = [line.strip() for line in recipe.splitlines() if line.strip()]

    def those(word: str) -> list[str]:
        return [line for line in lines if line.startswith(word + " ")]

    images = [line.split()[1] for line in those("FROM")]
    users, commands = those("USER"), those("CMD")
    syncs = [n for n, line in enumerate(lines) if "uv sync" in line]
    whole = [n for n, line in enumerate(lines) if line.startswith("COPY . ")]
    named = [line for line in those("ENV") + those("ARG")]
    secrets = ("KEY", "TOKEN", "PASSWORD")
    found = {
        "no version": any(":" not in i or i.endswith(":latest") for i in images),
        "as root": not users or users[-1].split()[1] == "root",
        "through a shell": bool(commands) and not commands[-1].startswith("CMD ["),
        "not locked": any(
            "--locked" not in lines[n] and "--frozen" not in lines[n] for n in syncs
        ),
        "packages too late": bool(syncs and whole) and whole[0] < syncs[0],
        "secret inside": any(fnmatch(f, x) for f in files for x in SECRET)
        or any(word in line for line in named for word in secrets),
    }
    return [name for name, wrong in found.items() if wrong]
`, 'try_it.py': `
#---
from inspect_box import complaints

hasty = """
FROM python
ARG API_TOKEN
WORKDIR /app
COPY . ./
RUN uv sync
USER root
CMD uvicorn main:app --host 0.0.0.0
"""
better = """
FROM python:3.14-slim-trixie
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev
COPY . ./
USER app
CMD ["uvicorn", "main:app", "--host", "0.0.0.0"]
"""
print(complaints(hasty, ["main.py"]))
print(complaints(better, ["main.py", "local.env"]))
` }, lenh: 'uv run try_it.py' })] },
  tu: [['image', 'The packed box: files and a command, never changed again.', 'Cái hộp đã đóng: tệp và một câu lệnh, không đổi nữa.', 'ảnh'], ['container', 'A box that has been opened and is running.', 'Một cái hộp đã mở và đang chạy.'], ['layer', 'What one line of the Dockerfile has changed.', 'Phần thay đổi do một dòng của Dockerfile tạo ra.', 'lớp'], ['multi-stage', 'Cook in one image, ship another one.', 'Nấu trong một ảnh, giao đi một ảnh khác.', 'nhiều tầng']],
  chot: [['`uv.lock` first, packages second, your code last.', '`uv.lock` trước, gói thứ hai, mã của bạn sau cùng.'], ['A fixed version, not root, `CMD` with brackets, `--locked`.', 'Phiên bản cố định, không phải root, `CMD` có ngoặc, `--locked`.'], ['What has once been in a layer cannot be taken back.', 'Thứ gì đã một lần nằm trong lớp thì không lấy lại được.']],
  nguon: [['uv: Docker', ['The packing list for uv, with cache mounts for even faster builds.', 'Cách đóng hộp với uv, có cả cache mount để dựng nhanh hơn nữa.'], 'https://docs.astral.sh/uv/guides/integration/docker/'], ['FastAPI: Docker', ['The example of the makers.', 'Ví dụ của nhà làm FastAPI.'], `${DOC}/deployment/docker/`]],
  lien: [[['Docker 4.5', 'Docker 4.5'], ['Recipes for Node, Python and others, built for real.', 'Công thức cho Node, Python và các loại khác, có dựng thật.'], '/courses/docker/learn?lessonSlug=dk-4-5-cong-thuc'], [['Docker 6.4', 'Docker 6.4'], ['Running a container with as few rights as possible.', 'Chạy container với ít quyền nhất có thể.'], '/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan']],
});

export default [B1, B2];
