/** Chương 9 — bất đồng bộ. 9.1 coroutine, 9.2 TaskGroup, 9.3 khi nào có ích, 9.4 lỗi hay gặp. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai } from './_chung.mjs';
import { DOI_TAC } from './_doi-tac.mjs';

const B1 = bai({
  so: '9.1', slug: 'py-9-1-async-await', ten: ['async def, await, and the event loop', 'async def, await, và event loop'],
  h2: ['A coroutine is a recipe, not a meal', 'Coroutine là công thức nấu, chưa phải bữa ăn'],
  moTa: 'Gọi async def chỉ tạo coroutine, chưa chạy gì; await, asyncio.run và create_task; đường đi của ba việc trên một dòng thời gian; quên await và lời cảnh báo; async with, async for, generator bất đồng bộ; await được phép đứng ở đâu.',
  lead: ['The event loop itself you know from JavaScript: one thread, a queue, and everything that waits lets others go first. Python has the same loop and the same words, and one difference that decides about nearly every mistake: a promise is already running, a coroutine is not.', 'Event loop thì bạn đã biết từ JavaScript: một luồng, một hàng đợi, việc nào đang chờ thì nhường việc khác. Python có cùng vòng lặp đó và cùng các từ đó, chỉ khác một điểm, mà gần như mọi lỗi đều từ điểm này ra: promise thì đã chạy rồi, coroutine thì chưa.'],
  khoi: [
    h('1. Calling is not running', '1. Gọi chưa phải là chạy'),
    chay({ id: '9-1-coroutine', tep: { 'recipe.py': `
import asyncio


async def fetch(name):
    print("start", name)
    await asyncio.sleep(0.1)
    print("done", name)
    return name.upper()


recipe = fetch("a")                       # ⟦nothing is printed|||chưa in ra gì cả⟧
print(type(recipe).__name__)
print(asyncio.run(recipe))                # ⟦now it runs|||giờ mới chạy⟧
` }, lenh: 'python3 recipe.py' }),
    p('In JavaScript `fetch("a")` would have printed “start a” at once. In Python the call only makes an object of type `coroutine`. Three things make it run: `asyncio.run(…)` from normal code, `await` inside another coroutine, and a **task**.', 'Trong JavaScript thì `fetch("a")` đã in ngay “start a”. Trong Python, lời gọi chỉ tạo ra một đối tượng kiểu `coroutine`. Có ba cách làm cho nó chạy: `asyncio.run(…)` từ mã thường, `await` bên trong một coroutine khác, và một **task**.'),
    h('2. One after the other, or overlapping', '2. Lần lượt, hay chồng lên nhau'),
    chay({ id: '9-1-task', motLan: true, tep: { 'two_ways.py': `
import asyncio
import time


async def fetch(name, seconds):
    print(f"  {name} starts")
    await asyncio.sleep(seconds)
    print(f"  {name} is ready")
    return name


async def one_by_one():
    return [await fetch("A", 0.2), await fetch("B", 0.1)]


async def overlapping():
    a = asyncio.create_task(fetch("A", 0.2))       # ⟦put on the stove|||đặt lên bếp⟧
    b = asyncio.create_task(fetch("B", 0.1))
    return [await a, await b]                      # ⟦wait for the results|||chờ kết quả⟧


for way in (one_by_one, overlapping):
    start = time.perf_counter()
    print(way.__name__, asyncio.run(way()), f"{time.perf_counter() - start:.1f} s")
` }, lenh: 'python3 two_ways.py' }),
    hinh(`
one_by_one    A ====================
              B                     ==========
              0                    0.2       0.3 s

overlapping   A ====================
              B ==========
              0         0.1        0.2 s
`, `
one_by_one    A ====================
              B                     ==========
              0                    0,2       0,3 giây

overlapping   A ====================
              B ==========
              0         0,1        0,2 giây
`),
    p('`await fetch(…)` says: run this now, and I wait. `create_task` says: start it as soon as you can, I go on. A list of `await`s one below the other is therefore always slow, however “async” it looks. Lesson 9.2 shows a better form than single tasks.', '`await fetch(…)` nghĩa là: chạy cái này đi, tôi đợi. `create_task` nghĩa là: lúc nào được thì bắt đầu, tôi đi tiếp. Vì vậy một dãy `await` xếp dọc thì lúc nào cũng chậm, dù trông có vẻ “async”. Bài 9.2 cho thấy cách viết tốt hơn từng task lẻ.'),
    h('3. The forgotten await', '3. Quên await'),
    chay({ id: '9-1-quen', tep: { 'forgotten.py': `
import asyncio


async def save(order):
    await asyncio.sleep(0)
    print("saved", order)


async def main():
    save("SM-1")                          # ⟦await is missing|||thiếu await⟧
    print("everything is fine")


asyncio.run(main())
` }, lenh: 'python3 forgotten.py' }),
    p('No error, exit code 0, and the order was never saved. The only trace is a `RuntimeWarning` in the log. Make it loud: pyright reports it (`reportUnusedCoroutine`), pytest with `filterwarnings = ["error"]` turns red. The sister of this mistake is `if is_paid(order):` with an async function: a coroutine is always true.', 'Không lỗi, mã thoát 0, và đơn chưa bao giờ được lưu. Dấu vết duy nhất là một dòng `RuntimeWarning` trong log. Hãy cho nó kêu to: pyright có báo (`reportUnusedCoroutine`), pytest có `filterwarnings = ["error"]` thì đỏ. Chị em của lỗi này là `if is_paid(order):` với một hàm async: coroutine lúc nào cũng đúng.'),
    h('4. async with, async for', '4. async with, async for'),
    chay({ id: '9-1-for', tep: { 'partner.py': DOI_TAC, 'feed.py': `
import asyncio
from collections.abc import AsyncIterator

import httpx
from partner import partner


async def orders(client: httpx.AsyncClient) -> AsyncIterator[dict]:
    params: dict[str, str] = {}
    while True:
        answer = await client.get("/feed", params=params)
        page = answer.raise_for_status().json()
        for order in page["items"]:
            yield order
        if page["next"] is None:
            return
        params = {"after": page["next"]}


async def main(url: str) -> None:
    async with httpx.AsyncClient(base_url=url) as client:
        codes = [order["code"] async for order in orders(client)]
    print(len(codes), codes[-1])


with partner() as url:
    asyncio.run(main(url))
` }, an: ['partner.py'], lenh: 'python3 feed.py' }),
    p('(`partner.py` is the file from Lesson 8.1.) The word `async` in front of `with` and `for` means that entering, leaving or getting the next item may have to wait. An `async def` with `yield` is an asynchronous generator; it has no `yield from`, therefore the inner `for`.', '(`partner.py` là tệp ở Bài 8.1.) Chữ `async` đứng trước `with` và `for` nghĩa là lúc vào, lúc ra hay lúc lấy phần tử kế tiếp có thể phải chờ. `async def` có `yield` là generator bất đồng bộ; nó không có `yield from`, nên phải viết vòng `for` bên trong.'),
    js(['`const p = fetchIt()`', '`t = asyncio.create_task(fetch_it())`', ['The call alone does nothing in Python.', 'Trong Python, chỉ gọi thì chưa chạy gì.']], ['`await p`', '`await t`', ''], ['`setTimeout`, `await sleep(1000)`', '`await asyncio.sleep(1)`', ['Seconds.', 'Tính bằng giây.']], [['top-level `await`', '`await` ở ngoài cùng'], '`asyncio.run(main())`', ['Only notebooks allow `await` directly.', 'Chỉ notebook mới cho viết `await` trực tiếp.']], ['`for await (const x of xs)`', '`async for x in xs`', '']),
    bay(['`asyncio.run` inside `async def`', '`asyncio.run` bên trong `async def`'], '`RuntimeError: asyncio.run() cannot be called from a running event loop`. There is one `run`, at the very outside; inside you only `await`. In a notebook a loop is already running, so there it is `await main()` without `run`.', '`RuntimeError: asyncio.run() cannot be called from a running event loop`. Chỉ có một `run`, ở tít ngoài cùng; bên trong chỉ `await`. Notebook đã có sẵn một vòng lặp đang chạy, nên ở đó viết `await main()`, không `run`.'),
    kexau('A forgotten `await` before a check is a gift: `if not check_password(user, text): refuse()` with an async `check_password` never refuses anybody, because a coroutine is true. All tests with the right password are green.\nDefence: a test with the **wrong** password for every door, pyright in strict mode in CI, and warnings as errors.', 'Quên `await` trước một phép kiểm là món quà cho kẻ xấu: `if not check_password(user, text): refuse()` mà `check_password` là hàm async thì không bao giờ từ chối ai, vì coroutine luôn đúng. Mọi test với mật khẩu đúng đều xanh.\nCách phòng: cửa nào cũng phải có một test với mật khẩu **sai**, pyright chế độ strict trong CI, và coi cảnh báo là lỗi.'),
  ],
  lab: { phut: 20, viec: [
    ['Predict on paper what the program below prints, line by line. Then run it.', 'Đoán ra giấy chương trình dưới đây in gì, từng dòng một. Rồi chạy thử.'],
    ['Change **one** line so that “tea” and “toast” are prepared at the same time, and predict again.', 'Sửa **một** dòng để “tea” và “toast” được làm cùng lúc, rồi đoán lại.'],
  ], dat: ['both predictions are right, and you can say at which `await` the change happens.', 'cả hai lần đều đoán đúng, và bạn nói được chỗ chuyển việc xảy ra ở `await` nào.'],
  giai: [chay({ id: '9-1-lab', tep: { 'breakfast.py': `
#---
import asyncio


async def make(what, seconds):
    print("begin", what)
    await asyncio.sleep(seconds)
    print("end", what)


async def slow():
    first = make("tea", 0.1)
    print("waiting")
    await make("toast", 0.05)
    await first


if __name__ == "__main__":
    asyncio.run(slow())
`, 'faster.py': `
import asyncio

from breakfast import make


async def fast():
    first = asyncio.create_task(make("tea", 0.1))     # ⟦the changed line|||dòng được sửa⟧
    print("waiting")
    await make("toast", 0.05)
    await first


asyncio.run(fast())
` }, lenh: ['python3 breakfast.py', 'python3 faster.py'] }), p('First program: `first` is only a recipe, so tea begins after the toast. Second program: both overlap, and yet “begin toast” stands before “begin tea”: a task starts only when the running coroutine has to wait for the first time, here at the `sleep` of the toast.', 'Chương trình đầu: `first` mới chỉ là công thức, nên trà bắt đầu sau bánh mì. Chương trình sau: hai việc chồng lên nhau, vậy mà “begin toast” vẫn đứng trước “begin tea”: task chỉ bắt đầu khi coroutine đang chạy phải chờ lần đầu tiên, ở đây là chỗ `sleep` của bánh mì.')] },
  tu: [['coroutine', 'What the call of an `async def` gives; runs only when awaited.', 'Thứ nhận được khi gọi `async def`; phải await mới chạy.'], ['task', 'A coroutine that has been handed to the loop.', 'Coroutine đã giao cho vòng lặp.'], ['event loop', 'Decides which waiting piece goes on next.', 'Quyết định việc nào đang chờ được chạy tiếp.', 'vòng lặp sự kiện'], ['asynchronous generator', '`async def` with `yield`.', '`async def` có `yield`.', 'generator bất đồng bộ']],
  chot: [['The call makes a coroutine; `await`, `run` or a task makes it run.', 'Gọi thì tạo coroutine; `await`, `run` hoặc task mới làm nó chạy.'], ['`await`s one below the other never overlap.', 'Các `await` xếp dọc không bao giờ chồng lên nhau.'], ['One `asyncio.run`, at the outside.', 'Một `asyncio.run` duy nhất, ở ngoài cùng.'], ['Never awaited = never happened: turn the warning into an error.', 'Chưa await = chưa xảy ra: hãy biến cảnh báo thành lỗi.']],
  nguon: [['Coroutines and tasks', ['The official chapter.', 'Chương chính thức.'], 'https://docs.python.org/3/library/asyncio-task.html'], ['A conceptual overview of asyncio', ['Written for people who want to understand it.', 'Viết cho người muốn hiểu bên trong.'], 'https://docs.python.org/3/howto/a-conceptual-overview-of-asyncio.html']],
  lien: [[['The event loop, step by step', 'Event loop, từng bước'], ['With animations, in Web Foundations.', 'Có mô phỏng, ở Web Foundations.'], '/courses/web-foundations/learn?lessonSlug=wf-5-1-event-loop']],
});

const B2 = bai({
  so: '9.2', slug: 'py-9-2-gather-task', ten: ['Running things concurrently: gather and tasks', 'Chạy song song: gather và task'],
  h2: ['Start many, limit them, and stop them all when it matters', 'Khởi động nhiều, giới hạn chúng, và dừng tất cả khi cần'],
  moTa: 'TaskGroup: một việc hỏng thì các việc khác bị huỷ, except*; gather với return_exceptions khi cần giữ phần đã xong; Semaphore cho “mỗi lúc tối đa mười”; asyncio.timeout cho cả lời gọi; as_completed để có kết quả sớm.',
  lead: ['Two questions decide about the form. What should happen to the others if one fails? And how many may run at the same time? In JavaScript the answers are hidden in libraries; Python has them built in.', 'Có hai câu hỏi quyết định cách viết. Một việc hỏng thì các việc kia ra sao? Và được chạy cùng lúc bao nhiêu? Trong JavaScript câu trả lời nằm trong thư viện; Python có sẵn.'],
  khoi: [
    h('1. TaskGroup: all or nothing', '1. TaskGroup: được cả hoặc không gì cả'),
    chay({ id: '9-2-group', tep: { 'group.py': `
import asyncio


async def load(name, seconds, broken=False):
    try:
        await asyncio.sleep(seconds)
        if broken:
            raise ValueError(f"{name} is broken")
        print(name, "loaded")
        return name
    except asyncio.CancelledError:
        print(name, "cancelled")
        raise                                       # ⟦never swallow it|||đừng bao giờ nuốt⟧


async def main():
    async with asyncio.TaskGroup() as group:
        price = group.create_task(load("prices", 0.02))
        stock = group.create_task(load("stock", 0.01))
    print([price.result(), stock.result()])         # ⟦here both are finished|||tới đây cả hai đã xong⟧

    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(load("orders", 0.05))
            group.create_task(load("customers", 0.01, broken=True))
    except* ValueError as errors:
        print("failed:", [str(e) for e in errors.exceptions])


asyncio.run(main())
` }, lenh: 'python3 group.py' }),
    p('At the end of the block all tasks are finished, one way or the other; none keeps running in the background. If one fails, the others are cancelled at their next `await`. Because several can fail at once, the error is an `ExceptionGroup`, and `except*` takes the members of one type out of it.', 'Hết khối thì mọi task đều đã kết thúc, cách này hay cách khác; không cái nào chạy sót ở phía sau. Một cái hỏng thì các cái khác bị huỷ ở `await` kế tiếp. Vì có thể nhiều cái hỏng cùng lúc nên lỗi là một `ExceptionGroup`, và `except*` lấy ra những lỗi thuộc một loại.'),
    bang([['', ''], '`TaskGroup`', '`gather(…, return_exceptions=True)`'], [['one fails', 'một cái hỏng'], ['the others are cancelled', 'các cái khác bị huỷ'], ['the others go on', 'các cái khác chạy tiếp']], [['take it when', 'dùng khi'], ['the parts are only useful together: a page made of three answers', 'các phần chỉ có ích khi đủ bộ: một trang ghép từ ba câu trả lời'], ['each part counts for itself: 200 orders', 'phần nào tính phần đó: 200 đơn']], [['danger', 'nguy hiểm'], ['finished work of the others is lost', 'phần các cái khác đã làm bị mất'], ['nobody looks at the errors in the list', 'không ai xem các lỗi nằm trong list']]),
    h('2. At most ten at a time', '2. Mỗi lúc nhiều nhất mười'),
    chay({ id: '9-2-sem', motLan: true, tep: { 'limit.py': `
import asyncio
import time

running = most = 0


async def call(number):
    global running, most
    running += 1
    most = max(most, running)
    await asyncio.sleep(0.05)
    running -= 1
    return number


async def main(count, at_once):
    gate = asyncio.Semaphore(at_once)

    async def guarded(number):
        async with gate:                            # ⟦waits until a place is free|||chờ tới khi có chỗ trống⟧
            return await call(number)

    return await asyncio.gather(*(guarded(n) for n in range(count)))


start = time.perf_counter()
results = asyncio.run(main(count=40, at_once=10))
print(len(results), "calls, most at once:", most)
print(f"{time.perf_counter() - start:.1f} s instead of {40 * 0.05:.1f}")
` }, lenh: 'python3 limit.py' }),
    p('A semaphore is a car park with ten places. The gate stands **around** the call, inside the coroutine, not around `gather`. A limit for “at once” is not a limit “per minute”: ten fast calls at a time can still be a thousand per minute. That needs a pace as in Lesson 8.5, in a version for asyncio:', 'Semaphore là bãi xe có mười chỗ. Cái cổng đứng **quanh** lời gọi, bên trong coroutine, không phải quanh `gather`. Giới hạn “cùng lúc” không phải giới hạn “mỗi phút”: mười lời gọi nhanh mỗi lượt vẫn có thể thành một nghìn mỗi phút. Chuyện đó cần bộ giữ nhịp như ở Bài 8.5, bản dành cho asyncio:'),
    chay({ id: '9-2-nhip', motLan: true, tep: { 'pace.py': `
import asyncio
import time


class Naive:
    def __init__(self, per_second):
        self.gap, self.next = 1 / per_second, time.monotonic()

    async def wait(self):
        now = time.monotonic()
        await asyncio.sleep(max(0, self.next - now))      # ⟦read, wait …|||đọc, chờ …⟧
        self.next = max(now, self.next) + self.gap        # ⟦… and only then write|||… rồi mới ghi⟧


class Pace(Naive):
    async def wait(self):
        now = time.monotonic()
        start = max(now, self.next)
        self.next = start + self.gap                      # ⟦book the place first …|||giữ chỗ trước …⟧
        await asyncio.sleep(start - now)                  # ⟦… then wait|||… rồi mới chờ⟧


async def main(kind):
    pace, begin, starts = kind(per_second=20), time.monotonic(), []

    async def job():
        await pace.wait()
        starts.append(time.monotonic() - begin)

    await asyncio.gather(*(job() for _ in range(20)))
    print(f"{kind.__name__:<5}: 20 jobs, allowed 20 per second,",
          "the last one started after", f"{max(starts):.1f} s")


asyncio.run(main(Naive))
asyncio.run(main(Pace))
` }, lenh: 'python3 pace.py' }),
    p('Do not just replace `time.sleep` by `await asyncio.sleep`: then an `await` stands between reading and writing `self.next`, and all jobs get the same starting time. Book the place first, then wait. Lesson 9.4 gives this mistake its name.', 'Đừng chỉ thay `time.sleep` bằng `await asyncio.sleep`: khi đó giữa lúc đọc và lúc ghi `self.next` có một `await`, và mọi việc cùng nhận một giờ xuất phát. Giữ chỗ trước, rồi mới chờ. Bài 9.4 gọi tên lỗi này.'),
    h('3. A limit for the whole call', '3. Giới hạn cho cả lời gọi'),
    chay({ id: '9-2-het-gio', tep: { 'patience.py': `
import asyncio


async def slow(seconds):
    await asyncio.sleep(seconds)
    return "answer"


async def ask(seconds):
    try:
        async with asyncio.timeout(0.05):
            return await slow(seconds)
    except TimeoutError:
        return None


async def main():
    print(await asyncio.gather(ask(0.01), ask(5), ask(0.02)))


asyncio.run(main())
` }, lenh: 'python3 patience.py' }),
    p('Unlike the time limit of httpx, `asyncio.timeout` counts everything inside the block, with all repetitions and all pages. A good habit: one for each call and one for the whole job.', 'Khác với giới hạn của httpx, `asyncio.timeout` tính mọi thứ bên trong khối, gồm cả các lần thử lại và mọi trang. Thói quen tốt: một cái cho mỗi lời gọi và một cái cho cả công việc.'),
    h('4. Results as they come', '4. Xong cái nào lấy cái đó'),
    chay({ id: '9-2-as', tep: { 'progress.py': `
import asyncio


async def load(name, seconds):
    await asyncio.sleep(seconds)
    return name


async def main():
    work = [load("HN", 0.03), load("DN", 0.01), load("HCM", 0.02)]
    async for done in asyncio.as_completed(work):
        print("ready:", await done)


asyncio.run(main())
` }, lenh: 'python3 progress.py' }),
    p('Good for a progress bar, or for writing each result to the disk at once: if the program dies after 180 of 200, you have 180. (`gather` gives everything at the end, in the order in which you asked.)', 'Hợp để hiện thanh tiến độ, hoặc để ghi từng kết quả xuống đĩa ngay: chương trình chết sau 180 trên 200 thì bạn vẫn có 180. (`gather` đưa tất cả vào lúc cuối, theo thứ tự bạn hỏi.)'),
    js(['`Promise.all` + `AbortController`', '`asyncio.TaskGroup`', ['Cancelling is built in.', 'Huỷ là có sẵn.']], ['`Promise.allSettled`', '`gather(return_exceptions=True)`', ''], ['`p-limit(10)`', '`asyncio.Semaphore(10)`', ''], ['`AbortSignal.timeout`', '`asyncio.timeout`', ''], ['`Promise.race`', '`asyncio.wait(…, return_when=FIRST_COMPLETED)`', '']),
    bay(['the gate around everything', 'cổng bọc quanh tất cả'], '`async with gate: await gather(*200 calls)` takes **one** place and starts 200 calls. The semaphore belongs into the smallest function that makes one call. Measure once with a counter, as above, that the limit really holds.', '`async with gate: await gather(*200 lời gọi)` chỉ chiếm **một** chỗ mà khởi động 200 lời gọi. Semaphore phải nằm trong hàm nhỏ nhất, hàm thực hiện một lời gọi. Hãy đo một lần bằng bộ đếm như ở trên để chắc là giới hạn có hiệu lực.'),
    kexau('Without a limit, your service is an amplifier: one request to you (`?ids=1,2,3,…,5000`) becomes 5,000 calls to the partner, the database and the wallet, for an AI interface with a price per call. The attacker pays one request.\nDefence: an upper limit for the list before anything starts, a semaphore, a time limit for the whole, and a budget per user and day.', 'Không có giới hạn thì dịch vụ của bạn là một cái loa khuếch đại: một request gửi tới bạn (`?ids=1,2,3,…,5000`) thành 5.000 lời gọi tới đối tác, tới cơ sở dữ liệu, và vào ví tiền, nếu đó là API AI tính tiền theo lượt. Kẻ tấn công chỉ tốn một request.\nCách phòng: chặn trên cho độ dài danh sách trước khi bắt đầu bất cứ thứ gì, một semaphore, một giới hạn thời gian cho cả lượt, và một hạn mức mỗi người mỗi ngày.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `limited(jobs, at_once, seconds)`: `jobs` is a list of functions without parameters that return a coroutine. At most `at_once` run at the same time, each may take at most `seconds`.', 'Viết `limited(jobs, at_once, seconds)`: `jobs` là list các hàm không tham số, mỗi hàm trả về một coroutine. Cùng lúc chạy nhiều nhất `at_once`, mỗi việc được nhiều nhất `seconds` giây.'],
    ['The result is a list in the order of `jobs`: the result, or the exception (a `TimeoutError` for the slow ones). The waiting in front of the gate does not count as working time.', 'Kết quả là list theo thứ tự của `jobs`: kết quả, hoặc ngoại lệ (`TimeoutError` cho việc quá chậm). Thời gian đứng chờ trước cổng không tính vào giờ làm.'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-2-lab', tep: { 'limited.py': `
import asyncio
from collections.abc import Awaitable, Callable


async def limited[T](
    jobs: list[Callable[[], Awaitable[T]]], at_once: int, seconds: float
) -> list[T | BaseException]:
    gate = asyncio.Semaphore(at_once)

    async def one(job: Callable[[], Awaitable[T]]) -> T:
        async with gate, asyncio.timeout(seconds):   # ⟦gate first, then the clock|||qua cổng rồi mới bấm giờ⟧
            return await job()

    work = [one(job) for job in jobs]
    return await asyncio.gather(*work, return_exceptions=True)


#---
async def work(name, seconds):
    await asyncio.sleep(seconds)
    if name == "bad":
        raise ValueError("broken")
    return name


async def main():
    jobs = [lambda: work("a", 0.04), lambda: work("slow", 9),
            lambda: work("bad", 0.01), lambda: work("b", 0.04)]
    print([repr(result) for result in await limited(jobs, at_once=1, seconds=0.06)])


asyncio.run(main())
` }, lenh: 'python3 limited.py' })] },
  tu: [['TaskGroup', 'Tasks that end together with their block.', 'Các task kết thúc cùng với khối của chúng.'], ['cancel', 'A task gets a `CancelledError` at its next `await`.', 'Task nhận `CancelledError` ở `await` kế tiếp.', 'huỷ'], ['`ExceptionGroup`', 'Several errors in one, taken apart by `except*`.', 'Nhiều lỗi trong một, tách ra bằng `except*`.', 'nhóm ngoại lệ'], ['semaphore', 'A gate with a fixed number of places.', 'Cái cổng có số chỗ cố định.']],
  chot: [['`TaskGroup` if the parts belong together, `gather` with `return_exceptions` if each counts for itself.', '`TaskGroup` khi các phần phải đủ bộ, `gather` có `return_exceptions` khi phần nào tính phần đó.'], ['The semaphore stands around the single call.', 'Semaphore đứng quanh từng lời gọi.'], ['`asyncio.timeout` counts everything in the block.', '`asyncio.timeout` tính mọi thứ trong khối.'], ['Always send `CancelledError` on.', 'Luôn cho `CancelledError` đi tiếp.']],
  nguon: [['Task groups', ['The rules of cancelling in detail.', 'Luật huỷ, chi tiết.'], 'https://docs.python.org/3/library/asyncio-task.html#task-groups'], ['Synchronization primitives', ['Semaphore, Lock, Event.', 'Semaphore, Lock, Event.'], 'https://docs.python.org/3/library/asyncio-sync.html']],
});

const B3 = bai({
  so: '9.3', slug: 'py-9-3-sync-vs-async', ten: ['When async helps and when it does not', 'Khi nào async có ích, khi nào không'],
  h2: ['Waiting can overlap, thinking cannot', 'Chờ thì chồng lên nhau được, còn tính toán thì không'],
  moTa: 'Đo bốn trường hợp: chờ mạng và tính toán, có và không có async; một hàm chặn làm đứng cả vòng lặp; asyncio.to_thread để gọi thư viện đồng bộ; bảng quyết định cho việc văn phòng; vì sao phần lớn script không cần async.',
  lead: ['“Make it async, then it gets faster” is half true and has ruined many programs. This lesson measures the other half and ends with a table that you can print out.', '“Chuyển sang async là nhanh hơn” đúng có một nửa, và đã làm hỏng nhiều chương trình. Bài này đo nửa còn lại, và kết thúc bằng một cái bảng bạn có thể in ra dán tường.'],
  khoi: [
    h('1. Four measurements', '1. Bốn phép đo'),
    chay({ id: '9-3-do', motLan: true, tep: { 'measure.py': `
import asyncio
import time


def think():
    return sum(n * n for n in range(1_000_000))


async def waiting():
    await asyncio.sleep(0.1)


async def thinking():
    think()                              # ⟦no await inside: no turn for others|||không có await: không ai chen vào được⟧


async def four(job, together):
    if together:
        await asyncio.gather(*(job() for _ in range(4)))
    else:
        for _ in range(4):
            await job()


def best(job, together):
    """⟦the smallest of five: the rest is other programs in the way|||số nhỏ nhất trong năm lần: phần dôi ra là do chương trình khác⟧"""
    times = []
    for _ in range(5):
        start = time.perf_counter()
        asyncio.run(four(job, together))
        times.append(time.perf_counter() - start)
    return min(times)


for job in (waiting, thinking):
    ratio = best(job, False) / best(job, True)
    print(f"4 x {job.__name__}: together is {ratio:.0f} times as fast")
` }, lenh: 'python3 measure.py' }),
    p('Waiting four times is four times as fast when it overlaps. Calculating four times takes the same time with `gather` as without: there is one thread, and it is busy. For calculating you need several processes (Lesson 9.5).', 'Chờ bốn lần mà chồng lên nhau thì nhanh gấp bốn. Tính bốn lần thì có `gather` hay không cũng mất chừng đó thời gian: chỉ có một luồng, và nó đang bận. Muốn tính song song thì cần nhiều tiến trình (Bài 9.5).'),
    h('2. One blocking line stops everybody', '2. Một dòng chặn là cả nhà đứng lại'),
    chay({ id: '9-3-chan', tep: { 'blocked.py': `
import asyncio
import time


async def heartbeat(gaps):
    last = time.perf_counter()
    while True:
        await asyncio.sleep(0.01)
        now = time.perf_counter()
        gaps.append(now - last)
        last = now


def old_library():                       # ⟦knows nothing of async|||không biết gì về async⟧
    time.sleep(0.3)
    return "report"


async def main():
    for name, job in (("directly", None), ("in a thread", asyncio.to_thread)):
        gaps = []
        beat = asyncio.create_task(heartbeat(gaps))
        await asyncio.sleep(0.05)
        result = await job(old_library) if job else old_library()
        await asyncio.sleep(0.05)
        beat.cancel()
        worst = "stood still" if max(gaps) > 0.25 else "went on beating"
        print(f"{name:<12}: {result}, the others {worst}")


asyncio.run(main())
` }, lenh: 'python3 blocked.py' }),
    p('`time.sleep`, `requests.get`, `openpyxl`, a large `json.loads`, the normal driver of a database: none of them has an `await`, so the loop cannot give anybody else a turn. In a web server this means that **all** users wait for one. `await asyncio.to_thread(function, arguments)` moves the call to another thread, and the loop goes on.', '`time.sleep`, `requests.get`, `openpyxl`, một `json.loads` lớn, trình điều khiển cơ sở dữ liệu loại thường: không cái nào có `await`, nên vòng lặp không thể nhường lượt cho ai. Trên máy chủ web thì nghĩa là **mọi** người dùng cùng chờ một người. `await asyncio.to_thread(hàm, đối_số)` chuyển lời gọi sang một luồng khác, và vòng lặp chạy tiếp.'),
    h('3. The table for the wall', '3. Cái bảng dán tường'),
    bang([['Your program', 'Chương trình của bạn'], ['Take', 'Dùng'], ['Because', 'Vì']], [['reads 12 files and writes a report', 'đọc 12 tệp rồi ghi báo cáo'], ['normal code', 'mã thường'], ['two seconds are fine', 'hai giây là ổn']], [['calls an API 5 times', 'gọi API 5 lần'], ['normal code', 'mã thường'], ['nobody notices the difference', 'không ai thấy khác biệt']], [['calls an API 200 times', 'gọi API 200 lần'], ['async, or threads', 'async, hoặc luồng'], ['nearly everything is waiting', 'gần như toàn là chờ']], [['reads 200 Excel files', 'đọc 200 tệp Excel'], ['processes (9.5)', 'tiến trình (9.5)'], ['nearly everything is calculating', 'gần như toàn là tính']], [['is a web server that calls an AI', 'là máy chủ web gọi AI'], ['async everywhere', 'async toàn bộ'], ['thousands wait at the same time', 'hàng nghìn người chờ cùng lúc']], [['uses one library without async', 'dùng một thư viện không có async'], '`to_thread`', ['do not rewrite the library', 'khỏi phải viết lại thư viện']]),
    p('Async has a price: `async def` calls for `async def`. As soon as one function at the bottom is async, all above it must be as well, and normal code can only enter through `asyncio.run`. That is why the core of your program (Lesson 6.4) stays normal: rules and calculations never need `await`. Only the edge that fetches and sends is async.', 'Async có cái giá: `async def` kéo theo `async def`. Chỉ cần một hàm ở dưới đáy là async thì mọi hàm bên trên cũng phải vậy, và mã thường chỉ vào được qua `asyncio.run`. Vì thế phần lõi của chương trình (Bài 6.4) vẫn là mã thường: luật và phép tính không bao giờ cần `await`. Chỉ phần rìa lo lấy và gửi mới là async.'),
    js([['one thread for everything', 'một luồng cho tất cả'], ['the same with asyncio', 'asyncio cũng vậy'], ['But normal Python code is allowed to block.', 'Nhưng mã Python thường thì được phép chặn.']], ['`worker_threads`', '`ProcessPoolExecutor`', ''], [['nearly all libraries are async', 'hầu hết thư viện là async'], ['most are not', 'phần lớn thì không'], ['Look before you decide.', 'Hãy xem trước khi quyết.']]),
    bay(['`async def` as decoration', '`async def` để trang trí'], 'A function `async def` without a single `await` inside is not concurrent, only more complicated. It blocks exactly like a normal one and hides it. ruff has rules for calls that block inside `async def` (group `ASYNC`): switch them on in projects with asyncio.', 'Hàm `async def` mà bên trong không có `await` nào thì không hề chạy đồng thời, chỉ rắc rối hơn. Nó chặn y như hàm thường, mà lại còn giấu chuyện đó. ruff có nhóm luật cho lời gọi chặn bên trong `async def` (nhóm `ASYNC`): dự án có asyncio thì nên bật.'),
    kexau('If one request can stop the loop, one user can stop the service: a password check with a slow hash, a regular expression with a bad text (Lesson 5.6), a JSON body with 50 MB. Ten such requests, and nobody else gets an answer.\nDefence: limits before the work begins, `to_thread` or a process for everything that calculates, and an alarm if the heartbeat of the loop stops for more than 100 milliseconds.', 'Nếu một request làm đứng được vòng lặp thì một người dùng làm đứng được cả dịch vụ: một phép kiểm mật khẩu bằng hàm băm chậm, một biểu thức chính quy gặp chuỗi xấu (Bài 5.6), một thân JSON 50 MB. Mười request như vậy là không ai khác nhận được trả lời.\nCách phòng: giới hạn trước khi bắt tay vào làm, `to_thread` hoặc một tiến trình riêng cho mọi thứ phải tính toán, và báo động khi nhịp của vòng lặp đứng quá 100 mili giây.'),
  ],
  lab: { phut: 20, viec: [
    ['Below is a program that wants to be fast and takes 0.9 seconds. Find the reason and repair it with a change of **one** line, without touching `old_export`.', 'Dưới đây là một chương trình muốn nhanh mà mất 0,9 giây. Hãy tìm lý do và sửa bằng cách đổi **một** dòng, không đụng vào `old_export`.'],
    ['Write two sentences for a colleague: why did `gather` not help before?', 'Viết hai câu cho đồng nghiệp: vì sao trước đó `gather` không giúp được gì?'],
  ], dat: ['about 0.3 seconds instead of 0.9.', 'khoảng 0,3 giây thay vì 0,9.'],
  giai: [chay({ id: '9-3-lab', motLan: true, tep: { 'before.py': `
#---
import asyncio
import time


def old_export(city):
    time.sleep(0.3)
    return f"{city}.xlsx"


async def export(city):
    return old_export(city)


async def main():
    return await asyncio.gather(export("HN"), export("DN"), export("HCM"))


if __name__ == "__main__":
    start = time.perf_counter()
    print(asyncio.run(main()), f"{time.perf_counter() - start:.1f} s")
`, 'after.py': `
import asyncio
import time

import before


async def export(city):
    return await asyncio.to_thread(before.old_export, city)     # ⟦the changed line|||dòng được sửa⟧


async def main():
    return await asyncio.gather(export("HN"), export("DN"), export("HCM"))


start = time.perf_counter()
print(asyncio.run(main()), f"{time.perf_counter() - start:.1f} s")
` }, lenh: ['python3 before.py', 'python3 after.py'] }), p('`gather` can only switch where somebody says `await`. `old_export` blocks the single thread, so the second call begins when the first one is finished.', '`gather` chỉ chuyển việc được ở chỗ có người nói `await`. `old_export` chặn luồng duy nhất, nên lời gọi thứ hai chỉ bắt đầu khi lời gọi thứ nhất đã xong.')] },
  tu: [['I/O-bound', 'Waits for network, disk or people most of the time.', 'Phần lớn thời gian là chờ mạng, đĩa hoặc người.'], ['CPU-bound', 'Calculates most of the time.', 'Phần lớn thời gian là tính toán.'], ['blocking', 'Holds the thread and lets nobody else run.', 'Giữ luồng và không cho ai khác chạy.', 'chặn'], ['`to_thread`', 'Runs a normal function in another thread and waits for it with `await`.', 'Chạy một hàm thường ở luồng khác và chờ nó bằng `await`.']],
  chot: [['Async overlaps waiting; it does not make calculating faster.', 'Async làm thời gian chờ chồng lên nhau; nó không làm phép tính nhanh hơn.'], ['A blocking call inside `async def` stops all.', 'Một lời gọi chặn trong `async def` làm tất cả đứng lại.'], ['`asyncio.to_thread` for libraries without async.', '`asyncio.to_thread` cho thư viện không có async.'], ['Most scripts are better without.', 'Phần lớn script không cần async.']],
  nguon: [['Developing with asyncio', ['Blocking code and debug mode.', 'Mã chặn và chế độ gỡ lỗi.'], 'https://docs.python.org/3/library/asyncio-dev.html'], ['asyncio.to_thread', ['Running in threads.', 'Chạy trong luồng.'], 'https://docs.python.org/3/library/asyncio-task.html#running-in-threads']],
  lien: [[['GIL, threads, processes and asyncio, measured', 'GIL, luồng, tiến trình và asyncio, có đo thật'], ['What happens underneath, in Operating Systems for Developers.', 'Chuyện gì xảy ra bên dưới, ở khoá Hệ điều hành cho lập trình viên.'], '/courses/operating-systems-for-developers/learn?lessonSlug=os-4-4-python']],
});

const B4 = bai({
  so: '9.4', slug: 'py-9-4-loi-async', ten: ['Common async bugs', 'Lỗi thường gặp khi viết code bất đồng bộ'],
  h2: ['Five mistakes that are silent on your computer and loud in production', 'Năm lỗi im lặng trên máy mình và ồn ào trên máy chủ'],
  moTa: 'Vòng lặp bị chặn và chế độ debug chỉ ra dòng nào; task mồ côi làm mất lỗi; client đóng quá sớm; nuốt CancelledError; tranh nhau giữa hai await và asyncio.Lock; quy trình đi tìm một lượt bị treo.',
  lead: ['Asynchronous mistakes rarely crash. They lose a result, hang once a week, or count wrongly under load. Each of the five below is shown small enough to be understood and then has a rule that prevents it.', 'Lỗi bất đồng bộ hiếm khi làm sập chương trình. Nó làm mất một kết quả, mỗi tuần treo một lần, hoặc đếm sai khi đông người. Mỗi lỗi trong năm lỗi dưới đây được thu nhỏ tới mức hiểu được, kèm một quy tắc để không gặp nó.'],
  khoi: [
    h('1. Who is blocking the loop?', '1. Ai đang chặn vòng lặp?'),
    chay({ id: '9-4-debug', tep: { 'who.py': `
import asyncio
import logging
import re
import time


class Short(logging.Formatter):
    def format(self, record):                      # ⟦a shorter message|||rút gọn lời báo⟧
        found = re.search(r"coro=<(\\w+)\\(\\).*took ([\\d.]+)", record.getMessage())
        return f"slow step: {found[1]}, {float(found[2]):.1f} s" if found else ""


handler = logging.StreamHandler()
handler.setFormatter(Short())
logging.getLogger("asyncio").addHandler(handler)


async def polite():
    await asyncio.sleep(0.2)


async def guilty():
    time.sleep(0.2)


async def main():
    await asyncio.gather(polite(), asyncio.create_task(guilty()))


asyncio.run(main(), debug=True)                    # ⟦or: PYTHONASYNCIODEBUG=1|||hoặc: PYTHONASYNCIODEBUG=1⟧
` }, lenh: 'python3 who.py' }),
    p('In debug mode the loop reports every step longer than 0.1 seconds, with file and line. Switch it on while developing. The guilty one is nearly always a driver, a hash, a large file or `time.sleep` in a retry.', 'Ở chế độ debug, vòng lặp báo mọi bước dài hơn 0,1 giây, kèm tệp và số dòng. Hãy bật khi đang phát triển. Thủ phạm gần như luôn là trình điều khiển cơ sở dữ liệu, một phép băm, một tệp lớn, hoặc `time.sleep` trong phần thử lại.'),
    h('2. The orphaned task', '2. Task mồ côi'),
    chay({ id: '9-4-mo-coi', tep: { 'orphan.py': `
import asyncio


async def send_mail(to):
    await asyncio.sleep(0.01)
    raise ConnectionError(f"mail to {to} failed")


async def careless():
    asyncio.create_task(send_mail("boss"))         # ⟦nobody looks after it|||không ai trông nó⟧
    await asyncio.sleep(0.05)
    return "report sent"


async def careful():
    async with asyncio.TaskGroup() as group:
        group.create_task(send_mail("boss"))
    return "report sent"


print("careless:", asyncio.run(careless()))
try:
    asyncio.run(careful())
except* ConnectionError as errors:
    print("careful:", errors.exceptions[0])
` }, lenh: 'python3 orphan.py 2>/dev/null', win: 'python orphan.py 2>$null' }),
    p('“Report sent”, and no mail. The error only appears as “Task exception was never retrieved” somewhere in the log (switched off here). There is a second trap: the loop holds tasks only weakly, so a task that nobody keeps may be cleaned away in the middle of its work. Rule: every task belongs to a `TaskGroup`, or into a set that you keep, with a callback that reports errors.', '“Report sent”, mà thư thì không đi. Lỗi chỉ hiện dưới dạng “Task exception was never retrieved” đâu đó trong log (ở đây đã tắt). Còn bẫy thứ hai: vòng lặp chỉ giữ task rất lỏng, nên task không ai giữ có thể bị dọn mất khi đang làm dở. Quy tắc: task nào cũng thuộc về một `TaskGroup`, hoặc nằm trong một set do bạn giữ, kèm hàm báo lỗi.'),
    h('3. Closed too early', '3. Đóng quá sớm'),
    chay({ id: '9-4-dong', tep: { 'partner.py': DOI_TAC, 'closed.py': `
import asyncio

import httpx
from partner import partner


async def wrong(url):
    async with httpx.AsyncClient(base_url=url) as client:
        # ⟦only recipes|||mới là công thức⟧
        calls = [client.get(f"/orders/SM-{n}") for n in (1, 2)]
    return await asyncio.gather(*calls)           # ⟦the kitchen is closed|||bếp đã đóng cửa⟧


async def right(url):
    async with httpx.AsyncClient(base_url=url) as client:
        calls = [client.get(f"/orders/SM-{n}") for n in (1, 2)]
        return await asyncio.gather(*calls)


with partner() as url:
    try:
        asyncio.run(wrong(url))
    except RuntimeError as e:
        print(e)
    print([answer.status_code for answer in asyncio.run(right(url))])
` }, an: ['partner.py'], lenh: 'python3 closed.py' }),
    p('(`partner.py` is the file from Lesson 8.1.) The difference is four spaces. Everything that uses a resource must be awaited **inside** its `async with`.', '(`partner.py` là tệp ở Bài 8.1.) Khác nhau có bốn dấu cách. Mọi thứ dùng một tài nguyên phải được await **bên trong** `async with` của nó.'),
    h('4. Swallowing the cancellation', '4. Nuốt mất lệnh huỷ'),
    chay({ id: '9-4-huy', tep: { 'stubborn.py': `
import asyncio


async def stubborn():
    for attempt in range(3):
        try:
            await asyncio.sleep(0.05)
            return "finished"
        except BaseException:                      # ⟦also catches CancelledError|||bắt luôn cả CancelledError⟧
            print("  try again")
    return None


async def sensible():
    for attempt in range(3):
        try:
            await asyncio.sleep(0.05)
            return "finished"
        except Exception:
            print("  try again")
    return None


async def main():
    for job in (stubborn, sensible):
        try:
            async with asyncio.timeout(0.02):
                print(job.__name__, "->", await job())
        except TimeoutError:
            print(job.__name__, "-> stopped in time")


asyncio.run(main())
` }, lenh: 'python3 stubborn.py' }),
    p('The time limit was 0.02 seconds, and the stubborn one simply went on. `asyncio.timeout`, `TaskGroup` and Ctrl+C all work by throwing `CancelledError` into the coroutine. Since it is a `BaseException`, `except Exception` lets it through; `except:` and `except BaseException` need a `raise` at the end.', 'Giới hạn là 0,02 giây mà kẻ cứng đầu cứ thế chạy tiếp. `asyncio.timeout`, `TaskGroup` và Ctrl+C đều hoạt động bằng cách ném `CancelledError` vào coroutine. Vì nó là `BaseException` nên `except Exception` để nó đi qua; còn `except:` và `except BaseException` thì phải có `raise` ở cuối.'),
    h('5. Between two awaits, others are at work', '5. Giữa hai await, người khác đang làm việc'),
    chay({ id: '9-4-tranh', tep: { 'race.py': `
import asyncio

stock = {"tea": 1}


async def sell(customer, lock=None):
    if lock:
        async with lock:
            return await sell(customer)
    if stock["tea"] > 0:                           # ⟦looked …|||đã nhìn …⟧
        await asyncio.sleep(0.01)                  # ⟦… the payment takes a moment …|||… thanh toán mất một lúc …⟧
        stock["tea"] -= 1                          # ⟦… and acted on old knowledge|||… rồi làm theo điều đã cũ⟧
        return f"{customer} gets tea"
    return f"{customer} gets nothing"


async def main():
    print(await asyncio.gather(sell("Hoa"), sell("An")), stock)
    stock["tea"] = 1
    lock = asyncio.Lock()
    print(await asyncio.gather(sell("Hoa", lock), sell("An", lock)), stock)


asyncio.run(main())
` }, lenh: 'python3 race.py' }),
    p('One thread, and still two customers for one tea. Without `await` between looking and acting nobody can come in between; with it, everybody can. `asyncio.Lock` helps inside **one** program. With two servers only the database can decide (Lesson 8.4).\nYou have already met this mistake: the first pace of Lesson 9.2 looked at `self.next`, waited, and then wrote it. The remedy there needs no lock: **book first, then wait**. Whenever you can move the change in front of the `await`, do that.', 'Chỉ một luồng, vậy mà hai khách cùng mua được một gói trà. Giữa lúc nhìn và lúc làm mà không có `await` thì không ai chen vào được; có `await` thì ai cũng chen được. `asyncio.Lock` giúp được trong **một** chương trình. Có hai máy chủ thì chỉ cơ sở dữ liệu mới quyết được (Bài 8.4).\nBạn đã gặp lỗi này rồi: bộ giữ nhịp đầu tiên ở Bài 9.2 nhìn `self.next`, chờ, rồi mới ghi. Cách chữa ở đó không cần khoá: **giữ chỗ trước, rồi mới chờ**. Hễ đưa được phép đổi lên trước `await` thì hãy làm vậy.'),
    h('When a run hangs', 'Khi một lượt chạy bị treo'),
    ol(['`PYTHONASYNCIODEBUG=1` and warnings as errors: often this is already the answer.', '`PYTHONASYNCIODEBUG=1` và coi cảnh báo là lỗi: nhiều khi vậy là ra rồi.'], ['`python -m asyncio ps PID` and `pstree PID` (since 3.14) show for a running program which task waits for which, and where.', '`python -m asyncio ps PID` và `pstree PID` (từ 3.14) cho thấy, với một chương trình đang chạy, task nào đang chờ task nào và ở dòng nào.'], ['Every wait gets a limit: without `asyncio.timeout` “hangs” is a state that can last for ever.', 'Chỗ chờ nào cũng phải có giới hạn: không có `asyncio.timeout` thì “treo” là trạng thái có thể kéo dài mãi mãi.']),
    js(['`unhandledRejection`', ['a line in the log: “Task exception was never retrieved”', 'một dòng trong log: “Task exception was never retrieved”'], ['Node ends the program, Python only writes a line.', 'Node dừng cả chương trình, Python chỉ ghi một dòng.']], [['floating promise (ESLint)', 'promise thả nổi (ESLint)'], ['task without a group', 'task không thuộc nhóm nào'], ''], [['race between two awaits', 'tranh nhau giữa hai await'], ['the same', 'y hệt'], '']),
    bay(['tests that never overlap', 'test không bao giờ chồng nhau'], 'All five mistakes are invisible if a test starts one thing at a time. Write at least one test that starts twenty at once, with `asyncio.sleep(0)` at the critical place to force a change.', 'Cả năm lỗi đều vô hình nếu test mỗi lần chỉ chạy một việc. Hãy viết ít nhất một test khởi động hai mươi việc cùng lúc, đặt `asyncio.sleep(0)` ở chỗ hiểm để ép nó chuyển việc.'),
    kexau('Number 5 is money: a voucher used twenty times, a balance below zero, two accounts with the same name. It needs no hacking tool, only twenty requests at the same moment.\nDefence: search in your code for “read, `await`, write” to the same thing. Turn it into one step: a condition inside the `UPDATE`, a unique key, or a lock. Then prove it with a test that sends twenty at once.', 'Lỗi số 5 là tiền: một phiếu dùng hai mươi lần, số dư âm, hai tài khoản trùng tên. Không cần công cụ hack nào, chỉ cần hai mươi request cùng một khoảnh khắc.\nCách phòng: tìm trong mã của mình các đoạn “đọc, `await`, ghi” trên cùng một thứ. Biến nó thành một bước: điều kiện nằm ngay trong `UPDATE`, khoá duy nhất, hoặc một cái khoá. Rồi chứng minh bằng test gửi hai mươi cái cùng lúc.'),
  ],
  lab: { phut: 30, viec: [
    ['The program below contains three of the five mistakes. Find them by reading, then run it, and repair them.', 'Chương trình dưới đây có ba trong năm lỗi. Đọc để tìm ra, rồi chạy, rồi sửa.'],
    ['After the repair `visits` must be 20, the error of `audit` must be seen, and the whole must take less than 0.3 seconds.', 'Sửa xong thì `visits` phải là 20, lỗi của `audit` phải lộ ra, và cả lượt mất dưới 0,3 giây.'],
  ], dat: ['you get the output below, and you can name the three mistakes.', 'ra đúng kết quả bên dưới, và gọi tên được ba lỗi.'],
  giai: [chay({ id: '9-4-lab', tep: { 'visits_wrong.py': `
#---
import asyncio
import time

state = {"visits": 0}


async def audit():
    await asyncio.sleep(0)
    raise ValueError("audit failed")


async def visit():
    seen = state["visits"]
    time.sleep(0.02)
    await asyncio.sleep(0)
    state["visits"] = seen + 1


async def main():
    asyncio.create_task(audit())
    await asyncio.gather(*(visit() for _ in range(20)))
    print(state)


if __name__ == "__main__":
    asyncio.run(main())
`, 'visits.py': `
import asyncio
import time

state = {"visits": 0}


async def audit():
    await asyncio.sleep(0)
    raise ValueError("audit failed")


async def visit():
    await asyncio.sleep(0.02)                # ⟦1: no longer blocks the loop|||1: không còn chặn vòng lặp⟧
    state["visits"] += 1                     # ⟦2: no await in between|||2: không có await xen giữa⟧


async def main():
    audit_task = asyncio.create_task(audit())
    await asyncio.gather(*(visit() for _ in range(20)))
    print(state)
    try:
        await audit_task                     # ⟦3: somebody looks after the task|||3: có người trông task này⟧
    except ValueError as e:
        print("seen:", e)


start = time.perf_counter()
asyncio.run(main())
print("fast:", time.perf_counter() - start < 0.3)
` }, lenh: ['python3 visits_wrong.py 2>/dev/null', 'python3 visits.py'], win: ['python visits_wrong.py 2>$null', 'python visits.py'] })] },
  tu: [['race condition', 'The result depends on who comes first.', 'Kết quả phụ thuộc ai tới trước.', 'tranh chấp'], ['`asyncio.Lock`', 'Only one at a time inside.', 'Mỗi lúc chỉ một người ở trong.', 'khoá'], ['debug mode', 'The loop reports slow steps and forgotten awaits.', 'Vòng lặp báo các bước chậm và chỗ quên await.', 'chế độ gỡ lỗi'], ['orphaned task', 'A task that nobody waits for.', 'Task không ai chờ.', 'task mồ côi']],
  chot: [['Every task has an owner: a group, or somebody who awaits it.', 'Task nào cũng có chủ: một nhóm, hoặc người await nó.'], ['Await inside the `async with` of the resource.', 'Await bên trong `async with` của tài nguyên.'], ['Never catch `CancelledError` without `raise`.', 'Đừng bắt `CancelledError` mà không `raise`.'], ['“Look, await, act” is a race.', '“Nhìn, await, làm” là một cuộc tranh chấp.']],
  nguon: [['asyncio debug mode', ['What it reports.', 'Nó báo những gì.'], 'https://docs.python.org/3/library/asyncio-dev.html#debug-mode'], ['asyncio.create_task', ['With the note about keeping a reference.', 'Có ghi chú về việc giữ tham chiếu.'], 'https://docs.python.org/3/library/asyncio-task.html#asyncio.create_task']],
});

export default [B1, B2, B3, B4];
