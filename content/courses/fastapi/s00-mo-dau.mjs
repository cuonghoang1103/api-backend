/** Mục 0: viết tay một máy chủ ASGI trước, rồi mới dùng FastAPI; sau đó tách dự án. Xem _KE-HOACH.md. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, tang, hinh, ma, chay, phaiRa, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const TG = ['world.py', 'ask.py'];

const B1 = bai({
  so: '0.1', slug: 'fa-0-1-cai-dat', ten: ['Installing FastAPI and running your first server', 'Cài đặt FastAPI và chạy server đầu tiên'],
  h2: ['A server in fifteen lines, and then without the pain', 'Một máy chủ mười lăm dòng, rồi viết lại cho đỡ khổ'],
  moTa: 'Tải dự án Tra Đơn; viết tay một ứng dụng ASGI mười lăm dòng để thấy máy chủ đưa cho mình cái gì; thấy nó trả đơn hàng cho cả lệnh xoá; viết lại bằng FastAPI và đếm xem được làm hộ những gì; gọi thẳng ứng dụng không cần máy chủ; trang /docs lấy từ đâu; ba lỗi ngày đầu: cổng bận, tệp tên fastapi.py, mở máy chủ cho cả quán cà phê.',
  lead: ['A shop owner rings Sao Mai Express: “Where is my parcel SM-2001?” Forty such calls a day. The answer lies in a file; somebody only has to look it up. Over this course you build the service that does it. Its name is “Tra Đơn”, look up a parcel. Today it answers its first question, twice: once by hand, once with FastAPI. After that you know what the framework does for you, and what it does not.', 'Chủ một cửa hàng gọi cho Sao Mai Express: “Đơn SM-2001 của tôi tới đâu rồi?” Mỗi ngày bốn mươi cuộc như thế. Câu trả lời nằm sẵn trong một tệp, chỉ cần có người tra. Suốt khoá này bạn dựng dịch vụ làm việc đó, tên là **Tra Đơn**. Hôm nay nó trả lời câu hỏi đầu tiên, hai lần: một lần viết tay, một lần bằng FastAPI. Xong bài, bạn biết framework làm hộ mình những gì, và không làm hộ những gì.'],
  khoi: [
    h('1. Get the project', '1. Lấy dự án về'),
    ol(['Download [fastapi-tra-don-v1.zip](/tai-lieu/fastapi-tra-don-v1.zip), unpack it, and open a terminal in the folder `tra-don`.', 'Tải [fastapi-tra-don-v1.zip](/tai-lieu/fastapi-tra-don-v1.zip), giải nén, mở cửa sổ lệnh trong thư mục `tra-don`.'],
      ['You need `uv` ([Python 6.1](/courses/python/learn?lessonSlug=py-6-1-uv)). Type `uv sync`: it fetches Python 3.14, FastAPI and the rest, in the versions with which this course was written.', 'Bạn cần `uv` ([Python 6.1](/courses/python/learn?lessonSlug=py-6-1-uv)). Gõ `uv sync`: nó tự lấy Python 3.14, FastAPI và những thứ còn lại, đúng phiên bản đã dùng khi viết khoá này.'],
      ['Some small programs are ready: `world.py` reads the data, `ask.py` sends one request, `many.py` sends a hundred. You never have to change them. Every name, address and telephone number is invented.', 'Có sẵn vài chương trình nhỏ: `world.py` đọc dữ liệu, `ask.py` gửi một yêu cầu, `many.py` gửi cả trăm. Bạn không phải sửa chúng. Mọi cái tên, địa chỉ và số điện thoại đều là bịa.']),
    p('**One folder for each example.** Above every example stands a line with 📁. `uv run fresh.py 0-1-bare` makes the clean folder `lessons/0-1-bare` with the ready-made files in it and tells you which `cd` to type. So no example ever overwrites another one, and none can break your own work. You need two terminals: one for the server, one for the questions. Go into the new folder with both of them, and stop the old server with Ctrl+C before you do.', '**Mỗi ví dụ một thư mục.** Phía trên ví dụ nào cũng có một dòng 📁. `uv run fresh.py 0-1-bare` tạo thư mục sạch `lessons/0-1-bare`, có sẵn các tệp cho sẵn, rồi cho biết phải gõ `cd` nào. Nhờ vậy không ví dụ nào ghi đè lên ví dụ khác, và không cái nào làm hỏng phần bạn tự làm. Bạn cần hai cửa sổ lệnh: một cho máy chủ, một để hỏi. Vào thư mục mới bằng cả hai, và nhớ bấm Ctrl+C tắt máy chủ cũ trước đã.'),
    p('The commands of this course are the same on Windows, macOS and Linux, because they are all Python programs. Where one differs, the lesson says so.', 'Lệnh trong khoá này giống nhau trên Windows, macOS và Linux, vì tất cả đều là chương trình Python. Chỗ nào khác, bài sẽ nói.'),
    ma('python', MA['world.py'].ma, 'world.py'),
    h('2. By hand', '2. Viết tay'),
    p('A Python web program has two parts. The **server** (ours is Uvicorn) sits at a port, reads the bytes of HTTP and writes them. The **application** thinks. Between them there is an agreement of one line: the application is an `async` function with three parameters. It is called **ASGI**. (`async` and `await` come from [Python 9.1](/courses/python/learn?lessonSlug=py-9-1-async-await).) Type this in:', 'Một chương trình web bằng Python có hai phần. **Máy chủ** (của ta là Uvicorn) ngồi ở một cổng, đọc các byte HTTP và viết trả lại. **Ứng dụng** lo suy nghĩ. Giữa hai bên có một thoả thuận gói trong một dòng: ứng dụng là một hàm `async` có ba tham số. Thoả thuận đó tên là **ASGI**. (`async` và `await` lấy từ [Python 9.1](/courses/python/learn?lessonSlug=py-9-1-async-await).) Hãy gõ:'),
    chay({ id: '0-1-tay', o: '0-1-bare', co: TG, app: 'bare:app', cuaSo: 'uv run uvicorn bare:app --port 8000', log: true, tep: { 'bare.py': `
import json

from world import parcels

PARCELS = parcels()
JSON = [(b"content-type", b"application/json")]


async def app(scope, receive, send):
    if scope["type"] != "http":  # ⟦start and end of the server|||lúc máy chủ bật và tắt⟧
        return
    print(scope["method"], scope["path"], scope["query_string"])
    parcel = PARCELS.get(scope["path"].split("/")[-1])
    status = 200 if parcel else 404
    body = json.dumps(parcel or {"detail": "Not Found"}).encode()
    await send({"type": "http.response.start", "status": status, "headers": JSON})
    await send({"type": "http.response.body", "body": body})
` }, lenh: ['uv run ask.py /parcels/SM-2001', 'uv run ask.py /parcels/SM-1', 'uv run ask.py DELETE /parcels/SM-2001 ⟨3⟩', 'uv run ask.py /invoices/SM-2001 ⟨3⟩'] }),
    p('It works. A dictionary called `scope` comes in, two dictionaries go out, and no framework is in sight. In the first terminal you see what your function has been told: a method, a path, and the part after the question mark as raw bytes.', 'Chạy được. Một từ điển tên `scope` đi vào, hai từ điển đi ra, không thấy framework nào. Ở cửa sổ thứ nhất là những gì hàm của bạn được cho biết: phương thức, đường dẫn, và phần sau dấu hỏi dưới dạng byte thô.'),
    p('Now read the last two answers again. Somebody asked to **delete** a parcel and got a cheerful 200. Nothing was deleted, but the caller believes it was. And somebody who asked for an **invoice** got a parcel: our function only looks at what stands behind the last slash. You did not write these mistakes; you only did not write the lines that prevent them. Look at the first answer, too: it carries `internal_note`, a field that is meant for the staff. It is empty here; for other parcels it is not.', 'Giờ đọc lại hai câu trả lời cuối. Có người đòi **xoá** một đơn và nhận về số 200 vui vẻ. Chẳng có gì bị xoá, nhưng bên gọi thì tin là đã xoá. Còn người hỏi **hoá đơn** thì nhận về một đơn hàng: hàm của ta chỉ nhìn phần sau dấu gạch chéo cuối cùng. Bạn đâu có viết ra những lỗi này; bạn chỉ chưa viết những dòng ngăn chúng. Nhìn cả câu trả lời đầu: nó mang theo `internal_note`, trường dành cho nhân viên. Ở đơn này thì trống, ở đơn khác thì không.'),
    h('3. The same with FastAPI', '3. Vẫn việc đó, bằng FastAPI'),
    p('Stop the first terminal with Ctrl+C and make the next folder. The new file is called `main.py`: without any further word, `fastapi dev` looks for the object `app` in the module `main`.', 'Bấm Ctrl+C ở cửa sổ thứ nhất để tắt, rồi tạo thư mục kế tiếp. Tệp mới tên là `main.py`: không dặn gì thêm thì `fastapi dev` tìm đối tượng `app` trong module `main`.'),
    chay({ id: '0-1-fastapi', o: '0-1-fastapi', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI, HTTPException

from world import parcels

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()


@app.get("/parcels/{code}")
def one_parcel(code: str):
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    return PARCELS[code]


@app.get("/price")
def price(weight_kg: float):
    return {"weight_kg": weight_kg, "fee": 15000 + 3000 * int(weight_kg)}
` }, lenh: ['uv run ask.py /parcels/SM-1', 'uv run ask.py DELETE /parcels/SM-2001', 'uv run ask.py /invoices/SM-2001', 'uv run ask.py /price weight_kg==2.5', 'uv run ask.py /price weight_kg==heavy'] }),
    p('`@app.get("/parcels/{code}")` says: when a GET comes for this path, call the function below, and hand it the part in braces as `code`. What we return becomes JSON. `ask.py` writes `name==value` for what a browser writes after the question mark. Compare with the handwork:', '`@app.get("/parcels/{code}")` nghĩa là: có GET tới đường này thì gọi hàm ngay dưới, và đưa cho nó phần trong ngoặc nhọn dưới tên `code`. Ta trả gì thì nó thành JSON. `ask.py` viết `tên==giá_trị` thay cho phần trình duyệt viết sau dấu hỏi. So với bản viết tay:'),
    bang([['What happens', 'Chuyện gì xảy ra'], ['By hand', 'Viết tay'], ['FastAPI', 'FastAPI']],
      [['A method nobody has planned', 'Phương thức không ai định làm'], ['200, a lie', '200, nói dối'], ['405, and the header `allow` says what is possible', '405, và header `allow` cho biết được làm gì']],
      [['A path nobody has planned', 'Đường không ai định làm'], ['200, by accident', '200, do tình cờ'], ['404', '404']],
      [['A number arrives as text', 'Con số tới dưới dạng chữ'], ['your work', 'bạn tự lo'], ['`weight_kg: float` makes it a number', '`weight_kg: float` biến nó thành số']],
      [['Something that is not a number', 'Thứ không phải số'], ['your work, or a crash', 'bạn tự lo, hoặc sập'], ['422 with the name of the field', '422 kèm tên trường sai']],
      [['The field for the staff', 'Trường dành cho nhân viên'], ['goes out', 'lọt ra ngoài'], ['**goes out as well** (Lesson 1.3)', '**cũng lọt ra ngoài** (Bài 1.3)']]),
    p('The last row is the important one. The framework does what follows from your declarations. It cannot know which field is a secret, who may see which parcel, or that two people press at the same moment. That is what the rest of this course is about.', 'Dòng cuối mới quan trọng. Framework chỉ làm những gì suy ra được từ lời khai báo của bạn. Nó không biết trường nào là bí mật, ai được xem đơn nào, hay hai người đang cùng bấm một lúc. Phần còn lại của khoá học nằm ở đó.'),
    h('4. It is still that one function', '4. Rốt cuộc vẫn là một hàm đó'),
    p('Has FastAPI replaced ASGI? No. `app` is an object that can be called with the same three parameters. We can do it ourselves, without a server and without a port:', 'FastAPI có thay thế ASGI không? Không. `app` là một đối tượng gọi được với đúng ba tham số ấy. Ta tự gọi được, không cần máy chủ, không cần cổng nào:'),
    chay({ id: '0-1-goi-thang', o: '0-1-fastapi', co: TG, tep: { 'by_hand.py': `
import asyncio

from main import app

SCOPE = {
    "type": "http",
    "method": "GET",
    "path": "/price",
    "query_string": b"weight_kg=2.5",
    "headers": [],
}


async def receive():
    return {"type": "http.request", "body": b""}


async def send(message):
    print(message)


asyncio.run(app(SCOPE, receive, send))
` }, lenh: 'uv run by_hand.py' }),
    p('This uses the `main.py` from above. Keep the picture: the server turns bytes into a dictionary, FastAPI turns the dictionary into arguments for your function, and everything runs back the same way. In Chapter 9 a test client will do exactly what `by_hand.py` does, and that is why tests need no open port.', 'Đoạn này dùng `main.py` ở trên. Hãy giữ lấy hình ảnh này: máy chủ biến byte thành từ điển, FastAPI biến từ điển thành tham số cho hàm của bạn, rồi mọi thứ đi ngược lại đúng đường đó. Ở Chương 9, bộ gửi thử sẽ làm đúng những gì `by_hand.py` làm, và vì thế test không cần mở cổng.'),
    hinh(`
  browser,     bytes    ┌─────────┐  scope,   ┌─────────┐  code=...  ┌──────────┐
  app,       ─────────▶ │ Uvicorn │ ────────▶ │ FastAPI │ ─────────▶ │   your   │
  ask.py     ◀───────── │ (port)  │ ◀──────── │  (app)  │ ◀───────── │ function │
               bytes    └─────────┘  2 dicts  └─────────┘  a dict    └──────────┘
`, `
  trình duyệt,  byte    ┌─────────┐  scope,   ┌─────────┐  code=...  ┌──────────┐
  ứng dụng,  ─────────▶ │ Uvicorn │ ────────▶ │ FastAPI │ ─────────▶ │ hàm của  │
  ask.py     ◀───────── │ (cổng)  │ ◀──────── │  (app)  │ ◀───────── │   bạn    │
                byte    └─────────┘ 2 từ điển └─────────┘  từ điển   └──────────┘
`),
    h('5. The page that writes itself', '5. Trang tự viết ra chính nó'),
    p('With the server running, open `http://127.0.0.1:8000/docs`. Both routes are there with their parameters, and “Try it out”, then “Execute”, sends a real request. Nobody has written this page. FastAPI makes a description of all routes at `/openapi.json`, and the page draws it. The drawing program itself (Swagger UI) comes from the Internet: without a connection `/docs` stays white, while your API works as before.', 'Trong lúc máy chủ đang chạy, mở `http://127.0.0.1:8000/docs`. Cả hai đường đều có mặt với các tham số, bấm “Try it out” rồi “Execute” là gửi yêu cầu thật. Không ai viết trang này cả. FastAPI tạo một bản mô tả mọi đường ở `/openapi.json`, còn trang web thì vẽ nó ra. Riêng chương trình vẽ (Swagger UI) thì lấy từ Internet: mất mạng thì `/docs` trắng tinh, trong khi API của bạn vẫn chạy như thường.'),
    p('The command `fastapi dev` restarts the server whenever you save a file. `fastapi run` does not; it is for real use (Chapter 10). There is also `fastapi deploy`: it uploads your project to the hosting service of the makers. Do not type it by accident.', 'Lệnh `fastapi dev` tự khởi động lại máy chủ mỗi khi bạn lưu tệp. `fastapi run` thì không; nó dành cho lúc chạy thật (Chương 10). Còn có `fastapi deploy`: nó tải dự án của bạn lên dịch vụ chạy hộ của chính nhóm làm FastAPI. Đừng gõ nhầm.'),
    h('6. Three mishaps of the first day', '6. Ba tai nạn của ngày đầu'),
    p('**The port is busy.** The server from this morning is still running in another window:', '**Cổng đang bận.** Máy chủ bật hồi sáng vẫn còn chạy ở một cửa sổ khác:'),
    chay({ id: '0-1-cong-ban', o: '0-1-fastapi', co: TG, app: 'main:app', lenh: 'uv run uvicorn main:app --port 8000 ⟨3⟩' }),
    p('That was `main.py` a second time. (macOS says 48, Linux 98, Windows 10048; the words are the same.) Close the old window, or take another port. A second kind of silence: you save a file with a mistake in it, `fastapi dev` keeps the port but no longer answers, and `ask.py` says so after three seconds. The reason stands in the first terminal. Another port goes like this: `uv run fastapi dev --port 8001`. For `ask.py`, set the address first: `API=http://127.0.0.1:8001 uv run ask.py /docs` on macOS and Linux; on Windows `$env:API="http://127.0.0.1:8001"` on a line of its own.', 'Đó là `main.py` bật lần thứ hai. (macOS báo số 48, Linux 98, Windows 10048; ý thì như nhau.) Tắt cửa sổ cũ, hoặc dùng cổng khác. Còn một kiểu im lặng nữa: bạn lưu một tệp đang có lỗi, `fastapi dev` vẫn giữ cổng nhưng không trả lời, và sau ba giây `ask.py` sẽ nói như vậy. Lý do nằm ở cửa sổ thứ nhất. Muốn dùng cổng khác thì: `uv run fastapi dev --port 8001`. Khi đó phải cho `ask.py` biết địa chỉ: macOS và Linux gõ `API=http://127.0.0.1:8001 uv run ask.py /docs`; Windows gõ `$env:API="http://127.0.0.1:8001"` trên một dòng riêng trước đã.'),
    p('**A file called `fastapi.py`.** Many people name their first attempt after the thing they are trying:', '**Một tệp tên là `fastapi.py`.** Nhiều người đặt tên lần thử đầu tiên theo chính thứ đang thử:'),
    chay({ id: '0-1-trung-ten', o: '0-1-name', tep: { 'fastapi.py': `
from fastapi import FastAPI

app = FastAPI()
` }, lenh: 'uv run python fastapi.py ⟨1⟩' }),
    p('Python looks into your folder first, finds your file, and imports it from itself. Rename it. The same happens with `pydantic.py`, `starlette.py` and `uvicorn.py`.', 'Python tìm trong thư mục của bạn trước, gặp tệp của bạn, và thế là nó nạp chính nó. Đổi tên tệp đi. `pydantic.py`, `starlette.py` và `uvicorn.py` cũng bị y như vậy.'),
    bay(['`/docs` works, but not from my phone', '`/docs` mở được, nhưng điện thoại thì không'], '`fastapi dev` listens at `127.0.0.1`, which means: only programs on this computer. The advice you find everywhere is `--host 0.0.0.0`. It works, and it opens the door to everybody in the same network. Read the next box before you use it.', '`fastapi dev` nghe ở `127.0.0.1`, tức là chỉ chương trình trên chính máy này. Lời khuyên gặp khắp nơi là thêm `--host 0.0.0.0`. Có tác dụng thật, và nó mở cửa cho mọi người trong cùng mạng. Đọc khung dưới đây trước khi dùng.'),
    kexau('You sit in a coffee shop and develop with `--host 0.0.0.0`. The person at the next table scans the network, finds port 8000, opens `/docs`, and has a complete list of your routes with a button for each. No password is asked, because you will only build that in Chapter 5.\nDefence: stay at `127.0.0.1` while you develop; with `fastapi run` remember that `0.0.0.0` is its **default**; and if a phone has to get in, do it in a network that you trust and close it afterwards.', 'Bạn ngồi ở quán cà phê và lập trình với `--host 0.0.0.0`. Người bàn bên quét mạng, thấy cổng 8000, mở `/docs`, và có trong tay danh sách đầy đủ các đường của bạn, mỗi đường một cái nút. Không ai hỏi mật khẩu, vì tới Chương 5 bạn mới dựng nó.\nCách phòng: lúc lập trình cứ ở `127.0.0.1`; dùng `fastapi run` thì nhớ rằng `0.0.0.0` là **mặc định** của nó; còn nếu phải cho điện thoại vào thì làm ở mạng mình tin được, xong thì tắt.'),
  ],
  lab: { phut: 35, viec: [
    ['Repair `bare.py`: every method except GET gets status 405, the header `allow: GET` and the body `{"detail": "Method Not Allowed"}`; every path that does not begin with `/parcels/` gets 404. `ask.py` shows the header `allow` by itself.', 'Sửa `bare.py`: mọi phương thức khác GET nhận mã 405, header `allow: GET` và thân `{"detail": "Method Not Allowed"}`; mọi đường không bắt đầu bằng `/parcels/` nhận 404. `ask.py` tự hiện header `allow`.'],
    ['Add to `main.py` the route `/depots/{depot}/waiting`: how many parcels of this depot have the status `waiting`? Answer in the form `{"depot": "XX", "waiting": 5}`. An unknown depot gets 404 with the detail `no depot XX`. The three depots are HN, HUE and SG.', 'Thêm vào `main.py` đường `/depots/{depot}/waiting`: kho này có bao nhiêu đơn đang ở trạng thái `waiting`? Trả lời theo dạng `{"depot": "XX", "waiting": 5}`. Kho lạ thì 404 với detail là `no depot XX`. Ba kho là HN, HUE và SG.'],
    ['Count: how many lines of your two programs are about parcels, and how many about HTTP?', 'Đếm xem: trong hai chương trình của bạn, bao nhiêu dòng nói về đơn hàng, bao nhiêu dòng nói về HTTP?'],
  ], dat: ['`ask.py` shows the same as below, for both programs.', '`ask.py` hiện đúng như bên dưới, với cả hai chương trình.'],
  giai: [
    chay({ id: '0-1-lab-tay', o: '0-1-lab', co: TG, app: 'bare:app', cuaSo: 'uv run uvicorn bare:app --port 8000', tep: { 'bare.py': `
import json

from world import parcels

PARCELS = parcels()


async def app(scope, receive, send):
    if scope["type"] != "http":
        return
    headers = [(b"content-type", b"application/json")]
    path = scope["path"]
    status, answer = 404, {"detail": "Not Found"}
    if scope["method"] != "GET":
        status, answer = 405, {"detail": "Method Not Allowed"}
        headers.append((b"allow", b"GET"))
    elif path.startswith("/parcels/"):
        parcel = PARCELS.get(path.removeprefix("/parcels/"))
        if parcel:
            status, answer = 200, parcel
    body = json.dumps(answer).encode()
    start = {"type": "http.response.start", "status": status, "headers": headers}
    await send(start)
    await send({"type": "http.response.body", "body": body})
` }, lenh: ['uv run ask.py DELETE /parcels/SM-2001', 'uv run ask.py /invoices/SM-2001', 'uv run ask.py /parcels/SM-2001 ⟨5⟩'] }),
    chay({ id: '0-1-lab-kho', o: '0-1-lab', co: TG, app: 'main:app', tep: { 'main.py': `
from fastapi import FastAPI, HTTPException

from world import parcels, rows

app = FastAPI(title="Tra Đơn")
PARCELS = parcels()
DEPOTS = [row["id"] for row in rows("depots")]


@app.get("/depots/{depot}/waiting")
def waiting(depot: str):
    if depot not in DEPOTS:
        raise HTTPException(404, f"no depot {depot}")
    here = [p for p in PARCELS.values() if p["depot"] == depot]
    return {"depot": depot, "waiting": sum(p["status"] == "waiting" for p in here)}
` }, lenh: ['uv run ask.py /depots/HN/waiting', 'uv run ask.py /depots/HUE/waiting', 'uv run ask.py /depots/SG/waiting', 'uv run ask.py /depots/DN/waiting'] }),
  ] },
  tu: [['ASGI', 'The agreement between server and application: an async function with scope, receive and send.', 'Thoả thuận giữa máy chủ và ứng dụng: một hàm async nhận scope, receive và send.'], ['server', 'The program at the port; it speaks HTTP. Here: Uvicorn.', 'Chương trình ngồi ở cổng, nói HTTP. Ở đây là Uvicorn.', 'máy chủ'], ['route', 'A method and a path with the function that answers them.', 'Một phương thức và một đường dẫn, kèm hàm trả lời chúng.', 'đường'], ['port', 'A number that says which program on a computer is meant.', 'Con số cho biết muốn gặp chương trình nào trên máy.', 'cổng'], ['127.0.0.1', 'This computer, and nobody else.', 'Chính máy này, không ai khác.']],
  chot: [['A web application is one function that gets a dictionary and sends two.', 'Ứng dụng web là một hàm nhận một từ điển và gửi đi hai từ điển.'], ['FastAPI does what follows from your declarations, and nothing beyond.', 'FastAPI làm những gì suy ra được từ lời khai báo của bạn, không hơn.'], ['`fastapi dev` for you, `127.0.0.1` for nobody else.', 'Lập trình thì `fastapi dev`, và ở yên `127.0.0.1`.']],
  nguon: [['FastAPI: First Steps', ['The first program and the page /docs.', 'Chương trình đầu tiên và trang /docs.'], 'https://fastapi.tiangolo.com/tutorial/first-steps/'], ['FastAPI CLI', ['dev, run and the entrypoint in pyproject.toml.', 'dev, run và entrypoint trong pyproject.toml.'], 'https://fastapi.tiangolo.com/fastapi-cli/'], ['ASGI: HTTP message format', ['What is in scope, receive and send.', 'Trong scope, receive và send có gì.'], 'https://github.com/django/asgiref/blob/main/specs/www.rst']],
  lien: [[['API Design 0.1', 'API Design 0.1'], ['Requests and responses of HTTP, line by line.', 'Đọc request và response của HTTP từng dòng.'], '/courses/api-design/learn?lessonSlug=api-0-1-http']],
});

const ROUTES = `
from main import app

for path, methods in app.openapi()["paths"].items():
    for method in methods:
        print(f"{method.upper():<7}{path}")
`;
const STORE = `
"""⟦The parcels in memory. Loaded once, shared by everybody who imports it.|||Các đơn hàng trong bộ nhớ. Nạp một lần, ai import cũng dùng chung.⟧"""

from world import parcels, rows

PARCELS = parcels()
DEPOTS = [row["id"] for row in rows("depots")]
`;
const PRICE = `
"""⟦The price list. This file has never heard of HTTP.|||Bảng giá. Tệp này chưa từng nghe tới HTTP.⟧"""


def fee(weight_kg: float) -> int:
    return 15000 + 3000 * int(weight_kg)
`;
const R_PARCELS = `
from fastapi import APIRouter, HTTPException

from store import PARCELS

router = APIRouter(prefix="/parcels", tags=["parcels"])


@router.get("/{code}")
def one_parcel(code: str):
    if code not in PARCELS:
        raise HTTPException(404, f"no parcel {code}")
    return PARCELS[code]
`;
const R_DEPOTS = `
from fastapi import APIRouter, HTTPException

from store import DEPOTS, PARCELS

router = APIRouter(prefix="/depots", tags=["depots"])


@router.get("")
def all_depots():
    return DEPOTS


@router.get("/{depot}/waiting")
def waiting(depot: str):
    if depot not in DEPOTS:
        raise HTTPException(404, f"no depot {depot}")
    here = [p for p in PARCELS.values() if p["depot"] == depot]
    return {"depot": depot, "waiting": sum(p["status"] == "waiting" for p in here)}
`;
const MAIN = `
from fastapi import FastAPI

from routers import depots, parcels
from settings import SHOW_DOCS

app = FastAPI(title="Tra Đơn", openapi_url="/openapi.json" if SHOW_DOCS else None)
app.include_router(parcels.router)
app.include_router(depots.router)
`;
const SETTINGS = `
"""⟦What differs from machine to machine. Nothing secret stands in this file.|||Những gì mỗi máy một khác. Không có gì bí mật nằm trong tệp này.⟧"""

import os

SHOW_DOCS = os.environ.get("SHOW_DOCS", "1") == "1"
`;

const B2 = bai({
  so: '0.2', slug: 'fa-0-2-cau-truc-du-an', ten: ['Project structure for a real API', 'Cấu trúc dự án cho một API thật'],
  h2: ['Four drawers instead of one heap', 'Bốn ngăn thay cho một đống'],
  moTa: 'Tách main.py thành router, kho dữ liệu, luật nghiệp vụ và cấu hình; ai được import ai; hai tai nạn thật khi tách: import vòng và tiền tố lặp hai lần; biến môi trường và cái bẫy bool("0"); tự liệt kê các đường có trên tờ mô tả và so với danh sách cho phép; rồi tìm cả những đường đang mở mà không có trên tờ mô tả.',
  lead: ['Everything in one file is right for ten routes. With forty, two people edit the same file every day, and nobody finds the price rule any more. Today you take the file apart without changing a single answer, and you get a small tool that lists what your API opens to the world, and learn what this tool does not see.', 'Mọi thứ trong một tệp là đúng khi có mười đường. Lên bốn mươi thì ngày nào cũng có hai người cùng sửa một tệp, và chẳng ai còn tìm ra luật tính giá nằm đâu. Hôm nay bạn tháo tệp đó ra mà không đổi một câu trả lời nào, và có thêm một công cụ nhỏ liệt kê những gì API của mình mở ra ngoài, kèm theo những gì công cụ ấy không thấy.'],
  khoi: [
    h('1. Four drawers', '1. Bốn ngăn'),
    tang([['`main.py`', '`main.py`'], ['builds the application and collects the routers; as good as no logic', 'dựng ứng dụng và gom các router; gần như không có logic']],
      [['`routers/`', '`routers/`'], ['the language of HTTP: paths, status codes, what comes in and goes out', 'tiếng nói của HTTP: đường dẫn, mã trạng thái, cái gì vào, cái gì ra']],
      [['`price.py` and friends', '`price.py` và các bạn của nó'], ['the rules of the company; they know nothing about HTTP', 'luật của công ty; không biết gì về HTTP']],
      [['`store.py`, `settings.py`', '`store.py`, `settings.py`'], ['data, and what differs from machine to machine', 'dữ liệu, và những gì mỗi máy một khác']]),
    p('One rule holds them together: **imports only go downwards.** A router may import the price rule; the price rule may never import a router. Then you can test the rule without a server, and use it tomorrow in a program that sends invoices at night. Packages and modules themselves are the subject of [Python 2.4](/courses/python/learn?lessonSlug=py-2-4-package).', 'Một luật giữ chúng lại với nhau: **import chỉ đi xuống.** Router được import luật tính giá; luật tính giá không bao giờ import router. Nhờ vậy bạn kiểm được luật mà không cần máy chủ, và ngày mai dùng lại nó trong chương trình gửi hoá đơn ban đêm. Còn bản thân package và module thì xem [Python 2.4](/courses/python/learn?lessonSlug=py-2-4-package).'),
    h('2. A router is a small app without a server', '2. Router là một ứng dụng nhỏ không có máy chủ'),
    p('`APIRouter` collects routes in the same way as `app` does. `prefix` stands in front of each of its paths, `tags` makes the headings in `/docs`. Create the folder `routers` with an empty file `__init__.py` and these files:', '`APIRouter` gom các đường y như `app`. `prefix` đứng trước mọi đường của nó, `tags` tạo tiêu đề trong `/docs`. Tạo thư mục `routers` có một tệp trống `__init__.py`, cùng các tệp sau:'),
    chay({ id: '0-2-tach', o: '0-2-parts', co: TG, app: 'main:app', tep: { 'store.py': STORE, 'settings.py': SETTINGS, 'routers/__init__.py': '', 'routers/parcels.py': R_PARCELS, 'routers/depots.py': R_DEPOTS, 'main.py': MAIN, 'routes.py': ROUTES }, lenh: ['uv run routes.py', 'uv run ask.py /depots', 'uv run ask.py /depots/HUE/waiting', 'uv run ask.py /parcels/SM-1'] }),
    p('`routes.py` prints what stands in the description of the application, the same one that `/docs` draws. Both routers import `PARCELS` from `store.py`. Python loads a module once, so they hold the same dictionary, not two copies. (Remember for later: this is true inside **one** process. If the server runs with two worker processes, each has its own dictionary. That is one of the reasons why data live in a database from Chapter 4 on.)', '`routes.py` in ra những gì có trong bản mô tả của ứng dụng, cũng là bản mà `/docs` vẽ. Cả hai router đều import `PARCELS` từ `store.py`. Python chỉ nạp một module một lần, nên chúng cầm cùng một từ điển, không phải hai bản. (Nhớ để dành: điều này chỉ đúng trong **một** tiến trình. Máy chủ chạy hai tiến trình worker thì mỗi bên có từ điển riêng. Đó là một trong các lý do từ Chương 4 dữ liệu nằm trong cơ sở dữ liệu.)'),
    h('3. Two mishaps while taking things apart', '3. Hai tai nạn lúc tháo ra'),
    p('Both examples have folders of their own. Do not type them over your good files.', 'Hai ví dụ này có thư mục riêng. Đừng gõ đè lên các tệp đang tốt của bạn.'),
    p('**The circle.** Somebody leaves the data in `main.py` and lets the router fetch them from there:', '**Vòng tròn.** Có người để dữ liệu ở lại `main.py` rồi cho router lấy từ đó:'),
    chay({ id: '0-2-vong', o: '0-2-circle', tep: { 'main.py': `
from fastapi import FastAPI

from routers import parcels

PARCELS = {"SM-2001": "delivered"}
app = FastAPI()
app.include_router(parcels.router)
`, 'routers/__init__.py': '', 'routers/parcels.py': `
from fastapi import APIRouter

from main import PARCELS

router = APIRouter(prefix="/parcels")
` }, co: ['world.py'], lenh: 'uv run python -c "import main" ⟨1⟩' }),
    p('`main` starts to load, stops at line 3 to load the router, and the router wants something from `main` that is only created in line 5. The way out is not to move the import into a function; it is to carry the data one drawer down, to `store.py`. The advice in the message (“consider renaming”) is a wrong guess: Python 3.14 has noticed that the file lies in your folder. Older versions say “partially initialized module (most likely due to a circular import)”, and they are right. When a name cannot be imported although it stands in the file, look for an arrow that points upwards.', '`main` bắt đầu nạp, dừng ở dòng 3 để nạp router, và router lại đòi từ `main` một thứ mà tới dòng 5 mới được tạo. Lối ra không phải là nhét import vào trong hàm, mà là mang dữ liệu xuống một ngăn, sang `store.py`. Lời khuyên trong thông báo (“consider renaming”) là đoán sai: Python 3.14 chỉ thấy tệp đó nằm trong thư mục của bạn. Bản cũ hơn thì viết “partially initialized module (most likely due to a circular import)”, và nói đúng. Hễ một cái tên có trong tệp mà không import được, hãy tìm mũi tên đang chỉ ngược lên.'),
    p('**The prefix twice.** One person writes it into the router, another into `include_router`:', '**Tiền tố hai lần.** Một người viết nó trong router, người khác viết trong `include_router`:'),
    chay({ id: '0-2-hai-lan', o: '0-2-prefix', tep: { 'main.py': `
from fastapi import APIRouter, FastAPI

router = APIRouter(prefix="/parcels")


@router.get("/{code}")
def one_parcel(code: str):
    return code


app = FastAPI()
app.include_router(router, prefix="/parcels")
`, 'routes.py': ROUTES }, lenh: 'uv run routes.py' }),
    p('No error and no warning; the old address simply answers 404. Agree on one place. This course writes the prefix into the router, and uses the one in `include_router` only for what is wrapped around everything, such as `/v1` (Lesson 1.5).', 'Không lỗi, không cảnh báo; địa chỉ cũ chỉ lẳng lặng trả 404. Hãy thống nhất một chỗ. Khoá này viết tiền tố trong router, còn tiền tố ở `include_router` chỉ dùng cho thứ bọc ngoài tất cả, chẳng hạn `/v1` (Bài 1.5).'),
    h('4. What differs from machine to machine', '4. Những gì mỗi máy một khác'),
    p('On your computer `/docs` is a help. On the machine that customers reach, some companies switch it off. The code must be the same in both places, so the difference comes from outside, as an **environment variable**. That is what `settings.py` above reads.', 'Trên máy bạn, `/docs` giúp ích. Ở máy mà khách truy cập, có công ty tắt nó đi. Mã ở hai nơi phải như nhau, nên chỗ khác phải tới từ bên ngoài, dưới dạng **biến môi trường**. `settings.py` ở trên đọc đúng thứ đó.'),
    chay({ id: '0-2-bien', o: '0-2-parts', tep: { 'look.py': `
import os

from settings import SHOW_DOCS

text = os.environ.get("SHOW_DOCS")
print("SHOW_DOCS:", SHOW_DOCS, "| the variable:", repr(text), "| bool:", bool(text))
` }, lenh: ['uv run look.py', 'SHOW_DOCS=0 uv run look.py'], win: ['$env:SHOW_DOCS="0"', 'uv run look.py', 'Remove-Item Env:SHOW_DOCS'] }),
    p('An environment variable is always text. `bool("0")` is `True`, because the text is not empty; so whoever writes `SHOW_DOCS = bool(os.environ.get("SHOW_DOCS"))` cannot switch it off with `0`, nor with `false`. Our `settings.py` compares with `"1"`. That is enough for one switch. For ten settings with numbers and addresses, Lesson 2.3 takes a tool that checks them at the start.', 'Biến môi trường lúc nào cũng là chữ. `bool("0")` là `True`, vì chữ đó không rỗng; nên ai viết `SHOW_DOCS = bool(os.environ.get("SHOW_DOCS"))` thì đặt `0` hay `false` đều không tắt được. `settings.py` của ta so với `"1"`. Một công tắc thì thế là đủ. Khi có mười cấu hình gồm cả số và địa chỉ, Bài 2.3 dùng một công cụ kiểm chúng ngay lúc khởi động.'),
    bay(['the key in `settings.py`', 'để khoá trong `settings.py`'], '`SECRET_KEY = "..."` is the first thing many tutorials write into this file. From there it goes into Git, and it stays in the history even when you delete the line. Put only the **name** of the variable into the code; the value belongs in the environment. The `.gitignore` of our project already leaves out `.env`.', '`SECRET_KEY = "..."` là thứ đầu tiên nhiều bài hướng dẫn viết vào tệp này. Từ đó nó vào Git, và nằm lại trong lịch sử kể cả khi bạn xoá dòng đó. Trong mã chỉ để **tên** biến; giá trị thì nằm ở môi trường. `.gitignore` của dự án đã chừa sẵn `.env` ra.'),
    h('5. By kind, or by subject?', '5. Chia theo loại, hay theo việc?'),
    hinh(`
  by kind (this course)             by subject (larger teams)

  routers/parcels.py                parcels/router.py
  routers/invoices.py               parcels/models.py
  models/parcels.py                 parcels/price.py
  models/invoices.py                invoices/router.py
                                    invoices/models.py

  "show me all routes"              "show me everything about invoices"
`, `
  theo loại (khoá này)              theo việc (đội đông hơn)

  routers/parcels.py                parcels/router.py
  routers/invoices.py               parcels/models.py
  models/parcels.py                 parcels/price.py
  models/invoices.py                invoices/router.py
                                    invoices/models.py

  "cho xem mọi đường"               "cho xem mọi thứ về hoá đơn"
`),
    p('Both are used in real companies. A useful question: what do you change together? If a new field in the invoice sends you into three folders every time, the second form is better. For one person and twenty routes it makes no difference. Do not spend an evening on it; moving files later is cheap as long as the arrows go downwards.', 'Công ty thật dùng cả hai. Câu hỏi giúp chọn: những gì hay bị sửa cùng nhau? Nếu mỗi lần hoá đơn thêm một trường là phải vào ba thư mục, thì kiểu thứ hai tốt hơn. Một người với hai chục đường thì kiểu nào cũng vậy. Đừng mất cả buổi tối cho chuyện này; chỉ cần mũi tên đi xuống thì sau này dời tệp rất rẻ.'),
    kexau('A developer needs to look at something quickly and adds `/debug/people`, “only for today”. It goes out with the next version. Nobody attacks it with skill; somebody simply opens `/docs`, or tries the usual names.\nDefence: do not rely on remembering. Your list of allowed routes stands in a file, and a program compares it with the application. Everything new has to be written down by a person first. That is your practice today.', 'Một lập trình viên cần xem nhanh cái gì đó nên thêm `/debug/people`, “chỉ hôm nay thôi”. Bản phát hành kế tiếp mang nó ra ngoài. Chẳng ai cần tài nghệ để tấn công; người ta chỉ mở `/docs`, hoặc thử những cái tên quen.\nCách phòng: đừng trông vào trí nhớ. Danh sách đường được phép nằm trong một tệp, và một chương trình so nó với ứng dụng. Cái gì mới thì phải có người viết ra trước. Đó là phần thực hành hôm nay.'),
  ],
  lab: { phut: 40, viec: [
    ['Go on in the folder `0-2-parts`: the parcels and the depots are already taken apart there. Now move the price rule of Lesson 0.1 into `price.py`, with a function `fee(weight_kg)`. The route `/price` gets its own router `routers/prices.py`. All answers have to stay the same.', 'Làm tiếp trong thư mục `0-2-parts`: ở đó đơn hàng và kho đã được tách sẵn. Giờ chuyển luật tính giá của Bài 0.1 sang `price.py`, với hàm `fee(weight_kg)`. Đường `/price` có router riêng `routers/prices.py`. Mọi câu trả lời phải giữ nguyên.'],
    ['Write `guard.py`. It reads the allowed routes from `routes.txt` (one per line, as `routes.py` prints them) and compares: `NEW` for a route that is open but not written down, `GONE` for one that is written down but not open. With differences it ends with exit code 1, otherwise it prints `4 routes, all known`.', 'Viết `guard.py`. Nó đọc các đường được phép từ `routes.txt` (mỗi dòng một đường, đúng như `routes.py` in ra) rồi so: `NEW` cho đường đang mở mà chưa ghi, `GONE` cho đường đã ghi mà không mở. Có chỗ lệch thì kết thúc với mã thoát 1, không thì in `4 routes, all known`.'],
    ['Add a route `/debug/people` and let your check find it. (The solution does it in a small program of its own, so that nothing can be forgotten in the router.) Then give the same route `include_in_schema=False`. Your check says that all is well. The route is open.', 'Thêm đường `/debug/people` và để phép kiểm của bạn tìm ra nó. (Lời giải làm việc này trong một chương trình nhỏ riêng, để không quên gì lại trong router.) Rồi cho đúng đường đó thêm `include_in_schema=False`. Phép kiểm báo ổn cả. Mà đường thì đang mở.'],
    ['Close this hole: `hidden.py` walks through the routes themselves, also inside included routers, and prints those which are not on the paper.', 'Bịt lỗ này: `hidden.py` đi qua chính các đường, kể cả bên trong router đã gắn, và in ra những đường không có trên tờ mô tả.'],
  ], dat: ['your files give the output below; the names of the files may differ.', 'các tệp của bạn ra đúng kết quả bên dưới; tên tệp có thể khác.'],
  giai: [chay({ id: '0-2-lab', o: '0-2-parts', co: TG, app: 'main:app', tep: { 'price.py': PRICE, 'routers/prices.py': `
from fastapi import APIRouter

from price import fee

router = APIRouter(tags=["prices"])


@router.get("/price")
def price(weight_kg: float):
    return {"weight_kg": weight_kg, "fee": fee(weight_kg)}
`, 'main.py': `
from fastapi import FastAPI

from routers import depots, parcels, prices
from settings import SHOW_DOCS

app = FastAPI(title="Tra Đơn", openapi_url="/openapi.json" if SHOW_DOCS else None)
for part in (parcels, depots, prices):
    app.include_router(part.router)
`, 'guard.py': `
import sys
from pathlib import Path


def check(app) -> int:
    known = set(Path("routes.txt").read_text(encoding="utf-8").splitlines())
    is_open = {
        f"{method.upper():<7}{path}"
        for path, methods in app.openapi()["paths"].items()
        for method in methods
    }
    for line in sorted(is_open - known):
        print("NEW ", line)
    for line in sorted(known - is_open):
        print("GONE", line)
    if is_open != known:
        return 1
    print(len(known), "routes, all known")
    return 0


if __name__ == "__main__":
    from main import app

    sys.exit(check(app))
`, 'routes.txt': `
GET    /parcels/{code}
GET    /depots
GET    /depots/{depot}/waiting
GET    /price
`, 'try_debug.py': `
import sys

from guard import check
from main import app
from world import people


@app.get("/debug/people")
def everybody():
    return people()


sys.exit(check(app))
`, 'hidden.py': `
from main import app
from world import people

DOCS = {"/openapi.json", "/docs", "/docs/oauth2-redirect", "/redoc"}


def walk(routes, prefix=""):
    for route in routes:
        inside = getattr(route, "original_router", None)
        if inside is None:
            yield prefix + route.path
        else:  # ⟦a router that was included|||một router đã được gắn vào⟧
            yield from walk(inside.routes, prefix + route.include_context.prefix)


def not_on_the_paper(app) -> list[str]:
    known = set(app.openapi()["paths"]) | DOCS
    return [path for path in walk(app.routes) if path not in known]


if __name__ == "__main__":
    print("before:", not_on_the_paper(app))

    @app.get("/debug/people", include_in_schema=False)
    def everybody():
        return people()

    print("after: ", not_on_the_paper(app))
` }, lenh: ['uv run python -c "from price import fee; print(fee(2.5), fee(0.9))"', 'uv run ask.py /price weight_kg==2.5', 'uv run guard.py', 'uv run try_debug.py; echo "exit code $?"', 'uv run hidden.py'], win: ['uv run try_debug.py', 'echo "exit code $LASTEXITCODE"', 'uv run hidden.py'] }),
  p('`original_router` and `include_context` are inner parts of FastAPI 0.168 and not promised in its documentation: they may change with a new version. (Then the program stops with an `AttributeError`, which is better than silence.) A folder added with `mount` appears here with its first path only, not with what lies inside it.', '`original_router` và `include_context` là chi tiết bên trong của FastAPI 0.168, tài liệu không hứa giữ: bản mới có thể đổi. (Khi đó chương trình dừng với `AttributeError`, vẫn hơn là im lặng.) Thư mục gắn bằng `mount` chỉ hiện đường đầu của nó ở đây, không hiện những gì nằm bên trong.')] },
  tu: [['router', 'A group of routes that is built separately and added to the app.', 'Một nhóm đường dựng riêng rồi gắn vào ứng dụng.'], ['prefix', 'What stands in front of every path of a router.', 'Phần đứng trước mọi đường của một router.', 'tiền tố'], ['environment variable', 'A named text that the system gives to a program at the start.', 'Một mẩu chữ có tên mà hệ thống đưa cho chương trình lúc khởi động.', 'biến môi trường'], ['circular import', 'Two modules that each need the other in order to load.', 'Hai module mà bên nào cũng cần bên kia mới nạp được.', 'import vòng']],
  chot: [['Imports go downwards: HTTP knows the rules, the rules do not know HTTP.', 'Import đi xuống: HTTP biết luật, luật không biết HTTP.'], ['The prefix stands in one place.', 'Tiền tố chỉ viết ở một chỗ.'], ['Compare what is open with what may be open, by program; the paper alone does not show everything.', 'So cái đang mở với cái được phép mở, bằng chương trình; chỉ nhìn tờ mô tả thì chưa thấy hết.']],
  nguon: [['FastAPI: Bigger Applications', ['Routers and several files.', 'Router và nhiều tệp.'], 'https://fastapi.tiangolo.com/tutorial/bigger-applications/'], ['FastAPI: Conditional OpenAPI', ['Switching /docs off, and why this alone protects nothing.', 'Tắt /docs, và vì sao chỉ thế thì chẳng bảo vệ được gì.'], 'https://fastapi.tiangolo.com/how-to/conditional-openapi/']],
  lien: [[['Web Security 7.1', 'Web Security 7.1'], ['Where secrets live, and where they must not.', 'Bí mật sống ở đâu, và không được ở đâu.'], '/courses/web-security/learn?lessonSlug=sec-7-1-env']],
});

const B3 = quiz({
  so: '0.3', slug: 'fa-0-3-quiz', ten: ['Section 0 quiz', 'Kiểm tra Mục 0'],
  moTa: '10 câu: ASGI, máy chủ và ứng dụng, framework làm hộ gì, /docs, 0.0.0.0, tên tệp, import vòng, tiền tố, biến môi trường, danh sách đường.',
  lead: ['Ten questions. Read each option as if a colleague had said it in a meeting.', 'Mười câu. Hãy đọc từng phương án như thể một đồng nghiệp vừa nói nó trong cuộc họp.'],
  tuKiem: [['My server answers, and I can say who opens the port.', 'Máy chủ của tôi trả lời được, và tôi nói được ai là người mở cổng.'], ['I can name one thing FastAPI has not done for me.', 'Tôi nêu được một việc mà FastAPI không làm hộ.'], ['`guard.py` finds a forgotten route.', '`guard.py` tìm ra được một đường bị bỏ quên.']],
  vt: [2, 0, 3, 1, 1, 3, 0, 2, 1, 0],
  cau: [
    [['Who opens port 8000 when you type `uv run fastapi dev`?', 'Khi bạn gõ `uv run fastapi dev`, ai mở cổng 8000?'], [['Uvicorn, the server', 'Uvicorn, máy chủ'], ['The function under `@app.get`', 'Hàm nằm dưới `@app.get`'], ['The object `app` of FastAPI', 'Đối tượng `app` của FastAPI'], ['The browser, when it connects', 'Trình duyệt, lúc nó nối vào']], ['The application never sees the port; it is called with a dictionary. Lesson 0.1.', 'Ứng dụng không hề thấy cổng; nó chỉ được gọi với một từ điển. Bài 0.1.']],
    [['The handwritten server answered DELETE with 200 and the parcel. Why?', 'Máy chủ viết tay trả lời DELETE bằng 200 kèm đơn hàng. Vì sao?'], [['Nobody had looked at the method', 'Không ai nhìn tới phương thức'], ['ASGI turns DELETE into GET', 'ASGI đổi DELETE thành GET'], ['Uvicorn does not know DELETE', 'Uvicorn không biết DELETE'], ['The parcel had been deleted already', 'Đơn đó đã bị xoá từ trước']], ['`scope["method"]` was printed but never compared. Lesson 0.1.', '`scope["method"]` được in ra nhưng chẳng hề được so. Bài 0.1.']],
    [['Which of these does FastAPI do without being told?', 'Việc nào FastAPI tự làm, không cần bạn bảo?'], [['Refuse a method that has no route', 'Từ chối phương thức chưa có đường'], ['Hide fields that are meant for the staff', 'Giấu các trường dành cho nhân viên'], ['Check whether the caller is logged in', 'Kiểm bên gọi đã đăng nhập chưa'], ['Store the parcels when the server stops', 'Lưu các đơn lại khi máy chủ tắt']], ['405 follows from the declared routes. The other three it cannot guess. Lesson 0.1.', '405 suy ra được từ các đường đã khai. Ba việc kia nó không đoán được. Bài 0.1.']],
    [['Your local API is running offline. The CDN scripts fail to load and /docs is blank. What about the API?', 'API chạy cục bộ khi mất mạng. Script từ CDN không tải được nên /docs trắng. API thì sao?'], [['It works; only the drawing program is missing', 'Vẫn chạy; chỉ thiếu chương trình vẽ'], ['It is down as well, both need the Internet', 'Cũng chết, cả hai đều cần Internet'], ['It works, but without checking any types', 'Vẫn chạy, nhưng không kiểm kiểu nữa'], ['It answers 404 until `/docs` is back', 'Trả 404 cho tới khi `/docs` có lại']], ['`/openapi.json` comes from your own server, Swagger UI from outside. Lesson 0.1.', '`/openapi.json` do máy chủ của bạn trả, còn Swagger UI lấy từ bên ngoài. Bài 0.1.']],
    [['What does `--host 0.0.0.0` do on your laptop?', '`--host 0.0.0.0` làm gì trên máy của bạn?'], [['Others in the same network can connect', 'Người khác trong cùng mạng nối vào được'], ['Only this computer can connect', 'Chỉ chính máy này nối vào được'], ['The server chooses a free port by itself', 'Máy chủ tự chọn một cổng còn trống'], ['The server restarts after every change', 'Máy chủ khởi động lại sau mỗi lần sửa']], ['For `fastapi run` this is even the default. Lesson 0.1.', 'Với `fastapi run` thì đây còn là mặc định. Bài 0.1.']],
    [['Your file `fastapi.py` says `from fastapi import FastAPI` and fails. The cure?', 'Tệp `fastapi.py` của bạn có dòng `from fastapi import FastAPI` và bị lỗi. Chữa thế nào?'], [['Rename the file', 'Đổi tên tệp'], ['Install FastAPI again', 'Cài lại FastAPI'], ['Move the import into a function', 'Đưa import vào trong một hàm'], ['Use a newer Python', 'Dùng Python mới hơn']], ['Your folder is searched first, so the file imports itself. Lesson 0.1.', 'Thư mục của bạn được tìm trước, nên tệp nạp chính nó. Bài 0.1.']],
    [['A router cannot import `PARCELS` from `main`, although the name stands in `main.py`. What do you look for?', 'Router không import được `PARCELS` từ `main`, dù tên đó có trong `main.py`. Bạn đi tìm gì?'], [['An import that goes upwards', 'Một import đi ngược lên'], ['A package that is too old', 'Một gói đã quá cũ'], ['A second file called `main.py`', 'Một tệp `main.py` thứ hai'], ['A missing `__init__.py`', 'Một tệp `__init__.py` bị thiếu']], ['A lower drawer needs something from a higher one that is still loading. Lesson 0.2.', 'Ngăn dưới đang đòi thứ của ngăn trên, mà ngăn trên còn đang nạp. Bài 0.2.']],
    [['The router has `prefix="/parcels"`, and so has `include_router`. What do callers notice?', 'Router có `prefix="/parcels"`, `include_router` cũng có. Bên gọi thấy gì?'], [['404 at the address they know', '404 ở địa chỉ họ vẫn dùng'], ['Nothing, the second one is ignored', 'Không gì cả, cái thứ hai bị bỏ qua'], ['An error when the server starts', 'Lỗi ngay lúc máy chủ khởi động'], ['Every answer comes twice', 'Câu trả lời nào cũng tới hai lần']], ['The route now lies at `/parcels/parcels/{code}`, without any warning. Lesson 0.2.', 'Đường đó giờ nằm ở `/parcels/parcels/{code}`, không một lời cảnh báo. Bài 0.2.']],
    [['`DEBUG = bool(os.environ.get("DEBUG"))`, and somebody sets `DEBUG=0`. What is `DEBUG`?', '`DEBUG = bool(os.environ.get("DEBUG"))`, và có người đặt `DEBUG=0`. `DEBUG` là gì?'], [['`True`', '`True`'], ['`False`', '`False`'], ['`None`', '`None`'], ['`0`', '`0`']], ['The variable is the text "0", and a text that is not empty counts as true. Lesson 0.2.', 'Biến là chữ "0", mà chữ không rỗng thì tính là đúng. Bài 0.2.']],
    [['What does `guard.py` protect you from?', '`guard.py` giúp bạn tránh được gì?'], [['An exposed test route', 'Route thử bị lộ'], ['A caller who asks too often', 'Một bên gọi hỏi quá nhiều lần'], ['A customer who reads the parcels of others', 'Một khách đọc đơn của người khác'], ['A field too many in an answer', 'Một trường thừa trong câu trả lời']], ['It compares two lists of routes; it does not know who may do what. (And a route that is hidden from the paper escapes it; that needs `hidden.py`.) Lesson 0.2.', 'Nó so hai danh sách đường; nó không biết ai được làm gì. (Và đường nào giấu khỏi tờ mô tả thì lọt; phải nhờ tới `hidden.py`.) Bài 0.2.']],
  ],
});

export default [B1, B2, B3];
