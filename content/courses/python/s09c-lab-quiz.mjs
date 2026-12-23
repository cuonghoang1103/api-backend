/** Chương 9, phần cuối — 9.7 lab hai trăm lời gọi, 9.8 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';
import { DOI_TAC } from './_doi-tac.mjs';

const BAN = `
"""⟦A price service that counts how many of your calls run at once.|||Dịch vụ giá, đếm xem có bao nhiêu lời gọi của bạn chạy cùng lúc.⟧"""
import threading
import time

from partner import Partner, partner


class Busy(Partner):
    lock = threading.Lock()
    running = most = calls = 0

    def do_GET(self):
        kind, number = type(self), int(self.path.rsplit("/", 1)[1])
        with kind.lock:
            kind.calls += 1
            kind.running += 1
            kind.most = max(kind.most, kind.running)
        time.sleep(0.05)
        with kind.lock:
            kind.running -= 1
        if number == 77:
            time.sleep(1.5)                       # ⟦this one hangs|||cái này bị treo⟧
        if number % 50 == 0:
            self.reply(500, {})                   # ⟦50, 100, 150, 200|||50, 100, 150, 200⟧
        else:
            self.reply(200, {"number": number, "price": number * 10})


def busy_day():
    Busy.running = Busy.most = Busy.calls = 0
    return partner(Busy)
`;
const LAB = chay({ id: '9-7-lab', tep: { 'partner.py': DOI_TAC, 'busy.py': BAN, 'prices.py': `
import asyncio
import json
from collections.abc import Iterable
from dataclasses import dataclass, field
from pathlib import Path

import httpx


@dataclass
class Result:
    good: dict[int, int] = field(default_factory=dict)
    failed: dict[int, str] = field(default_factory=dict)


async def fetch_price(client: httpx.AsyncClient, number: int) -> int:
    answer = await client.get(f"/price/{number}")
    return answer.raise_for_status().json()["price"]


async def fetch_many(
    client: httpx.AsyncClient, numbers: Iterable[int], log: Path,
    at_once: int = 10, seconds: float = 0.5,
) -> Result:
    result, gate = Result(), asyncio.Semaphore(at_once)

    with log.open("a", encoding="utf-8") as f:

        async def one(number: int) -> None:
            try:
                async with gate, asyncio.timeout(seconds):
                    price = await fetch_price(client, number)
            except TimeoutError:
                result.failed[number] = "too slow"
            except httpx.HTTPStatusError as e:
                result.failed[number] = f"status {e.response.status_code}"
            except httpx.TransportError as e:
                result.failed[number] = type(e).__name__
            except (json.JSONDecodeError, UnicodeDecodeError):
                result.failed[number] = "no JSON"
            else:
                result.good[number] = price
                f.write(json.dumps({"number": number, "price": price}) + "\\n")
                f.flush()                  # ⟦survives a crash of the program|||chương trình chết thì vẫn còn⟧

        async with asyncio.TaskGroup() as group:
            for number in numbers:
                group.create_task(one(number))
    return result


def finished(log: Path) -> set[int]:
    """⟦what an earlier run has fetched; half a line from a crash is cut off|||những gì lượt trước đã lấy được; nửa dòng do sập thì cắt bỏ⟧"""
    if not log.exists():
        return set()
    data = log.read_bytes()
    whole = data[:data.rfind(b"\\n") + 1]
    if whole != data:
        with log.open("r+b") as f:       # ⟦shorten in place, never rewrite|||cắt ngắn tại chỗ, không ghi lại từ đầu⟧
            f.truncate(len(whole))
    return {json.loads(line)["number"] for line in whole.splitlines()}
`, 'main.py': `
#---
import asyncio
import time
from pathlib import Path

import httpx
from busy import Busy, busy_day
from prices import fetch_many, finished

LOG = Path("prices.jsonl")


async def run(url, numbers):
    async with httpx.AsyncClient(base_url=url) as client:
        return await fetch_many(client, numbers, LOG)


with busy_day() as url:
    start = time.perf_counter()
    result = asyncio.run(run(url, range(1, 201)))
    seconds = time.perf_counter() - start
    print(len(result.good), "prices, sum", sum(result.good.values()))
    print("failed:", dict(sorted(result.failed.items())))
    print("most at once:", Busy.most, "| under 3 s instead of 10:", seconds < 3)

    missing = set(range(1, 201)) - finished(LOG)
    Busy.calls = 0
    asyncio.run(run(url, sorted(missing)))
    print("second run:", Busy.calls, "calls instead of 200")
`, 'test_prices.py': `
import asyncio

import httpx
import pytest
from prices import fetch_many, finished


async def server(request):
    number = int(request.url.path.rsplit("/", 1)[1])
    await asyncio.sleep(1 if number == 3 else 0)
    if number == 4:
        raise httpx.ConnectError("refused")
    if number == 6:
        raise KeyError("a mistake in our own code")
    if number == 7:
        page = "<h1>Zurück um 8 Uhr</h1>".encode("latin-1")
        return httpx.Response(200, content=page)
    return httpx.Response(404 if number == 5 else 200, json={"price": number})


def run(numbers, tmp_path):
    async def main():
        async with httpx.AsyncClient(transport=httpx.MockTransport(server),
                                     base_url="http://x") as client:
            return await fetch_many(client, numbers, tmp_path / "log", seconds=0.05)
    return asyncio.run(main())


def test_failures_do_not_touch_the_others(tmp_path):
    result = run([1, 2, 3, 4, 5, 7], tmp_path)
    assert result.good == {1: 1, 2: 2}
    assert result.failed == {
        3: "too slow", 4: "ConnectError", 5: "status 404", 7: "no JSON"}


def test_the_gate_and_its_clock(tmp_path):
    running = most = 0

    async def counting(request):
        nonlocal running, most
        running += 1
        most = max(most, running)
        await asyncio.sleep(0.02)
        running -= 1
        return httpx.Response(200, json={"price": 1})

    async def main():
        async with httpx.AsyncClient(transport=httpx.MockTransport(counting),
                                     base_url="http://x") as client:
            return await fetch_many(client, range(20), tmp_path / "log",
                                    at_once=5, seconds=0.06)
    result = asyncio.run(main())
    assert (most, len(result.good)) == (5, 20)


def test_every_price_is_written_at_once(tmp_path):
    log = tmp_path / "log"

    async def looking(request):
        if request.url.path.endswith("/2"):
            await asyncio.sleep(0.02)
            assert finished(log) == {1}            # ⟦number 1 is already there|||số 1 đã nằm sẵn ở đó⟧
        return httpx.Response(200, json={"price": 1})

    async def main():
        async with httpx.AsyncClient(transport=httpx.MockTransport(looking),
                                     base_url="http://x") as client:
            await fetch_many(client, [1, 2], log)
    asyncio.run(main())


def test_own_mistakes_are_loud(tmp_path):
    with pytest.RaisesGroup(KeyError):
        run([1, 6], tmp_path)


def test_every_price_is_on_the_disk(tmp_path):
    log = tmp_path / "log"
    run([1, 2], tmp_path)
    assert finished(log) == {1, 2}
    log.write_bytes(log.read_bytes() + b'{"number": 8, "pri')      # ⟦killed here|||bị giết ở đây⟧
    assert finished(log) == {1, 2}
    run([9], tmp_path)
    assert finished(log) == {1, 2, 9}
` }, lenh: ['python3 main.py', 'pytest -q'] });

const B7 = bai({
  so: '9.7', slug: 'py-9-7-lab', ten: ['Lab: two hundred calls, ten at a time', 'Lab: hai trăm lời gọi, mỗi lúc mười cái'],
  h2: ['Ten seconds become less than two, and nothing is lost on the way', 'Mười giây còn chưa tới hai, và dọc đường không rơi mất gì'],
  moTa: 'Lab chương 9: hai trăm lời gọi tới dịch vụ giá, nhiều nhất mười cái cùng lúc, mỗi cái có giới hạn thời gian; vài cái hỏng hoặc treo không làm sập cả lô; ghi ngay từng kết quả; lượt sau chỉ lấy phần còn thiếu.',
  lead: ['Every morning 200 prices have to be fetched. One after the other that takes ten seconds with this service, with the real one ten minutes. Time: 90 minutes.', 'Sáng nào cũng phải lấy 200 cái giá. Lấy lần lượt thì với dịch vụ này mất mười giây, với dịch vụ thật là mười phút. Thời gian: 90 phút.'],
  khoi: [
    p('Take `partner.py` from Lesson 8.1 and save this file next to it. It answers `/price/N`, counts how many calls run at the same time, and has five bad numbers:', 'Lấy `partner.py` của Bài 8.1 và lưu tệp này bên cạnh. Nó trả lời `/price/N`, đếm xem bao nhiêu lời gọi chạy cùng lúc, và có năm con số xấu:'),
    ma('python', BAN, 'busy.py'),
    h('The task', 'Đề bài'),
    ol(['`async def fetch_many(client, numbers, log, at_once=10, seconds=0.5)` returns an object with `good` (number → price) and `failed` (number → reason).', '`async def fetch_many(client, numbers, log, at_once=10, seconds=0.5)` trả về đối tượng có `good` (số → giá) và `failed` (số → lý do).'],
      ['At most `at_once` calls at the same time; the service counts along. Each call has at most `seconds`; the waiting in front of the gate does not count.', 'Cùng lúc nhiều nhất `at_once` lời gọi; dịch vụ có đếm. Mỗi lời gọi được nhiều nhất `seconds` giây; thời gian đứng chờ trước cổng không tính.'],
      ['Reasons: `too slow`, `status 500`, `no JSON` (status 200, but a maintenance page), or the name of the transport error. A mistake in your own code (any other exception) must **not** end up in `failed`, it has to come out.', 'Lý do: `too slow`, `status 500`, `no JSON` (mã 200 mà là trang bảo trì), hoặc tên của lỗi đường truyền. Lỗi trong mã của chính bạn (mọi ngoại lệ khác) thì **không** được rơi vào `failed`, nó phải bay ra ngoài.'],
      ['Each price is written to `log` as a JSON line as soon as it is there. `finished(log)` returns the set of numbers that are already in it, so that a second run fetches only what is missing. If the last line was cut off by a crash, `finished` removes it (Lesson 5.3); otherwise the next price would stick to it.', 'Có giá nào là ghi ngay giá đó vào `log` thành một dòng JSON. `finished(log)` trả về set các số đã có trong đó, để lượt thứ hai chỉ lấy phần còn thiếu. Nếu dòng cuối bị cụt vì sập thì `finished` bỏ nó đi (Bài 5.3); không thì giá kế tiếp sẽ dính vào đó.'],
      ['At least five tests with `httpx.MockTransport` (it also accepts an `async def`): single failures, own mistakes, the file, how many calls run at once, and that the waiting in front of the gate is free.', 'Ít nhất năm test dùng `httpx.MockTransport` (nó nhận cả `async def`): hỏng lẻ tẻ, lỗi của chính mình, cái tệp, bao nhiêu lời gọi chạy cùng lúc, và chuyện đứng chờ trước cổng không mất giờ.']),
    ul(['`pytest.RaisesGroup(KeyError)` is `pytest.raises` for the `ExceptionGroup` of a `TaskGroup`.', '`pytest.RaisesGroup(KeyError)` là `pytest.raises` dành cho `ExceptionGroup` của `TaskGroup`.'], ['Write the slow version with a loop first and measure it. Then you have a baseline and a correct result to compare with.', 'Hãy viết bản chậm bằng vòng lặp trước và đo. Như vậy bạn có mốc ban đầu và một kết quả đúng để so.']),
    phaiRa(LAB),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['195 prices, five failures with the right reasons', '195 giá, năm cái hỏng đúng lý do'], '3'], [['Never more than ten at once, and under 3 seconds', 'Không bao giờ quá mười cái cùng lúc, và dưới 3 giây'], '2'], [['Own mistakes come out', 'Lỗi của chính mình bay ra ngoài'], '2'], [['After a crash nothing has to be fetched twice', 'Sập giữa chừng thì không phải lấy lại thứ đã có'], '2'], [['Tests run without a server', 'Test chạy không cần máy chủ'], '1']),
    giai(LAB, p('After the timeout of number 77 you stop waiting, but the partner may still be working on it: at that moment he has eleven jobs, although your gate says ten. If his limit is strict, take nine.', 'Số 77 hết giờ thì mình thôi chờ, còn đối tác có thể vẫn đang làm: lúc đó họ có mười một việc, dù cổng của bạn nói mười. Hạn của họ chặt thì hãy đặt chín.'), p('Why `TaskGroup` here, although each price counts for itself? Because the expected failures are caught **inside** `one`, a task only fails through a real mistake, and then stopping everything is exactly right. The files and the dicts need no lock: between reading and writing them there is no `await`.', 'Vì sao ở đây dùng `TaskGroup`, dù giá nào tính riêng giá đó? Vì các lỗi dự tính đã được bắt **bên trong** `one`, nên task chỉ hỏng khi có lỗi thật, và khi đó dừng tất cả là đúng. Tệp và các dict không cần khoá: giữa lúc đọc và lúc ghi chúng không có `await` nào.')),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['Write the same with `ThreadPoolExecutor` and compare the number of lines and the time.', 'Viết lại bằng `ThreadPoolExecutor` rồi so số dòng và thời gian.'], ['Put the retry of Lesson 8.2 in, as an async version, and only for `status 500`. Does the time limit apply to one attempt or to all together? Decide, and write it down.', 'Gắn phần thử lại của Bài 8.2 vào, viết bản async, và chỉ cho `status 500`. Giới hạn thời gian tính cho một lần thử hay cho tất cả? Hãy quyết định và ghi lại.']),
  ],
  chot: [['Gate, clock, expected errors, disk: four lines around one call.', 'Cổng, đồng hồ, lỗi dự tính, đĩa: bốn dòng bọc quanh một lời gọi.'], ['Expected failures are data, unexpected ones are exceptions.', 'Lỗi dự tính là dữ liệu, lỗi ngoài dự tính là ngoại lệ.'], ['Whoever writes results at once can go on after a crash.', 'Ghi kết quả ngay thì sập rồi vẫn chạy tiếp được.']],
});

const B8 = quiz({
  so: '9.8', slug: 'py-9-8-quiz', ten: ['Chapter 9 quiz', 'Kiểm tra Chương 9'],
  moTa: '10 câu: coroutine chưa chạy, await xếp dọc, TaskGroup huỷ, cổng semaphore, lời gọi chặn, luồng hay tiến trình, dòng chặn __main__, tranh chấp, nuốt lệnh huỷ, đọc bảng cProfile.',
  lead: ['Ten situations with async, threads, processes and measuring.', 'Mười tình huống với async, luồng, tiến trình và phép đo.'],
  tuKiem: [['I can say for a program whether it waits or calculates.', 'Tôi nói được một chương trình đang chờ hay đang tính.'], ['Every task of mine has an owner and a time limit.', 'Task nào của tôi cũng có chủ và có giới hạn thời gian.'], ['I have a number before and after each optimisation.', 'Mỗi lần tối ưu tôi đều có con số trước và sau.'], ['I look for “read, await, write” in my code.', 'Tôi có đi tìm đoạn “đọc, await, ghi” trong mã của mình.']],
  vt: [1, 3, 2, 0, 3, 1, 0, 2, 3, 1],
  cau: [
    [['async def save(): … . Inside another coroutine stands the line save(). What happens?', 'async def save(): … . Trong một coroutine khác có dòng save(). Chuyện gì xảy ra?'], [['Nothing is saved; Python prints a warning at most', 'Không lưu gì cả; cùng lắm Python in một lời cảnh báo'], ['It runs in the background, as in JavaScript', 'Nó chạy ngầm, như trong JavaScript'], ['A SyntaxError, because await is missing', 'SyntaxError, vì thiếu await'], ['It runs at once and blocks the loop until it has finished', 'Nó chạy ngay và chặn vòng lặp tới khi xong']], ['The call only makes a coroutine object. await it, or give it to a task.', 'Lời gọi chỉ tạo một đối tượng coroutine. Hãy await nó, hoặc giao cho một task.']],
    [['a = await load("A"); b = await load("B"). Each takes one second. How long do both take?', 'a = await load("A"); b = await load("B"). Mỗi cái mất một giây. Cả hai mất bao lâu?'], [['Two seconds, the second begins when the first is finished', 'Hai giây, cái sau chỉ bắt đầu khi cái trước xong'], ['One second, that is what async is for', 'Một giây, async sinh ra để làm vậy'], ['One second, but only if asyncio.run is written around both of them', 'Một giây, nhưng chỉ khi có asyncio.run bọc quanh cả hai dòng đó'], ['It depends on the number of cores in the computer', 'Tuỳ vào số nhân của máy']], ['Only a TaskGroup, gather or tasks make them overlap.', 'Chỉ TaskGroup, gather hoặc task mới làm chúng chồng lên nhau.']],
    [['In a TaskGroup one of three tasks raises a ValueError. What about the two others, which are still waiting?', 'Trong một TaskGroup, một trong ba task ném ValueError. Hai task kia còn đang chờ thì sao?'], [['They are cancelled, and the group raises an ExceptionGroup', 'Chúng bị huỷ, và nhóm ném ra một ExceptionGroup'], ['They run to their end, and the error is lost', 'Chúng chạy tới hết, còn lỗi thì mất'], ['They run to their end, and the error stands in the list of results', 'Chúng chạy tới hết, còn lỗi nằm trong list kết quả'], ['The failed task is started again until it works', 'Task hỏng được chạy lại tới khi được']], ['All or nothing. If each part counts for itself, catch the expected errors inside the task or take gather with return_exceptions.', 'Được cả hoặc không gì cả. Nếu phần nào tính phần đó thì bắt lỗi dự tính ngay trong task, hoặc dùng gather có return_exceptions.']],
    [['async with Semaphore(10): await gather(*two_hundred_calls). How many calls run at once?', 'async with Semaphore(10): await gather(*hai_trăm_lời_gọi). Bao nhiêu lời gọi chạy cùng lúc?'], [['200, the gate was passed only once', '200, vì chỉ đi qua cổng có một lần'], ['10, as the semaphore says', '10, đúng như semaphore quy định'], ['1, the semaphore blocks all others', '1, semaphore chặn mọi cái khác'], ['20, namely 200 divided by 10', '20, tức là 200 chia 10']], ['The gate has to stand inside the coroutine that makes one call. Measure it with a counter.', 'Cổng phải nằm bên trong coroutine thực hiện một lời gọi. Hãy đo bằng một bộ đếm.']],
    [['An async web server calls time.sleep(3) in one handler. What do the other users notice?', 'Một máy chủ web async gọi time.sleep(3) trong một handler. Người dùng khác thấy gì?'], [['Everybody waits up to three seconds', 'Mọi người phải chờ tới ba giây'], ['Nothing, the loop switches to them during the sleep', 'Không thấy gì, vòng lặp chuyển sang họ trong lúc ngủ'], ['They get an error message', 'Họ nhận được lời báo lỗi'], ['Only users of the same handler have to wait for it', 'Chỉ ai dùng cùng handler đó mới phải chờ']], ['There is no await, so there is no change. asyncio.sleep, or asyncio.to_thread for a library that blocks.', 'Không có await thì không chuyển việc. Dùng asyncio.sleep, hoặc asyncio.to_thread cho thư viện hay chặn.']],
    [['300 PDF files have to be unpacked and searched, each takes 2 seconds of calculating. What helps most on a computer with 8 cores?', 'Có 300 tệp PDF phải giải nén và tìm chữ, mỗi tệp mất 2 giây tính toán. Trên máy 8 nhân, cách nào có ích nhất?'], [['ProcessPoolExecutor', 'ProcessPoolExecutor'], ['ThreadPoolExecutor with 300 threads', 'ThreadPoolExecutor với 300 luồng'], ['async def and gather', 'async def và gather'], ['A semaphore with 8 places', 'Semaphore có 8 chỗ']], ['Calculating needs several interpreters. The three others share one, which is busy all the time.', 'Việc tính toán cần nhiều trình thông dịch. Ba cách kia dùng chung một cái, mà cái đó lúc nào cũng bận.']],
    [['A program with ProcessPoolExecutor and without if __name__ == "__main__": ends with a long RuntimeError. Why is the line needed?', 'Chương trình dùng ProcessPoolExecutor mà thiếu if __name__ == "__main__": thì dừng với một RuntimeError dài. Vì sao cần dòng đó?'], [['Each worker imports the file and would start workers itself', 'Mỗi worker import tệp này và sẽ lại tự mở worker'], ['Only then may more than one core be used', 'Có nó thì mới được dùng quá một nhân'], ['It switches the GIL off for the time of the program', 'Nó tắt GIL trong lúc chương trình chạy'], ['It protects the results from being mixed up by the workers', 'Nó giữ cho kết quả không bị các worker làm lẫn lộn']], ['Everything at the top level runs again in each worker. Functions and constants there are fine, starting things is not.', 'Mọi thứ ở tầng ngoài cùng được chạy lại trong từng worker. Hàm và hằng số thì ổn, còn khởi động việc gì đó thì không.']],
    [['if stock > 0: await pay(); stock -= 1. Two customers buy the last piece at the same time. What is the result?', 'if stock > 0: await pay(); stock -= 1. Hai khách mua món cuối cùng một lúc. Kết quả ra sao?'], [['Both get it, and stock is -1', 'Cả hai đều mua được, và stock là -1'], ['One gets it; with one thread nothing can come in between', 'Một người mua được; chỉ có một luồng thì không gì chen vào được'], ['Python raises an error, because both write to stock', 'Python ném lỗi, vì cả hai cùng ghi vào stock'], ['Nobody gets it', 'Không ai mua được']], ['During await the other one runs and still sees 1. Use a Lock, or better one step in the database.', 'Trong lúc await thì người kia chạy và vẫn thấy số 1. Dùng Lock, tốt hơn là một bước duy nhất trong cơ sở dữ liệu.']],
    [['A coroutine has a loop with try: … except BaseException: continue. asyncio.timeout(5) stands around it. What happens after 5 seconds?', 'Một coroutine có vòng lặp với try: … except BaseException: continue. Bên ngoài có asyncio.timeout(5). Sau 5 giây thì sao?'], [['The order to stop is swallowed, the loop goes on', 'Lệnh dừng bị nuốt, vòng lặp chạy tiếp'], ['It ends with a TimeoutError as always', 'Nó kết thúc bằng TimeoutError như mọi khi'], ['Python ends the whole program', 'Python dừng cả chương trình'], ['The timeout is doubled and tried once more', 'Giới hạn được nhân đôi và thử thêm một lần']], ['The limit works by a CancelledError, which is a BaseException. Catch Exception, or send it on with raise.', 'Giới hạn hoạt động bằng CancelledError, vốn là một BaseException. Hãy bắt Exception, hoặc cho nó đi tiếp bằng raise.']],
    [['cProfile shows: open, 3,000 calls, cumtime 95% of the whole. What do you try first?', 'cProfile cho thấy: open, 3.000 lần gọi, cumtime chiếm 95% cả lượt. Bạn thử gì trước?'], [['Open the file once before the loop', 'Mở tệp một lần, trước vòng lặp'], ['Rewrite the calculation with numpy arrays', 'Viết lại phần tính toán bằng mảng numpy'], ['Start eight processes', 'Mở tám tiến trình'], ['Buy a faster disk for this computer', 'Mua ổ đĩa nhanh hơn cho máy này']], ['The number of calls is the clue. Then measure again and compare the result with the old one.', 'Số lần gọi là manh mối. Sau đó đo lại, và so kết quả với bản cũ.']],
  ],
});

export default [B7, B8];
