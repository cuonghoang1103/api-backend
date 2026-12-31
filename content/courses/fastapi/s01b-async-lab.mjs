/** Chương 1, phần sau: def hay async def (đo thật), Lab 1 có bộ chấm từ bên ngoài, quiz. */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, hinh, ma, chay, lay, phaiRa, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const GIAI = '\n' + fs.readFileSync(new URL('./_du-lieu/lab1/a/main.py', import.meta.url), 'utf8');

const DO = chay({ id: '1-6-do', o: '1-6-three', co: ['world.py', 'many.py'], app: 'main:app', motLan: true, tep: { 'main.py': `
import asyncio
import time

from fastapi import FastAPI

app = FastAPI()


@app.get("/wrong")
async def wrong():
    time.sleep(0.1)  # ⟦waits and holds everybody up|||chờ, và giữ chân tất cả⟧
    return "ok"


@app.get("/plain")
def plain():
    time.sleep(0.1)  # ⟦the same wait, in a thread|||vẫn cái chờ đó, trong một luồng⟧
    return "ok"


@app.get("/awaited")
async def awaited():
    await asyncio.sleep(0.1)  # ⟦says: go on without me|||nói: cứ làm tiếp đi⟧
    return "ok"
` }, lenh: 'uv run many.py /wrong /plain /awaited' });
const S = (ten) => lay('1-6-do', new RegExp(`/${ten} .*?requests +([0-9.]+) s`));

const B6 = bai({
  so: '1.6', slug: 'fa-1-6-def-hay-async', ten: ['`def` or `async def`: one wrong line, a hundred people waiting', '`def` hay `async def`: một dòng sai, một trăm người phải chờ'],
  h2: ['One clerk who never sits still, and forty who may', 'Một nhân viên không bao giờ ngồi yên, và bốn mươi người được phép chờ'],
  moTa: 'Đo thật: cùng một việc chờ 0,1 giây, một trăm yêu cầu cùng lúc, ba cách viết, chênh nhau vài chục lần; vì sao async def với lời gọi chặn thì tệ hơn cả def; 40 luồng tới từ đâu; việc tính toán nặng thì cả hai cách đều không cứu; bảng chọn; và một công cụ nhỏ tự tìm ra đường nào đang chặn cả máy chủ.',
  lead: ['The label printer in the depot takes a tenth of a second. Nobody notices that. Then Christmas comes, and a hundred labels are wanted at once. One team waits a moment; the other one waits more than ten seconds, and during that time not even the page “is the server alive?” answers. The two programs differ in the word `async`.', 'Máy in nhãn ở kho mất một phần mười giây. Chẳng ai để ý. Rồi Giáng sinh tới, một trăm cái nhãn được đòi cùng một lúc. Đội này chờ một thoáng; đội kia chờ hơn mười giây, và trong lúc đó ngay cả trang “máy chủ còn sống không?” cũng không trả lời. Hai chương trình khác nhau ở chữ `async`.'],
  khoi: [
    h('1. Measure first', '1. Đo trước đã'),
    p('Three routes with the same work: wait for 0.1 s. `many.py` sends a hundred requests at the same moment to each of them. Read the code and write your three guesses on a piece of paper before you look at the output.', 'Ba đường cùng làm một việc: chờ 0,1 giây. `many.py` gửi một trăm yêu cầu cùng một lúc tới từng đường. Hãy đọc mã và ghi ba con số bạn đoán ra giấy trước khi nhìn kết quả.'),
    DO,
    p(`(One measurement, on one computer. Another AI repeated it six times on a busy machine of the same kind: 10.4 to 10.5 s, 0.32 to 0.36 s, 0.13 to 0.15 s. On your computer expect the same order and differences of the same size, not the same numbers.) \`/wrong\` needs ${S('wrong')} s, which is a hundred times 0.1 s: they stood in a line. \`/plain\` needs ${S('plain')} s, \`/awaited\` ${S('awaited')} s. The slowest one is the one that looks the most modern.`, `(Một lần đo, trên một máy. Một AI khác đo lại sáu lần trên máy cùng loại đang rất bận: 10,4 tới 10,5 giây, 0,32 tới 0,36 giây, 0,13 tới 0,15 giây. Trên máy bạn, hãy chờ đúng thứ tự đó và mức chênh cỡ đó, chứ không phải đúng những con số đó.) \`/wrong\` cần ${S('wrong').replace('.', ',')} giây, tức là một trăm lần 0,1 giây: chúng đã đứng xếp hàng. \`/plain\` cần ${S('plain').replace('.', ',')} giây, \`/awaited\` ${S('awaited').replace('.', ',')} giây. Chậm nhất lại là cái trông hiện đại nhất.`),
    h('2. Why', '2. Vì sao'),
    hinh(`
  async def   ┌──────────────────────────────────────────────┐
              │  ONE clerk: the event loop                   │
              │  starts A, at "await" puts it aside, takes B │
              │  a function that waits WITHOUT await:        │
              │  the clerk stands still, and so does all     │
              └──────────────────────────────────────────────┘

  def         ┌──────────────────────────────────────────────┐
              │  the clerk hands it to one of 40 THREADS     │
              │  and goes on at once                         │
              │  request 41 waits until a thread is free     │
              └──────────────────────────────────────────────┘
`, `
  async def   ┌──────────────────────────────────────────────┐
              │  MỘT nhân viên: vòng lặp sự kiện             │
              │  bắt đầu A, gặp "await" thì gác lại, lấy B   │
              │  hàm nào chờ mà KHÔNG có await:              │
              │  nhân viên đứng im, và mọi thứ đứng im theo  │
              └──────────────────────────────────────────────┘

  def         ┌──────────────────────────────────────────────┐
              │  nhân viên giao cho một trong 40 LUỒNG       │
              │  rồi làm tiếp ngay                           │
              │  yêu cầu thứ 41 chờ tới khi có luồng trống   │
              └──────────────────────────────────────────────┘
`),
    p('With `async def` you promise FastAPI: “I will never hold up the loop; whenever I wait, I say `await`.” FastAPI believes you and runs the function directly on the loop. `time.sleep`, an ordinary database driver, `requests.get`, a large file: none of them says `await`. The promise is broken, and it is not only your request that stands still, but every request in this process.', 'Viết `async def` là bạn hứa với FastAPI: “Tôi sẽ không bao giờ giữ chân vòng lặp; hễ phải chờ thì tôi nói `await`.” FastAPI tin bạn và chạy hàm thẳng trên vòng lặp. `time.sleep`, một bộ nối cơ sở dữ liệu thông thường, `requests.get`, một tệp lớn: không cái nào nói `await`. Lời hứa bị phá, và không chỉ yêu cầu của bạn đứng im, mà mọi yêu cầu trong tiến trình này.'),
    p('With plain `def` you promise nothing. FastAPI is careful and puts the function into a **thread**. There are 40 of them (a default of the library AnyIO, on which Starlette stands). A hundred requests need three rounds: 40, 40, 20, so three times 0.1 s and a little. ([Python 9.5](/courses/python/learn?lessonSlug=py-9-5-thread-process-gil) explains threads.)', 'Viết `def` thường thì bạn không hứa gì. FastAPI cẩn thận nên đưa hàm vào một **luồng**. Có 40 luồng (mặc định của thư viện AnyIO, chỗ dựa của Starlette). Một trăm yêu cầu cần ba lượt: 40, 40, 20, tức là ba lần 0,1 giây và thêm một chút. ([Python 9.5](/courses/python/learn?lessonSlug=py-9-5-thread-process-gil) giải thích về luồng.)'),
    h('3. The others pay as well', '3. Người khác cũng phải trả giá'),
    p('Now the more important measurement. While twenty labels are being printed, somebody asks for `/health`, which has nothing to do with labels. How long do they wait?', 'Giờ tới phép đo quan trọng hơn. Trong lúc hai mươi cái nhãn đang in, có người hỏi `/health`, chẳng dính gì tới nhãn. Người đó chờ bao lâu?'),
    chay({ id: '1-6-ben-canh', o: '1-6-three', co: ['world.py'], app: 'main:app', motLan: true, tep: { 'main.py': `
import asyncio
import hashlib
import time

from fastapi import FastAPI

app = FastAPI()


def compute():
    data = b""
    for _ in range(300_000):
        data = hashlib.sha256(data).digest()


@app.get("/health")
async def health():
    return "ok"


@app.get("/wrong")
async def wrong():
    time.sleep(0.1)


@app.get("/plain")
def plain():
    time.sleep(0.1)


@app.get("/awaited")
async def awaited():
    await asyncio.sleep(0.1)


@app.get("/compute-async")
async def compute_async():
    compute()


@app.get("/compute-def")
def compute_def():
    compute()
`, 'suspect.py': `
import asyncio
import sys
import time

import httpx2

N = 20


async def main(paths):
    limits = httpx2.Limits(max_connections=N + 1)
    house = httpx2.AsyncClient(
        base_url="http://127.0.0.1:8000", timeout=60, limits=limits
    )

    async def seconds(path):
        start = time.perf_counter()
        (await house.get(path)).raise_for_status()
        return time.perf_counter() - start

    async with house:
        await seconds("/health")
        for path in paths:
            alone = await seconds(path)
            crowd = [asyncio.create_task(seconds(path)) for _ in range(N)]
            beside = 0
            while not all(request.done() for request in crowd):
                await asyncio.sleep(0.02)
                beside = max(beside, await seconds("/health"))
            slowest = max(await asyncio.gather(*crowd))
            print(f"{path:<16}1: {alone:5.2f} s   {N}: {slowest:5.2f} s   ", end="")
            print(f"/health beside it: {beside:5.2f} s")


asyncio.run(main(sys.argv[1:]))
` }, lenh: 'uv run suspect.py /wrong /plain /awaited /compute-async /compute-def' }),
    p('(`suspect.py` keeps asking for `/health` as long as the crowd is there, and notes the worst case. The new `main.py` has the three routes from above, `/health`, and two more that calculate for a while.) Read the last column. Beside `/wrong` the innocent one waits for all twenty. Beside `/plain` and `/awaited` they notice nothing.', '(`suspect.py` hỏi `/health` liên tục chừng nào đám đông còn đó, rồi ghi lại lần tệ nhất. `main.py` mới có ba đường ở trên, `/health`, và thêm hai đường ngồi tính toán một lúc.) Đọc cột cuối. Bên cạnh `/wrong`, người vô can phải chờ đủ hai mươi lượt. Bên cạnh `/plain` và `/awaited` thì không thấy gì.'),
    p('And calculating? Twenty at once are calculated one after the other: here more than two seconds instead of 0.16, with both ways of writing. Threads do not help here, because in ordinary Python only one thread calculates at a time. With `def` the clerk at least gets a turn in between, so the neighbour waits less; but wait they do, and each time you measure it is a different number (we saw 0.3 to 1.2 s). Real help comes from a second **process**: more workers (Chapter 10) or a queue (Chapter 6).', 'Còn tính toán thì sao? Hai mươi việc cùng lúc thì phải tính lần lượt từng việc: ở đây mất hơn hai giây thay vì 0,16 giây, viết cách nào cũng vậy. Luồng không giúp được ở đây, vì trong Python thông thường, mỗi lúc chỉ một luồng được tính. Với `def` thì ít ra nhân viên còn chen được vào giữa, nên người bên cạnh chờ ít hơn; nhưng vẫn phải chờ, và mỗi lần đo ra một con số khác (chúng tôi gặp từ 0,3 tới 1,2 giây). Muốn giúp thật thì phải có thêm **tiến trình**: nhiều worker hơn (Chương 10) hoặc hàng đợi (Chương 6).'),
    h('4. How to choose', '4. Chọn thế nào'),
    bang([['Inside the function', 'Bên trong hàm'], ['Write', 'Viết']],
      [['something that waits and has `await`: an async driver, `httpx2.AsyncClient`', 'thứ phải chờ và có `await`: bộ nối bất đồng bộ, `httpx2.AsyncClient`'], '`async def`'],
      [['something that waits and has no `await`: an ordinary driver, files, an old library', 'thứ phải chờ mà không có `await`: bộ nối thông thường, tệp, thư viện cũ'], '`def`'],
      [['nothing of the kind, only a few lines on data in memory', 'không có gì như thế, chỉ vài dòng trên dữ liệu trong bộ nhớ'], ['either; `async def` saves the trip into a thread', 'cách nào cũng được; `async def` đỡ một chuyến sang luồng']],
      [['you do not know', 'bạn không biết'], ['`def`: a wrong guess is usually only slow, until all 40 threads are busy', '`def`: đoán sai thì thường chỉ chậm, cho tới khi cả 40 luồng đều bận']],
      [['one old call in the middle of async code', 'một lời gọi kiểu cũ nằm giữa mã async'], '`await run_in_threadpool(old, x)`']),
    p('The last line needs `from fastapi.concurrency import run_in_threadpool`. It hands a single call to a thread and lets the rest of the function stay asynchronous.', 'Dòng cuối cần `from fastapi.concurrency import run_in_threadpool`. Nó giao riêng một lời gọi cho luồng, còn phần khác của hàm vẫn bất đồng bộ.'),
    bay(['“I tried it, it is fast”', '“tôi thử rồi, nhanh mà”'], 'With one request at a time, all three ways take 0.1 s: look at the column `1:`. No click in the browser and no ordinary test shows the difference. It appears on the day on which many come at once. That is why you check it on purpose, with `suspect.py` or `many.py`.', 'Mỗi lần một yêu cầu thì cả ba cách đều mất 0,1 giây: nhìn cột `1:`. Bấm thử trên trình duyệt hay chạy test thông thường đều không lộ ra khác biệt. Nó chỉ hiện vào cái ngày nhiều người cùng tới. Vì vậy phải cố ý kiểm, bằng `suspect.py` hoặc `many.py`.'),
    kexau('A route that blocks is a switch for the whole server, and it lies outside. With ten requests per second to `/wrong` a single laptop stops this process for everybody; no botnet is needed. And threads run out as well: forty slow uploads, or forty calls to a foreign service that hangs, and all `def` routes stand still.\nDefence: no blocking call under `async def`; a time limit on every call to the outside (`timeout=`); a limit per caller (Lesson 8.4). Chapter 13 measures where the ceiling lies.', 'Một đường bị chặn là cái công tắc của cả máy chủ, và nó nằm ngoài đường. Mỗi giây mười yêu cầu vào `/wrong`, một chiếc laptop là đủ dừng tiến trình này với tất cả mọi người; chẳng cần mạng máy ma nào. Mà luồng cũng có lúc cạn: bốn mươi lượt tải tệp chậm rì, hay bốn mươi lời gọi tới một dịch vụ ngoài đang treo, là mọi đường `def` đứng im.\nCách phòng: không có lời gọi chặn nào dưới `async def`; mọi lời gọi ra ngoài đều có giới hạn thời gian (`timeout=`); mỗi bên gọi có hạn mức (Bài 8.4). Chương 13 đo xem trần nằm ở đâu.'),
  ],
  lab: { phut: 40, viec: [
    ['`kitchen.py` below has four routes. **Without running it**, write down for each: does it hold up the others, yes or no?', '`kitchen.py` dưới đây có bốn đường. **Chưa chạy vội**, hãy ghi cho từng đường: nó có giữ chân người khác không, có hay không?'],
    ['Write `verdict.py`: for each path it sends 20 requests at once, asks for `/health` beside them, again and again until the last one is done, and prints `blocks` if one of these questions took more than 0.5 s, otherwise `fine`. Compare with your notes.', 'Viết `verdict.py`: với mỗi đường, nó gửi 20 yêu cầu cùng lúc, hỏi `/health` bên cạnh, hỏi liên tục cho tới khi yêu cầu cuối xong, rồi in `blocks` nếu có lần hỏi nào mất hơn 0,5 giây, không thì `fine`. So với những gì bạn đã ghi.'],
    ['Repair the guilty ones without changing what they do. After that every line says `fine`.', 'Sửa các đường có lỗi mà không đổi việc chúng làm. Sau đó dòng nào cũng là `fine`.'],
  ], dat: ['before: two times `blocks`; after: none.', 'trước khi sửa: hai lần `blocks`; sau khi sửa: không còn.'],
  giai: [chay({ id: '1-6-lab', o: '1-6-lab', kin: true, co: ['world.py'], app: 'kitchen:app', motLan: true, tep: { 'kitchen.py': `
#---
import asyncio
import sqlite3
import time

from fastapi import FastAPI

app = FastAPI()


def old_scale() -> float:
    time.sleep(0.1)
    return 2.5


@app.get("/health")
async def health():
    return "ok"


@app.get("/weigh")
async def weigh():
    return old_scale()


@app.get("/weigh-twice")
def weigh_twice():
    return old_scale() + old_scale()


@app.get("/both")
async def both():
    await asyncio.sleep(0.05)
    return old_scale()


@app.get("/count")
async def count():
    with sqlite3.connect(":memory:") as db:
        return db.execute("SELECT 1 + 1").fetchone()[0]
`, 'verdict.py': `
import asyncio
import sys
import time

import httpx2


async def main(paths):
    limits = httpx2.Limits(max_connections=21)
    async with httpx2.AsyncClient(
        base_url="http://127.0.0.1:8000", timeout=60, limits=limits
    ) as house:
        await house.get("/health")
        for path in paths:
            crowd = [asyncio.create_task(house.get(path)) for _ in range(20)]
            worst = 0
            while not all(request.done() for request in crowd):
                await asyncio.sleep(0.02)
                start = time.perf_counter()
                await house.get("/health")
                worst = max(worst, time.perf_counter() - start)
            answers = await asyncio.gather(*crowd)
            assert all(answer.status_code == 200 for answer in answers)
            print(f"{path:<14}", "blocks" if worst > 0.5 else "fine")


asyncio.run(main(sys.argv[1:]))
` }, lenh: 'uv run verdict.py /weigh /weigh-twice /both /count' }),
  p('`verdict.py` asks again and again and keeps the worst time. If it asked only once, right after the start, `/both` would pass: at that moment it is still in its `await`, and it begins to block a little later. (Our first version had exactly this mistake.) The query in `/count` has no `await` either. It is so short that nobody notices; with a large table and a disk it would be the third `blocks`. Now the repaired kitchen, asked by the same `verdict.py`:', '`verdict.py` hỏi đi hỏi lại và giữ lần lâu nhất. Nếu chỉ hỏi một lần ngay sau khi bắt đầu thì `/both` sẽ lọt: lúc đó nó còn đang ở chỗ `await`, một lát sau mới bắt đầu chặn. (Bản đầu của chúng tôi mắc đúng lỗi này.) Câu truy vấn trong `/count` cũng không có `await`. Nó ngắn tới mức chẳng ai để ý; gặp bảng lớn và ổ đĩa thì nó là `blocks` thứ ba. Giờ tới căn bếp đã sửa, vẫn hỏi bằng `verdict.py` đó:'),
  chay({ id: '1-6-lab-sua', o: '1-6-lab', kin: true, co: ['world.py'], app: 'kitchen_repaired:app', motLan: true, tep: { 'kitchen_repaired.py': `
import asyncio
import sqlite3
import time

from fastapi import FastAPI
from fastapi.concurrency import run_in_threadpool

app = FastAPI()


def old_scale() -> float:
    time.sleep(0.1)
    return 2.5


@app.get("/health")
async def health():
    return "ok"


@app.get("/weigh")
def weigh():  # ⟦no await in it: plain def|||bên trong không có await: def thường⟧
    return old_scale()


@app.get("/weigh-twice")
def weigh_twice():
    return old_scale() + old_scale()


@app.get("/both")
async def both():
    await asyncio.sleep(0.05)
    return await run_in_threadpool(old_scale)


@app.get("/count")
async def count():
    with sqlite3.connect(":memory:") as db:
        return db.execute("SELECT 1 + 1").fetchone()[0]
` }, lenh: 'uv run verdict.py /weigh /weigh-twice /both /count' })] },
  tu: [['event loop', 'The one worker that runs all async functions in turn.', 'Người làm duy nhất, luân phiên chạy mọi hàm async.', 'vòng lặp sự kiện'], ['blocking call', 'A call that waits without saying await.', 'Lời gọi phải chờ mà không nói await.', 'lời gọi chặn'], ['thread pool', 'A fixed number of threads that take over work; here 40.', 'Một số luồng cố định nhận việc; ở đây là 40.', 'nhóm luồng'], ['concurrency', 'Many things under way at the same time, not necessarily calculated at the same time.', 'Nhiều việc cùng đang dở dang, không nhất thiết cùng được tính một lúc.', 'đồng thời']],
  chot: [['`async def` is a promise: never wait without `await`.', '`async def` là lời hứa: không bao giờ chờ mà thiếu `await`.'], ['In doubt, `def`.', 'Phân vân thì dùng `def`.'], ['One request shows nothing. Send twenty, and ask the neighbour.', 'Một yêu cầu chẳng cho thấy gì. Gửi hai mươi, rồi hỏi người bên cạnh.']],
  nguon: [['FastAPI: Concurrency and async / await', ['The story of the burgers, and the short rule.', 'Câu chuyện bánh burger, và luật rút gọn.'], 'https://fastapi.tiangolo.com/async/'], ['Starlette: Thread Pool', ['The 40 threads and how to change the number.', '40 luồng và cách đổi con số đó.'], 'https://starlette.dev/threadpool/']],
  lien: [[['Python 9.3', 'Python 9.3'], ['When async helps and when it does not, without a server.', 'Khi nào async có ích, khi nào không, chưa cần máy chủ.'], '/courses/python/learn?lessonSlug=py-9-3-sync-vs-async'], [['Python 9.4', 'Python 9.4'], ['Common mistakes in asynchronous code.', 'Lỗi thường gặp trong mã bất đồng bộ.'], '/courses/python/learn?lessonSlug=py-9-4-loi-async']],
});

const CHAM = chay({ id: '1-7-cham', o: '1-7-lab', co: ['world.py', 'label.py', 'check_lab1.py'], app: 'main:app', tep: { 'main.py': GIAI }, lenh: 'uv run check_lab1.py' });

const B7 = bai({
  so: '1.7', slug: 'fa-1-7-lab', ten: ['Lab 1: the tracking page of Sao Mai Express', 'Lab 1: trang tra đơn của Sao Mai Express'],
  h2: ['Here is the contract. Build it.', 'Đây là hợp đồng. Hãy dựng nó.'],
  moTa: 'Dựng trọn API tra đơn phiên bản 1 theo một hợp đồng cho sẵn: danh sách có lọc và phân trang, một đơn kèm lịch sử, tạo đơn, huỷ đơn, in nhãn bằng thư viện chặn, một dạng lỗi duy nhất; bộ chấm hỏi từ bên ngoài qua HTTP nên bạn tổ chức mã thế nào cũng được; bộ chấm này đã được thử từ hai phía, và bài kể thẳng nó từng để lọt 5 trong 16 lỗi do một AI khác cài.',
  lead: ['Until now somebody has stood beside you. In a job you get a piece of paper instead: these addresses, these fields, these refusals. How you get there is up to you. Take an evening, close the earlier lessons, and open them only when you are stuck.', 'Tới giờ lúc nào cũng có người đứng cạnh bạn. Đi làm thì bạn nhận một tờ giấy: những địa chỉ này, những trường này, những lời từ chối này. Đi tới đó bằng cách nào là việc của bạn. Dành ra một buổi tối, đóng các bài trước lại, và chỉ mở ra khi bí.'],
  khoi: [
    h('1. The contract', '1. Hợp đồng'),
    p('**A line** has exactly these fields: `code`, `receiver`, `district`, `depot`, `weight_kg`, `fee`, `cod`, `status`, `promised`. Everything else in the data (telephone, address, sender, driver, note) must never go out.', '**Một dòng** có đúng các trường: `code`, `receiver`, `district`, `depot`, `weight_kg`, `fee`, `cod`, `status`, `promised`. Mọi thứ khác trong dữ liệu (điện thoại, địa chỉ, người gửi, tài xế, ghi chú) không bao giờ được ra ngoài.'),
    bang([['Question', 'Câu hỏi'], ['Good answer', 'Câu trả lời tốt'], ['Refusals', 'Từ chối']],
      ['`GET /v1/parcels`', ['200, `{items, total, limit, offset}`; lines sorted by code; `total` counts all that fit', '200, `{items, total, limit, offset}`; các dòng sắp theo mã; `total` đếm mọi đơn khớp'], ['422 for a value outside the limits and for an unknown name', '422 cho giá trị ngoài giới hạn và cho tên lạ']],
      ['`GET /v1/parcels/{code}`', ['200, a line plus `events`: a list of `{at, kind}` from `world.events`, the oldest first; for a new parcel `[]`', '200, một dòng kèm `events`: danh sách `{at, kind}` lấy từ `world.events`, cũ nhất đứng đầu; đơn mới thì `[]`'], ['422 if the code is not SM- and four digits, 404 if unknown', '422 nếu mã không phải SM- và bốn chữ số, 404 nếu không có']],
      ['`POST /v1/parcels`', ['201, the new line; header `location` is `/v1/parcels/` and the code', '201, dòng mới; header `location` là `/v1/parcels/` cộng mã'], ['422 for a bad or missing or unknown field, and for a body that is not JSON; nothing is kept then, and no code is used up', '422 cho trường sai, thiếu hoặc lạ, và cho phần thân không phải JSON; khi đó không giữ lại gì, cũng không tốn mã nào']],
      ['`DELETE /v1/parcels/{code}`', ['204 without a body; from then on the code is unknown', '204 không có thân; từ đó mã này là không có'], ['409 unless the status is `waiting`; 404; 422', '409 nếu trạng thái khác `waiting`; 404; 422']],
      ['`GET /v1/parcels/{code}/label`', ['200, `{code, label}`; the label comes from `make_label` in `label.py`', '200, `{code, label}`; nhãn lấy từ `make_label` trong `label.py`'], '404; 422'],
      ['`GET /v1/health`', ['200, `{"ok": true}`, within one second, even while 30 labels are being printed', '200, `{"ok": true}`, trong vòng một giây, kể cả khi đang in 30 nhãn'], '']),
    p('**Query of the list:** `depot` (HN, HUE, SG); `status`, may be repeated (waiting, on_truck, delivered, returned, lost); `limit` 1 to 50, default 10; `offset` from 0, default 0.', '**Truy vấn của danh sách:** `depot` (HN, HUE, SG); `status`, được lặp lại (waiting, on_truck, delivered, returned, lost); `limit` từ 1 tới 50, mặc định 10; `offset` từ 0, mặc định 0.'),
    p('**Form of a new parcel:** `receiver` 1 to 80 letters; `phone` 8 to 15; `address` 3 to 120; `district` 2 to 40; `depot`; `weight_kg` above 0, at most 30; `cod` a whole number from 0 to 20,000,000, default 0. All others are required. We work out: `fee` = 15,000 + 3,000 for each **full** kilogram; `status` = `waiting`; `promised` = `TODAY` plus 3 days; the code: the highest number so far plus one. A code is never used twice, not even after a cancellation.', '**Tờ khai đơn mới:** `receiver` từ 1 tới 80 chữ; `phone` từ 8 tới 15; `address` từ 3 tới 120; `district` từ 2 tới 40; `depot`; `weight_kg` trên 0, tối đa 30; `cod` là số đồng nguyên từ 0 tới 20.000.000, mặc định 0. Các trường khác đều bắt buộc. Phần ta tự tính: `fee` = 15.000 + 3.000 cho mỗi kilôgam **tròn**; `status` = `waiting`; `promised` = `TODAY` cộng 3 ngày; mã: số lớn nhất từ trước tới giờ cộng một. Một mã không bao giờ dùng hai lần, kể cả sau khi huỷ.'),
    p('**Every refusal**, also for an unknown path and a wrong method, has the content type `application/problem+json` and `title`, `status` (the same number), `detail` (a text). A 405 keeps its header `allow`. A 422 also has `errors`, a list of `{field, message}` that names every wrong field of the form or the query, and neither it nor `detail` quotes what was sent.', '**Mọi lời từ chối**, kể cả cho đường lạ và phương thức sai, có kiểu nội dung `application/problem+json` và các trường `title`, `status` (đúng con số đó), `detail` (một câu chữ). Số 405 giữ header `allow`. Số 422 có thêm `errors`, danh sách `{field, message}` nêu tên mọi trường sai của tờ khai hay phần truy vấn; cả nó lẫn `detail` đều không trích lại thứ người ta gửi.'),
    p('**The paper** `/openapi.json` describes the form of every good answer with the names of its fields, and mentions 404 for the three routes with a code and 409 for the cancellation.', '**Tờ giấy** `/openapi.json` mô tả dạng của mọi câu trả lời tốt, có đủ tên các trường, và có nêu 404 cho ba đường có mã đơn, 409 cho việc huỷ.'),
    h('2. The marker asks from the outside', '2. Bộ chấm hỏi từ bên ngoài'),
    p('`check_lab1.py` is in the project folder, and so is `label.py`. It talks to your server over HTTP and does not look at your code, so one file or ten, `def` or `async def`, everything is allowed. Let us start with a server that knows only one of the routes:', '`check_lab1.py` nằm sẵn trong thư mục dự án, `label.py` cũng vậy. Nó nói chuyện với máy chủ của bạn qua HTTP và không nhìn vào mã, nên một tệp hay mười tệp, `def` hay `async def`, gì cũng được. Hãy bắt đầu với một máy chủ mới biết đúng một đường:'),
    chay({ id: '1-7-bat-dau', o: '1-7-lab', co: ['world.py', 'label.py', 'check_lab1.py'], app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI

app = FastAPI(title="Tra Đơn", version="1")


@app.get("/v1/health")
def health() -> dict[str, bool]:
    return {"ok": True}
` }, lenh: 'uv run check_lab1.py' }),
    p('Each line shows the first thing that is not right. Take them from top to bottom. You may run it as often as you like; it creates and cancels parcels of its own, and a restart of your server cleans everything up. (`fastapi dev` restarts by itself whenever you save a file.)', 'Mỗi dòng cho biết điều đầu tiên chưa đúng. Cứ làm từ trên xuống. Chạy lại bao nhiêu lần tuỳ thích; nó tự tạo và tự huỷ đơn của nó, và khởi động lại máy chủ là mọi thứ sạch như cũ. (`fastapi dev` tự khởi động lại mỗi khi bạn lưu tệp.)'),
    h('3. Points', '3. Điểm'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Thirteen groups of questions, 5 points each', 'Mười ba nhóm câu hỏi, mỗi nhóm 5 điểm'], '`check_lab1.py`', '65'],
      [['The rules (fee, codes, who may be cancelled) can be read and tested without HTTP', 'Các luật (cước, mã đơn, đơn nào được huỷ) đọc được và kiểm được mà không cần HTTP'], ['a person, or yourself after a night', 'một người khác, hoặc chính bạn sau một đêm'], '15'],
      [['Names, and no line that nobody needs', 'Đặt tên, và không có dòng nào thừa'], ['a person', 'một người khác'], '5'],
      [['Half a page: three things that this marker cannot see, and how you would find them', 'Nửa trang giấy: ba điều mà bộ chấm này không thấy được, và bạn sẽ tìm ra chúng bằng cách nào'], ['a person', 'một người khác'], '15']),
    p('How far can you trust the marker? We tried it from both sides. Two solutions of different build got full marks, and out of 67 mistakes that we planted one after the other, each cost points. Then another AI that had not seen the marker planted 16 mistakes of its own. **It caught 11 and let 5 through**; besides, it took points off two answers that the contract allows. One thinks of the mistakes one already looks for. After that we went through the contract sentence by sentence, tried both ends of every limit and planted 45 more; now all 112 are caught. That is again our own count, and the honest number remains 11 of 16. The last line of the table is meant seriously.', 'Tin bộ chấm này tới đâu? Chúng tôi đã thử nó từ hai phía. Hai lời giải dựng khác kiểu nhau đều trọn điểm, và trong 67 lỗi cài vào lần lượt từng cái, cái nào cũng mất điểm. Rồi một AI khác, không xem bộ chấm, tự cài 16 lỗi của mình. **Nó bắt được 11, để lọt 5**; ngoài ra còn trừ oan hai kiểu làm mà hợp đồng cho phép. Người ta chỉ nghĩ ra những lỗi mình vốn đã để mắt tới. Sau đó chúng tôi đi lại từng câu của hợp đồng, thử cả hai đầu của mọi giới hạn, và cài thêm 45 lỗi; giờ cả 112 đều bị bắt. Đó lại là con số do chính chúng tôi đếm, còn con số thành thật vẫn là 11 trên 16. Dòng cuối của bảng là nói nghiêm túc đấy.'),
    phaiRa(CHAM),
    bay(['writing for the marker', 'viết cho bộ chấm vừa lòng'], 'If you ask an AI to “make `check_lab1.py` green”, it reads the file and finds the shortest way. You then have 65 points and cannot explain a line in the interview. Give it the contract instead, or better, only a question about the one place where you are stuck.', 'Nếu bạn bảo AI “làm cho `check_lab1.py` xanh”, nó sẽ đọc tệp đó và tìm đường ngắn nhất. Khi ấy bạn có 65 điểm mà vào phỏng vấn không giải thích được dòng nào. Hãy đưa cho nó tờ hợp đồng, hoặc hay hơn, chỉ hỏi về đúng một chỗ bạn đang bí.'),
    ma('text', `
⟦Stuck?|||Bí à?⟧
  ⟦the typing mistake in the query     1.2, part 3|||tên gõ sai trong truy vấn            1.2, mục 3⟧
  ⟦fourteen fields in, nine out        1.3, part 2|||mười bốn trường vào, chín trường ra  1.3, mục 2⟧
  ⟦404 of an unknown path              1.4, part 3|||404 của đường lạ                     1.4, mục 3⟧
  ⟦409 is missing on the paper         1.5, part 1|||tờ giấy thiếu 409                    1.5, mục 1⟧
  ⟦/v1/health takes three seconds      1.6, part 4|||/v1/health mất ba giây               1.6, mục 4⟧
`),
    ],
  lab: { phut: 120, viec: [
    ['Build the six routes. Aim for 65 points from the marker.', 'Dựng sáu đường. Nhắm tới 65 điểm của bộ chấm.'],
    ['Write the half page about what the marker cannot see. A hint: what happens to your parcels when the server stops? What if two people cancel the same parcel at the same moment? Who is asking at all?', 'Viết nửa trang về những gì bộ chấm không thấy. Gợi ý: máy chủ tắt thì đơn của bạn đi đâu? Hai người cùng huỷ một đơn đúng một lúc thì sao? Mà rốt cuộc ai đang hỏi vậy?'],
  ], dat: ['`65 of 65 points`, and somebody else has read your half page.', '`65 of 65 points`, và có người khác đã đọc nửa trang của bạn.'],
  giai: [p('One of many ways, in a single file so that it can be read from top to bottom. The second solution, with which we tried the marker, keeps the parcels in a class of their own, has every route as `async def`, and calls the printer with `run_in_threadpool`.', 'Một trong nhiều cách, gói trong một tệp để đọc liền từ trên xuống. Lời giải thứ hai mà chúng tôi dùng để thử bộ chấm thì giữ đơn trong một lớp riêng, đường nào cũng viết `async def`, và gọi máy in bằng `run_in_threadpool`.'), { ve: CHAM.ve }] },
  tu: [['contract', 'What the outside may rely on. The inside is free.', 'Những gì bên ngoài được dựa vào. Bên trong thì tự do.', 'hợp đồng'], ['black box test', 'Asking only from the outside, without looking at the code.', 'Chỉ hỏi từ bên ngoài, không nhìn vào mã.', 'kiểm hộp đen']],
  chot: [['First the contract, then the code.', 'Hợp đồng trước, mã sau.'], ['A marker finds what it asks for. Ask yourself what it does not ask.', 'Bộ chấm chỉ tìm thấy cái nó hỏi. Hãy tự hỏi nó chưa hỏi gì.']],
});

const B8 = quiz({
  so: '1.8', slug: 'fa-1-8-quiz', ten: ['Chapter 1 quiz', 'Kiểm tra Chương 1'],
  moTa: '10 câu: tuỳ chọn, thứ tự đường, tên lạ trong truy vấn, đổi kiểu, trường thừa, model trả về, return hay raise, dạng lỗi chung, thay đổi phá vỡ, async def với lời gọi chặn.',
  lead: ['Ten small situations. In each of them something looks right at first sight.', 'Mười tình huống nhỏ. Tình huống nào cũng có một chỗ thoạt nhìn tưởng đúng.'],
  tuKiem: [['My Lab 1 has 65 points, and I can explain every route.', 'Lab 1 của tôi được 65 điểm, và đường nào tôi cũng giải thích được.'], ['I can say what `extra="forbid"` prevents.', 'Tôi nói được `extra="forbid"` ngăn chuyện gì.'], ['I have seen `/health` wait beside a blocking route.', 'Tôi đã thấy `/health` phải chờ bên cạnh một đường bị chặn.']],
  vt: [1, 3, 0, 2, 2, 0, 3, 1, 0, 2],
  cau: [
    [['`def find(depot: str | None)`. Somebody calls `/parcels` without a query. What comes?', '`def find(depot: str | None)`. Có người gọi `/parcels` không kèm truy vấn. Nhận được gì?'], [['422, `depot` is missing', '422, thiếu `depot`'], ['200, `depot` is `None`', '200, `depot` là `None`'], ['200, `depot` is an empty text', '200, `depot` là chuỗi rỗng'], ['404, the path does not fit', '404, đường không khớp']], ['`None` is an allowed value here, but there is no default. Only `= None` makes it optional. Lesson 1.1.', 'Ở đây `None` là giá trị được phép, nhưng không có mặc định. Phải có `= None` mới thành tuỳ chọn. Bài 1.1.']],
    [['`/parcels/{code}` stands above `/parcels/late`. Who answers `/parcels/late`?', '`/parcels/{code}` đứng trên `/parcels/late`. Ai trả lời `/parcels/late`?'], [['The first one, with `code` = `late`', 'Đường đầu, với `code` = `late`'], ['The second one, because it fits more closely', 'Đường thứ hai, vì nó khớp sát hơn hẳn'], ['Nobody, the server does not start', 'Không ai, máy chủ không khởi động được'], ['Both, one after the other', 'Cả hai, lần lượt']], ['From top to bottom, the first that fits. Lesson 1.1.', 'Dò từ trên xuống, cái đầu tiên khớp thì lấy. Bài 1.1.']],
    [['A partner asks `/parcels?depott=HUE` and gets all 120 parcels. What would have helped him?', 'Một đối tác hỏi `/parcels?depott=HUE` và nhận cả 120 đơn. Điều gì đã có thể giúp họ?'], [['A query model that forbids unknown names', 'Một model cho truy vấn, cấm tên lạ'], ['A much lower limit for the number of lines', 'Một giới hạn số dòng thấp hơn hẳn bây giờ'], ['An enum for the three depots', 'Một enum cho ba kho'], ['A response model on this route', 'Một model trả về cho đường này']], ['The enum checks the value of `depot`; here the name itself was wrong. Lessons 1.1 and 1.2.', 'Enum kiểm giá trị của `depot`; ở đây chính cái tên đã sai. Bài 1.1 và 1.2.']],
    [['`cod: int`, and the body says `"cod": 7000.5`. What does Pydantic do?', '`cod: int`, còn phần thân ghi `"cod": 7000.5`. Pydantic làm gì?'], [['It refuses the value', 'Từ chối giá trị đó'], ['It rounds down to 7000', 'Làm tròn xuống 7000'], ['It rounds up to 7001', 'Làm tròn lên 7001'], ['It keeps 7000.5 as it is', 'Giữ nguyên 7000.5']], ['Something would be lost, so it says no. `7000.0` and `"7000"` are accepted. Lesson 1.2.', 'Đổi thì mất thông tin, nên nó từ chối. `7000.0` và `"7000"` thì được. Bài 1.2.']],
    [['A form has no field `fee`; a sender adds `"fee": 0`. With Pydantic’s default, what happens?', 'Tờ khai không có trường `fee`; người gửi thêm `"fee": 0`. Theo mặc định của Pydantic thì sao?'], [['It is dropped, and nobody is told', 'Bị bỏ đi, và không ai được báo'], ['It is refused with 422, naming the field', 'Bị từ chối bằng 422, kèm tên trường'], ['The parcel is free', 'Đơn hàng có giá 0 đồng'], ['It is kept as an extra attribute', 'Được giữ như một thuộc tính thêm']], ['The sender believes it has worked. `extra="forbid"` says no aloud. Lesson 1.2.', 'Người gửi tưởng là đã xong. `extra="forbid"` thì nói “không” thành tiếng. Bài 1.2.']],
    [['Next month the row in the database gets a column `profit`. Which route sends it out?', 'Tháng sau dòng dữ liệu có thêm cột `profit`. Đường nào gửi nó ra ngoài?'], [['The one that removes `internal_note` from the row', 'Đường gỡ `internal_note` khỏi dòng dữ liệu'], ['The one with `response_model=PublicParcel`', 'Đường có `response_model=PublicParcel`'], ['The one that builds a `PublicParcel` itself, field by field', 'Đường tự dựng một `PublicParcel`, điền từng trường'], ['The one that answers 204', 'Đường trả lời 204']], ['A list of what is forbidden does not know new columns. Lesson 1.3.', 'Danh sách cấm không biết tới cột mới. Bài 1.3.']],
    [['Code: `return HTTPException(404, "no parcel")`. What does the caller get?', 'Mã: `return HTTPException(404, "no parcel")`. Bên gọi nhận được gì?'], [['200 with `404` in the text', '200, trong nội dung có số `404`'], ['404 with the text as `detail`', '404, với câu chữ nằm ở `detail`'], ['500, because it is an exception', '500, vì đó là một ngoại lệ'], ['204, because nothing is raised', '204, vì không có gì được ném ra']], ['It is returned like any other object. Only `raise` makes it a refusal. Lesson 1.4.', 'Nó được trả về như mọi đối tượng khác. Phải `raise` mới thành lời từ chối. Bài 1.4.']],
    [['Your own refusals have the common form, but the 404 of an unknown path has not. Why?', 'Lời từ chối của bạn đã theo dạng chung, nhưng 404 của đường lạ thì chưa. Vì sao?'], [['The handler is registered for the class of FastAPI', 'Trình xử lý được đăng ký cho lớp của FastAPI'], ['A 404 can never have a body that we have written', 'Số 404 không bao giờ có phần thân do ta tự viết ra'], ['Uvicorn answers before FastAPI is asked', 'Uvicorn trả lời trước khi hỏi tới FastAPI'], ['Unknown paths need a route of their own', 'Đường lạ cần có một đường riêng cho nó']], ['Starlette raises that 404 with its own class, the parent. Register the parent. Lesson 1.4.', 'Starlette ném số 404 đó bằng lớp của nó, tức là lớp cha. Hãy đăng ký lớp cha. Bài 1.4.']],
    [['Which change can break an app that already uses your API?', 'Thay đổi nào có thể làm vỡ một ứng dụng đang dùng API của bạn?'], [['A new required field in the form', 'Thêm một trường bắt buộc vào tờ khai'], ['A new field in the answer', 'Thêm một trường vào câu trả lời'], ['A new optional query parameter', 'Thêm một tham số truy vấn tuỳ chọn'], ['A new route next to the old ones', 'Thêm một đường mới cạnh các đường cũ']], ['The old app does not send it, and gets 422 from now on. Lesson 1.5.', 'Ứng dụng cũ không gửi trường đó, và từ nay nhận 422. Bài 1.5.']],
    [['A route under `async def` calls an ordinary, slow library. Fifty people ask at once. Who waits?', 'Một đường viết `async def` gọi một thư viện thông thường, chạy chậm. Năm mươi người hỏi cùng lúc. Ai phải chờ?'], [['Everybody, on all routes of the process', 'Tất cả, trên mọi đường của tiến trình đó'], ['Only the fifty, and all for the same short time', 'Chỉ năm mươi người đó, cùng chờ một khoảng ngắn'], ['Ten of them; forty have a thread', 'Mười người; bốn mươi người có luồng'], ['Nobody, that is what `async` is for', 'Không ai, `async` sinh ra để làm vậy']], ['Without `await` the loop stands still. With `def` the third answer would come close. Lesson 1.6.', 'Thiếu `await` thì vòng lặp đứng im. Nếu viết `def` thì chuyện bốn mươi luồng mới đúng. Bài 1.6.']],
  ],
});

export default [B6, B7, B8];
