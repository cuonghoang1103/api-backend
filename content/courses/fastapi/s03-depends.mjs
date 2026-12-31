/** Chương 3: dependency. Mọi output chạy thật với FastAPI 0.168.4 (25/12/2026). Kho giả `desk.py`: SQL thật tới Chương 4. */
import fs from 'node:fs';
import { bai, h, p, ul, bang, bay, kexau, hinh, ma, chay, phaiRa, quiz } from './_chung.mjs';

const GIAI = '\n' + fs.readFileSync(new URL('./_du-lieu/lab3/a/main.py', import.meta.url), 'utf8');

const TG = ['world.py', 'ask.py'];
const KHO = ['world.py', 'desk.py', 'ask.py'];
const DOC = 'https://fastapi.tiangolo.com';

const B1 = bai({
  so: '3.1', slug: 'fa-3-1-depends-co-ban', ten: ['Depends basics', 'Depends căn bản'],
  h2: ['Say what you need, and it is there', 'Nói ra thứ mình cần, và nó có sẵn'],
  moTa: 'Ba đường cùng chép ba dòng tìm đơn: viết một lần thành dependency, đường nào cần thì xin; cây dependency và chuyện mỗi thứ chỉ gọi một lần trong một yêu cầu; khoá cả một nhóm đường ở cấp router để đường quên khai vẫn bị chặn; và vì sao /docs lại đi lọt qua cái khoá đó.',
  lead: ['A cook who needs an onion does not go to the market. She says “onion”, and somebody who knows about onions puts one down, washed. Your routes may work like that, too. They say in their parameters what they need. Who fetches it, checks it and clears it away again is written down once, somewhere else.', 'Đầu bếp cần củ hành thì không chạy ra chợ. Chị ấy nói “hành”, và người lo việc đó đặt xuống một củ đã rửa sạch. Các đường của bạn cũng làm việc được như vậy. Chúng nói trong tham số rằng mình cần gì. Còn ai đi lấy, ai kiểm, ai dọn thì viết một lần, ở chỗ khác.'],
  khoi: [
    h('1. Three lines that stand everywhere', '1. Ba dòng đâu cũng thấy'),
    p('Every route with a code in Chapter 1 began with the same words: look for the parcel; if it is not there, 404. Copied ten times, forgotten the eleventh time. Now we write them once:', 'Ở Chương 1, đường nào có mã đơn cũng mở đầu bằng mấy chữ giống nhau: tìm đơn; không có thì 404. Chép mười lần, tới lần thứ mười một thì quên. Giờ ta viết chúng một lần:'),
    chay({ id: '3-1-tim-don', o: '3-1-parcel', co: TG, app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Path

from world import events, parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


def find_parcel(code: Annotated[str, Path(pattern=r"^SM-[0-9]{4}$")]) -> dict:
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    return PARCELS[code]


Parcel = Annotated[dict, Depends(find_parcel)]


@app.get("/parcels/{code}/status")
def status(parcel: Parcel):
    return {"code": parcel["code"], "status": parcel["status"]}


@app.get("/parcels/{code}/story")
def story(parcel: Parcel):
    return [event["kind"] for event in events(parcel["code"])]
` }, lenh: ['uv run ask.py /parcels/SM-2002/status', 'uv run ask.py /parcels/SM-2002/story', 'uv run ask.py /parcels/SM-0001/story', 'uv run ask.py /parcels/2002/status'] }),
    p('`find_parcel` is an ordinary function. It has parameters like a route, and FastAPI fills them in the same way: `code` comes from the path, with the same check. `Depends(find_parcel)` means: call this first, and give me what it returns. If it raises, the route is never entered. Look at the two routes: they do not even mention `code`, and a route that uses `Parcel` **cannot** forget the 404.', '`find_parcel` là một hàm bình thường. Nó có tham số như một đường, và FastAPI điền vào theo đúng cách đó: `code` lấy từ đường dẫn, với cùng phép kiểm. `Depends(find_parcel)` nghĩa là: gọi hàm này trước, rồi đưa tôi thứ nó trả về. Nó ném lỗi thì không bao giờ vào tới đường. Nhìn hai đường: chúng không hề nhắc tới `code`, và đường nào đã dùng `Parcel` thì **không thể** quên số 404.'),
    p('This is called **dependency injection**. The word is bigger than the thing: the function does not fetch what it needs, it is handed to it. The great advantage comes in Lesson 3.4: what is handed in can be exchanged, for example in a test.', 'Cách này gọi là **dependency injection**. Chữ thì to hơn việc: hàm không tự đi lấy thứ nó cần, mà được trao tận tay. Cái lợi lớn nhất tới Bài 3.4 mới thấy: thứ được trao thì đổi được, ví dụ trong lúc test.'),
    bay(['the brackets too many', 'thừa một cặp ngoặc'], '`Depends(find_parcel())` calls the function while the file is being read, without a code, and the program does not start. That is the lucky case. With a function that needs nothing, for example `Depends(today())`, you hand over the **result** instead of the function, and FastAPI answers `is not a callable object`. Write `Depends(today)`: the name, no brackets.', '`Depends(find_parcel())` gọi hàm ngay lúc tệp đang được đọc, không có mã đơn, và chương trình không khởi động. Đó là trường hợp may. Với hàm không cần gì, ví dụ `Depends(today())`, bạn trao **kết quả** chứ không trao hàm, và FastAPI đáp `is not a callable object`. Hãy viết `Depends(today)`: tên hàm, không ngoặc.'),
    h('2. A tree, and each fruit is picked once', '2. Một cái cây, mỗi quả hái một lần'),
    p('A dependency may have dependencies itself. A tree grows, and FastAPI climbs it from the leaves to the root. Here two of them need the time. Watch what happens when the clock moves on with every look at it:', 'Dependency cũng có thể có dependency của riêng nó. Thế là mọc ra một cái cây, và FastAPI leo từ lá xuống gốc. Ở đây có hai cái cùng cần biết giờ. Hãy xem chuyện gì xảy ra khi đồng hồ nhích thêm sau mỗi lần nhìn:'),
    chay({ id: '3-1-cay', o: '3-1-tree', tep: { 'tree.py': `
from itertools import count
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
ticks = count(1)


def clock() -> int:
    print("  somebody looks at the clock")
    return next(ticks)


def shift(now: Annotated[int, Depends(clock)]) -> str:
    return f"shift begun at {now}"


def stamp(now: Annotated[int, Depends(clock)]) -> str:
    return f"stamped at {now}"


def own_stamp(now: Annotated[int, Depends(clock, use_cache=False)]) -> str:
    return f"stamped at {now}"


@app.get("/shared")
def shared(a: Annotated[str, Depends(shift)], b: Annotated[str, Depends(stamp)]):
    return [a, b]


@app.get("/apart")
def apart(a: Annotated[str, Depends(shift)], b: Annotated[str, Depends(own_stamp)]):
    return [a, b]


client = TestClient(app)
for path in ("/shared", "/shared", "/apart"):
    print(path)
    print(" ", client.get(path).json())
` }, lenh: 'uv run tree.py' }),
    hinh(`
 GET /shared
      shared(a, b)
       │       │
       ▼       ▼
    shift     stamp
       │       │
       └──┬────┘
          ▼
        clock     asked for twice,
                  called once
`, `
 GET /shared
      shared(a, b)
       │       │
       ▼       ▼
    shift     stamp
       │       │
       └──┬────┘
          ▼
        clock     hai nơi cùng xin,
                  gọi đúng một lần
`),
    p('Within **one** request the clock is looked at once, and both get the same time. The next request looks again. This is exactly what you want for “who is asking?” and “my desk in the archive”: ten functions may ask for it, and there is still only one. `use_cache=False` switches it off; you will rarely need that.', 'Trong **một** yêu cầu, đồng hồ được nhìn đúng một lần, và cả hai nhận cùng một giờ. Yêu cầu sau thì nhìn lại. Đó chính là điều ta muốn với “ai đang hỏi?” và “cái bàn của tôi trong phòng lưu trữ”: mười hàm cùng xin, vẫn chỉ có một. `use_cache=False` tắt chuyện đó; hiếm khi bạn cần tới.'),
    p('A dependency may be `def` or `async def`, and the rule from Lesson 1.6 stays the same: whatever waits without `await` belongs into a `def`, because then it runs in one of the forty threads and the event loop stays free.', 'Dependency viết `def` hay `async def` đều được, và luật ở Bài 1.6 vẫn y nguyên: thứ gì chờ mà không `await` thì đặt trong `def`, vì khi đó nó chạy trong một trong bốn mươi luồng, còn vòng lặp vẫn rảnh.'),
    h('3. A lock for the whole corridor', '3. Một ổ khoá cho cả hành lang'),
    p('Sometimes nobody needs the result, only the check. Then the dependency stands not in the parameters but at the router. It holds for every route behind it, also for the one a colleague adds next month:', 'Có khi chẳng ai cần kết quả, chỉ cần phép kiểm. Khi đó dependency không nằm trong tham số mà nằm ở router. Nó có hiệu lực với mọi đường phía sau, kể cả đường đồng nghiệp thêm vào tháng sau:'),
    chay({ id: '3-1-hanh-lang', o: '3-1-corridor', co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException


def from_the_office(x_desk: Annotated[str | None, Header()] = None) -> None:
    if x_desk != "office":
        raise HTTPException(403, "only for the office")


office = APIRouter(prefix="/office", dependencies=[Depends(from_the_office)])


@office.get("/takings")
def takings():
    return {"today": 41_250_000}


@office.get("/new-one")
def added_last_night():
    return "nobody has thought of a lock here"


app = FastAPI(title="Tra Đơn")
app.include_router(office)
` }, lenh: ['uv run ask.py /office/takings', 'uv run ask.py /office/takings X-Desk:office', 'uv run ask.py /office/new-one'] }),
    p('`x_desk` in Python is the header `X-Desk`: `Header()` turns the hyphens into underscores. (A header that anybody can write is of course no lock yet. Real ones come in Chapter 5; here we only build the door frame.)', '`x_desk` trong Python là header `X-Desk`: `Header()` đổi dấu gạch nối thành gạch dưới. (Header ai cũng tự viết được thì dĩ nhiên chưa phải ổ khoá. Khoá thật ở Chương 5; ở đây ta mới dựng khung cửa.)'),
    bang([['Where it stands', 'Đặt ở đâu'], ['Holds for', 'Có hiệu lực với'], ['Good for', 'Hợp với']],
      ['`FastAPI(dependencies=[…])`', ['every route that **you** have written', 'mọi đường do **bạn** viết'], ['very little: `/health` is then locked as well', 'rất ít thứ: `/health` cũng bị khoá theo']],
      ['`APIRouter(dependencies=[…])`', ['one group', 'một nhóm'], ['“everything behind this door”', '“mọi thứ sau cánh cửa này”']],
      ['`@app.get(…, dependencies=[…])`', ['one route', 'một đường'], ['an extra check', 'một phép kiểm thêm']],
      [['a parameter', 'tham số'], ['one route, and it gets the result', 'một đường, và nó nhận kết quả'], ['the usual case', 'trường hợp thường gặp']]),
    p('They run in this order, from the outside to the inside. The first one that raises ends the matter.', 'Chúng chạy theo đúng thứ tự đó, từ ngoài vào trong. Cái đầu tiên ném lỗi là xong chuyện.'),
    kexau('You have put a lock at `FastAPI(dependencies=…)` and feel safe. Then somebody opens `/docs` and `/openapi.json`, and there lies the complete plan of your house: every path, every field, also `/office/new-one`. Neither of the two is a route of yours, so your dependency does not hold for them (we tried it: both answer 200 without asking). \nDefence: decide on purpose who may see the plan, `FastAPI(openapi_url=None)` switches both off (Lesson 12.4). And a hidden plan is no lock: each route needs its own.', 'Bạn đặt ổ khoá ở `FastAPI(dependencies=…)` và thấy yên tâm. Rồi có người mở `/docs` và `/openapi.json`, ở đó là nguyên bản vẽ ngôi nhà: mọi đường, mọi trường, cả `/office/new-one`. Hai cái đó không phải đường của bạn, nên dependency của bạn không có hiệu lực với chúng (chúng tôi đã thử: cả hai trả 200, không hỏi gì). \nCách phòng: chủ động quyết ai được xem bản vẽ, `FastAPI(openapi_url=None)` tắt cả hai (Bài 12.4). Và giấu bản vẽ thì chưa phải là khoá: đường nào cũng cần ổ khoá của nó.'),
  ],
  lab: { phut: 35, viec: [
    ['Write three dependencies in `shelves.py`. `depot_rows`: the path parameter `depot`; all parcels of this depot, sorted by code; an unknown depot is a 404 with `no depot DN`. `paging`: `limit` (1 to 50, default 3) and `offset` (from 0), as a tuple. `shelf`: needs the two others and returns `{"total": …, "codes": […]}`, `codes` only for the page.', 'Viết ba dependency trong `shelves.py`. `depot_rows`: tham số đường dẫn `depot`; mọi đơn của kho đó, xếp theo mã; kho lạ thì 404 kèm `no depot DN`. `paging`: `limit` (1 tới 50, mặc định 3) và `offset` (từ 0), trả về một tuple. `shelf`: cần hai cái kia và trả về `{"total": …, "codes": […]}`, `codes` chỉ gồm trang đó.'],
    ['Two routes in the same file: `/depots/{depot}/parcels` gives the shelf; `/depots/{depot}/heaviest` gives the code of the heaviest parcel of the depot (the first by code if two weigh the same) and needs no `limit`.', 'Hai đường trong cùng tệp: `/depots/{depot}/parcels` trả về kệ đó; `/depots/{depot}/heaviest` trả về mã đơn nặng nhất của kho (hai đơn nặng bằng nhau thì lấy mã nhỏ hơn) và không cần `limit`.'],
  ], dat: ['your routes give the output below, and the word `HTTPException` is raised in one place only.', 'các đường của bạn ra đúng kết quả bên dưới, và chỉ có một chỗ ném `HTTPException`.'],
  giai: [chay({ id: '3-1-lab', o: '3-1-lab', co: ['world.py'], tep: { 'shelves.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query

from world import parcels

app = FastAPI()
PARCELS = [parcel for _, parcel in sorted(parcels().items())]


def depot_rows(depot: str) -> list[dict]:
    rows = [parcel for parcel in PARCELS if parcel["depot"] == depot]
    if not rows:
        raise HTTPException(404, f"no depot {depot}")
    return rows


def paging(
    limit: Annotated[int, Query(ge=1, le=50)] = 3,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> tuple[int, int]:
    return limit, offset


Rows = Annotated[list[dict], Depends(depot_rows)]


def shelf(rows: Rows, page: Annotated[tuple[int, int], Depends(paging)]) -> dict:
    limit, offset = page
    codes = [parcel["code"] for parcel in rows[offset : offset + limit]]
    return {"total": len(rows), "codes": codes}


@app.get("/depots/{depot}/parcels")
def show(found: Annotated[dict, Depends(shelf)]):
    return found


@app.get("/depots/{depot}/heaviest")
def heaviest(rows: Rows):
    return max(rows, key=lambda parcel: parcel["weight_kg"])["code"]
`, 'try_shelves.py': `
#---
from fastapi.testclient import TestClient

from shelves import app

client = TestClient(app)
for path in (
    "/depots/HUE/parcels", "/depots/HUE/parcels?limit=2&offset=1",
    "/depots/HN/parcels?offset=500", "/depots/SG/heaviest", "/depots/HUE/heaviest",
    "/depots/DN/parcels", "/depots/DN/heaviest", "/depots/HN/parcels?limit=0",
):
    answer = client.get(path)
    body = answer.json()
    if answer.status_code == 422:
        body = body["detail"][0]["loc"]
    print(answer.status_code, path, body)
` }, lenh: 'uv run try_shelves.py' })] },
  tu: [['dependency', 'Something a function needs and is handed.', 'Thứ một hàm cần và được trao cho.', 'thứ phụ thuộc'], ['to inject', 'To hand something in instead of letting it be fetched.', 'Trao vào thay vì để tự đi lấy.', 'tiêm vào']],
  chot: [['A route says what it needs; who gets it is written once.', 'Đường nói nó cần gì; ai đi lấy thì viết một lần.'], ['Within one request each dependency is called once.', 'Trong một yêu cầu, mỗi dependency gọi một lần.'], ['Put the lock at the door of the corridor, not at each room.', 'Đặt khoá ở cửa hành lang, đừng đặt ở từng phòng.']],
  nguon: [['FastAPI: Dependencies', ['First steps, trees, routers.', 'Bước đầu, cây dependency, router.'], `${DOC}/tutorial/dependencies/`]],
  lien: [[['Python 2.1', 'Python 2.1'], ['Functions, parameters and defaults.', 'Hàm, tham số và giá trị mặc định.'], '/courses/python/learn?lessonSlug=py-2-1-ham']],
});

const B2 = bai({
  so: '3.2', slug: 'fa-3-2-db-session-dep', ten: ['Injecting a database session', 'Tiêm session cơ sở dữ liệu'],
  h2: ['Three desks, and somebody who never gets up', 'Ba cái bàn, và một người không chịu đứng dậy'],
  moTa: 'Phòng lưu trữ có ba cái bàn: ba lần 404 là máy chủ chết đứng, đo thật; yield trong dependency và vì sao thiếu finally thì gặp lỗi là không trả bàn; phần sau yield chạy sau khi đã gửi trả lời, nên commit ở đó là nói “đã lưu” rồi mới biết là hỏng; ba chỗ đặt commit, thử cả ba khi con dấu hỏng.',
  lead: ['A database can only talk to a limited number of people at the same time. Each conversation is a **session**: opened, used, closed. Forget to close, and nothing happens. Not the first time, not the second. At half past eleven at night the whole service stands still, and in the log there is no error of yours.', 'Cơ sở dữ liệu chỉ nói chuyện được với một số người nhất định cùng lúc. Mỗi cuộc nói chuyện là một **session**: mở, dùng, đóng. Quên đóng thì chẳng sao cả. Lần đầu không sao, lần thứ hai cũng không. Tới mười một rưỡi đêm thì cả dịch vụ đứng im, mà trong nhật ký không có lỗi nào của bạn.'],
  khoi: [
    h('1. An archive with three desks', '1. Phòng lưu trữ có ba cái bàn'),
    p('Real databases come in Chapter 4. For now `desk.py` in your folder plays one: an archive with **three desks**. Whoever wants to read or write takes a desk. Changes are written in pencil, and only `commit()` makes them count. `close()` gives the desk back. If all desks are taken, you wait half a second, and then comes the error `NoDesk`. A connection pool behaves in the same way, only with other numbers.', 'Cơ sở dữ liệu thật tới Chương 4 mới có. Giờ `desk.py` trong thư mục của bạn đóng vai nó: một phòng lưu trữ có **ba cái bàn**. Ai muốn đọc hay ghi thì lấy một bàn. Thay đổi viết bằng bút chì, có `commit()` mới tính. `close()` trả bàn lại. Hết bàn thì chờ nửa giây rồi nhận lỗi `NoDesk`. Một connection pool cũng cư xử như vậy, chỉ khác con số.'),
    bang([['You write', 'Bạn viết'], ['and get', 'và nhận được']],
      ['`Archive(desks=3, wait=0.5)`', ['the archive; `archive.free` counts the free desks', 'phòng lưu trữ; `archive.free` đếm số bàn trống']],
      ['`archive.desk()`', ['a desk, or the error `NoDesk`; also `with archive.desk() as desk:`', 'một cái bàn, hoặc lỗi `NoDesk`; viết `with archive.desk() as desk:` cũng được']],
      ['`desk.parcel(code)`, `desk.person(id)`', ['a dict, or `None`', 'một dict, hoặc `None`']],
      ['`desk.parcels()`, `desk.events(code)`', ['a list', 'một danh sách']],
      ['`desk.change(code, status=…)`', ['changes a parcel, in pencil', 'sửa một đơn, bằng bút chì']],
      ['`desk.add_event(code, kind, at, by)`', ['writes an event, in pencil', 'ghi một sự kiện, bằng bút chì']],
      ['`desk.commit()`, `desk.close()`', ['makes it count; gives the desk back and rubs out what was not committed', 'cho nó có hiệu lực; trả bàn và tẩy những gì chưa commit']]),
    chay({ id: '3-2-ro-ri', o: '3-2-leak', co: KHO, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

from desk import Archive, NoDesk

app = FastAPI(title="Tra Đơn")
archive = Archive(desks=3)


@app.exception_handler(NoDesk)
def full(request: Request, error: NoDesk):
    return JSONResponse({"detail": str(error)}, 503, headers={"Retry-After": "1"})


@app.get("/parcels/{code}")
def one_parcel(code: str):
    desk = archive.desk()
    parcel = desk.parcel(code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    desk.close()
    return {"status": parcel["status"], "free desks": archive.free}
` }, lenh: ['uv run ask.py /parcels/SM-2002', 'uv run ask.py /parcels/SM-0001', 'uv run ask.py /parcels/SM-0001', 'uv run ask.py /parcels/SM-0001', 'uv run ask.py /parcels/SM-2002'] }),
    p('Three customers have mistyped a code. Each got a polite 404, and each took a desk home. The fourth customer has done everything right and gets a 503, and so does everybody after him until somebody restarts the server. The bug is not in the line with `close()`. It is in every line above it that can leave the function.', 'Ba khách gõ nhầm mã. Ai cũng nhận một số 404 lịch sự, và ai cũng mang theo một cái bàn về nhà. Khách thứ tư làm đúng hết mà nhận 503, và mọi người sau đó cũng vậy, cho tới khi có người khởi động lại máy chủ. Lỗi không nằm ở dòng `close()`. Nó nằm ở mọi dòng phía trên có thể rời khỏi hàm.'),
    h('2. `yield`: before and after', '2. `yield`: trước và sau'),
    p('A dependency with `yield` has two halves. What stands before it runs before your route, the value after `yield` is handed in, and what stands behind it clears up. Here are three ways to write it, each tried with a good request, a 404 and a real crash:', 'Dependency có `yield` gồm hai nửa. Phần đứng trước chạy trước đường của bạn, giá trị sau chữ `yield` được trao vào, phần đứng sau thì dọn dẹp. Dưới đây là ba cách viết, mỗi cách thử với một yêu cầu tốt, một số 404 và một lần hỏng thật:'),
    chay({ id: '3-2-ba-cach', o: '3-2-yield', co: ['world.py', 'desk.py'], tep: { 'three_ways.py': `
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient

from desk import Archive

archive = Archive()


def careless():
    desk = archive.desk()
    yield desk
    desk.close()


def careful():
    desk = archive.desk()
    try:
        yield desk
    finally:
        desk.close()


def short():
    with archive.desk() as desk:
        yield desk


for way in (careless, careful, short):
    app = FastAPI()

    @app.get("/{what}")
    def route(what: str, desk=Depends(way)):
        if what == "missing":
            raise HTTPException(404)
        return 1 / 0 if what == "crash" else "ok"

    client = TestClient(app, raise_server_exceptions=False)
    archive = Archive()  # ⟦three free desks again|||lại có ba bàn trống⟧
    for what in ("fine", "missing", "crash"):
        number = client.get(f"/{what}").status_code
        print(f"{way.__name__:<9}{what:<8}{number}   free desks: {archive.free}")
` }, lenh: 'uv run three_ways.py' }),
    p('When your route raises, FastAPI throws the error into the dependency at the place of the `yield`. If there is no `finally`, the function ends right there, and the line below is never reached. `with` does the same as `try … finally`, and it is shorter. So the rule is simple: **after a `yield` without `try` or `with` around it there must be nothing important.**', 'Khi đường của bạn ném lỗi, FastAPI ném lỗi đó vào dependency ngay tại chỗ `yield`. Không có `finally` thì hàm kết thúc ở đó, và dòng bên dưới không bao giờ chạy tới. `with` làm đúng việc của `try … finally` mà ngắn hơn. Vậy luật rất đơn giản: **sau một `yield` không có `try` hay `with` bọc ngoài thì không được có gì quan trọng.**'),
    bay(['catching the error and saying nothing', 'bắt lỗi rồi im lặng'], '`except HTTPException: pass` around the `yield` swallows your own 404. FastAPI then has neither an answer nor an error and gives out a 500. Whoever catches something there must raise it again.', '`except HTTPException: pass` quanh chữ `yield` nuốt mất chính số 404 của bạn. Khi đó FastAPI không có câu trả lời, cũng không có lỗi, và đưa ra số 500. Ai bắt lỗi ở đó thì phải ném nó ra lại.'),
    h('3. When exactly is “after”?', '3. “Sau” là lúc nào?'),
    chay({ id: '3-2-nhat-ky', o: '3-2-diary', co: KHO, app: 'main:app', log: true, tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI

from desk import Archive, Desk

app = FastAPI(title="Tra Đơn")
archive = Archive(talk=True)  # ⟦says aloud what happens at the desks|||nói to chuyện gì xảy ra ở các bàn⟧


def get_desk():
    with archive.desk() as desk:
        yield desk


Late = Annotated[Desk, Depends(get_desk)]
Early = Annotated[Desk, Depends(get_desk, scope="function")]


@app.get("/late/{code}")
def late(code: str, desk: Late):
    return desk.parcel(code)["status"]


@app.get("/early/{code}")
def early(code: str, desk: Early):
    return desk.parcel(code)["status"]
` }, lenh: ['uv run ask.py /late/SM-2002', 'uv run ask.py /early/SM-2002'] }),
    p('Read the lines of the first terminal slowly. Normally the desk is closed **after** the answer has gone out. With `scope="function"` it is closed as soon as your function is finished, and only then the answer leaves the house.', 'Đọc chậm các dòng ở cửa sổ thứ nhất. Bình thường, bàn được trả **sau khi** câu trả lời đã đi. Với `scope="function"` thì bàn được trả ngay khi hàm của bạn xong, rồi câu trả lời mới ra khỏi nhà.'),
    hinh(`
 scope="request" (the default)
 ─ take desk ─ route ─ ANSWER ─ close ─▶

 scope="function"
 ─ take desk ─ route ─ close ─ ANSWER ─▶

 whatever fails AFTER the answer:
 the caller never hears of it
`, `
 scope="request" (mặc định)
 ─ lấy bàn ─ đường ─ TRẢ LỜI ─ đóng ──▶

 scope="function"
 ─ lấy bàn ─ đường ─ đóng ─ TRẢ LỜI ──▶

 thứ gì hỏng SAU câu trả lời:
 bên gọi không bao giờ biết
`),
    p('(Older articles say something else. Before version 0.106 the order was as now, then until 0.117 the closing came first, and since 0.118 it is after the answer again. If you read that the part after `yield` runs before the answer, look at the date.)', '(Bài viết cũ nói khác. Trước bản 0.106 thứ tự giống bây giờ, rồi tới 0.117 thì đóng trước, và từ 0.118 lại là sau câu trả lời. Đọc thấy câu nói phần sau `yield` chạy trước khi trả lời thì hãy nhìn ngày đăng.)'),
    h('4. Where does `commit` belong?', '4. `commit` đặt ở đâu?'),
    p('Many examples on the net put it behind the `yield`: “if everything went well, save”. Sounds tidy. We let the archive lose its stamp, so that every `commit()` fails, and ask three routes:', 'Nhiều ví dụ trên mạng đặt nó sau chữ `yield`: “mọi thứ ổn thì lưu”. Nghe gọn gàng. Ta cho phòng lưu trữ mất con dấu, để `commit()` nào cũng hỏng, rồi hỏi ba đường:'),
    chay({ id: '3-2-commit', o: '3-2-commit', co: KHO, app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI

from desk import Archive, Desk

app = FastAPI(title="Tra Đơn")
archive = Archive()
archive.broken = True  # ⟦every commit() fails from now on|||từ giờ commit() nào cũng hỏng⟧


def get_desk():
    with archive.desk() as desk:
        yield desk


def saving_desk():
    with archive.desk() as desk:
        yield desk
        desk.commit()


@app.post("/after/{code}/lost")
def after(code: str, desk: Annotated[Desk, Depends(saving_desk)]):
    desk.change(code, status="lost")
    return "saved"


@app.post("/before/{code}/lost")
def before(
    code: str, desk: Annotated[Desk, Depends(saving_desk, scope="function")]
):
    desk.change(code, status="lost")
    return "saved"


@app.post("/inside/{code}/lost")
def inside(code: str, desk: Annotated[Desk, Depends(get_desk)]):
    desk.change(code, status="lost")
    desk.commit()
    return "saved"


@app.get("/parcels/{code}")
def show(code: str, desk: Annotated[Desk, Depends(get_desk)]):
    return desk.parcel(code)["status"]
` }, lenh: ['uv run ask.py POST /after/SM-2006/lost', 'uv run ask.py /parcels/SM-2006', 'uv run ask.py POST /before/SM-2006/lost', 'uv run ask.py POST /inside/SM-2006/lost'] }),
    p('The first answer is a lie. “200, saved”, and nothing is saved. The error stands in the log of the server; the driver has long put the telephone away. The two others say the truth. In this course we take the third way: **the route says `commit()` itself**, visibly, at the place where the work is complete; the dependency only opens and closes. Whoever forgets it has written in pencil, and the first test notices. The second way is good, too, if a team agrees on it and writes the `scope` into one single alias.', 'Câu trả lời đầu là nói dối. “200, đã lưu”, mà chẳng lưu gì. Lỗi nằm trong nhật ký máy chủ; tài xế thì đã cất điện thoại từ lâu. Hai câu kia nói thật. Trong khoá này ta chọn cách thứ ba: **đường tự gọi `commit()`**, nhìn thấy được, ngay chỗ việc đã xong; dependency chỉ mở và đóng. Ai quên thì mới viết bằng bút chì, và test đầu tiên sẽ thấy. Cách thứ hai cũng tốt, nếu cả nhóm thống nhất và viết `scope` vào đúng một bí danh.'),
    kexau('Look again at the leak in part 1. No password, no trick: three requests for parcels that do not exist, and the service is down for everybody. Every resource that is limited and forgotten on **one** path is a switch with which a stranger can turn you off. There is a slow variant as well: with the default `scope`, a desk is held until the answer has been sent, so somebody who reads a long answer very slowly keeps it that long.\nDefence: `with` around every `yield`; a short waiting time and a 503 with `Retry-After` instead of waiting forever; `scope="function"` where long answers are sent; and a test that sends errors and then counts the free desks. You write that one now.', 'Nhìn lại chỗ rò rỉ ở mục 1. Không mật khẩu, không mẹo: ba yêu cầu hỏi đơn không có thật, và dịch vụ chết với tất cả mọi người. Tài nguyên nào có hạn mà bị quên trên **một** nhánh thì đó là công tắc để người lạ tắt bạn đi. Còn một kiểu chậm: với `scope` mặc định, bàn bị giữ tới khi gửi xong câu trả lời, nên ai đọc một câu trả lời dài thật chậm thì giữ bàn lâu chừng đó.\nCách phòng: `with` quanh mọi `yield`; chờ ngắn rồi trả 503 kèm `Retry-After` thay vì chờ mãi; `scope="function"` ở nơi gửi câu trả lời dài; và một bài test gửi lỗi vào rồi đếm bàn trống. Bạn viết bài test đó ngay bây giờ.'),
  ],
  lab: { phut: 40, viec: [
    ['In `lost.py`: a route `POST /parcels/{code}/lost`. Only a parcel with the status `on_truck` can get lost (404, 409). It changes the status **and** adds an event of the kind `lost` (`at` is `2026-12-24T12:00:00+07:00`, `by` is `H01`), both with one `commit()`. The answer is the number of events of the parcel.', 'Trong `lost.py`: đường `POST /parcels/{code}/lost`. Chỉ đơn có trạng thái `on_truck` mới thất lạc được (404, 409). Nó đổi trạng thái **và** thêm một sự kiện loại `lost` (`at` là `2026-12-24T12:00:00+07:00`, `by` là `H01`), cả hai trong một `commit()`. Câu trả lời là số sự kiện của đơn.'],
    ['The archive is called `archive`. Every desk is given back, whatever happens.', 'Phòng lưu trữ tên là `archive`. Bàn nào cũng được trả lại, dù chuyện gì xảy ra.'],
    ['Before you run the test below, write down for each line what you expect.', 'Trước khi chạy bài test bên dưới, hãy ghi ra bạn chờ thấy gì ở từng dòng.'],
  ], dat: ['the test gives the output below, above all `free desks: 3` in every line.', 'bài test ra đúng kết quả bên dưới, nhất là `free desks: 3` ở mọi dòng.'],
  giai: [chay({ id: '3-2-lab', o: '3-2-lab', co: ['world.py', 'desk.py'], tep: { 'lost.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException

from desk import Archive, Desk

app = FastAPI()
archive = Archive()
NOON = "2026-12-24T12:00:00+07:00"


def get_desk():
    with archive.desk() as desk:
        yield desk


@app.post("/parcels/{code}/lost")
def lost(code: str, desk: Annotated[Desk, Depends(get_desk)]):
    parcel = desk.parcel(code)
    if parcel is None:
        raise HTTPException(404, f"no parcel {code}")
    if parcel["status"] != "on_truck":
        raise HTTPException(409, f"{code} is {parcel['status']}")
    desk.change(code, status="lost")
    desk.add_event(code, "lost", at=NOON, by="H01")
    desk.commit()
    return len(desk.events(code))
`, 'try_lost.py': `
#---
from fastapi.testclient import TestClient

from lost import app, archive

client = TestClient(app, raise_server_exceptions=False)


def show(code: str) -> None:
    answer = client.post(f"/parcels/{code}/lost")
    with archive.desk() as desk:
        now = (desk.parcel(code) or {}).get("status")
        last = desk.events(code)[-1]["kind"] if now else None
    print(code, answer.status_code, answer.text[:32], now, last, end="   ")
    print("free desks:", archive.free)


with archive.desk() as desk:
    on_truck = [p["code"] for p in desk.parcels() if p["status"] == "on_truck"]
show(on_truck[0])
show(on_truck[0])
show("SM-0001")
archive.broken = True
for code in on_truck[1:5]:
    show(code)
archive.broken = False
show(on_truck[1])
` }, lenh: 'uv run try_lost.py' })] },
  tu: [['session', 'One conversation with the database, opened and closed.', 'Một cuộc nói chuyện với cơ sở dữ liệu, có mở có đóng.', 'phiên làm việc'], ['connection pool', 'A fixed number of connections that are lent out in turn.', 'Một số kết nối cố định, cho mượn luân phiên.', 'bể kết nối'], ['leak', 'Something limited that is taken and never given back.', 'Thứ có hạn bị lấy đi mà không trả lại.', 'rò rỉ']],
  chot: [['Every `yield` gets a `with` or a `finally`.', '`yield` nào cũng có `with` hoặc `finally`.'], ['First save, then say “saved”.', 'Lưu trước, rồi mới nói “đã lưu”.'], ['Test with errors, then count the free desks.', 'Test bằng lỗi, rồi đếm bàn trống.']],
  nguon: [['FastAPI: Dependencies with yield', ['The order, `scope`, and errors.', 'Thứ tự, `scope`, và lỗi.'], `${DOC}/tutorial/dependencies/dependencies-with-yield/`]],
  lien: [[['Python 5.2', 'Python 5.2'], ['`with` and what it does when something fails.', '`with`, và nó làm gì khi có chuyện hỏng.'], '/courses/python/learn?lessonSlug=py-5-2-context-manager']],
});

const NGUOI = `
from pydantic import BaseModel

from world import people


class Person(BaseModel):
    id: str
    name: str
    role: str
    depot: str | None


PEOPLE = {number: Person(**row) for number, row in people().items()}
`;

const B3 = bai({
  so: '3.3', slug: 'fa-3-3-auth-dep', ten: ['Auth as a dependency', 'Xác thực bằng dependency'],
  h2: ['Three questions at the door', 'Ba câu hỏi ở cửa'],
  moTa: 'Ai đang hỏi, vai này có được làm việc đó không, và đơn này có phải của người đó không: ba câu hỏi, ba dependency nối nhau, 401, 403 và 404; hàm trả về hàm để có dependency kèm tham số; bảng ai thấy đơn nào chạy tự động; và vì sao một header tên người chỉ là cái thẻ đeo, chưa phải ổ khoá.',
  lead: ['In Lab 2 anybody could change anybody’s parcel. We have not talked about it, because one thing was missing: a place where the question “may you?” is asked once and holds everywhere. You have that place now. What is still missing is the real proof, password and token; that is Chapter 5. Today we build the door so that only the lock has to be put in later.', 'Ở Lab 2 thì ai cũng sửa được đơn của bất cứ ai. Ta chưa nói tới chuyện đó vì còn thiếu một thứ: một chỗ để câu “bạn có được phép không?” hỏi một lần mà có hiệu lực khắp nơi. Giờ bạn có chỗ đó. Thứ còn thiếu là bằng chứng thật, mật khẩu và token; đó là Chương 5. Hôm nay ta dựng cánh cửa, để sau này chỉ việc lắp ổ khoá vào.'],
  khoi: [
    h('1. Who is asking?', '1. Ai đang hỏi?'),
    p('Our world has 23 people: customers (`C…`), drivers (`D…`), dispatchers and a manager. For this chapter they wear a **name tag**: the header `X-User`.', 'Thế giới của ta có 23 người: khách (`C…`), tài xế (`D…`), điều phối và một quản lý. Trong chương này họ đeo **thẻ tên**: header `X-User`.'),
    chay({ id: '3-3-ai', o: '3-3-who', co: TG, app: 'main:app', tep: { 'persons.py': NGUOI, 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

from persons import PEOPLE, Person

app = FastAPI(title="Tra Đơn")


def get_person(x_user: Annotated[str | None, Header()] = None) -> Person:
    if x_user not in PEOPLE:
        raise HTTPException(401, "please say who you are")
    return PEOPLE[x_user]


Me = Annotated[Person, Depends(get_person)]


@app.get("/me")
def me(me: Me) -> Person:
    return me
` }, lenh: ['uv run ask.py /me', 'uv run ask.py /me X-User:D06', 'uv run ask.py /me X-User:X99'] }),
    p('No tag and an invented tag get the same answer, **401**: we do not know who you are. From now on every route that writes `me: Me` has a known person in its hand, with a type, and none of them reads a header itself. In Chapter 5 only the body of `get_person` changes, and not a single route.', 'Không đeo thẻ và đeo thẻ bịa nhận cùng một câu trả lời, **401**: chúng tôi không biết bạn là ai. Từ giờ đường nào viết `me: Me` là có trong tay một người đã rõ, có kiểu dữ liệu, và không đường nào phải tự đọc header. Tới Chương 5 chỉ có phần ruột của `get_person` thay đổi, không đường nào phải sửa.'),
    h('2. May your role do this?', '2. Vai này có được làm việc đó không?'),
    p('The next check needs a setting: which roles are allowed? A dependency gets no arguments from us, FastAPI calls it. So we write a function that **builds** the dependency and gives it back:', 'Phép kiểm tiếp theo cần một thiết lập: những vai nào được phép? Ta không đưa tham số cho dependency được, vì FastAPI là người gọi. Vậy ta viết một hàm **dựng ra** dependency rồi trả nó về:'),
    chay({ id: '3-3-vai', o: '3-3-who', co: TG, app: 'roles:app', tep: { 'roles.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException

from main import Me
from persons import Person

app = FastAPI(title="Tra Đơn")


def allow(*roles: str):
    def check(me: Me) -> Person:
        if me.role not in roles:
            raise HTTPException(403, f"not for a {me.role}")
        return me

    return check


Office = Annotated[Person, Depends(allow("dispatcher", "manager"))]


@app.get("/takings")
def takings(me: Office):
    return {"asked by": me.name, "today": 41_250_000}


@app.delete("/customers/{number}", dependencies=[Depends(allow("manager"))])
def remove(number: str):
    return f"{number} removed"
` }, lenh: ['uv run ask.py /takings', 'uv run ask.py /takings X-User:C01', 'uv run ask.py /takings X-User:P01', 'uv run ask.py DELETE /customers/C01 X-User:P01'] }),
    p('Three different answers for three different situations. **401**: I do not know you. **403**: I know you, and you may not. And whoever may gets in. Note the order: `check` needs `me`, so the question “who?” is always answered before “may you?”.', 'Ba câu trả lời khác nhau cho ba tình huống. **401**: tôi không biết bạn. **403**: tôi biết bạn, và bạn không được phép. Còn ai được phép thì vào. Để ý thứ tự: `check` cần `me`, nên câu “ai đó?” lúc nào cũng xong trước câu “có được không?”.'),
    bay(['brackets, this time the other way round', 'dấu ngoặc, lần này ngược lại'], '`Depends(get_person)` without brackets, `Depends(allow("manager"))` with brackets. That is no contradiction. FastAPI wants a function in both cases: `get_person` **is** one, `allow("manager")` **gives** one. If you write `Depends(allow)`, FastAPI takes `roles` for a value from the query, and everybody gets a 422.', '`Depends(get_person)` thì không ngoặc, `Depends(allow("manager"))` thì có ngoặc. Không có gì mâu thuẫn. Cả hai lần FastAPI đều muốn một hàm: `get_person` **là** hàm, còn `allow("manager")` **cho ra** một hàm. Viết `Depends(allow)` thì FastAPI tưởng `roles` là giá trị lấy từ phần truy vấn, và ai cũng nhận 422.'),
    h('3. Is it your parcel?', '3. Đơn này có phải của bạn không?'),
    p('A customer may look at parcels. Not at all parcels. This question no role can answer; it needs the person **and** the thing. So the third dependency stands on two others. And because the answer decides about other people’s addresses, we do not believe it, we print the whole table:', 'Khách được xem đơn. Không phải đơn nào cũng được. Câu này không vai nào trả lời thay được; nó cần cả người **lẫn** món đồ. Vậy dependency thứ ba đứng trên hai cái kia. Và vì câu trả lời quyết định địa chỉ nhà người khác có lộ hay không, ta không tin suông mà in cả bảng ra:'),
    chay({ id: '3-3-don-cua-ai', o: '3-3-who', co: ['world.py'], tep: { 'mine.py': `
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient

from main import Me
from persons import PEOPLE, Person
from world import parcels

app = FastAPI()
PARCELS = parcels()


def may_see(me: Person, parcel: dict) -> bool:
    if me.role == "customer":
        return parcel["sender"] == me.id
    if me.role == "driver":
        return parcel["driver"] == me.id
    if me.role == "dispatcher":
        return parcel["depot"] == me.depot
    return me.role == "manager"


def my_parcel(code: str, me: Me) -> dict:
    parcel = PARCELS.get(code)
    if parcel is None or not may_see(me, parcel):
        raise HTTPException(404, f"no parcel {code}")
    return parcel


@app.get("/parcels/{code}")
def show(parcel: Annotated[dict, Depends(my_parcel)]):
    return {"code": parcel["code"], "receiver": parcel["receiver"]}


if __name__ == "__main__":
    client = TestClient(app)
    codes = ("SM-2001", "SM-2005", "SM-2011", "SM-0001")
    print("               ", *codes)
    for number in ("C10", "C08", "D09", "D07", "P01", "P02", "P03", "Q01"):
        who = PEOPLE[number]
        cells = []
        for code in codes:
            answer = client.get(f"/parcels/{code}", headers={"X-User": number})
            cells.append(f"{answer.status_code:<7}")
        print(f"{number} {who.role:<11}", *cells)
` }, lenh: 'uv run mine.py' }),
    p('Read it line by line and compare it with what the company wants. Such a table is the best test for rights that there is; in Lab 5 it runs over all routes by itself.', 'Đọc từng dòng rồi so với điều công ty muốn. Một bảng như vậy là bài test quyền tốt nhất có thể có; tới Lab 5 nó tự chạy qua mọi đường.'),
    p('And look at the number: a parcel of somebody else is a **404**, letter for letter the same as for a code that does not exist. A 403 would say: “it exists, but not for you”. Whoever counts from SM-2000 to SM-9999 then knows how many parcels you have, and which.', 'Và nhìn con số: đơn của người khác là **404**, giống từng chữ với một mã không tồn tại. Trả 403 tức là nói: “có đấy, nhưng không phải của bạn”. Ai đếm từ SM-2000 tới SM-9999 thì biết luôn bạn có bao nhiêu đơn, và là những đơn nào.'),
    hinh(`
 X-User: C08      /parcels/SM-2001
    │                    │
    ▼                    │
 get_person              │
    │  unknown ──▶ 401   │
    ▼                    ▼
 allow(…)            my_parcel
    │                    │
    │  wrong role        │  not there,
    │  ──▶ 403           │  or not yours
    ▼                    │  ──▶ 404
 the route ◀─────────────┘
`, `
 X-User: C08      /parcels/SM-2001
    │                    │
    ▼                    │
 get_person              │
    │  không rõ ──▶ 401  │
    ▼                    ▼
 allow(…)            my_parcel
    │                    │
    │  sai vai           │  không có,
    │  ──▶ 403           │  hoặc của người khác
    ▼                    │  ──▶ 404
 đường ◀─────────────────┘
`),
    kexau('A name tag is no lock. `uv run ask.py /takings X-User:Q01`, and you are the boss. That sounds silly, and yet it stands on real servers: the gateway in front checks the login and passes on a header with the name, and the service behind believes it. Whoever reaches the service directly, or sends the header along from outside while the gateway forgets to delete it, is whoever they want to be.\nDefence: a proof that nobody can write for themselves, checked by the service itself (a signed token, Lessons 5.2 and 5.3). If you must live with such a header: the gateway deletes it from **every** request first, and the service can only be reached through the gateway.', 'Thẻ tên không phải ổ khoá. `uv run ask.py /takings X-User:Q01`, và bạn là sếp. Nghe ngớ ngẩn, vậy mà trên máy chủ thật vẫn có: cổng phía trước kiểm đăng nhập rồi chuyển tiếp một header mang tên người, còn dịch vụ phía sau thì tin. Ai chạm thẳng được vào dịch vụ đó, hoặc gửi kèm header từ ngoài mà cổng quên xoá, thì muốn là ai cũng được.\nCách phòng: một bằng chứng không ai tự viết được, do chính dịch vụ kiểm (token có chữ ký, Bài 5.2 và 5.3). Nếu buộc phải sống chung với header như vậy: cổng xoá nó khỏi **mọi** yêu cầu trước đã, và chỉ đi qua cổng mới tới được dịch vụ.'),
  ],
  lab: { phut: 40, viec: [
    ['In `gate.py` (the files `persons.py` and `main.py` of this lesson lie next to it) a function `in_depot` : it needs the person and the path parameter `depot`. The manager may go everywhere, a dispatcher only into their own depot; every other person gets a 403 with `not your depot`.', 'Trong `gate.py` (đặt cạnh `persons.py` và `main.py` của bài này), viết hàm `in_depot`: nó cần người đang hỏi và tham số đường dẫn `depot`. Quản lý đi đâu cũng được, điều phối chỉ vào kho của mình; ai khác thì 403 kèm `not your depot`.'],
    ['A router with the prefix `/depots/{depot}` and `in_depot` at the router, not at the routes. Two routes: `/drivers` gives the ids of the drivers of the depot, sorted; `/waiting` the number of waiting parcels.', 'Một router có tiền tố `/depots/{depot}` và đặt `in_depot` ở router, không đặt ở từng đường. Hai đường: `/drivers` trả về mã các tài xế của kho, đã sắp xếp; `/waiting` trả về số đơn đang chờ.'],
    ['A route `/my/parcels` outside of the router, for customers and drivers only (403 otherwise): how many parcels can this person see? Use `may_see` from `mine.py`.', 'Một đường `/my/parcels` nằm ngoài router, chỉ cho khách và tài xế (không thì 403): người này thấy được bao nhiêu đơn? Dùng `may_see` trong `mine.py`.'],
  ], dat: ['the table below comes out the same.', 'bảng của bạn ra giống bảng bên dưới.'],
  giai: [chay({ id: '3-3-lab', o: '3-3-who', co: ['world.py'], tep: { 'gate.py': `
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, HTTPException

from main import Me
from mine import may_see
from persons import PEOPLE, Person
from roles import allow
from world import parcels

PARCELS = parcels().values()


def in_depot(depot: str, me: Me) -> None:
    own = me.role == "dispatcher" and me.depot == depot
    if not own and me.role != "manager":
        raise HTTPException(403, "not your depot")


router = APIRouter(prefix="/depots/{depot}", dependencies=[Depends(in_depot)])


@router.get("/drivers")
def drivers(depot: str) -> list[str]:
    found = [p for p in PEOPLE.values() if p.role == "driver" and p.depot == depot]
    return sorted(person.id for person in found)


@router.get("/waiting")
def waiting(depot: str) -> int:
    return sum(p["depot"] == depot and p["status"] == "waiting" for p in PARCELS)


app = FastAPI()
app.include_router(router)


@app.get("/my/parcels")
def mine(me: Annotated[Person, Depends(allow("customer", "driver"))]) -> int:
    return sum(may_see(me, parcel) for parcel in PARCELS)
`, 'try_gate.py': `
#---
from fastapi.testclient import TestClient

from gate import app
from persons import PEOPLE

client = TestClient(app)
PATHS = ("/depots/HN/drivers", "/depots/HUE/waiting", "/my/parcels")
for number in ("P01", "P02", "Q01", "C08", "D09", "X99"):
    print(number, PEOPLE[number].depot if number in PEOPLE else "")
    for path in PATHS:
        answer = client.get(path, headers={"X-User": number})
        print(f"   {path:<22}{answer.status_code}  {answer.json()}")
` }, lenh: 'uv run try_gate.py' })] },
  tu: [['authentication', 'Who are you?', 'Bạn là ai?', 'xác thực'], ['authorisation', 'What may you do?', 'Bạn được làm gì?', 'phân quyền'], ['factory', 'A function that builds and returns a function.', 'Hàm dựng ra và trả về một hàm.', 'hàm tạo hàm']],
  chot: [['401: who are you? 403: not you. 404: there is nothing here for you.', '401: bạn là ai? 403: bạn thì không. 404: ở đây không có gì cho bạn.'], ['A role is not enough. Ask for each thing whose it is.', 'Có vai thôi chưa đủ. Với từng món, hãy hỏi nó của ai.'], ['Do not believe rights; print the table.', 'Đừng tin suông về quyền; hãy in bảng ra.']],
  nguon: [['FastAPI: Get current user', ['The same idea with a token.', 'Cũng ý này, với token.'], `${DOC}/tutorial/security/get-current-user/`]],
  lien: [[['Web Security 3.1', 'Web Security 3.1'], ['What happens when nobody asks whose it is.', 'Chuyện gì xảy ra khi không ai hỏi món đó của ai.'], '/courses/web-security/learn?lessonSlug=sec-3-1-idor']],
});

const B4 = bai({
  so: '3.4', slug: 'fa-3-4-dep-nang-cao', ten: ['Class-based dependencies and dependency overrides', 'Dependency dạng class và ghi đè dependency khi test'],
  h2: ['A doorman with a notebook, and a clock you can set', 'Người gác cửa có sổ tay, và cái đồng hồ chỉnh được'],
  moTa: 'Dependency cần nhớ thứ gì đó thì viết thành class: giới hạn ba lượt mỗi phút cho từng người; test chuyện của một phút trong một phần nghìn giây bằng cách thay đồng hồ; ghi đè sai tên thì test vẫn xanh mà không thử gì; phòng lưu trữ mở một lần lúc khởi động; và tám người cùng giành hai cái bàn, có và không có hàng chờ.',
  lead: ['A function forgets everything as soon as it is finished. A doorman must remember: who has been here today, and how often? And if the rule says “three times a minute”, how do you test it, does the test wait for a minute? Both questions have the same answer: hand in the thing that changes.', 'Hàm chạy xong là quên hết. Người gác cửa thì phải nhớ: hôm nay ai đã tới, mấy lần rồi? Và nếu luật là “ba lần một phút” thì test thế nào, bài test có ngồi chờ một phút không? Hai câu hỏi chung một câu trả lời: thứ gì hay thay đổi thì trao vào từ ngoài.'],
  khoi: [
    h('1. An object that can be called', '1. Một đối tượng gọi được như hàm'),
    p('`Depends` accepts everything that can be called. An object can be called if its class has the method `__call__`. In `__init__` stand the settings, in the attributes the memory, and `__call__` is the check that FastAPI runs for each request:', '`Depends` nhận mọi thứ gọi được. Đối tượng gọi được khi lớp của nó có phương thức `__call__`. Trong `__init__` là thiết lập, trong thuộc tính là trí nhớ, còn `__call__` là phép kiểm mà FastAPI chạy cho từng yêu cầu:'),
    chay({ id: '3-4-gac-cua', o: '3-4-doorman', motLan: true, co: ['ask.py'], app: 'main:app', tep: { 'main.py': `
from time import monotonic
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException


def clock() -> float:
    return monotonic()


class Limit:
    """⟦at most so many visits per person in so many seconds|||mỗi người tối đa bấy nhiêu lượt trong bấy nhiêu giây⟧"""

    def __init__(self, most: int, seconds: int):
        self.most, self.seconds = most, seconds
        self.visits: dict[str, list[float]] = {}

    def __call__(
        self,
        now: Annotated[float, Depends(clock)],
        x_user: Annotated[str, Header()] = "nobody",
    ) -> None:
        recent = [t for t in self.visits.get(x_user, []) if now - t < self.seconds]
        if len(recent) >= self.most:
            wait = int(recent[0] + self.seconds - now) + 1
            headers = {"Retry-After": str(wait)}
            raise HTTPException(429, "slowly, please", headers=headers)
        self.visits[x_user] = [*recent, now]


app = FastAPI(title="Tra Đơn")
gently = Limit(most=3, seconds=60)


@app.get("/quote", dependencies=[Depends(gently)])
def quote():
    return {"fee": 21_000}
` }, lenh: ['uv run ask.py /quote X-User:C01', 'uv run ask.py /quote X-User:C01', 'uv run ask.py /quote X-User:C01', 'uv run ask.py /quote X-User:C01', 'uv run ask.py /quote X-User:C02'] }),
    p('(`retry-after` counts down; yours may show a second or two less.) `gently` is **one** object for the whole server, therefore it remembers. A second one, `Limit(100, 3600)`, for another route has its own notebook. (There is a second use: `Depends(SomeClass)` with the class itself builds a new object for each request, and the parameters of `__init__` come from the query. A Pydantic model with `Query()`, Lesson 1.2, does the same with better errors.)', '(`retry-after` đếm lùi dần; máy bạn có thể ra ít hơn một hai giây.) `gently` là **một** đối tượng cho cả máy chủ, vì vậy nó nhớ được. Cái thứ hai, `Limit(100, 3600)`, cho đường khác thì có sổ riêng. (Còn cách dùng nữa: `Depends(SomeClass)` với chính lớp đó thì mỗi yêu cầu dựng một đối tượng mới, tham số của `__init__` lấy từ phần truy vấn. Model Pydantic với `Query()` ở Bài 1.2 làm được việc đó mà báo lỗi rõ hơn.)'),
    bay(['the notebook lies in one process', 'cuốn sổ chỉ nằm trong một tiến trình'], 'With four worker processes there are four notebooks, and C01 may come twelve times. After a restart they are empty. For a real limit the numbers belong into a common place such as Redis (Lesson 8.4).', 'Chạy bốn tiến trình là có bốn cuốn sổ, và C01 tới được mười hai lần. Khởi động lại thì sổ trắng. Muốn giới hạn thật thì con số phải nằm ở chỗ dùng chung, như Redis (Bài 8.4).'),
    h('2. The test sets the clock', '2. Bài test chỉnh đồng hồ'),
    p('Why did we make a dependency out of a single line, `monotonic()`? For this moment. `app.dependency_overrides` is a dict: “instead of this function, take that one”.', 'Vì sao một dòng `monotonic()` mà cũng làm thành dependency? Chính là cho lúc này. `app.dependency_overrides` là một dict: “thay vì hàm này, hãy lấy hàm kia”.'),
    chay({ id: '3-4-test', o: '3-4-doorman', tep: { 'test_limit.py': `
import pytest
from fastapi.testclient import TestClient

from main import app, clock, gently


@pytest.fixture
def time():
    """⟦a clock that only moves when the test moves it|||đồng hồ chỉ nhích khi bài test nhích nó⟧"""
    hands = {"now": 1000.0}
    app.dependency_overrides[clock] = lambda: hands["now"]
    gently.visits.clear()
    yield hands
    app.dependency_overrides.clear()


def visit(name: str) -> int:
    return TestClient(app).get("/quote", headers={"X-User": name}).status_code


def test_fourth_visit_is_too_much(time):
    assert [visit("C01") for _ in range(4)] == [200, 200, 200, 429]
    assert visit("C02") == 200


def test_after_a_minute_the_door_opens_again(time):
    assert [visit("C01") for _ in range(4)][-1] == 429
    time["now"] += 59.9
    assert visit("C01") == 429
    time["now"] += 0.1
    assert visit("C01") == 200
` }, lenh: 'uv run pytest -q' }),
    p('A minute has passed, and the test took a moment. Not a line of `main.py` knows that it is being tested. In the same way you exchange the archive, the current person, the sending of an SMS. That is the real reason for dependencies: not saving lines, but **being able to exchange what is outside of your control**.', 'Một phút đã trôi qua, mà bài test chỉ mất một thoáng. Không dòng nào trong `main.py` biết mình đang bị test. Bạn thay phòng lưu trữ, thay người đang hỏi, thay việc gửi tin nhắn cũng theo cách đó. Đây mới là lý do thật của dependency: không phải để đỡ vài dòng, mà để **thay được những thứ nằm ngoài tầm tay mình**.'),
    bay(['an override that nobody uses', 'ghi đè mà không ai dùng'], 'The key must be exactly the function that stands in `Depends(…)`. If you import another one, or write the name of a helper that is called directly, FastAPI says nothing: the dict simply has an entry that nobody asks for, and your test speaks to the real clock, the real database, the real SMS provider. So let every override be **noticed** once: check a value that only the replacement can give.', 'Khoá trong dict phải là đúng hàm nằm trong `Depends(…)`. Nhập nhầm hàm khác, hoặc ghi tên một hàm phụ được gọi trực tiếp, thì FastAPI không nói gì: trong dict chỉ có thêm một dòng chẳng ai hỏi tới, và bài test của bạn đang nói chuyện với đồng hồ thật, cơ sở dữ liệu thật, nhà mạng thật. Vì vậy hãy để mỗi lần ghi đè **lộ ra** một lần: kiểm một giá trị mà chỉ bản thay thế mới cho được.'),
    h('3. Open once, close once', '3. Mở một lần, đóng một lần'),
    p('Until now our archive lay as a global variable in the file: it was opened as soon as somebody imported the file, and closed never. Since version 0.166 a dependency can live as long as the server:', 'Tới giờ phòng lưu trữ của ta là một biến toàn cục nằm trong tệp: ai nhập tệp là nó mở, và không bao giờ đóng. Từ bản 0.166, dependency sống được lâu bằng máy chủ:'),
    chay({ id: '3-4-ca-doi', o: '3-4-lifetime', co: ['world.py', 'desk.py'], tep: { 'main.py': `
from typing import Annotated

from fastapi import Depends, FastAPI

from desk import Archive, Desk


def get_archive():
    print("the archive opens")
    yield Archive()
    print("the archive closes")


Records = Annotated[Archive, Depends(get_archive, scope="lifespan")]


def get_desk(archive: Records):
    with archive.desk() as desk:
        yield desk


app = FastAPI()


@app.get("/parcels/{code}")
def show(code: str, desk: Annotated[Desk, Depends(get_desk)]):
    return f"{desk.parcel(code)['status']}, read at desk {desk.number}"
`, 'a_day.py': `
from fastapi.testclient import TestClient

from desk import Archive
from main import app, get_archive

with TestClient(app) as client:
    for code in ("SM-2001", "SM-2002"):
        print(client.get(f"/parcels/{code}").json())

small = Archive(desks=1)
app.dependency_overrides[get_archive] = lambda: small
with TestClient(app) as client:
    print(client.get("/parcels/SM-2001").json(), "of the small archive")
` }, lenh: 'uv run a_day.py' }),
    p('Three lifetimes, and the names say it: `function` ends with your function, `request` with the request, `lifespan` with the server. The archive is there for all, each request takes its own desk from it. `with TestClient(app)` plays start and stop; without `with` there is no start, and FastAPI complains loudly. In the second part the test has slipped its own archive in, and the real one was not even opened.', 'Ba vòng đời, tên gọi đã nói rõ: `function` hết khi hàm của bạn hết, `request` hết cùng yêu cầu, `lifespan` hết cùng máy chủ. Phòng lưu trữ dùng chung cho tất cả, mỗi yêu cầu lấy một bàn riêng ở đó. `with TestClient(app)` đóng vai lúc bật và lúc tắt; không có `with` thì không có lúc bật, và FastAPI sẽ kêu to. Ở phần hai, bài test đã đưa phòng lưu trữ của nó vào, và phòng thật thậm chí không mở.'),
    h('4. Two desks, eight people', '4. Hai cái bàn, tám người'),
    chay({ id: '3-4-dong-nguoi', o: '3-4-crowd', motLan: true, co: ['world.py', 'desk.py'], tep: { 'crowd.py': `
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from time import sleep
from typing import Annotated

from fastapi import Depends, FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

from desk import Archive, NoDesk

archive = Archive(desks=2, wait=0.1)
app = FastAPI()


@app.exception_handler(NoDesk)
def full(request: Request, error: NoDesk):
    return JSONResponse({"detail": str(error)}, 503)


def get_desk():
    with archive.desk() as desk:
        yield desk


Crowded = Annotated[object, Depends(get_desk)]
InLine = Annotated[object, Depends(get_desk, max_concurrency=2)]


@app.get("/crowded")
def crowded(desk: Crowded):
    sleep(0.3)


@app.get("/in-line")
def in_line(desk: InLine):
    sleep(0.3)


with TestClient(app) as client, ThreadPoolExecutor(8) as eight:
    for path in ("/crowded", "/in-line"):
        answers = eight.map(lambda _: client.get(path).status_code, range(8))
        print(f"{path:<9}", dict(sorted(Counter(answers).items())))
` }, lenh: 'uv run crowd.py' }),
    p('Eight people, two desks, each needs 0.3 seconds and nobody waits longer than 0.1. Without order, six are sent away. With `max_concurrency=2` (since 0.163) FastAPI lets only two in at a time; the others stand in line without occupying a thread. It counts per `Depends` object, so write it into **one** alias, as here. A line has no end by itself, though: with a thousand people the last one waits minutes. How long a line may become is the topic of Chapter 13.', 'Tám người, hai cái bàn, mỗi người cần 0,3 giây và không ai chờ quá 0,1. Không có thứ tự thì sáu người bị đuổi về. Với `max_concurrency=2` (từ 0.163), FastAPI chỉ cho vào hai người một lượt; những người còn lại xếp hàng mà không chiếm luồng nào. Nó đếm theo từng đối tượng `Depends`, nên hãy viết vào **một** bí danh, như ở đây. Nhưng hàng thì không tự có điểm dừng: một nghìn người thì người cuối chờ mấy phút. Hàng được dài tới đâu là chuyện của Chương 13.'),
    kexau('A doorman who asks “what is your name?” and believes the answer is easy to cheat: `X-User: C01`, `C02`, `C03` … and each name has its three visits. It gets worse: every invented name is a new line in `self.visits` that is never deleted. A few million requests with random names, and the memory of the server is full. We have built a limit against abuse, and it is the abuse’s tool.\nDefence: count by something the caller cannot choose (the checked person, the address as your own proxy sees it), put a ceiling on the notebook and throw old lines away, or leave the counting to a store that forgets by itself.', 'Người gác cửa hỏi “bạn tên gì?” rồi tin luôn thì rất dễ bị lừa: `X-User: C01`, `C02`, `C03` … và mỗi cái tên lại có ba lượt. Còn tệ hơn: mỗi cái tên bịa là một dòng mới trong `self.visits`, không bao giờ bị xoá. Vài triệu yêu cầu với tên ngẫu nhiên là bộ nhớ máy chủ đầy. Ta dựng giới hạn để chống lạm dụng, và nó thành công cụ cho kẻ lạm dụng.\nCách phòng: đếm theo thứ mà bên gọi không tự chọn được (người đã được kiểm, địa chỉ do chính proxy của bạn thấy), đặt trần cho cuốn sổ và vứt các dòng cũ, hoặc giao việc đếm cho một kho tự biết quên.'),
  ],
  lab: { phut: 40, viec: [
    ['In `post.py`: a dependency `today` that returns the date of today as text (`date.today().isoformat()`), and a class `PerDay` with `__init__(self, most)`. Called for a request, it counts per person (header `X-User`, required) and per day and raises a 429 with `enough for today` when `most` is reached. It keeps **only the present day** in its memory.', 'Trong `post.py`: một dependency `today` trả về ngày hôm nay dưới dạng chữ (`date.today().isoformat()`), và lớp `PerDay` có `__init__(self, most)`. Khi được gọi cho một yêu cầu, nó đếm theo từng người (header `X-User`, bắt buộc) và theo ngày, rồi ném 429 kèm `enough for today` khi đã đủ `most`. Trong bộ nhớ, nó **chỉ giữ ngày hiện tại**.'],
    ['`__call__` returns how many are left after this one. `POST /parcels` with a limit of 2 answers `{"left": …}`; `POST /labels` has a limit of its own, 1.', '`__call__` trả về còn lại mấy lượt sau lượt này. `POST /parcels` có giới hạn 2, trả lời `{"left": …}`; `POST /labels` có giới hạn riêng, 1.'],
    ['Call your two objects `parcels_limit` and `labels_limit`; the memory is a dict `counts`.', 'Đặt tên hai đối tượng là `parcels_limit` và `labels_limit`; bộ nhớ là một dict tên `counts`.'],
  ], dat: ['the test gives the output below. It changes the day, not your computer.', 'bài test ra đúng kết quả bên dưới. Nó đổi ngày, chứ không đổi máy của bạn.'],
  giai: [chay({ id: '3-4-lab', o: '3-4-lab', tep: { 'post.py': `
from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException


def today() -> str:
    return date.today().isoformat()


class PerDay:
    def __init__(self, most: int):
        self.most, self.day = most, ""
        self.counts: dict[str, int] = {}

    def __call__(
        self,
        day: Annotated[str, Depends(today)],
        x_user: Annotated[str, Header()],
    ) -> int:
        if day != self.day:
            self.day, self.counts = day, {}
        used = self.counts.get(x_user, 0)
        if used >= self.most:
            raise HTTPException(429, "enough for today")
        self.counts[x_user] = used + 1
        return self.most - used - 1


app = FastAPI()
parcels_limit, labels_limit = PerDay(2), PerDay(1)


@app.post("/parcels")
def send(left: Annotated[int, Depends(parcels_limit)]):
    return {"left": left}


@app.post("/labels")
def label(left: Annotated[int, Depends(labels_limit)]):
    return {"left": left}
`, 'try_post.py': `
#---
from fastapi.testclient import TestClient

from post import app, parcels_limit, today

day = {"is": "2026-12-24"}
app.dependency_overrides[today] = lambda: day["is"]
client = TestClient(app)


def post(path: str, who: str) -> None:
    answer = client.post(path, headers={"X-User": who} if who else {})
    text = answer.json() if answer.status_code != 422 else "who?"
    print(day["is"], path, who, answer.status_code, text)


for path, who in (
    ("/parcels", "C01"), ("/parcels", "C01"), ("/parcels", "C01"),
    ("/labels", "C01"), ("/labels", "C01"), ("/parcels", "C02"), ("/parcels", ""),
):
    post(path, who)
day["is"] = "2026-12-25"
post("/parcels", "C01")
print("kept in memory:", parcels_limit.counts)
` }, lenh: 'uv run try_post.py' })] },
  tu: [['callable', 'Anything you can put brackets behind.', 'Bất cứ thứ gì đặt được cặp ngoặc phía sau.', 'gọi được'], ['override', 'To put something else in the place of a dependency.', 'Đặt thứ khác vào chỗ của một dependency.', 'ghi đè'], ['lifespan', 'From the start of the server until its end.', 'Từ lúc máy chủ bật tới lúc tắt.', 'vòng đời máy chủ']],
  chot: [['Settings into `__init__`, the check into `__call__`.', 'Thiết lập vào `__init__`, phép kiểm vào `__call__`.'], ['Whatever a test must be able to change is a dependency: time, person, archive.', 'Thứ gì bài test cần đổi được thì làm thành dependency: thời gian, người, kho.'], ['Clear the overrides after every test.', 'Test xong là xoá mọi ghi đè.']],
  nguon: [['FastAPI: Advanced dependencies', ['Classes, `max_concurrency`, `lifespan`.', 'Class, `max_concurrency`, `lifespan`.'], `${DOC}/advanced/advanced-dependencies/`], ['FastAPI: Testing with overrides', ['The dict and how to clear it.', 'Cái dict đó và cách xoá.'], `${DOC}/advanced/testing-dependencies/`]],
  lien: [[['Python 7.2', 'Python 7.2'], ['Fixtures: preparing and clearing up in tests.', 'Fixture: chuẩn bị và dọn dẹp trong test.'], '/courses/python/learn?lessonSlug=py-7-2-fixture']],
});

const CHAM = chay({ id: '3-5-cham', o: '3-5-lab', co: ['world.py', 'desk.py', 'check_lab3.py'], tep: { 'main.py': GIAI }, lenh: 'uv run check_lab3.py' });

const B5 = bai({
  so: '3.5', slug: 'fa-3-5-lab', ten: ['Lab 3: one session per request, always closed', 'Lab 3: mỗi yêu cầu một session, lúc nào cũng đóng'],
  h2: ['The driver’s round', 'Một chuyến giao hàng'],
  moTa: 'Năm đường quanh một chuyến giao hàng: ai cũng chỉ thấy đơn của mình, tài xế báo giao cả chuyến trong một lần, điều phối báo thất lạc; mỗi yêu cầu nhiều nhất một cái bàn và lúc nào cũng trả lại, một chuyến lưu trọn hoặc không lưu gì. Bộ chấm đưa phòng lưu trữ của nó vào qua dependency_overrides, đếm bàn, đếm commit, rồi tự làm hỏng giữa chừng.',
  lead: ['Seven in the evening. A driver has delivered fourteen parcels and presses the button once. The answer must be “14 delivered” or “nothing was saved, and here is why”. What must never happen: eight are delivered, six are not, and nobody knows which.', 'Bảy giờ tối. Một tài xế giao xong mười bốn đơn và bấm nút đúng một lần. Câu trả lời phải là “đã giao 14” hoặc “chưa lưu gì, và đây là lý do”. Điều không bao giờ được xảy ra: tám đơn đã giao, sáu đơn chưa, và không ai biết là những đơn nào.'],
  khoi: [
    h('1. What can be exchanged', '1. Thứ thay được'),
    p('In `main.py` there are three names that the marker imports: `app`, `get_archive` and `get_now`. `get_archive` gives the one `Archive` of your program; every request gets its desk from the archive that `Depends(get_archive)` hands in. `get_now` gives the present time as a text; all new events take their time from there. (Our data stand still at 24 December 2026, so a fixed text such as `2026-12-24T12:00:00+07:00` is enough here.) Both need no parameters. The marker exchanges the two by `app.dependency_overrides`, so whoever goes past them loses the points. The people stand in the archive as well: ask `desk.person(…)`, not `world.py`.', 'Trong `main.py` có ba tên mà bộ chấm nhập vào: `app`, `get_archive` và `get_now`. `get_archive` trao `Archive` duy nhất của chương trình; yêu cầu nào cũng lấy bàn từ phòng lưu trữ mà `Depends(get_archive)` đưa vào. `get_now` cho giờ hiện tại dưới dạng chữ; mọi sự kiện mới lấy giờ ở đó. (Dữ liệu của ta đứng yên ở ngày 24/12/2026, nên ở đây trả một chuỗi cố định như `2026-12-24T12:00:00+07:00` là đủ.) Cả hai không cần tham số. Bộ chấm thay hai cái này qua `app.dependency_overrides`, nên ai đi vòng qua chúng thì mất điểm. Danh sách người cũng nằm trong phòng lưu trữ: hãy hỏi `desk.person(…)`, đừng hỏi `world.py`.'),
    h('2. The contract', '2. Hợp đồng'),
    p('**Who:** the header `X-User`, a name tag as in Lesson 3.3. No tag or an unknown one: 401. That comes before every other check, also before a form with wrong fields. (One thing is faster than your code: a body that announces itself as JSON and cannot be read as JSON gets the 422 of FastAPI before any dependency runs. That is allowed here.)', '**Ai:** header `X-User`, thẻ tên như ở Bài 3.3. Không có thẻ hoặc thẻ lạ: 401. Việc này đứng trước mọi phép kiểm khác, kể cả trước tờ khai sai trường. (Có một thứ nhanh hơn mã của bạn: phần thân tự báo là JSON mà không đọc nổi thành JSON thì FastAPI trả 422 trước khi dependency nào chạy. Ở đây như vậy là được.)'),
    bang([['Question', 'Câu hỏi'], ['Who may', 'Ai được'], ['Good answer', 'Câu trả lời tốt'], ['Refusals', 'Từ chối']],
      ['`GET /v1/health`', ['everybody, also without a tag', 'mọi người, kể cả không thẻ'], '`{"ok": true}`', ''],
      ['`GET /v1/me`', ['everybody with a tag', 'ai có thẻ'], '`{id, name, role, depot}`', '401'],
      ['`GET /v1/parcels/{code}`', ['everybody with a tag', 'ai có thẻ'], ['the card', 'thẻ đơn'], '401, 404'],
      ['`POST /v1/parcels/{code}/lost`', ['dispatcher, manager', 'điều phối, quản lý'], ['the card afterwards', 'thẻ đơn sau đó'], '401, 403, 404, 409'],
      ['`POST /v1/deliveries`', ['driver, dispatcher, manager', 'tài xế, điều phối, quản lý'], '`{"delivered": 3}`', '401, 403, 404, 409, 422']),
    ul(['**The card:** exactly `code`, `receiver`, `depot`, `status`, `driver`, `events`; each event only `at` and `kind`, the oldest first.', '**Thẻ đơn:** đúng `code`, `receiver`, `depot`, `status`, `driver`, `events`; mỗi sự kiện chỉ có `at` và `kind`, cũ nhất đứng đầu.'],
      ['**Which parcels:** a customer those they send, a driver those they drive, a dispatcher those of their depot, the manager all. For anybody else a parcel does not exist: 404, letter for letter as for an unknown code (except for the code itself). This also holds for the two writing routes.', '**Đơn nào:** khách thấy đơn mình gửi, tài xế thấy đơn mình chở, điều phối thấy đơn của kho mình, quản lý thấy hết. Với người khác thì đơn đó không tồn tại: 404, giống từng chữ với một mã lạ (trừ chính cái mã). Hai đường ghi cũng theo luật này.'],
      ['**403** for the wrong role, before anybody looks at the parcel or at the form.', '**403** khi sai vai, trước khi nhìn tới đơn hay tờ khai.'],
      ['**Deliveries:** the form is `{"codes": ["SM-2014", …]}`, 1 to 20 texts, no other field, otherwise 422 (also for a body that is not JSON). The same code twice is refused, with 409 or 422 as you like.', '**Giao hàng:** tờ khai là `{"codes": ["SM-2014", …]}`, từ 1 tới 20 chuỗi, không trường nào khác, sai thì 422 (kể cả phần thân không phải JSON). Cùng một mã hai lần thì từ chối, 409 hay 422 tuỳ bạn.'],
      ['**What happens:** only a parcel that is `on_truck` can be delivered or get lost, otherwise 409. Its status becomes `delivered` or `lost`, and there is one new event of the same kind, `at` from `get_now`, `by` the person who asked.', '**Chuyện gì xảy ra:** chỉ đơn đang `on_truck` mới giao được hoặc thất lạc được, không thì 409. Trạng thái thành `delivered` hoặc `lost`, và có một sự kiện mới cùng loại, `at` lấy từ `get_now`, `by` là người đã hỏi.']),
    p('**The desks:**', '**Chuyện cái bàn:**'),
    ul(['No request takes more than one desk; `/v1/health` and a request without a tag take none.', 'Không yêu cầu nào lấy quá một bàn; `/v1/health` và yêu cầu không có thẻ thì không lấy bàn nào.'],
      ['When the answer has been given, every desk is free again, also after 403, 404, 409, 422 and 500.', 'Trả lời xong thì mọi bàn đều trống, kể cả sau 403, 404, 409, 422 và 500.'],
      ['One `commit()` for a request that has done something, however many parcels; none for all others. All or nothing.', 'Một `commit()` cho yêu cầu có làm việc, dù bao nhiêu đơn; không `commit()` cho mọi yêu cầu khác. Hoặc trọn vẹn, hoặc không gì cả.'],
      ['If `commit()` fails or something breaks in the middle: a number from 500 up, and nothing is saved.', '`commit()` hỏng hoặc có gì gãy giữa chừng: trả số từ 500 trở lên, và không lưu gì.'],
      ['If no desk becomes free: 503 with `Retry-After` in whole seconds, at least 1. Whoever waits for a desk must not hold up the others.', 'Không có bàn nào trống: 503 kèm `Retry-After` là số giây nguyên, ít nhất 1. Ai đang chờ bàn thì không được giữ chân người khác.']),
    p('How the refusals look otherwise is up to you; FastAPI’s own `{"detail": …}` is enough here.', 'Còn lời từ chối trông ra sao thì tuỳ bạn; dạng `{"detail": …}` có sẵn của FastAPI là đủ.'),
    hinh(`
 one request of the driver
   │
   ▼
 X-User? ─── no ──▶ 401, no desk taken
   │
   ▼
 desk ◀── get_archive()   none: 503
   │
   ▼
 who? may he? ───▶ 401, 403 ─────┐
   │                             │
   ▼                             │
 parcel 1, 2, 3 … in pencil      │
   │        └──▶ 404, 409, 422 ──┤
   ▼                             │
 commit() ───▶ fails: 500 ───────┤
   │                             │
   ▼                             ▼
 answer ───────────────▶ desk given back
`, `
 một yêu cầu của tài xế
   │
   ▼
 X-User? ─ không ─▶ 401, chưa lấy bàn
   │
   ▼
 bàn ◀── get_archive()   hết: 503
   │
   ▼
 ai? được không? ─▶ 401, 403 ────┐
   │                             │
   ▼                             │
 đơn 1, 2, 3 … bằng bút chì      │
   │        └──▶ 404, 409, 422 ──┤
   ▼                             │
 commit() ───▶ hỏng: 500 ────────┤
   │                             │
   ▼                             ▼
 trả lời ──────────────▶ bàn được trả lại
`),
    h('3. The marker and the points', '3. Bộ chấm và thang điểm'),
    p('This time no server has to run. `check_lab3.py` loads your `main.py`, hands in an archive of its own that counts desks and commits, and breaks things on purpose: the stamp is missing, the pencil breaks at the second parcel, all desks are taken.', 'Lần này không cần bật máy chủ. `check_lab3.py` nạp `main.py` của bạn, đưa vào phòng lưu trữ của riêng nó, có đếm bàn và đếm commit, rồi cố ý làm hỏng: mất con dấu, bút chì gãy ở đơn thứ hai, mọi bàn đều có người.'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Thirteen groups of questions, 5 points each', 'Mười ba nhóm câu hỏi, mỗi nhóm 5 điểm'], '`check_lab3.py`', '65'],
      [['No route repeats a check that is a dependency already', 'Không đường nào lặp lại phép kiểm đã có trong dependency'], ['a person', 'một người khác'], '10'],
      [['`test_round.py`: three tests of your own with `dependency_overrides`, one of them with an archive that fails', '`test_round.py`: ba bài test của riêng bạn, dùng `dependency_overrides`, một bài với phòng lưu trữ bị hỏng'], ['a person', 'một người khác'], '10'],
      [['Half a page: what the marker cannot see', 'Nửa trang giấy: những gì bộ chấm không thấy'], ['a person', 'một người khác'], '15']),
    p('How far to trust it: two solutions of different build (functions with `def` and a visible `commit()`; a class with `async def` that saves at the end) both get 65 points, and 70 mistakes that we planted ourselves one after the other all cost points. No stranger has tried it yet. With Lab 1 and Lab 2 another AI found holes at the first try (11 of 16 and 22 of 33 caught), so expect some here as well.', 'Tin nó tới đâu: hai lời giải dựng khác kiểu nhau (hàm viết bằng `def` với `commit()` nhìn thấy được; một lớp viết bằng `async def`, lưu ở cuối) đều đủ 65 điểm, và 70 lỗi do chính chúng tôi cài vào lần lượt từng cái đều mất điểm. Chưa có người lạ nào thử nó. Ở Lab 1 và Lab 2, một AI khác tìm ra lỗ ngay lần đầu (bắt được 11 trên 16 và 22 trên 33), nên ở đây chắc cũng còn.'),
    phaiRa(CHAM),
    bay(['the desk for the person', 'cái bàn để hỏi tên'], 'The people stand in the archive, too. Whoever takes a desk in `get_person` and another one in the route has two per request. With three desks and three requests at the same moment each has one and waits for its second, and nobody gets up. That is a **deadlock**. Our archive ends it after half a second with three 503s; a pool without a time limit waits forever. One dependency gives the desk, and everybody asks **it**; within a request it is the same one.', 'Danh sách người cũng nằm trong phòng lưu trữ. Ai lấy một bàn trong `get_person` rồi lấy bàn nữa trong đường thì mỗi yêu cầu tốn hai bàn. Có ba bàn mà ba yêu cầu tới cùng lúc: mỗi bên giữ một bàn và chờ bàn thứ hai, không ai chịu đứng dậy. Đó là **deadlock**. Phòng của ta chấm dứt chuyện đó sau nửa giây bằng ba số 503; một pool không đặt hạn chờ thì chờ mãi. Chỉ một dependency trao bàn, mọi nơi đều xin **nó**; trong một yêu cầu thì đó là cùng một cái bàn.'),
    ma('text', `
⟦Stuck?|||Bí à?⟧
  ⟦two desks for one request            3.1, part 2|||một yêu cầu hai bàn                 3.1, mục 2⟧
  ⟦not all desks are free               3.2, part 2|||bàn không về đủ                     3.2, mục 2⟧
  ⟦“200”, but nothing is saved          3.2, part 4|||“200” mà không lưu gì               3.2, mục 4⟧
  ⟦403 comes after 422                  3.3, part 2|||403 tới sau 422                     3.3, mục 2⟧
  ⟦nobody waits, all get a 503          1.6, part 2|||không ai chờ được, đều 503          1.6, mục 2⟧
`),
  ],
  lab: { phut: 120, viec: [
    ['Build the five routes in a new folder. Aim for 65 points.', 'Dựng năm đường trong một thư mục mới. Nhắm tới 65 điểm.'],
    ['Write `test_round.py` with three tests of your own. Before that, break your solution on purpose in three places and look whether the tests turn red.', 'Viết `test_round.py` với ba bài test của riêng bạn. Trước đó hãy cố ý làm hỏng lời giải ở ba chỗ, rồi xem test có đỏ không.'],
    ['Write the half page. Hints: two dispatchers report the same parcel at the same moment, one as lost, one as delivered; who wins? The server stops between `commit()` and the answer; what does the driver see, and what does he do then?', 'Viết nửa trang giấy. Gợi ý: hai người báo cùng một đơn đúng một lúc, người báo thất lạc, người báo đã giao; ai thắng? Máy chủ tắt ngay giữa `commit()` và câu trả lời; tài xế thấy gì, và sẽ làm gì tiếp?'],
  ], dat: ['`65 of 65 points`, your tests are green, and each of them has been red once.', '`65 of 65 points`, test của bạn xanh, và bài nào cũng từng đỏ một lần.'],
  giai: [p('One of many ways. The second solution, with which we tried the marker, is a class `Door`: roles and “saves or not” go into `__init__`, `__call__` checks tag, person and role, hands in the desk, and calls `commit()` behind the `yield`, with `scope="function"`.', 'Một trong nhiều cách. Lời giải thứ hai mà chúng tôi dùng để thử bộ chấm là một lớp `Door`: vai nào và “có lưu hay không” đặt vào `__init__`, `__call__` kiểm thẻ, người và vai, trao cái bàn, rồi gọi `commit()` sau chữ `yield`, với `scope="function"`.'), { ve: CHAM.ve }] },
  tu: [['transaction', 'Several changes that only count together.', 'Nhiều thay đổi chỉ có hiệu lực cùng nhau.', 'giao dịch'], ['deadlock', 'Everybody waits for something that somebody else in the circle holds.', 'Ai cũng chờ thứ mà người khác trong vòng đang giữ.', 'khoá chết']],
  chot: [['One request, one desk, given back whatever happens.', 'Một yêu cầu, một cái bàn, trả lại dù có chuyện gì.'], ['A round is saved as a whole or not at all.', 'Một chuyến thì lưu trọn, hoặc không lưu gì.'], ['Whoever can exchange the archive can test the accident.', 'Ai thay được phòng lưu trữ thì test được cả tai nạn.']],
});

const B6 = quiz({
  so: '3.6', slug: 'fa-3-6-quiz', ten: ['Chapter 3 quiz', 'Kiểm tra Chương 3'],
  moTa: '10 câu: tên hàm hay lời gọi, gọi một lần trong một yêu cầu, khoá ở router, thiếu finally, trước hay sau câu trả lời, commit ở đâu, 401 403 404, hàm dựng dependency, ghi đè sai tên, vòng đời.',
  lead: ['Ten small situations with desks, doors and doormen.', 'Mười tình huống nhỏ với bàn, cửa và người gác cửa.'],
  tuKiem: [['My Lab 3 has 65 points, and my own tests have been red once.', 'Lab 3 của tôi được 65 điểm, và test của tôi từng đỏ một lần.'], ['I can draw when a desk is taken and when it is given back.', 'Tôi vẽ được lúc nào lấy bàn, lúc nào trả bàn.'], ['I know why my `commit()` stands where it stands.', 'Tôi biết vì sao `commit()` của mình đặt ở đúng chỗ đó.']],
  vt: [1, 3, 0, 2, 0, 1, 3, 2, 1, 0],
  cau: [
    [['`def today(): …` needs no parameters. What belongs into the annotation?', '`def today(): …` không cần tham số. Trong phần chú thích kiểu phải viết gì?'], ['`Depends(today)`', '`Depends(today())`', '`Depends("today")`', '`today()`'], ['FastAPI wants the function itself and calls it for every request. With brackets it gets a text. Lesson 3.1.', 'FastAPI cần chính cái hàm và tự gọi nó ở mỗi yêu cầu. Có ngoặc thì nó nhận một đoạn chữ. Bài 3.1.']],
    [['A route and two of its dependencies all ask for `get_person`. How often does it run in one request?', 'Một đường và hai dependency của nó đều xin `get_person`. Trong một yêu cầu, hàm đó chạy mấy lần?'], [['Once', 'Một lần'], ['Twice', 'Hai lần'], ['Three times', 'Ba lần'], ['Once for the whole life of the server', 'Một lần cho cả đời máy chủ']], ['Within a request the value is kept; the next request asks again. Lesson 3.1.', 'Trong một yêu cầu thì giá trị được giữ lại; yêu cầu sau hỏi lại. Bài 3.1.']],
    [['All office routes hang on `APIRouter(dependencies=[Depends(from_the_office)])`. A colleague adds a route there and thinks of no lock. What holds?', 'Mọi đường của văn phòng treo trên `APIRouter(dependencies=[Depends(from_the_office)])`. Một đồng nghiệp thêm đường vào đó mà không nghĩ tới khoá. Chuyện gì xảy ra?'], [['The new route is locked as well', 'Đường mới cũng bị khoá'], ['The new route is open until it is restarted', 'Đường mới mở cho tới khi khởi động lại'], ['The server does not start', 'Máy chủ không khởi động'], ['Only GET is locked', 'Chỉ GET bị khoá']], ['The dependency belongs to the corridor, not to the room. Lesson 3.1.', 'Dependency thuộc về hành lang, không thuộc về từng phòng. Bài 3.1.']],
    [['`desk = archive.desk()`, `yield desk`, `desk.close()`, three plain lines. The route raises a 404. And the desk?', '`desk = archive.desk()`, `yield desk`, `desk.close()`, ba dòng trơn. Đường ném số 404. Còn cái bàn?'], [['It stays taken', 'Vẫn bị chiếm'], ['It is closed, a 404 is no crash', 'Được trả, vì 404 không phải sự cố'], ['It is closed after half a second', 'Được trả sau nửa giây'], ['It is closed with the next request', 'Được trả ở yêu cầu kế tiếp']], ['The error comes in at the `yield`, and the function ends there. `with` or `finally` helps. Lesson 3.2.', 'Lỗi ập vào ngay tại `yield`, và hàm kết thúc ở đó. Phải có `with` hoặc `finally`. Bài 3.2.']],
    [['Without `scope`, when does the part behind the `yield` run?', 'Không ghi `scope` thì phần sau `yield` chạy lúc nào?'], [['After the answer has been sent', 'Sau khi đã gửi câu trả lời'], ['Before the route begins', 'Trước khi vào đường'], ['When the server stops', 'Khi máy chủ tắt'], ['Between the route and the answer', 'Giữa đường và câu trả lời']], ['The default is `request`. With `scope="function"` it runs before the answer. Lesson 3.2.', 'Mặc định là `request`. Với `scope="function"` thì nó chạy trước câu trả lời. Bài 3.2.']],
    [['`commit()` stands behind the `yield`, without `scope`. The database refuses. What does the driver see?', '`commit()` nằm sau `yield`, không ghi `scope`. Cơ sở dữ liệu từ chối. Tài xế thấy gì?'], [['200, saved', '200, đã lưu'], ['500, an error', '500, có lỗi'], ['503, try again', '503, thử lại'], ['No answer at all', 'Không có câu trả lời nào']], ['The answer was on its way already; the error only stands in the log. Lesson 3.2.', 'Câu trả lời đã đi rồi; lỗi chỉ còn nằm trong nhật ký. Bài 3.2.']],
    [['Customer C01 asks for a parcel that belongs to C02. Which answer tells him the least?', 'Khách C01 hỏi một đơn của C02. Câu trả lời nào để lộ ít nhất?'], [['404, unknown code', '404, không thấy mã'], ['403, not for you', '403, không phải của bạn'], ['401, who are you?', '401, bạn là ai?'], ['200 with empty fields', '200 với các trường để trống']], ['A 403 confirms that the parcel exists. Lesson 3.3.', 'Số 403 xác nhận rằng đơn đó có thật. Bài 3.3.']],
    [['Why is it `Depends(allow("manager"))`, with brackets?', 'Vì sao lại viết `Depends(allow("manager"))`, có ngoặc?'], [['Because `allow` builds the function that FastAPI will call', 'Vì `allow` dựng ra cái hàm mà FastAPI sẽ gọi'], ['Because roles have to be checked at the start of the server', 'Vì vai phải được kiểm lúc máy chủ khởi động'], ['Because every dependency with a text needs brackets', 'Vì dependency nào có chữ cũng cần ngoặc'], ['It is a mistake; the brackets have to go', 'Đó là lỗi; phải bỏ ngoặc đi']], ['`Depends` gets a function in this case as well: the one that `allow` returns. Lesson 3.3.', 'Lần này `Depends` cũng nhận một hàm: cái hàm do `allow` trả về. Bài 3.3.']],
    [['A test writes `app.dependency_overrides[clock_helper] = …`, but the route has `Depends(clock)`. What happens?', 'Bài test ghi `app.dependency_overrides[clock_helper] = …`, còn đường thì dùng `Depends(clock)`. Chuyện gì xảy ra?'], [['The test still uses the real clock', 'Test vẫn dùng đồng hồ thật'], ['A `KeyError` when the test starts', 'Lỗi `KeyError` khi test bắt đầu'], ['FastAPI takes the most similar name', 'FastAPI lấy tên giống nhất'], ['Every request gets a 500', 'Yêu cầu nào cũng nhận 500']], ['The dict has an entry that nobody asks for. Check a value that only the replacement can give. Lesson 3.4.', 'Trong dict có một dòng chẳng ai hỏi tới. Hãy kiểm một giá trị mà chỉ bản thay thế mới cho được. Bài 3.4.']],
    [['One archive for all requests, opened at the start and closed at the end of the server. Which scope?', 'Một phòng lưu trữ cho mọi yêu cầu, mở lúc máy chủ bật và đóng lúc máy chủ tắt. Dùng scope nào?'], ['`scope="lifespan"`', '`scope="request"`', '`scope="function"`', '`use_cache=True`'], ['The desks come and go with the requests, the archive stays. Lesson 3.4.', 'Bàn thì tới rồi đi theo từng yêu cầu, còn phòng lưu trữ ở lại. Bài 3.4.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
