/** 9.4 — sửa tranh chấp và task mồ côi. */
import { ham, modun } from './_py.mjs';
import { VONG_AO } from './_vong-ao.mjs';

const G = `import asyncio


class Shop:
    def __init__(self, pay, stock):
        self.pay, self.stock = pay, dict(stock)
        self.locks = {}

    async def buy(self, customer, item):
        lock = self.locks.setdefault(item, asyncio.Lock())
        async with lock:
            if self.stock.get(item, 0) < 1:
                return "sold out"
            await self.pay(customer)
            self.stock[item] -= 1
            return "sold"
`;
const GIA = `import asyncio

paid = []


async def pay(customer):
    """takes one (virtual) second; the customer "poor" cannot pay"""
    await asyncio.sleep(1)
    if customer == "poor":
        raise ValueError("no money")
    paid.append(customer)


async def rush(shop, *orders):
    """all orders at the same moment"""
    return await asyncio.gather(*(shop.buy(*order) for order in orders),
                                return_exceptions=True)
`;
const T = 'from fake import pay, rush, paid\nfrom virtual import run, seconds\n';
const D1 = ham({
  ten: ['Two customers, one tea', 'Hai khách, một gói trà'], kho: 'MEDIUM', phut: 20,
  mo: ['The shop below sells more than it has as soon as two orders arrive together. Repair it without making it slower than necessary.', 'Cửa hàng dưới đây bán nhiều hơn số hàng đang có, chỉ cần hai đơn tới cùng lúc. Hãy sửa mà không làm nó chậm hơn mức cần thiết.'],
  yeu: [['`await shop.buy(customer, item)` returns `sold` or `sold out`. Nobody pays for something that he does not get, and the stock never falls below 0.', '`await shop.buy(customer, item)` trả về `sold` hoặc `sold out`. Không ai phải trả tiền cho thứ mình không nhận được, và tồn kho không bao giờ xuống dưới 0.'], ['If the payment fails, the error goes on, and the item stays for the next one.', 'Thanh toán hỏng thì lỗi đi tiếp, và món hàng còn nguyên cho người sau.'], ['Different items do not wait for each other.', 'Các mặt hàng khác nhau không phải chờ nhau.']],
  dau: `class Shop:
    def __init__(self, pay, stock):
        self.pay, self.stock = pay, dict(stock)

    async def buy(self, customer, item):
        if self.stock.get(item, 0) < 1:
            return "sold out"
        await self.pay(customer)
        self.stock[item] -= 1
        return "sold"
`,
  giai: G, tepDe: { 'fake.py': GIA, 'virtual.py': VONG_AO },
  ca: [['(run(rush(s, ("Hoa", "tea"), ("An", "tea"))), s.stock, paid)', null, { truoc: T + 's = Shop(pay, {"tea": 1})', mong: "(['sold', 'sold out'], {'tea': 0}, ['Hoa'])" }], ['(run(rush(s, ("Hoa", "tea"), ("An", "rice"))), seconds())', ['two items at the same time', 'hai mặt hàng cùng lúc'], { truoc: T + 's = Shop(pay, {"tea": 1, "rice": 1})', mong: "(['sold', 'sold'], 1.0)" }], ['([str(r) for r in run(rush(s, ("poor", "tea"), ("An", "tea")))], s.stock)', ['the payment fails, the next one gets it', 'thanh toán hỏng, người sau được mua'], { truoc: T + 's = Shop(pay, {"tea": 1})', mong: "(['no money', 'sold'], {'tea': 0})" }], ['(sum(r == "sold" for r in run(rush(s, *[(f"c{n}", "tea") for n in range(50)]))), s.stock, len(paid))', ['fifty customers, seven pieces', 'năm mươi khách, bảy món'], { truoc: T + 's = Shop(pay, {"tea": 7})', mong: "(7, {'tea': 0}, 7)" }], ['run(rush(s, ("Hoa", "unknown")))', ['an unknown item', 'mặt hàng không có'], { truoc: T + 's = Shop(pay, {"tea": 1})', mong: "['sold out']" }]],
  an: 3,
  goiY: [['“Look, await, change” must happen for one item without anybody in between.', '“Nhìn, await, đổi” trên một mặt hàng phải diễn ra mà không ai chen vào.'], ['One `asyncio.Lock` per item: `self.locks.setdefault(item, asyncio.Lock())`.', 'Mỗi mặt hàng một `asyncio.Lock`: `self.locks.setdefault(item, asyncio.Lock())`.'], ['Another way: take the item first and put it back if the payment fails.', 'Cách khác: lấy món hàng ra trước, thanh toán hỏng thì trả lại.']],
  loi: [['One lock for the whole shop: rice waits for tea.', 'Một khoá cho cả cửa hàng: gạo phải chờ trà.'], ['Taking the item first without putting it back after an error: it has disappeared.', 'Lấy hàng ra trước mà lỗi thì quên trả lại: món hàng biến mất.']],
  gt: ['Both ways are used in practice: locking, or reserving with an undo. With several servers neither helps inside Python; then the same rule stands in the `UPDATE … WHERE stock > 0` of the database.', 'Cả hai cách đều được dùng ngoài thực tế: khoá lại, hoặc giữ chỗ rồi hoàn tác. Có nhiều máy chủ thì trong Python không cách nào đủ; khi đó đúng quy tắc này nằm trong câu `UPDATE … WHERE stock > 0` của cơ sở dữ liệu.'],
  kn: ['race condition', 'asyncio.Lock'],
  sai: [['một khoá chung', G.replace('self.locks.setdefault(item, asyncio.Lock())', 'self.locks.setdefault("all", asyncio.Lock())')], ['kiểm ngoài khoá', G.replace('        async with lock:\n            if self.stock.get(item, 0) < 1:\n                return "sold out"\n            await', '        if self.stock.get(item, 0) < 1:\n            return "sold out"\n        async with lock:\n            await')], ['giữ chỗ không trả lại', `class Shop:\n    def __init__(self, pay, stock):\n        self.pay, self.stock = pay, dict(stock)\n\n    async def buy(self, customer, item):\n        if self.stock.get(item, 0) < 1:\n            return "sold out"\n        self.stock[item] -= 1\n        await self.pay(customer)\n        return "sold"\n`], ['khoá mới mỗi lần', G.replace('self.locks.setdefault(item, asyncio.Lock())', 'asyncio.Lock()')], ['nuốt lỗi', G.replace('            await self.pay(customer)\n', '            try:\n                await self.pay(customer)\n            except ValueError:\n                return "sold out"\n')]],
  dung: [['khoá qua defaultdict', `import asyncio\nfrom collections import defaultdict\n\n\nclass Shop:\n    def __init__(self, pay, stock):\n        self.pay = pay\n        self.stock = dict(stock)\n        self._gate = defaultdict(lambda: asyncio.Semaphore(1))\n\n    async def buy(self, customer, item):\n        if item not in self.stock:\n            return "sold out"\n        async with self._gate[item]:\n            if not self.stock[item]:\n                return "sold out"\n            await self.pay(customer)\n            self.stock[item] = self.stock[item] - 1\n        return "sold"\n`]],
});
export default modun('py-9-4-loi-async', '9.4 A race', [D1]);
