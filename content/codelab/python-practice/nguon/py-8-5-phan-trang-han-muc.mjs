/** 8.5 — phân trang, giữ nhịp. */
import { ham, modun } from './_py.mjs';

const PG = `def read_all(get, limit=1000):
    seen, cursors, cursor, total = set(), set(), None, None
    for _ in range(limit):
        page = get(cursor)
        if total not in (None, page["total"]):
            raise ValueError(f"total changed from {total} to {page['total']}")
        total = page["total"]
        for item in page["items"]:
            if item["code"] not in seen:
                seen.add(item["code"])
                yield item
        cursor = page["next"]
        if cursor is None:
            if len(seen) != page["total"]:
                raise ValueError(f"{len(seen)} of {page['total']} items")
            return
        if cursor in cursors:
            raise RuntimeError(f"cursor {cursor} came twice")
        cursors.add(cursor)
    raise RuntimeError(f"more than {limit} pages")
`;
const TR = `def book(*pages, total=None, totals=None):
    """pages: tuples of codes; totals: what each page says. Returns get(cursor) and the list of the cursors asked for."""
    asked = []
    total = total or len({code for page in pages for code in page})

    def get(cursor):
        asked.append(cursor)
        number = cursor or 0
        last = number + 1 == len(pages)
        items = [{"code": code} for code in pages[number]]
        says = totals[number] if totals else total
        return {"items": items, "next": None if last else number + 1, "total": says}

    return get, asked
`;
const T = 'from fake import book\n';
const D1 = ham({
  ten: ['All pages, once each, or an error', 'Đủ mọi trang, mỗi thứ một lần, hoặc là lỗi'], kho: 'MEDIUM', phut: 20,
  mo: ['Write the generator that hides the pages. It must end in one of two ways: everything was delivered, or an error says why not.', 'Hãy viết generator giấu chuyện các trang đi. Nó chỉ được kết thúc theo một trong hai cách: đã đưa ra đủ mọi thứ, hoặc một lỗi nói vì sao không.'],
  yeu: [['`read_all(get, limit=1000)`: `get(cursor)` returns `{"items": […], "next": …, "total": …}`. The first cursor is `None`; `next` is `None` on the last page.', '`read_all(get, limit=1000)`: `get(cursor)` trả về `{"items": […], "next": …, "total": …}`. Con trỏ đầu tiên là `None`; ở trang cuối `next` là `None`.'], ['Each item is yielded once, recognised by its `code`. A page is only fetched when somebody needs it.', 'Mỗi phần tử được yield một lần, nhận ra nhau bằng `code`. Trang nào có người cần thì mới lấy.'], ['After the last page: if the number of different items is not `total`, a `ValueError` such as `4 of 5 items`. Also a `ValueError` as soon as `total` is another one than on the page before: the rows have moved while you were reading.', 'Sau trang cuối: nếu số phần tử khác nhau không bằng `total` thì `ValueError` kiểu `4 of 5 items`. Cũng `ValueError` ngay khi `total` khác với trang trước: các dòng đã dịch chuyển trong lúc bạn đọc.'], ['A cursor that comes for the second time, or more than `limit` pages: `RuntimeError`.', 'Con trỏ xuất hiện lần thứ hai, hoặc quá `limit` trang: `RuntimeError`.']],
  dau: `def read_all(get, limit=1000):
    page = get(None)
    while page["next"]:
        yield from page["items"]
        page = get(page["next"])
`,
  giai: PG, tepDe: { 'fake.py': TR },
  ca: [['([i["code"] for i in read_all(get)], asked)', null, { truoc: T + 'get, asked = book(("A", "B"), ("B", "C"), ("D",))', mong: "(['A', 'B', 'C', 'D'], [None, 1, 2])" }], ['list(read_all(get))', ['one is missing', 'thiếu một'], { truoc: T + 'get, asked = book(("A", "B"), ("C", "D"), total=5)', nem: 'ValueError', chua: '^4 of 5 items$' }], ['list(read_all(get))', ['a row was deleted while reading: everything seems to fit, and SM-4 is missing', 'có dòng bị xoá giữa chừng: trông như khớp cả, mà thiếu SM-4'], { truoc: T + 'get, asked = book(("SM-1", "SM-2", "SM-3"), ("SM-5", "SM-6", "SM-7"), totals=[7, 6])', nem: 'ValueError' }], ['([next(it)["code"], next(it)["code"]], asked)', ['only as many pages as needed', 'cần bao nhiêu trang thì lấy bấy nhiêu'], { truoc: T + 'get, asked = book(("A", "B"), ("C",))\nit = read_all(get)', mong: "(['A', 'B'], [None])" }], ['list(read_all(lambda cursor: {"items": [], "next": 7, "total": 9}))', ['round in circles', 'đi vòng tròn'], { nem: 'RuntimeError' }], ['list(read_all(get, limit=2))', ['too many pages', 'quá nhiều trang'], { truoc: T + 'get, asked = book(("A",), ("B",), ("C",))', nem: 'RuntimeError' }], ['([i["code"] for i in read_all(get, limit=3)], asked)', ['exactly the limit', 'vừa đúng chặn trên'], { truoc: T + 'get, asked = book(("A",), ("B",), ("C",))' }], ['list(read_all(lambda cursor: {"items": [], "next": None, "total": 0}))', ['an empty list', 'danh sách rỗng'], { mong: '[]' }]],
  an: 3,
  goiY: [['A cursor may be 0 or an empty text: ask `is None`.', 'Con trỏ có thể là 0 hoặc chuỗi rỗng: hãy hỏi `is None`.'], ['`for _ in range(limit)` with `return` inside, and `raise` behind the loop.', '`for _ in range(limit)` có `return` bên trong, và `raise` sau vòng lặp.']],
  loi: [['Forgetting the items of the last page.', 'Quên các phần tử của trang cuối.'], ['Collecting everything in a list first: the first item comes only after 400 calls.', 'Gom hết vào list trước: sau 400 lời gọi mới có phần tử đầu tiên.'], ['Being silent when something is missing.', 'Im lặng khi thiếu.']],
  gt: ['Three protections in twenty lines: against duplicates, against endless partners, against gaps. One gap stays invisible: if one row is deleted and another one added, `total` does not change. Because it is a generator, the user can stop early and saves the remaining calls.', 'Hai mươi dòng mà có ba lớp bảo vệ: chống trùng, chống đối tác chạy vô tận, chống thiếu. Vẫn còn một chỗ hở không thấy được: xoá một dòng và thêm một dòng thì `total` không đổi. Vì là generator nên người dùng dừng sớm được và khỏi tốn các lời gọi còn lại.'],
  kn: ['generator', 'pagination', 'completeness'],
  sai: [['quên trang cuối', PG.replace('        total = page["total"]\n', '        total = page["total"]\n        if page["next"] is None:\n            return\n')], ['không bỏ trùng', PG.replace('            if item["code"] not in seen:\n                seen.add(item["code"])\n                yield item', '            seen.add(item["code"])\n            yield item')], ['không so tổng', PG.replace(/            if len\(seen\) != page\["total"\]:\n.*\n/, '')], ['gom hết trước', PG.replace('def read_all', 'def _all') + '\n\ndef read_all(get, limit=1000):\n    return iter(list(_all(get, limit)))\n'], ['chỉ tin tổng ở trang cuối', PG.replace(/        if total not in \(None, page\["total"\]\):\n.*\n/, '')], ['không nhận ra vòng tròn', PG.replace(/        if cursor in cursors:\n.*\n/, '').replace('    raise RuntimeError(f"more', '    return\n    raise RuntimeError(f"more')], ['chặn trên lệch', PG.replace('range(limit)', 'range(limit - 1)')]],
  dung: [['while', `def read_all(get, limit=1000):\n    codes = {}\n    cursor, history, totals = None, [None], set()\n    while True:\n        if len(history) > limit:\n            raise RuntimeError("too many")\n        page = get(cursor)\n        totals.add(page["total"])\n        if len(totals) > 1:\n            raise ValueError("moved")\n        new = [i for i in page["items"] if codes.setdefault(i["code"], id(i)) == id(i)]\n        yield from new\n        cursor = page["next"]\n        if cursor is None:\n            break\n        if cursor in history:\n            raise RuntimeError("circle")\n        history.append(cursor)\n    if len(codes) != page["total"]:\n        raise ValueError("%d of %d items" % (len(codes), page["total"]))\n`]],
});

const PC = `class Pace:
    def __init__(self, calls, seconds, clock, sleep):
        self.calls, self.seconds = calls, seconds
        self.clock, self.sleep = clock, sleep
        self.times = []

    def wait(self):
        now = self.clock()
        self.times = [t for t in self.times if t + self.seconds > now]
        if len(self.times) >= self.calls:
            self.sleep(self.times[0] + self.seconds - now)
            now = self.clock()
            self.times = [t for t in self.times if t + self.seconds > now]
        self.times.append(now)
`;
const DH = `class Clock:
    """a clock that you move yourself; sleep() moves it and writes the pause down"""

    def __init__(self):
        self.now, self.pauses = 100.0, []

    def __call__(self):
        return self.now

    def sleep(self, seconds):
        assert seconds > 0, f"sleep({seconds})"
        self.pauses.append(round(seconds, 3))
        self.now += seconds
`;
const D2 = ham({
  ten: ['Five calls in any ten seconds', 'Năm lời gọi trong mười giây bất kỳ'], kho: 'HARD', phut: 25,
  mo: ['“60 calls per minute” does not have to mean one call per second: a small burst is allowed, as long as no window of a minute contains more than 60. Write the class that uses the limit fully and never breaks it.', '“60 lời gọi mỗi phút” không nhất thiết là mỗi giây một lời gọi: được dồn một chút, miễn là không có khoảng một phút nào chứa quá 60. Hãy viết lớp dùng hết hạn mức mà không bao giờ vượt.'],
  yeu: [['`Pace(calls, seconds, clock, sleep)`: in every window of `seconds` at most `calls` calls. `clock()` gives the time, `sleep(s)` waits.', '`Pace(calls, seconds, clock, sleep)`: trong mọi khoảng dài `seconds` có nhiều nhất `calls` lời gọi. `clock()` cho thời gian, `sleep(s)` để chờ.'], ['`wait()` is called before each call. It returns at once if there is room, otherwise it sleeps exactly until the oldest call leaves the window.', '`wait()` được gọi trước mỗi lời gọi. Còn chỗ thì trả về ngay, không thì ngủ đúng tới lúc lời gọi cũ nhất ra khỏi khoảng.'], ['Never `sleep` with 0 or a negative number.', 'Không bao giờ `sleep` với 0 hoặc số âm.']],
  dau: `class Pace:
    def __init__(self, calls, seconds, clock, sleep):
        self.pause = seconds / calls
        self.sleep = sleep

    def wait(self):
        self.sleep(self.pause)
`,
  viDu: [{ input: 'Pace(3, 10, …), 7 × wait()', output: '0 0 0 10 10 10 20', explanation: { en: 'Seconds at which the seven calls may start.', vi: 'Các giây mà bảy lời gọi được phép bắt đầu.' } }],
  giai: PC, tepDe: { 'fake.py': DH },
  ca: [['(times, c.pauses)', null, { truoc: 'from fake import Clock\nc = Clock()\np = Pace(3, 10, c, c.sleep)\ntimes = []\nfor _ in range(7):\n    p.wait()\n    times.append(c() - 100)', mong: '([0.0, 0.0, 0.0, 10.0, 10.0, 10.0, 20.0], [10.0, 10.0])' }], ['(times, c.pauses)', ['calls with work in between', 'giữa các lời gọi có làm việc khác'], { truoc: 'from fake import Clock\nc = Clock()\np = Pace(2, 10, c, c.sleep)\ntimes = []\nfor work in (4, 3, 1, 20, 0, 0):\n    p.wait()\n    times.append(c() - 100)\n    c.now += work', mong: '([0.0, 4.0, 10.0, 14.0, 34.0, 34.0], [3.0, 3.0])' }], ['worst', ['no window contains too many', 'không khoảng nào chứa quá nhiều'], { truoc: 'from fake import Clock\nc = Clock()\np = Pace(5, 10, c, c.sleep)\ntimes = []\nfor n in range(60):\n    p.wait()\n    times.append(c())\n    c.now += (n * 7 % 5) * 0.5\nworst = max(sum(t <= x < t + 10 for x in times) for t in times)', mong: '5' }], ['c.pauses', ['a slow program never waits', 'chương trình chậm thì không bao giờ phải chờ'], { truoc: 'from fake import Clock\nc = Clock()\np = Pace(1, 10, c, c.sleep)\nfor _ in range(5):\n    p.wait()\n    c.now += 10', mong: '[]' }]],
  an: 2,
  goiY: [['Remember the times of the last calls and throw away what is older than the window.', 'Nhớ thời điểm các lời gọi gần đây và vứt những cái đã cũ hơn khoảng đang xét.'], ['If the list is full: the oldest one leaves at `times[0] + seconds`.', 'Nếu list đã đầy: cái cũ nhất ra khỏi khoảng lúc `times[0] + seconds`.'], ['After sleeping ask the clock again.', 'Ngủ xong hãy hỏi đồng hồ lại.']],
  loi: [['Counting per fixed minute: 60 calls at 11:59:59 and 60 at 12:00:00 are 120 in one second.', 'Đếm theo từng phút cố định: 60 lời gọi lúc 11:59:59 và 60 lời gọi lúc 12:00:00 là 120 trong một giây.'], ['Writing down the time before the sleep instead of after it.', 'Ghi thời điểm trước lúc ngủ thay vì sau khi ngủ.']],
  gt: ['This is a sliding window. Because clock and sleep come from outside, the test looks at twenty minutes in a millisecond.', 'Đây là cửa sổ trượt. Vì đồng hồ và việc ngủ được đưa từ ngoài vào nên phép thử xem hết hai mươi phút trong một mili giây.'],
  kn: ['rate limit', 'sliding window', 'injected clock'],
  sai: [['rải đều', 'class Pace:\n    def __init__(self, calls, seconds, clock, sleep):\n        self.gap = seconds / calls\n        self.clock, self.sleep, self.next = clock, sleep, clock()\n\n    def wait(self):\n        now = self.clock()\n        if now < self.next:\n            self.sleep(self.next - now)\n        self.next = max(now, self.next) + self.gap\n'], ['cửa sổ cố định', 'class Pace:\n    def __init__(self, calls, seconds, clock, sleep):\n        self.calls, self.seconds, self.clock, self.sleep = calls, seconds, clock, sleep\n        self.start, self.n = clock(), 0\n\n    def wait(self):\n        now = self.clock()\n        if now >= self.start + self.seconds:\n            self.start, self.n = now, 0\n        if self.n >= self.calls:\n            self.sleep(self.start + self.seconds - now)\n            self.start, self.n = self.clock(), 0\n        self.n += 1\n'], ['ghi giờ trước khi ngủ', PC.replace('            now = self.clock()\n            self.times', '            self.times')], ['ngủ cả cửa sổ', PC.replace('self.times[0] + self.seconds - now', 'self.seconds')], ['so >=', PC.replaceAll('t + self.seconds > now', 't + self.seconds >= now').replace('if len(self.times) >= self.calls:', 'if len(self.times) >= self.calls and self.times[0] + self.seconds > now:')]],
  dung: [['deque', `from collections import deque\n\n\nclass Pace:\n    def __init__(self, calls, seconds, clock, sleep):\n        self.last = deque(maxlen=calls)\n        self.seconds, self.clock, self.sleep = seconds, clock, sleep\n\n    def wait(self):\n        if len(self.last) == self.last.maxlen:\n            free = self.last[0] + self.seconds\n            pause = free - self.clock()\n            if pause > 0:\n                self.sleep(pause)\n        self.last.append(self.clock())\n`]],
});
export default modun('py-8-5-phan-trang-han-muc', '8.5 Pages and pace', [D1, D2]);
