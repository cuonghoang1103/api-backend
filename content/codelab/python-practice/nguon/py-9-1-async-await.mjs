/** 9.1 — coroutine, thứ tự chạy. */
import { ham, doan, modun } from './_py.mjs';
import { VONG_AO } from './_vong-ao.mjs';

const D1 = doan({
  ten: ['Recipe or meal?', 'Công thức hay bữa ăn?'], kho: 'EASY', phut: 8,
  mo: ['Say what is really running, and when.', 'Hãy nói cái gì thật sự đang chạy, và lúc nào.'],
  chuanBi: 'import asyncio\n\nlog = []\n\n\nasync def job(name):\n    log.append(name)\n    await asyncio.sleep(0)\n    log.append(name.upper())\n    return name\n\n\nasync def in_a_row():\n    return [await job("a"), await job("b")]\n\n\nasync def together():\n    return await asyncio.gather(job("c"), job("d"))\n\n\nasync def is_paid(code):\n    return False\n\n\nrecipe = job("x")\n',
  cau: [
    ['log', ['The call has only made a coroutine; nothing has run.', 'Lời gọi mới chỉ tạo coroutine; chưa có gì chạy.']],
    ['asyncio.run(in_a_row())', ['The results in order.', 'Các kết quả theo thứ tự.']],
    ['log', ['`b` begins only when `a` is completely finished.', '`b` chỉ bắt đầu khi `a` đã xong hẳn.']],
    ['asyncio.run(together()) and log[4:]', ['Both begin, then both finish.', 'Cả hai cùng bắt đầu, rồi cả hai cùng xong.']],
    ['bool(is_paid("SM-1"))', ['Without `await` this is a coroutine, and that is true. A dangerous `if`.', 'Không có `await` thì đây là một coroutine, mà coroutine thì đúng. Một chữ `if` nguy hiểm.']],
    ['asyncio.run(is_paid("SM-1"))', ['Now it has really been asked.', 'Giờ mới thật sự hỏi.']],
    ['recipe.close() is None and "x" in log', ['The recipe was thrown away without ever being cooked.', 'Công thức bị vứt đi mà chưa bao giờ được nấu.']],
  ],
  goiY: [['`sleep(0)` means: let the others go first, once.', '`sleep(0)` nghĩa là: nhường người khác một lượt.'], ['`A and B` shows B if A is not empty.', '`A and B` hiện B nếu A không rỗng.']],
  loi: [['Thinking that the call starts the function, as in JavaScript.', 'Tưởng gọi là hàm bắt đầu chạy, như trong JavaScript.'], ['Expecting that two `await`s in a list overlap.', 'Tưởng hai `await` trong một list sẽ chồng lên nhau.']],
  kn: ['coroutine', 'await', 'gather'],
});

const FEED = `async def all_orders(get_page, limit=100):
    cursor = None
    for _ in range(limit):
        page = await get_page(cursor)
        for order in page["items"]:
            yield order
        cursor = page["next"]
        if cursor is None:
            return
    raise RuntimeError(f"more than {limit} pages")


async def first_big(get_page, amount):
    async for order in all_orders(get_page):
        if order["amount"] >= amount:
            return order["code"]
    return None
`;
const GIA = `import asyncio


class Book:
    """pages of orders; each page takes one (virtual) second"""

    def __init__(self, *pages):
        self.pages, self.calls = pages, 0

    async def get_page(self, cursor):
        self.calls += 1
        await asyncio.sleep(1)
        number = cursor or 0
        last = number + 1 == len(self.pages)
        items = [{"code": f"SM-{n}", "amount": n} for n in self.pages[number]]
        return {"items": items, "next": None if last else number + 1}
`;
const T = 'from fake import Book\nfrom virtual import run, seconds\nb = Book((1, 5), (), (9, 3))\nasync def collect(source):\n    return [order["code"] async for order in source]\n';
const D2 = ham({
  ten: ['An asynchronous generator', 'Generator bất đồng bộ'], kho: 'MEDIUM', phut: 15,
  mo: ['The page reader of Lesson 8.5 again, this time for a function that has to be awaited. `virtual.py` starts coroutines with a clock that runs at full speed.', 'Lại là bộ đọc trang của Bài 8.5, lần này cho một hàm phải await. `virtual.py` chạy coroutine bằng chiếc đồng hồ quay hết tốc lực.'],
  yeu: [['`all_orders(get_page, limit=100)` is an asynchronous generator. `await get_page(cursor)` gives `{"items": […], "next": …}`; the first cursor is `None`, on the last page `next` is `None`. More than `limit` pages: `RuntimeError`.', '`all_orders(get_page, limit=100)` là generator bất đồng bộ. `await get_page(cursor)` cho `{"items": […], "next": …}`; con trỏ đầu là `None`, ở trang cuối `next` là `None`. Quá `limit` trang: `RuntimeError`.'], ['`async def first_big(get_page, amount)` returns the code of the first order with at least this amount, or `None`. It fetches no page more than necessary.', '`async def first_big(get_page, amount)` trả về mã của đơn đầu tiên có số tiền từ mức này trở lên, hoặc `None`. Không lấy thừa trang nào.']],
  dau: `async def all_orders(get_page, limit=100):
    page = get_page(None)
    return page["items"]


async def first_big(get_page, amount):
    return None
`,
  giai: FEED, tepDe: { 'fake.py': GIA, 'virtual.py': VONG_AO },
  ca: [['(run(collect(all_orders(b.get_page))), seconds())', null, { truoc: T, mong: "(['SM-1', 'SM-5', 'SM-9', 'SM-3'], 3.0)" }], ['(run(first_big(b.get_page, 5)), b.calls)', ['only one page', 'chỉ một trang'], { truoc: T, mong: "('SM-5', 1)" }], ['(run(first_big(b.get_page, 9)), b.calls)', ['past an empty page', 'đi qua một trang rỗng'], { truoc: T, mong: "('SM-9', 3)" }], ['(run(first_big(b.get_page, 99)), b.calls)', ['nobody', 'không có ai'], { truoc: T, mong: '(None, 3)' }], ['run(collect(all_orders(b.get_page, limit=2)))', ['too many pages', 'quá nhiều trang'], { truoc: T, nem: 'RuntimeError' }], ['run(collect(all_orders(b.get_page, limit=3)))', ['exactly the limit', 'vừa đúng chặn trên'], { truoc: T }]],
  an: 3,
  goiY: [['`async def` with `yield` inside; use it with `async for`.', '`async def` có `yield` bên trong; dùng bằng `async for`.'], ['There is no `yield from` here: write the inner `for`.', 'Ở đây không có `yield from`: hãy viết vòng `for` bên trong.'], ['A cursor may be 0: ask `is None`.', 'Con trỏ có thể là 0: hãy hỏi `is None`.']],
  loi: [['Stopping at an empty page although `next` is given.', 'Dừng ở trang rỗng dù vẫn có `next`.'], ['Collecting everything first and then searching: every page is fetched.', 'Gom hết rồi mới tìm: trang nào cũng bị lấy.']],
  gt: ['The reader of the orders decides when it is enough, the generator only goes on when somebody asks for the next one. The pages themselves cannot overlap, because each cursor stands in the page before.', 'Người đọc đơn quyết định khi nào là đủ, generator chỉ đi tiếp khi có người hỏi cái kế tiếp. Bản thân các trang không chồng lên nhau được, vì con trỏ của trang sau nằm trong trang trước.'],
  kn: ['async generator', 'async for'],
  sai: [['dừng ở trang rỗng', FEED.replace('        for order in page["items"]:', '        if not page["items"]:\n            return\n        for order in page["items"]:')], ['gom hết', FEED.replace('    async for order in all_orders(get_page):\n', '    for order in [o async for o in all_orders(get_page)]:\n')], ['con trỏ falsy', FEED.replace('if cursor is None', 'if not cursor or cursor == 1')], ['không chặn', FEED.replace('    raise RuntimeError(f"more than {limit} pages")\n', '')], ['quên await', FEED.replace('await get_page', 'get_page')], ['chặn lệch', FEED.replace('range(limit)', 'range(limit - 1)')]],
  dung: [['while', `async def all_orders(get_page, limit=100):\n    n, page = 1, await get_page(None)\n    while True:\n        for o in page["items"]:\n            yield o\n        if page["next"] is None:\n            break\n        n += 1\n        if n > limit:\n            raise RuntimeError("too many")\n        page = await get_page(page["next"])\n\n\nasync def first_big(get_page, amount):\n    g = all_orders(get_page)\n    async for o in g:\n        if not o["amount"] < amount:\n            await g.aclose()\n            return o["code"]\n`]],
});
export default modun('py-9-1-async-await', '9.1 Coroutines', [D1, D2]);
