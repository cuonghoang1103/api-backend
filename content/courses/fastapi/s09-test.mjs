/** Chương 9, Bài 9.1 và 9.2: TestClient, test bất đồng bộ. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, httpx2 2.18.2, pytest 9.2.0, anyio 4.16.0. */
import { bai, h, p, ul, bang, bay, kexau, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const BEP = `
from fastapi import FastAPI, HTTPException

from world import parcels

app = FastAPI()
PARCELS = parcels()


@app.get("/parcels/{code}")
def look(code: str):
    if code not in PARCELS:
        raise HTTPException(404, "no such parcel")
    return PARCELS[code]


@app.post("/parcels/{code}/cancel")
def cancel(code: str):
    parcel = look(code)
    if parcel["status"] != "waiting":
        raise HTTPException(409, f"already {parcel['status']}")
    parcel["status"] = "cancelled"
    return parcel


@app.get("/waiting/{depot}")
def waiting(depot: str) -> int:
    ours = (p for p in PARCELS.values() if p["depot"] == depot)
    return sum(p["status"] == "waiting" for p in ours)
`;

const B1 = bai({
  so: '9.1', slug: 'fa-9-1-testclient', ten: ['TestClient basics', 'TestClient căn bản'],
  h2: ['Trying the kitchen before the shop opens', 'Nếm thử trong bếp trước khi mở quán'],
  moTa: 'Gửi yêu cầu tới ứng dụng mà không mở cổng. Hai test đều đúng nhưng đổi thứ tự là đỏ: vì sao, và fixture chữa thế nào. Test xanh mà không kiểm gì. Một test đi hết mọi đường trong /docs để tìm cánh cửa quên khoá, và bài tập bắt tám bản hỏng.',
  lead: ['Before a restaurant opens, the cook tastes the soup in the kitchen. He does not need a waiter, a table or a street door for that. So far you have opened the shop for every check: start the server, second terminal, `ask.py`, look with your own eyes. Today the checks move into the kitchen. They take milliseconds, and they are done again every time, even on the evening when you are tired.', 'Trước giờ mở quán, đầu bếp nếm nồi canh ngay trong bếp. Để làm việc đó, ông không cần người chạy bàn, không cần bàn ghế, cũng chẳng cần mở cửa ra phố. Tới giờ, lần kiểm nào bạn cũng phải mở quán: bật máy chủ, cửa sổ lệnh thứ hai, `ask.py`, rồi nhìn bằng mắt. Hôm nay việc kiểm dọn vào trong bếp. Mỗi lần mất vài mili giây, và lần nào cũng được làm lại, kể cả tối hôm bạn mệt.'],
  khoi: [
    h('1. No port, no second terminal', '1. Không cổng, không cửa sổ lệnh thứ hai'),
    p('A test is a function whose name begins with `test_`, and in it stands what must be true, with `assert`. (New to pytest? [Python 7.1](/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban).) `TestClient` takes your `app` and calls it directly, as Uvicorn would, only without a network:', 'Test là một hàm có tên bắt đầu bằng `test_`, bên trong ghi điều gì phải đúng, bằng chữ `assert`. (Chưa quen pytest? Xem [Python 7.1](/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban).) `TestClient` cầm `app` của bạn và gọi thẳng vào nó, y như Uvicorn làm, chỉ là không qua mạng:'),
    chay({ id: '9-1-bep', o: '9-1-kitchen', co: ['world.py'], tep: { 'main.py': BEP, 'test_cancel.py': `
from fastapi.testclient import TestClient

from main import app

house = TestClient(app)


def test_a_waiting_parcel_can_be_cancelled():
    answer = house.post("/parcels/SM-2016/cancel")
    assert answer.status_code == 200
    assert answer.json()["status"] == "cancelled"
    # ⟦and it is not only said, it is done|||và không chỉ nói suông, việc đã làm thật⟧
    assert house.get("/parcels/SM-2016").json()["status"] == "cancelled"


def test_a_delivered_parcel_stays_delivered():
    answer = house.post("/parcels/SM-2001/cancel")
    assert answer.status_code == 409
    assert house.get("/parcels/SM-2001").json()["status"] == "delivered"


def test_an_unknown_parcel():
    assert house.post("/parcels/SM-9999/cancel").status_code == 404
` }, lenh: 'uv run pytest -q' }),
    p('pytest looks for files named `test_*.py`, runs each function, and prints a dot for each one that is fine. Look at the second test: it does not stop at the 409. It also asks whether the parcel was **left alone**. A refusal that does the thing anyway is one of the nastiest mistakes there are, and the number alone would never show it.', 'pytest tìm các tệp tên `test_*.py`, chạy từng hàm, và in một dấu chấm cho mỗi hàm ổn. Nhìn test thứ hai: nó không dừng ở số 409. Nó hỏi thêm xem đơn hàng có được **để yên** không. Từ chối ngoài miệng mà việc thì vẫn làm là một trong những lỗi khó chịu nhất, và chỉ nhìn con số thì không bao giờ thấy.'),
    h('2. Green alone, red together', '2. Chạy riêng thì xanh, chạy chung thì đỏ'),
    p('One more file. It counts the waiting parcels in Hue; there are two in the data. The same test, run once with the others and once alone:', 'Thêm một tệp nữa. Nó đếm số đơn đang chờ ở Huế; trong dữ liệu có hai đơn. Vẫn là test đó, một lần chạy cùng các test khác, một lần chạy một mình:'),
    chay({ id: '9-1-chung', o: '9-1-kitchen', co: ['world.py'], tep: { 'test_waiting.py': `
from fastapi.testclient import TestClient

from main import app

house = TestClient(app)


def test_two_parcels_wait_in_hue():
    assert house.get("/waiting/HUE").json() == 2
` }, lenh: ['uv run pytest -q --tb=line', 'uv run pytest -q test_waiting.py'] }),
    p('Nothing is wrong with the API. `SM-2016` is one of the two in Hue, `test_cancel.py` ran first and cancelled it, and both files use the same `PARCELS`. The cook has tasted from the pot and not topped it up. Such tests are the reason why people say “run it again, it is sometimes red”. The cure: every test gets **a fresh pot**. In pytest this is a **fixture**, and in a file called `conftest.py` it is there for all tests of the folder:', 'API chẳng có gì sai. `SM-2016` là một trong hai đơn ở Huế, `test_cancel.py` chạy trước và huỷ nó, mà cả hai tệp dùng chung một `PARCELS`. Đầu bếp nếm xong mà không châm lại nồi. Chính những test như vậy khiến người ta hay nói “chạy lại đi, thỉnh thoảng nó đỏ”. Cách chữa: test nào cũng được **một nồi mới**. Trong pytest, thứ đó tên là **fixture**, đặt trong tệp `conftest.py` thì mọi test trong thư mục đều dùng được:'),
    chay({ id: '9-1-moi', o: '9-1-kitchen', co: ['world.py'], tep: { 'conftest.py': `
import pytest
from fastapi.testclient import TestClient

import main
from world import parcels


@pytest.fixture
def house():
    main.PARCELS.clear()
    main.PARCELS.update(parcels())
    with TestClient(main.app) as client:
        yield client
`, 'test_cancel.py': `
def test_a_waiting_parcel_can_be_cancelled(house):
    answer = house.post("/parcels/SM-2016/cancel")
    assert answer.status_code == 200
    assert answer.json()["status"] == "cancelled"
    assert house.get("/parcels/SM-2016").json()["status"] == "cancelled"


def test_a_delivered_parcel_stays_delivered(house):
    answer = house.post("/parcels/SM-2001/cancel")
    assert answer.status_code == 409
    assert house.get("/parcels/SM-2001").json()["status"] == "delivered"


def test_an_unknown_parcel(house):
    assert house.post("/parcels/SM-9999/cancel").status_code == 404
`, 'test_waiting.py': `
def test_two_parcels_wait_in_hue(house):
    assert house.get("/waiting/HUE").json() == 2
` }, lenh: 'uv run pytest -q' }),
    p('A test asks for the fixture by writing its name as a parameter, the same idea as `Depends`. Everything before `yield` happens before the test, everything after it afterwards. With a database there is a more elegant way of topping up the pot: Lesson 9.3.', 'Test xin fixture bằng cách viết tên nó làm tham số, cùng một ý với `Depends`. Mọi thứ trước `yield` xảy ra trước test, mọi thứ sau `yield` xảy ra sau test. Có cơ sở dữ liệu thì có cách châm lại nồi khéo hơn: Bài 9.3.'),
    h('3. Two surprises', '3. Hai chuyện bất ngờ'),
    chay({ id: '9-1-la', o: '9-1-surprise', tep: { 'main.py': `
from contextlib import asynccontextmanager

from fastapi import FastAPI

prices: dict[str, int] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    prices["small"] = 22000  # ⟦in real life: read from the database|||ngoài đời: đọc từ cơ sở dữ liệu⟧
    yield


app = FastAPI(lifespan=lifespan)


@app.get("/prices")
def read() -> dict[str, int]:
    return prices


@app.get("/boom")
def boom():
    return 1 / 0
`, 'test_surprise.py': `
from fastapi.testclient import TestClient

from main import app


def test_prices_without_with():
    assert TestClient(app).get("/prices").json() == {"small": 22000}


def test_prices_with_with():
    with TestClient(app) as house:
        assert house.get("/prices").json() == {"small": 22000}


def test_crash():
    assert TestClient(app).get("/boom").status_code == 500


def test_crash_as_the_customer_sees_it():
    house = TestClient(app, raise_server_exceptions=False)
    assert house.get("/boom").status_code == 500
` }, lenh: 'uv run pytest -q --tb=line' }),
    ul(['**Without `with`, nobody starts the app.** The `lifespan` (Lesson 3.4) runs when the `with` block begins and ends. If you leave it out, connections, prices and models are missing, and the error looks like a mistake in your route.', '**Không có `with` thì không ai khởi động ứng dụng.** `lifespan` (Bài 3.4) chạy khi khối `with` bắt đầu và kết thúc. Bỏ nó đi thì kết nối, bảng giá, mô hình đều thiếu, và lỗi trông như lỗi trong đường của bạn.'],
      ['**A crash comes out in the test itself.** `TestClient` passes the original exception on, so that you see the right line at once instead of a bare 500. If you want to test what the customer sees, say so: `raise_server_exceptions=False`.', '**Sự cố bung ra ngay trong test.** `TestClient` ném tiếp đúng ngoại lệ gốc, để bạn thấy ngay dòng sai chứ không phải một số 500 trơ trọi. Muốn thử cái mà khách nhìn thấy thì nói rõ: `raise_server_exceptions=False`.']),
    bay(['the test that cannot turn red', 'cái test không đỏ được'], '`assert answer.status_code == 200` and nothing else: that is true for the parcel of a stranger, for an empty list and for yesterday’s price. Write the test, and then **break the code on purpose** once: turn a `<` round, delete a line. If the test stays green, it is a decoration. This takes ten seconds, and it is the only proof that a test works.', '`assert answer.status_code == 200` rồi thôi: câu đó đúng cả với đơn của người lạ, với danh sách rỗng, với giá của hôm qua. Viết test xong, hãy **cố ý làm hỏng mã** một lần: lật ngược một dấu `<`, xoá một dòng. Test vẫn xanh thì nó chỉ là đồ trang trí. Việc này mất mười giây, và là bằng chứng duy nhất rằng cái test có tác dụng.'),
    kexau('In Lesson 3.3 you put a lock on the router. In three months somebody adds a route in a hurry, past the router, straight on `app`. No test of yours knows this route, so all of them stay green. The attacker, on the other hand, reads `/openapi.json` and tries every door in it.\nDefence: do the same, only earlier. The test below goes through the same list and knocks at **every** door without a key. What may be open stands in a short list. A new route is locked, or it is in that list, or the test is red. Two kinds of door are missing from the description, and you have to write their tests by hand: routes with `include_in_schema=False`, and WebSockets (Lesson 7.5).', 'Ở Bài 3.3 bạn đã khoá cả router. Ba tháng nữa có người vội, thêm một đường không qua router mà gắn thẳng vào `app`. Không test nào của bạn biết tới đường đó, nên tất cả vẫn xanh. Còn kẻ xấu thì đọc `/openapi.json` rồi thử từng cánh cửa trong đó.\nCách phòng: làm y như hắn, chỉ là sớm hơn. Test bên dưới đi qua đúng danh sách đó và gõ **mọi** cánh cửa mà không cầm chìa khoá. Cửa nào được mở thì ghi trong một danh sách ngắn. Đường mới thì hoặc có khoá, hoặc nằm trong danh sách, hoặc test đỏ. Có hai loại cửa không nằm trong bản mô tả, bạn phải tự viết test riêng: đường khai `include_in_schema=False`, và WebSocket (Bài 7.5).'),
    chay({ id: '9-1-cua', o: '9-1-doors', tep: { 'main.py': `
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException


def staff(x_key: Annotated[str, Header()] = "") -> None:
    if x_key != "pretend-key":
        raise HTTPException(401, "who are you?")


app = FastAPI()
desk = APIRouter(prefix="/desk", dependencies=[Depends(staff)])


@app.get("/health")
def health():
    return "fine"


@desk.get("/parcels/{code}")
def look(code: str):
    return code


app.include_router(desk)


@app.delete("/desk/parcels/{code}")
def quickly_added_on_friday(code: str):
    return f"{code} is gone"
`, 'test_doors.py': `
import re

import pytest
from fastapi.testclient import TestClient

from main import app

OPEN = {"GET /health"}
DOORS = [
    f"{method.upper()} {path}"
    for path, methods in app.openapi()["paths"].items()
    for method in methods
]


@pytest.mark.parametrize("door", DOORS)
def test_no_key_no_entry(door):
    method, path = door.split()
    path = re.sub(r"{.*?}", "x", path)
    answer = TestClient(app).request(method, path)
    assert (answer.status_code == 401) != (door in OPEN)
` }, lenh: 'uv run pytest -q --tb=line' }),
  ],
  lab: { phut: 60, viec: [
    ['In a new folder, `main.py` below gives a price. Its rules: up to 2 kg it costs 22,000; every **started** kilogram beyond that 4,000 more; `express` makes it one and a half times as much and takes 1 day instead of 3. The weight is above 0 and at most 30, otherwise 422; an unknown depot is a 404.', 'Trong thư mục mới, `main.py` bên dưới báo giá. Luật của nó: tới 2 kg là 22.000; mỗi kilogram **bắt đầu** vượt quá thì thêm 4.000; `express` thì giá gấp rưỡi và mất 1 ngày thay vì 3. Cân nặng phải trên 0 và nhiều nhất 30, sai thì 422; kho lạ thì 404.'],
    ['Write `test_price.py`. Use `@pytest.mark.parametrize` for the table of prices ([Python 7.3](/courses/python/learn?lessonSlug=py-7-3-parametrize)): one line per case, one test function.', 'Viết `test_price.py`. Dùng `@pytest.mark.parametrize` cho bảng giá ([Python 7.3](/courses/python/learn?lessonSlug=py-7-3-parametrize)): mỗi trường hợp một dòng, chỉ một hàm test.'],
    ['Think about where mistakes live: at the edges. 2 kg and a little more than 2 kg, 30 and a little more, exactly 0.', 'Nghĩ xem lỗi hay nằm ở đâu: ở mép. Đúng 2 kg và hơn 2 kg một chút, đúng 30 và hơn một chút, đúng số 0.'],
    ['Only then start `broken.py`. With the ready-made `breaker.py` it breaks `main.py` in eight ways, one after the other, and runs your tests each time; your file itself is not changed. Write down how many were noticed **at the first try**.', 'Xong rồi mới chạy `broken.py`. Nhờ `breaker.py` cho sẵn, nó làm hỏng `main.py` theo tám cách, từng cách một, và mỗi lần đều chạy test của bạn; bản thân tệp của bạn không bị sửa. Ghi lại xem **lần đầu** bắt được mấy cái.'],
  ], dat: ['the right version is green and all eight broken ones are noticed.', 'bản đúng thì xanh, và cả tám bản hỏng đều bị phát hiện.'],
  giai: [chay({ id: '9-1-lab', o: '9-1-price', co: ['breaker.py'], tep: { 'main.py': `
#---
import math

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()
DEPOTS = {"HN", "HUE", "SG"}


class Question(BaseModel):
    weight_kg: float = Field(gt=0, le=30)
    depot: str
    express: bool = False


@app.post("/price")
def price(question: Question):
    if question.depot not in DEPOTS:
        raise HTTPException(404, "no such depot")
    fee = 22_000 + 4_000 * max(0, math.ceil(question.weight_kg - 2))
    if question.express:
        return {"fee": fee * 3 // 2, "days": 1}
    return {"fee": fee, "days": 3}
`, 'broken.py': `
#---
from breaker import run

run("main.py", [
    ("0 kg is let in", "gt=0", "ge=0"),
    ("30 kg is refused", "le=30", "lt=30"),
    ("31 kg is let in", "le=30", "le=31"),
    ("only full kilograms count", "math.ceil", "math.floor"),
    ("the first 3 kg are included", "weight_kg - 2", "weight_kg - 3"),
    ("express costs the same", "fee * 3 // 2", "fee"),
    ("express takes 3 days", '"days": 1', '"days": 3'),
    ("an unknown depot gets a price", "not in DEPOTS", "in {None}"),
])
`, 'test_price.py': `
import pytest
from fastapi.testclient import TestClient

from main import app

house = TestClient(app)


def ask(weight_kg, depot="HUE", **more):
    body = {"weight_kg": weight_kg, "depot": depot} | more
    return house.post("/price", json=body)


@pytest.mark.parametrize(
    ("weight_kg", "fee"),
    [(0.1, 22_000), (2, 22_000), (2.1, 26_000), (3, 26_000), (30, 134_000)],
)
def test_price_list(weight_kg, fee):
    assert ask(weight_kg).json() == {"fee": fee, "days": 3}
    fast = ask(weight_kg, express=True).json()
    assert fast == {"fee": fee * 1.5, "days": 1}


@pytest.mark.parametrize("weight_kg", [0, -1, 30.1, "heavy"])
def test_impossible_weights(weight_kg):
    assert ask(weight_kg).status_code == 422


def test_unknown_depot():
    assert ask(1, depot="MOON").status_code == 404
` }, lenh: 'uv run broken.py' })] },
  tu: [['TestClient', 'Calls the app directly, without a network.', 'Gọi thẳng vào ứng dụng, không qua mạng.'], ['fixture', 'What a test finds prepared, and what is cleared away afterwards.', 'Thứ được dọn sẵn cho test, và được cất đi sau đó.', 'phần chuẩn bị sẵn'], ['conftest.py', 'The file whose fixtures all tests of the folder may use.', 'Tệp chứa các fixture mà mọi test trong thư mục đều dùng được.'], ['assertion', 'A sentence that must be true, otherwise the test is red.', 'Một câu phải đúng, sai thì test đỏ.', 'khẳng định']],
  chot: [['Each test starts with a fresh pot.', 'Test nào cũng bắt đầu với một nồi mới.'], ['After a refusal, also check that nothing has happened.', 'Sau một lời từ chối, kiểm thêm rằng không có gì đã xảy ra.'], ['A test you have never seen red proves nothing.', 'Test chưa từng thấy đỏ thì chưa chứng minh được gì.']],
  nguon: [['FastAPI: Testing', ['The first steps, from the source.', 'Những bước đầu, từ trang gốc.'], `${DOC}/tutorial/testing/`], ['Starlette: Test Client', ['All settings, also for WebSockets.', 'Mọi cài đặt, có cả cho WebSocket.'], 'https://starlette.dev/testclient/'], ['Testing 1.4', ['Where to look for edges, more thoroughly.', 'Tìm mép ở đâu, kỹ hơn.'], '/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan']],
});

const CUA = `
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException

free = {"tomorrow morning": 1}
taken: list[str] = []


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("the shop opens")
    yield


app = FastAPI(lifespan=lifespan)


@app.post("/slots/{slot}/book")
async def book(slot: str, name: str):
    if free[slot] == 0:
        raise HTTPException(409, "somebody was faster")
    await asyncio.sleep(0.01)  # ⟦in the place of a database|||đóng vai cơ sở dữ liệu⟧
    free[slot] -= 1
    taken.append(name)
    return taken
`;

const BAN = (dau, giua) => `
import asyncio
import secrets
from typing import Annotated

from fastapi import Depends, FastAPI, Form, HTTPException
from fastapi.security import OAuth2PasswordBearer

app = FastAPI()
sessions: dict[str, str] = {}  # access token → person
refreshers: dict[str, str] = {}  # refresh token → person
Token = Annotated[str, Depends(OAuth2PasswordBearer("token"))]


async def database() -> None:
    await asyncio.sleep(0.01)


def tickets(who: str) -> dict[str, str]:
    access, refresh = secrets.token_hex(16), secrets.token_hex(16)
    sessions[access], refreshers[refresh] = who, who
    return {"access_token": access, "refresh_token": refresh}


@app.post("/token")
async def log_in(
    username: Annotated[str, Form()], password: Annotated[str, Form()]
):
    if password != f"pretend-{username}":
        raise HTTPException(401, "wrong name or password")
    return tickets(username)


@app.get("/me")
async def me(token: Token):
    if token not in sessions:
        raise HTTPException(401, "please log in")
    return {"id": sessions[token]}


@app.post("/refresh")
async def refresh(refresh_token: Annotated[str, Form()]):${dau}


@app.post("/logout", status_code=204)
async def log_out(token: Token):
    ${giua}
`;
const TOT = BAN(`
    who = refreshers.pop(refresh_token, None)  # look and take in one step
    await database()
    if who is None:
        raise HTTPException(401, "this ticket has been used")
    return tickets(who)`, 'sessions.pop(token, None)');
const XAU = BAN(`
    if refresh_token not in refreshers:
        raise HTTPException(401, "this ticket has been used")
    await database()
    who = refreshers.pop(refresh_token, "C01")
    return tickets(who)`, 'await database()');

const B2 = bai({
  so: '9.2', slug: 'fa-9-2-async-client', ten: ['httpx.AsyncClient for async endpoint tests', 'httpx.AsyncClient để test endpoint bất đồng bộ'],
  h2: ['Two hands on the same door handle', 'Hai bàn tay trên cùng một nắm cửa'],
  moTa: 'Khi nào cần test async: khi chính bài test phải await, hoặc cần nhiều người cùng lúc. Một chỗ trống bán cho hai người: test thường xanh, test async đỏ. ASGITransport không khởi động ứng dụng. Đăng nhập, dùng, làm mới, đăng xuất trong một câu chuyện, và phiếu làm mới chỉ được dùng một lần.',
  lead: ['“One slot is left for tomorrow morning.” Your test books it, then tries again and gets a refusal. Green, everything fine. On the first busy evening the slot is sold twice. The test was not wrong, it was only **alone**: it always waited for one answer before it asked the next question. Real people do not do that. Today your tests learn to grab with several hands at once.', '“Sáng mai còn đúng một suất.” Test của bạn đặt suất đó, thử lại lần nữa và bị từ chối. Xanh, mọi thứ ổn. Buổi tối đông khách đầu tiên, suất đó bán cho hai người. Test không sai, nó chỉ **có một mình**: lúc nào nó cũng chờ xong câu trả lời rồi mới hỏi câu kế tiếp. Người thật thì không làm vậy. Hôm nay test của bạn học cách thò nhiều bàn tay ra cùng một lúc.'],
  khoi: [
    h('1. One after the other, and both at once', '1. Lần lượt từng người, và cả hai cùng lúc'),
    p('`TestClient` is a normal, waiting client: it is enough for nine out of ten tests, also for `async def` routes. You need an async test in two cases: the test itself has to `await` something, or several requests are to be on their way **at the same time**. For that, `AsyncClient` gets an `ASGITransport`, which again calls the app without a network:', '`TestClient` là một client bình thường, hỏi xong thì chờ: đủ dùng cho chín phần mười số test, kể cả với đường viết bằng `async def`. Bạn cần test async trong hai trường hợp: chính bài test phải `await` một thứ gì đó, hoặc cần nhiều yêu cầu **cùng lúc** đang trên đường. Khi đó đưa cho `AsyncClient` một `ASGITransport`, thứ này cũng gọi thẳng vào ứng dụng, không qua mạng:'),
    chay({ id: '9-2-hai', o: '9-2-slot', tep: { 'main.py': CUA, 'test_slot.py': `
import asyncio

import httpx2
import pytest
from fastapi.testclient import TestClient

import main

BOOK = "/slots/tomorrow morning/book"


@pytest.fixture(autouse=True)
def one_slot_left():
    main.free["tomorrow morning"] = 1
    main.taken.clear()


@pytest.fixture
def anyio_backend():
    return "asyncio"


def test_one_after_the_other():
    house = TestClient(main.app)
    codes = [house.post(BOOK, params={"name": n}).status_code for n in ("An", "Bo")]
    assert codes == [200, 409]


@pytest.mark.anyio
async def test_both_at_once():
    way = httpx2.ASGITransport(main.app)
    async with httpx2.AsyncClient(transport=way, base_url="http://test") as house:
        asked = [house.post(BOOK, params={"name": n}) for n in ("An", "Bo")]
        codes = [answer.status_code for answer in await asyncio.gather(*asked)]
    assert sorted(codes) == [200, 409]
` }, lenh: 'uv run pytest -q --tb=line' }),
    p('The first is green, the second red: `[200, 200]`, one slot, two happy customers. Both have looked at the `1` before either of them has taken it away (Lesson 4.5). Now the mistake can be seen as often as you like, at your desk, in a hundredth of a second. That is the whole point of such a test: first it shows the mistake, then it guards the repair.', 'Test đầu xanh, test sau đỏ: `[200, 200]`, một suất mà hai khách cùng vui. Cả hai đều nhìn thấy số `1` trước khi có ai kịp lấy nó đi (Bài 4.5). Giờ bạn xem lại cái lỗi được bao nhiêu lần tuỳ thích, ngay tại bàn, trong một phần trăm giây. Ý nghĩa của loại test này nằm ở đó: trước hết nó cho thấy lỗi, sau đó nó canh giữ chỗ đã sửa.'),
    ul(['**`@pytest.mark.anyio`** tells pytest: please run this function in an event loop. The plugin comes with FastAPI (package `anyio`), nothing to install. Without the mark, pytest 9 says “async def functions are not natively supported” and the test is red. In older versions it was only **skipped**, with a warning nobody read.', '**`@pytest.mark.anyio`** nói với pytest: xin chạy hàm này trong một event loop. Plugin này đi kèm FastAPI (gói `anyio`), không phải cài gì. Thiếu dấu này thì pytest 9 báo “async def functions are not natively supported” và test đỏ. Ở các bản cũ, test chỉ bị **bỏ qua**, kèm một cảnh báo chẳng ai đọc.'],
      ['**`anyio_backend`** says: only with asyncio. Without this fixture the plugin would also like to try `trio`, another library that we do not have.', '**`anyio_backend`** nói: chỉ chạy với asyncio thôi. Không có fixture này thì plugin còn muốn thử cả `trio`, một thư viện khác mà ta không cài.'],
      ['**pytest-asyncio** is the other widespread plugin (`@pytest.mark.asyncio`). You will meet it in many projects. Take one of the two, not both.', '**pytest-asyncio** là plugin phổ biến còn lại (`@pytest.mark.asyncio`). Bạn sẽ gặp nó trong nhiều dự án. Chọn một trong hai, đừng dùng cả hai.'],
      ['**`base_url`** has to be there, but it can be anything. Nobody goes to that address.', '**`base_url`** thì phải có, nhưng ghi gì cũng được. Chẳng ai đi tới địa chỉ đó cả.']),
    h('2. Who opens the shop?', '2. Ai mở cửa hàng?'),
    p('In Lesson 9.1 the `with` started the app. `ASGITransport` does **not** do that, with or without `async with`. You see it only when something is missing. So start it yourself, in the fixture:', 'Ở Bài 9.1, chữ `with` khởi động ứng dụng. `ASGITransport` thì **không**, có `async with` hay không cũng vậy. Phải tới lúc thiếu một thứ gì đó bạn mới biết. Vậy hãy tự khởi động nó, trong fixture:'),
    chay({ id: '9-2-mo', o: '9-2-slot', tep: { 'opening.py': `
import asyncio

import httpx2

from main import app


async def story():
    way = httpx2.ASGITransport(app)
    print("-- only the client")
    async with httpx2.AsyncClient(transport=way, base_url="http://test") as house:
        print((await house.get("/docs")).status_code)
    print("-- opened by hand")
    async with (
        app.router.lifespan_context(app),
        httpx2.AsyncClient(transport=way, base_url="http://test") as house,
    ):
        print((await house.get("/docs")).status_code)


asyncio.run(story())
` }, lenh: 'uv run opening.py' }),
    p('`app.router.lifespan_context` is your own `lifespan` function. When you start for real, Uvicorn only sends the app the message “start up”; the router (it comes from Starlette, on which FastAPI is built) receives it and opens this context. Here no server sends the message, so the test opens it itself. In your project this becomes one fixture in `conftest.py`, called `house`, and no test has to think of it any more.', '`app.router.lifespan_context` chính là hàm `lifespan` của bạn. Khi chạy thật, Uvicorn chỉ gửi cho ứng dụng lời nhắn “khởi động đi”; router (lấy từ Starlette, thư viện nền của FastAPI) nhận lời nhắn và mở khối này ra. Ở đây không có máy chủ nào gửi lời nhắn, nên bài test tự mở. Trong dự án của bạn, đoạn này nằm gọn trong một fixture ở `conftest.py`, tên là `house`, và không test nào phải nghĩ tới nữa.'),
    h('3. A whole visit, from the door to the door', '3. Trọn một lượt khách, từ cửa vào tới cửa ra'),
    p('Small tests say **where** something is broken. In addition you want one that walks the whole way like a customer: log in, use it, renew it, log out. This is an **end-to-end** test, and one or two of them are enough. This is the desk we test:', 'Test nhỏ cho biết hỏng **ở đâu**. Ngoài ra bạn cần thêm một test đi trọn con đường như một khách thật: đăng nhập, dùng, gia hạn, đăng xuất. Đó là test **đầu-cuối** (end-to-end), chỉ cần một hai cái là đủ. Cái quầy ta sẽ thử:'),
    chay({ id: '9-2-luot', o: '9-2-visit', tep: { 'main.py': TOT, 'conftest.py': `
import httpx2
import pytest

import main


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def house():
    way = httpx2.ASGITransport(main.app)
    async with (
        main.app.router.lifespan_context(main.app),
        httpx2.AsyncClient(transport=way, base_url="http://test") as client,
    ):
        yield client
`, 'test_visit.py': `
import pytest

pytestmark = pytest.mark.anyio


async def test_a_whole_visit(house):
    async def me(token):
        keys = {"authorization": f"Bearer {token}"}
        return await house.get("/me", headers=keys)

    form = {"username": "C01", "password": "pretend-C01"}
    first = (await house.post("/token", data=form)).json()
    assert (await me(first["access_token"])).json() == {"id": "C01"}

    ticket = {"refresh_token": first["refresh_token"]}
    second = (await house.post("/refresh", data=ticket)).json()
    assert (await me(second["access_token"])).json() == {"id": "C01"}
    assert (await house.post("/refresh", data=ticket)).status_code == 401

    keys = {"authorization": f"Bearer {second['access_token']}"}
    assert (await house.post("/logout", headers=keys)).status_code == 204
    assert (await me(second["access_token"])).status_code == 401


async def test_wrong_password(house):
    form = {"username": "C01", "password": "pretend-C02"}
    answer = await house.post("/token", data=form)
    assert answer.status_code == 401
    assert "access_token" not in answer.json()
` }, lenh: 'uv run pytest -q' }),
    p('`pytestmark` at the top of a file puts the mark on all of its tests. And note the last line of the first test: the old token is tried **after** logging out. That the logout answers 204 does not mean yet that a door has been shut.', '`pytestmark` ở đầu tệp đặt dấu cho mọi test trong tệp đó. Và để ý dòng cuối của test đầu tiên: token cũ được thử lại **sau khi** đăng xuất. Đăng xuất trả lời 204 chưa có nghĩa là có cánh cửa nào đã đóng.'),
    bay(['the async test that is not one', 'test async mà không hề async'], '`for name in names: await house.post(…)` stands in an `async def`, and still each request waits for the one before. `await` alone does not make anything simultaneous; `asyncio.gather` (or a `TaskGroup`) does. If your race test is always green, look there first. And do not believe a green one until you have seen it red against the broken version.', '`for name in names: await house.post(…)` nằm trong `async def`, vậy mà yêu cầu nào cũng chờ cái trước nó xong. Riêng chữ `await` không làm gì chạy cùng lúc cả; `asyncio.gather` (hoặc `TaskGroup`) mới làm. Test tranh nhau mà lúc nào cũng xanh thì xem chỗ đó trước. Và đừng tin một cái test xanh khi bạn chưa từng thấy nó đỏ với bản hỏng.'),
    kexau('Somebody has stolen a refresh ticket, from a log or from a borrowed laptop. The rule says: each one works once (Lesson 5.4). So he sends it in ten copies in the same millisecond. If the server first looks and then takes away, all ten pass, and the thief has ten sessions, of which you will later close one.\nDefence: take and look in **one** step (`pop`, or `DELETE … RETURNING` in the database), and a test that really sends the ten at once. A test with two calls one after the other is green with both versions; you will see that in a moment.', 'Có kẻ trộm được một phiếu làm mới, từ nhật ký hay từ một chiếc laptop mượn. Luật nói: mỗi phiếu dùng một lần (Bài 5.4). Vậy hắn gửi nó thành mười bản trong cùng một mili giây. Máy chủ mà nhìn trước rồi mới lấy đi thì cả mười bản đều lọt, và tên trộm có mười phiên, sau này bạn chỉ đóng được một.\nCách phòng: lấy và nhìn trong **một** bước (`pop`, hoặc `DELETE … RETURNING` trong cơ sở dữ liệu), và một bài test gửi thật mười bản cùng lúc. Test gọi hai lần nối nhau thì xanh với cả hai bản; lát nữa bạn sẽ thấy.'),
  ],
  lab: { phut: 60, viec: [
    ['In a new folder, save the desk of part 3 as `desk_good.py`, and once more as `desk_bad.py`. In the bad one, change two places: `refresh` looks first (`if refresh_token not in refreshers`), then waits for the database, and only then takes the ticket away; `log_out` only waits for the database and forgets the session.', 'Trong thư mục mới, lưu cái quầy ở mục 3 thành `desk_good.py`, rồi lưu thêm một bản tên `desk_bad.py`. Ở bản hỏng, sửa hai chỗ: `refresh` nhìn trước (`if refresh_token not in refreshers`), rồi chờ cơ sở dữ liệu, sau đó mới lấy phiếu đi; còn `log_out` chỉ chờ cơ sở dữ liệu mà quên xoá phiên.'],
    ['Write `test_desk.py` with three tests: `test_ten_at_once` (the same ticket ten times at the same moment: exactly one 200, nine 401), `test_twice_in_a_row`, and `test_logout_shuts_the_door`. The fixture `house` comes from `conftest.py` below.', 'Viết `test_desk.py` có ba test: `test_ten_at_once` (cùng một phiếu gửi mười lần trong cùng một lúc: đúng một số 200, chín số 401), `test_twice_in_a_row`, và `test_logout_shuts_the_door`. Fixture `house` có sẵn trong `conftest.py` bên dưới.'],
    ['Write a helper `log_in(house)` that returns both tokens, so that no test repeats the form.', 'Viết một hàm phụ `log_in(house)` trả về cả hai token, để không test nào phải lặp lại cái form.'],
  ], dat: ['`both.py` gives the output below: the good desk is green, the bad one is caught by exactly two tests, and the third one shows why it alone would not be enough.', '`both.py` ra đúng kết quả bên dưới: quầy tốt thì xanh, quầy hỏng bị đúng hai test bắt, còn test thứ ba cho thấy vì sao chỉ có một mình nó thì không đủ.'],
  giai: [chay({ id: '9-2-lab', o: '9-2-lab', tep: { 'conftest.py': `
#---
import importlib
import os

import httpx2
import pytest

desk = importlib.import_module(os.environ.get("DESK", "desk_good"))


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def house():
    way = httpx2.ASGITransport(desk.app)
    async with httpx2.AsyncClient(transport=way, base_url="http://test") as client:
        yield client
`, 'both.py': `
#---
import os
import re
import subprocess
import sys

for name in ("desk_good", "desk_bad"):
    words = [sys.executable, "-m", "pytest", "-q", "-rA", "--tb=no"]
    more = os.environ | {"DESK": name}
    ran = subprocess.run(words, env=more, capture_output=True, text=True)
    print(name)
    found = re.findall(r"(PASSED|FAILED) .*::(\\w+)", ran.stdout)
    for result, test in sorted(found):
        print("   ", "green" if result == "PASSED" else "red  ", test)
`, 'desk_good.py': TOT, 'desk_bad.py': XAU, 'test_desk.py': `
import asyncio

import pytest

pytestmark = pytest.mark.anyio


async def log_in(house):
    form = {"username": "C01", "password": "pretend-C01"}
    answer = (await house.post("/token", data=form)).json()
    return answer["access_token"], {"refresh_token": answer["refresh_token"]}


async def test_ten_at_once(house):
    _, ticket = await log_in(house)
    asked = [house.post("/refresh", data=ticket) for _ in range(10)]
    codes = [answer.status_code for answer in await asyncio.gather(*asked)]
    assert sorted(codes) == [200] + [401] * 9


async def test_twice_in_a_row(house):
    _, ticket = await log_in(house)
    assert (await house.post("/refresh", data=ticket)).status_code == 200
    assert (await house.post("/refresh", data=ticket)).status_code == 401


async def test_logout_shuts_the_door(house):
    token, _ = await log_in(house)
    keys = {"authorization": f"Bearer {token}"}
    assert (await house.get("/me", headers=keys)).status_code == 200
    await house.post("/logout", headers=keys)
    assert (await house.get("/me", headers=keys)).status_code == 401
` }, lenh: 'uv run both.py' })] },
  tu: [['AsyncClient', 'The client that can have several requests on their way.', 'Client có thể để nhiều yêu cầu cùng trên đường.'], ['ASGITransport', 'Leads the client straight into the app; does not start it.', 'Dẫn client đi thẳng vào ứng dụng; không khởi động nó.'], ['race condition', 'The result depends on who is faster.', 'Kết quả tuỳ vào ai nhanh hơn.', 'tranh nhau'], ['end-to-end test', 'Walks the whole way of a customer.', 'Đi trọn con đường của một khách.', 'test đầu-cuối']],
  chot: [['`TestClient` for the ordinary case, `AsyncClient` with `gather` for the crowd.', 'Bình thường thì `TestClient`, đông người thì `AsyncClient` cùng `gather`.'], ['`ASGITransport` does not run the lifespan.', '`ASGITransport` không chạy lifespan.'], ['A race test counts only after it has been red once.', 'Test tranh nhau chỉ tính khi nó đã từng đỏ một lần.']],
  nguon: [['FastAPI: Async Tests', ['The mark, the client and the hint about the lifespan.', 'Dấu anyio, client, và lời dặn về lifespan.'], `${DOC}/advanced/async-tests/`], ['AnyIO: Testing', ['What the plugin can do, also async fixtures.', 'Plugin làm được gì, có cả fixture async.'], 'https://anyio.readthedocs.io/en/stable/testing.html'], ['Testing 2.1', ['Races and forgotten awaits, in JavaScript.', 'Tranh nhau và quên await, bên JavaScript.'], '/courses/testing/learn?lessonSlug=tst-2-1-async']],
});

export default [B1, B2];
