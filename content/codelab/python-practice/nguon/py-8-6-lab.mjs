/** 8.6 — lab nhỏ: client cho đối tác trục trặc. */
import { ham, modun } from './_py.mjs';

const GIA = `import httpx


class Shaky:
    """60 shipments in pages of 10; pages overlap by one. \`trouble\` says what
    happens at which call: a status, (429, "3") with Retry-After, or an exception"""

    def __init__(self, trouble=None, rows=60, bad=(), total=None,
                 deleted_at=None, overlap=1):
        self.trouble, self.calls = dict(trouble or {}), 0
        self.rows = [{"code": f"SM-{n}", "kg": -1 if n in bad else n} for n in range(rows)]
        self.total = rows if total is None else total
        self.deleted_at, self.overlap = deleted_at, overlap

    def __call__(self, request):
        self.calls += 1
        event = self.trouble.get(self.calls)
        if isinstance(event, Exception):
            raise event
        if event:
            status, after = event if isinstance(event, tuple) else (event, None)
            return httpx.Response(status, headers={"Retry-After": after} if after else {})
        if self.calls == self.deleted_at:            # somebody deletes the first row
            self.rows, self.total = self.rows[1:], self.total - 1
        start = int(request.url.params.get("cursor", 0))
        more = start + 10 if start + 10 < len(self.rows) else None
        part = self.rows[max(0, start - self.overlap):start + 10]
        return httpx.Response(200, json={"items": part, "next": more, "total": self.total})


def make_client(shaky):
    return httpx.Client(transport=httpx.MockTransport(shaky), base_url="https://x.example")
`;
const G = `from dataclasses import dataclass, field

import httpx

PASSING = {429, 500, 502, 503, 504}


@dataclass
class Result:
    good: dict[str, float] = field(default_factory=dict)
    bad: list[str] = field(default_factory=list)
    complete: bool = False


def get_page(http, cursor, sleep, times=4, at_most=60):
    params = {} if cursor is None else {"cursor": cursor}
    waited = 0
    for attempt in range(1, times + 1):
        pause = 2 ** (attempt - 1)
        try:
            return http.get("/shipments", params=params).raise_for_status().json()
        except httpx.HTTPStatusError as e:
            if e.response.status_code not in PASSING:
                raise
            wish = e.response.headers.get("Retry-After", "")
            pause = int(wish) if wish.isdecimal() else pause
            error = e
        except httpx.TransportError as e:
            error = e
        waited += pause
        if attempt == times or waited > at_most:
            raise error
        sleep(pause)


def fetch_all(http, sleep):
    result, seen, cursor, totals = Result(), set(), None, set()
    while True:
        page = get_page(http, cursor, sleep)
        totals.add(page["total"])
        for item in page["items"]:
            code, kg = item["code"], item["kg"]
            if code in seen:
                continue
            seen.add(code)
            if isinstance(kg, (int, float)) and kg >= 0:
                result.good[code] = kg
            else:
                result.bad.append(code)
        cursor = page["next"]
        if cursor is None:
            break
    result.complete = totals == {len(seen)}
    return result
`;
const T = 'import httpx\nfrom fake import Shaky, make_client\nwaits = []\n';
const D1 = ham({
  ten: ['Lab: sixty shipments from a shaky partner', 'Lab: sáu mươi kiện từ một đối tác chập chờn'], kho: 'HARD', phut: 45, dang: 'lab', can: ['httpx'],
  mo: ['Everything of the chapter in one function. The partner is played by `Shaky`; which call goes wrong and how is different in every test.', 'Mọi thứ của chương trong một hàm. Đối tác do `Shaky` đóng vai; lời gọi nào hỏng và hỏng kiểu gì thì mỗi ca một khác.'],
  yeu: [
    ['`fetch_all(http, sleep)` reads `/shipments` (`{"items": […], "next": …, "total": …}`, next page with `?cursor=`) and returns an object with `good` (dict code → kg), `bad` (codes in the order of the data) and `complete`.', '`fetch_all(http, sleep)` đọc `/shipments` (`{"items": […], "next": …, "total": …}`, trang sau gọi với `?cursor=`) và trả về đối tượng có `good` (dict mã → kg), `bad` (các mã theo thứ tự dữ liệu) và `complete`.'],
    ['Every code counts once. `kg` below 0 or not a number: the code goes to `bad`. `complete` is True if as many different codes were seen as `total` says, and `total` was the same on every page.', 'Mỗi mã tính một lần. `kg` nhỏ hơn 0 hoặc không phải số: mã vào `bad`. `complete` là True khi số mã khác nhau đã thấy bằng `total`, và `total` ở trang nào cũng như nhau.'],
    ['429, 500, 502, 503, 504 and `httpx.TransportError`: at most 4 attempts **per page**. Pauses through `sleep`: the seconds of `Retry-After`, otherwise 1, 2, 4. If the pauses for one page would exceed 60 seconds together, raise the error instead of waiting.', '429, 500, 502, 503, 504 và `httpx.TransportError`: nhiều nhất 4 lần thử **cho mỗi trang**. Chờ qua `sleep`: số giây trong `Retry-After`, không có thì 1, 2, 4. Nếu tổng thời gian chờ cho một trang vượt 60 giây thì ném lỗi thay vì chờ.'],
    ['Other statuses and a fourth failure in a row raise the httpx error; no pause after the last attempt.', 'Mã khác và lần hỏng thứ tư liên tiếp thì ném lỗi của httpx; không chờ sau lần thử cuối.'],
  ],
  dau: `def fetch_all(http, sleep):
    page = http.get("/shipments").json()
    good = {item["code"]: item["kg"] for item in page["items"]}
    return good
`,
  viDu: [{ input: 'Shaky({2: 503})', output: '7 calls, waits [1]', explanation: { en: 'Six pages; the second call fails once and is repeated after one second.', vi: 'Sáu trang; lời gọi thứ hai hỏng một lần và được gọi lại sau một giây.' } }],
  giai: G, tepDe: { 'fake.py': GIA },
  ca: [
    ['(len(r.good), r.bad, r.complete, s.calls, waits)', ['a good day', 'một ngày đẹp trời'], { truoc: T + 's = Shaky()\nr = fetch_all(make_client(s), waits.append)', mong: '(60, [], True, 6, [])' }],
    ['(len(r.good), r.complete, s.calls, waits)', ['trouble on three pages', 'trục trặc ở ba trang'], { truoc: T + 's = Shaky({2: 503, 3: 500, 5: (429, "7"), 7: httpx.ReadTimeout("late")})\nr = fetch_all(make_client(s), waits.append)', mong: '(60, True, 10, [1, 2, 7, 1])' }],
    ['(r.bad, len(r.good), r.complete)', ['broken rows', 'dòng hỏng'], { truoc: T + 's = Shaky(bad=(9, 33))\nr = fetch_all(make_client(s), waits.append)', mong: "(['SM-9', 'SM-33'], 58, True)" }],
    ['(name, s.calls, waits)', ['a wrong key: one call, no pause', 'sai khoá: một lời gọi, không chờ'], { truoc: T + 's = Shaky({1: 401})\ntry:\n    fetch_all(make_client(s), waits.append)\nexcept httpx.HTTPStatusError as e:\n    name = e.response.status_code', mong: '(401, 1, [])' }],
    ['(name, s.calls, waits)', ['four failures in a row', 'hỏng bốn lần liền'], { truoc: T + 's = Shaky({2: 503, 3: httpx.ConnectError("x"), 4: 502, 5: 504})\ntry:\n    fetch_all(make_client(s), waits.append)\nexcept httpx.HTTPStatusError as e:\n    name = e.response.status_code', mong: '(504, 5, [1, 2, 4])' }],
    ['r.complete', ['two are missing', 'thiếu hai kiện'], { truoc: T + 'r = fetch_all(make_client(Shaky(total=62)), waits.append)', mong: 'False' }],
    ['(name, s.calls, waits)', ['one day is too long: give up at once', 'một ngày là quá lâu: bỏ cuộc ngay'], { truoc: T + 's = Shaky({2: (503, "86400")})\ntry:\n    fetch_all(make_client(s), waits.append)\nexcept httpx.HTTPStatusError as e:\n    name = e.response.status_code', mong: '(503, 2, [])' }],
    ['(len(r.good), waits)', ['attempts and pauses count per page', 'số lần thử và thời gian chờ tính theo từng trang'], { truoc: T + 's = Shaky({1: (503, "50"), 2: 500, 3: 500, 5: (429, "40"), 6: 500, 7: 500})\nr = fetch_all(make_client(s), waits.append)', mong: '(60, [50, 2, 4, 40, 2, 4])' }],
    ['(r.complete, len(r.good))', ['a row was deleted while reading, and another one is therefore missing', 'có dòng bị xoá trong lúc đọc, và vì vậy thiếu một dòng khác'], { truoc: T + 'r = fetch_all(make_client(Shaky(deleted_at=4, overlap=0)), waits.append)', mong: '(False, 59)' }],
  ],
  an: 6,
  goiY: [['Two functions: one that gets **one** page stubbornly, one that goes through the pages.', 'Hai hàm: một hàm kiên trì lấy **một** trang, một hàm đi qua các trang.'], ['The page of the first function is either a dict or an error, never None.', 'Hàm thứ nhất trả về dict hoặc ném lỗi, không bao giờ là None.'], ['Remember the codes in a set, the bad ones too: page overlaps repeat them.', 'Nhớ các mã trong một set, cả mã hỏng: trang chồng nhau sẽ lặp lại chúng.']],
  loi: [['Counting the attempts for the whole run: the fifth page fails although it was only its first trouble.', 'Đếm số lần thử cho cả lượt: trang thứ năm hỏng dù mới trục trặc lần đầu.'], ['Comparing only the good ones with `total`: one broken row, and nothing is ever complete.', 'Chỉ so số dòng tốt với `total`: có một dòng hỏng là không bao giờ đủ.']],
  gt: ['Hide such a client behind one function and the rest of the program stays simple. In the real one the `Pace` of Lesson 8.5 stands before each `http.get`, and a log line behind each repetition.', 'Giấu một client như vậy sau một hàm thì phần còn lại của chương trình vẫn đơn giản. Trong bản thật, trước mỗi `http.get` có `Pace` của Bài 8.5, và sau mỗi lần thử lại có một dòng log.'],
  kn: ['httpx', 'retry', 'pagination', 'completeness'],
  sai: [['đếm lần thử cho cả lượt', G.replace('    result, seen, cursor, totals = Result(), set(), None, set()\n', '    result, seen, cursor, totals = Result(), set(), None, set()\n    budget = [4]\n').replace('page = get_page(http, cursor, sleep)', 'before = []\n        page = get_page(http, cursor, lambda s: (before.append(s), sleep(s)), budget[0])\n        budget[0] = max(1, budget[0] - len(before))')], ['so dòng tốt', G.replace('{len(seen)}', '{len(result.good)}')], ['đếm trùng', G.replace('            if code in seen:\n                continue\n', '')], ['quay lại sớm', G.replace('int(wish) if', 'min(30, int(wish)) if')], ['không chặn tổng', G.replace(' or waited > at_most', '')], ['chỉ tin tổng trang cuối', G.replace('totals == {len(seen)}', 'len(seen) == page["total"]')], ['chờ sau lần cuối', G.replace('        if attempt == times or waited > at_most:\n            raise error\n        sleep(pause)', '        if waited > at_most:\n            raise error\n        sleep(pause)\n        if attempt == times:\n            raise error')], ['lặp 401', G.replace('PASSING = {429,', 'PASSING = {401, 429,')], ['không bắt lỗi mạng', G.replace('except httpx.TransportError as e', 'except httpx.TimeoutException as e')], ['bỏ dòng hỏng im lặng', G.replace('                result.bad.append(code)', '                pass')]].filter(([t]) => t !== 'đếm trùng').concat([['trùng ở bad', G.replace('            if code in seen:\n                continue\n            seen.add(code)\n', '            seen.add(code)\n')]]),
  dung: [['đệ quy và SimpleNamespace', `import httpx\nfrom types import SimpleNamespace\n\n\ndef ask(http, cursor, sleep, delays=(1, 2, 4), budget=60):\n    try:\n        r = http.get("/shipments", params={"cursor": cursor or 0})\n        r.raise_for_status()\n        return r.json()\n    except (httpx.HTTPStatusError, httpx.TransportError) as e:\n        response = getattr(e, "response", None)\n        if response is not None and response.status_code not in (429, 500, 502, 503, 504):\n            raise\n        if not delays:\n            raise\n        pause = delays[0]\n        if response is not None and response.headers.get("retry-after", "x").isdigit():\n            pause = int(response.headers["retry-after"])\n        if pause > budget:\n            raise\n    sleep(pause)\n    return ask(http, cursor, sleep, delays[1:], budget - pause)\n\n\ndef fetch_all(http, sleep):\n    rows, cursor, steady, last = {}, None, True, None\n    while True:\n        page = ask(http, cursor, sleep)\n        steady = steady and last in (None, page["total"])\n        last = page["total"]\n        for i in page["items"]:\n            rows.setdefault(i["code"], i["kg"])\n        cursor = page["next"]\n        if cursor is None:\n            good = {c: k for c, k in rows.items() if k >= 0}\n            return SimpleNamespace(good=good, bad=[c for c in rows if c not in good], complete=steady and len(rows) == last)\n`]],
});
export default modun('py-8-6-lab', '8.6 Lab: the shaky partner', [D1]);
