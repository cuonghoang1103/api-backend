/** 8.3 — httpx.Auth tự làm mới token. */
import { ham, modun } from './_py.mjs';

const GIA = `import httpx


class Server:
    """gives a token for the right secret; each token works for \`lifetime\` calls"""

    def __init__(self, lifetime=2, secret="s3cret"):
        self.lifetime, self.secret = lifetime, secret
        self.number, self.left, self.log = 0, 0, []

    def __call__(self, request):
        path = request.url.path
        self.log.append(path)
        if path == "/login":
            if request.read() != b'{"secret":"' + self.secret.encode() + b'"}':
                return httpx.Response(403, json={"error": "wrong secret"})
            self.number, self.left = self.number + 1, self.lifetime
            return httpx.Response(200, json={"token": f"t{self.number}"})
        if request.headers.get("Authorization") != f"Bearer t{self.number}" or not self.left:
            return httpx.Response(401)
        self.left -= 1
        return httpx.Response(404 if path == "/nothing" else 200, text=path)


def make_client(server, auth):
    return httpx.Client(transport=httpx.MockTransport(server), auth=auth,
                        base_url="https://partner.example")
`;
const G = `import httpx


class TokenAuth(httpx.Auth):
    requires_response_body = True

    def __init__(self, login_url, secret):
        self.login_url, self._secret, self._token = login_url, secret, None

    def __repr__(self):
        return f"TokenAuth({self.login_url!r})"

    def auth_flow(self, request):
        fresh = False
        if self._token is None:
            yield from self._login()
            fresh = True
        request.headers["Authorization"] = f"Bearer {self._token}"
        response = yield request
        if response.status_code == 401 and not fresh:
            yield from self._login()
            request.headers["Authorization"] = f"Bearer {self._token}"
            yield request

    def _login(self):
        body = {"secret": self._secret}
        answer = yield httpx.Request("POST", self.login_url, json=body)
        answer.raise_for_status()
        self._token = answer.json()["token"]
`;
const T = 'import httpx\nfrom fake import Server, make_client\n';
const U = '"https://partner.example/login"';
const D1 = ham({
  ten: ['A token that expires at night', 'Token hết hạn giữa đêm'], kho: 'HARD', phut: 30, can: ['httpx'],
  mo: ['The partner gives out tokens that expire. The rest of your program should write `client.get("/orders")` and know nothing about it.', 'Đối tác phát token có hạn. Phần còn lại của chương trình chỉ nên viết `client.get("/orders")` và không cần biết gì về chuyện đó.'],
  yeu: [['`TokenAuth(login_url, secret)` is a class from `httpx.Auth` with a generator `auth_flow(request)`. It logs in with `POST login_url` and the JSON `{"secret": …}`, takes `token` from the answer and sends `Authorization: Bearer <token>`.', '`TokenAuth(login_url, secret)` là lớp kế thừa `httpx.Auth` có generator `auth_flow(request)`. Nó đăng nhập bằng `POST login_url` với JSON `{"secret": …}`, lấy `token` trong câu trả lời và gửi `Authorization: Bearer <token>`.'], ['It logs in before the first call, and again when a call gets a 401; then the call is repeated **once**. A token that works is used again.', 'Nó đăng nhập trước lời gọi đầu tiên, và đăng nhập lại khi một lời gọi nhận 401; sau đó lặp lại lời gọi đúng **một lần**. Token còn dùng được thì dùng tiếp.'], ['A refused login is an `httpx.HTTPStatusError`, not an endless loop.', 'Đăng nhập bị từ chối thì là `httpx.HTTPStatusError`, không phải vòng lặp vô tận.'], ['The secret does not appear in the `repr` of the object.', 'Bí mật không xuất hiện trong `repr` của đối tượng.']],
  dau: `import httpx


class TokenAuth(httpx.Auth):
    def __init__(self, login_url, secret):
        self.login_url, self.secret = login_url, secret

    def auth_flow(self, request):
        request.headers["Authorization"] = f"Bearer {self.secret}"
        yield request
`,
  giai: G, tepDe: { 'fake.py': GIA },
  ca: [['([client.get("/a").status_code for _ in range(3)], s.log)', null, { truoc: `${T}s = Server(lifetime=2)\nclient = make_client(s, TokenAuth(${U}, "s3cret"))`, mong: "([200, 200, 200], ['/login', '/a', '/a', '/a', '/login', '/a'])" }], ['client.get("/a")', ['the wrong secret', 'sai bí mật'], { truoc: `${T}client = make_client(Server(), TokenAuth(${U}, "wrong"))`, nem: 'HTTPStatusError', chua: '403' }], ['(client.get("/nothing").status_code, s.log)', ['a 404 is no reason to log in', '404 không phải lý do để đăng nhập'], { truoc: `${T}s = Server()\nclient = make_client(s, TokenAuth(${U}, "s3cret"))`, mong: "(404, ['/login', '/nothing'])" }], ['(client.get("/a").status_code, len(s.log) < 6)', ['tokens that never work: give up', 'token không bao giờ dùng được: bỏ cuộc'], { truoc: `${T}s = Server(lifetime=0)\nclient = make_client(s, TokenAuth(${U}, "s3cret"))`, mong: '(401, True)' }], ['"s3cret" in repr(auth)', ['the secret stays hidden', 'bí mật không lộ ra'], { truoc: `${T}auth = TokenAuth(${U}, "s3cret")`, mong: 'False' }], ['([client.post("/b", json={"n": n}).text for n in range(4)], s.log.count("/login"))', ['also for POST, with several renewals', 'cả với POST, qua vài lần làm mới'], { truoc: `${T}s = Server(lifetime=1)\nclient = make_client(s, TokenAuth(${U}, "s3cret"))`, mong: "(['/b', '/b', '/b', '/b'], 4)" }]],
  an: 3,
  goiY: [['`response = yield request`: httpx sends the request and hands you the answer.', '`response = yield request`: httpx gửi request rồi trao câu trả lời cho bạn.'], ['A helper generator for the login: `yield from self._login()`.', 'Một generator phụ cho việc đăng nhập: `yield from self._login()`.'], ['`requires_response_body = True`, otherwise the JSON of the login cannot be read yet.', '`requires_response_body = True`, không thì chưa đọc được JSON của lần đăng nhập.']],
  loi: [['`while response.status_code == 401`: with a blocked account this never ends.', '`while response.status_code == 401`: tài khoản bị khoá thì vòng này không bao giờ dừng.'], ['Logging in before every call: twice the calls, and many partners count logins.', 'Lời gọi nào cũng đăng nhập trước: gấp đôi số lời gọi, mà nhiều đối tác đếm số lần đăng nhập.'], ['A dataclass for the settings: its `repr` prints the secret.', 'Dùng dataclass cho thiết lập: `repr` của nó in luôn bí mật.']],
  gt: ['The login is hidden at the only place through which every call has to pass. If the token had a known lifetime, you would renew it a minute early and save the 401.', 'Việc đăng nhập được giấu ở đúng nơi mọi lời gọi đều phải đi qua. Nếu biết trước hạn dùng của token thì nên làm mới sớm một phút, khỏi tốn một lần 401.'],
  kn: ['httpx.Auth', 'generator', 'token refresh'],
  sai: [['đăng nhập mỗi lần', G.replace('if self._token is None:', 'if True:')], ['không làm mới', G.replace('response.status_code == 401 and not fresh', 'False')], ['làm mới với mọi lỗi', G.replace('response.status_code == 401 and not fresh', 'response.status_code >= 400')], ['không kiểm lần đăng nhập', G.replace('        answer.raise_for_status()\n', '').replace('answer.json()["token"]', 'answer.json().get("token")')], ['lộ bí mật', G.replace('TokenAuth({self.login_url!r})', 'TokenAuth({self.login_url!r}, {self._secret!r})')], ['không gọi lại', G.replace('            request.headers["Authorization"] = f"Bearer {self._token}"\n            yield request\n\n', '\n')]],
  dung: [['vòng hai lượt', `import httpx\n\n\nclass TokenAuth(httpx.Auth):\n    requires_response_body = True\n\n    def __init__(self, login_url, secret):\n        self.url = login_url\n        self.body = lambda: {"secret": secret}\n        self.token = ""\n\n    def auth_flow(self, request):\n        for attempt in range(2):\n            if not self.token:\n                r = yield httpx.Request("POST", self.url, json=self.body())\n                r.raise_for_status()\n                self.token = r.json()["token"]\n            request.headers["Authorization"] = "Bearer " + self.token\n            r = yield request\n            if r.status_code != 401:\n                return\n            self.token = ""\n`]],
});
export default modun('py-8-3-xac-thuc-api', '8.3 Tokens that expire', [D1]);
