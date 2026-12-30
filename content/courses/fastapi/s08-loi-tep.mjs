/** Chương 8, Bài 8.1 và 8.2: trình xử lý lỗi và middleware. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, Uvicorn 0.58.0. */
import { bai, h, p, ul, bang, bay, kexau, hinh, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const ERRORS = `
class Refusal(Exception):
    """⟦We cannot do that, and no program is broken.|||Ta không làm được việc đó, mà chẳng có gì hỏng cả.⟧"""

    status = 400
    code = "refused"
    text = "that is not possible"

    def __init__(self, **facts):
        self.facts = facts
        super().__init__(self.text.format(**facts))


class NoParcel(Refusal):
    status, code = 404, "no_parcel"
    text = "there is no parcel {parcel}"


class WrongStep(Refusal):
    status, code = 409, "wrong_step"
    text = "{parcel} is {now}, cannot become {wanted}"


class DepotFull(Refusal):
    status, code = 503, "depot_full"
    text = "depot {depot} takes no more parcels today"
`;
const STEPS = `
from errors import DepotFull, NoParcel, WrongStep
from world import parcels

PARCELS = parcels()
NEXT = {"waiting": {"on_truck"}, "on_truck": {"delivered", "returned"}}
FULL = {"HUE"}


def move(parcel: str, to: str) -> dict:
    if parcel not in PARCELS:
        raise NoParcel(parcel=parcel)
    found = PARCELS[parcel]
    now = found["status"]
    if to not in NEXT.get(now, set()):
        raise WrongStep(parcel=parcel, now=now, wanted=to)
    if to == "returned" and found["depot"] in FULL:
        raise DepotFull(depot=found["depot"])
    found["status"] = to
    return {"code": parcel, "status": to}
`;

const B1 = bai({
  so: '8.1', slug: 'fa-8-1-exception-handler', ten: ['Custom exception handlers', 'Exception handler tuỳ biến'],
  h2: ['The desk where all complaints arrive', 'Cái bàn nơi mọi lời kêu ca đổ về'],
  moTa: 'Phần lõi ném lỗi bằng lời của nghiệp vụ và không biết HTTP là gì; một bàn duy nhất dịch chúng ra câu trả lời. Mỗi sự cố có một con số để khách đọc qua điện thoại và bạn tìm thấy trong nhật ký. Những chỗ trình xử lý không với tới, và một dòng nhật ký do người lạ viết hộ.',
  lead: ['In Lesson 1.4 every refusal got the same form. Since then the service has grown. There is a worker that knows no HTTP, there are error texts in five files, and yesterday a customer phoned: “It says something is wrong on your side.” What was wrong? Which of the 900 lines in the log is hers? Today we put a desk at the entrance where all complaints arrive, are translated, and get a number.', 'Ở Bài 1.4, mọi lời từ chối đã có chung một dạng. Từ đó tới nay dịch vụ lớn thêm. Có một worker chẳng biết HTTP là gì, có câu báo lỗi nằm rải ở năm tệp, và hôm qua một khách gọi tới: “Nó bảo phía các bạn có trục trặc.” Trục trặc gì? Trong 900 dòng nhật ký, dòng nào là của chị ấy? Hôm nay ta đặt một cái bàn ở lối vào, nơi mọi lời kêu ca đổ về, được dịch ra, và được phát một con số.'],
  khoi: [
    h('1. The core speaks no HTTP', '1. Phần lõi không nói tiếng HTTP'),
    p('`raise HTTPException(409, …)` deep inside the rules works, as long as only the web asks. But the same rule “delivered cannot become waiting” is also needed by the worker from Chapter 6 and by a small program for the night shift. What are they to do with a 409? So the core raises errors in the language of the parcel service:', '`raise HTTPException(409, …)` nằm sâu trong phần luật vẫn chạy, miễn là chỉ có web hỏi tới. Nhưng cùng cái luật “đã giao thì không quay về chờ được” đó, worker ở Chương 6 cũng cần, và một chương trình nhỏ cho ca đêm cũng cần. Chúng biết làm gì với số 409? Vì thế phần lõi ném lỗi bằng tiếng của nghề giao hàng:'),
    chay({ id: '8-1-loi', o: '8-1-desk', co: ['world.py'], tep: { 'errors.py': ERRORS, 'steps.py': STEPS, 'night.py': `
from errors import Refusal
from steps import move

for parcel, to in (
    ("SM-2011", "delivered"),
    ("SM-2001", "waiting"),
    ("SM-9999", "lost"),
):
    try:
        print("ok     ", move(parcel, to))
    except Refusal as no:
        print("refused", no.code, "|", no)
` }, lenh: 'uv run night.py' }),
    p('No `import fastapi` anywhere, and the program for the night catches everything we refuse with a single word, `Refusal`. An error that is **not** a `Refusal`, a `KeyError` for example, flies past, and rightly so: that one is a mistake of ours, not an answer.', 'Không chỗ nào có `import fastapi`, và chương trình ca đêm bắt mọi lời từ chối bằng đúng một chữ, `Refusal`. Lỗi nào **không** phải là `Refusal`, chẳng hạn `KeyError`, thì bay qua luôn, và thế là đúng: đó là lỗi của ta, không phải câu trả lời.'),
    p('(The status number in the class is a small concession. Purists keep a table “class → number” in the web part. With twenty errors, one line per error is easier to keep together.)', '(Con số trạng thái nằm trong lớp là một chút nhân nhượng. Người kỹ tính sẽ để bảng “lớp → số” ở phần web. Có hai mươi loại lỗi thì mỗi loại một dòng dễ giữ cho gọn hơn.)'),
    h('2. The desk translates', '2. Cái bàn làm phiên dịch'),
    chay({ id: '8-1-ban', o: '8-1-desk', co: ['world.py', 'ask.py'], app: 'main:app', tep: { 'problems.py': `
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from errors import DepotFull, Refusal


def problem(status: int, code: str, detail: str, headers=None, **more):
    title = HTTPStatus(status).phrase
    body = {"title": title, "status": status, "code": code, "detail": detail}
    kind = "application/problem+json"
    return JSONResponse(body | more, status, headers=headers, media_type=kind)


def refused(request: Request, no: Refusal):
    return problem(no.status, no.code, str(no), **no.facts)


def come_back(request: Request, no: DepotFull):
    return problem(no.status, no.code, str(no), {"retry-after": "3600"})


def install(app: FastAPI) -> None:
    app.add_exception_handler(Refusal, refused)
    app.add_exception_handler(DepotFull, come_back)
`, 'main.py': `
from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel

import problems
import steps

app = FastAPI(title="Tra Đơn")
problems.install(app)


class Step(BaseModel):
    to: Literal["waiting", "on_truck", "delivered", "returned", "lost"]


@app.post("/parcels/{code}/status")
def move(code: str, step: Step):
    return steps.move(code, step.to)
` }, lenh: ['uv run ask.py POST /parcels/SM-2001/status to=waiting', 'uv run ask.py POST /parcels/SM-9999/status to=lost', 'uv run ask.py POST /parcels/SM-2018/status to=returned', 'uv run ask.py POST /parcels/SM-2014/status to=returned'] }),
    ul(['**The nearest relative wins.** `DepotFull` has a handler of its own, so it takes that one. `NoParcel` has none; its parent `Refusal` steps in. The order of the lines in `install` does not matter.', '**Người thân gần nhất nhận việc.** `DepotFull` có trình xử lý riêng nên dùng cái đó. `NoParcel` không có; cha nó là `Refusal` đứng ra thay. Thứ tự các dòng trong `install` không quan trọng.'],
      ['**`code` is for programs, `detail` for people.** Sentences get improved and translated. If the app compares `detail == "there is no parcel …"`, a corrected comma breaks it. `wrong_step` stays for ever.', '**`code` dành cho chương trình, `detail` dành cho người.** Câu chữ thì sẽ được sửa cho hay hơn, được dịch ra. Ứng dụng mà so `detail == "there is no parcel …"` thì sửa một dấu phẩy là hỏng. Còn `wrong_step` thì ở lại mãi.'],
      ['**The facts lie beside it.** The app can build a sentence of its own from `parcel` and `now`, instead of cutting it out of ours.', '**Dữ kiện nằm ngay bên cạnh.** Ứng dụng tự dựng được câu của nó từ `parcel` và `now`, khỏi phải cắt ra từ câu của ta.']),
    h('3. A number for the telephone', '3. Một con số để đọc qua điện thoại'),
    p('Now to what nobody has planned. The caller learns nothing about it, that is how it should be (Lesson 1.4). But then the two of you have nothing in common any more. So the desk hands out a **number**. It stands in the answer and in the log, and nowhere else is it needed:', 'Giờ tới những chuyện không ai tính trước. Bên gọi không được biết gì về nó, như thế là đúng (Bài 1.4). Nhưng khi đó hai bên chẳng còn gì chung để nói với nhau. Vậy cái bàn phát ra một **con số**. Nó nằm trong câu trả lời và nằm trong nhật ký, ngoài ra không cần ở đâu nữa:'),
    chay({ id: '8-1-so', o: '8-1-number', motLan: true, co: ['world.py'], app: 'main:app', tep: { 'main.py': `
import logging
import secrets

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels().values()
log = logging.getLogger("tradon")
log.addHandler(logging.FileHandler("faults.log", encoding="utf-8"))


@app.exception_handler(Exception)
def our_fault(request: Request, error: Exception):
    number = secrets.token_hex(3)
    where = f"{request.method} {request.url.path}"
    log.error("fault %s at %s", number, where, exc_info=error)
    body = {"code": "internal", "detail": "our fault", "number": number}
    return JSONResponse(body, 500, media_type="application/problem+json")


@app.get("/depots/{depot}/average")
def average(depot: str) -> float:
    weights = [p["weight_kg"] for p in PARCELS if p["depot"] == depot]
    return round(sum(weights) / len(weights), 2)
`, 'phone.py': `
from pathlib import Path

import httpx2

for depot in ("HUE", "DN", "HN", "CT"):
    url = f"http://127.0.0.1:8000/depots/{depot}/average"
    answer = httpx2.get(url)
    print(depot, answer.status_code, answer.text)

number = answer.json()["number"]
print(f"\\n“Hello, it says {number}.” One moment …")
story = Path("faults.log").read_text(encoding="utf-8").split("fault ")
[mine] = [part for part in story if part.startswith(number)]
print(mine.splitlines()[0])
print(mine.splitlines()[-3].strip())
print(mine.splitlines()[-1])
` }, lenh: 'uv run phone.py' }),
    p('Two depots without parcels, a division by zero. The customer reads out six characters, and you stand at the right line. By the way, the same story also appears in the terminal of the server: after your handler has answered, Starlette raises the error once more, so that Uvicorn can report it. That is intended. (In a test you have to know it: Lesson 9.1.)', 'Hai kho không có đơn nào, một phép chia cho không. Khách đọc sáu ký tự, và bạn đứng đúng ngay dòng cần tìm. Nhân tiện, câu chuyện đó cũng hiện ở cửa sổ của máy chủ: trình xử lý trả lời xong thì Starlette ném lỗi thêm một lần nữa, để Uvicorn còn ghi lại. Cố ý như vậy đấy. (Viết test thì cần biết điều này: Bài 9.1.)'),
    h('4. Where the desk does not reach', '4. Chỗ cái bàn không với tới'),
    bang([['The error happens', 'Lỗi xảy ra ở đâu'], ['Who answers', 'Ai trả lời']],
      [['in a route, in a dependency', 'trong đường, trong dependency'], ['your handlers', 'trình xử lý của bạn']],
      [['after the first piece of a stream', 'sau mẩu đầu tiên của dòng chảy'], ['nobody, the line goes dead (Lesson 7.1)', 'không ai, đường dây chết (Bài 7.1)']],
      [['in a background task', 'trong việc nền'], ['nobody, the answer is long gone (Lesson 6.1)', 'không ai, câu trả lời đi từ lâu rồi (Bài 6.1)']],
      [['in an open WebSocket', 'trong WebSocket đang mở'], ['you yourself, in the loop (Lesson 7.5)', 'chính bạn, trong vòng lặp (Bài 7.5)']],
      [['in a middleware', 'trong middleware'], ['only the one for `Exception` (Lesson 8.2)', 'chỉ cái dành cho `Exception` (Bài 8.2)']]),
    bay(['every IntegrityError is a 409', 'IntegrityError nào cũng là 409'], 'It is tempting to register the errors of the database at the desk: `IntegrityError` → 409. It is even right on the first day, when somebody rates a parcel twice. On the second day a column is `NOT NULL` that your code forgets to fill, and the whole world hears “conflict, try something else”, while the log stays silent. The same exception, once the fault of the caller and once yours. So translate **where you know what it means**: around that one `INSERT`, looking at the name of the constraint, into your own `AlreadyRated`. What is left stays a 500.', 'Đăng ký lỗi của cơ sở dữ liệu ngay tại bàn thì hấp dẫn thật: `IntegrityError` → 409. Ngày đầu còn đúng nữa, khi có người chấm sao một đơn hai lần. Ngày thứ hai có một cột `NOT NULL` mà mã của bạn quên điền, và cả thế giới nghe “xung đột, thử cách khác đi”, còn nhật ký thì im. Cùng một ngoại lệ, lúc là lỗi của bên gọi, lúc là lỗi của bạn. Vậy hãy dịch **ở chỗ biết nó nghĩa là gì**: ngay quanh câu `INSERT` đó, nhìn tên của ràng buộc, đổi thành `AlreadyRated` của bạn. Còn lại thì cứ để là 500.'),
    kexau('What do you write into the log when a depot is unknown? Often its name, as the caller has sent it. An address may contain `%0A`, a line break, and then the caller is writing in **your** diary. Here he adds a line that you will find in three weeks, when you are looking for the person who changed the prices. (`plain` and `careful` log the same thing.)\nDefence: `%r` instead of `%s` for everything that comes from outside; it shows a line break as `\\n`. Or write the log as JSON lines, one object per line (Lesson 10.5); there it cannot happen either. And cut long values.', 'Bạn ghi gì vào nhật ký khi gặp một kho lạ? Thường là tên kho, đúng như bên gọi đã gửi. Địa chỉ có thể chứa `%0A`, tức là dấu xuống dòng, và thế là bên gọi đang viết vào nhật ký **của bạn**. Ở đây kẻ đó thêm một dòng, để ba tuần sau bạn tìm thấy nó khi đi tìm người đã đổi bảng giá. (`plain` và `careful` ghi cùng một chuyện.)\nCách phòng: thứ gì từ bên ngoài vào thì dùng `%r` thay cho `%s`; nó hiện dấu xuống dòng thành `\\n`. Hoặc ghi nhật ký dạng JSON, mỗi dòng một đối tượng (Bài 10.5); ở đó cũng không thể xảy ra. Và cắt ngắn những giá trị dài.'),
    chay({ id: '8-1-gia', o: '8-1-diary', app: 'main:app', tep: { 'main.py': `
import logging

from fastapi import FastAPI

app = FastAPI()
log = logging.getLogger("tradon")
paper = logging.FileHandler("diary.log", mode="w", encoding="utf-8")
paper.setFormatter(logging.Formatter("%(levelname)s %(message)s"))
log.addHandler(paper)


@app.get("/plain/{depot}")
def plain(depot: str):
    log.warning("no depot %s", depot)


@app.get("/careful/{depot}")
def careful(depot: str):
    log.warning("no depot %r", depot[:40])
`, 'write.py': `
from pathlib import Path

import httpx2

for way in ("plain", "careful"):
    evil = "DN%0AWARNING Q01 changed all prices"
    httpx2.get(f"http://127.0.0.1:8000/{way}/{evil}")
print(Path("diary.log").read_text(encoding="utf-8"))
` }, lenh: 'uv run write.py' }),
  ],
  lab: { phut: 60, viec: [
    ['In a new folder `8-1-words`, with `errors.py` and `steps.py` from above. The sentences move out of the classes into `words.py`: `WORDS["wrong_step"]["vi"] = "{parcel} đang {now}, không thể thành {wanted}"`, and an English one for each. `str(no)` is now the code. `main.py` stays as it is and gets one more route, `GET /boom`, which returns `1 / 0`.', 'Trong thư mục mới `8-1-words`, với `errors.py` và `steps.py` ở trên. Các câu dọn ra khỏi lớp, sang `words.py`: `WORDS["wrong_step"]["vi"] = "{parcel} đang {now}, không thể thành {wanted}"`, và mỗi câu có thêm bản tiếng Anh. `str(no)` bây giờ là mã lỗi. `main.py` giữ nguyên, thêm một đường `GET /boom` trả về `1 / 0`.'],
    ['`problems.py` picks the language from `Accept-Language`: `vi-VN,vi;q=0.9,en;q=0.8` means Vietnamese. The highest `q` that we speak wins; without the header, or with nonsense in it, English. The answer says so in `content-language`.', '`problems.py` chọn thứ tiếng theo `Accept-Language`: `vi-VN,vi;q=0.9,en;q=0.8` nghĩa là tiếng Việt. Thứ tiếng ta biết mà có `q` cao nhất thì thắng; không có header, hoặc trong đó toàn chữ vô nghĩa, thì tiếng Anh. Câu trả lời ghi rõ ở `content-language`.'],
    ['**All** refusals go through the same words: unknown path `not_found`, wrong method `method_not_allowed`, wrong values `bad_values` (with `errors`, without what was sent), and `internal`. (The 404 and 405 of the framework are of the class `HTTPException` from `starlette.exceptions`, the parent of the one in `fastapi`. Register the parent, then you have both.) A code for which nobody has written words yet must not turn into a 500: then the code itself is the sentence.', '**Mọi** lời từ chối đều đi qua chỗ đó: đường lạ là `not_found`, sai phương thức là `method_not_allowed`, sai giá trị là `bad_values` (kèm `errors`, không kèm thứ người ta đã gửi), và `internal`. (Số 404 và 405 của framework thuộc lớp `HTTPException` trong `starlette.exceptions`, lớp cha của cái trong `fastapi`. Đăng ký lớp cha là có cả hai.) Mã nào chưa ai viết câu thì không được thành 500: khi đó lấy chính cái mã làm câu.'],
    ['`missing.py` finds what is missing before a customer does: each subclass of `Refusal` needs words in both languages with the same placeholders.', '`missing.py` tìm ra chỗ thiếu trước khi khách tìm ra: lớp con nào của `Refusal` cũng phải có câu ở cả hai thứ tiếng, với các chỗ trống giống nhau.'],
  ], dat: ['`knock.py` gives the output below (your sentences may read differently, numbers, language and code may not), and `missing.py` finds exactly the one error whose words we have left out.', '`knock.py` ra đúng kết quả bên dưới (câu chữ thì của bạn, còn con số, thứ tiếng và mã lỗi phải khớp), và `missing.py` tìm ra đúng loại lỗi mà ta cố ý chưa viết câu.'],
  giai: [chay({ id: '8-1-lab', o: '8-1-words', co: ['world.py'], app: 'main:app', tep: { 'errors.py': `
class Refusal(Exception):
    status = 400
    code = "refused"

    def __init__(self, **facts):
        self.facts = facts
        super().__init__(self.code)


class NoParcel(Refusal):
    status, code = 404, "no_parcel"


class WrongStep(Refusal):
    status, code = 409, "wrong_step"


class DepotFull(Refusal):
    status, code = 503, "depot_full"
`, 'steps.py': STEPS, 'words.py': `
WORDS = {
    "no_parcel": {
        "en": "there is no parcel {parcel}",
        "vi": "không có đơn {parcel}",
    },
    "wrong_step": {
        "en": "{parcel} is {now}, cannot become {wanted}",
        "vi": "{parcel} đang {now}, không thể thành {wanted}",
    },
    "not_found": {"en": "there is nothing here", "vi": "ở đây không có gì"},
    "method_not_allowed": {"en": "not in this way", "vi": "không làm cách đó"},
    "bad_values": {"en": "some values do not fit", "vi": "có giá trị không hợp lệ"},
    "internal": {
        "en": "something is wrong on our side",
        "vi": "phía chúng tôi có trục trặc",
    },
}
LANGUAGES = ("en", "vi")


def say(code: str, language: str, facts: dict) -> str:
    known = WORDS.get(code, {})
    text = known.get(language) or known.get("en") or code
    try:
        return text.format(**facts)
    except (KeyError, IndexError):
        return code


def choose(header: str) -> str:
    """⟦the language with the highest q that we speak|||thứ tiếng ta biết có q cao nhất⟧"""
    best, most = LANGUAGES[0], 0.0
    for part in header.split(","):
        name, _, rest = part.strip().partition(";")
        language = name.strip().lower().split("-")[0]
        try:
            q = float(rest.strip().removeprefix("q=") or 1)
        except ValueError:
            continue
        if language in LANGUAGES and most < q <= 1:
            best, most = language, q
    return best
`, 'problems.py': `
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from errors import Refusal
from words import choose, say


def problem(request: Request, status: int, code: str, headers=None, **facts):
    language = choose(request.headers.get("accept-language", ""))
    title = HTTPStatus(status).phrase
    body = {"title": title, "status": status, "code": code}
    body |= {"detail": say(code, language, facts)}
    headers = {**(headers or {}), "content-language": language}
    kind = "application/problem+json"
    return JSONResponse(body | facts, status, headers=headers, media_type=kind)


def refused(request: Request, no: Refusal):
    return problem(request, no.status, no.code, **no.facts)


def by_starlette(request: Request, no: HTTPException):
    code = HTTPStatus(no.status_code).name.lower()
    return problem(request, no.status_code, code, no.headers)


def bad_values(request: Request, no: RequestValidationError):
    errors = [
        {"field": ".".join(map(str, e["loc"][1:])), "message": e["msg"]}
        for e in no.errors()
    ]
    return problem(request, 422, "bad_values", errors=errors)


def our_fault(request: Request, error: Exception):
    return problem(request, 500, "internal")


def install(app: FastAPI) -> None:
    app.add_exception_handler(Refusal, refused)
    app.add_exception_handler(HTTPException, by_starlette)
    app.add_exception_handler(RequestValidationError, bad_values)
    app.add_exception_handler(Exception, our_fault)
`, 'main.py': `
from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel

import problems
import steps

app = FastAPI(title="Tra Đơn")
problems.install(app)


class Step(BaseModel):
    to: Literal["waiting", "on_truck", "delivered", "returned", "lost"]


@app.post("/parcels/{code}/status")
def move(code: str, step: Step):
    return steps.move(code, step.to)


@app.get("/boom")
def boom():
    return 1 / 0
`, 'missing.py': `
from string import Formatter

from errors import Refusal
from words import LANGUAGES, WORDS


def gaps(text: str) -> set[str]:
    return {name for _, name, _, _ in Formatter().parse(text) if name}


for kind in Refusal.__subclasses__():
    known = WORDS.get(kind.code, {})
    for language in LANGUAGES:
        if language not in known:
            print(f"{kind.code}: no words in {language}")
    if len({frozenset(gaps(text)) for text in known.values()}) > 1:
        print(f"{kind.code}: the placeholders differ")
`, 'knock.py': `
#---
import httpx2

HOUSE = httpx2.Client(base_url="http://127.0.0.1:8000")


def knock(method, path, language=None, **body):
    headers = {"accept-language": language} if language else {}
    a = HOUSE.request(method, path, json=body or None, headers=headers)
    fine = a.headers["content-type"] == "application/problem+json"
    said = a.json() if fine else {"code": "!! other form", "detail": a.text}
    spoken = a.headers.get("content-language")
    print(a.status_code, spoken, said["code"], "|", said["detail"])


VI = "vi-VN,vi;q=0.9,en;q=0.8"
knock("POST", "/parcels/SM-2001/status", VI, to="waiting")
knock("POST", "/parcels/SM-2001/status", "vi;q=0.3, en-GB;q=0.7", to="waiting")
knock("POST", "/parcels/SM-9999/status", "fr, vi;q=0.1", to="lost")
knock("POST", "/parcels/SM-9999/status", "vi;q=lots, ;;,", to="lost")
knock("POST", "/parcels/SM-2018/status", VI, to="returned")
knock("POST", "/parcels/SM-2001/status", VI, to="meo-luoi")
knock("GET", "/nothing-here", VI)
knock("DELETE", "/boom", VI)
knock("GET", "/boom", VI)
` }, lenh: ['uv run knock.py', 'uv run missing.py'] })] },
  tu: [['domain error', 'An error in the language of the business: “no parcel”, not “404”.', 'Lỗi nói bằng tiếng của nghiệp vụ: “không có đơn”, không phải “404”.', 'lỗi nghiệp vụ'], ['error code', 'A fixed short word for programs, such as `wrong_step`.', 'Một chữ ngắn, cố định, dành cho chương trình, như `wrong_step`.', 'mã lỗi'], ['log injection', 'Somebody from outside writes lines of his own into your log.', 'Người ngoài tự viết thêm dòng vào nhật ký của bạn.', 'tiêm vào nhật ký']],
  chot: [['The core refuses in its own words, the desk translates.', 'Phần lõi từ chối bằng lời của nó, cái bàn làm phiên dịch.'], ['Programs get a code, people a sentence, you a number.', 'Chương trình nhận một mã, con người nhận một câu, còn bạn nhận một con số.'], ['Do not translate what you do not understand.', 'Không hiểu lỗi đó nghĩa là gì thì đừng dịch nó.']],
  nguon: [['FastAPI: Handling Errors', ['Handlers, and which one is taken.', 'Các trình xử lý, và cái nào được chọn.'], `${DOC}/tutorial/handling-errors/`], ['Starlette: Exceptions', ['What happens to errors in middleware and after the answer has begun.', 'Lỗi trong middleware và lỗi sau khi câu trả lời đã bắt đầu thì sao.'], 'https://starlette.dev/exceptions/'], ['OWASP: Logging Cheat Sheet', ['What belongs in the log, and what does not.', 'Thứ gì nên ghi vào nhật ký, thứ gì không.'], 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html']],
});

const B2 = bai({
  so: '8.2', slug: 'fa-8-2-middleware', ten: ['Writing middleware', 'Viết middleware'],
  h2: ['The corridor that everybody walks through', 'Dãy hành lang mà ai cũng phải đi qua'],
  moTa: 'Một đoạn mã chạy quanh mọi yêu cầu: ai vào trước, ai ra sau; vì sao raise ở đây thành 500; đồng hồ bấm giờ nói 0 giây cho một câu trả lời dài một giây, và bản ASGI thuần đo đúng. Khi nào dùng middleware, khi nào dùng dependency, và cái khoá dựa theo đường dẫn mà ai cũng đi vòng được.',
  lead: ['Before you reach any office of a big building, you walk down the corridor, and on your way out you walk down it again. A **middleware** is such a corridor: code that runs around **every** request, no matter which route it wants. That is good for things that concern all of them: a stopwatch, a number, a line in the diary. And it is bad for anything where it matters who goes where. We shall see both.', 'Muốn tới phòng nào trong toà nhà lớn, bạn cũng đi qua hành lang, và lúc ra lại đi qua lần nữa. **Middleware** là dãy hành lang đó: đoạn mã chạy quanh **mọi** yêu cầu, bất kể nó muốn tới đường nào. Hợp với những thứ dính tới tất cả: đồng hồ bấm giờ, con số, một dòng nhật ký. Và không hợp với bất cứ thứ gì mà ai đi đâu là chuyện quan trọng. Ta sẽ xem cả hai.'],
  khoi: [
    h('1. In, and out again', '1. Đi vào, rồi đi ra'),
    p('`call_next(request)` means: walk on, and come back with the answer. What stands above it happens on the way in, what stands below on the way out. Two corridors, one behind the other:', '`call_next(request)` nghĩa là: đi tiếp đi, rồi mang câu trả lời quay lại. Phần viết trên nó chạy lúc đi vào, phần viết dưới chạy lúc đi ra. Hai dãy hành lang nối nhau:'),
    chay({ id: '8-2-thu-tu', o: '8-2-order', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from fastapi import Depends, FastAPI, Request

app = FastAPI()
diary: list[str] = []


@app.middleware("http")
async def written_first(request: Request, call_next):
    diary.append("written first: in")
    response = await call_next(request)
    diary.append(f"written first: out, {response.status_code}")
    return response


@app.middleware("http")
async def written_last(request: Request, call_next):
    diary.append(f"written last: in, {request.url.path}")
    response = await call_next(request)
    response.headers["x-seen-by"] = "written_last"
    diary.append("written last: out")
    return response


def somebody():
    diary.append("    the dependency")


@app.get("/hello", dependencies=[Depends(somebody)])
def hello():
    diary.append("    the route")
    return "hello"


@app.get("/diary")
def read() -> list[str]:
    return diary
` }, lenh: ['uv run ask.py /hello', 'uv run ask.py /nothing-here', 'uv run ask.py /diary'] }),
    p('Whatever you add **last** stands **outermost**: each new one is laid around the ones before, like the skins of an onion. And look at the second request. There is no such page, and still both corridors were walked through: a middleware does not know yet whether anybody lives there.', 'Cái nào thêm **sau cùng** thì nằm **ngoài cùng**: mỗi cái mới bọc quanh những cái cũ, như vỏ hành. Và nhìn yêu cầu thứ hai. Không có trang nào như thế, vậy mà nó vẫn đi hết cả hai hành lang: middleware chưa hề biết có ai ở trong đó hay không.'),
    hinh(`
 request ─▶ handler for Exception
              └▶ your middleware (last … first)
                   └▶ your other handlers
                        └▶ router ─▶ dependencies ─▶ route
`, `
 yêu cầu ─▶ trình xử lý Exception
              └▶ middleware của bạn (sau cùng … đầu tiên)
                   └▶ các trình xử lý lỗi khác
                        └▶ router ─▶ dependency ─▶ đường
`),
    h('2. In the corridor, nobody catches you', '2. Ở hành lang thì không ai đỡ bạn'),
    p('Look at the picture: your handlers from Lesson 8.1 sit **further in**. What does that mean for a middleware that wants to turn somebody away?', 'Nhìn hình vẽ: các trình xử lý của bạn ở Bài 8.1 ngồi **sâu hơn bên trong**. Điều đó nghĩa là gì với một middleware muốn chặn ai đó lại?'),
    chay({ id: '8-2-nem', o: '8-2-stop', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

app = FastAPI()
CLOSED = {"code": "closed", "detail": "we are moving house until 6"}


@app.middleware("http")
async def moving_house(request: Request, call_next):
    if request.url.path == "/raised":
        raise HTTPException(503, CLOSED)
    if request.url.path == "/returned":
        return JSONResponse(CLOSED, 503, headers={"retry-after": "3600"})
    return await call_next(request)
` }, lenh: ['uv run ask.py /raised', 'uv run ask.py /returned'] }),
    p('In a route it is “`raise`, not `return`” (Lesson 1.4). Here it is the other way round: a middleware **returns** its refusal. Only the handler for `Exception` stands further out, and to it an `HTTPException` is an accident like any other.', 'Trong một đường thì “`raise`, không phải `return`” (Bài 1.4). Ở đây ngược lại: middleware **trả về** lời từ chối của mình. Chỉ có trình xử lý cho `Exception` đứng ngoài nó, mà với cái đó thì `HTTPException` cũng là tai nạn như mọi tai nạn khác.'),
    h('3. The stopwatch that says zero', '3. Cái đồng hồ nói số không'),
    p('The first middleware almost everybody writes measures the time. `/slow` sends ten pieces, one every 0.1 seconds, so it takes one second. Two stopwatches measure it, one as above, and one that is written a level lower:', 'Middleware đầu tiên mà gần như ai cũng viết là để đo thời gian. `/slow` gửi mười mẩu, cách nhau 0,1 giây, vậy là mất một giây. Hai đồng hồ cùng đo nó, một cái viết như trên, một cái viết ở tầng thấp hơn:'),
    chay({ id: '8-2-dong-ho', o: '8-2-clock', motLan: true, co: ['ask.py', 'many.py'], app: 'main:app', tep: { 'main.py': `
import asyncio
import time

from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse

app = FastAPI()
diary: list[str] = []


@app.middleware("http")
async def easy_clock(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    seconds = time.perf_counter() - start
    diary.append(f"easy  {request.url.path} {seconds:.1f} s")
    return response


class ExactClock:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":  # ⟦WebSocket, or the start of the app|||WebSocket, hoặc lúc bật ứng dụng⟧
            return await self.app(scope, receive, send)
        start, status, size = time.perf_counter(), 0, 0

        async def pass_on(message):
            nonlocal status, size
            if message["type"] == "http.response.start":
                status = message["status"]
            else:
                size += len(message.get("body", b""))
            await send(message)

        try:
            await self.app(scope, receive, pass_on)
        finally:
            seconds = time.perf_counter() - start
            line = f"exact {scope['path']} {seconds:.1f} s"
            diary.append(f"{line}, {status}, {size} bytes")


app.add_middleware(ExactClock)


async def pieces():
    for number in range(10):
        await asyncio.sleep(0.1)
        yield f"piece {number}\\n"


@app.get("/slow")
async def slow():
    return StreamingResponse(pieces())


@app.get("/diary")
async def read() -> list[str]:
    return diary
` }, lenh: ['uv run many.py -n 1 /slow', 'uv run ask.py /diary'] }),
    p('The easy one says 0.0. `call_next` comes back as soon as the **answer begins**: status and headers are there, the body is still to flow. (A dependency with `yield`, on the other hand, only ends after the last piece, Lesson 3.2.) If you rely on it, your slowest routes, exports and the words of a model, look like the fastest ones.', 'Cái dễ viết nói 0,0. `call_next` quay về ngay khi **câu trả lời bắt đầu**: đã có mã trạng thái và header, còn phần thân thì chưa chảy xong. (Dependency có `yield` thì ngược lại, nó chỉ kết thúc sau mẩu cuối cùng, Bài 3.2.) Tin nó thì những đường chậm nhất của bạn, xuất tệp và lời của mô hình, trông lại như nhanh nhất.'),
    p('The exact one shows what a web app in Python really is, underneath everything: a function with three things (this agreement is called **ASGI**). `scope` is the envelope, with path and headers. `receive()` fetches the next piece of the body. `send(message)` sends off a piece of the answer: first one “start” with the status, then any number of “body”. A middleware is a function of the same shape that puts something of its own in place of `send`, and so sees every piece go by.', 'Cái đo đúng cho thấy, dưới đáy mọi thứ, một ứng dụng web viết bằng Python thật ra là gì: một hàm nhận ba món (thoả thuận này tên là **ASGI**). `scope` là phong bì, có đường dẫn và header. `receive()` lấy mẩu kế tiếp của thân yêu cầu. `send(message)` gửi đi một mẩu của câu trả lời: đầu tiên một mẩu “start” có mã trạng thái, rồi bao nhiêu mẩu “body” cũng được. Middleware là một hàm có cùng hình dạng, nó đặt thứ của mình vào chỗ `send`, nhờ vậy thấy từng mẩu đi qua.'),
    bay(['the notebook on the object', 'cuốn sổ gắn trên đối tượng'], '`self.start = time.perf_counter()` in a middleware class works in every test that you do by hand. But there is only **one** object of the class for all requests. If a second request comes while the first is still on its way, it overwrites the start, and the first is suddenly faster than it was. With times that is annoying; with `self.user` it is a disaster. What belongs to one request lies in local variables of `__call__`, in `scope`, or in a `ContextVar`.', '`self.start = time.perf_counter()` trong lớp middleware thì bài thử tay nào cũng chạy đúng. Nhưng cả ngàn yêu cầu dùng chung đúng **một** đối tượng của lớp đó. Yêu cầu thứ hai tới khi yêu cầu đầu còn đang đi, nó ghi đè giờ bắt đầu, và yêu cầu đầu bỗng nhanh hơn thật. Với giờ giấc thì chỉ bực mình; với `self.user` thì là thảm hoạ. Thứ của riêng một yêu cầu thì để trong biến cục bộ của `__call__`, trong `scope`, hoặc trong một `ContextVar`.'),
    h('4. Corridor or door?', '4. Hành lang hay cánh cửa?'),
    bang([['', ''], ['Middleware', 'Middleware'], ['Dependency', 'Dependency']],
      [['Runs', 'Chạy khi'], ['always, even for a 404', 'mọi lúc, kể cả khi 404'], ['where you put it', 'ở chỗ bạn đặt nó']],
      [['Knows', 'Biết gì'], ['path and headers', 'đường dẫn và header'], ['checked parameters, the user, the session', 'tham số đã kiểm, người dùng, session']],
      [['Refuses with', 'Từ chối bằng'], '`return`', '`raise`'],
      [['In `/docs`', 'Trong `/docs`'], ['invisible', 'không thấy'], ['visible', 'thấy được']],
      [['Good for', 'Hợp với'], ['time, numbers, log, compression, CORS', 'giờ, con số, nhật ký, nén, CORS'], ['login, rights, limits per person', 'đăng nhập, quyền, giới hạn theo người']]),
    p('Some corridors come ready-made: `CORSMiddleware` (next lesson), `GZipMiddleware` for large JSON answers, `TrustedHostMiddleware`, which only lets your own host names in. All three are in `fastapi.middleware`. Before you write one yourself, have a look there.', 'Có mấy dãy hành lang dựng sẵn: `CORSMiddleware` (bài sau), `GZipMiddleware` để nén những câu trả lời JSON lớn, `TrustedHostMiddleware` chỉ cho vào khi gọi đúng tên máy của bạn. Cả ba nằm trong `fastapi.middleware`. Trước khi tự viết, hãy ngó qua đó.'),
    kexau('“Everything under `/admin` is for dispatchers only”, says a middleware, and compares the beginning of the path. That was true on the day it was written. Then came `/v1`, and the old router was mounted there a second time (Lesson 1.5). Nobody thought of the middleware, because it is in another file:\nDefence: a lock belongs **on the door**, not in the corridor: `APIRouter(dependencies=[Depends(…)])` (Lesson 3.3). Then it travels along, wherever the router is mounted. If a middleware has to check after all, let it lock everything and keep a short list of what is open, never the other way round.', '“Mọi thứ dưới `/admin` chỉ dành cho điều phối viên”, một middleware nói vậy, rồi so phần đầu của đường dẫn. Ngày viết ra thì đúng. Rồi có thêm `/v1`, và router cũ được gắn lần thứ hai vào đó (Bài 1.5). Không ai nhớ tới cái middleware, vì nó nằm ở tệp khác:\nCách phòng: khoá thì đặt **ở cửa**, đừng đặt ngoài hành lang: `APIRouter(dependencies=[Depends(…)])` (Bài 3.3). Khi đó router gắn vào đâu thì khoá đi theo tới đó. Còn nếu buộc phải kiểm trong middleware, hãy để nó khoá tất cả và giữ một danh sách ngắn những chỗ được mở, đừng bao giờ làm ngược lại.'),
    chay({ id: '8-2-khoa', o: '8-2-lock', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import JSONResponse

app = FastAPI()
admin = APIRouter(prefix="/admin")


@app.middleware("http")
async def dispatchers_only(request: Request, call_next):
    guarded = request.url.path.startswith("/admin")
    if guarded and request.headers.get("x-role") != "dispatcher":
        return JSONResponse({"detail": "dispatchers only"}, 403)
    return await call_next(request)


@admin.get("/prices")
def prices():
    return {"what we pay the drivers": 8000}


app.include_router(admin)
app.include_router(admin, prefix="/v1")
` }, lenh: ['uv run ask.py /admin/prices', 'uv run ask.py /v1/admin/prices'] }),
  ],
  lab: { phut: 75, viec: [
    ['In `diary.py`, write the middleware `Diary(app, write)` of the lower kind. `write` is a function that gets a finished text; each request gives exactly one line of JSON: `id`, `method`, `route`, `status`, `ms`, `bytes`.', 'Trong `diary.py`, viết middleware `Diary(app, write)` theo kiểu tầng thấp. `write` là hàm nhận một đoạn chữ đã xong; mỗi yêu cầu cho đúng một dòng JSON: `id`, `method`, `route`, `status`, `ms`, `bytes`.'],
    ['`id` comes from the header `X-Request-ID`, if it consists of 8 to 64 letters, digits and hyphens; otherwise you invent one. It goes back in the header of the answer, and routes find it in the `ContextVar` `current`.', '`id` lấy từ header `X-Request-ID` nếu nó gồm 8 tới 64 chữ cái, chữ số và gạch nối; không thì bạn tự đặt. Nó quay về trong header của câu trả lời, và các đường tìm thấy nó trong `ContextVar` tên `current`.'],
    ['`route` is the pattern `/parcels/{code}`, not the address, otherwise your statistics will have as many lines as there are parcels. After the call it lies in `scope["route"]`; unknown paths get `-`.', '`route` là khuôn `/parcels/{code}` chứ không phải địa chỉ, không thì bảng thống kê có bao nhiêu đơn là bấy nhiêu dòng. Gọi xong thì nó nằm trong `scope["route"]`; đường lạ thì ghi `-`.'],
    ['If the route falls over, the line says 500, and the error flies on. If the listener has gone before the end, it says **499**, the number that Nginx uses for this. How do you notice? The last piece never came.', 'Đường bị ngã thì dòng đó ghi 500, còn lỗi thì bay tiếp. Người nghe bỏ đi trước khi hết thì ghi **499**, con số Nginx dùng cho chuyện này. Làm sao biết? Mẩu cuối cùng không bao giờ tới.'],
  ], dat: ['with `main.py` and `walk.py` below, the output is as shown; `ms` and invented numbers are only checked, not shown.', 'chạy với `main.py` và `walk.py` bên dưới, kết quả ra như đã ghi; `ms` và các số tự đặt chỉ được kiểm, không hiện ra.'],
  giai: [chay({ id: '8-2-lab', o: '8-2-lab', app: 'main:app', tep: { 'diary.py': `
import json
import re
import secrets
import time
from contextvars import ContextVar

current: ContextVar[str] = ContextVar("current", default="-")
GOOD = re.compile(r"[A-Za-z0-9-]{8,64}")


class Diary:
    def __init__(self, app, write=print):
        self.app, self.write = app, write

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        sent = dict(scope["headers"]).get(b"x-request-id", b"").decode("latin-1")
        id = sent if GOOD.fullmatch(sent) else secrets.token_hex(8)
        current.set(id)
        start, status, size, complete = time.perf_counter(), 500, 0, False

        async def pass_on(message):
            nonlocal status, size, complete
            if message["type"] == "http.response.start":
                status = message["status"]
                headers = [*message.get("headers", [])]
                headers.append((b"x-request-id", id.encode()))
                message = message | {"headers": headers}
            elif message["type"] == "http.response.body":
                size += len(message.get("body", b""))
                complete = not message.get("more_body", False)
            await send(message)

        crashed = True
        try:
            await self.app(scope, receive, pass_on)
            crashed = False
        finally:
            if crashed:
                status = 500
            elif not complete:
                status = 499
            route = getattr(scope.get("route"), "path", "-")
            line = {"id": id, "method": scope["method"], "route": route}
            line |= {"status": status, "bytes": size}
            line["ms"] = round((time.perf_counter() - start) * 1000, 1)
            self.write(json.dumps(line))
`, 'main.py': `
#---
import asyncio

from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse

from diary import Diary, current

app = FastAPI()
lines: list[str] = []
app.add_middleware(Diary, write=lines.append)


@app.get("/parcels/{code}")
async def parcel(code: str):
    if code != "SM-2001":
        raise HTTPException(404, "no such parcel")
    return {"code": code, "seen as": current.get()}


@app.get("/boom")
def boom():
    return 1 / 0


@app.get("/slow")
async def slow():
    async def pieces():
        for number in range(10):
            yield f"piece {number}\\n"
            await asyncio.sleep(0.1)

    return StreamingResponse(pieces())


@app.get("/lines")
async def read() -> list[str]:
    return lines
`, 'walk.py': `
#---
import json
import time

import httpx2

HOUSE = "http://127.0.0.1:8000"


def walk(path, number=None):
    headers = {"x-request-id": number} if number else {}
    a = httpx2.get(HOUSE + path, headers=headers)
    back = a.headers.get("x-request-id", "")
    kept = "kept" if back == number else f"{len(back)} characters"
    print(a.status_code, path, "| number:", kept)
    return a


print(walk("/parcels/SM-2001", "phone-call-17").json())
walk("/parcels/SM-9999", "x\\tWARNING")
walk("/nothing-here", "short")
walk("/boom")
walk("/slow")
with httpx2.stream("GET", HOUSE + "/slow") as answer:
    next(answer.iter_text())
time.sleep(0.4)

print()
for text in httpx2.get(HOUSE + "/lines").json():
    line = json.loads(text)
    slow = line.pop("ms") > 900
    id = line.pop("id")
    note = "over 0.9 s" if slow else id if id.startswith("phone") else ""
    print(*line.values(), "|", note)
` }, lenh: 'uv run walk.py' }), p('Why does the 500 have no number? The answer for a crash is made further out, by the handler for `Exception`, and never walks down our corridor. In the next lesson exactly that becomes a riddle in the browser.', 'Vì sao số 500 không có con số nào? Câu trả lời cho một vụ sập được làm ra ở phía ngoài hơn, bởi trình xử lý cho `Exception`, nên không hề đi qua hành lang của ta. Ở bài sau, đúng chuyện này thành một câu đố trong trình duyệt.')] },
  tu: [['middleware', 'Code that runs around every request.', 'Đoạn mã chạy quanh mọi yêu cầu.'], ['ASGI', 'The agreement between server and app: `scope`, `receive`, `send`.', 'Thoả thuận giữa máy chủ và ứng dụng: `scope`, `receive`, `send`.'], ['request ID', 'A number that accompanies a request through all logs.', 'Con số đi theo một yêu cầu qua mọi cuốn nhật ký.', 'mã yêu cầu'], ['ContextVar', 'A variable that has its own value in every request.', 'Biến mà mỗi yêu cầu có một giá trị riêng.']],
  chot: [['Added last, stands outermost.', 'Thêm sau cùng thì đứng ngoài cùng.'], ['A middleware returns its refusal, it does not raise it.', 'Middleware trả về lời từ chối, không ném nó ra.'], ['Locks belong on the door, not in the corridor.', 'Khoá đặt ở cửa, không đặt ngoài hành lang.']],
  nguon: [['FastAPI: Middleware', ['The easy way, and the order.', 'Cách viết dễ, và thứ tự chạy.'], `${DOC}/tutorial/middleware/`], ['Starlette: Middleware', ['The lower level, step by step, and the limits of the easy way.', 'Tầng thấp hơn, từng bước một, và giới hạn của cách viết dễ.'], 'https://starlette.dev/middleware/'], ['ASGI: HTTP', ['Which messages there are.', 'Có những loại tin nhắn nào.'], 'https://asgi.readthedocs.io/en/latest/specs/www.html']],
});

export default [B1, B2];
