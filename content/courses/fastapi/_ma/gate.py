"""⟦A small pretend Nginx: it stands at port 8080 in front of your app.|||Một Nginx giả nho nhỏ: nó đứng ở cổng 8080, trước ứng dụng của bạn.⟧

uv run gate.py                     ⟦passes everything on to port 8000|||chuyển mọi thứ tới cổng 8000⟧
uv run gate.py 8001 8002           ⟦takes turns between two|||luân phiên giữa hai nơi⟧

⟦Like the real one, it|||Giống Nginx thật, nó⟧
  - ⟦writes X-Forwarded-For and X-Forwarded-Proto itself, whatever the caller claims|||tự ghi X-Forwarded-For và X-Forwarded-Proto, mặc cho bên gọi khai gì⟧
  - ⟦collects an answer before sending it on, unless it says X-Accel-Buffering: no|||gom câu trả lời rồi mới gửi tiếp, trừ khi câu trả lời ghi X-Accel-Buffering: no⟧
  - ⟦refuses bodies over 1 MB with 413, and says 502 if nobody answers behind it|||từ chối phần thân quá 1 MB bằng 413, và trả 502 khi phía sau không ai trả lời⟧
  - ⟦keeps /health/ for itself: 404 for everybody outside|||giữ /health/ cho riêng mình: ai ở ngoài hỏi cũng nhận 404⟧
  - ⟦asks GET /health/ready of each place every 0.2 s if there are several|||có nhiều nơi thì cứ 0,2 giây lại hỏi GET /health/ready ở từng nơi⟧
⟦Unlike the real one it does not try a second place when the first refuses.|||Khác Nginx thật: nơi đầu từ chối thì nó không thử nơi thứ hai.⟧
⟦It is for learning. On a real server use Nginx, Caddy or Traefik.|||Nó dùng để học. Trên máy chủ thật hãy dùng Nginx, Caddy hoặc Traefik.⟧
"""

import asyncio
import contextlib
import os
import sys
from itertools import count

import httpx2
import uvicorn
from starlette.requests import Request
from starlette.responses import PlainTextResponse, Response, StreamingResponse

MOST = 1_000_000
HOP = {"connection", "keep-alive", "transfer-encoding", "content-length", "host"}
ports = os.environ.get("GATE", "").split()
if __name__ == "__main__":
    ports = sys.argv[1:]
PLACES = [f"http://127.0.0.1:{port}" for port in ports or ["8000"]]
ready = set(PLACES)
turn = count()
client: httpx2.AsyncClient


async def watch() -> None:
    while True:
        for place in PLACES:
            try:
                answer = await client.get(f"{place}/health/ready", timeout=1)
                good = answer.status_code == 200
            except httpx2.HTTPError:
                good = False
            (ready.add if good else ready.discard)(place)
        await asyncio.sleep(0.2)


async def pass_on(request: Request) -> Response:
    if request.url.path.startswith("/health/"):
        return PlainTextResponse("404 Not Found\n", 404)
    body = b""
    async for piece in request.stream():
        body += piece
        if len(body) > MOST:
            return PlainTextResponse("413 Request Entity Too Large\n", 413)
    headers = [(k, v) for k, v in request.headers.items() if k not in HOP]
    headers = [(k, v) for k, v in headers if not k.startswith("x-forwarded")]
    headers += [("x-forwarded-for", request.client.host)]
    headers += [("x-forwarded-proto", "https")]
    headers += [("host", request.headers.get("host", "tradon.example"))]
    path = request.url.path + ("?" + request.url.query if request.url.query else "")
    open_places = [place for place in PLACES if place in ready]
    if not open_places:
        return PlainTextResponse("503 nobody is ready\n", 503)
    place = open_places[next(turn) % len(open_places)]
    question = client.build_request(
        request.method, place + path, headers=headers, content=body
    )
    try:
        answer = await client.send(question, stream=True)
    except httpx2.HTTPError:
        return PlainTextResponse("502 Bad Gateway\n", 502)
    kept = {k: v for k, v in answer.headers.items() if k not in HOP}
    if kept.pop("x-accel-buffering", "") == "no":

        async def flow():
            try:
                async for piece in answer.aiter_raw():
                    yield piece
            finally:
                await answer.aclose()

        return StreamingResponse(flow(), answer.status_code, kept)
    try:
        whole = b"".join([piece async for piece in answer.aiter_raw()])
    except httpx2.HTTPError:
        return PlainTextResponse("502 Bad Gateway\n", 502)
    finally:
        await answer.aclose()
    return Response(whole, answer.status_code, kept)


async def app(scope, receive, send) -> None:
    global client
    if scope["type"] == "http":
        return await (await pass_on(Request(scope, receive)))(scope, receive, send)
    if scope["type"] != "lifespan":
        return None
    await receive()
    limits = httpx2.Limits(max_keepalive_connections=0)
    async with httpx2.AsyncClient(timeout=60, limits=limits) as client:
        watcher = asyncio.create_task(watch()) if len(PLACES) > 1 else None
        await send({"type": "lifespan.startup.complete"})
        await receive()
        if watcher:
            watcher.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await watcher
    await send({"type": "lifespan.shutdown.complete"})


if __name__ == "__main__":
    print("the gate stands at http://127.0.0.1:8080, behind it:", *PLACES)
    uvicorn.run(app, port=8080, log_level="warning", proxy_headers=False)
