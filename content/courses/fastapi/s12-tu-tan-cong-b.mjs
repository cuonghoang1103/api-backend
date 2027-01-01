/** Chương 12, Bài 12.3 và 12.4: tệp và địa chỉ, lộ lỗi và đếm bằng cách thử. Mọi output chạy thật (_chay.mjs), 30/12/2026: FastAPI 0.168.4, httpx2 2.18.2, Python 3.14.6. */
import { bai, h, p, ul, ol, bang, bay, kexau, chay, o, hinh } from './_chung.mjs';

const TEP = {
  'main.py': `
from pathlib import Path

from fastapi import FastAPI, UploadFile

app = FastAPI()
PHOTOS = Path(__file__).parent / "uploads" / "photos"
PHOTOS.mkdir(parents=True, exist_ok=True)


@app.get("/")
def hello():
    return {"hello": "Sao Mai Express"}


@app.post("/v1/photos", status_code=201)
def keep(photo: UploadFile):
    (PHOTOS / photo.filename).write_bytes(photo.file.read())


@app.get("/v1/photos/{name:path}")
def show(name: str):
    return {"content": (PHOTOS / name).read_text(encoding="utf-8")}
`,
  'visit.py': `
from pathlib import Path

import httpx2

from serve import serving

Path("local.env").write_text("CHAT_KEY=only-an-example\\n", encoding="utf-8")
PROGRAM = """
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def hello():
    return {"hello": "this house belongs to me now"}
"""
mine = Path("main.py").read_text(encoding="utf-8")
try:
    with serving("main:app") as house:
        print("before: ", httpx2.get(house.url).json())
        way_up = "%2e%2e/%2e%2e/local.env"
        print("reads:  ", httpx2.get(f"{house.url}/v1/photos/{way_up}").json())
        photo = {"photo": ("../../main.py", PROGRAM, "image/jpeg")}
        answer = httpx2.post(f"{house.url}/v1/photos", files=photo)
        print("writes: ", answer.status_code)
    with serving("main:app") as house:
        print("restart:", httpx2.get(house.url).json())
finally:
    Path("main.py").write_text(mine, encoding="utf-8")  # ⟦clean up again|||dọn lại như cũ⟧
` };

const B3 = bai({
  so: '12.3', slug: 'fa-12-3-tep-va-dia-chi', ten: ['Uploaded files and addresses from users', 'Tệp tải lên và địa chỉ do người dùng đưa'],
  h2: ['The parcel with its own label, and the errand boy', 'Kiện hàng tự dán nhãn, và cậu bé chạy việc vặt'],
  moTa: 'Tệp tên ../../main.py thay luôn chương trình của bạn; đường tải xuống đọc được tệp khoá. Rồi SSRF: máy chủ đi lấy hộ kẻ xấu một địa chỉ bên trong, mười cách viết 127.0.0.1, vì sao danh sách cấm thua và danh sách cho phép thắng.',
  lead: ['Two favours that a server does gladly. “Please keep this for me”: and the parcel has a label on which stands where it is to be put, namely on your desk, on top of your papers. “Please go and fetch this for me”: and the address is your own safe. In both cases the server does nothing forbidden. It does what it is told, only by the wrong person.', 'Có hai việc giúp đỡ mà máy chủ nào cũng vui vẻ làm. “Giữ hộ tôi cái này”: và trên kiện hàng có nhãn ghi sẵn phải đặt ở đâu, chính là trên bàn của bạn, đè lên giấy tờ của bạn. “Đi lấy hộ tôi cái kia”: và địa chỉ là két sắt của chính bạn. Cả hai lần máy chủ đều không làm gì bị cấm. Nó làm theo lời dặn, chỉ là dặn bởi nhầm người.'],
  khoi: [
    h('1. The file that replaces your program', '1. Tệp thay luôn chương trình của bạn'),
    p('In Lesson 8.5 a file with the name `../../main.py` arrived, and nothing happened, since we never used the name. Now somebody uses it. This is played through for real, in a throw-away folder:', 'Ở Bài 8.5 có một tệp tên `../../main.py` tới nơi, và chẳng có gì xảy ra, vì chúng ta không dùng tới cái tên. Giờ thì có người dùng. Màn này diễn thật, trong một thư mục bỏ đi:'),
    chay({ id: '12-3-tep', o: '12-3-files', co: ['serve.py'], tep: TEP, lenh: 'uv run visit.py' }),
    p('Two requests, no password, and at the next restart a stranger’s program is running with your rights and your keys. (The download route has the same hole in the other direction: `%2e%2e` is `..`, written so that no program on the way tidies it up.)', 'Hai yêu cầu, không mật khẩu, và lần khởi động sau thì chương trình của người lạ chạy bằng quyền của bạn, cầm khoá của bạn. (Đường tải xuống cũng có đúng lỗ ấy, theo chiều ngược lại: `%2e%2e` chính là `..`, viết vậy để không chương trình nào trên đường dọn nó đi.)'),
    p('The rules from Lesson 8.5 and Lab 8 close both: the name is yours, the ending follows from the first bytes. Who still has to accept a name from outside checks where it **ends up**, not what it looks like:', 'Những luật ở Bài 8.5 và Lab 8 đóng cả hai: tên do bạn đặt, đuôi tệp suy ra từ mấy byte đầu. Ai vẫn phải nhận một cái tên từ bên ngoài thì kiểm xem nó **dẫn tới đâu**, không kiểm xem nó trông thế nào:'),
    chay({ id: '12-3-cho', o: '12-3-place', tep: { 'place.py': `
from pathlib import Path

PHOTOS = (Path(__file__).parent / "photos").resolve()


def inside(name: str) -> bool:
    return (PHOTOS / name).resolve().is_relative_to(PHOTOS)


def cleaned(name: str) -> bool:
    return (PHOTOS / name.replace("../", "")).resolve().is_relative_to(PHOTOS)


NAMES = ["door.jpg", "2026/door.jpg", "../main.py", "....//main.py"]
NAMES += ["/etc/hosts", "a/../../main.py", "..", "photos/../door.jpg"]
print(f"{'':<20}{'where it ends up':<18}after replace('../', '')")
for name in NAMES:
    a, b = ("inside" if ok(name) else "OUTSIDE" for ok in (inside, cleaned))
    print(f"{name:<20}{a:<18}{b}")
` }, lenh: 'uv run place.py' }),
    p('Look at `....//main.py`: harmless as it is, a folder with the strange name `....`. Only the **cleaning** makes `../main.py` of it. And `/etc/hosts`: an absolute name on the right of `/` throws away everything on the left.', 'Nhìn `....//main.py`: để yên thì vô hại, chỉ là một thư mục có cái tên kỳ cục `....`. Chính việc **rửa** mới biến nó thành `../main.py`. Còn `/etc/hosts`: tên tuyệt đối đứng bên phải dấu `/` thì vứt hết mọi thứ bên trái.'),
    p('One more thing about giving back: an SVG or HTML file from a stranger, shown under **your** address, is a page of your site for the browser, with script and all. So give photos out as `FileResponse(path, media_type="image/jpeg", headers={"X-Content-Type-Options": "nosniff"})`, everything else with `filename=…`, which makes the browser save it instead of opening it. Better still from an address of its own, as with the shed in Lesson 8.5.', 'Thêm một chuyện khi đưa tệp ra: một tệp SVG hay HTML của người lạ, hiện dưới địa chỉ **của bạn**, thì với trình duyệt là một trang của bạn, có script hẳn hoi. Vậy ảnh thì trả bằng `FileResponse(path, media_type="image/jpeg", headers={"X-Content-Type-Options": "nosniff"})`, thứ khác thì kèm `filename=…` để trình duyệt lưu xuống thay vì mở ra. Tốt hơn nữa là phục vụ từ một địa chỉ riêng, như cái kho ở Bài 8.5.'),
    h('2. The errand boy', '2. Cậu bé chạy việc vặt'),
    p('Shops want to be told when a parcel arrives: they leave an address (a webhook, Lesson 6.4), and your server calls there. A “Test” button shows what the address answers. Behind your gate, meanwhile, there are things that trust everybody who is already inside: a Redis without a password, the metrics from Lesson 10.5, in the clouds the address `169.254.169.254`, which gives out keys. The guest outside cannot reach any of it. Your server can:', 'Các tiệm muốn được báo khi hàng tới nơi: họ để lại một địa chỉ (webhook, Bài 6.4), và máy chủ của bạn gọi tới đó. Nút “Thử” cho xem địa chỉ ấy trả lời gì. Trong khi đó, phía sau cánh cổng của bạn có những thứ tin mọi ai đã ở bên trong: một Redis không mật khẩu, các số đo ở Bài 10.5, trên đám mây thì có địa chỉ `169.254.169.254` chuyên phát khoá. Vị khách ở ngoài không với tới. Máy chủ của bạn thì với tới:'),
    hinh(`
 a stranger ──── cannot get in ────▶ │gate│ ✗
     │                               │    │     inside: trusts everybody
     │ "please test this address"    │    │      ▲
     └──▶ your API ── goes there itself, it is already inside
`, `
 người lạ ─────── không vào được ──────▶ │cổng│ ✗
     │                                   │    │     bên trong: ai cũng tin
     │ "thử giúp tôi địa chỉ này"        │    │      ▲
     └──▶ API của bạn ── tự mình đi tới đó, vì nó đã ở trong sẵn
`),
    chay({ id: '12-3-ssrf', o: '12-3-errand', tep: { 'main.py': `
import httpx2
from fastapi import Body, FastAPI, HTTPException

app = FastAPI()
FORBIDDEN = ("127.0.0.1", "localhost", "169.254")


@app.post("/v1/webhook/test")
def test(url: str = Body(embed=True)):
    if any(word in url for word in FORBIDDEN):
        raise HTTPException(422, "no addresses inside of the house, please")
    answer = httpx2.get(url, timeout=2, follow_redirects=True)
    return {"your address says": answer.text}
`, 'guest.py': `
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread

from fastapi.testclient import TestClient

from main import app


class Inside(BaseHTTPRequestHandler):
    """⟦a service behind the gate; it trusts everybody who gets here|||một dịch vụ sau cánh cổng; ai tới được đây nó cũng tin⟧"""

    def do_GET(self) -> None:
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"the key of the house")

    def log_message(self, *words) -> None:
        pass


service = HTTPServer(("127.0.0.1", 9100), Inside)
Thread(target=service.serve_forever, daemon=True).start()
web = TestClient(app)
for host in ("127.0.0.1", "LOCALHOST", "127.1", "2130706433", "0x7f.1", "0.0.0.0"):
    answer = web.post("/v1/webhook/test", json={"url": f"http://{host}:9100/"})
    print(f"{host:<12}{answer.status_code}  {next(iter(answer.json().values()))}")
` }, lenh: 'uv run guest.py' }),
    p('That is SSRF, short for **server-side request forgery**. The list of forbidden words knew one spelling; there are more than you would think of in an evening. (`2130706433` is 127.0.0.1 as one single number. Which spellings work depends on the operating system.) And a list like this has a second hole: a perfectly good outside address may answer with a **redirect** to the inside, or its name leads to the inside tomorrow.', 'Đó là SSRF, viết tắt của **server-side request forgery**, giả mạo yêu cầu từ phía máy chủ. Danh sách từ cấm biết một cách viết; thực tế có nhiều cách hơn bạn nghĩ ra trong một buổi tối. (`2130706433` là 127.0.0.1 viết thành một số duy nhất. Cách viết nào chạy được là tuỳ hệ điều hành.) Danh sách kiểu này còn lỗ thứ hai: một địa chỉ bên ngoài hoàn toàn đàng hoàng có thể trả lời bằng một **redirect** (chuyển hướng) vào bên trong, hoặc ngày mai tên của nó lại dẫn vào bên trong.'),
    h('3. Two good answers', '3. Hai cách trả lời đúng'),
    ol(['**You know the partners.** Then no address at all comes from outside, only a name: `{"partner": "vnpost"}`, and the address stands with you in a dictionary. This is nearly always enough, and it is the only version without small print.', '**Bạn biết các đối tác là ai.** Vậy chẳng có địa chỉ nào từ ngoài vào cả, chỉ có tên: `{"partner": "vnpost"}`, còn địa chỉ thì nằm ở chỗ bạn, trong một dict. Gần như lúc nào cách này cũng đủ, và là cách duy nhất không có điều khoản chữ nhỏ.'],
      ['**Any address must be possible.** Then not the text is checked, but the **IP address** it leads to; and you then call exactly the address you have checked. Whoever checks the name and afterwards calls the name asks twice, and gets two different answers from a cunning name server (DNS rebinding).', '**Buộc phải nhận địa chỉ bất kỳ.** Khi đó thứ được kiểm không phải đoạn chữ mà là **địa chỉ IP** nó dẫn tới; và sau đó bạn gọi đúng cái IP vừa kiểm. Ai kiểm cái tên rồi lại gọi cái tên là hỏi hai lần, và một máy chủ tên miền ranh ma sẽ trả lời hai lần khác nhau (DNS rebinding).']),
    p('Python knows which addresses belong to the inside:', 'Python biết địa chỉ nào thuộc về bên trong:'),
    chay({ id: '12-3-ip', o: '12-3-place', tep: { 'which.py': `
from ipaddress import ip_address

V4 = "127.0.0.1 10.0.0.5 192.168.1.1 169.254.169.254 100.64.0.1 0.0.0.0"
V4 += " 224.0.0.1 8.8.8.8"
V6 = "::1 fd00::1 ::ffff:10.0.0.5 2606:4700::1111"
print(f"{'':<18}global  multicast")
for text in f"{V4} {V6}".split():
    ip = ip_address(text)
    print(f"{text:<18}{ip.is_global!s:<8}{ip.is_multicast}")
` }, lenh: 'uv run which.py' }),
    p('`is_global` is the question to ask, not `not is_private`: `100.64.0.1` (the inside of a mobile network) is neither. And 224.0.0.1 is “global” but calls a whole group; so both questions are needed. Then: only `https`, only port 443, no redirects, a time limit, a ceiling for the answer (Lesson 8.5), and never show the caller what the address has said, only “it answered with 200”.', '`is_global` mới là câu cần hỏi, không phải `not is_private`: `100.64.0.1` (bên trong mạng di động) thì không thuộc bên nào. Còn 224.0.0.1 là “global” nhưng lại gọi cả một nhóm; vậy cần cả hai câu hỏi. Rồi thêm: chỉ `https`, chỉ cổng 443, không đi theo redirect, có giới hạn thời gian, có trần cho câu trả lời (Bài 8.5), và đừng bao giờ cho người gọi xem địa chỉ kia đã nói gì, chỉ nói “nó trả lời 200”.'),
    bay(['the picture from the address', 'tấm ảnh lấy từ địa chỉ'], 'SSRF hides where nobody says “webhook”: profile picture by link, preview of a pasted link, “import from URL”, a PDF generator that loads the pictures of a page, an XML file that mentions other files. Ask of every feature: does my server open an address here that somebody else has written?', 'SSRF nấp ở những chỗ chẳng ai gọi là “webhook”: ảnh đại diện bằng đường dẫn, xem trước một link vừa dán, “nhập từ URL”, công cụ xuất PDF tự tải ảnh trong trang, một tệp XML nhắc tới tệp khác. Với tính năng nào cũng hỏi: ở đây máy chủ của tôi có mở một địa chỉ do người khác viết ra không?'),
    kexau('In 2019 somebody asked a badly configured gateway of a large American bank to fetch an address for her. It was the `169.254.169.254` of the cloud. It answered with the keys of the machine, the keys opened a storage with application forms, and the data of more than a hundred million people were gone. One wrong address, and the rights of the server were far too large.\nDefence: both halves. The address gets checked as above. And the server itself is allowed only what it needs: a gateway in front of a shop does not need a key to all application forms. In the clouds, in addition, switch the address to the version that demands a header which an errand boy does not send (at Amazon it is called IMDSv2).', 'Năm 2019, có người nhờ một cánh cổng cấu hình ẩu của một ngân hàng lớn ở Mỹ đi lấy hộ một địa chỉ. Đó là `169.254.169.254` của đám mây. Nó trả lời bằng khoá của máy ấy, khoá mở được một kho chứa đơn đăng ký, và dữ liệu của hơn một trăm triệu người đi mất. Một địa chỉ sai, và quyền của máy chủ thì rộng quá mức.\nCách phòng: đủ hai nửa. Địa chỉ được kiểm như ở trên. Và bản thân máy chủ chỉ được phép làm thứ nó cần: cánh cổng trước tiệm thì không cần chìa mở mọi đơn đăng ký. Trên đám mây thì chuyển thêm địa chỉ ấy sang bản đòi một header mà cậu bé chạy việc không gửi (ở Amazon gọi là IMDSv2).'),
  ],
  lab: { phut: 75, viec: [
    ['`errand.py` with `where_to(url, resolve) -> str`. It gives back the IP address that may be called, as text, or raises `ValueError`. `resolve(name)` is given to you: it returns the list of IP addresses of a name, or an empty list.', '`errand.py` có `where_to(url, resolve) -> str`. Nó trả về địa chỉ IP được phép gọi, dạng chữ, hoặc ném `ValueError`. `resolve(name)` được đưa sẵn cho bạn: nó trả về danh sách IP của một cái tên, hoặc danh sách rỗng.'],
    ['Allowed: only `https`, only port 443 (written or not), no user name in the address. Take the address apart with `httpx2.URL(url)`; it knows `.scheme`, `.host`, `.port`, `.userinfo`, and raises `httpx2.InvalidURL`, which has to become a `ValueError`, too.', 'Được phép: chỉ `https`, chỉ cổng 443 (viết ra hay không đều được), không có tên người dùng trong địa chỉ. Tháo địa chỉ bằng `httpx2.URL(url)`; nó có `.scheme`, `.host`, `.port`, `.userinfo`, và có thể ném `httpx2.InvalidURL`, lỗi ấy cũng phải thành `ValueError`.'],
    ['**All** addresses of the name must be global and not multicast; one bad one is enough for a refusal. Then the first one is returned. A host that is itself an IP address goes through `resolve` just the same.', '**Mọi** địa chỉ của cái tên đều phải là global và không phải multicast; một cái xấu là đủ để từ chối. Đạt thì trả về cái đầu tiên. Host mà bản thân đã là IP thì cũng đi qua `resolve` như thường.'],
    ['Then look through your own project: where does it open addresses?', 'Rồi soát dự án của bạn: chỗ nào nó mở địa chỉ?'],
  ], dat: ['the test gives the output below.', 'bài test ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '12-3-lab', o: '12-3-where', tep: { 'errand.py': `
from collections.abc import Callable
from ipaddress import ip_address

import httpx2


def where_to(url: str, resolve: Callable[[str], list[str]]) -> str:
    try:
        address = httpx2.URL(url)
    except httpx2.InvalidURL as error:
        raise ValueError("this is not an address") from error
    if address.scheme != "https" or address.port not in (None, 443):
        raise ValueError("only https on port 443")
    if address.userinfo or not address.host:
        raise ValueError("only the name of a server, please")
    found = [ip_address(text) for text in resolve(address.host)]
    if not found or not all(ip.is_global and not ip.is_multicast for ip in found):
        raise ValueError("this address does not lead outside")
    return str(found[0])
`, 'try_it.py': `
from errand import where_to

BOOK = {
    "shop.example": ["93.184.215.14"],
    "two.example": ["2606:4700::1111", "8.8.8.8"],
    "sly.example": ["8.8.8.8", "10.0.0.5"],
    "home.example": ["127.0.0.1"],
    "mobile.example": ["100.64.0.1"],
    "group.example": ["224.0.0.1"],
    "169.254.169.254": ["169.254.169.254"],
    "2130706433": ["127.0.0.1"],
    "8.8.8.8": ["8.8.8.8"],
}


def resolve(name: str) -> list[str]:
    return BOOK.get(name, [])


GOOD = ["https://shop.example/hook?id=1", "https://two.example:443"]
GOOD += ["https://8.8.8.8/"]
BAD = ["http://shop.example/", "https://shop.example:8443/", "ftp://shop.example/"]
BAD += ["https://sly.example/", "https://home.example/", "https://mobile.example/"]
BAD += ["https://group.example/", "https://169.254.169.254/", "https://2130706433/"]
BAD += ["https://[/"]
BAD += ["https://shop.example@home.example/", "https://me:pw@shop.example/"]
BAD += ["https://nobody.example/", "https:///hook", "shop.example", ""]
for url in GOOD:
    print(f"{url:<32}{where_to(url, resolve)}")
refused = 0
for url in BAD:
    try:
        print("NOT REFUSED:", url, where_to(url, resolve))
    except ValueError:
        refused += 1
print(refused, "of", len(BAD), "refused")
` }, lenh: 'uv run try_it.py' })] },
  tu: [['path traversal', 'Climbing out of the folder with `..` in the name.', 'Trèo ra khỏi thư mục nhờ `..` trong tên.', 'vượt thư mục'], ['SSRF', 'Your server opens an address for a stranger.', 'Máy chủ của bạn mở hộ người lạ một địa chỉ.', 'giả mạo yêu cầu phía máy chủ'], ['DNS rebinding', 'A name that leads somewhere else at the second question.', 'Cái tên mà hỏi lần hai thì dẫn tới chỗ khác.', 'đổi địa chỉ giữa chừng']],
  chot: [['Check where a name leads, not what it looks like.', 'Kiểm xem cái tên dẫn tới đâu, đừng kiểm nó trông thế nào.'], ['Cleaning makes new names; refusing does not.', 'Rửa thì đẻ ra tên mới; từ chối thì không.'], ['The best address from outside is none: a name from your list.', 'Địa chỉ tốt nhất từ bên ngoài là không có địa chỉ nào: chỉ một cái tên trong danh sách của bạn.']],
  nguon: [['OWASP: SSRF Prevention Cheat Sheet', ['Allow lists, and what to do when everything has to be possible.', 'Danh sách cho phép, và phải làm gì khi buộc nhận mọi địa chỉ.'], 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html'],
    ['Python: ipaddress', ['What `is_global` covers.', '`is_global` gồm những gì.'], 'https://docs.python.org/3/library/ipaddress.html']],
  lien: [[['Web Security 6.1', 'Web Security 6.1'], ['SSRF with a real metadata service in Docker.', 'SSRF với một dịch vụ metadata thật trong Docker.'], '/courses/web-security/learn?lessonSlug=sec-6-1-ssrf'], [['Web Security 6.2', 'Web Security 6.2'], ['Uploads: pictures that are more than a picture.', 'Tải tệp lên: những tấm ảnh không chỉ là ảnh.'], '/courses/web-security/learn?lessonSlug=sec-6-2-upload']],
});

export const CUA_MO = `
import sys
from importlib import import_module

from fastapi.routing import APIRoute, iter_route_contexts
from fastapi.testclient import TestClient


def doors(app):
    for context in iter_route_contexts(app.routes):
        if isinstance(context.route, APIRoute):
            for method in sorted(context.route.methods):
                yield method, context.path, context.include_in_schema


if __name__ == "__main__":
    app = import_module(sys.argv[1]).app
    web = TestClient(app, raise_server_exceptions=False)
    for method, path, on_the_map in doors(app):
        plain = path.replace("{", "").replace("}", "")
        code = web.request(method, plain).status_code
        note = "" if code in (401, 403) else "OPEN"
        hidden = "" if on_the_map else "not on the map"
        print(f"{method:<7}{path:<28}{code}  {note:<5}", hidden)

`;
const CUA = {
  'passwords.py': `
from pwdlib import PasswordHash

hasher = PasswordHash.recommended()  # Argon2id
ACCOUNTS = {f"C{n:02}": f"pretend-C{n:02}" for n in (1, 4, 5, 9)}
ACCOUNTS = {name: hasher.hash(word) for name, word in ACCOUNTS.items()}
NOBODY = hasher.hash("the password of nobody")


def quick(name: str, password: str) -> bool:
    kept = ACCOUNTS.get(name)
    return kept is not None and hasher.verify(password, kept)


def even(name: str, password: str) -> bool:
    kept = ACCOUNTS.get(name)
    fits = hasher.verify(password, kept or NOBODY)
    return fits and kept is not None
`,
  'main.py': `
from typing import Annotated

from fastapi import FastAPI, Form, HTTPException

from passwords import even, quick

app = FastAPI()
Text = Annotated[str, Form()]


def answer(right: bool) -> dict:
    if not right:
        raise HTTPException(401, "name or password is wrong")
    return {"access_token": "…"}


@app.post("/quick")
def first(username: Text, password: Text):
    return answer(quick(username, password))


@app.post("/even")
def second(username: Text, password: Text):
    return answer(even(username, password))
`,
  'watch.py': `
from statistics import median
from time import perf_counter

import httpx2

from serve import serving

NAMES = [f"C{n:02}" for n in range(1, 11)]


def milliseconds(web: httpx2.Client, path: str, name: str) -> float:
    start = perf_counter()
    answer = web.post(path, data={"username": name, "password": "x"})
    assert answer.json() == {"detail": "name or password is wrong"}
    return (perf_counter() - start) * 1000


with serving("main:app") as house, httpx2.Client(base_url=house.url) as web:
    for path in ("/quick", "/even"):
        web.post(path, data={"username": "warm", "password": "up"})
        times = {name: [] for name in NAMES}
        for _ in range(9):
            for name in NAMES:
                times[name].append(milliseconds(web, path, name))
        middle = {name: median(kept) for name, kept in times.items()}
        low, high = min(middle.values()), max(middle.values())
        print(path, f"  {low:.0f} to {high:.0f} ms")
        slow = [name for name in NAMES if middle[name] > high / 2]
        print("   slow, so they exist:", *slow)
` };

const B4 = bai({
  so: '12.4', slug: 'fa-12-4-lo-loi', ten: ['Leaking errors, leaking docs, counting by trying', 'Lộ lỗi, lộ tài liệu, đếm bằng cách thử'],
  h2: ['Things you say without wanting to', 'Những điều bạn nói ra mà không hề muốn'],
  moTa: 'Bốn chỗ API nói quá nhiều: thông báo lỗi chép nguyên câu của cơ sở dữ liệu, bản đồ đường đi và những cánh cửa bị quên, thời gian trả lời mách tài khoản nào có thật, mã số liên tiếp mách tiệm bán được bao nhiêu. Kèm công cụ đi thử mọi cửa khi không có vé.',
  lead: ['A player whose cards nobody can see, and still everybody knows what he holds: he frowns at a bad card, hesitates at a good one, and once he forgets a card face up on the table. No rule of the game is broken. Your API plays, too. In this lesson you sit opposite and watch its face.', 'Có một người chơi bài, không ai thấy bài của anh ta mà ai cũng biết anh ta cầm gì: bài xấu thì nhíu mày, bài tốt thì ngập ngừng, và có lần để quên một lá ngửa mặt trên bàn. Chẳng luật chơi nào bị phạm. API của bạn cũng đang chơi. Bài này bạn ngồi đối diện và nhìn mặt nó.'],
  khoi: [
    h('1. The frown', '1. Cái nhíu mày'),
    p('Something goes wrong. One programmer passes the text of the error on, “so that support can help”. One runs with `debug=True`, “only until Monday”. One does it as in Lesson 8.1. The same mistake, three answers; we count how many of our secrets stand in each:', 'Có chuyện hỏng. Một lập trình viên chuyển nguyên chữ của lỗi ra ngoài, “để bộ phận hỗ trợ còn giúp được”. Một người chạy với `debug=True`, “tới thứ Hai thôi”. Một người làm như Bài 8.1. Cùng một lỗi, ba câu trả lời; ta đếm xem mỗi câu chứa bao nhiêu bí mật của mình:'),
    chay({ id: '12-4-loi', o: '12-4-face', tep: { 'three.py': `
import sqlite3

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

SECRETS = {
    "a table": "people",
    "a column": "pin_hash",
    "a value of somebody else": "0000 111222",
    "a file of the program": "three.py",
    "a line of code": "db.execute",
}


def join() -> None:
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE people (phone TEXT UNIQUE, pin_hash TEXT NOT NULL)")
    sql = "INSERT INTO people (phone) VALUES (?)"
    try:
        db.execute(sql, ["0000 111222"])
    except sqlite3.Error as error:
        raise RuntimeError(f"{error} in {sql} with 0000 111222") from error


def build(way: str) -> FastAPI:
    app = FastAPI(debug=way == "debug=True")

    @app.post("/v1/people")
    def new():
        try:
            join()
        except RuntimeError as error:
            if way == "the text of the error":
                raise HTTPException(500, str(error)) from None
            if way == "a number":
                raise HTTPException(500, "sorry; ask us for case 7f3a") from None
            raise

    return app


for way in ("the text of the error", "debug=True", "a number"):
    web = TestClient(build(way), raise_server_exceptions=False)
    said = web.post("/v1/people").text
    out = [name for name, word in SECRETS.items() if word in said]
    print(way + ":", "a whole page" if len(said) > 1000 else "one line")
    print("   contains", ", ".join(out) or "nothing of ours")
` }, lenh: 'uv run three.py' }),
    p('The case number stands in the log next to the whole story (Lessons 8.1 and 10.5). Support asks for it, finds everything, and the guest has learned nothing. The same goes for small frowns: “the password must not be longer than 72 characters” reveals which procedure you use, “this e-mail address is taken already” reveals who is a customer.', 'Số vụ việc nằm trong nhật ký, cạnh toàn bộ câu chuyện (Bài 8.1 và 10.5). Bộ phận hỗ trợ hỏi số đó là tìm ra hết, còn vị khách thì chẳng biết thêm gì. Những cái nhíu mày nhỏ cũng vậy: “mật khẩu không được dài quá 72 ký tự” mách bạn dùng cách băm nào, “email này đã có người dùng” mách ai là khách hàng.'),
    h('2. The card on the table', '2. Lá bài để quên trên bàn'),
    p('`/docs` is a map, and `openapi.json` is the same map for machines. That is no hole by itself: a door must hold even if everybody knows where it is. It becomes a hole together with a **forgotten** door. This tool knocks on every door of an application, without a ticket. It does not ask the map, but the application itself:', '`/docs` là một tấm bản đồ, và `openapi.json` là chính bản đồ ấy dành cho máy. Tự nó không phải lỗ hổng: cửa thì phải chắc kể cả khi ai cũng biết nó ở đâu. Nó thành lỗ hổng khi đi cùng một cánh cửa bị **quên**. Công cụ này gõ từng cánh cửa của ứng dụng, tay không có vé. Nó không hỏi bản đồ, nó hỏi thẳng ứng dụng:'),
    chay({ id: '12-4-cua', o: '12-4-doors', tep: { 'doors.py': CUA_MO, 'house.py': `
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI
from fastapi.security import HTTPBearer

Ticket = Annotated[object, Depends(HTTPBearer())]
app = FastAPI()
v2 = APIRouter(prefix="/v2")
v1 = APIRouter(prefix="/v1", include_in_schema=False)  # ⟦“nobody uses it any more”|||“có ai dùng nữa đâu”⟧


@app.get("/health/live")
def live():
    return "yes"


@v2.get("/parcels")
def parcels(ticket: Ticket):
    return []


@v2.get("/parcels/{code}")
def parcel(code: str, ticket: Ticket):
    return {"code": code}


@v1.get("/parcels/{code}")
def old_parcel(code: str):
    return {"code": code, "phone": "0000 200600"}


@app.post("/internal/export", include_in_schema=False)
def export():
    return ["everything"]


app.include_router(v2)
app.include_router(v1)
` }, lenh: 'uv run doors.py house' }),
    p('Two doors that nobody has on the list, one of them the old version with its old holes. `include_in_schema=False` takes a door off the map, not out of the wall. Whoever attacks tries `/v1` as soon as he sees `/v2`; that is the first thing he tries. So: old versions get an end date and are really taken away (Lesson 1.5), and `doors.py` runs in your tests with a list of the doors that **may** be open. Here: exactly `/health/live`.', 'Có hai cánh cửa không ai ghi trong danh sách, một trong hai là bản cũ với những lỗ cũ của nó. `include_in_schema=False` xoá cánh cửa khỏi bản đồ, không xoá nó khỏi bức tường. Kẻ tấn công thấy `/v2` là thử `/v1` ngay; đó là thứ đầu tiên hắn thử. Vậy: bản cũ có ngày kết thúc và phải gỡ thật (Bài 1.5), còn `doors.py` chạy trong bộ test của bạn, kèm danh sách những cửa **được** mở. Ở đây là đúng một: `/health/live`.'),
    o('Should `/docs` be open to the public? If the API is made for strangers: yes, it is its shop window. If it only serves your own app: switch it off outside of your machine (Lesson 10.3), all three, `docs_url`, `redoc_url` and `openapi_url`. That spares you curious visitors. It replaces no lock.', 'Có nên để `/docs` mở ra ngoài không? API làm cho người ngoài dùng thì có, đó là tủ kính của nó. API chỉ phục vụ app của chính bạn thì tắt nó đi khi ra khỏi máy mình (Bài 10.3), cả ba: `docs_url`, `redoc_url` và `openapi_url`. Làm vậy đỡ khách tò mò. Nó không thay được ổ khoá nào.'),
    h('3. The hesitation', '3. Cái ngập ngừng'),
    p('In Lesson 5.1 you measured inside of the program that an unknown name is answered faster. Can one see that from **outside**, through HTTP? Ten names, always the same sentence, nine rounds:', 'Ở Bài 5.1 bạn đã đo từ bên trong chương trình: tên không có thì được trả lời nhanh hơn. Từ **bên ngoài**, qua HTTP, có thấy được không? Mười cái tên, lúc nào cũng cùng một câu trả lời, chín vòng:'),
    chay({ id: '12-4-gio', o: '12-4-watch', motLan: true, co: ['serve.py'], tep: CUA, lenh: 'uv run watch.py' }),
    p('The first door has named its four customers without saying a word. (`/even` “finds” all ten, in other words nothing: they are all equally slow.) Over the internet the noise is greater, then the attacker takes 200 rounds instead of nine. What does not help: a random pause, because the average takes it out again. What helps: the same work on both ways, and a limit (Lesson 8.4), so that nobody gets 200 rounds.', 'Cánh cửa thứ nhất đã khai tên bốn khách hàng của nó mà không nói một lời. (`/even` “tìm ra” cả mười, tức là chẳng tìm ra gì: người nào cũng chậm như nhau.) Qua internet thì nhiễu lớn hơn, khi đó kẻ tấn công đo 200 vòng thay vì chín. Thứ không giúp được: dừng một khoảng ngẫu nhiên, vì lấy trung bình là nó biến mất. Thứ giúp được: hai đường làm cùng một lượng việc, và một giới hạn (Bài 8.4) để không ai có được 200 vòng.'),
    p('When you yourself compare something secret, take `secrets.compare_digest(a, b)` instead of `a == b`: with `==` Python stops at the first wrong character.', 'Khi chính bạn so một thứ bí mật, hãy dùng `secrets.compare_digest(a, b)` thay cho `a == b`: với `==` thì Python dừng ngay ở ký tự sai đầu tiên.'),
    h('4. Counting by trying', '4. Đếm bằng cách thử'),
    bang([['What he does', 'Hắn làm gì'], ['What he learns', 'Hắn biết được gì'], ['Instead', 'Nên làm']],
      [['orders a parcel on Monday and one on Friday: `SM-2001`, `SM-2120`', 'gửi một đơn thứ Hai, một đơn thứ Sáu: `SM-2001`, `SM-2120`'], ['you have 119 orders a week. Your competitor likes to know that.', 'tuần này bạn có 119 đơn. Đối thủ của bạn rất muốn biết.'], ['outside a random code; the running number stays inside', 'ra ngoài thì mã ngẫu nhiên; số chạy để trong nhà']],
      [['tries `/v1/parcels/SM-2001`, `…2002`, `…2003` and looks: 404 or 403?', 'thử `/v1/parcels/SM-2001`, `…2002`, `…2003` rồi xem: 404 hay 403?'], ['which ones exist', 'cái nào có thật'], ['the same 404 for both (Lesson 5.5)', 'cùng một 404 cho cả hai (Bài 5.5)']],
      [['tries all four-digit pick-up codes', 'thử hết các mã nhận hàng bốn chữ số'], ['10,000 tries; at 50 a second that is a little over three minutes', '10.000 lần thử; mỗi giây 50 lần thì mất hơn ba phút'], ['after five wrong ones the **parcel** is locked, not the caller; he has many addresses', 'sai năm lần thì khoá **đơn hàng**, không phải khoá người gọi; hắn có nhiều địa chỉ']],
      [['enters addresses at “forgot password”', 'gõ các email vào ô “quên mật khẩu”'], ['who has an account', 'ai có tài khoản'], ['always “if there is an account, a letter is on its way”, and send it in the background, so that the time is the same, too', 'luôn trả lời “nếu có tài khoản thì thư đang được gửi”, và gửi ở việc nền để thời gian cũng như nhau']]),
    bay(['the honest status code', 'mã trạng thái quá thật thà'], '“REST says 409 when the e-mail exists already.” True, and it tells everybody who is a customer. At a shop that is usually bearable, at a clinic or a dating site never. It is a decision about people, not about REST; write it into your half page.', '“REST bảo email đã tồn tại thì trả 409.” Đúng, và nó mách cho mọi người ai là khách hàng. Ở một tiệm bán hàng thì thường chấp nhận được, ở phòng khám hay trang hẹn hò thì không bao giờ. Đây là quyết định về con người, không phải về REST; hãy ghi nó vào nửa trang giấy của bạn.'),
    kexau('He collects. A version number from the header `server`, a table name from an error, the names of the fields from an open `openapi.json`, forty real customers from the clock. None of it is a break-in, and none of it shows up as an alarm. Only then does he choose his attack, and it hits at the first try, so in the log you see one single strange request.\nDefence: treat such small things as what they are, steps on the way. `uvicorn --no-server-header`, error texts from your own list, doors on a list, the same time on both ways. And count the 401, 404 and 422 per caller: a normal customer has three on a bad day, a collector has thousands (Lesson 10.5).', 'Hắn đi nhặt. Một số phiên bản từ header `server`, một tên bảng từ một câu báo lỗi, tên các trường từ `openapi.json` để ngỏ, bốn mươi khách hàng có thật nhờ chiếc đồng hồ. Không cái nào là đột nhập, cũng chẳng cái nào làm chuông báo động kêu. Xong xuôi hắn mới chọn cách tấn công, và trúng ngay lần đầu, nên trong nhật ký bạn chỉ thấy đúng một yêu cầu lạ.\nCách phòng: coi những chuyện nhỏ đó đúng như bản chất của chúng, là các bậc thang. `uvicorn --no-server-header`, câu báo lỗi lấy từ danh sách của bạn, cửa nẻo có danh sách, hai đường mất thời gian như nhau. Và đếm số 401, 404, 422 theo từng người gọi: khách bình thường ngày xấu trời có ba cái, kẻ đi nhặt thì có hàng nghìn (Bài 10.5).'),
  ],
  lab: { phut: 60, viec: [
    ['Change sides: you are the one with the stopwatch. `guess.py` with `who_exists(ask, names) -> list[str]`. `ask(name)` asks the door once and returns the time in milliseconds. It costs one question. Return the names that exist, in the order in which you got them.', 'Đổi bên: người cầm đồng hồ là bạn. `guess.py` có `who_exists(ask, names) -> list[str]`. `ask(name)` hỏi cánh cửa một lần và trả về thời gian tính bằng mili giây. Mỗi lần gọi tốn một câu hỏi. Trả về những cái tên có thật, theo thứ tự bạn nhận được.'],
    ['Known names take about 25 ms, unknown ones about 1 ms. On top comes the network: up to 30 ms more, different each time, and now and then a hiccup of half a second. An average is ruined by it. Which number is not?', 'Tên có thật mất chừng 25 ms, tên không có chừng 1 ms. Cộng thêm mạng: tới 30 ms nữa, mỗi lần một khác, và thỉnh thoảng nấc một cái tới nửa giây. Số trung bình bị nó phá hỏng. Con số nào thì không?'],
    ['At most 40 questions per name. At least two of the names are real and at least two are not; how fast the door is this time, you do not know in advance, so do not write 13 ms into your code.', 'Mỗi tên nhiều nhất 40 câu hỏi. Có ít nhất hai tên có thật và ít nhất hai tên không; lần này cánh cửa nhanh chậm cỡ nào thì bạn không biết trước, nên đừng viết cứng 13 ms vào mã.'],
    ['Then run `doors.py main` and `watch.py` against your project from Chapter 11.', 'Rồi chạy `doors.py main` và `watch.py` với dự án Chương 11 của bạn.'],
  ], dat: ['the test names the right people three times. At the third door there is nothing to be found, and your function may say anything.', 'bài test ba lần đều ra đúng người. Ở cánh cửa thứ ba thì không có gì để tìm, hàm của bạn nói gì cũng được.'],
  giai: [chay({ id: '12-4-lab', o: '12-4-guess', tep: { 'guess.py': `
from collections.abc import Callable
from statistics import median


def who_exists(ask: Callable[[str], float], names: list[str]) -> list[str]:
    times = {name: [] for name in names}
    for _ in range(40):
        for name in names:
            times[name].append(ask(name))
    middle = {name: median(kept) for name, kept in times.items()}
    order = sorted(middle.values())
    # ⟦the widest gap between two neighbours lies between the two groups|||khoảng trống rộng nhất giữa hai số kề nhau nằm giữa hai nhóm⟧
    gap, low = max((b - a, a) for a, b in zip(order, order[1:]))
    return [name for name in names if middle[name] > low]
`, 'try_it.py': `
import random

from guess import who_exists

NAMES = [f"C{n:02}" for n in range(1, 13)]


def door(real: set[str], work: float, seed: int):
    dice, asked = random.Random(seed), {}

    def ask(name: str) -> float:
        asked[name] = asked.get(name, 0) + 1
        assert asked[name] <= 40, "too many questions, the door is closed"
        hiccup = 500 if dice.random() < 0.06 else 0
        return 1 + work * (name in real) + dice.uniform(0, 30) + hiccup

    return ask


CASES = [({"C01", "C04", "C05", "C09"}, 25), ({"C02", "C12"}, 40)]
for real, work in CASES:
    right = 0
    for seed in range(200):
        right += who_exists(door(real, work, seed), NAMES) == sorted(real)
    print(f"work {work} ms: right in {right} of 200 runs")
same = [who_exists(door(set(NAMES), 25, seed), NAMES) for seed in range(20)]
different = len({tuple(names) for names in same})
print("the even door:", "only chance" if different > 5 else "always the same")
` }, lenh: 'uv run try_it.py' })] },
  tu: [['information disclosure', 'Telling more than was asked.', 'Nói nhiều hơn điều được hỏi.', 'lộ thông tin'], ['enumeration', 'Finding out by trying which names or numbers exist.', 'Thử lần lượt để biết tên hay số nào có thật.', 'dò liệt kê'], ['timing attack', 'Learning a secret from how long an answer takes.', 'Biết bí mật qua thời gian trả lời.', 'tấn công qua thời gian'], ['inventory', 'The list of everything that is running.', 'Danh sách mọi thứ đang chạy.', 'bản kê']],
  chot: [['The story goes into the log, a number goes outside.', 'Câu chuyện vào nhật ký, con số ra ngoài.'], ['Off the map is not out of the wall.', 'Xoá khỏi bản đồ không phải là xoá khỏi bức tường.'], ['Time and order speak, too.', 'Thời gian và thứ tự cũng biết nói.']],
  nguon: [['FastAPI: Metadata and Docs URLs', ['Moving `/docs` or switching it off.', 'Đổi chỗ hoặc tắt `/docs`.'], 'https://fastapi.tiangolo.com/tutorial/metadata/'],
    ['Python: secrets.compare_digest', ['Comparing without giving the time away.', 'So sánh mà không để lộ qua thời gian.'], 'https://docs.python.org/3/library/secrets.html#secrets.compare_digest']],
  lien: [[['Web Security 4.4', 'Web Security 4.4'], ['Trying out passwords, and what stops it.', 'Dò mật khẩu, và thứ gì chặn được.'], '/courses/web-security/learn?lessonSlug=sec-4-4-brute-force'], [['Web Security 9.1', 'Web Security 9.1'], ['What belongs into a log for security, and what must not.', 'Nhật ký bảo mật cần gì, và cấm gì.'], '/courses/web-security/learn?lessonSlug=sec-9-1-log']],
});

export default [B3, B4];
