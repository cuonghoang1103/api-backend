/** Chương 8, tiếp — 8.4 AsyncClient, 8.5 phân trang và hạn mức, 8.6 lab, 8.7 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';
import { DOI_TAC } from './_doi-tac.mjs';

const B4 = bai({
  so: '8.4', slug: 'py-8-4-httpx-async', ten: ['httpx.AsyncClient for concurrent calls', 'httpx.AsyncClient để gọi song song'],
  h2: ['Ten calls in the time of one', 'Mười lời gọi trong thời gian của một'],
  moTa: 'Đo thật: gọi lần lượt và gọi cùng lúc; async def, await, asyncio.run và gather vừa đủ dùng; thứ tự kết quả; một lời gọi hỏng với return_exceptions; giới hạn số kết nối; khi nào không cần async.',
  lead: ['If your program waits for ten answers one after the other, it spends nearly all its time doing nothing. You know the remedy from `Promise.all`. This lesson gives you just enough of it for API calls; Chapter 9 then explains what is really going on.', 'Chương trình chờ mười câu trả lời lần lượt thì gần như cả buổi chẳng làm gì. Bạn đã biết cách chữa từ `Promise.all`. Bài này cho bạn vừa đủ để gọi API; Chương 9 sẽ giải thích chuyện gì thật sự xảy ra.'],
  khoi: [
    h('1. Measure first', '1. Đo trước đã'),
    chay({ id: '8-4-do', motLan: true, tep: { 'partner.py': DOI_TAC, 'compare.py': `
import asyncio
import time

import httpx
from partner import partner


def one_by_one(url):
    with httpx.Client(base_url=url) as client:
        return [client.get("/slow").json() for _ in range(10)]


async def together(url):
    async with httpx.AsyncClient(base_url=url) as client:
        answers = await asyncio.gather(*(client.get("/slow") for _ in range(10)))
    return [answer.json() for answer in answers]


with partner() as url:
    start = time.perf_counter()
    one_by_one(url)
    print(f"one by one: {time.perf_counter() - start:.1f} s")
    start = time.perf_counter()
    results = asyncio.run(together(url))
    seconds = time.perf_counter() - start
    print(f"together  : {seconds:.1f} s, {len(results)} answers")
` }, an: ['partner.py'], lenh: 'python3 compare.py' }),
    p('(`partner.py` is the file from Lesson 8.1; `/slow` sleeps 0.2 seconds.) The work has not become faster. Only the waiting overlaps, as with a cook who puts on ten pots instead of watching one after the other.', '(`partner.py` là tệp ở Bài 8.1; `/slow` ngủ 0,2 giây.) Công việc không hề nhanh hơn. Chỉ là thời gian chờ nằm chồng lên nhau, như người nấu bếp đặt mười cái nồi cùng lúc thay vì canh từng cái.'),
    h('2. The four words', '2. Bốn từ khoá'),
    bang([['Word', 'Từ'], ['Meaning', 'Nghĩa'], ['JavaScript', 'JavaScript']], ['`async def`', ['a function that may pause', 'hàm có thể tạm dừng'], '`async function`'], ['`await x`', ['pause here until x is ready, let others work', 'dừng ở đây tới khi x xong, nhường cho việc khác'], '`await x`'], ['`asyncio.gather(a, b)`', ['all at the same time, results in the given order', 'chạy tất cả cùng lúc, kết quả theo đúng thứ tự đưa vào'], '`Promise.all([a, b])`'], ['`asyncio.run(main())`', ['starts everything; once, in normal code', 'khởi động tất cả; một lần, ở mã thường'], ['happens by itself', 'tự có sẵn']]),
    p('`async with` is the `with` whose beginning and end may pause. One difference catches everybody who comes from JavaScript: calling `together(url)` alone does **nothing**. It only makes a coroutine object, which runs when somebody awaits it (Lesson 9.1).', '`async with` là `with` mà phần vào và phần ra có thể tạm dừng. Có một khác biệt làm ai từ JavaScript sang cũng vấp: chỉ gọi `together(url)` thì **không có gì** chạy cả. Nó chỉ tạo ra một đối tượng coroutine, phải có người await thì mới chạy (Bài 9.1).'),
    h('3. One of them fails', '3. Một cái bị hỏng'),
    chay({ id: '8-4-hong', tep: { 'partner.py': DOI_TAC, 'partly.py': `
import asyncio

import httpx
from partner import partner


async def load(client, code):
    answer = await client.get(f"/orders/{code}")
    return answer.raise_for_status().json()


async def main(url):
    codes = ["SM-1", "SM-404", "../html", "SM-3"]
    async with httpx.AsyncClient(base_url=url) as client:
        results = await asyncio.gather(
            *(load(client, code) for code in codes), return_exceptions=True)
    for code, result in zip(codes, results, strict=True):
        if isinstance(result, httpx.HTTPError | ValueError):       # ⟦the partner|||đối tác⟧
            print(code, "failed:", type(result).__name__)
        elif isinstance(result, BaseException):
            raise result                   # ⟦a mistake of our own: do not hide it|||lỗi của chính mình: đừng giấu⟧
        else:
            print(code, result["amount"])


with partner() as url:
    asyncio.run(main(url))
` }, an: ['partner.py'], lenh: 'python3 partly.py' }),
    p('Without `return_exceptions=True` the first error leaves `gather`, and the results of the others are lost. With it, errors stand in the list like results, and you must look at each of them. Forget this, and a failed call is silently “a result”. `../html` leads to the page “we are moving house”: status 200, but no JSON. That is a `ValueError` (`JSONDecodeError` is one), a failure of the partner like a 404, and it must not cost you the other orders. A `KeyError` or `TypeError`, on the other hand, is your own mistake.', 'Không có `return_exceptions=True` thì lỗi đầu tiên bay ra khỏi `gather`, và kết quả của những cái kia mất theo. Có nó thì lỗi nằm trong list như một kết quả, và bạn phải xem từng cái. Quên xem là một lời gọi hỏng lặng lẽ trở thành “kết quả”. `../html` dẫn tới trang “chúng tôi đang chuyển nhà”: mã 200 mà không phải JSON. Đó là `ValueError` (`JSONDecodeError` là một loại của nó), lỗi của đối tác giống như 404, và không được làm bạn mất các đơn khác. Còn `KeyError` hay `TypeError` thì là lỗi của chính bạn.'),
    p('A limit for the whole group: `async with asyncio.timeout(30):` around `gather`. When it runs out, all unfinished calls are cancelled and the finished results are lost as well, unless each call writes its own result into a dict (Lesson 9.2).', 'Hết giờ cho cả nhóm: `async with asyncio.timeout(30):` bọc quanh `gather`. Quá giờ thì mọi lời gọi còn dở bị huỷ, và kết quả đã có cũng mất, trừ khi mỗi lời gọi tự ghi kết quả của nó vào một dict (Bài 9.2).'),
    h('4. Politeness', '4. Phép lịch sự'),
    p('`gather` over 5,000 orders opens as many calls at once as the client allows (100 connections by default) and is for the partner nothing but an attack. `httpx.AsyncClient(limits=httpx.Limits(max_connections=10))` is the simplest brake. But then the other 4,990 wait in line, and their time limit is already running: they end with `PoolTimeout`. The right tool is a semaphore, Lesson 9.2; and ask the partner how much he allows.', '`gather` cho 5.000 đơn sẽ mở cùng lúc nhiều nhất số lời gọi mà client cho phép (mặc định 100 kết nối), và với đối tác thì đó chẳng khác gì tấn công. `httpx.AsyncClient(limits=httpx.Limits(max_connections=10))` là cái phanh đơn giản nhất. Nhưng khi đó 4.990 lời gọi kia đứng xếp hàng mà đồng hồ hết giờ đã chạy: chúng kết thúc bằng `PoolTimeout`. Công cụ đúng là semaphore, Bài 9.2; và hãy hỏi đối tác xem họ cho phép bao nhiêu.'),
    bang([['Situation', 'Tình huống'], ['Take', 'Dùng']], [['5 calls once a day', '5 lời gọi mỗi ngày một lần'], ['`httpx.Client` and a loop', '`httpx.Client` và một vòng lặp']], [['hundreds of independent calls', 'hàng trăm lời gọi độc lập'], ['`AsyncClient`, or threads (9.5)', '`AsyncClient`, hoặc luồng (9.5)']], [['each call needs the result of the one before', 'lời gọi sau cần kết quả của lời gọi trước'], ['a loop; there is nothing to overlap', 'vòng lặp; không có gì để chồng lên nhau']], [['inside FastAPI', 'bên trong FastAPI'], '`AsyncClient`']),
    js(['`Promise.all`', '`asyncio.gather`', ''], ['`Promise.allSettled`', '`gather(…, return_exceptions=True)`', ''], ['`fetch`', '`await client.get(…)`', ['Also needs `await`; `answer.json()` does not.', 'Cũng cần `await`; còn `answer.json()` thì không.']]),
    bay(['a new client for each call', 'mỗi lời gọi một client mới'], '`async with httpx.AsyncClient()` **inside** the function `load` opens 5,000 connections with 5,000 TLS greetings. The client belongs outside, around the `gather`, and goes in as a parameter.', 'Viết `async with httpx.AsyncClient()` **bên trong** hàm `load` là mở 5.000 kết nối kèm 5.000 màn chào TLS. Client phải nằm bên ngoài, bọc quanh `gather`, rồi đưa vào làm tham số.'),
    kexau('Doing things at the same time opens a door that did not exist before: between “is there enough credit?” and “deduct it” another call slips through. Two requests at the same moment, one voucher used twice. Attackers send exactly this on purpose, twenty identical requests in one packet.\nDefence: the check and the change in **one** step at the place where the data live (a transaction, `UPDATE … WHERE credit >= …`), not in your Python code; and an idempotency key for everything that costs money.', 'Làm nhiều việc cùng lúc mở ra một cánh cửa trước đây không có: giữa bước “còn đủ tiền không?” và bước “trừ tiền” có một lời gọi khác lách vào. Hai request cùng một khoảnh khắc, một phiếu dùng hai lần. Kẻ tấn công cố ý gửi đúng kiểu đó, hai mươi request giống hệt nhau trong một gói.\nCách phòng: phép kiểm và phép đổi phải là **một** bước, ở nơi dữ liệu nằm (một giao dịch, `UPDATE … WHERE credit >= …`), không phải trong mã Python; và mọi thứ tốn tiền đều phải có khoá chống trùng.'),
  ],
  lab: { phut: 25, viec: [
    ['Write `load_all(url, codes)`: it fetches all orders at the same time with one client and returns `(orders, failed)`: a dict code → amount and a sorted list of the codes that failed.', 'Viết `load_all(url, codes)`: lấy mọi đơn cùng lúc bằng một client và trả về `(orders, failed)`: dict mã → số tiền, và list đã sắp các mã bị hỏng.'],
    ['Errors of the partner count as failed: `httpx.HTTPError`, and an answer that is no JSON (`ValueError`). Any other error goes on. (`../html` in the test data is a page with status 200 that is no JSON.)', 'Lỗi của đối tác tính là hỏng: `httpx.HTTPError`, và câu trả lời không phải JSON (`ValueError`). Lỗi khác thì cho đi tiếp. (`../html` trong dữ liệu thử là một trang có mã 200 mà không phải JSON.)'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-4-lab', tep: { 'partner.py': DOI_TAC, 'load_all.py': `
import asyncio

import httpx


async def load(client: httpx.AsyncClient, code: str) -> int:
    answer = await client.get(f"/orders/{code}")
    return answer.raise_for_status().json()["amount"]


async def load_all(url: str, codes: list[str]) -> tuple[dict[str, int], list[str]]:
    async with httpx.AsyncClient(base_url=url, timeout=5) as client:
        results = await asyncio.gather(
            *(load(client, code) for code in codes), return_exceptions=True)
    orders: dict[str, int] = {}
    failed: list[str] = []
    for code, result in zip(codes, results, strict=True):
        if isinstance(result, httpx.HTTPError | ValueError):
            failed.append(code)
        elif isinstance(result, BaseException):
            raise result
        else:
            orders[code] = result
    return orders, sorted(failed)


#---
if __name__ == "__main__":
    from partner import partner

    with partner() as url:
        print(asyncio.run(load_all(url, ["SM-9", "SM-404", "../html", "SM-2"])))
` }, an: ['partner.py'], lenh: 'python3 load_all.py' })] },
  tu: [['concurrent', 'Several things in progress, not necessarily at the same instant.', 'Nhiều việc cùng đang dở, không nhất thiết cùng một khoảnh khắc.', 'đồng thời'], ['coroutine', 'What calling an `async def` gives; runs only when awaited.', 'Thứ nhận được khi gọi một `async def`; phải await mới chạy.'], ['`gather`', 'Runs several and returns the results in order.', 'Chạy nhiều cái và trả kết quả theo thứ tự.'], ['connection pool', 'Open connections that are used again.', 'Các kết nối mở sẵn để dùng lại.', 'bể kết nối']],
  chot: [['The waiting overlaps, the work does not become faster.', 'Thời gian chờ chồng lên nhau, còn công việc không nhanh hơn.'], ['One `AsyncClient` around the `gather`.', 'Một `AsyncClient` bọc quanh `gather`.'], ['`return_exceptions=True`, and then look at every result.', '`return_exceptions=True`, rồi xem từng kết quả.'], ['Ask how many calls at once are allowed.', 'Hỏi xem được phép bao nhiêu lời gọi cùng lúc.']],
  nguon: [['httpx: async support', ['AsyncClient in detail.', 'AsyncClient chi tiết.'], 'https://www.python-httpx.org/async/'], ['asyncio.gather', ['With return_exceptions.', 'Có return_exceptions.'], 'https://docs.python.org/3/library/asyncio-task.html#asyncio.gather']],
});

const B5 = bai({
  so: '8.5', slug: 'py-8-5-phan-trang-han-muc', ten: ['Pagination and rate limits: fetch everything without being locked out', 'Phân trang và hạn mức: lấy đủ dữ liệu mà không bị khoá'],
  h2: ['Page after page, at the right pace, and going on after a crash', 'Hết trang này tới trang khác, đúng nhịp, và sập thì chạy tiếp được'],
  moTa: 'Generator giấu chuyện phân trang: số trang, con trỏ, header Link; khử trùng và phát hiện thiếu khi dữ liệu đổi giữa chừng; lớp giữ nhịp dưới hạn mức, đo bằng time.monotonic; lưu dấu để chạy tiếp; chặn vòng lặp vô hạn.',
  lead: ['No API gives you 40,000 orders at once. You get pages, and a limit such as “60 calls per minute”. How the server should build this is taught in API Design. Your side is a generator that hides the pages, a small clock that keeps the pace, and a bookmark.', 'Không API nào đưa bạn 40.000 đơn một lần. Bạn nhận từng trang, kèm một hạn mức kiểu “60 lời gọi mỗi phút”. Phía máy chủ nên làm thế nào thì khoá API Design dạy. Phía bạn là một generator giấu chuyện trang đi, một cái đồng hồ nhỏ giữ nhịp, và một cái đánh dấu trang.'],
  khoi: [
    h('1. Three kinds of “next”', '1. Ba kiểu “trang sau”'),
    chay({ id: '8-5-trang', tep: { 'partner.py': DOI_TAC, 'pages.py': `
from collections.abc import Iterator
from itertools import count

import httpx
from partner import partner


def by_number(client: httpx.Client, path: str, size: int = 10) -> Iterator[dict]:
    for page in count(1):
        answer = client.get(path, params={"page": page, "size": size})
        items = answer.raise_for_status().json()["items"]
        if not items:                             # ⟦an empty page: finished|||trang rỗng: hết⟧
            return
        yield from items


def by_cursor(client: httpx.Client, path: str) -> Iterator[dict]:
    params: dict[str, str] = {}
    while True:
        data = client.get(path, params=params).raise_for_status().json()
        yield from data["items"]
        if data["next"] is None:
            return
        params = {"after": data["next"]}


with partner() as url, httpx.Client(base_url=url) as client:
    print(sum(order["amount"] for order in by_number(client, "/pages")))
    print(len({order["code"] for order in by_cursor(client, "/feed")}))
    for order in by_cursor(client, "/feed"):      # ⟦stops early: only one call|||dừng sớm: chỉ một lời gọi⟧
        if order["amount"] >= 3000:
            print("first big one:", order["code"])
            break
` }, an: ['partner.py'], lenh: 'python3 pages.py' }),
    p('(`partner.py` is the file from Lesson 8.1.) Whoever uses the generator writes a normal `for` and does not know that there are pages. `itertools.count(1)` counts 1, 2, 3 … without end. `by_number` stops at an **empty** page and not at a short one: some partners give at most 5 rows, whatever you ask for, and then page 1 is already “short”. That costs one call more. The third kind stands in a header: GitHub sends `Link: <…page=2>; rel="next"`, and httpx has already read it: `answer.links.get("next", {}).get("url")`.', '(`partner.py` là tệp ở Bài 8.1.) Người dùng generator viết một vòng `for` bình thường và không hề biết có các trang. `itertools.count(1)` đếm 1, 2, 3 … không dừng. `by_number` dừng ở trang **rỗng** chứ không phải trang thiếu: có đối tác chỉ cho nhiều nhất 5 dòng, xin bao nhiêu cũng vậy, và khi đó trang 1 đã là “thiếu” rồi. Đổi lại tốn thêm một lời gọi. Kiểu thứ ba nằm trong header: GitHub gửi `Link: <…page=2>; rel="next"`, và httpx đã đọc giúp: `answer.links.get("next", {}).get("url")`.'),
    h('2. The data moves while you read', '2. Dữ liệu dịch chuyển trong lúc bạn đọc'),
    hinh(`
you read page 1        A  B  C        then somebody adds N at the top
page 2 is now          C  D  E        C twice        (new rows in front)

you read page 1        A  B  C        then somebody deletes A
page 2 is now          E  F  G        D never seen   (rows removed in front)
`, `
bạn đọc trang 1        A  B  C        rồi có người thêm N lên đầu
trang 2 bây giờ là     C  D  E        C hai lần      (thêm dòng ở phía trước)

bạn đọc trang 1        A  B  C        rồi có người xoá A
trang 2 bây giờ là     E  F  G        không thấy D   (bớt dòng ở phía trước)
`),
    p('Page numbers cannot do better. Ask for a fixed order by something that does not change (creation time, ascending), prefer the cursor if there is one, and in any case do two checks on your side: throw out duplicates by the key, and compare with the `total` of the API.\nCompare `total` on **every** page: if it changes, the rows have moved and you have to read again. One row deleted and one added leave it unchanged, so this check catches most cases, not all. To be sure you need a cursor based on a key, or a second pass that compares.', 'Đánh số trang thì không thể khá hơn. Hãy xin thứ tự cố định theo thứ không đổi (thời điểm tạo, tăng dần), có con trỏ thì ưu tiên con trỏ, và dù thế nào thì phía bạn cũng làm hai phép kiểm: bỏ trùng theo khoá, và so với `total` của API.\nSo với `total` ở **mọi** trang: tổng đổi giữa chừng nghĩa là dữ liệu đã dịch, phải đọc lại. Xoá một dòng và thêm một dòng thì tổng vẫn thế, nên phép so này bắt được phần lớn, không phải tất cả. Muốn chắc thì cần con trỏ theo khoá, hoặc một lượt đối chiếu sau đó.'),
    chay({ id: '8-5-kiem', tep: { 'check.py': `
from collections.abc import Iterable, Iterator


def unique(items: Iterable[dict], key: str) -> Iterator[dict]:
    """⟦each key once; the first one wins|||mỗi khoá một lần; cái đầu tiên được giữ⟧"""
    seen = set()
    for item in items:
        if item[key] not in seen:
            seen.add(item[key])
            yield item


page_1 = [{"code": "A"}, {"code": "B"}, {"code": "C"}]
page_2 = [{"code": "C"}, {"code": "D"}]
orders = list(unique([*page_1, *page_2], "code"))
print([order["code"] for order in orders])
total = 5
if len(orders) != total:
    print(f"the partner says {total}, we have {len(orders)}: ask again tonight")
` }, lenh: 'python3 check.py' }),
    h('3. Keeping the pace', '3. Giữ nhịp'),
    chay({ id: '8-5-nhip', motLan: true, tep: { 'partner.py': DOI_TAC, 'pace.py': `
import time
from collections.abc import Callable


class Pace:
    """⟦at most so many calls per second, evenly spread|||nhiều nhất chừng này lời gọi mỗi giây, rải đều⟧"""

    def __init__(self, per_second: float,
                 clock: Callable[[], float] = time.monotonic,
                 sleep: Callable[[float], None] = time.sleep) -> None:
        self.gap = 1 / per_second
        self.clock, self.sleep = clock, sleep
        self.next = clock()

    def wait(self) -> None:
        now = self.clock()
        if now < self.next:
            self.sleep(self.next - now)
        self.next = max(now, self.next) + self.gap


if __name__ == "__main__":
    import httpx
    from partner import partner

    pace = Pace(per_second=20)
    with partner() as url, httpx.Client(base_url=url) as client:
        start = time.monotonic()
        for _ in range(11):
            pace.wait()
            client.get("/orders/SM-1")
        print(f"11 calls in {time.monotonic() - start:.1f} s")
` }, an: ['partner.py'], lenh: 'python3 pace.py' }),
    p('Waiting before the call is cheaper than being refused after it. Take 80% of what is allowed, because other programs use the same key. `time.monotonic` is a clock that only runs forward; `time.time` jumps when the computer corrects its time. Many partners tell you in headers how much is left (`X-RateLimit-Remaining`); the retry with `Retry-After` from Lesson 8.2 remains as a second net.', 'Chờ trước khi gọi rẻ hơn là bị từ chối sau khi gọi. Chỉ dùng 80% mức cho phép, vì còn chương trình khác dùng chung khoá. `time.monotonic` là đồng hồ chỉ chạy tới; `time.time` thì nhảy khi máy chỉnh giờ. Nhiều đối tác báo còn bao nhiêu trong header (`X-RateLimit-Remaining`); còn thử lại theo `Retry-After` ở Bài 8.2 vẫn là lớp lưới thứ hai.'),
    h('4. The bookmark', '4. Dấu trang'),
    chay({ id: '8-5-dau-trang', tep: { 'partner.py': DOI_TAC, 'resume.py': `
import json
import os
from pathlib import Path

import httpx
from partner import partner

STATE = Path("state.json")
RESULT = Path("orders.jsonl")


def download(client: httpx.Client, stop_after: int | None = None) -> None:
    state = {"after": None, "size": 0}
    if STATE.exists():
        state = json.loads(STATE.read_text())
        if not RESULT.exists() or RESULT.stat().st_size < state["size"]:
            raise RuntimeError(f"{RESULT} does not fit to {STATE}: delete both")
    with RESULT.open("a", encoding="utf-8") as f:
        f.truncate(state["size"])              # ⟦cut off what was half done|||cắt bỏ phần làm dở⟧
        calls = 0
        while state["after"] != "END":
            if calls == stop_after:
                raise ConnectionError("the line is dead")
            params = {"after": state["after"]} if state["after"] else {}
            data = client.get("/feed", params=params).raise_for_status().json()
            for item in data["items"]:
                f.write(json.dumps(item) + "\\n")
            f.flush()
            if data["next"] == state["after"]:
                raise RuntimeError("the partner sends the same page again")
            state = {"after": data["next"] or "END", "size": RESULT.stat().st_size}
            part = STATE.with_name("state.part")
            part.write_text(json.dumps(state))
            os.replace(part, STATE)            # ⟦first the data, then the bookmark|||dữ liệu trước, dấu trang sau⟧
            calls += 1


with partner() as url, httpx.Client(base_url=url) as client:
    try:
        download(client, stop_after=2)
    except ConnectionError as e:
        print("crash:", e, "|", STATE.read_text())
    download(client)
    lines = RESULT.read_text().splitlines()
    print(len(lines), "orders,", len(set(lines)), "different ones")
` }, an: ['partner.py'], lenh: 'python3 resume.py' }),
    p('The order is what matters: first the data on the disk, then the bookmark. If the crash comes between the two, the page is fetched once more, and `truncate` removes the first copy. The other way round, a page would be missing, and nobody would ever know.\nTomorrow the bookmark still says `END`, and nothing new would be fetched. Decide what you want: for a fresh copy delete both files when the run has finished; if the partner only adds new rows at the end, keep the last cursor instead of `END` and go on from there.', 'Quan trọng là thứ tự: dữ liệu xuống đĩa trước, dấu trang sau. Sập đúng giữa hai bước thì trang đó được lấy lại lần nữa, và `truncate` bỏ bản trước đi. Làm ngược lại thì thiếu một trang mà không bao giờ có ai biết.\nNgày mai dấu trang vẫn ghi `END`, và sẽ không lấy được gì mới. Hãy quyết mình muốn gì: cần bản mới từ đầu thì xong lượt là xoá cả hai tệp; đối tác chỉ thêm dòng mới ở cuối thì giữ con trỏ cuối cùng thay cho `END` rồi lần sau đi tiếp từ đó.'),
    js([['async generator', 'async generator'], ['generator with `yield from`', 'generator có `yield from`'], ['With AsyncClient: `async def` + `yield`, `async for`.', 'Với AsyncClient: `async def` + `yield`, `async for`.']], ['`bottleneck`, `p-throttle`', ['the class above, or `aiolimiter`', 'lớp ở trên, hoặc `aiolimiter`'], ''], ['`performance.now()`', '`time.monotonic()`', '']),
    bay(['`while True` that trusts the partner', '`while True` tin đối tác vô điều kiện'], 'A bug on the other side sends the same cursor for ever: your program fetches page 7 all night and fills the disk. Remember the cursors that you have already seen, or set an upper limit for the pages, and stop **with an error**.', 'Bên kia có lỗi, cứ gửi mãi một con trỏ: chương trình của bạn lấy trang 7 suốt đêm tới khi đầy đĩa. Hãy nhớ các con trỏ đã gặp, hoặc đặt chặn trên cho số trang, và dừng **kèm một lỗi**.'),
    kexau('Page numbers and running codes invite others to count along: `/orders/1001`, `/orders/1002`, … . Whoever builds such an API without checking each time “may this customer see this order?” loses his whole database to a loop of ten lines. As a user of the API you also learn something: if you can fetch foreign orders with your key, so can everybody else.\nDefence: report it to the partner, and do not go on fetching. On your side store only the fields that you need; the complete download of all customers on a laptop is a second leak waiting to happen.', 'Số trang và mã chạy liên tiếp mời gọi người khác đếm theo: `/orders/1001`, `/orders/1002`, … . Ai làm API như vậy mà không kiểm mỗi lần “khách này có được xem đơn này không?” thì mất cả cơ sở dữ liệu cho một vòng lặp mười dòng. Là bên dùng API, bạn cũng rút ra một điều: nếu khoá của bạn lấy được đơn của người khác thì ai cũng lấy được.\nCách phòng: báo cho đối tác, và đừng lấy tiếp. Phía mình chỉ lưu những trường cần dùng; bản tải đầy đủ mọi khách hàng nằm trên laptop là vụ rò rỉ thứ hai đang chờ xảy ra.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `read_all(get, limit=100)`: `get(cursor)` returns `(items, next)`, the first call gets `None`, and `next` is `None` at the end. `read_all` yields each item once, by `code`.', 'Viết `read_all(get, limit=100)`: `get(cursor)` trả về `(items, next)`, lần đầu nhận `None`, và cuối cùng thì `next` là `None`. `read_all` yield mỗi phần tử một lần, theo `code`.'],
    ['It raises `RuntimeError` if a cursor comes for the second time or if more than `limit` pages are read.', 'Hàm ném `RuntimeError` nếu một con trỏ xuất hiện lần thứ hai, hoặc nếu đọc quá `limit` trang.'],
  ], dat: ['you get the output below. No network is needed: `get` is a dict in the test.', 'ra đúng kết quả bên dưới. Không cần mạng: trong phép thử thì `get` là một dict.'],
  giai: [chay({ id: '8-5-lab', tep: { 'read_all.py': `
from collections.abc import Callable, Iterator

type Page = tuple[list[dict], str | None]


def read_all(get: Callable[[str | None], Page], limit: int = 100) -> Iterator[dict]:
    seen, cursors = set(), set()
    cursor = None
    for _ in range(limit):
        items, cursor = get(cursor)
        for item in items:
            if item["code"] not in seen:
                seen.add(item["code"])
                yield item
        if cursor is None:
            return
        if cursor in cursors:
            raise RuntimeError(f"cursor {cursor!r} came twice")
        cursors.add(cursor)
    raise RuntimeError(f"more than {limit} pages")


#---
def order(*codes):
    return [{"code": code} for code in codes]


good = {None: (order("A", "B"), "p2"), "p2": (order("B", "C"), None)}
print([item["code"] for item in read_all(good.get)])
loop = {None: (order("A"), "p2"), "p2": (order("B"), "p2")}
for source, limit in ((loop, 100), (good, 1)):
    try:
        print(len(list(read_all(source.get, limit))))
    except RuntimeError as e:
        print("stopped:", e)
` }, lenh: 'python3 read_all.py' })] },
  tu: [['cursor', 'A bookmark that the server gives you for the next page.', 'Dấu trang máy chủ đưa cho bạn để lấy trang sau.', 'con trỏ'], ['rate limit', 'How many calls are allowed in a period.', 'Được gọi bao nhiêu lần trong một khoảng thời gian.', 'hạn mức'], ['throttle', 'Slowing yourself down on purpose.', 'Tự làm chậm lại một cách có chủ ý.', 'giữ nhịp'], ['checkpoint', 'What is needed to go on after a crash.', 'Thứ cần có để chạy tiếp sau khi sập.', 'dấu trang']],
  chot: [['A generator hides the pages.', 'Generator giấu chuyện trang đi.'], ['Remove duplicates by the key and compare the total on every page.', 'Bỏ trùng theo khoá và so tổng ở mọi trang.'], ['Wait before the call, stay below 80%.', 'Chờ trước khi gọi, giữ dưới 80%.'], ['First the data, then the bookmark; every loop has an upper limit.', 'Dữ liệu trước, dấu trang sau; vòng lặp nào cũng có chặn trên.']],
  nguon: [['httpx: Response.links', ['The header Link, already read.', 'Header Link đã được đọc sẵn.'], 'https://www.python-httpx.org/api/'], ['time.monotonic', ['The clock for measuring.', 'Đồng hồ để đo.'], 'https://docs.python.org/3/library/time.html#time.monotonic']],
  lien: [[['Cursor pagination, from the side of the server', 'Phân trang bằng con trỏ, nhìn từ máy chủ'], ['Why it neither repeats nor loses rows, in API Design.', 'Vì sao nó không lặp cũng không sót dòng, ở khoá API Design.'], '/courses/api-design/learn?lessonSlug=api-3-2-cursor'], [['Rate limits: token bucket and headers', 'Hạn mức: xô token và các header'], ['How the server counts.', 'Máy chủ đếm như thế nào.'], '/courses/api-design/learn?lessonSlug=api-5-3-rate-limit']],
});

export default [B4, B5];
