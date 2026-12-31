/** Chương 8, Bài 8.5: tải tệp lên. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, python-multipart, Uvicorn 0.58.0. */
import { bai, h, p, ul, bang, bay, kexau, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const KINDS = `
def kind(head: bytes) -> str | None:
    """⟦What the first twelve bytes say, not what the sender says.|||Mười hai byte đầu nói gì, không phải người gửi nói gì.⟧"""
    if head.startswith(b"\\xff\\xd8\\xff"):
        return "jpeg"
    if head.startswith(b"\\x89PNG\\r\\n\\x1a\\n"):
        return "png"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "webp"
    return None
`;

const B5 = bai({
  so: '8.5', slug: 'fa-8-5-upload-tep', ten: ['File uploads: UploadFile, size limits, streaming large files and presigned URLs', 'Tải tệp lên: UploadFile, giới hạn dung lượng, stream tệp lớn và URL ký sẵn'],
  h2: ['Two hundred megabytes through the letter slot', 'Hai trăm megabyte qua khe bỏ thư'],
  moTa: 'Gửi thật một tệp 200 MB và đo bộ nhớ của máy chủ: bytes, UploadFile, đọc từng khúc, rồi đặt trần. Vì sao người chưa đăng nhập vẫn bắt bạn nhận hết tệp; nhận ra loại tệp bằng byte đầu chứ không bằng lời người gửi; tệp dở không để lại dấu vết; và tấm vé ký sẵn cho phép tải thẳng vào kho.',
  lead: ['Drivers are to photograph the parcel at the door. A photo is three megabytes, a mistake is 200, and somebody who means harm sends as much as you accept. So far every body was a small JSON that nobody had to think about. A file is a different animal: it is large, it carries a name that a stranger has chosen, and it claims to be a picture.', 'Tài xế sẽ chụp ảnh kiện hàng trước cửa. Một tấm ảnh là ba megabyte, một lần bấm nhầm là 200, còn kẻ xấu thì gửi tới chừng nào bạn còn nhận. Tới giờ, thân yêu cầu nào cũng là một mẩu JSON nhỏ chẳng ai phải nghĩ. Tệp thì là chuyện khác: nó lớn, nó mang cái tên do người lạ đặt, và nó tự nhận mình là ảnh.'],
  khoi: [
    h('1. Where do 200 megabytes go?', '1. Hai trăm megabyte đi đâu?'),
    p('A browser sends files as a form (`multipart/form-data`). In FastAPI there are two ways to receive one: as `bytes`, or as an `UploadFile`, a file that you can read. Four routes, and `weigh.py` sends the same 200 MB to each and asks for the memory at its highest point:', 'Trình duyệt gửi tệp theo kiểu form (`multipart/form-data`). Trong FastAPI có hai cách nhận: nhận thành `bytes`, hoặc nhận thành `UploadFile`, một tệp mà bạn đọc được. Bốn đường, và `weigh.py` gửi cùng 200 MB tới từng đường rồi hỏi bộ nhớ lúc cao nhất:'),
    chay({ id: '8-5-can', o: '8-5-weigh', motLan: true, app: 'main:app', tep: { 'main.py': `
import shutil
import tracemalloc
from typing import Annotated

from fastapi import FastAPI, File, UploadFile

tracemalloc.start()
app = FastAPI()


@app.post("/bytes")
def as_bytes(photo: Annotated[bytes, File()]):
    return len(photo)


@app.post("/read")
async def read_at_once(photo: UploadFile):
    return len(await photo.read())


@app.post("/pieces")
def in_pieces(photo: UploadFile):
    with open("copy.bin", "wb") as target:
        shutil.copyfileobj(photo.file, target)
    return photo.size


@app.post("/ceiling", max_body_size=5_000_000)
def with_ceiling(photo: UploadFile):
    return photo.size


@app.get("/peak")
def peak() -> int:
    most = tracemalloc.get_traced_memory()[1]
    tracemalloc.reset_peak()
    return round(most / 1_000_000)
`, 'weigh.py': `
import time

import httpx2

house = httpx2.Client(base_url="http://127.0.0.1:8000", timeout=60)
with open("big.bin", "wb") as file:
    file.truncate(200_000_000)  # ⟦200 MB of zeros|||200 MB toàn số không⟧
for path in ("/bytes", "/read", "/pieces", "/ceiling"):
    house.get("/peak")
    start = time.perf_counter()
    with open("big.bin", "rb") as file:
        answer = house.post(path, files={"photo": file})
    seconds = time.perf_counter() - start
    memory = house.get("/peak").json()
    print(f"{path:<9}{answer.status_code} {seconds:5.2f} s", end="")
    print(f" {memory:>4} MB of memory")
with open("big.bin", "wb"):
    pass
` }, lenh: 'uv run weigh.py' }),
    ul(['**`bytes`** and **`await photo.read()`** put the whole file into memory. Ten drivers at once are two gigabytes, and on a small server the system then kills the process.', '**`bytes`** và **`await photo.read()`** đặt cả tệp vào bộ nhớ. Mười tài xế cùng lúc là hai gigabyte, và trên máy chủ nhỏ thì hệ điều hành sẽ giết tiến trình.'],
      ['**`UploadFile` read in pieces** needs almost nothing. Up to 1 MB lies in memory; what is larger, Starlette puts into a temporary file on the disk.', '**`UploadFile` đọc từng khúc** gần như chẳng tốn gì. Dưới 1 MB thì nằm trong bộ nhớ; lớn hơn thì Starlette bỏ vào một tệp tạm trên đĩa.'],
      ['**`max_body_size`** is the ceiling, new since FastAPI 0.164: a 413 before anything is processed. It can stand at a route, a router, or as `FastAPI(max_body_size=…)`, and that is where you put a small one for everybody. Its answer is plain text, no matter which form your other errors have; in Lab 8 you do something about that.', '**`max_body_size`** là cái trần, có từ FastAPI 0.164: trả 413 trước khi xử lý bất cứ thứ gì. Nó đặt được ở một đường, một router, hoặc `FastAPI(max_body_size=…)`, và đó là chỗ để đặt một cái trần thấp cho tất cả. Câu trả lời của nó là chữ trơn, dù các lỗi khác của bạn theo khuôn nào; tới Lab 8 bạn sẽ xử lý chuyện này.']),
    bay(['measuring after the meal', 'ăn xong mới cân'], '`if photo.size > 5_000_000: raise HTTPException(413)` stands in countless tutorials. It is not wrong, only late: when your function begins, all 200 MB have already been received and lie on your disk. Whoever sends them a thousand times fills it, while every single one is properly refused. The ceiling belongs in front of the reading. The same goes for the number of files: without `form_limits={"max_files": 1}`, a form may contain a thousand of them.', '`if photo.size > 5_000_000: raise HTTPException(413)` có mặt trong vô số bài hướng dẫn. Không sai, chỉ là muộn: khi hàm của bạn bắt đầu thì cả 200 MB đã nhận xong và nằm trên đĩa của bạn. Ai gửi một nghìn lần là đầy đĩa, dù lần nào cũng bị từ chối đàng hoàng. Cái trần phải nằm trước lúc đọc. Số lượng tệp cũng vậy: không có `form_limits={"max_files": 1}` thì một form được chứa tới một nghìn tệp.'),
    h('2. The guard who first carries everything in', '2. Người gác khuân đồ vào rồi mới hỏi'),
    p('Now somebody without a login. The dependency refuses with 401, all as in Chapter 5. But **when** does it get its turn? One route takes a form, the other declares no body and reads it itself:', 'Giờ tới một người chưa đăng nhập. Dependency từ chối bằng 401, mọi thứ như Chương 5. Nhưng nó được tới lượt **lúc nào**? Một đường nhận form, đường kia không khai phần thân mà tự đọc:'),
    chay({ id: '8-5-gac', o: '8-5-guard', motLan: true, app: 'main:app', tep: { 'main.py': `
from fastapi import Depends, FastAPI, HTTPException, Request, UploadFile


def nobody_gets_in():
    raise HTTPException(401)


app = FastAPI(dependencies=[Depends(nobody_gets_in)])


@app.post("/form")
def form(photo: UploadFile):
    return photo.size


@app.post("/stream")
async def stream(request: Request):
    return sum([len(piece) async for piece in request.stream()])
`, 'stranger.py': `
import time

import httpx2

with open("big.bin", "wb") as file:
    file.truncate(200_000_000)
for path in ("/form", "/stream"):
    start = time.perf_counter()
    with open("big.bin", "rb") as file:
        url = f"http://127.0.0.1:8000{path}"
        answer = httpx2.post(url, files={"photo": file}, timeout=60)
    print(path, answer.status_code, f"{time.perf_counter() - start:.2f} s")
with open("big.bin", "wb"):
    pass
` }, lenh: 'uv run stranger.py' }),
    p('For a form, FastAPI **first** takes the body apart and only then calls the dependencies. The stranger has made you unpack 200 MB and write them to the disk, just to hear “no”. With `Request` instead of `UploadFile`, the dependencies come first. So: always a ceiling, and for really large files the second kind of route. (What arrives after the refusal Uvicorn still reads from the line, but throws it away at once.)', 'Với form, FastAPI tách phần thân ra **trước**, rồi mới gọi dependency. Người lạ vừa bắt bạn mở gói 200 MB và ghi xuống đĩa, chỉ để nghe chữ “không”. Dùng `Request` thay cho `UploadFile` thì dependency chạy trước. Vậy: lúc nào cũng có cái trần, và với tệp thật lớn thì dùng kiểu đường thứ hai. (Phần còn tới sau lời từ chối thì Uvicorn vẫn đọc từ đường dây, nhưng vứt đi ngay.)'),
    h('3. What is it really?', '3. Thật ra nó là cái gì?'),
    p('Name and type of the file come from the sender. Both are only a claim. A real picture gives itself away by its first bytes:', 'Tên và loại tệp do người gửi ghi. Cả hai chỉ là lời khai. Ảnh thật thì tự lộ mặt qua mấy byte đầu tiên:'),
    chay({ id: '8-5-loai', o: '8-5-kind', app: 'main:app', tep: { 'kinds.py': KINDS, 'main.py': `
import secrets

from fastapi import FastAPI, UploadFile

from kinds import kind

app = FastAPI(max_body_size=5_000_000)


@app.post("/photos")
async def photo(photo: UploadFile):
    found = kind(await photo.read(12))
    our_name = f"{secrets.token_hex(8)}.{found}" if found else None
    return {
        "it says": [photo.filename, photo.content_type],
        "it is": found,
        "our name": our_name and f"{len(our_name)} characters",
    }
`, 'three.py': `
import httpx2

PNG = b"\\x89PNG\\r\\n\\x1a\\n" + bytes(100)
PAGE = b"<script>alert('hello from your own site')</script>"
for name, content, type in (
    ("door.png", PNG, "image/png"),
    ("../../main.py", PNG, "text/x-python"),
    ("door.jpg", PAGE, "image/jpeg"),
):
    form = {"photo": (name, content, type)}
    answer = httpx2.post("http://127.0.0.1:8000/photos", files=form)
    for key, value in answer.json().items():
        print(f"{key:<9} {value}")
` }, lenh: 'uv run three.py' }),
    p('The name `../../main.py` arrives untouched. Whoever writes `open(f"uploads/{photo.filename}", "wb")` lets a stranger replace the program (Lesson 12.3 plays that through). So the rule is simple: the name is **yours**, the ending follows from what you have recognised, and the name of the sender is at most a text in the database.', 'Cái tên `../../main.py` tới nơi nguyên vẹn. Ai viết `open(f"uploads/{photo.filename}", "wb")` là để người lạ thay luôn chương trình (Bài 12.3 diễn lại chuyện đó). Vậy luật rất đơn giản: tên tệp là tên **của bạn** đặt, đuôi tệp lấy theo thứ bạn nhận ra, còn tên của người gửi thì cùng lắm là một dòng chữ trong cơ sở dữ liệu.'),
    kexau('The third file is a web page that calls itself a photo. If you save it and later give it out from your own address, the browser of the dispatcher runs the script inside, **with** her login. The second kind of trap is a real PNG of 40 kilobytes that is 30,000 by 30,000 pixels large: harmless as long as it lies there, but the program that makes a small preview of it unpacks 2.7 gigabytes. And `door.svg` is always a page with scripts, even if everybody calls it a picture.\nDefence: allow a short list of kinds by their bytes, no SVG; give files out with **your** type and with the header `X-Content-Type-Options: nosniff`, best of all from another address than your app; read width and height from the first bytes before a library unpacks the picture, and set a ceiling for that too. More: [Web Security 6.2](/courses/web-security/learn?lessonSlug=sec-6-2-upload).', 'Tệp thứ ba là một trang web tự xưng là ảnh. Lưu nó lại rồi sau này phát ra từ chính địa chỉ của bạn thì trình duyệt của điều phối viên sẽ chạy đoạn script bên trong, **kèm** phiên đăng nhập của chị ấy. Loại bẫy thứ hai là một tệp PNG thật, nặng 40 kilobyte mà khổ 30.000 nhân 30.000 điểm ảnh: nằm yên thì vô hại, nhưng chương trình tạo ảnh thu nhỏ sẽ bung nó ra thành 2,7 gigabyte. Còn `door.svg` thì luôn là một trang có thể chứa script, dù ai cũng gọi nó là ảnh.\nCách phòng: chỉ cho một danh sách ngắn các loại, nhận theo byte, không nhận SVG; phát tệp ra với loại do **bạn** ghi, kèm header `X-Content-Type-Options: nosniff`, tốt nhất là từ một địa chỉ khác với ứng dụng; đọc chiều rộng và chiều cao từ mấy byte đầu trước khi một thư viện bung ảnh ra, và đặt trần cho cả chuyện đó. Đọc thêm: [Web Security 6.2](/courses/web-security/learn?lessonSlug=sec-6-2-upload).'),
    h('4. All or nothing', '4. Đủ cả hoặc không gì cả'),
    p('In the hills the line breaks in the middle of the photo. Half a file under its final name is worse than none, because nobody can tell by looking at it. The old trick: write under an auxiliary name, and rename only when everything is there. Renaming happens in one stroke. Here the file comes as the bare body, without a form, and is written straight to where it belongs:', 'Trên đèo, đường truyền đứt giữa chừng tấm ảnh. Nửa tệp mà mang tên chính thức thì tệ hơn không có gì, vì nhìn vào chẳng ai biết. Mẹo cũ: ghi dưới một cái tên tạm, đủ rồi mới đổi tên. Đổi tên thì xong trong một nhịp. Ở đây tệp là toàn bộ phần thân, không có form, và được ghi thẳng tới chỗ của nó:'),
    chay({ id: '8-5-du', o: '8-5-whole', app: 'main:app', tep: { 'main.py': `
import hashlib
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool

app = FastAPI()
SCANS = Path("uploads")
SCANS.mkdir(exist_ok=True)


@app.put("/scans/{number}", max_body_size=20_000_000)
async def scan(number: int, request: Request):
    target = SCANS / f"{number}.scan"
    part = SCANS / f"{number}.part"
    sha = hashlib.sha256()
    try:
        with part.open("wb") as file:
            async for piece in request.stream():
                sha.update(piece)
                await run_in_threadpool(file.write, piece)
        part.replace(target)
    finally:
        part.unlink(missing_ok=True)
    return {"bytes": target.stat().st_size, "sha256": sha.hexdigest()[:12]}


@app.get("/scans")
def scans() -> list[str]:
    return sorted(file.name for file in SCANS.iterdir())
`, 'hills.py': `
import hashlib
import socket
import time

import httpx2

house = httpx2.Client(base_url="http://127.0.0.1:8000")
photo = bytes(range(256)) * 12_000
print("we send   ", len(photo), hashlib.sha256(photo).hexdigest()[:12])
print("it has    ", *house.put("/scans/1", content=photo).json().values())

with socket.create_connection(("127.0.0.1", 8000)) as line:
    line.sendall(b"PUT /scans/2 HTTP/1.1\\r\\nHost: house\\r\\n")
    line.sendall(b"Content-Length: %d\\r\\n\\r\\n" % len(photo))
    line.sendall(photo[:1_000_000])
    time.sleep(0.3)
    print("on the way", house.get("/scans").json())
time.sleep(0.3)
print("line dead ", house.get("/scans").json())
print("too large ", house.put("/scans/3", content=bytes(21_000_000)).status_code)
print("at the end", house.get("/scans").json())
` }, lenh: 'uv run hills.py' }),
    p('When the caller vanishes, `request.stream()` raises an exception, and `finally` cleans up. The checksum lets both sides compare whether they mean the same bytes. (Two drivers with the same number at the same time would write into the same `.part`; in the lab you give each attempt a name of its own.)', 'Bên gọi biến mất thì `request.stream()` ném một ngoại lệ, và `finally` dọn dẹp. Mã băm (checksum) giúp hai bên so xem có đang nói về cùng những byte đó không. (Hai tài xế cùng gửi một số vào cùng một lúc thì sẽ ghi chung vào một tệp `.part`; ở bài lab bạn cho mỗi lần thử một cái tên riêng.)'),
    h('5. A ticket for the warehouse', '5. Tấm vé vào kho'),
    p('Why should the files go through your server at all? They end up in an object store anyway (S3, Cloudflare R2 and others), and your three workers are to answer questions, not to carry boxes. The solution is a **presigned URL**: your API writes a ticket, “whoever holds this may put one file under exactly this name into the store within five minutes”, and signs it. The browser takes it straight to the store. The two never speak to each other, they only share a key. Here is the idea with a store of our own:', 'Mà sao tệp phải đi qua máy chủ của bạn? Đằng nào nó cũng về kho lưu trữ đối tượng (S3, Cloudflare R2 và các kho khác), còn ba worker của bạn là để trả lời, không phải để khuân thùng. Lối ra là **URL ký sẵn** (presigned URL): API của bạn viết một tấm vé, “ai cầm vé này được bỏ một tệp vào kho dưới đúng cái tên này trong năm phút”, rồi ký tên. Trình duyệt cầm vé đi thẳng tới kho. API và kho không hề nói chuyện với nhau, chúng chỉ có chung một chìa khoá. Đây là ý tưởng đó, với cái kho tự dựng:'),
    chay({ id: '8-5-ve', o: '8-5-ticket', tep: { 'kinds.py': KINDS, 'tickets.py': `
import hmac
import secrets
import time

KEY = secrets.token_bytes(32)  # ⟦in real life a setting, known to API and store|||ngoài đời là một cài đặt, API và kho cùng biết⟧


def sign(method: str, name: str, until: int, most: int) -> str:
    text = f"{method}\\n{name}\\n{until}\\n{most}"
    return hmac.new(KEY, text.encode(), "sha256").hexdigest()


def ticket(method: str, name: str, most: int, seconds: int = 300) -> str:
    until = int(time.time()) + seconds
    signature = sign(method, name, until, most)
    return f"/{name}?until={until}&most={most}&signature={signature}"


def valid(method: str, name: str, until: int, most: int, signature: str) -> bool:
    right = sign(method, name, until, most)
    return hmac.compare_digest(right, signature) and time.time() < until
`, 'store.py': `
from fastapi import FastAPI, HTTPException, Request

from tickets import valid

store = FastAPI()
boxes: dict[str, bytes] = {}


@store.put("/{name}", status_code=201)
async def put(name: str, until: int, most: int, signature: str, request: Request):
    if not valid("PUT", name, until, most, signature):
        raise HTTPException(403, "not with this ticket")
    content = b""
    async for piece in request.stream():
        content += piece
        if len(content) > most:
            raise HTTPException(413)
    boxes[name] = content
`, 'api.py': `
import secrets

from fastapi import FastAPI, HTTPException

from kinds import kind
from store import boxes
from tickets import ticket

app = FastAPI(max_body_size=100_000)


@app.post("/parcels/{code}/photos", status_code=201)
def want_to_upload(code: str):
    name = f"{code}-{secrets.token_hex(4)}"
    return {"name": name, "put_it_here": ticket("PUT", name, most=5_000_000)}


@app.post("/photos/{name}/done")
def look_at_it(name: str):
    content = boxes.get(name, b"")  # ⟦really: ask the store for the first bytes|||thật ra: hỏi kho mấy byte đầu⟧
    if not kind(content[:12]):
        boxes.pop(name, None)
        raise HTTPException(422, "that is no photo")
    return {"kind": kind(content[:12]), "bytes": len(content)}
`, 'errand.py': `
import time

from fastapi.testclient import TestClient

import tickets
from api import app
from store import store

api, warehouse = TestClient(app), TestClient(store)
photo = b"\\xff\\xd8\\xff" + bytes(3_000_000)

got = api.post("/parcels/SM-2052/photos").json()
way = got["put_it_here"]
print("into the store ", warehouse.put(way, content=photo).status_code)
print("api looks      ", api.post(f"/photos/{got['name']}/done").json())
other = way.replace(got["name"], "SM-2001-00000000")
print("another name   ", warehouse.put(other, content=photo).status_code)
more = way.replace("most=5000000", "most=9000000000")
print("a higher limit ", warehouse.put(more, content=photo).status_code)
print("6 MB           ", warehouse.put(way, content=bytes(6_000_000)).status_code)
tickets.time.time = lambda now=time.time() + 301: now
print("5 minutes later", warehouse.put(way, content=photo).status_code)
` }, lenh: 'uv run errand.py' }),
    p('The large file never passed through the API; its own ceiling is 100 kilobytes. What is written on the ticket cannot be changed, because then the signature no longer fits. S3 and R2 do it in the same way, only with a longer recipe; with the package `boto3` the call is named `generate_presigned_url`. (We have not run that here, it needs an account.) Two things remain your job: whoever has the ticket is let in, so it does not belong in any log; and after the upload you **look at it yourself**, for the store does not know what a photo is.', 'Tệp lớn không hề đi qua API; trần của chính API chỉ là 100 kilobyte. Thứ đã ghi trên vé thì không sửa được, vì sửa là chữ ký không còn khớp. S3 và R2 cũng làm đúng như vậy, chỉ là công thức dài hơn; với gói `boto3` thì lời gọi tên là `generate_presigned_url`. (Ở đây chúng tôi không chạy nó, vì cần có tài khoản.) Còn hai việc vẫn là của bạn: ai cầm vé là được vào, nên vé không được nằm trong nhật ký nào; và tải lên xong thì **tự bạn nhìn lại**, vì kho không biết thế nào là một tấm ảnh.'),
  ],
  lab: { phut: 80, viec: [
    ['The photos are private, so there are tickets for looking as well. In `passes.py`: `make(key, method, name, now, seconds, most=0) -> str` gives the part after the question mark, `read(key, method, name, query, now) -> int` checks it and returns `most`. Whatever is wrong raises `ValueError` with one word: `form`, `signature`, `expired`.', 'Ảnh là đồ riêng tư, nên xem cũng phải có vé. Trong `passes.py`: `make(key, method, name, now, seconds, most=0) -> str` trả về phần sau dấu hỏi, `read(key, method, name, query, now) -> int` kiểm nó rồi trả về `most`. Có gì sai thì ném `ValueError` với đúng một chữ: `form`, `signature`, `expired`.'],
    ['A ticket for looking (`GET`) is no good for writing (`PUT`), and the other way round. The query has exactly the three fields `until`, `most` and `signature`, each once; `make` writes them in this order, and the numbers consist of the digits 0 to 9 and nothing else.', 'Vé xem (`GET`) không dùng để ghi (`PUT`) được, và ngược lại. Phần truy vấn có đúng ba trường `until`, `most`, `signature`, mỗi trường một lần, `make` ghi theo đúng thứ tự đó, và các con số chỉ gồm chữ số 0 tới 9, không gì khác.'],
    ['First the signature, then the time: whoever has forged something is not told that it would have expired as well.', 'Kiểm chữ ký trước, rồi mới tới giờ: ai làm giả thì không được cho biết thêm là vé đó cũng hết hạn rồi.'],
    ['The class `Once` makes a ticket good for a single use: `use(query, now) -> bool` is True the first time only. It forgets tickets that have expired anyway, so it does not grow for ever.', 'Lớp `Once` làm cho vé chỉ dùng được một lần: `use(query, now) -> bool` chỉ True ở lần đầu. Vé nào đằng nào cũng đã hết hạn thì nó quên đi, để sổ không dài ra mãi.'],
  ], dat: ['the test gives the output below. `cheat.py` tries fourteen forgeries.', 'bài test ra đúng kết quả bên dưới. `cheat.py` thử mười bốn kiểu làm giả.'],
  giai: [chay({ id: '8-5-lab', o: '8-5-lab', tep: { 'passes.py': `
import hmac
import re
from urllib.parse import parse_qsl

FIELDS = ("until", "most", "signature")


def sign(key: bytes, method: str, name: str, until: int, most: int) -> str:
    # ⟦the length in front: no two different tickets give the same text|||ghi độ dài ở trước: hai tấm vé khác nhau không bao giờ ra cùng một dòng chữ⟧
    parts = [method, name, str(until), str(most)]
    text = "".join(f"{len(part)}:{part}" for part in parts)
    return hmac.new(key, text.encode(), "sha256").hexdigest()


def make(
    key: bytes, method: str, name: str, now: float, seconds: int, most: int = 0
) -> str:
    until = int(now) + seconds
    signature = sign(key, method, name, until, most)
    return f"until={until}&most={most}&signature={signature}"


def take_apart(query: str) -> tuple[int, int, str]:
    pairs = parse_qsl(query, keep_blank_values=True)
    if sorted(name for name, _ in pairs) != sorted(FIELDS):
        raise ValueError("form")
    until, most, signature = (dict(pairs)[name] for name in FIELDS)
    if not all(re.fullmatch(r"[0-9]{1,12}", number) for number in (until, most)):
        raise ValueError("form")
    if not re.fullmatch(r"[0-9a-f]{64}", signature):
        raise ValueError("form")
    return int(until), int(most), signature


def read(key: bytes, method: str, name: str, query: str, now: float) -> int:
    until, most, signature = take_apart(query)
    right = sign(key, method, name, until, most)
    if not hmac.compare_digest(right, signature):
        raise ValueError("signature")
    if now >= until:
        raise ValueError("expired")
    return most


class Once:
    def __init__(self):
        self.used: dict[str, int] = {}

    def use(self, query: str, now: float) -> bool:
        until, _, signature = take_apart(query)
        self.used = {s: end for s, end in self.used.items() if end > now}
        if signature in self.used:
            return False
        self.used[signature] = until
        return True
`, 'cheat.py': `
#---
import secrets

from passes import Once, make, read

KEY, NOW = secrets.token_bytes(32), 1_000_000.0
good = make(KEY, "PUT", "SM-2052-a1", NOW, 300, most=5000)
until, most, signature = good.split("&")


def attempt(what, query=good, method="PUT", name="SM-2052-a1", now=NOW, key=KEY):
    try:
        said = f"let in, most {read(key, method, name, query, now)}"
    except ValueError as error:
        said = f"no: {error}"
    print(f"{what:<22} {said}")


attempt("the ticket itself")
attempt("fields in other order", "&".join([signature, most, until]))
attempt("the last second", now=NOW + 299)
attempt("too late", now=NOW + 300)
attempt("another photo", name="SM-2001-a1")
attempt("looking instead", method="GET")
attempt("another key", key=secrets.token_bytes(32))
attempt("a year longer", good.replace(until, "until=32536000"))
attempt("forged and too late", good.replace(most, "most=9"), now=NOW + 999)
attempt("more megabytes", good.replace(most, "most=50000"))
attempt("moved digit", good.replace(f"{until}&most=5", "until=10003005&most="))
attempt("most twice", f"{good}&most=9999999")
attempt("no signature", f"{until}&{most}")
attempt("empty signature", f"{until}&{most}&signature=")
attempt("Arabic digits", good.replace("most=5000", "most=\\u0665000"))
attempt("minus", good.replace("most=5000", "most=-1"))
attempt("signature with é", good[:-1] + "%C3%A9")

once = Once()
print("used twice:", once.use(good, NOW), once.use(good, NOW + 1))
for number in range(1000):
    once.use(make(KEY, "GET", f"photo {number}", NOW + number, 10), NOW + number)
print("remembered after 1000 more:", len(once.used))
` }, lenh: 'uv run cheat.py' })] },
  tu: [['multipart/form-data', 'The form in which browsers send files.', 'Kiểu form mà trình duyệt dùng để gửi tệp.'], ['magic bytes', 'The first bytes, by which a kind of file can be recognised.', 'Mấy byte đầu, nhờ đó nhận ra loại tệp.', 'byte nhận dạng'], ['object storage', 'A store for files that is spoken to over HTTP.', 'Kho chứa tệp, nói chuyện với nó qua HTTP.', 'kho lưu trữ đối tượng'], ['presigned URL', 'An address with a signature: a ticket for one thing, for a short time.', 'Địa chỉ có chữ ký: tấm vé cho một việc, trong thời gian ngắn.', 'URL ký sẵn']],
  chot: [['The ceiling stands in front of the reading, not behind it.', 'Cái trần đứng trước lúc đọc, không đứng sau.'], ['Name and type from outside are only a claim.', 'Tên và loại tệp từ bên ngoài chỉ là lời khai.'], ['A temporary name first, then rename: whole or not at all.', 'Ghi tên tạm trước, rồi đổi tên: hoặc đủ, hoặc không có.']],
  nguon: [['FastAPI: Request Files', ['`bytes`, `UploadFile`, several files.', '`bytes`, `UploadFile`, nhiều tệp.'], `${DOC}/tutorial/request-files/`], ['FastAPI: Request Body Limits', ['`max_body_size` and `form_limits`.', '`max_body_size` và `form_limits`.'], `${DOC}/advanced/request-body-limits/`], ['OWASP: File Upload Cheat Sheet', ['The complete list of precautions.', 'Danh sách đầy đủ những điều phải đề phòng.'], 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html'], ['Amazon S3: Presigned URLs', ['How a big store does it.', 'Một kho lớn làm chuyện này ra sao.'], 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html']],
});

export default [B5];
