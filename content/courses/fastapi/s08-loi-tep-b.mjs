/** Chương 8, Bài 8.3 và 8.4: CORS và giới hạn tần suất. Mọi output chạy thật (30/12/2026): FastAPI 0.168.4, Starlette 1.11.2, Uvicorn 0.58.0; trang web mở trong Chromium 149. */
import { bai, h, p, ul, bang, bay, kexau, chay } from './_chung.mjs';

const DOC = 'https://fastapi.tiangolo.com';

const NHA = '⟦open the page from its own house|||mở trang từ đúng nhà của nó⟧ http://127.0.0.1:8000/';
const LA = '⟦open the same page as|||mở đúng trang đó, nhưng gõ⟧ http://localhost:8000/';
const TRANG = `
<!doctype html>
<title>Tra Đơn</title>
<pre id="log"></pre>
<script type="module">
  const API = "http://127.0.0.1:8000";
  const log = document.querySelector("#log");

  async function attempt(name, path, options) {
    let said;
    try {
      const answer = await fetch(API + path, options);
      said = \`\${answer.status} \${await answer.text()}\`;
    } catch (error) {
      said = error;
    }
    log.append(\`\${name}: \${said}\\n\`);
  }

  const json = { "content-type": "application/json" };
  const body = JSON.stringify({ text: "leave it with the neighbour" });
  await attempt("read", "/parcels/SM-2001");
  await attempt("write JSON", "/notes", { method: "POST", headers: json, body });
  await attempt("press a button", "/parcels/SM-2020/cancel", { method: "POST" });
  await attempt("crash", "/boom");
  log.append("done\\n");
</script>
`;
const MAIN = (giua) => `
from fastapi import FastAPI, Request
${giua.dau}from fastapi.responses import ${giua.them}PlainTextResponse
from pydantic import BaseModel

from world import parcels

app = FastAPI()
PARCELS = parcels()
diary: list[str] = []


@app.middleware("http")
async def write_down(request: Request, call_next):
    page = request.headers.get("origin")
    if page and request.url.path != "/diary":
        diary.append(f"{request.method} {request.url.path} from {page}")
    return await call_next(request)

${giua.than}
class Note(BaseModel):
    text: str


@app.get("/parcels/{code}")
def status(code: str):
    return PARCELS[code]["status"]


@app.post("/notes")
def note(new: Note):
    return f"noted: {new.text}"


@app.post("/parcels/{code}/cancel")
def cancel(code: str):
    PARCELS[code]["status"] = "cancelled"
    return "cancelled"


@app.get("/boom")
def boom():
    return 1 / 0


@app.get("/diary", response_class=PlainTextResponse)
def read() -> str:
    return "\\n".join(diary)


app.frontend("/", directory="web")
`;
const XEM = [['', 'until', '#log', 'done'], ['', 'show', '#log']];

const B3 = bai({
  so: '8.3', slug: 'fa-8-3-cors', ten: ['CORS for a browser frontend', 'CORS cho frontend chạy trên trình duyệt'],
  h2: ['The doorman who works for the browser', 'Người gác cửa làm thuê cho trình duyệt'],
  moTa: 'Cùng một trang web, mở bằng hai địa chỉ, một bên chạy một bên bị chặn: xem trong Chromium thật. Yêu cầu vẫn tới máy chủ, chỉ câu trả lời bị giấu. Khai CORSMiddleware cho đúng, giải câu đố lỗi 500 đội lốt lỗi CORS, và thấy dấu * đi cùng cookie làm lộ địa chỉ khách.',
  lead: ['Your API answers perfectly in the terminal. Minh’s page asks the same question and gets “Failed to fetch”. You try again in the terminal: perfect. Half of all frontend tears are shed at this spot. The riddle dissolves once you know **who** is refusing there: not your server. It is the browser of the visitor, and it does that to protect the visitor.', 'API của bạn trả lời ngon lành trong cửa sổ lệnh. Trang web của Minh hỏi đúng câu đó và nhận “Failed to fetch”. Bạn thử lại ở cửa sổ lệnh: ngon lành. Một nửa nước mắt của người làm frontend rơi ở đúng chỗ này. Câu đố tan ngay khi bạn biết **ai** đang từ chối: không phải máy chủ của bạn. Đó là trình duyệt của người xem, và nó làm vậy để bảo vệ người xem.'],
  khoi: [
    h('1. One page, two addresses', '1. Một trang, hai địa chỉ'),
    p('A browser sorts the world into **origins**: `https` or `http`, plus the name, plus the port. If one of the three differs, it is a different origin. We use that for an experiment without a second server: `127.0.0.1` and `localhost` lead to the same machine, but the names are different, so to the browser they are **two houses**. The page tries four things, always at `http://127.0.0.1:8000`:', 'Trình duyệt chia thế giới thành các **origin** (nguồn gốc): `https` hay `http`, cộng với tên, cộng với cổng. Ba thứ mà khác một là origin khác. Ta dùng điều đó để thí nghiệm mà không cần máy chủ thứ hai: `127.0.0.1` và `localhost` cùng dẫn tới một máy, nhưng tên khác nhau, nên với trình duyệt đó là **hai ngôi nhà**. Trang web thử bốn việc, lần nào cũng gọi tới `http://127.0.0.1:8000`:'),
    chay({ id: '8-3-tuong', o: '8-3-wall', co: ['world.py', 'ask.py'], app: 'main:app', tep: { 'main.py': MAIN({ dau: '', them: '', than: '' }), 'web/index.html': TRANG }, web: [[NHA, 'go', 'http://127.0.0.1:8000/'], ...XEM, [LA, 'go', 'http://localhost:8000/'], ...XEM, ['⟦the diary of the server|||nhật ký của máy chủ⟧, /diary', 'go', '/diary'], ['', 'show', 'body']] }),
    p('From the foreign house all four fail with the same unhelpful words. (The reason stands in the console of the browser, key F12.) But now read the diary, the lines from `localhost`:', 'Từ ngôi nhà lạ thì cả bốn đều hỏng, với cùng một câu chẳng giúp được gì. (Lý do nằm trong bảng điều khiển của trình duyệt, phím F12.) Nhưng giờ hãy đọc nhật ký, những dòng từ `localhost`:'),
    ul(['**“read” arrived.** Your server answered 200. The browser received the answer and did not hand it over to the page.', '**“read” có tới.** Máy chủ của bạn đã trả 200. Trình duyệt nhận câu trả lời rồi không đưa cho trang web.'],
      ['**“write JSON” never arrived.** Such a request did not exist in the old web of forms and links, so the browser first asks politely with `OPTIONS` whether it may. That is the **preflight**. The answer was a 405, and the matter was closed.', '**“write JSON” không hề tới.** Kiểu yêu cầu này không có trong thời web cũ chỉ có form và liên kết, nên trình duyệt lễ phép hỏi trước bằng `OPTIONS` xem có được phép không. Đó là **preflight** (hỏi trước khi bay). Câu trả lời là 405, thế là thôi.'],
      ['**“press a button” arrived, and the parcel is cancelled.** An ordinary form could always do that, so nobody asks first. Only the word “cancelled” was withheld from the page.', '**“press a button” có tới, và đơn đã bị huỷ.** Một cái form bình thường xưa nay vẫn làm được vậy, nên không ai hỏi trước. Trang web chỉ bị giấu mỗi chữ “cancelled”.']),
    p('So the wall between origins is no protection for your server. It keeps **foreign pages from reading** what your visitor may see. Programs like `ask.py`, the app on the phone, the attacker with `curl`: for all of them there is no wall.', 'Vậy bức tường giữa các origin không bảo vệ máy chủ của bạn. Nó ngăn **trang lạ đọc** những gì khách của bạn được xem. Chương trình như `ask.py`, ứng dụng trên điện thoại, kẻ xấu cầm `curl`: với tất cả những cái đó thì chẳng có bức tường nào.'),
    h('2. The list of friends', '2. Danh sách người quen'),
    p('**CORS** is the way to make a hole in the wall, on purpose: the server says in headers which foreign houses may read. In FastAPI this is a ready-made middleware. Add it as the **last** one, so that it stands outermost (Lesson 8.2). And since we are at it, we also solve the riddle of the crash:', '**CORS** là cách cố ý khoét một lỗ trên bức tường: máy chủ nói bằng header rằng những ngôi nhà lạ nào được đọc. Trong FastAPI thì đó là một middleware dựng sẵn. Thêm nó **sau cùng** để nó đứng ngoài cùng (Bài 8.2). Và nhân tiện, ta giải luôn câu đố của vụ sập:'),
    chay({ id: '8-3-ban', o: '8-3-wall', co: ['world.py', 'ask.py'], app: 'main:app', tep: { 'main.py': MAIN({ dau: 'from fastapi.middleware.cors import CORSMiddleware\n', them: 'JSONResponse, ', than: `
@app.middleware("http")
async def no_crash(request: Request, call_next):
    try:
        return await call_next(request)
    except Exception:  # ⟦in real life: write it into the log|||ngoài đời: ghi vào nhật ký⟧
        return JSONResponse({"detail": "our fault"}, 500)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000"],
    allow_methods=["GET", "POST"],
    allow_headers=["authorization"],
    max_age=600,
)

` }), 'sayings.py': `
import httpx2

URL = "http://127.0.0.1:8000"
WANTS = {
    "access-control-request-method": "POST",
    "access-control-request-headers": "content-type",
}
for page in ("http://localhost:8000", "http://prizes.example"):
    for method, path, more in (("OPTIONS", "/notes", WANTS), ("GET", "/boom", {})):
        answer = httpx2.request(method, URL + path, headers=more | {"origin": page})
        print(f"{method} {path} from {page}: {answer.status_code}")
        for name, value in answer.headers.items():
            if name.startswith("access-control"):
                print("   ", name, "=", value)
` }, lenh: 'uv run sayings.py', web: [[LA, 'go', 'http://localhost:8000/'], ...XEM] }),
    p('Everything works, and even the crash is readable now. Why was it hidden before? The answer to a crash is made by the outermost layer of all, **outside** of `CORSMiddleware`. It has no CORS header, the browser hides it, and the console says “blocked by CORS policy”. You search for an hour in the wrong place. Hence `no_crash`: it stands inside and turns a crash into an ordinary answer, which then walks out through the CORS corridor.', 'Mọi thứ chạy, và giờ đọc được cả vụ sập. Vì sao lúc nãy nó bị giấu? Câu trả lời cho một vụ sập do lớp ngoài cùng của tất cả làm ra, nằm **bên ngoài** `CORSMiddleware`. Nó không có header CORS nào, trình duyệt giấu nó đi, và bảng điều khiển nói “blocked by CORS policy”. Bạn tìm cả tiếng ở nhầm chỗ. Vì thế mới có `no_crash`: nó đứng phía trong, biến vụ sập thành một câu trả lời bình thường, rồi câu trả lời đó đi ra qua hành lang CORS.'),
    ul(['**`allow_origins`** exactly as the browser says it: with `http://`, with the port, **without** a slash at the end.', '**`allow_origins`** viết đúng như trình duyệt nói: có `http://`, có cổng, **không có** dấu gạch chéo ở cuối.'],
      ['**`allow_headers`**: whatever your page sends in addition, `authorization` for instance. `content-type` is always included.', '**`allow_headers`**: những gì trang web của bạn gửi thêm, chẳng hạn `authorization`. `content-type` thì luôn có sẵn.'],
      ['**`expose_headers`**: of the headers of the **answer** the page sees only a handful. `X-Request-ID` or `Retry-After` have to be listed here.', '**`expose_headers`**: trong các header của **câu trả lời**, trang web chỉ thấy một nhúm. `X-Request-ID` hay `Retry-After` thì phải ghi ở đây.'],
      ['**`max_age`**: for so many seconds the browser remembers the permission and does not ask before every request.', '**`max_age`**: trong ngần ấy giây trình duyệt nhớ là đã được phép, khỏi hỏi lại trước mỗi yêu cầu.']),
    h('3. Do you need it at all?', '3. Mà có cần không?'),
    p('The most peaceful CORS is none. If page and API live at the **same** origin, the wall does not concern you: `app.frontend` as here, or a server in front that gives out the page at `/` and passes `/api` on to you. During development the frontend often runs at port 5173 and the API at 8000; the development servers of Vite and Next.js can pass requests on as well. CORS is for the case that somebody **else’s** page, or your own at another name, really has to read.', 'CORS yên ổn nhất là không có CORS. Trang web và API ở **cùng** một origin thì bức tường chẳng liên quan tới bạn: dùng `app.frontend` như ở đây, hoặc một máy chủ đứng trước, đưa trang web ở `/` và chuyển `/api` cho bạn. Lúc phát triển, frontend hay chạy ở cổng 5173 còn API ở 8000; máy chủ phát triển của Vite và Next.js cũng chuyển tiếp yêu cầu giúp được. CORS dành cho lúc trang của **người khác**, hoặc trang của bạn ở một cái tên khác, thật sự cần đọc.'),
    bay(['the slash at the end', 'dấu gạch chéo ở cuối'], '`allow_origins=["https://tradon.example/"]` never matches, because no browser ever says that slash. No error, no warning, only “blocked”. The same with `www.`, with `http` instead of `https`, with a forgotten port. When in doubt, look in the diary at the header `Origin` and copy it letter by letter.', '`allow_origins=["https://tradon.example/"]` không bao giờ khớp, vì chẳng trình duyệt nào nói dấu gạch chéo đó. Không lỗi, không cảnh báo, chỉ có “blocked”. Tương tự với `www.`, với `http` thay vì `https`, với cái cổng bị quên. Nghi ngờ thì nhìn header `Origin` trong nhật ký rồi chép lại từng chữ.'),
    kexau('Somebody has struggled with CORS for an hour and then found the line that “works”: `allow_origins=["*"], allow_credentials=True`. The star means “everybody”. For requests with cookies the browsers forbid the star, for good reason. So Starlette helps along: it puts in the origin that has just asked, whichever it is. An is logged in (the cookie is one for foreign pages, `SameSite=None`, as embedded widgets need it), and then she opens a page with a prize draw. In a real browser:\nDefence: with cookies always a list of names, never `*` and never a pattern that you have not tested (`.*tradon.example` also fits `eviltradon.example`). Without cookies, for truly public data such as the opening hours, `*` is fine. And cookies with `SameSite=Lax` (Lesson 5.4) do not even come along here. More examples: [Web Security 5.2](/courses/web-security/learn?lessonSlug=sec-5-2-cors).', 'Có người vật lộn với CORS cả tiếng rồi tìm ra dòng “chạy được”: `allow_origins=["*"], allow_credentials=True`. Dấu sao nghĩa là “ai cũng được”. Với yêu cầu có kèm cookie, trình duyệt cấm dấu sao, và cấm là phải. Thế là Starlette giúp một tay: nó điền luôn origin vừa hỏi vào, bất kể là ai. An đang đăng nhập (cookie loại cho phép trang lạ mang theo, `SameSite=None`, như các tiện ích nhúng vẫn cần), rồi mở một trang bốc thăm trúng thưởng. Trong trình duyệt thật:\nCách phòng: có cookie thì luôn ghi danh sách tên, không bao giờ `*`, cũng không dùng mẫu mà bạn chưa thử (`.*tradon.example` khớp luôn cả `eviltradon.example`). Không có cookie, và dữ liệu đúng là công khai như giờ mở cửa, thì `*` ổn. Còn cookie `SameSite=Lax` (Bài 5.4) thì ở đây còn chẳng được mang theo. Thêm ví dụ: [Web Security 5.2](/courses/web-security/learn?lessonSlug=sec-5-2-cors).'),
    chay({ id: '8-3-sao', o: '8-3-star', app: 'main:app', tep: { 'main.py': `
from typing import Annotated

from fastapi import Cookie, FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True)


@app.get("/login")
def login(response: Response):
    more = {"httponly": True, "secure": True, "samesite": "none"}
    response.set_cookie("who", "An", **more)
    return "welcome, An"


@app.get("/me")
def me(who: Annotated[str, Cookie()] = "nobody"):
    return {"name": who, "address": "143 phố Cây Bàng"}


app.frontend("/", directory="web")
`, 'web/index.html': `
<!doctype html>
<title>You have won!</title>
<pre id="log"></pre>
<script type="module">
  const url = "http://127.0.0.1:8000/me";
  const answer = await fetch(url, { credentials: "include" });
  document.querySelector("#log").append("I have won: ", await answer.text());
</script>
` }, web: [['⟦An logs in at|||An đăng nhập ở⟧ http://127.0.0.1:8000/login', 'go', 'http://127.0.0.1:8000/login'], ['', 'show', 'body'], ['⟦then opens the foreign page|||rồi mở trang lạ⟧ http://localhost:8000/', 'go', 'http://localhost:8000/'], ['', 'until', '#log', '}'], ['', 'show', '#log']] }),
  ],
  lab: { phut: 50, viec: [
    ['The list of friends does not belong in the code, it differs between your laptop and the server. In `origins.py`, write `read_pages(text) -> list[str]` for a setting like `PAGES="https://tradon.example, http://localhost:5173"`: split at commas, spaces off, no duplicates, empty text gives an empty list.', 'Danh sách người quen không nằm trong mã, vì ở máy bạn và ở máy chủ nó khác nhau. Trong `origins.py`, viết `read_pages(text) -> list[str]` cho một cài đặt như `PAGES="https://tradon.example, http://localhost:5173"`: tách theo dấu phẩy, bỏ khoảng trắng, không lặp, chữ rỗng thì danh sách rỗng.'],
    ['Whatever could never match or is dangerous raises a `ValueError` that names the entry: `*`, a path or a slash at the end, no `http(s)://`, capital letters, a default port written out (`https://…:443`), and `http` for anything but `localhost` and `127.0.0.1`. The app is to refuse to start, not to be silent.', 'Thứ gì không bao giờ khớp được, hoặc nguy hiểm, thì ném `ValueError` có nêu tên mục đó: `*`, có đường dẫn hay dấu gạch chéo ở cuối, thiếu `http(s)://`, có chữ hoa, viết ra cổng mặc định (`https://…:443`), và `http` cho bất cứ gì ngoài `localhost` và `127.0.0.1`. Thà ứng dụng không chịu khởi động còn hơn im lặng.'],
    ['`install(app, text)` adds everything of part 2, so that a crash is readable, `Retry-After` is visible to the page, and cookies are allowed.', '`install(app, text)` thêm mọi thứ của phần 2, sao cho đọc được vụ sập, trang web thấy được `Retry-After`, và cho phép cookie.'],
  ], dat: ['`try_origins.py` gives the output below. What stands after the name of the entry you may word yourself. It plays the browser and decides by its rules.', '`try_origins.py` ra đúng kết quả bên dưới; phần chữ sau tên mục thì bạn viết sao cũng được. Nó đóng vai trình duyệt và quyết định theo luật của trình duyệt.'],
  giai: [chay({ id: '8-3-lab', o: '8-3-lab', tep: { 'origins.py': `
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

AT_HOME = {"localhost", "127.0.0.1"}
DEFAULT = {"http": 80, "https": 443}


def check(page: str) -> str:
    url = urlsplit(page)
    if url.scheme not in DEFAULT or not url.hostname:
        raise ValueError(f"{page!r}: must be like https://tradon.example")
    if page != f"{url.scheme}://{url.netloc}" or "@" in page:
        raise ValueError(f"{page!r}: only scheme, name and port, no slash")
    if page != page.lower():
        raise ValueError(f"{page!r}: browsers say it in small letters")
    if "*" in page:
        raise ValueError(f"{page!r}: name each page, no star")
    if url.port == DEFAULT[url.scheme]:
        raise ValueError(f"{page!r}: browsers leave out port {url.port}")
    if url.scheme == "http" and url.hostname not in AT_HOME:
        raise ValueError(f"{page!r}: https, except on your own machine")
    return page


def read_pages(text: str) -> list[str]:
    pages = [part.strip() for part in text.split(",")]
    return list(dict.fromkeys(check(page) for page in pages if page))


def install(app: FastAPI, text: str) -> None:
    @app.middleware("http")
    async def no_crash(request: Request, call_next):
        try:
            return await call_next(request)
        except Exception:
            return JSONResponse({"detail": "our fault"}, 500)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=read_pages(text),
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["authorization"],
        allow_credentials=True,
        expose_headers=["retry-after"],
        max_age=600,
    )
`, 'try_origins.py': `
#---
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from origins import install, read_pages

GOOD = " https://tradon.example,http://localhost:5173, https://tradon.example ,"
print(read_pages(GOOD), read_pages(""))
for text in (
    "*",
    "https://*.tradon.example",
    "https://tradon.example/",
    "tradon.example",
    "https://TraDon.example",
    "https://tradon.example:443",
    "http://tradon.example",
    "http://localhost:5173, ftp://tradon.example",
):
    try:
        print("!! accepted", read_pages(text))
    except ValueError as error:
        print("no:", error)

app = FastAPI()


@app.get("/{what}")
def answer(what: str):
    if what == "busy":
        raise HTTPException(429, headers={"retry-after": "7"})
    return 1 / 0 if what == "boom" else what


install(app, GOOD)
phone = TestClient(app)


def browser(page: str, path: str) -> str:
    said = phone.get(path, headers={"origin": page}).headers
    if said.get("access-control-allow-origin") != page:
        return "blocked"
    if said.get("access-control-allow-credentials") != "true":
        return "blocked, because of the cookie"
    seen = said.get("access-control-expose-headers", "").lower()
    late = said.get("retry-after") if "retry-after" in seen else None
    return "may read" + (f", come back in {late} s" if late else "")


for page in ("https://tradon.example", "https://eviltradon.example"):
    for path in ("/hello", "/busy", "/boom"):
        print(f"{page:<27}{path:<7}{browser(page, path)}")
` }, lenh: 'uv run try_origins.py' })] },
  tu: [['origin', 'Scheme, name and port together: one “house” for the browser.', 'Giao thức, tên và cổng gộp lại: một “ngôi nhà” đối với trình duyệt.', 'nguồn gốc'], ['CORS', 'Cross-Origin Resource Sharing: headers that let foreign pages read.', 'Cross-Origin Resource Sharing: các header cho phép trang lạ đọc.'], ['preflight', 'The question with `OPTIONS` that the browser asks beforehand.', 'Câu hỏi bằng `OPTIONS` mà trình duyệt hỏi trước.', 'hỏi trước']],
  chot: [['The browser hides the answer; the request has often arrived long ago.', 'Trình duyệt giấu câu trả lời; còn yêu cầu nhiều khi đã tới từ lâu.'], ['“Blocked by CORS” may be a plain 500. Look at the log of the server first.', '“Blocked by CORS” có khi chỉ là một số 500. Hãy nhìn nhật ký máy chủ trước.'], ['Never `*` together with cookies.', 'Không bao giờ để `*` đi cùng cookie.']],
  nguon: [['FastAPI: CORS', ['All settings of the middleware.', 'Mọi cài đặt của middleware này.'], `${DOC}/tutorial/cors/`], ['MDN: Cross-Origin Resource Sharing', ['Which requests need a preflight, precisely.', 'Chính xác thì yêu cầu nào cần hỏi trước.'], 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS'], ['API Design 6.4', ['The same from the point of view of the API designer.', 'Cùng chuyện này, nhìn từ phía người thiết kế API.'], '/courses/api-design/learn?lessonSlug=api-6-4-cors']],
});

const WINDOW = `
class Window:
    """⟦At most \`times\` per key within \`seconds\`.|||Mỗi khoá nhiều nhất \`times\` lần trong \`seconds\` giây.⟧"""

    def __init__(self, times: int, seconds: float):
        self.times, self.seconds = times, seconds
        self.seen: dict[str, tuple[float, int]] = {}

    def take(self, key: str, now: float) -> float:
        """⟦0 means: go ahead. Otherwise: so many seconds to wait.|||0 nghĩa là: cứ đi. Khác 0: phải chờ ngần ấy giây.⟧"""
        start, count = self.seen.get(key, (now, 0))
        if now - start >= self.seconds:
            start, count = now, 0
        if count >= self.times:
            return start + self.seconds - now
        self.seen[key] = (start, count + 1)
        return 0
`;

const B4 = bai({
  so: '8.4', slug: 'fa-8-4-rate-limit', ten: ['Basic rate limiting', 'Giới hạn tần suất cơ bản'],
  h2: ['Five knocks, then please wait', 'Gõ năm cái, rồi xin chờ'],
  moTa: 'Mười lăm dòng đếm số lần gõ cửa và số 429 có Retry-After; cửa sổ cố định bị lách ở đúng ranh giới, cái xô token thì không. Đếm theo ai: địa chỉ, người, hay tên đăng nhập; X-Forwarded-For giả mạo và cách đọc đúng; ba worker thì giới hạn gấp ba, và một câu SQL sửa được chuyện đó.',
  lead: ['At the counter there is a customer who asks every second: “Is it there yet? Is it there yet?” He is not evil, his app has a mistake. Behind him stand twenty others and wait. A friendly rule helps: five questions, then a short break. Today you build it, and you will find that counting is the easy part. The hard part is: **whom** do you count?', 'Ở quầy có một khách cứ mỗi giây lại hỏi: “Hàng tới chưa? Hàng tới chưa?” Anh ấy không xấu, ứng dụng của anh ấy có lỗi. Sau lưng anh là hai mươi người đang chờ. Một luật nhẹ nhàng là đủ: hỏi năm câu, rồi nghỉ một chút. Hôm nay bạn dựng cái luật đó, và sẽ thấy đếm là phần dễ. Phần khó là: đếm **ai**?'],
  khoi: [
    h('1. Fifteen lines', '1. Mười lăm dòng'),
    p('A dictionary remembers for each key when its window began and how many knocks there were. A dependency asks it before the route does anything. The number for “too many” is **429**, and `Retry-After` says how long the break lasts:', 'Một dictionary nhớ, với mỗi khoá, cửa sổ thời gian bắt đầu lúc nào và đã gõ mấy lần. Một dependency hỏi nó trước khi đường làm bất cứ việc gì. Con số cho “nhiều quá” là **429**, còn `Retry-After` nói phải nghỉ bao lâu:'),
    chay({ id: '8-4-dem', o: '8-4-count', motLan: true, app: 'main:app', tep: { 'limits.py': WINDOW, 'main.py': `
import math
import time

from fastapi import Depends, FastAPI, HTTPException, Request

from limits import Window

app = FastAPI()
window = Window(times=5, seconds=10)


async def not_too_often(request: Request) -> None:
    wait = window.take(request.client.host, time.monotonic())
    if wait:
        seconds = str(math.ceil(wait))
        raise HTTPException(429, "please wait", {"retry-after": seconds})


@app.get("/track/{code}", dependencies=[Depends(not_too_often)])
def track(code: str):
    return {"code": code, "status": "on_truck"}
`, 'impatient.py': `
import time

import httpx2

for number in range(1, 8):
    answer = httpx2.get("http://127.0.0.1:8000/track/SM-2052")
    wait = answer.headers.get("retry-after")
    print(number, answer.status_code, f"wait {wait} s" if wait else "")
time.sleep(int(wait))
print("after the break:", httpx2.get(answer.url).status_code)
` }, lenh: 'uv run impatient.py' }),
    p('Two small things that are easily overlooked. `Retry-After` is rounded **up**: whoever comes back half a second too early gets another refusal. And `not_too_often` is an `async def`: between reading and writing the count nobody else gets a turn (Lesson 1.6). As a plain `def` it would run in several threads at once, and two of them might both see a 4.', 'Hai điều nhỏ dễ bị bỏ qua. `Retry-After` làm tròn **lên**: ai quay lại sớm nửa giây là bị từ chối thêm lần nữa. Và `not_too_often` là `async def`: giữa lúc đọc và lúc ghi con số, không ai khác được tới lượt (Bài 1.6). Viết `def` thường thì nó chạy trong nhiều luồng cùng lúc, và hai luồng có thể cùng nhìn thấy số 4.'),
    h('2. The edge of the window', '2. Mép của cửa sổ'),
    p('“Five in ten seconds”, we promise. Somebody who knows how we count knocks once, waits until the window is nearly over, and then goes at it on both sides of the edge. Next to it a second method, the **token bucket**: a bucket holds five coins, each knock costs one, and every two seconds a new one drops in, up to the brim. No server is needed for this, we pass the time in by hand:', '“Mười giây năm lần”, ta hứa vậy. Ai biết cách ta đếm thì gõ một cái, chờ tới lúc cửa sổ gần hết, rồi gõ dồn ở cả hai bên mép. Bên cạnh là cách thứ hai, **xô token** (token bucket): xô chứa được năm đồng xu, mỗi lần gõ tốn một đồng, cứ hai giây lại rơi thêm một đồng vào, đầy miệng thì thôi. Chuyện này không cần máy chủ, ta tự đưa giờ vào:'),
    chay({ id: '8-4-mep', o: '8-4-count', tep: { 'bucket.py': `
class Bucket:
    """⟦\`size\` coins at most, \`per_second\` new ones.|||Nhiều nhất \`size\` đồng, mỗi giây thêm \`per_second\` đồng.⟧"""

    def __init__(self, size: float, per_second: float):
        self.size, self.per_second = size, per_second
        self.seen: dict[str, tuple[float, float]] = {}

    def take(self, key: str, now: float) -> float:
        coins, then = self.seen.get(key, (self.size, now))
        coins = min(self.size, coins + (now - then) * self.per_second)
        if coins < 1:
            return (1 - coins) / self.per_second
        self.seen[key] = (coins - 1, now)
        return 0
`, 'edge.py': `
from bucket import Bucket
from limits import Window

KNOCKS = [0.0, 9.6, 9.7, 9.8, 9.9, 10.0, 10.1, 10.2, 10.3, 10.4]
print("at          ", *(f"{now:>5}" for now in KNOCKS))
for guard in (Window(times=5, seconds=10), Bucket(size=5, per_second=0.5)):
    words = ["  no " if guard.take("An", now) else "   ok" for now in KNOCKS]
    print(f"{type(guard).__name__:<12}", *words)
` }, lenh: 'uv run edge.py' }),
    p('The window lets nine through in less than a second, all by the rules. The bucket does not: it never gives more than five at once, and after that one every two seconds, no matter when somebody comes. Its code is not longer. For protecting a door, take the bucket; for “100 answers of the model per day” the window is right, because that is how people think about a day. (Redis has four more ways: [Redis 3.5](/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat).)', 'Cửa sổ cho qua chín lần trong chưa tới một giây, đúng luật hết. Cái xô thì không: nó không bao giờ đưa hơn năm lần một lúc, sau đó hai giây một lần, ai tới lúc nào cũng vậy. Mã cũng chẳng dài hơn. Để giữ một cánh cửa thì dùng xô; còn “mỗi ngày 100 câu trả lời của mô hình” thì cửa sổ mới đúng, vì người ta vẫn nghĩ về một ngày như vậy. (Redis còn bốn cách nữa: [Redis 3.5](/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat).)'),
    h('3. Whom do you count?', '3. Đếm ai?'),
    bang([['The key', 'Khoá để đếm'], ['Right for', 'Hợp với'], ['And where it hurts', 'Và chỗ gây đau']],
      [['the user’s number', 'mã người dùng'], ['everything behind the login', 'mọi thứ sau cửa đăng nhập'], ['whoever can open a hundred accounts', 'ai mở được cả trăm tài khoản']],
      [['the address', 'địa chỉ mạng'], ['everything in front of it', 'mọi thứ trước cửa đăng nhập'], ['a whole school often shares one address; an attacker has thousands', 'cả một trường học thường chung một địa chỉ; kẻ xấu thì có hàng nghìn']],
      [['the name in the login form', 'tên trong form đăng nhập'], ['guessing passwords', 'chống dò mật khẩu'], ['a stranger can lock An out with it (see the end)', 'người lạ có thể dùng nó khoá cửa An (xem cuối bài)']]),
    p('The address sounds simple: `request.client.host`. On a real server, though, Nginx or the load balancer of the cloud stands in front of you, and **everybody** comes from its address. So the one in front writes the real one into a header, `X-Forwarded-For`. But a caller can write a header as well. Look what comes out, depending on whom you believe:', 'Địa chỉ mạng nghe đơn giản: `request.client.host`. Nhưng trên máy chủ thật, đứng trước bạn là Nginx hoặc bộ chia tải của cloud, và **ai cũng** tới từ địa chỉ của nó. Vì thế kẻ đứng trước ghi địa chỉ thật vào một header, `X-Forwarded-For`. Nhưng header thì bên gọi cũng viết được. Hãy xem ra cái gì, tuỳ bạn tin ai:'),
    chay({ id: '8-4-tin', o: '8-4-believe', tep: { 'believe.py': `
from fastapi import FastAPI, Request
from fastapi.testclient import TestClient
from uvicorn.middleware.proxy_headers import ProxyHeadersMiddleware

app = FastAPI()


@app.get("/")
def who(request: Request):
    header = request.headers.get("x-forwarded-for", "-")
    return {"client": request.client.host, "naive": header.split(",")[0]}


# ⟦the caller 203.0.113.7 has forged 9.9.9.9, Nginx at 10.0.0.1 has added the truth|||bên gọi 203.0.113.7 đã bịa 9.9.9.9, Nginx ở 10.0.0.1 ghi thêm sự thật⟧
SENT = {"x-forwarded-for": "9.9.9.9, 203.0.113.7"}
for trusted in ("127.0.0.1", "10.0.0.1", "*"):
    behind = ProxyHeadersMiddleware(app, trusted_hosts=trusted)
    phone = TestClient(behind, client=("10.0.0.1", 50000))
    print(f"{trusted:<10}", phone.get("/", headers=SENT).json())
` }, lenh: 'uv run believe.py' }),
    p('`ProxyHeadersMiddleware` is built into Uvicorn, and the setting is called `--forwarded-allow-ips`. If you leave it at `127.0.0.1`, everybody is Nginx: after five knocks the whole country is locked out. With the address of **your** proxy, it reads the list from the right and stops at the first stranger: the truth. With `*`, which half the internet recommends, it takes the leftmost entry, and that is what the caller has made up. Whoever takes the header apart by hand (`naive`) falls into the same hole. With a new invented address for every knock, there is no limit.', '`ProxyHeadersMiddleware` có sẵn trong Uvicorn, và cài đặt đó tên là `--forwarded-allow-ips`. Để nguyên `127.0.0.1` thì ai cũng là Nginx: gõ năm cái là khoá cửa cả nước. Ghi đúng địa chỉ proxy **của bạn** thì nó đọc danh sách từ bên phải và dừng ở người lạ đầu tiên: sự thật. Để `*`, như nửa internet khuyên, thì nó lấy mục ngoài cùng bên trái, đúng thứ bên gọi bịa ra. Ai tự tách header bằng tay (`naive`) cũng rơi vào cái hố đó. Mỗi lần gõ bịa một địa chỉ mới thì chẳng còn giới hạn nào.'),
    h('4. Three workers, three memories', '4. Ba worker, ba trí nhớ'),
    p('You know this trap by now (Lessons 6.3 and 7.5). Our dictionary lives in one process; with three workers each customer has three of them. What all processes share is the database, and there one statement is enough that counts and answers in the same breath:', 'Cái bẫy này bạn quen rồi (Bài 6.3 và 7.5). Dictionary của ta sống trong một tiến trình; có ba worker thì mỗi khách có ba cuốn sổ. Thứ mà mọi tiến trình dùng chung là cơ sở dữ liệu, và ở đó chỉ cần một câu lệnh vừa đếm vừa trả lời trong cùng một nhịp:'),
    chay({ id: '8-4-ba', o: '8-4-shared', motLan: true, co: ['pg.py'], nen: { lenh: 'python -m uvicorn main:app --port 8000 --workers 3 --log-level warning', cong: 8000 }, cuaSo: 'uv run uvicorn main:app --workers 3', tep: { 'limits.py': WINDOW, 'hits.py': `
import time

from sqlalchemy import BigInteger, Column, MetaData, String, Table, create_engine
from sqlalchemy.dialects.postgresql import insert

import pg

engine = create_engine(pg.url())
metadata = MetaData()
hits = Table(
    "hits",
    metadata,
    Column("key", String, primary_key=True),
    Column("slot", BigInteger, primary_key=True),
    Column("count", BigInteger, nullable=False),
)


def count(key: str, seconds: int) -> int:
    """⟦the how-manieth knock in this slot of time|||đây là lần gõ thứ mấy trong khoảng này⟧"""
    slot = int(time.time() // seconds)
    knock = insert(hits).values(key=key, slot=slot, count=1)
    knock = knock.on_conflict_do_update(
        index_elements=["key", "slot"], set_={"count": hits.c.count + 1}
    )
    with engine.begin() as db:
        return db.execute(knock.returning(hits.c.count)).scalar_one()


if __name__ == "__main__":
    metadata.drop_all(engine)
    metadata.create_all(engine)
    print("the table hits is ready")
`, 'main.py': `
import time

from fastapi import FastAPI, HTTPException, Request

from hits import count
from limits import Window

app = FastAPI()
window = Window(times=5, seconds=60)


@app.get("/memory")
async def memory(request: Request):
    if window.take(request.client.host, time.monotonic()):
        raise HTTPException(429)


@app.get("/shared")
def shared(request: Request):
    if count(request.client.host, seconds=60) > 5:
        raise HTTPException(429)
` , 'crowd.py': `
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

import httpx2

for path in ("/memory", "/shared"):
    url = f"http://127.0.0.1:8000{path}"
    with ThreadPoolExecutor(20) as crowd:
        codes = list(crowd.map(lambda _: httpx2.get(url).status_code, range(100)))
    print(path, dict(sorted(Counter(codes).items())))
` }, lenh: ['uv run hits.py', 'uv run crowd.py'] }),
    p('Fifteen instead of five, and exactly five. The price: one write in the database per knock, a few milliseconds. For the login that does not matter; for a route with thousands of calls per second you take Redis, which is made for such things (Lesson 8.6). Old rows are swept out by a job in the morning (Lesson 6.3). There are also ready-made packages, `slowapi` for example; it too counts in memory unless you tell it otherwise, and then you have fifteen again.', 'Mười lăm thay vì năm, và đúng năm. Cái giá: mỗi lần gõ là một lần ghi vào cơ sở dữ liệu, vài mili giây. Với cửa đăng nhập thì không đáng kể; với đường có hàng nghìn lượt gọi mỗi giây thì dùng Redis, thứ sinh ra cho việc này (Bài 8.6). Dòng cũ thì để một việc buổi sáng quét đi (Bài 6.3). Cũng có gói làm sẵn, chẳng hạn `slowapi`; nó cũng đếm trong bộ nhớ nếu bạn không dặn khác, và thế là lại mười lăm.'),
    bay(['the guard behind the work', 'người gác đứng sau công việc'], 'The limit protects only what comes **after** it. If the password is checked first (Argon2, 50 ms of full computing power, Lesson 5.1) and then counted, the attacker still has your processor. And one step earlier: FastAPI reads the body of a request **before** it calls your dependencies. Against 200 MB of body no dependency helps, only the ceiling from the next lesson, and in front of everything the limit in Nginx.', 'Giới hạn chỉ bảo vệ những gì nằm **sau** nó. Kiểm mật khẩu trước (Argon2, 50 ms chạy hết công suất, Bài 5.1) rồi mới đếm thì kẻ xấu vẫn chiếm được bộ xử lý của bạn. Và sớm hơn một bước nữa: FastAPI đọc thân của yêu cầu **trước khi** gọi dependency. Gặp thân 200 MB thì không dependency nào giúp được, chỉ có cái trần ở bài sau, và đứng trước tất cả là giới hạn trong Nginx.'),
    kexau('You count wrong passwords per **name**: after five, the name is closed for ten minutes. Now somebody knocks at An’s door with nonsense, five times, every ten minutes, all day long. He never gets in, and neither does An. You have built the attacker a switch for other people’s accounts. The second trick is aimed at your memory: an invented name for each knock, and the dictionary grows until the process dies.\nDefence: count per name **and** address together with a tight limit, and per address and per name each with a wide one; An at home then has her own bucket. A name alone only ever slows down (wait two seconds, then four), it never closes. And every notebook needs a limit on its own size. You build both in a moment. More on guessing: [Web Security 4.4](/courses/web-security/learn?lessonSlug=sec-4-4-brute-force).', 'Bạn đếm mật khẩu sai theo **tên**: sai năm lần thì khoá tên đó mười phút. Giờ có người gõ bừa vào cửa nhà An, năm lần, cứ mười phút một đợt, suốt ngày. Hắn không vào được, mà An cũng không. Bạn vừa làm cho kẻ xấu một cái công tắc để tắt tài khoản người khác. Mánh thứ hai nhắm vào bộ nhớ của bạn: mỗi lần gõ bịa một cái tên, và dictionary phình ra cho tới khi tiến trình chết.\nCách phòng: đếm theo tên **và** địa chỉ gộp lại, giới hạn chặt; còn theo riêng địa chỉ và riêng tên thì giới hạn rộng. Khi đó An ở nhà có cái xô của riêng mình. Đếm theo mỗi cái tên thì chỉ được làm chậm lại (chờ hai giây, rồi bốn), không bao giờ khoá hẳn. Và cuốn sổ nào cũng phải có giới hạn cho chính độ dày của nó. Lát nữa bạn dựng cả hai. Đọc thêm về dò mật khẩu: [Web Security 4.4](/courses/web-security/learn?lessonSlug=sec-4-4-brute-force).'),
  ],
  lab: { phut: 80, viec: [
    ['In `buckets.py`, write `Buckets(size, per_second, most=10_000)` with `take(key, now) -> float` as above and `give_back(key, now)`, which puts a coin back in, never over the brim.', 'Trong `buckets.py`, viết `Buckets(size, per_second, most=10_000)` có `take(key, now) -> float` như trên, và `give_back(key, now)` bỏ lại một đồng xu, không bao giờ tràn miệng xô.'],
    ['It never remembers more than `most` keys. If a new one comes and the notebook is full, first all buckets that have filled up again in the meantime are thrown out (a full one is the same as none). If there is still no room, all newcomers **share** one bucket: tight for them, but nobody who is already in the book notices anything. A coin taken from the shared bucket also goes back into it.', 'Nó không bao giờ nhớ quá `most` khoá. Có khoá mới tới mà sổ đã đầy thì trước hết bỏ đi mọi cái xô đã đầy trở lại (xô đầy thì cũng như chưa có). Vẫn không còn chỗ thì mọi người mới tới **dùng chung** một cái xô: chật với họ, nhưng ai đã có tên trong sổ thì không hề hấn gì. Đồng xu lấy từ xô chung thì cũng trả về xô chung.'],
    ['In `main.py`: `POST /token` with a form `username`, `password`. Each attempt costs a coin from the bucket “name and address” (5, one new one every 60 seconds) and from the bucket “address” (20, one every 6 seconds). Ask the small bucket first. If one of them is empty: 429 with `Retry-After`, no coin is lost, and the password is not even looked at.', 'Trong `main.py`: `POST /token` với form `username`, `password`. Mỗi lần thử tốn một đồng ở xô “tên và địa chỉ” (5 đồng, 60 giây thêm một) và một đồng ở xô “địa chỉ” (20 đồng, 6 giây thêm một). Hỏi xô nhỏ trước. Xô nào hết thì 429 kèm `Retry-After`, không mất đồng nào, và khỏi nhìn tới mật khẩu.'],
    ['The test turns your clock and counts your looks, so three names are fixed: `clock = time.monotonic`, `looked = []`, and `right(username, password)`, which puts the name into `looked`, sleeps for 0.02 seconds in the place of Argon2, and accepts `pretend-` plus the name.', 'Bài test vặn đồng hồ và đếm số lần bạn nhìn mật khẩu, nên có ba cái tên phải đúng: `clock = time.monotonic`, `looked = []`, và `right(username, password)`: nó ghi tên vào `looked`, ngủ 0,02 giây để đóng vai Argon2, và chỉ nhận `pretend-` cộng với tên.'],
    ['Right password: both coins come back. Why not check first and pay only after a mistake? The test sends 30 guesses **at the same time**; think about what they would all see.', 'Đúng mật khẩu thì trả lại cả hai đồng. Sao không kiểm trước rồi sai mới trừ? Bài test gửi 30 lần đoán **cùng một lúc**; nghĩ xem cả ba mươi sẽ nhìn thấy gì.'],
  ], dat: ['`guess.py` gives the output below.', '`guess.py` ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '8-4-lab', o: '8-4-lab', tep: { 'buckets.py': `
class Buckets:
    def __init__(self, size: float, per_second: float, most: int = 10_000):
        self.size, self.per_second, self.most = size, per_second, most
        self.seen: dict[str, tuple[float, float]] = {}

    def coins(self, key: str, now: float) -> float:
        coins, then = self.seen.get(key, (self.size, now))
        return min(self.size, coins + (now - then) * self.per_second)

    def place(self, key: str, now: float) -> str:
        """⟦the page in the notebook, for newcomers perhaps a shared one|||trang trong sổ, người mới có khi phải dùng chung⟧"""
        if key in self.seen or len(self.seen) < self.most - 1:
            return key
        for old in list(self.seen):
            if self.coins(old, now) >= self.size:
                del self.seen[old]
        return key if len(self.seen) < self.most - 1 else "(newcomers)"

    def take(self, key: str, now: float) -> float:
        key = self.place(key, now)
        coins = self.coins(key, now)
        if coins < 1:
            return (1 - coins) / self.per_second
        self.seen[key] = (coins - 1, now)
        return 0

    def give_back(self, key: str, now: float) -> None:
        # ⟦no page of its own: this coin came out of the shared bucket|||không có trang riêng: đồng này lấy từ xô dùng chung⟧
        key = key if key in self.seen else "(newcomers)"
        if key in self.seen:
            self.seen[key] = (min(self.size, self.coins(key, now) + 1), now)
`, 'main.py': `
import math
import time
from typing import Annotated

from fastapi import FastAPI, Form, HTTPException, Request
from fastapi.concurrency import run_in_threadpool

from buckets import Buckets

app = FastAPI()
clock = time.monotonic
looked: list[str] = []
pairs = Buckets(size=5, per_second=1 / 60)
addresses = Buckets(size=20, per_second=1 / 6)


def right(username: str, password: str) -> bool:
    looked.append(username)
    time.sleep(0.02)  # ⟦in the place of Argon2|||đóng vai Argon2⟧
    return password == f"pretend-{username}"


@app.post("/token")
async def token(
    request: Request,
    username: Annotated[str, Form(max_length=50)],
    password: Annotated[str, Form(max_length=200)],
):
    address, now = request.client.host, clock()
    accounts = [(pairs, f"{username} {address}"), (addresses, address)]
    paid = []
    for buckets, key in accounts:
        wait = buckets.take(key, now)
        if wait:
            for other, name in paid:
                other.give_back(name, now)
            seconds = str(math.ceil(wait))
            raise HTTPException(429, "please wait", {"retry-after": seconds})
        paid.append((buckets, key))
    if not await run_in_threadpool(right, username, password):
        raise HTTPException(401, "wrong name or password")
    for buckets, key in paid:
        buckets.give_back(key, now)
    return {"access_token": f"for {username}"}
`, 'guess.py': `
#---
import asyncio
from collections import Counter

import httpx2

import main
from buckets import Buckets

now = [1000.0]
main.clock = lambda: now[0]


async def knock(address, name="C01", password="abc"):
    way = httpx2.ASGITransport(main.app, client=(address, 1))
    form = {"username": name, "password": password}
    desk = httpx2.AsyncClient(transport=way, base_url="http://desk.example")
    async with desk as phone:
        answer = await phone.post("/token", data=form)
    wait = answer.headers.get("retry-after")
    return f"{answer.status_code}{f' wait {wait}' if wait else ''}"


async def together(*knocks):
    return dict(Counter(await asyncio.gather(*knocks)))


async def story():
    print("30 at once:  ", await together(*(knock("6.6.6.6") for _ in range(30))))
    print("looked at:   ", len(main.looked), "passwords")
    print("An, at home: ", await knock("1.1.1.1", password="pretend-C01"))
    many = [await knock("1.1.1.1", password="pretend-C01") for _ in range(50)]
    print("50 logins:   ", dict(Counter(many)))
    now[0] += 60
    print("a minute on: ", [await knock("6.6.6.6") for _ in range(2)])
    names = [knock("7.7.7.7", name=f"C{n:02}") for n in range(30)]
    print("30 names:    ", await together(*names))


asyncio.run(story())

small = Buckets(size=2, per_second=0.1, most=4)
print([small.take(key, 0) for key in "AABCDEFG"], len(small.seen), "pages")
print([small.take("A", 1), small.take("B", 1)], "for those in the book")
small.give_back("G", 1)
print([small.take("G", 1)], "a newcomer's coin came back")
print(small.take("X", 30), len(small.seen), "pages, the full ones are gone")
` }, lenh: 'uv run guess.py' })] },
  tu: [['rate limit', 'How often somebody may ask within a time.', 'Trong một khoảng thời gian, một người được hỏi bao nhiêu lần.', 'giới hạn tần suất'], ['token bucket', 'Coins that drop in steadily; each request costs one.', 'Đồng xu rơi vào đều đều; mỗi yêu cầu tốn một đồng.', 'xô token'], ['429 Too Many Requests', 'Come back later; `Retry-After` says when.', 'Lát nữa quay lại; `Retry-After` nói khi nào.'], ['reverse proxy', 'The server in front that takes requests and passes them on.', 'Máy chủ đứng trước, nhận yêu cầu rồi chuyển vào trong.', 'proxy ngược']],
  chot: [['Counting is easy; the question is whom.', 'Đếm thì dễ; câu hỏi là đếm ai.'], ['Believe `X-Forwarded-For` only from your own proxy.', 'Chỉ tin `X-Forwarded-For` do proxy của chính bạn đưa.'], ['Pay first, get it back afterwards.', 'Trả tiền trước, đúng thì hoàn lại sau.']],
  nguon: [['Uvicorn: Deployment, behind a proxy', ['What `--forwarded-allow-ips` does.', '`--forwarded-allow-ips` làm gì.'], 'https://uvicorn.dev/deployment/'], ['MDN: 429 Too Many Requests', ['The number and its header.', 'Con số này và header đi kèm.'], 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429'], ['API Design 5.3', ['How to tell the caller about limits, and the `RateLimit` headers.', 'Nói cho bên gọi biết về giới hạn thế nào, và các header `RateLimit`.'], '/courses/api-design/learn?lessonSlug=api-5-3-rate-limit']],
});

export default [B3, B4];
