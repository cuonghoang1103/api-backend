/** 8.4 — gather với đồng hồ ảo. */
import { ham, modun } from './_py.mjs';
import { VONG_AO } from './_vong-ao.mjs';

const GIA = `import asyncio

import httpx

AMOUNTS = {f"SM-{n}": n * 1000 for n in range(1, 10)}


class Partner:
    """get() needs one (virtual) second; it counts how many calls run at once"""

    def __init__(self):
        self.running = self.most = self.calls = 0

    async def get(self, code):
        self.calls += 1
        self.running += 1
        self.most = max(self.most, self.running)
        try:
            await asyncio.sleep(1)
            if code == "BUG":
                raise TypeError("a mistake of your own")
            if code == "HTML":
                raise ValueError("no JSON")          # JSONDecodeError is a ValueError
            if code not in AMOUNTS:
                raise httpx.HTTPError(f"no order {code}")
            return {"code": code, "amount": AMOUNTS[code]}
        finally:
            self.running -= 1
`;
const G = `import asyncio

import httpx


async def load_all(partner, codes):
    codes = list(dict.fromkeys(codes))
    results = await asyncio.gather(*(partner.get(code) for code in codes),
                                   return_exceptions=True)
    orders, failed = {}, []
    for code, result in zip(codes, results, strict=True):
        if isinstance(result, httpx.HTTPError | ValueError):
            failed.append(code)
        elif isinstance(result, BaseException):
            raise result
        else:
            orders[code] = result["amount"]
    return orders, sorted(failed)
`;
const T = 'from fake import Partner\nfrom virtual import run, seconds\np = Partner()';
const D1 = ham({
  ten: ['Eight orders in one second', 'Tám đơn trong một giây'], kho: 'MEDIUM', phut: 20, can: ['httpx'],
  mo: ['Each call of the false partner takes one second. `virtual.py` starts coroutines with a clock that runs at full speed: a second costs no time, but it is counted exactly. So the machine can measure whether your calls really overlap.', 'Mỗi lời gọi tới đối tác giả tốn một giây. `virtual.py` chạy coroutine bằng một chiếc đồng hồ quay hết tốc lực: một giây không tốn thời gian thật, nhưng được đếm chính xác. Nhờ vậy máy đo được các lời gọi của bạn có thật sự chồng lên nhau không.'],
  yeu: [['`async def load_all(partner, codes)` calls `await partner.get(code)` for all codes **at the same time** and returns `(orders, failed)`: a dict code → amount in the order of `codes`, and the sorted codes that failed because of the partner: an `httpx.HTTPError`, or a `ValueError` (a page without JSON).', '`async def load_all(partner, codes)` gọi `await partner.get(code)` cho mọi mã **cùng lúc** và trả về `(orders, failed)`: dict mã → số tiền theo thứ tự của `codes`, và các mã hỏng do đối tác, đã sắp: `httpx.HTTPError`, hoặc `ValueError` (trang không phải JSON).'], ['One failed order does not disturb the others. Any other error (a bug, such as a `TypeError`) is raised.', 'Một đơn hỏng không làm phiền các đơn khác. Lỗi loại khác (lỗi lập trình, ví dụ `TypeError`) thì ném ra.'], ['A code that is asked for twice is fetched once.', 'Mã được hỏi hai lần thì chỉ lấy một lần.']],
  dau: `async def load_all(partner, codes):
    orders = {}
    for code in codes:
        answer = await partner.get(code)
        orders[code] = answer["amount"]
    return orders, []
`,
  giai: G, tepDe: { 'fake.py': GIA, 'virtual.py': VONG_AO },
  ca: [['(run(load_all(p, ["SM-2", "SM-1"])), seconds())', null, { truoc: T, mong: "(({'SM-2': 2000, 'SM-1': 1000}, []), 1.0)" }], ['list(run(load_all(p, ["SM-7", "SM-2", "SM-5"]))[0])', ['the order of codes', 'đúng thứ tự của codes'], { truoc: T, mong: "['SM-7', 'SM-2', 'SM-5']" }], ['(run(load_all(p, ["X", "SM-3", "A"])), seconds())', ['two fail, one does not', 'hai đơn hỏng, một đơn không'], { truoc: T, mong: "(({'SM-3': 3000}, ['A', 'X']), 1.0)" }], ['run(load_all(p, ["SM-1", "HTML", "SM-2"]))', ['a page without JSON costs only one order', 'trang không phải JSON chỉ làm mất một đơn'], { truoc: T, mong: "({'SM-1': 1000, 'SM-2': 2000}, ['HTML'])" }], ['run(load_all(p, ["SM-1", "BUG"]))', ['a bug is not hidden', 'không giấu lỗi lập trình'], { truoc: T, nem: 'TypeError' }], ['(len(run(load_all(p, [f"SM-{n}" for n in range(1, 9)]))[0]), p.most, seconds())', ['eight at the same time', 'tám cái cùng lúc'], { truoc: T, mong: '(8, 8, 1.0)' }], ['(run(load_all(p, ["SM-1", "SM-1", "SM-2"])), p.calls)', ['asked twice, fetched once', 'hỏi hai lần, lấy một lần'], { truoc: T }], ['(run(load_all(p, [])), seconds())', ['nothing to do', 'không có việc gì'], { truoc: T, mong: '(({}, []), 0.0)' }]],
  an: 3,
  goiY: [['`await asyncio.gather(*(partner.get(code) for code in codes), return_exceptions=True)`', '`await asyncio.gather(*(partner.get(code) for code in codes), return_exceptions=True)`'], ['Errors now stand in the list like results: separate them with `isinstance`.', 'Giờ lỗi nằm trong list như kết quả: tách chúng bằng `isinstance`.'], ['`dict.fromkeys(codes)` removes duplicates and keeps the order.', '`dict.fromkeys(codes)` bỏ trùng mà giữ thứ tự.']],
  loi: [['`await` inside a `for`: eight seconds instead of one.', '`await` trong vòng `for`: tám giây thay vì một.'], ['Treating every exception as “failed”: your own bug looks like a missing order.', 'Coi mọi ngoại lệ là “hỏng”: lỗi của chính bạn trông như thiếu đơn.']],
  gt: ['`gather` starts all of them and waits for the slowest. The time no longer depends on the number of calls, but the load on the partner does; the brake for this comes in Chapter 9.', '`gather` khởi động tất cả rồi chờ cái chậm nhất. Thời gian không còn phụ thuộc số lời gọi, nhưng sức ép lên đối tác thì có; cái phanh cho chuyện đó nằm ở Chương 9.'],
  kn: ['asyncio.gather', 'return_exceptions'],
  sai: [['lần lượt', G.replace('await asyncio.gather(*(partner.get(code) for code in codes),\n                                   return_exceptions=True)', '[]\n    for code in codes:\n        try:\n            results.append(await partner.get(code))\n        except Exception as e:\n            results.append(e)')], ['nuốt lỗi lập trình', G.replace('isinstance(result, httpx.HTTPError | ValueError)', 'isinstance(result, Exception)')], ['trang HTML làm mất hết', G.replace(' | ValueError', '')], ['không return_exceptions', G.replace('return_exceptions=True', 'return_exceptions=False')], ['không bỏ trùng', G.replace('    codes = list(dict.fromkeys(codes))\n', '')], ['mất thứ tự', G.replace('list(dict.fromkeys(codes))', 'sorted(set(codes))')]],
  dung: [['TaskGroup', `import asyncio\nimport httpx\n\n\nasync def load_all(partner, codes):\n    failed = []\n\n    async def one(code):\n        try:\n            return (await partner.get(code))["amount"]\n        except (httpx.HTTPError, ValueError):\n            failed.append(code)\n\n    tasks = {}\n    for code in codes:\n        if code not in tasks:\n            tasks[code] = asyncio.create_task(one(code))\n    for t in tasks.values():\n        await t\n    return {c: t.result() for c, t in tasks.items() if c not in failed}, sorted(failed)\n`]],
});
export default modun('py-8-4-httpx-async', '8.4 At the same time', [D1]);
