/** Chương 13, Bài 13.1: đo cho đúng. Các khối đo giờ chạy một lần trên một máy đang bận việc khác; trong bài chỉ kết luận theo tỉ lệ. 30/12/2026: FastAPI 0.168.4, Uvicorn 0.58.0, httpx2 2.18.2, Python 3.14.6. */
import { bai, h, p, ul, ol, bang, bay, kexau, chay, o } from './_chung.mjs';

const LAB1 = chay({ id: '13-1-lab', o: '13-1-verdict', tep: { 'verdict.py': `
import math
from statistics import median


def percentile(numbers: list[float], p: float) -> float:
    place = max(1, math.ceil(p / 100 * len(numbers)))
    return sorted(numbers)[place - 1]


def verdict(before: list[float], after: list[float]) -> str:
    if min(len(before), len(after)) < 3:
        return "measure again"
    ratio = median(before) / median(after)
    if max(after) < min(before):
        return f"faster: {ratio:.1f} times"
    if min(after) > max(before):
        return f"slower: {1 / ratio:.1f} times"
    return "cannot tell"
`, 'try_it.py': `
from random import Random

from verdict import percentile, verdict

waits = list(range(1, 101))
Random(1).shuffle(waits)
print([percentile(waits, p) for p in (0, 1, 50, 95, 99, 100)], waits[0])
print(percentile([7], 95), percentile([1, 2, 3], 50), percentile([1, 2, 3, 4], 50))
for before, after in (
    ([90, 81, 85], [30, 44, 28]),
    ([90, 81, 85], [84, 79, 80]),
    ([90, 81, 85, 300], [70, 72, 75, 71]),
    ([20, 22, 21], [61, 60, 64]),
    ([90, 81], [9, 8]),
    ([90, 81, 85], [81, 60, 60]),
):
    print(before, after, verdict(before, after))
` }, lenh: 'uv run try_it.py' });

const B1 = bai({
  so: '13.1', slug: 'fa-13-1-do-cho-dung', ten: ['Measuring properly', 'Đo cho đúng'],
  h2: ['The bus that comes every ten minutes on average', 'Chuyến xe buýt trung bình mười phút một chuyến'],
  moTa: 'Bốn cách một phép đo nói dối: số trung bình, lần chạy đầu tiên, máy phát tải tự dừng lại chờ, và một lần đo may mắn. Công cụ load.py, p50 p95 p99, tải kín và tải mở, và câu hỏi con số này nói được gì.',
  lead: ['“On average there is a bus every ten minutes.” Six come together at eight o’clock, then none for an hour, and the sentence is still true. You are standing at the stop in the rain and do not care about the average. The people who use your API stand at that stop. In this chapter you find out how long they wait, why, and what you do when more come than you can carry.', '“Trung bình mười phút có một chuyến xe buýt.” Tám giờ sáu chuyến tới cùng lúc, rồi một tiếng liền không có chuyến nào, mà câu đó vẫn đúng. Bạn đứng dưới mưa ở bến và chẳng quan tâm gì tới số trung bình. Người dùng API của bạn cũng đứng ở cái bến ấy. Chương này tìm xem họ phải chờ bao lâu, vì sao, và phải làm gì khi người tới đông hơn sức chở.'],
  khoi: [
    h('1. The average describes nobody', '1. Số trung bình không tả ai cả'),
    p('A hundred people have asked. 95 waited 20 ms, 5 waited two seconds. The file `load.py` lies in your project folder from today on; first we only borrow its ruler:', 'Một trăm người đã hỏi. 95 người chờ 20 ms, 5 người chờ hai giây. Từ hôm nay trong thư mục dự án có tệp `load.py`; trước hết ta chỉ mượn cây thước của nó:'),
    chay({ id: '13-1-tb', o: '13-1-bus', co: ['load.py'], tep: { 'bus.py': `
from statistics import mean

from load import percentile

for name, waits in {
    "five unlucky ones": [20] * 95 + [2000] * 5,
    "six unlucky ones": [20] * 94 + [2000] * 6,
    "all the same": [119] * 100,
}.items():
    said = "  ".join(f"p{p} {percentile(waits, p):4}" for p in (50, 95, 99))
    print(f"{name:<18} mean {mean(waits):5.0f}   {said}   worst {max(waits)}")
` }, lenh: 'uv run bus.py' }),
    ul(['**mean** 119 ms: not one of the hundred has waited that long.', '**trung bình** 119 ms: trong một trăm người, không ai chờ đúng ngần ấy.'],
      ['**p50** (the median): half of them waited this long or less. That is the ordinary person.', '**p50** (trung vị): một nửa số người chờ chừng này hoặc ít hơn. Đó là người bình thường.'],
      ['**p95**: 95 of 100 waited this long or less, 5 waited longer. With five unlucky ones it still says 20, with six it says 2000. So never one number alone: p50, p95, p99.', '**p95**: 95 trên 100 người chờ chừng này hoặc ít hơn, 5 người chờ lâu hơn. Năm người xui thì nó vẫn nói 20, sáu người thì nó nói 2000. Vậy đừng bao giờ đưa ra một số duy nhất: p50, p95, p99.'],
      ['**errors**: a server that answers 500 at once is very fast. Without the number of failures all the others are worth nothing.', '**số lỗi**: máy chủ trả 500 ngay lập tức thì nhanh lắm. Thiếu số lần hỏng, mọi con số khác đều vô giá trị.']),
    p('“One in a hundred” sounds rare. A page of your app that asks twenty times meets it on every fifth visit. (Performance 1.1 goes into that.)', '“Một phần trăm” nghe có vẻ hiếm. Một trang trong app của bạn hỏi API hai mươi lần thì cứ năm lượt mở là gặp một lần. (Performance 1.1 nói kỹ chuyện này.)'),
    h('2. The first time does not count', '2. Lần đầu tiên không tính'),
    p('Who comes first pays for the light, the heating and the coffee machine. Here is an application that reads its price list when somebody asks for it for the first time:', 'Ai tới đầu tiên thì phải bật đèn, bật sưởi, đun nước pha cà phê. Đây là một ứng dụng chỉ đọc bảng giá khi có người hỏi lần đầu:'),
    chay({ id: '13-1-am', o: '13-1-cold', motLan: true, co: ['serve.py'], tep: { 'main.py': `
import time
from functools import cache

from fastapi import FastAPI

app = FastAPI()


@cache
def prices() -> dict[str, int]:
    time.sleep(0.3)  # ⟦reads a large file|||đọc một tệp lớn⟧
    return {"SM-2001": 25_000}


@app.get("/price/{code}")
def price(code: str):
    time.sleep(0.005)
    return prices()[code]
`, 'first.py': `
import time
from statistics import mean

import httpx2

from serve import serving

with serving("main:app") as house, httpx2.Client(base_url=house.url) as web:
    waits = []
    for _ in range(200):
        start = time.perf_counter()
        web.get("/price/SM-2001").raise_for_status()
        waits.append((time.perf_counter() - start) * 1000)
five = [f"{wait:.0f}" for wait in waits[:5]]
print("the first five:", *five, "ms")
for name, some in (("with the first", waits), ("without", waits[1:])):
    print(f"{name:<15} mean {mean(some):5.1f}   worst {max(some):4.0f} ms")
` }, lenh: 'uv run first.py' }),
    p('A program just started has empty caches, no open line to the database, modules it has not loaded yet. That is worth a measurement of its own (each new version starts that way, Lesson 10.6), but it must not be mixed in. `load.py` throws away the first second.', 'Chương trình mới bật thì cache còn trống, chưa có đường dây nào tới cơ sở dữ liệu, có module còn chưa nạp. Chuyện đó đáng được đo riêng (bản mới nào cũng khởi đầu như thế, Bài 10.6), nhưng không được trộn chung. `load.py` bỏ đi giây đầu tiên.'),
    h('3. The polite tester', '3. Người kiểm tra quá lịch sự'),
    p('Now a server with an illness: everything takes 10 ms, but every four seconds it stands still for a whole second. We measure it with both kinds of load that `load.py` knows. **Closed:** two people; each asks, waits for the answer, asks again. **Open:** fifty new questions each second, no matter whether the old ones have been answered.', 'Giờ tới một máy chủ có bệnh: việc gì cũng mất 10 ms, nhưng cứ bốn giây nó đứng hình trọn một giây. Ta đo nó bằng cả hai kiểu tải mà `load.py` biết. **Kín:** hai người; mỗi người hỏi, chờ câu trả lời, rồi hỏi tiếp. **Mở:** mỗi giây năm mươi câu hỏi mới, bất kể câu cũ đã được trả lời hay chưa.'),
    chay({ id: '13-1-noi', o: '13-1-hiccup', motLan: true, co: ['serve.py', 'load.py'], tep: { 'main.py': `
import asyncio
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI


async def ill() -> None:
    while True:
        await asyncio.sleep(3)
        time.sleep(1)  # ⟦the whole server stands still|||cả máy chủ đứng hình⟧


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(ill())
    yield
    task.cancel()


app = FastAPI(lifespan=lifespan)


@app.get("/track")
async def track():
    await asyncio.sleep(0.01)
    return "on the way"
`, 'both.py': `
import asyncio

from load import measure
from serve import serving

with serving("main:app") as house:
    url = house.url + "/track"
    for name, kind in (("closed", {"users": 2}), ("open", {"rate": 50})):
        print(f"{name:<7}", asyncio.run(measure(url, seconds=8, **kind)))
` }, lenh: 'uv run both.py' }),
    p('The same server, the same illness. The closed test says: p99 about 15 ms, healthy. During the bad second its two people stood politely and waited, and **asked nothing**. So there were just two slow answers among many hundred. The people out there do not wait for each other: in the second in which nothing moves, fifty of them come. A quarter of the time is a quarter of the customers, and the open test says so. (This mistake has a name, *coordinated omission*: the tester leaves out exactly the moments that hurt. Performance 1.5.)'.replace('*coordinated omission*', '**coordinated omission**'), 'Cùng một máy chủ, cùng một căn bệnh. Phép đo kín bảo: p99 chừng 15 ms, khoẻ mạnh. Trong cái giây xấu ấy, hai người của nó đứng chờ rất lịch sự và **không hỏi gì cả**. Thành ra chỉ có hai câu trả lời chậm giữa mấy trăm câu. Người ngoài kia không chờ nhau: trong cái giây mọi thứ đứng im, có năm mươi người tới. Một phần tư thời gian là một phần tư số khách, và phép đo mở nói đúng như vậy. (Lỗi này có tên là **coordinated omission**: người đo bỏ sót đúng những lúc đau nhất. Performance 1.5.)'),
    bang([['Kind', 'Kiểu'], ['The question it answers', 'Câu hỏi nó trả lời'], ['On the command line', 'Trên dòng lệnh']],
      [['closed', 'kín'], ['How much can it do if everybody waits his turn? Good for comparing before and after, and for finding what is exhausted first (13.2).', 'Nó làm được tối đa bao nhiêu nếu ai cũng chờ tới lượt? Hợp để so trước với sau, và để tìm thứ cạn trước (13.2).'], '`uv run load.py -u 20 /track`'],
      [['open', 'mở'], ['What do people go through if so and so many come per second? Good for “do we survive Friday evening?” (13.3).', 'Mỗi giây có ngần này người tới thì họ phải chịu gì? Hợp cho câu “tối thứ Sáu mình có sống nổi không?” (13.3).'], '`uv run load.py -r 50 /track`']),
    h('4. The lucky measurement', '4. Lần đo gặp may'),
    p('Somebody improves a route, measures once before and once after, and reports “5 % faster”. To see what such a number is worth, we compare a route with **itself**: `/old` and `/new` are the same function.', 'Có người sửa một đường, đo một lần trước và một lần sau, rồi báo “nhanh hơn 5 %”. Để biết con số ấy đáng giá bao nhiêu, ta so một đường với **chính nó**: `/old` và `/new` là cùng một hàm.'),
    chay({ id: '13-1-lap', o: '13-1-luck', motLan: true, co: ['serve.py', 'load.py'], tep: { 'main.py': `
from fastapi import FastAPI

app = FastAPI()


@app.get("/old")
@app.get("/new")
def same():
    return sorted(str(n) for n in range(2000))[:10]
`, 'five.py': `
import asyncio

from load import measure
from serve import serving

with serving("main:app") as house:
    for turn in range(5):
        old, new = (
            asyncio.run(measure(house.url + path, users=10, seconds=1)).rate
            for path in ("/old", "/new")
        )
        print(f"{old:5.0f}/s  {new:5.0f}/s   “new” is {new / old - 1:+.0%}")
` }, lenh: 'uv run five.py' }),
    p('Whatever these five lines say on your computer, that is the noise: nothing has been changed. Our Mac was busy with other work at the same time; on a quiet computer the noise is smaller, but never zero. A difference that is not clearly larger than the noise is not a result. Hence the rule for the whole chapter: **at least three runs before, at least three after, alternating, and the slowest run after must be better than the fastest before.** Otherwise the honest word is “cannot tell”.', 'Năm dòng này trên máy bạn nói gì thì đó chính là độ nhiễu: có gì thay đổi đâu. Máy Mac của chúng tôi lúc ấy đang bận việc khác; máy rảnh thì nhiễu ít hơn, nhưng không bao giờ bằng không. Chênh lệch mà không lớn hơn hẳn độ nhiễu thì chưa phải là kết quả. Từ đó có luật cho cả chương: **ít nhất ba lần đo trước, ít nhất ba lần đo sau, xen kẽ nhau, và lần chậm nhất của sau phải tốt hơn lần nhanh nhất của trước.** Không thì câu trả lời thật thà là “chưa kết luận được”.'),
    h('5. What the number says, and what it does not', '5. Con số nói được gì, và không nói được gì'),
    bang([['It says', 'Nói được'], ['It does not say', 'Không nói được']],
      [['Version B is three times as fast as version A, on this computer, with this data.', 'Bản B nhanh gấp ba bản A, trên máy này, với dữ liệu này.'], ['“FastAPI manages 3,000 requests per second.” Which route, which data, which machine?', '“FastAPI chịu được 3.000 yêu cầu mỗi giây.” Đường nào, dữ liệu nào, máy nào?']],
      [['With 200 parcels the list takes 8 ms.', 'Với 200 đơn, danh sách mất 8 ms.'], ['What it takes with 200,000. Fill the database first (`generate_series`, Lesson 4.3).', 'Với 200.000 đơn thì sao. Hãy đổ đầy cơ sở dữ liệu trước đã (`generate_series`, Bài 4.3).']],
      [['On `127.0.0.1` it answers in 5 ms.', 'Trên `127.0.0.1` nó trả lời trong 5 ms.'], ['What a phone on a train sees. The way there is missing completely.', 'Chiếc điện thoại trên tàu thấy gì. Cả quãng đường đi đã bị bỏ qua.']],
      [['`load.py` got 2,500 answers per second.', '`load.py` nhận được 2.500 câu trả lời mỗi giây.'], ['Whether the server could do more. If it prints `(load.py is at its limit)`, you have measured `load.py`.', 'Máy chủ còn làm được hơn không. Nếu nó in `(load.py is at its limit)` thì bạn vừa đo chính `load.py`.']]),
    p('That last point is why large tests use **a machine of their own** for the load, and a tool like k6 (Performance 3.2): here the server, the database and the tester share the same processor and take it from each other. For ratios on one computer our 120 lines are enough. Write next to every number: date, version, computer, data, kind of load.', 'Chính vì điểm cuối ấy mà phép thử lớn dùng **một máy riêng** để phát tải, và công cụ như k6 (Performance 3.2): ở đây máy chủ, cơ sở dữ liệu và người đo dùng chung một bộ xử lý và giành nhau. Còn để so tỉ lệ trên một máy thì 120 dòng của ta là đủ. Cạnh mỗi con số hãy ghi: ngày, phiên bản, máy nào, dữ liệu nào, kiểu tải nào.'),
    bay(['measuring in reload mode', 'đo khi đang bật chế độ reload'], '`fastapi dev` watches your files and runs one process with many extras for you. For a measurement take what runs in production: `uv run fastapi run`, or `serving(…)` as here. The same goes for `echo=True` and `debug=True`: you would measure the printing.', '`fastapi dev` canh các tệp của bạn và chạy một tiến trình kèm nhiều thứ phụ. Khi đo, hãy dùng thứ chạy thật ngoài kia: `uv run fastapi run`, hoặc `serving(…)` như ở đây. `echo=True` và `debug=True` cũng vậy: bật chúng lên là bạn đang đo việc in ra màn hình.'),
    kexau('A load test and an attack look exactly the same from the other side. `load.py -u 500` against somebody else’s address is an attack, also “only for a minute”, also if you are a customer there. Even your own server at a hoster can hit neighbours, or an automatic protection that locks your account.\nDefence: 127.0.0.1, or a machine that belongs to you and nobody else uses, or a written permission with a time (Performance 0.2). And on your side: the numbers of this chapter, `/gauges` above all, belong behind the gate. They tell a stranger which route hurts most.', 'Nhìn từ phía bên kia, thử tải và tấn công giống hệt nhau. `load.py -u 500` vào địa chỉ của người khác là tấn công, kể cả “chỉ một phút thôi”, kể cả khi bạn là khách hàng ở đó. Ngay cả máy chủ bạn thuê cũng có thể làm phiền hàng xóm, hoặc đánh thức hệ thống bảo vệ tự động và tài khoản của bạn bị khoá.\nCách phòng: 127.0.0.1, hoặc một máy của bạn mà không ai khác dùng, hoặc giấy đồng ý có ghi giờ (Performance 0.2). Còn ở phía bạn: những con số của chương này, nhất là `/gauges`, phải nằm sau cổng. Chúng mách người lạ biết đánh vào đường nào thì đau nhất.'),
  ],
  lab: { phut: 45, viec: [
    ['In `verdict.py`: `percentile(numbers, p)` without looking into `load.py`. Sort, take the place `p / 100 * n`, rounded up, counted from 1, but never less than place 1. The caller’s list stays as it was.', 'Trong `verdict.py`: `percentile(numbers, p)`, không nhìn vào `load.py`. Xếp thứ tự, lấy vị trí `p / 100 * n`, làm tròn lên, đếm từ 1, nhưng không bao giờ nhỏ hơn vị trí 1. Danh sách của người gọi phải giữ nguyên.'],
    ['`verdict(before, after)`: two lists of times (smaller is better). Fewer than three in one of them: `measure again`. Every number after is smaller than every number before: `faster: 2.8 times`, median before by median after, one decimal place. Every one is larger: `slower: 2.9 times`, median after by median before. Anything else: `cannot tell`.', '`verdict(before, after)`: hai danh sách thời gian (nhỏ hơn là tốt hơn). Có danh sách ít hơn ba số: `measure again`. Mọi số sau đều nhỏ hơn mọi số trước: `faster: 2.8 times`, lấy trung vị trước chia trung vị sau, một chữ số lẻ. Mọi số đều lớn hơn: `slower: 2.9 times`, trung vị sau chia trung vị trước. Còn lại: `cannot tell`.'],
    ['Then use it: run your project from Chapter 11, `uv run load.py` on two routes, three times each, and note the numbers with date and computer. That is your “before” for the next lessons.', 'Rồi dùng nó: chạy dự án Chương 11 của bạn, `uv run load.py` vào hai đường, mỗi đường ba lần, và ghi lại số kèm ngày và máy. Đó là con số “trước” của bạn cho các bài sau.'],
  ], dat: ['the test gives the output below, and you have three numbers of your own in your notebook.', 'bài thử ra đúng kết quả ở dưới, và trong sổ có ba con số của chính bạn.'], giai: [LAB1] },
  tu: [['p95', '95 of 100 waited this long or less.', '95 trên 100 người chờ chừng này hoặc ít hơn.', 'bách phân vị 95'], ['throughput', 'How many good answers per second.', 'Mỗi giây có bao nhiêu câu trả lời tốt.', 'thông lượng'], ['closed / open load', 'The next question waits for the answer / comes anyway.', 'Câu hỏi sau chờ câu trả lời / cứ thế mà tới.', 'tải kín / tải mở'], ['noise', 'The difference between two equal runs.', 'Chênh lệch giữa hai lần chạy y hệt nhau.', 'độ nhiễu']],
  chot: [['p50, p95, p99 and the failures; never the average alone.', 'p50, p95, p99 và số lần hỏng; đừng bao giờ chỉ đưa số trung bình.'], ['Compare a thing with itself first, then you know the noise.', 'So một thứ với chính nó trước, rồi bạn biết độ nhiễu.'], ['Ratios on one computer, not records.', 'Lấy tỉ lệ trên cùng một máy, không lập kỷ lục.']],
  nguon: [['httpx2: Resource limits', ['How many connections a client opens.', 'Một client mở bao nhiêu kết nối.'], 'https://httpx2.pydantic.dev/advanced/resource-limits/'], ['FastAPI: Concurrency and async', ['Where waiting and computing differ.', 'Chờ và tính khác nhau ở đâu.'], 'https://fastapi.tiangolo.com/async/']],
  lien: [[['Performance 1.1', 'Performance 1.1'], ['Percentiles in depth.', 'Bách phân vị, nói kỹ.'], '/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre'], [['Performance 2.2', 'Performance 2.2'], ['Open and closed load with a professional tool.', 'Tải mở và tải kín với công cụ chuyên nghiệp.'], '/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong']],
});

export default [B1];
