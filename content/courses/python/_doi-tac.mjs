/** API đối tác giả chạy ngay trên máy người học, dùng cho Chương 8 và 9 (hiện đủ mã ở Bài 8.1, các bài sau nhắc tên). */
export const DOI_TAC = `
"""⟦A partner API for practising. It runs only on your own computer.|||API đối tác để tập. Chỉ chạy trên máy của bạn.⟧"""
import json
import threading
import time
from collections import Counter
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qsl, urlsplit

CITIES = ["HN", "DN", "HCM"]
ORDERS = [
    {"code": f"SM-{n}", "city": CITIES[n % 3], "amount": n * 1000}
    for n in range(1, 24)
]
FIND = {order["code"]: order for order in ORDERS}


class Partner(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass                                          # ⟦keep the screen quiet|||giữ màn hình yên tĩnh⟧

    def reply(self, status, data, headers=None):
        body = (data if isinstance(data, str) else json.dumps(data)).encode()
        kind = "text/html" if isinstance(data, str) else "application/json"
        self.send_response(status)
        for name, value in {"Content-Type": kind, "Content-Length": len(body),
                            **(headers or {})}.items():
            self.send_header(name, str(value))
        try:
            self.end_headers()
            self.wfile.write(body)
        except ConnectionError:
            pass                                      # ⟦the caller has already gone|||bên gọi đã bỏ đi⟧

    def do_GET(self):
        url = urlsplit(self.path)
        query = dict(parse_qsl(url.query))
        self.server.hits[url.path] += 1
        hits = self.server.hits[url.path]
        match url.path.strip("/").split("/"):
            case ["orders"]:
                city = query.get("city")
                self.reply(200, [o for o in ORDERS if city in (None, o["city"])])
            case ["orders", code] if code in FIND:
                self.reply(200, FIND[code])
            case ["pages"]:                           # ?page=1&size=10
                page, size = int(query.get("page", 1)), int(query.get("size", 10))
                part = ORDERS[(page - 1) * size:page * size]
                self.reply(200, {"items": part, "total": len(ORDERS)})
            case ["feed"]:                            # ?after=SM-10
                codes = [o["code"] for o in ORDERS]
                start = codes.index(query["after"]) + 1 if "after" in query else 0
                part = ORDERS[start:start + 10]
                more = part[-1]["code"] if start + 10 < len(ORDERS) else None
                self.reply(200, {"items": part, "next": more})
            case ["private"]:
                good = self.headers.get("Authorization") == "Bearer demo-key"
                hello = {"hello": "Sao Mai"} if good else {}
                self.reply(200 if good else 401, hello)
            case ["slow"]:
                time.sleep(float(query.get("seconds", 0.2)))
                self.reply(200, {"slept": True})
            case ["flaky"]:                           # ⟦works at the third attempt|||lần thứ ba mới chạy⟧
                self.reply(200 if hits % 3 == 0 else 503, {"attempt": hits})
            case ["busy"]:                            # ⟦too many: wait one second|||quá nhiều: chờ một giây⟧
                again = {"Retry-After": 1} if hits % 2 else None
                self.reply(429 if hits % 2 else 200, {"attempt": hits}, again)
            case ["html"]:                            # ⟦200, and yet no JSON|||200 mà không phải JSON⟧
                self.reply(200, "<h1>We are moving house</h1>")
            case _:
                self.reply(404, {"error": f"nothing at {url.path}"})

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        data = json.loads(self.rfile.read(length) or "{}")
        self.server.hits["POST " + self.path] += 1
        if "code" not in data:
            self.reply(422, {"error": "code is missing"})
        else:
            self.reply(201, {"booked": data["code"]})


@contextmanager
def partner(handler=Partner):
    """⟦with partner() as url: the server lives as long as the block|||with partner() as url: máy chủ sống đúng bằng khối⟧"""
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    server.hits = Counter()
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        server.server_close()
`;
