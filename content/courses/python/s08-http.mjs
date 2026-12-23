/** Chương 8 — gọi HTTP API. 8.1 httpx, 8.2 lỗi và thử lại, 8.3 xác thực. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai } from './_chung.mjs';
import { DOI_TAC } from './_doi-tac.mjs';

const B1 = bai({
  so: '8.1', slug: 'py-8-1-requests-httpx', ten: ['requests vs httpx: making your first call', 'requests và httpx: gọi API đầu tiên'],
  h2: ['Talk to a partner, and believe nothing he says', 'Nói chuyện với đối tác, và đừng tin gì ngay'],
  moTa: 'Một API đối tác giả chạy trên máy mình để tập; httpx.Client với base_url, params, json; bốn kiểu hết giờ; đọc mã trạng thái, header, JSON; phản hồi vào thẳng model Pydantic; tải tệp lớn theo dòng chảy; requests khác httpx chỗ nào.',
  lead: ['What HTTP is, what the methods and status codes mean, you know from Web Foundations. Here you learn to call an API from Python in such a way that the program is still running next month. For practising there is a small partner on your own computer: no key, no limits, and he behaves badly on command.', 'HTTP là gì, các phương thức và mã trạng thái nghĩa là gì thì bạn đã biết từ Web Foundations. Ở đây bạn học cách gọi API từ Python sao cho tháng sau chương trình vẫn còn chạy. Để tập thì có một đối tác nhỏ ngay trên máy bạn: không cần khoá, không giới hạn, và biết giở chứng theo lệnh.'],
  khoi: [
    h('1. The partner for practising', '1. Đối tác để tập'),
    p('Copy this file once as `partner.py`; all lessons of Chapters 8 and 9 use it. You do not have to understand every line. What counts is the last function: `with partner() as url:` starts the server, and at the end of the block it is gone.', 'Chép tệp này một lần thành `partner.py`; mọi bài của Chương 8 và 9 đều dùng nó. Bạn không cần hiểu từng dòng. Quan trọng là hàm cuối: `with partner() as url:` bật máy chủ, hết khối là nó biến mất.'),
    ma('python', DOI_TAC, 'partner.py'),
    h('2. The first call', '2. Lời gọi đầu tiên'),
    chay({ id: '8-1-dau', tep: { 'partner.py': DOI_TAC, 'first.py': `
import httpx
from partner import partner

with partner() as url, httpx.Client(base_url=url, timeout=5) as client:
    answer = client.get("/orders", params={"city": "HN"})
    print(answer.status_code, answer.headers["content-type"])
    orders = answer.json()
    print(len(orders), orders[0])

    answer = client.post("/orders", json={"code": "SM-99", "city": "HN"})
    print(answer.status_code, answer.json())
    print(client.get("/orders/SM-404").status_code)
` }, an: ['partner.py'], lenh: 'python3 first.py' }),
    ul(['Install it with `uv add httpx` (here 0.29). A **client** keeps the connection open and carries the common settings: address, time limit, headers. One client for a whole program, closed by `with`.', 'Cài bằng `uv add httpx` (ở đây là bản 0.29). **Client** giữ kết nối mở và mang các thiết lập chung: địa chỉ, giới hạn thời gian, header. Cả chương trình dùng một client, đóng bằng `with`.'],
      ['`params=` builds `?city=HN` and escapes strange characters; never glue addresses with f-strings. `json=` turns the dict into JSON and sets the header.', '`params=` dựng `?city=HN` và mã hoá các ký tự lạ; đừng bao giờ tự ghép địa chỉ bằng f-string. `json=` đổi dict thành JSON và đặt header giúp.'],
      ['A 404 raises **nothing**. As with `fetch`, an answer is an answer. The next lesson deals with it.', 'Mã 404 **không** ném lỗi. Giống `fetch`, có trả lời là có trả lời. Bài sau xử lý chuyện này.']),
    h('3. Time limits', '3. Giới hạn thời gian'),
    chay({ id: '8-1-het-gio', tep: { 'partner.py': DOI_TAC, 'patience.py': `
import httpx
from partner import partner

print(httpx.Client().timeout)
with partner() as url, httpx.Client(base_url=url) as client:
    print(client.get("/slow", params={"seconds": 0.1}).json())
    try:
        client.get("/slow", params={"seconds": 1}, timeout=0.3)
    except httpx.TimeoutException as e:
        print(type(e).__name__, e)
` }, an: ['partner.py'], lenh: 'python3 patience.py' }),
    p('httpx waits at most 5 seconds for **each step**: connecting, sending, the next piece of the answer, a free connection. It is not a limit for the whole call: a server that sends one byte every four seconds keeps you for hours. `httpx.Timeout(10, connect=3)` sets the steps separately; for the whole there is `asyncio.timeout` in Chapter 9. Never `timeout=None` in a program that runs by itself.', 'httpx chờ nhiều nhất 5 giây cho **mỗi bước**: kết nối, gửi, mẩu trả lời kế tiếp, một kết nối rảnh. Đó không phải giới hạn cho cả lời gọi: máy chủ cứ bốn giây nhả một byte thì giữ chân bạn hàng giờ. `httpx.Timeout(10, connect=3)` đặt riêng từng bước; muốn giới hạn cả lời gọi thì có `asyncio.timeout` ở Chương 9. Chương trình tự chạy thì đừng bao giờ đặt `timeout=None`.'),
    h('4. From the answer to checked data', '4. Từ câu trả lời tới dữ liệu đã kiểm'),
    chay({ id: '8-1-pydantic', tep: { 'partner.py': DOI_TAC, 'checked.py': `
import httpx
from partner import partner
from pydantic import BaseModel, Field, TypeAdapter, ValidationError


class Order(BaseModel):
    code: str = Field(pattern=r"^SM-\\d+$")
    city: str
    amount: int = Field(gt=0)


# ⟦for data that is not exactly one model|||cho dữ liệu không phải đúng một model⟧
ORDERS = TypeAdapter(list[Order])

with partner() as url, httpx.Client(base_url=url) as client:
    orders = ORDERS.validate_json(client.get("/orders").content)
    print(len(orders), orders[0], sum(o.amount for o in orders))
    try:
        ORDERS.validate_json(client.get("/html").content)
    except ValidationError as e:
        print("not what was agreed:", e.errors()[0]["msg"][:45])
` }, an: ['partner.py'], lenh: 'python3 checked.py' }),
    p('The status was 200, and yet the page said “we are moving house”. Without the check, the mistake would have appeared three functions later as `KeyError: \'amount\'`. Behind this line your program works with objects of type `Order`, and nobody has to think of JSON any more.', 'Mã trạng thái là 200, vậy mà nội dung là “chúng tôi đang chuyển nhà”. Không kiểm thì ba hàm sau mới lộ ra bằng `KeyError: \'amount\'`. Từ dòng này trở đi chương trình làm việc với đối tượng kiểu `Order`, không ai còn phải nghĩ tới JSON.'),
    h('5. Large files flow', '5. Tệp lớn thì cho chảy'),
    chay({ id: '8-1-stream', tep: { 'partner.py': DOI_TAC, 'download.py': `
from pathlib import Path

import httpx
from partner import partner

LIMIT = 1_000_000
target = Path("orders.json")
with partner() as url, httpx.Client(base_url=url) as client:
    with client.stream("GET", "/orders") as answer, target.open("wb") as f:
        size = 0
        for piece in answer.iter_bytes():
            size += len(piece)
            if size > LIMIT:
                raise ValueError("larger than agreed")
            f.write(piece)
print(size, target.stat().st_size)
` }, an: ['partner.py'], lenh: 'python3 download.py' }),
    p('`client.get` keeps the whole answer in memory. For exports of several hundred megabytes, take `stream`: piece by piece to the disk, with a limit, and as in Lesson 5.2 better into a `.part` file first.', '`client.get` giữ cả câu trả lời trong bộ nhớ. Với tệp xuất vài trăm megabyte thì dùng `stream`: từng mẩu ghi xuống đĩa, có giới hạn, và như ở Bài 5.2 thì nên ghi vào tệp `.part` trước.'),
    h('6. And requests?', '6. Còn requests?'),
    bang([['', ''], '`requests`', '`httpx`'], [['who uses it', 'ai dùng'], ['most older programs and examples', 'phần lớn chương trình và ví dụ cũ'], ['newer programs; the SDKs of OpenAI and Anthropic use `httpx2`, a nearly identical fork', 'chương trình mới; SDK của OpenAI và Anthropic dùng `httpx2`, một nhánh gần như y hệt']], [['time limit by default', 'giới hạn thời gian mặc định'], ['**none**, waits forever', '**không có**, chờ mãi mãi'], ['5 seconds per step', '5 giây mỗi bước']], [['follows redirects', 'tự đi theo chuyển hướng'], ['yes', 'có'], ['no, `follow_redirects=True`', 'không, phải ghi `follow_redirects=True`']], ['async', ['no', 'không'], ['yes, `AsyncClient`', 'có, `AsyncClient`']], [['client', 'client'], '`requests.Session()`', '`httpx.Client()`']),
    p('`httpx2` has been carried on by the makers of Pydantic since May 2026, because httpx itself is hardly developed any more. Nearly everything of this chapter holds there, too, with `import httpx2`. Only the classes are others: `except httpx.HTTPError` does not catch an error of `httpx2`.', '`httpx2` do nhóm làm Pydantic tiếp quản từ tháng 5/2026, vì bản thân httpx gần như không còn được phát triển. Gần như mọi thứ trong chương này dùng được cho nó, chỉ đổi thành `import httpx2`. Nhưng các lớp thì khác nhau: `except httpx.HTTPError` không bắt được lỗi của `httpx2`.'),
    js(['`fetch(url)`', '`httpx.get(url)`', ['For a single call; otherwise a client.', 'Cho một lời gọi lẻ; còn lại dùng client.']], ['`await res.json()`', '`answer.json()`', ''], ['`res.ok`', '`answer.is_success`', ''], ['`new URLSearchParams(…)`', '`params={…}`', ''], ['`AbortSignal.timeout(5000)`', '`timeout=5`', ['Seconds; per step, not for the whole.', 'Tính bằng giây; cho từng bước, không phải cả lời gọi.']], ['`z.array(Order).parse(…)`', '`TypeAdapter(list[Order])`', '']),
    bay(['`httpx.get` in a loop', '`httpx.get` trong vòng lặp'], 'Every call opens a new connection and does the whole TLS greeting again: with 500 orders these are minutes, and the partner sees an attack. A client opens one connection and uses it 500 times.', 'Mỗi lời gọi mở một kết nối mới và làm lại toàn bộ màn chào hỏi TLS: 500 đơn là mất thêm mấy phút, còn đối tác thì tưởng bị tấn công. Client mở một kết nối và dùng nó 500 lần.'),
    kexau('If the address comes from a user (“import from this link”), your server makes the call, and it stands **inside** the company: `http://localhost:8080/admin`, `http://169.254.169.254/` with the keys of the cloud computer. This is SSRF, one of the most expensive holes of recent years. `verify=False`, copied from a forum, switches off the check of the certificate for everybody on the way.\nDefence: only addresses from your own list; no `follow_redirects` for foreign links; a limit for size and time; never `verify=False`, but the certificate of the company through `verify=ssl_context`.', 'Nếu địa chỉ do người dùng đưa vào (“nhập từ link này”) thì chính máy chủ của bạn đi gọi, mà nó đứng **bên trong** công ty: `http://localhost:8080/admin`, `http://169.254.169.254/` có khoá của máy trên đám mây. Đó là SSRF, một trong những lỗ hổng đắt giá nhất mấy năm nay. Còn `verify=False` chép từ diễn đàn thì tắt luôn việc kiểm chứng chỉ, ai đứng giữa đường cũng xem được.\nCách phòng: chỉ gọi địa chỉ nằm trong danh sách của mình; link lạ thì không `follow_redirects`; giới hạn cả kích thước lẫn thời gian; đừng bao giờ `verify=False`, hãy đưa chứng chỉ của công ty vào qua `verify=ssl_context`.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `city_report.py` with `load_orders(client, city)`: it fetches the orders of a city, checks them with Pydantic and returns a list of `Order`. A code must begin with `SM-`, the amount must be above 0.', 'Viết `city_report.py` có `load_orders(client, city)`: lấy đơn của một thành phố, kiểm bằng Pydantic và trả về list `Order`. Mã phải bắt đầu bằng `SM-`, số tiền phải lớn hơn 0.'],
    ['Then `report(client, cities)`: one line per city, `HN 7 orders 84,000`. Use one client for everything, time limit 3 seconds.', 'Rồi `report(client, cities)`: mỗi thành phố một dòng, `HN 7 orders 84,000`. Dùng một client cho tất cả, giới hạn 3 giây.'],
  ], dat: ['you get the output below, and each function takes the client as a parameter, so that it can be tested.', 'ra đúng kết quả bên dưới, và hàm nào cũng nhận client làm tham số để còn thử được.'],
  giai: [chay({ id: '8-1-lab', tep: { 'partner.py': DOI_TAC, 'city_report.py': `
import httpx
from partner import partner
from pydantic import BaseModel, Field, TypeAdapter


class Order(BaseModel):
    code: str = Field(pattern=r"^SM-")
    city: str
    amount: int = Field(gt=0)


ORDERS = TypeAdapter(list[Order])


def load_orders(client: httpx.Client, city: str) -> list[Order]:
    answer = client.get("/orders", params={"city": city})
    return ORDERS.validate_json(answer.content)


def report(client: httpx.Client, cities: list[str]) -> None:
    for city in cities:
        orders = load_orders(client, city)
        print(city, len(orders), "orders", f"{sum(o.amount for o in orders):,}")


if __name__ == "__main__":
    with partner() as url, httpx.Client(base_url=url, timeout=3) as client:
        report(client, ["HN", "DN", "HCM", "Hue"])
` }, an: ['partner.py'], lenh: 'python3 city_report.py' })] },
  tu: [['client', 'Keeps connections and common settings.', 'Giữ kết nối và các thiết lập chung.'], ['timeout', 'How long to wait at most for a step.', 'Chờ nhiều nhất bao lâu cho một bước.', 'giới hạn chờ'], ['TypeAdapter', 'Pydantic check for lists and other types that are no model.', 'Phép kiểm của Pydantic cho list và các kiểu không phải model.'], ['streaming', 'Receiving an answer piece by piece.', 'Nhận câu trả lời từng mẩu.', 'dòng chảy'], ['SSRF', 'A stranger decides which address your server calls.', 'Người lạ quyết định máy chủ của bạn gọi địa chỉ nào.']],
  chot: [['One client with `base_url` and `timeout` for the whole program.', 'Cả chương trình một client, có `base_url` và `timeout`.'], ['A status of 200 is not yet good data: check it with Pydantic.', 'Mã 200 chưa phải là dữ liệu tốt: hãy kiểm bằng Pydantic.'], ['`params=` and `json=`, never addresses glued by hand.', 'Dùng `params=` và `json=`, đừng tự ghép địa chỉ.'], ['Large answers with `stream` and a limit.', 'Câu trả lời lớn thì `stream` kèm giới hạn.']],
  nguon: [['httpx quickstart', ['The official introduction.', 'Bài mở đầu chính thức.'], 'https://www.python-httpx.org/quickstart/'], ['httpx: timeouts', ['The four kinds.', 'Bốn loại giới hạn.'], 'https://www.python-httpx.org/advanced/timeouts/']],
  lien: [[['Status codes and what to do with them', 'Mã trạng thái và cách xử lý'], ['The groups 2xx to 5xx, in Web Foundations.', 'Các nhóm 2xx tới 5xx, ở Web Foundations.'], '/courses/web-foundations/learn?lessonSlug=wf-6-3-status-codes']],
});

const THU = `
import functools
import random
import time
from collections.abc import Callable

import httpx

PASSING = {429, 502, 503, 504}
READING = {"GET", "HEAD"}


def may_pass(error: httpx.HTTPError) -> bool:
    """⟦could the same call work in a moment, and can it do no harm?|||lát nữa gọi y hệt có thể chạy không, và có gây hại không?⟧"""
    reading = error.request.method in READING
    if isinstance(error, httpx.HTTPStatusError):
        return error.response.status_code in (PASSING if reading else {429, 503})
    if isinstance(error, httpx.ConnectError | httpx.ConnectTimeout):
        return True                                # ⟦nothing was sent yet|||chưa gửi gì đi cả⟧
    lost = httpx.TimeoutException | httpx.NetworkError | httpx.RemoteProtocolError
    return reading and isinstance(error, lost)


def pause(attempt: int, error: httpx.HTTPError) -> float:
    if isinstance(error, httpx.HTTPStatusError):
        wish = error.response.headers.get("Retry-After", "")
        if wish.isdecimal():                       # ⟦the server says how long|||máy chủ nói chờ bao lâu⟧
            return int(wish) + random.uniform(0, 1)     # ⟦later, never earlier|||trễ hơn, không sớm hơn⟧
    return min(30, 0.5 * 2 ** (attempt - 1)) * random.uniform(0.5, 1)


def retry(times: int = 4, at_most: float = 60,
          sleep: Callable[[float], None] = time.sleep):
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
`;
const B2 = bai({
  so: '8.2', slug: 'py-8-2-loi-http', ten: ['Handling errors and retries', 'Xử lý lỗi và thử lại'],
  h2: ['The network will fail; decide beforehand what happens then', 'Mạng chắc chắn sẽ hỏng; hãy quyết trước khi đó làm gì'],
  moTa: 'Cây ngoại lệ của httpx và raise_for_status; viết decorator từ đầu (hàm bọc hàm, functools.wraps, decorator có tham số); retry lùi dần có nhiễu, nghe Retry-After, không thử lại lỗi 4xx và POST; thử client bằng MockTransport.',
  lead: ['A report that calls an API 300 times a night meets a failure nearly every week. Why one waits longer and longer, and why some calls may never be repeated, is explained with measurements in the course API Design. Here you build the tool: a decorator of your own, thirty lines that you will carry from project to project.', 'Một báo cáo mỗi đêm gọi API 300 lần thì gần như tuần nào cũng gặp một lần hỏng. Vì sao phải chờ lâu dần, vì sao có những lời gọi không bao giờ được lặp lại thì khoá API Design đã giải thích kèm số đo. Ở đây bạn làm ra công cụ: một decorator của riêng mình, ba mươi dòng mà bạn sẽ mang theo từ dự án này sang dự án khác.'],
  khoi: [
    h('1. Two kinds of trouble', '1. Hai loại rắc rối'),
    chay({ id: '8-2-cay', tep: { 'partner.py': DOI_TAC, 'trouble.py': `
import httpx
from partner import partner


def get(client, path, **options):
    try:
        return client.get(path, **options).raise_for_status().json()
    except httpx.HTTPStatusError as e:
        print("answered, but no:", e.response.status_code)
    except httpx.TransportError as e:
        print("no answer at all:", type(e).__name__)


with partner() as url, httpx.Client(base_url=url) as client:
    print(get(client, "/orders/SM-1"))
    get(client, "/orders/SM-404")
    get(client, "/flaky")
    get(client, "/slow", params={"seconds": 1}, timeout=0.2)
get(httpx.Client(), "http://127.0.0.1:1/")
` }, an: ['partner.py'], lenh: 'python3 trouble.py' }),
    hinh(`
httpx.HTTPError
 +-- HTTPStatusError        an answer, not 2xx   (only from raise_for_status)
 +-- TransportError         there is none
      +-- TimeoutException   waited too long
      +-- NetworkError       connection refused, broken off, name not found
`, `
httpx.HTTPError
 +-- HTTPStatusError        có trả lời, khác 2xx  (chỉ do raise_for_status)
 +-- TransportError         không có trả lời
      +-- TimeoutException   chờ quá lâu
      +-- NetworkError       bị từ chối, đứt giữa chừng, không tìm ra tên máy
`),
    p('(`partner.py` is the file from Lesson 8.1, here and below.) `raise_for_status()` turns everything that is not 2xx into an exception (4xx, 5xx, and also a redirect that was not followed) and otherwise gives the answer back, so it can stand in the middle of the line. Without it a 500 walks on as if it were data.', '(`partner.py` là tệp ở Bài 8.1, ở đây và cả phần sau.) `raise_for_status()` biến mọi mã không phải 2xx thành ngoại lệ (4xx, 5xx, và cả chuyển hướng chưa được đi theo), còn lại thì trả về chính câu trả lời, nên viết được ngay giữa dòng. Không có nó thì một mã 500 cứ thế đi tiếp như thể là dữ liệu.'),
    h('2. A decorator is a function around a function', '2. Decorator là một hàm bọc quanh một hàm'),
    chay({ id: '8-2-decorator', tep: { 'wrap.py': `
import functools


def loud(call):                              # ⟦gets a function …|||nhận một hàm …⟧
    @functools.wraps(call)                   # ⟦… keeps its name and docstring …|||… giữ tên và docstring của nó …⟧
    def wrapper(*args, **kwargs):
        print("before", call.__name__, args)
        result = call(*args, **kwargs)
        print("after", result)
        return result
    return wrapper                           # ⟦… returns a new one|||… trả về một hàm mới⟧


@loud
def double(n):
    """twice as much"""
    return n * 2


double(21)                                   # ⟦same as: double = loud(double)|||như viết: double = loud(double)⟧
print(double.__name__, "|", double.__doc__)
` }, lenh: 'python3 wrap.py' }),
    p('You have used decorators since Chapter 4: `@dataclass`, `@property`, `@pytest.fixture`. The line with `@` means nothing but `double = loud(double)`. `*args, **kwargs` (Lesson 2.1) pass everything on, whatever the function expects. If the decorator itself needs settings, as in `@retry(times=4)`, there is one more function around it that takes the settings and returns the decorator.', 'Bạn dùng decorator từ Chương 4 rồi: `@dataclass`, `@property`, `@pytest.fixture`. Dòng có `@` chẳng có nghĩa gì khác ngoài `double = loud(double)`. `*args, **kwargs` (Bài 2.1) chuyển tiếp mọi thứ, bất kể hàm chờ gì. Nếu chính decorator cần thiết lập, như `@retry(times=4)`, thì bọc thêm một hàm bên ngoài, nhận thiết lập rồi trả về decorator.'),
    h('3. The retry tool', '3. Công cụ thử lại'),
    chay({ id: '8-2-retry', tep: { 'partner.py': DOI_TAC, 'retry.py': THU, 'use.py': `
import httpx
from partner import partner
from retry import retry


def show(seconds):
    print("  waiting", "at least 1 s" if seconds >= 1 else "less than 1 s")


@retry(times=4, sleep=show)          # ⟦print instead of sleeping|||in ra thay vì ngủ thật⟧
def fetch(client, path):
    return client.get(path).raise_for_status().json()


with partner() as url, httpx.Client(base_url=url) as client:
    print(fetch(client, "/flaky"))
    print(fetch(client, "/busy"))
    try:
        fetch(client, "/orders/SM-404")
    except httpx.HTTPStatusError as e:
        print("at once:", e.response.status_code)
` }, an: ['partner.py'], lenh: 'python3 use.py' }),
    bang([['What happened', 'Chuyện gì xảy ra'], ['Again?', 'Thử lại?'], ['Because', 'Vì']], [['no connection, time limit, 502, 503, 504', 'không kết nối được, hết giờ, 502, 503, 504'], ['yes', 'có'], ['may be over in a moment', 'lát nữa có thể hết']], ['429', ['yes, after `Retry-After`', 'có, sau `Retry-After`'], ['the server asks you to wait', 'máy chủ bảo bạn chờ']], ['400, 404, 422', ['no', 'không'], ['the same question gets the same answer', 'hỏi y như cũ thì trả lời y như cũ']], ['401, 403', ['no', 'không'], ['the account could be locked', 'coi chừng khoá tài khoản']], [['`POST` without an idempotency key', '`POST` không có khoá chống trùng'], ['only 429, 503 and when no connection was made', 'chỉ 429, 503 và khi chưa kết nối được'], ['timeout, 502, 504: it may be written already, look first', 'hết giờ, 502, 504: có thể đã ghi rồi, phải tra trước']]),
    ul(['**Backoff with jitter**: 0.5, 1, 2, 4 … seconds, each multiplied by chance between a half and one. Without chance, 50 programs come back in the same millisecond.', '**Lùi dần có nhiễu**: 0,5, 1, 2, 4 … giây, mỗi lần nhân với một số ngẫu nhiên từ một nửa tới một. Không có phần ngẫu nhiên thì 50 chương trình quay lại đúng cùng một mili giây.'],
      ['If the server says one hour, wait one hour or stop and say so. Calling again after a minute is the fastest way to be blocked. `at_most` is the waiting time of all attempts together; if it is not enough, the error comes out at once.', 'Máy chủ bảo chờ một giờ thì chờ đủ một giờ, hoặc dừng và báo. Gọi lại sau một phút là cách nhanh nhất để bị chặn. `at_most` là tổng thời gian chờ của mọi lần thử; không đủ thì lỗi bay ra ngay.'],
      ['After a `Retry-After` a little chance is **added**, never taken away: 50 programs with the same “7” should not come back in the same moment.', 'Sau `Retry-After` thì **cộng thêm** một chút ngẫu nhiên, không bao giờ trừ đi: 50 chương trình cùng nhận số “7” không nên quay lại cùng một lúc.'],
      ['`Retry-After` may also contain a date instead of seconds. The function then falls back to its own backoff; that is good enough for most partners.', '`Retry-After` cũng có thể chứa một ngày giờ thay vì số giây. Khi đó hàm dùng cách lùi dần của mình; với phần lớn đối tác thì vậy là đủ.'],
      ['The last error is raised, not swallowed: the caller learns that it did not work.', 'Lỗi cuối cùng được ném ra, không nuốt: nơi gọi biết là không thành.'],
      ['`sleep` is a parameter: tests do not wait (Lesson 7.4).', '`sleep` là một tham số: test không phải chờ (Bài 7.4).'],
      ['`tenacity` and `stamina` are finished libraries for this. After writing your own you know which of their settings matter.', '`tenacity` và `stamina` là thư viện làm sẵn việc này. Tự viết một lần rồi thì bạn biết thiết lập nào của chúng là quan trọng.']),
    h('4. Test it without a server', '4. Thử mà không cần máy chủ'),
    chay({ id: '8-2-mock', tep: { 'retry.py': THU, 'test_retry.py': `
import httpx
import pytest
from retry import retry


def client_that_answers(*statuses, headers=None):
    """⟦the server plays the list, then repeats the last one|||máy chủ giả trả lần lượt theo danh sách, hết thì lặp cái cuối⟧"""
    asked = []

    def server(request: httpx.Request) -> httpx.Response:
        asked.append(request.url.path)
        status = statuses[min(len(asked), len(statuses)) - 1]
        return httpx.Response(status, json={"ok": status == 200}, headers=headers)

    transport = httpx.MockTransport(server)
    return httpx.Client(transport=transport, base_url="https://x.example"), asked


@pytest.mark.parametrize(("statuses", "calls"), [
    pytest.param([200], 1, id="works at once"),
    pytest.param([503, 429, 200], 3, id="works later"),
])
def test_success(statuses, calls):
    client, asked = client_that_answers(*statuses)
    fetch = retry(sleep=lambda s: None)(lambda: client.get("/a").raise_for_status())
    assert fetch().json() == {"ok": True}
    assert len(asked) == calls


@pytest.mark.parametrize(("status", "calls"), [(503, 4), (404, 1), (401, 1)])
def test_failure(status, calls):
    client, asked = client_that_answers(status)
    fetch = retry(sleep=lambda s: None)(lambda: client.get("/a").raise_for_status())
    with pytest.raises(httpx.HTTPStatusError):
        fetch()
    assert len(asked) == calls


@pytest.mark.parametrize(("status", "calls"), [(503, 4), (504, 1)])
def test_a_post_is_only_repeated_when_nothing_was_written(status, calls):
    client, asked = client_that_answers(status)
    send = retry(sleep=lambda s: None)(lambda: client.post("/a").raise_for_status())
    with pytest.raises(httpx.HTTPStatusError):
        send()
    assert len(asked) == calls


def test_one_hour_is_too_long():
    client, asked = client_that_answers(503, headers={"Retry-After": "3600"})
    waits = []
    with pytest.raises(httpx.HTTPStatusError):
        retry(sleep=waits.append)(lambda: client.get("/a").raise_for_status())()
    assert (len(asked), waits) == (1, [])
` }, an: ['retry.py'], lenh: 'pytest -q' }),
    p('`httpx.MockTransport` replaces the network by a function: request in, response out. Everything else is real, the address, the headers, `raise_for_status`. This is the false partner that Lesson 7.4 promised you. (`retry.py` is the file from section 3.)', '`httpx.MockTransport` thay mạng bằng một hàm: request vào, response ra. Mọi thứ khác đều thật: địa chỉ, header, `raise_for_status`. Đây chính là đối tác giả mà Bài 7.4 đã hứa. (`retry.py` là tệp ở mục 3.)'),
    js(['`if (!res.ok) throw …`', '`answer.raise_for_status()`', ''], ['`p-retry`, `axios-retry`', '`tenacity`, `stamina`', ''], ['`msw`, `nock`', '`httpx.MockTransport`', ''], [['higher-order function', 'hàm nhận hàm'], '`@decorator`', ['The same idea with its own notation.', 'Cùng một ý, có cách viết riêng.']]),
    bay(['retry on three floors', 'thử lại ở cả ba tầng'], 'The function tries 4 times, the job around it 4 times, the scheduler 4 times: 64 calls to a partner who is already on his knees. Retry in **one** place, close to the network, and let everything above it see the failure.', 'Hàm thử 4 lần, công việc bọc ngoài thử 4 lần, bộ lập lịch thử 4 lần: 64 lời gọi dồn vào một đối tác đang ngắc ngoải. Chỉ thử lại ở **một** chỗ, sát với mạng, và để mọi tầng phía trên nhìn thấy thất bại.'),
    kexau('`Retry-After: 86400` from a hostile or broken server puts your job to sleep for a day; that is why there is `at_most`: give up and report, do not come back too early. The other way round, your own retry loop is a weapon: with a wrong key, 300 orders times 4 attempts lock the account of the customer within a minute.\nDefence: an upper limit for the waiting of the whole job, no repetition for 401 and 403, and after some failures in a row stop asking altogether for a while (“circuit breaker”).', '`Retry-After: 86400` từ một máy chủ xấu bụng hoặc bị hỏng sẽ cho công việc của bạn ngủ cả ngày; vì vậy mới có `at_most`: bỏ cuộc và báo lỗi, đừng quay lại quá sớm. Chiều ngược lại, chính vòng lặp thử lại của bạn là vũ khí: khoá sai, 300 đơn nhân 4 lần thử là khoá tài khoản của khách trong một phút.\nCách phòng: chặn trên cho tổng thời gian chờ của cả công việc, không lặp lại với 401 và 403, và hỏng liên tiếp vài lần thì ngừng hỏi hẳn một lúc (“cầu dao”).'),
  ],
  lab: { phut: 35, viec: [
    ['Write a decorator `timed(report)` with a setting: after each call, whether it worked or failed, it calls `report(name, ok)` with the name of the function and True or False. Results and errors go through unchanged.', 'Viết decorator có tham số `timed(report)`: sau mỗi lời gọi, dù thành hay hỏng, nó gọi `report(tên, ok)` với tên hàm và True hoặc False. Kết quả và lỗi đi qua nguyên vẹn.'],
    ['Put it **around** `retry` in such a way that a call that worked at the third attempt is reported once, as True.', 'Đặt nó **bọc ngoài** `retry` sao cho lời gọi thành công ở lần thử thứ ba chỉ được báo một lần, là True.'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-2-lab', tep: { 'partner.py': DOI_TAC, 'retry.py': THU, 'timed.py': `
import functools


def timed(report):
    def decorate(call):
        @functools.wraps(call)
        def wrapper(*args, **kwargs):
            ok = False
            try:
                result = call(*args, **kwargs)
                ok = True
                return result
            finally:
                report(call.__name__, ok)
        return wrapper
    return decorate
`, 'use.py': `
#---
import httpx
from partner import partner
from retry import retry
from timed import timed

notes = []


@timed(lambda name, ok: notes.append((name, ok)))
@retry(sleep=lambda seconds: None)
def fetch(client, path):
    return client.get(path).raise_for_status().json()


with partner() as url, httpx.Client(base_url=url) as client:
    print(fetch(client, "/flaky"))
    try:
        fetch(client, "/nothing")
    except httpx.HTTPStatusError as e:
        print(e.response.status_code)
print(notes)
` }, an: ['partner.py', 'retry.py'], lenh: 'python3 use.py' }), p('Decorators are applied from the bottom upwards: first `retry` is put around `fetch`, then `timed` around the result.', 'Decorator được áp từ dưới lên: trước hết `retry` bọc quanh `fetch`, rồi `timed` bọc quanh kết quả đó.')] },
  tu: [['decorator', 'A function that takes a function and returns a new one.', 'Hàm nhận một hàm và trả về một hàm mới.'], ['backoff', 'Waiting longer after each failure.', 'Sau mỗi lần hỏng thì chờ lâu hơn.', 'lùi dần'], ['jitter', 'A bit of chance in the waiting time.', 'Một chút ngẫu nhiên trong thời gian chờ.', 'nhiễu'], ['transient error', 'An error that can pass by itself.', 'Lỗi có thể tự hết.', 'lỗi thoáng qua'], ['MockTransport', 'A function in place of the network.', 'Một hàm đóng thế cho mạng.']],
  chot: [['`raise_for_status()` after every call.', '`raise_for_status()` sau mỗi lời gọi.'], ['Repeat only what can pass by itself, never 4xx except 429.', 'Chỉ lặp lại thứ có thể tự hết, không lặp lại 4xx trừ 429.'], ['Wait as long as the server says, or give up; never come back earlier.', 'Chờ đủ thời gian máy chủ bảo, hoặc bỏ cuộc; không bao giờ quay lại sớm hơn.'], ['A `POST` without an answer is looked up, not repeated.', '`POST` mà mất câu trả lời thì tra lại, đừng gửi lại.'], ['`@functools.wraps` in every decorator.', 'Decorator nào cũng có `@functools.wraps`.']],
  nguon: [['httpx: exceptions', ['The complete tree.', 'Cây ngoại lệ đầy đủ.'], 'https://www.python-httpx.org/exceptions/'], ['httpx: transports', ['MockTransport and others.', 'MockTransport và các loại khác.'], 'https://www.python-httpx.org/advanced/transports/'], ['functools.wraps', ['Why it is needed.', 'Vì sao cần nó.'], 'https://docs.python.org/3/library/functools.html#functools.wraps']],
  lien: [[['Retries, backoff and timeouts, measured', 'Thử lại, lùi dần và timeout, có đo thật'], ['50 clients at once, with and without jitter, in API Design.', '50 client cùng lúc, có và không có nhiễu, ở khoá API Design.'], '/courses/api-design/learn?lessonSlug=api-5-2-retry'], [['Idempotency keys', 'Khoá chống trùng'], ['How a POST may be repeated after all.', 'Làm sao để một POST vẫn lặp lại được.'], '/courses/api-design/learn?lessonSlug=api-5-1-idempotency']],
});

const B3 = bai({
  so: '8.3', slug: 'py-8-3-xac-thuc-api', ten: ['Auth headers and API keys', 'Header xác thực và API key'],
  h2: ['Show who you are, without telling everybody', 'Cho biết mình là ai, mà không nói cho cả làng nghe'],
  moTa: 'Bearer token và X-API-Key đặt một lần ở client; khoá lấy từ biến môi trường; kiểm khoá ngay khi khởi động; lớp httpx.Auth tự làm mới token hết hạn; khoá không lộ trong log, trong địa chỉ, khi chuyển hướng; mỗi đối tác một client.',
  lead: ['Most APIs want a key in a header. That is one line. This lesson is about the other twenty: where the key comes from, what happens when it expires at night, and the six ways in which it ends up where it does not belong.', 'Hầu hết API đòi một khoá nằm trong header. Việc đó là một dòng. Bài này nói về hai mươi dòng còn lại: khoá lấy ở đâu, nửa đêm nó hết hạn thì sao, và sáu con đường khiến nó rơi vào chỗ không nên có.'],
  khoi: [
    h('1. Once, in the client', '1. Một lần, ở client'),
    chay({ id: '8-3-dau', tep: { 'partner.py': DOI_TAC, 'who.py': `
import os

import httpx
from partner import partner


def partner_client(url: str, key: str) -> httpx.Client:
    return httpx.Client(
        base_url=url, timeout=5,
        headers={"Authorization": f"Bearer {key}",
                 "User-Agent": "saomai-report/1.0"},
    )


key = os.environ.get("PARTNER_KEY", "wrong")
with partner() as url, partner_client(url, key) as client:
    answer = client.get("/private")
    print(answer.status_code, answer.json())
` }, an: ['partner.py'], lenh: ['python3 who.py', 'PARTNER_KEY=demo-key python3 who.py'], win: ['python who.py', '$env:PARTNER_KEY="demo-key"; python who.py'] }),
    p('(`partner.py` is the file from Lesson 8.1.) Nothing in the rest of the program knows the key; every call of this client carries it. Other partners want `X-API-Key: …` or a user name with a password (`auth=("user", "password")`): the place is the same. A `User-Agent` with name and version is polite, and it lets the partner find you when your program behaves badly.', '(`partner.py` là tệp ở Bài 8.1.) Phần còn lại của chương trình không hề biết tới khoá; mọi lời gọi qua client này đều mang theo nó. Đối tác khác thì đòi `X-API-Key: …` hoặc tên kèm mật khẩu (`auth=("user", "password")`): vẫn đặt ở đúng chỗ đó. `User-Agent` có tên và phiên bản là phép lịch sự, và nhờ nó đối tác tìm được bạn khi chương trình của bạn chạy bậy.'),
    h('2. Know it before midnight', '2. Biết trước nửa đêm'),
    p('Make the first call of every run a cheap one that needs the key (“who am I”, a list with size 1). If it returns 401, stop with one clear sentence. A job that notices after 40 minutes that the key has expired has wasted 40 minutes and half of the report.', 'Mỗi lượt chạy, hãy để lời gọi đầu tiên là một lời gọi rẻ tiền mà cần khoá (“tôi là ai”, một danh sách cỡ 1). Trả về 401 thì dừng với một câu rõ ràng. Công việc chạy 40 phút mới nhận ra khoá đã hết hạn là phí 40 phút và nửa bản báo cáo.'),
    h('3. Tokens that expire', '3. Token có hạn'),
    chay({ id: '8-3-auth', tep: { 'token_auth.py': `
import httpx


class TokenAuth(httpx.Auth):
    """⟦puts the token into each request and gets a new one after a 401|||gắn token vào mỗi request, gặp 401 thì đi lấy token mới⟧"""

    requires_response_body = True

    def __init__(self, login_url: str, secret: str):
        self.login_url, self._secret, self._token = login_url, secret, ""

    def auth_flow(self, request):
        request.headers["Authorization"] = f"Bearer {self._token}"
        response = yield request                       # ⟦httpx sends it|||httpx gửi đi⟧
        if response.status_code == 401:
            answer = yield httpx.Request("POST", self.login_url,
                                         json={"secret": self._secret})
            answer.raise_for_status()
            self._token = answer.json()["token"]
            request.headers["Authorization"] = f"Bearer {self._token}"
            yield request                              # ⟦once more, not for ever|||thử lại đúng một lần⟧


def fake_server():
    state = {"token": 0, "log": []}

    def server(request: httpx.Request) -> httpx.Response:
        state["log"].append(request.url.path)
        if request.url.path == "/login":
            state["token"] += 1
            return httpx.Response(200, json={"token": f"t{state['token']}"})
        good = request.headers["authorization"] == f"Bearer t{state['token']}"
        return httpx.Response(200 if good and state["token"] else 401)

    return server, state


server, state = fake_server()
auth = TokenAuth("https://x.example/login", "s3cret")
with httpx.Client(transport=httpx.MockTransport(server), auth=auth,
                  base_url="https://x.example") as client:
    print(client.get("/orders").status_code, client.get("/orders").status_code)
    state["token"] += 1                                # ⟦the old token has expired|||token cũ đã hết hạn⟧
    print(client.get("/orders").status_code)
print(state["log"])
` }, lenh: 'python3 token_auth.py' }),
    p('`auth_flow` is a generator (Lesson 3.4) that talks with httpx: it yields a request and receives the answer. The rest of the program calls `client.get("/orders")` and never learns that there was a login in between. Tokens with a known lifetime are renewed a minute early, so that the 401 does not happen at all.', '`auth_flow` là một generator (Bài 3.4) trò chuyện với httpx: nó yield một request và nhận về câu trả lời. Phần còn lại của chương trình cứ gọi `client.get("/orders")` mà không hề biết ở giữa có một lần đăng nhập. Token biết trước hạn dùng thì nên làm mới sớm một phút, để khỏi gặp 401.'),
    h('4. Six ways to lose a key', '4. Sáu cách làm lộ khoá'),
    chay({ id: '8-3-lo', tep: { 'leaks.py': `
import httpx

KEY = "sk-very-secret"


def server(request):
    has_key = "authorization" in request.headers
    print("  sent to", request.url.host, "| key:", has_key)
    if request.url.path == "/old":
        place = {"Location": "https://other.example/new"}
        return httpx.Response(302, headers=place)
    return httpx.Response(500)


with httpx.Client(transport=httpx.MockTransport(server), follow_redirects=True,
                  headers={"Authorization": f"Bearer {KEY}"}) as client:
    print("redirect:")
    client.get("https://partner.example/old")
    print("hidden in repr:", KEY not in repr(client.headers))
    print("in the address:")
    try:
        client.get(f"https://partner.example/x?key={KEY}").raise_for_status()
    except httpx.HTTPStatusError as e:
        print(" ", str(e).split("\\n")[0])
` }, lenh: 'python3 leaks.py' }),
    ul(['httpx removes `Authorization` when a redirect leads to another computer, and it hides the header in `repr`. Your **own** header such as `X-API-Key` is not known to it and goes along. Therefore leave `follow_redirects` off for clients with a key.', 'httpx bỏ `Authorization` khi chuyển hướng sang máy khác, và giấu header đó trong `repr`. Còn header **riêng** như `X-API-Key` thì nó không biết và cứ gửi theo. Vì vậy client có khoá thì đừng bật `follow_redirects`.'],
      ['A key in the address (`?key=…`) stands in every error message, in every log on the way, in the history of the browser. If the partner allows nothing else, hide it in the log (Lesson 5.5).', 'Khoá nằm trong địa chỉ (`?key=…`) thì có mặt trong mọi lời báo lỗi, mọi log trên đường đi, cả lịch sử trình duyệt. Đối tác không cho cách nào khác thì hãy che nó trong log (Bài 5.5).'],
      ['One client per partner. A shared client with two keys sends one day the key of A to B.', 'Mỗi đối tác một client riêng. Một client dùng chung cho hai khoá thì có ngày gửi khoá của A cho B.'],
      ['`print(client.headers)` is harmless, `print(dict(client.headers))` is not.', '`print(client.headers)` thì vô hại, `print(dict(client.headers))` thì không.'],
      ['A key with a line break at its end (copied from a file) is refused by httpx, and the error text shows the whole key. Call `.strip()` when reading it.', 'Khoá dính ký tự xuống dòng (chép từ tệp) thì httpx từ chối gửi, và in cả khoá trong lời báo lỗi. Hãy `.strip()` lúc đọc.'],
      ['Recorded test data (“cassettes”) contain the headers of the real call. Remove them before the commit.', 'Dữ liệu test ghi lại từ lời gọi thật (“cassette”) có cả header. Hãy xoá trước khi commit.']),
    js(['`axios.create({ headers })`', '`httpx.Client(headers=…)`', ''], [['interceptor for the refresh', 'interceptor làm mới token'], '`httpx.Auth`', ''], ['`process.env.KEY`', '`os.environ["KEY"]`', ['At the start, in one place (5.4).', 'Lúc khởi động, ở một chỗ (5.4).']]),
    bay(['a client as a global variable', 'client làm biến toàn cục'], '`client = httpx.Client(headers={"Authorization": os.environ["KEY"]})` at the top of a module runs when it is **imported**: every test and even `--help` needs the key now. Create the client in `main` and hand it in.', '`client = httpx.Client(headers={"Authorization": os.environ["KEY"]})` ở đầu module sẽ chạy ngay lúc **import**: giờ thì test nào cũng cần khoá, tới `--help` cũng cần. Hãy tạo client trong `main` rồi đưa vào.'),
    kexau('An attacker with a stolen key looks exactly like you. How long until somebody notices, and what can he do by then? A key with all rights, valid for ever, used by five programs, is the jackpot: nobody dares to replace it.\nDefence: ask the partner for the smallest right (only reading, only this customer), one key per program, an expiry date in the calendar, and a written way of replacing it: create the new one, switch, watch for a day, delete the old one. Practise it once before you need it.', 'Kẻ cầm khoá ăn cắp trông y hệt bạn. Bao lâu thì có người nhận ra, và tới lúc đó hắn làm được gì? Một khoá có mọi quyền, không hết hạn, năm chương trình dùng chung là trúng số độc đắc: không ai dám thay nó.\nCách phòng: xin đối tác quyền nhỏ nhất (chỉ đọc, chỉ khách này), mỗi chương trình một khoá, ghi ngày hết hạn vào lịch, và có sẵn cách thay viết ra giấy: tạo khoá mới, chuyển sang, theo dõi một ngày, xoá khoá cũ. Hãy tập một lần trước khi phải làm thật.'),
  ],
  lab: { phut: 30, viec: [
    ['Write a context manager `connect(url, env)` (Lesson 5.2): it reads `PARTNER_KEY` from the dict `env`, builds the client, makes the test call `/private` and hands the client over with `yield`. Problems become a `ConfigError` with one of three sentences: `PARTNER_KEY is missing`, `PARTNER_KEY contains strange characters` or `PARTNER_KEY was refused (401)`.', 'Viết context manager `connect(url, env)` (Bài 5.2): đọc `PARTNER_KEY` từ dict `env`, dựng client, gọi thử `/private` rồi trao client ra bằng `yield`. Có vấn đề thì ném `ConfigError` với một trong ba câu: `PARTNER_KEY is missing`, `PARTNER_KEY contains strange characters` hoặc `PARTNER_KEY was refused (401)`.'],
    ['The key must not appear in any error message, not even in one of httpx. A line break at the end of the key (copied from a file) is removed. In case of an error the client is closed. (A plain function that returns a used client does not work: `with` refuses a client that has already made a call.)', 'Khoá không được xuất hiện trong bất kỳ lời báo lỗi nào, kể cả lời báo của httpx. Ký tự xuống dòng ở cuối khoá (chép từ tệp) thì bỏ đi. Có lỗi thì client phải được đóng. (Một hàm thường trả về client đã dùng thì không ổn: `with` từ chối client đã gọi một lần.)'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-3-lab', tep: { 'partner.py': DOI_TAC, 'connect.py': `
from collections.abc import Iterator, Mapping
from contextlib import contextmanager

import httpx


class ConfigError(Exception):
    pass


@contextmanager
def connect(url: str, env: Mapping[str, str]) -> Iterator[httpx.Client]:
    key = env.get("PARTNER_KEY", "").strip()
    if not key:
        raise ConfigError("PARTNER_KEY is missing")
    if not (key.isascii() and key.isprintable()):
        raise ConfigError("PARTNER_KEY contains strange characters")
    headers = {"Authorization": f"Bearer {key}"}
    with httpx.Client(base_url=url, timeout=5, headers=headers) as client:
        status = client.get("/private").status_code
        if status in (401, 403):
            raise ConfigError(f"PARTNER_KEY was refused ({status})")
        yield client


#---
if __name__ == "__main__":
    from partner import partner

    with partner() as url:
        for key in ("", "old-key", "demo\\nkey", "demo-key\\n"):
            try:
                with connect(url, {"PARTNER_KEY": key}) as client:
                    print("connected:", client.get("/private").json())
            except ConfigError as e:
                print("cannot start:", e)
` }, an: ['partner.py'], lenh: 'python3 connect.py' })] },
  tu: [['bearer token', 'Whoever carries it is let in.', 'Ai cầm nó thì được vào.'], ['`httpx.Auth`', 'A class that adds the proof to each request.', 'Lớp gắn bằng chứng vào mỗi request.'], ['rotation', 'Replacing a key regularly.', 'Thay khoá định kỳ.', 'xoay khoá'], ['least privilege', 'Only the rights that are needed.', 'Chỉ cấp đúng quyền cần dùng.', 'quyền tối thiểu']],
  chot: [['The key comes from the environment into one client, nowhere else.', 'Khoá đi từ biến môi trường vào đúng một client, không đi đâu khác.'], ['The first call of a run proves that the key works.', 'Lời gọi đầu tiên của mỗi lượt chứng minh khoá còn dùng được.'], ['Never a key in an address.', 'Đừng bao giờ để khoá trong địa chỉ.'], ['Small rights, own key per program, a tried way of replacing it.', 'Quyền nhỏ, mỗi chương trình một khoá, và cách thay đã tập thử.']],
  nguon: [['httpx: authentication', ['Own schemes with auth_flow.', 'Tự viết cách xác thực bằng auth_flow.'], 'https://www.python-httpx.org/advanced/authentication/'], ['OWASP Secrets Management', ['Storing, replacing, watching.', 'Cất giữ, thay thế, theo dõi.'], 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html']],
});

export default [B1, B2, B3];
