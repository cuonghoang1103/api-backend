/** Chương 8, phần cuối — 8.6 lab client cho API trục trặc, 8.7 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';
import { DOI_TAC } from './_doi-tac.mjs';

const LAC = `
"""⟦The same partner on a bad day. Every trouble comes at a fixed place.|||Vẫn đối tác đó, vào một ngày tệ. Trục trặc nào cũng có chỗ cố định.⟧"""
import time
from urllib.parse import parse_qsl, urlsplit

from partner import Partner, partner

ROWS = [{"code": f"SM-{n}", "kg": n / 2} for n in range(1, 41)]
ROWS[16] = {"code": "SM-17", "kg": "heavy"}       # ⟦one broken row|||một dòng hỏng⟧


class Shaky(Partner):
    calls, strikes, last = 0, 0, 0.0

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path != "/shipments":
            return super().do_GET()
        kind, now = type(self), time.monotonic()
        kind.calls += 1
        if now - kind.last < 0.04:                # ⟦faster than 25 per second|||nhanh hơn 25 lần mỗi giây⟧
            kind.strikes += 1
            return self.reply(429, {}, {"Retry-After": 1})
        kind.last = now
        match kind.calls:
            case 2:
                return self.reply(500, "<h1>Oops</h1>")
            case 4:
                time.sleep(1)                     # ⟦too slow for a client with 0.5 s|||quá chậm với client chờ 0,5 giây⟧
            case 6:
                return self.reply(503, {}, {"Retry-After": 1})
        start = int(dict(parse_qsl(url.query)).get("cursor", 0))
        more = start + 10 if start + 10 < len(ROWS) else None
        # ⟦pages overlap by two|||hai trang chồng nhau hai dòng⟧
        part = ROWS[max(0, start - 2):start + 10]
        self.reply(200, {"items": part, "next": more, "total": len(ROWS)})
        return None


def bad_day():
    Shaky.calls = Shaky.strikes = 0
    return partner(Shaky)
`;
const LAB = chay({ id: '8-6-lab', tep: { 'partner.py': DOI_TAC, 'shaky.py': LAC, 'shipments.py': `
import functools
import random
import time
from collections.abc import Callable, Iterator
from dataclasses import dataclass, field

import httpx
from pydantic import BaseModel, Field, ValidationError


class PartnerError(Exception):
    """⟦the partner answers, but not what was agreed|||đối tác có trả lời, nhưng không như thoả thuận⟧"""


class Shipment(BaseModel):
    code: str = Field(pattern=r"^SM-\\d+$")
    kg: float = Field(gt=0)


@dataclass
class Result:
    good: dict[str, Shipment] = field(default_factory=dict)
    bad: list[str] = field(default_factory=list)
    total: int = 0
    moved: bool = False                   # ⟦the data changed while we read|||dữ liệu đổi trong lúc đang đọc⟧

    @property
    def complete(self) -> bool:
        return not self.moved and len(self.good) + len(self.bad) == self.total


class Pace:
    def __init__(self, per_second: float, sleep: Callable[[float], None]) -> None:
        self.gap, self.sleep, self.next = 1 / per_second, sleep, 0.0

    def wait(self) -> None:
        now = time.monotonic()
        if now < self.next:
            self.sleep(self.next - now)
        self.next = max(now, self.next) + self.gap


READING = {"GET", "HEAD"}


def may_pass(error: httpx.HTTPError) -> bool:
    reading = error.request.method in READING
    if isinstance(error, httpx.HTTPStatusError):
        passing = {429, 500, 502, 503, 504} if reading else {429, 503}
        return error.response.status_code in passing
    if isinstance(error, httpx.ConnectError | httpx.ConnectTimeout):
        return True
    lost = httpx.TimeoutException | httpx.NetworkError | httpx.RemoteProtocolError
    return reading and isinstance(error, lost)


def pause(attempt: int, error: httpx.HTTPError) -> float:
    if isinstance(error, httpx.HTTPStatusError):
        wish = error.response.headers.get("Retry-After", "")
        if wish.isdecimal():
            return int(wish) + random.uniform(0, 1)
    return min(30, 0.2 * 2 ** (attempt - 1)) * random.uniform(0.5, 1)


def retry(times: int, sleep: Callable[[float], None], at_most: float = 60):
    def decorate(call):
        @functools.wraps(call)
        def wrapper(*args, **kwargs):
            waited = 0.0
            for attempt in range(1, times + 1):
                try:
                    return call(*args, **kwargs)
                except httpx.HTTPError as e:
                    wait = pause(attempt, e)
                    waited += wait
                    if attempt == times or not may_pass(e) or waited > at_most:
                        raise
                    sleep(wait)
        return wrapper
    return decorate


class ShipmentClient:
    def __init__(self, http: httpx.Client, per_second: float = 15,
                 sleep: Callable[[float], None] = time.sleep) -> None:
        self.http, self.pace = http, Pace(per_second, sleep)
        self.get_page = retry(4, sleep)(self._get_page)

    def _get_page(self, cursor: int | None) -> dict:
        self.pace.wait()                        # ⟦also before a repetition|||cả trước khi thử lại⟧
        params = {} if cursor is None else {"cursor": cursor}
        answer = self.http.get("/shipments", params=params).raise_for_status()
        try:
            return answer.json()
        except ValueError as e:
            raise PartnerError("status 200, but no JSON") from e

    def pages(self, limit: int = 1000) -> Iterator[dict]:
        cursor, seen = None, set()
        while cursor not in seen:
            seen.add(cursor)
            page = self.get_page(cursor)
            yield page
            cursor = page["next"]
            if cursor is None:
                return
            if len(seen) >= limit:
                break
        raise RuntimeError(f"no end in sight at cursor {cursor}")

    def fetch_all(self) -> Result:
        result, seen = Result(), set()
        for page in self.pages():
            result.moved |= result.total not in (0, page["total"])
            result.total = page["total"]
            for item in page["items"]:
                code = item.get("code")
                if code is not None and code in seen:
                    continue
                seen.add(code)
                try:
                    shipment = Shipment.model_validate(item)
                except ValidationError:
                    result.bad.append(str(code or "?"))
                else:
                    result.good[shipment.code] = shipment
        return result
`, 'main.py': `
#---
import httpx
from shaky import Shaky, bad_day
from shipments import ShipmentClient

with bad_day() as url, httpx.Client(base_url=url, timeout=0.5) as http:
    result = ShipmentClient(http).fetch_all()
    print(len(result.good), "good, bad:", result.bad, "complete:", result.complete)
    print("kg:", sum(s.kg for s in result.good.values()))
    print("calls:", Shaky.calls, "too fast:", Shaky.strikes)
`, 'test_shipments.py': `
import httpx
import pytest
from shipments import PartnerError, ShipmentClient


def client(answers, waits=None):
    """⟦answers: responses and errors, or a function of the cursor|||answers: các response và lỗi, hoặc hàm nhận con trỏ⟧"""
    def server(request):
        if callable(answers):
            return answers(request.url.params.get("cursor"))
        answer = answers.pop(0)
        if isinstance(answer, Exception):
            raise answer
        return answer
    http = httpx.Client(transport=httpx.MockTransport(server), base_url="http://x")
    return ShipmentClient(http, sleep=[].append if waits is None else waits.append)


def page(*codes, next=None, total=1, kg=1):
    items = [{"code": code, "kg": kg} for code in codes]
    return httpx.Response(200, json={"items": items, "next": next, "total": total})


@pytest.mark.parametrize("trouble", [
    httpx.Response(500), httpx.Response(429), httpx.ReadTimeout("late"),
])
def test_four_attempts_and_not_one_more(trouble):
    assert client([trouble] * 3 + [page("SM-1")]).fetch_all().complete
    answers = [trouble] * 9
    with pytest.raises(httpx.HTTPError):
        client(answers).fetch_all()
    assert len(answers) == 5


def test_waits_as_long_as_the_server_says_and_keeps_the_pace():
    waits = []
    client([httpx.Response(503, headers={"Retry-After": "7"}), page("SM-1")],
           waits).fetch_all()
    assert [wait >= 7 for wait in waits] == [True, False]    # ⟦7 s, then the pace|||7 giây, rồi giữ nhịp⟧


def test_one_hour_is_too_long():
    answers, waits = [httpx.Response(503, headers={"Retry-After": "3600"})] * 4, []
    with pytest.raises(httpx.HTTPStatusError):
        client(answers, waits).fetch_all()
    assert (len(answers), waits) == (3, [])


def test_a_wrong_key_is_not_repeated():
    answers = [httpx.Response(401), page("SM-1")]
    with pytest.raises(httpx.HTTPStatusError):
        client(answers).fetch_all()
    assert len(answers) == 1


def test_overlapping_pages_are_counted_once():
    pages = {None: page("SM-1", "SM-2", next=2, total=3),
             "2": page("SM-2", "SM-3", total=3)}
    result = client(pages.get).fetch_all()
    assert list(result.good) == ["SM-1", "SM-2", "SM-3"]
    assert result.complete


def test_bad_rows_are_put_aside():
    result = client([page("SM-1", None, total=2, kg=-1)]).fetch_all()
    assert (result.bad, result.good, result.complete) == (["SM-1", "?"], {}, True)
    twice = [page("SM-1", next=2, kg=-1), page("SM-1", kg=-1)]
    assert client(twice).fetch_all().bad == ["SM-1"]


def test_missing_rows_are_noticed():
    assert not client([page("SM-1", total=2)]).fetch_all().complete
    moved = [page("SM-1", "SM-2", next=2, total=4), page("SM-4", total=3)]
    assert not client(moved).fetch_all().complete


def test_html_and_endless_partners_are_errors():
    with pytest.raises(PartnerError):
        client([httpx.Response(200, text="<h1>Sorry</h1>")]).fetch_all()
    with pytest.raises(RuntimeError):
        client(lambda cursor: page("SM-1", next=7)).fetch_all()
` }, lenh: ['python3 main.py', 'pytest -q'] });

const B6 = bai({
  so: '8.6', slug: 'py-8-6-lab', ten: ['Lab: a client for an unreliable partner API', 'Lab: viết client cho một API đối tác hay trục trặc'],
  h2: ['Forty shipments, and six different reasons to fail', 'Bốn mươi kiện hàng, và sáu lý do khác nhau để hỏng'],
  moTa: 'Lab chương 8: máy chủ giả trả 500, 503, chậm, 429 khi gọi quá nhanh, trang chồng nhau, một dòng hỏng; client lấy đủ, không trùng, không quá nhịp, và có test chạy không cần mạng.',
  lead: ['Every integration has such a partner. Write the client that you will copy into your next three projects. Time: 2 hours.', 'Dự án tích hợp nào cũng có một đối tác như vậy. Hãy viết cái client mà bạn sẽ chép sang ba dự án tiếp theo. Thời gian: 2 giờ.'],
  khoi: [
    p('Take `partner.py` from Lesson 8.1 and save this file next to it:', 'Lấy `partner.py` của Bài 8.1 và lưu tệp này bên cạnh:'),
    ma('python', LAC, 'shaky.py'),
    h('The task', 'Đề bài'),
    ol(['`shipments.py` with a class `ShipmentClient(http, per_second=15, sleep=time.sleep)`. It receives a finished `httpx.Client`, so that tests can hand in a false one.', '`shipments.py` có class `ShipmentClient(http, per_second=15, sleep=time.sleep)`. Nó nhận một `httpx.Client` đã dựng sẵn, để test đưa vào một cái giả.'],
      ['`fetch_all()` reads `/shipments` page by page (`items`, `next`, `total`; the next page with `?cursor=`) and returns an object with `good` (code → checked shipment), `bad` (codes of rows that Pydantic refuses), `total` and `complete`.', '`fetch_all()` đọc `/shipments` từng trang (`items`, `next`, `total`; trang sau gọi với `?cursor=`) và trả về một đối tượng có `good` (mã → kiện hàng đã kiểm), `bad` (mã các dòng Pydantic từ chối), `total` và `complete`.'],
      ['Each code counts once, although the pages overlap. `complete` is True only if good and bad together make `total` and `total` was the same on every page (Lesson 8.5). A row without a code goes to `bad` as `?`.', 'Mỗi mã chỉ tính một lần, dù các trang chồng lên nhau. `complete` chỉ là True khi tốt cộng hỏng bằng `total` và `total` ở trang nào cũng như nhau (Bài 8.5). Dòng không có mã thì vào `bad` dưới dạng `?`.'],
      ['500, 502, 503, 504, 429 and transport errors are tried at most 4 times, with `Retry-After` or backoff. If the waiting for one page would exceed 60 seconds in all, give up instead of coming back too early. 401, 404 and the like stop at once. Status 200 without JSON: a `PartnerError`.', '500, 502, 503, 504, 429 và lỗi đường truyền được thử nhiều nhất 4 lần, chờ theo `Retry-After` hoặc lùi dần. Nếu tổng thời gian chờ cho một trang vượt 60 giây thì bỏ cuộc, đừng quay lại quá sớm. 401, 404 và tương tự thì dừng ngay. Mã 200 mà không phải JSON: `PartnerError`.'],
      ['Never faster than `per_second`, also when repeating: the partner counts your strikes. A partner whose cursor goes round in circles ends with a `RuntimeError`.', 'Không bao giờ nhanh hơn `per_second`, kể cả khi thử lại: đối tác đếm số lần bạn vi phạm. Đối tác có con trỏ đi vòng tròn thì kết thúc bằng `RuntimeError`.'],
      ['At least eight tests with `MockTransport` that need no server and do not sleep. Then break your client on purpose (no pace, no 500, no upper limit, bad rows dropped): each time a test must turn red.', 'Ít nhất tám test dùng `MockTransport`, không cần máy chủ và không phải ngủ. Rồi cố ý làm hỏng client (bỏ giữ nhịp, bỏ 500, bỏ chặn trên, vứt dòng hỏng): lần nào cũng phải có test chuyển đỏ.']),
    p('Why is 500 repeated here and not in the table of Lesson 8.2? Because reading is harmless and this partner is known for it. For a `POST` the answer would be another one.', 'Vì sao ở đây lại thử lại mã 500, trong khi bảng ở Bài 8.2 không có? Vì đọc thì vô hại, và đối tác này nổi tiếng về chuyện đó. Với `POST` thì câu trả lời sẽ khác.'),
    phaiRa(LAB),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['39 good, one bad, complete, no strike', '39 tốt, một hỏng, đủ, không vi phạm lần nào'], '3'], [['Repeating and the pace work together; never earlier than the server allows, and with an upper limit', 'Thử lại và giữ nhịp ăn khớp nhau; không bao giờ sớm hơn máy chủ cho phép, và có chặn trên'], '2'], [['Wrong key: exactly one call', 'Khoá sai: đúng một lời gọi'], '1'], [['Tests run in less than a second without a server', 'Test chạy dưới một giây, không cần máy chủ'], '2'], [['The program that uses the client does not know pages, headers or status codes', 'Chương trình dùng client không cần biết trang, header hay mã trạng thái'], '2']),
    giai(LAB, p('Seven calls for four pages: the second (500), the fourth (too slow) and the sixth (503) had to be repeated, one row was put aside, six duplicates were dropped. The calling program sees nothing of this and reads one result. That is what a client is for.', 'Bảy lời gọi cho bốn trang: lần hai (500), lần bốn (quá chậm) và lần sáu (503) phải gọi lại, một dòng để riêng, sáu dòng trùng bị bỏ. Chương trình gọi nó không hề thấy những chuyện này, chỉ nhận một kết quả. Client sinh ra là để như vậy.')),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['Add the bookmark of Lesson 8.5, so that a crash after page 3 does not begin at page 1.', 'Thêm dấu trang của Bài 8.5, để sập sau trang 3 thì không phải làm lại từ trang 1.'], ['Log one line per repetition: which page, which reason, how long the pause (Lesson 5.5).', 'Mỗi lần thử lại ghi một dòng log: trang nào, lý do gì, chờ bao lâu (Bài 5.5).']),
  ],
  chot: [['The trouble of the partner ends in the client.', 'Rắc rối của đối tác dừng lại ở client.'], ['Pace, retry, pages, check: four small parts, each testable.', 'Nhịp, thử lại, trang, phép kiểm: bốn phần nhỏ, phần nào cũng thử được.'], ['“Complete” is a value that the program calculates, not a feeling.', '“Đủ” là một giá trị chương trình tính ra, không phải cảm giác.']],
});

const B7 = quiz({
  so: '8.7', slug: 'py-8-7-quiz', ten: ['Chapter 8 quiz', 'Kiểm tra Chương 8'],
  moTa: '10 câu: 404 không ném lỗi, ý nghĩa timeout, 200 mà là HTML, lỗi nào thử lại, POST mất câu trả lời, Retry-After, khoá trong địa chỉ, gather hỏng một phần, trang chồng nhau, dữ liệu trước dấu trang sau.',
  lead: ['Ten situations with foreign APIs.', 'Mười tình huống với API của người khác.'],
  tuKiem: [['I call raise_for_status and check the data before I use them.', 'Tôi gọi raise_for_status và kiểm dữ liệu trước khi dùng.'], ['I can say for each error whether I repeat the call.', 'Với mỗi lỗi, tôi nói được có gọi lại hay không.'], ['My keys are in no address and in no log.', 'Khoá của tôi không nằm trong địa chỉ nào, không nằm trong log nào.'], ['I can prove that I have fetched everything.', 'Tôi chứng minh được là đã lấy đủ.']],
  vt: [2, 1, 3, 0, 1, 2, 0, 3, 2, 1],
  cau: [
    [['client.get("/orders/99") returns a 404. What does httpx do?', 'client.get("/orders/99") trả về 404. httpx làm gì?'], [['It returns the response; only raise_for_status() makes an error of it', 'Trả về response; chỉ raise_for_status() mới biến nó thành lỗi'], ['It raises HTTPStatusError at once', 'Ném HTTPStatusError ngay lập tức'], ['It returns None', 'Trả về None'], ['It repeats the call three times before it gives up', 'Gọi lại ba lần rồi mới bỏ cuộc']], ['As with fetch: an answer is an answer. Therefore client.get(…).raise_for_status() belongs together.', 'Giống fetch: có trả lời là có trả lời. Vì vậy client.get(…).raise_for_status() nên đi liền nhau.']],
    [['httpx.Client(timeout=5). A server sends one byte every four seconds. When does the call end?', 'httpx.Client(timeout=5). Máy chủ cứ bốn giây gửi một byte. Khi nào lời gọi kết thúc?'], [['Only when the server is finished, the 5 seconds apply to each step', 'Khi nào máy chủ gửi xong, vì 5 giây tính cho từng bước'], ['After 5 seconds in total, with a ReadTimeout', 'Sau tổng cộng 5 giây, với ReadTimeout'], ['After 20 seconds, 4 times 5', 'Sau 20 giây, 4 nhân 5'], ['Immediately, because the server is too slow', 'Ngay lập tức, vì máy chủ quá chậm']], ['Each new byte starts the clock again. A limit for the whole is given by asyncio.timeout or by counting yourself while streaming.', 'Mỗi byte mới tới là đồng hồ tính lại. Muốn chặn cả lời gọi thì dùng asyncio.timeout, hoặc tự đếm khi đọc theo dòng chảy.']],
    [['The status is 200, answer.json() raises a JSONDecodeError. What is the most likely reason?', 'Mã trạng thái 200, mà answer.json() ném JSONDecodeError. Lý do dễ xảy ra nhất?'], [['An HTML page came back, for example a login or maintenance page', 'Thứ nhận về là trang HTML, ví dụ trang đăng nhập hoặc bảo trì'], ['httpx cannot read JSON without Pydantic', 'httpx không đọc được JSON nếu thiếu Pydantic'], ['The answer contained Vietnamese letters, which JSON does not allow', 'Câu trả lời có chữ tiếng Việt, thứ mà JSON không cho phép dùng'], ['The timeout was chosen too short for the amount of data', 'Đặt timeout quá ngắn so với lượng dữ liệu']], ['Print answer.headers["content-type"] and the first 200 characters. 200 only says that some server answered.', 'In answer.headers["content-type"] và 200 ký tự đầu. Mã 200 chỉ nói rằng có một máy chủ nào đó trả lời.']],
    [['For which answer does it make sense to call again in a moment?', 'Với câu trả lời nào thì lát nữa gọi lại là có lý?'], [['503 Service Unavailable', '503 Service Unavailable'], ['401 Unauthorized', '401 Unauthorized'], ['422 Unprocessable Content', '422 Unprocessable Content'], ['404 Not Found', '404 Not Found']], ['503 may be over in a second. The other three give the same answer to the same question, and with 401 the account may be locked.', '503 có thể hết sau một giây. Ba mã kia thì hỏi y như cũ sẽ trả lời y như cũ, và với 401 thì coi chừng khoá tài khoản.']],
    [['POST /bookings ends with a ReadTimeout. Your program repeats it automatically. What can happen?', 'POST /bookings kết thúc bằng ReadTimeout. Chương trình tự gọi lại. Chuyện gì có thể xảy ra?'], [['The order is booked twice, only the first answer was lost', 'Đơn bị ghi hai lần, vì chỉ câu trả lời đầu bị mất'], ['Nothing, a timeout means that nothing was done', 'Không sao, hết giờ nghĩa là chưa có gì được làm'], ['The server recognises the second POST and refuses it by itself', 'Máy chủ tự nhận ra POST thứ hai là trùng và từ chối nó'], ['httpx turns the second one into a GET', 'httpx đổi lần thứ hai thành GET']], ['The time limit says something about your patience, nothing about the server. Repeat a POST only with an idempotency key.', 'Hết giờ chỉ nói về sự kiên nhẫn của bạn, không nói gì về máy chủ. Chỉ lặp lại POST khi có khoá chống trùng.']],
    [['A 429 carries Retry-After: 7. Your backoff formula says 0.8 seconds. How long do you wait?', 'Mã 429 kèm Retry-After: 7. Công thức lùi dần của bạn ra 0,8 giây. Bạn chờ bao lâu?'], [['7 seconds', '7 giây'], ['0.8 seconds, your own formula goes first', '0,8 giây, ưu tiên công thức của mình'], ['Not at all, 429 is never repeated', 'Không chờ, 429 không bao giờ được gọi lại'], ['7.8 seconds times the number of attempts so far', '7,8 giây nhân với số lần đã thử']], ['The server knows when it lets you in again. Keep an upper limit of your own in case it says 86400: beyond it you give up and report, you do not come back early.', 'Máy chủ biết khi nào mới cho bạn vào lại. Hãy giữ một chặn trên của riêng mình, phòng khi nó ghi 86400: quá mức đó thì bỏ cuộc và báo lỗi, không gọi sớm.']],
    [['A partner wants the key as ?key=…. Why is that worse than a header?', 'Đối tác đòi khoá dạng ?key=…. Vì sao như vậy tệ hơn dùng header?'], [['Addresses stand in logs, error messages and histories', 'Địa chỉ nằm lại trong log, lời báo lỗi và lịch sử'], ['Addresses are never encrypted on the way, not even when https is used', 'Trên đường đi địa chỉ không bao giờ được mã hoá, kể cả khi dùng https'], ['Keys in addresses may have only 8 characters', 'Khoá trong địa chỉ chỉ được dài 8 ký tự'], ['httpx removes everything behind the question mark', 'httpx bỏ mọi thứ sau dấu hỏi']], ['With https the path is encrypted on the way, but both ends write it down. If it cannot be avoided, hide it in the log.', 'Với https thì trên đường đi địa chỉ có được mã hoá, nhưng hai đầu đều ghi nó lại. Không tránh được thì phải che trong log.']],
    [['results = await asyncio.gather(*calls, return_exceptions=True); total = sum(r["amount"] for r in results). One call failed. What happens?', 'results = await asyncio.gather(*calls, return_exceptions=True); total = sum(r["amount"] for r in results). Có một lời gọi hỏng. Chuyện gì xảy ra?'], [['A TypeError in sum, because an exception object stands in the list', 'TypeError ở sum, vì trong list có một đối tượng ngoại lệ'], ['The total is right, failed calls are left out', 'Tổng đúng, lời gọi hỏng tự được bỏ ra'], ['gather raises the error of the failed call', 'gather ném lỗi của lời gọi hỏng'], ['All calls are started again from the beginning', 'Mọi lời gọi được chạy lại từ đầu']], ['return_exceptions puts errors into the list like results. First separate them with isinstance, then calculate.', 'return_exceptions đặt lỗi vào list như kết quả. Phải tách bằng isinstance trước rồi mới tính.']],
    [['You read 400 pages by number, meanwhile orders are deleted at the front. What goes wrong?', 'Bạn đọc 400 trang theo số trang, trong lúc đó có đơn ở phía trước bị xoá. Hỏng chỗ nào?'], [['Rows slide forward, and some are never seen', 'Các dòng trượt lên trước, và có dòng không bao giờ được thấy'], ['Some rows are read twice, but in the end none of them is missing', 'Vài dòng bị đọc hai lần, nhưng cuối cùng không thiếu dòng nào'], ['Nothing, the server remembers your first page', 'Không sao, máy chủ nhớ trang đầu của bạn'], ['The server answers 409 as soon as something changes', 'Máy chủ trả 409 ngay khi có gì thay đổi']], ['Deleting in front loses rows, inserting in front repeats them. Compare the total on every page, and prefer a cursor; one row deleted and one added leave the total unchanged.', 'Xoá phía trước thì sót dòng, thêm phía trước thì lặp dòng. Hãy so tổng ở mọi trang, và ưu tiên con trỏ; xoá một dòng và thêm một dòng thì tổng vẫn thế.']],
    [['Your download writes a bookmark so that it can go on after a crash. In which order?', 'Chương trình tải ghi dấu trang để sập thì chạy tiếp. Thứ tự nào đúng?'], [['First the data of the page, then the bookmark', 'Dữ liệu của trang trước, rồi mới tới dấu trang'], ['First the bookmark, then the data of the page', 'Dấu trang trước, rồi mới tới dữ liệu của trang'], ['The order does not matter as long as both are written to the same disk', 'Thứ tự không quan trọng, miễn là cả hai được ghi xuống cùng một đĩa'], ['The bookmark only once at the very end', 'Dấu trang chỉ ghi một lần ở cuối cùng']], ['A crash in between then means one page twice, which can be removed. The other way round a page is missing without a trace.', 'Khi đó sập ở giữa chỉ khiến một trang bị lấy hai lần, bỏ trùng là xong. Làm ngược lại thì thiếu một trang mà không để lại dấu vết.']],
  ],
});

export default [B6, B7];
