/** 9.2 — semaphore, timeout, giữ kết quả từng phần. */
import { ham, modun } from './_py.mjs';
import { VONG_AO } from './_vong-ao.mjs';

const G = `import asyncio


async def fetch_many(get, codes, at_once, seconds):
    good, failed = {}, {}
    gate = asyncio.Semaphore(at_once)

    async def one(code):
        try:
            async with gate, asyncio.timeout(seconds):
                good[code] = await get(code)
        except TimeoutError:
            failed[code] = "too slow"
        except ConnectionError as e:
            failed[code] = str(e)

    async with asyncio.TaskGroup() as group:
        for code in codes:
            group.create_task(one(code))
    return good, failed
`;
const GIA = `import asyncio


class Partner:
    """get(code) takes TIMES[code] (virtual) seconds, 1 if nothing stands there"""

    TIMES = {"slow": 60, "half": 0.5}

    def __init__(self):
        self.running = self.most = self.cancelled = 0

    async def get(self, code):
        self.running += 1
        self.most = max(self.most, self.running)
        try:
            await asyncio.sleep(self.TIMES.get(code, 1))
            if code == "down":
                raise ConnectionError("refused")
            if code == "bug":
                raise KeyError("a mistake of your own")
            return code.upper()
        except asyncio.CancelledError:
            self.cancelled += 1
            raise
        finally:
            self.running -= 1
`;
const T = 'from fake import Partner\nfrom virtual import run, seconds\np = Partner()\n';
const D1 = ham({
  ten: ['Many calls, a gate and a clock', 'Nhiều lời gọi, một cái cổng và một đồng hồ'], kho: 'HARD', phut: 30,
  mo: ['The heart of the lab of Lesson 9.7. The machine measures with a virtual clock how long everything takes and how many calls run at once.', 'Phần cốt lõi của lab ở Bài 9.7. Máy đo bằng đồng hồ ảo xem cả lượt mất bao lâu và có bao nhiêu lời gọi chạy cùng lúc.'],
  yeu: [['`async def fetch_many(get, codes, at_once, seconds)` calls `await get(code)` for each code and returns `(good, failed)`: dicts code → result and code → reason.', '`async def fetch_many(get, codes, at_once, seconds)` gọi `await get(code)` cho từng mã và trả về `(good, failed)`: dict mã → kết quả và mã → lý do.'], ['At most `at_once` at the same time, and no place stays empty as long as work is waiting.', 'Cùng lúc nhiều nhất `at_once`, và còn việc đang chờ thì không để chỗ nào trống.'], ['Each call may take at most `seconds`; the waiting in front of the gate does not count. Reason then: `too slow`.', 'Mỗi lời gọi được nhiều nhất `seconds` giây; thời gian đứng chờ trước cổng không tính. Lý do khi đó: `too slow`.'], ['A `ConnectionError` gives its text as the reason. Every other error comes out (alone or in an `ExceptionGroup`), and the calls that are still running are cancelled.', '`ConnectionError` thì lấy câu chữ của nó làm lý do. Mọi lỗi khác bay ra ngoài (đứng riêng hoặc trong `ExceptionGroup`), và các lời gọi còn đang chạy bị huỷ.']],
  dau: `async def fetch_many(get, codes, at_once, seconds):
    good, failed = {}, {}
    for code in codes:
        good[code] = await get(code)
    return good, failed
`,
  giai: G, tepDe: { 'fake.py': GIA, 'virtual.py': VONG_AO },
  ca: [['(run(fetch_many(p.get, ["a", "down", "slow"], 5, 2)), seconds())', null, { truoc: T, mong: "(({'a': 'A'}, {'down': 'refused', 'slow': 'too slow'}), 2.0)" }], ['(len(run(fetch_many(p.get, [f"c{n}" for n in range(20)], 5, 2))[0]), p.most, seconds())', ['twenty calls, five at a time', 'hai mươi lời gọi, mỗi lúc năm'], { truoc: T, mong: '(20, 5, 4.0)' }], ['(p.most, seconds())', ['no empty places while a slow one runs', 'không để chỗ trống trong lúc có cái chậm đang chạy'], { truoc: T + 'run(fetch_many(p.get, ["slow", "a", "b", "c", "d"], 2, 4))', mong: '(2, 4.0)' }], ['run(fetch_many(p.get, [f"c{n}" for n in range(6)], 1, 1.5))[1]', ['waiting in front of the gate is free', 'đứng chờ trước cổng không mất giờ'], { truoc: T, mong: '{}' }], ['(kind, p.cancelled, seconds())', ['your own mistake stops everything', 'lỗi của chính bạn dừng tất cả'], { truoc: T + 'try:\n    run(fetch_many(p.get, ["bug", "slow", "slow2"], 3, 99))\nexcept BaseException as e:\n    kind = type(e.exceptions[0] if isinstance(e, BaseExceptionGroup) else e).__name__\nP = p', mong: "('KeyError', 1, 1.0)" }], ['(run(fetch_many(p.get, [], 3, 1)), p.running)', ['nothing to do', 'không có việc gì'], { truoc: T, mong: '(({}, {}), 0)' }]],
  an: 3,
  goiY: [['A small coroutine `one(code)` with gate, clock and the expected errors.', 'Một coroutine nhỏ `one(code)` lo cổng, đồng hồ và các lỗi dự tính.'], ['`async with gate, asyncio.timeout(seconds):` enters from left to right.', '`async with gate, asyncio.timeout(seconds):` đi vào từ trái sang phải.'], ['With a `TaskGroup` the cancelling is free.', 'Dùng `TaskGroup` thì phần huỷ là có sẵn.']],
  loi: [['The clock before the gate: whoever stands at the end of the line is always “too slow”.', 'Bấm giờ trước khi qua cổng: ai đứng cuối hàng cũng thành “too slow”.'], ['Packets of five with `gather`: one slow call keeps four places empty.', 'Chia gói năm cái rồi `gather`: một cái chậm làm bốn chỗ để trống.'], ['`except Exception` in `one`: a typing mistake looks like a failed order.', '`except Exception` trong `one`: gõ sai tên biến mà trông như đơn hỏng.']],
  gt: ['Expected failures become data inside `one`; what is left can only be a real mistake, and for that the group may stop everything. This function works for prices, mails, files and AI calls alike.', 'Lỗi dự tính biến thành dữ liệu ngay trong `one`; thứ còn lại chỉ có thể là lỗi thật, và khi đó nhóm được phép dừng tất cả. Hàm này dùng được cho giá, thư, tệp và cả lời gọi AI.'],
  kn: ['Semaphore', 'timeout', 'TaskGroup'],
  sai: [['giờ trước cổng', G.replace('async with gate, asyncio.timeout(seconds):', 'async with asyncio.timeout(seconds), gate:')], ['chia gói', G.replace('    async with asyncio.TaskGroup() as group:\n        for code in codes:\n            group.create_task(one(code))', '    codes = list(codes)\n    for i in range(0, len(codes), at_once):\n        async with asyncio.TaskGroup() as group:\n            for code in codes[i:i + at_once]:\n                group.create_task(one(code))')], ['không cổng', G.replace('async with gate, asyncio', 'async with asyncio')], ['không giờ', G.replace('gate, asyncio.timeout(seconds)', 'gate')], ['nuốt mọi lỗi', G.replace('except ConnectionError as e', 'except Exception as e')], ['gather không huỷ', G.replace('    async with asyncio.TaskGroup() as group:\n        for code in codes:\n            group.create_task(one(code))', '    results = await asyncio.gather(*(one(c) for c in codes), return_exceptions=True)\n    for r in results:\n        if isinstance(r, BaseException):\n            raise r')]],
  dung: [['worker và hàng đợi', `import asyncio\n\n\nasync def fetch_many(get, codes, at_once, seconds):\n    left = list(codes)[::-1]\n    good, failed = {}, {}\n\n    async def worker():\n        while left:\n            code = left.pop()\n            try:\n                good[code] = await asyncio.wait_for(get(code), seconds)\n            except TimeoutError:\n                failed[code] = "too slow"\n            except ConnectionError as e:\n                failed[code] = e.args[0]\n\n    async with asyncio.TaskGroup() as g:\n        for _ in range(at_once):\n            g.create_task(worker())\n    return good, failed\n`]],
});
export default modun('py-9-2-gather-task', '9.2 A gate and a clock', [D1]);
