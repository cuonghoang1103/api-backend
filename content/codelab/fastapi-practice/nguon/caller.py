"""Lets `fastapi.testclient.TestClient` run where there are no threads and no network, for example in a web page.

Import this file once and write ordinary FastAPI tests. Time is pretend: when everybody is waiting, the clock jumps
forward, so `await asyncio.sleep(30)` costs nothing and always lasts exactly 30 seconds.
"""
import asyncio
from contextvars import ContextVar
import json as _json
from starlette.websockets import WebSocketDisconnect

import anyio.to_thread
import fastapi.testclient
import httpx


class _Loop(asyncio.base_events.BaseEventLoop):
    def __init__(self):
        super().__init__()
        self._now = 0.0
        self._selector = self

    def time(self):
        return self._now

    def select(self, timeout=None):
        if timeout is None:
            raise RuntimeError("everybody is waiting for something that will never happen")
        self._now += max(timeout, 0)
        return []

    def _process_events(self, events):
        pass

    def _write_to_self(self):
        pass

    def run_in_executor(self, executor, func, *args):
        done = self.create_future()
        try:
            done.set_result(func(*args))
        except BaseException as error:
            done.set_exception(error)
        return done


_delay = ContextVar("delay", default=None)


def block(seconds):
    """Simulate a blocking device. Work handed to a worker delays only its caller."""
    delay = _delay.get()
    if delay is None:
        _loop._now += seconds
    else:
        delay.append(seconds)


async def _here(func, *args, **options):
    delay = []
    token = _delay.set(delay)
    try:
        result = func(*args)
    finally:
        _delay.reset(token)
    if delay:
        await asyncio.sleep(sum(delay))
    return result


anyio.to_thread.run_sync = _here
_loop = _Loop()


def now():
    """Seconds on the pretend clock."""
    return _loop.time()


def run(work):
    """Runs one coroutine to the end and returns its result."""
    outside = asyncio._get_running_loop()
    asyncio._set_running_loop(None)
    try:
        return _loop.run_until_complete(work)
    finally:
        asyncio._set_running_loop(outside)


class TestClient:
    __test__ = False

    def __init__(self, app, base_url="http://testserver", raise_server_exceptions=True, headers=None, cookies=None, follow_redirects=True, root_path="", client=("testclient", 50000)):
        self.app = app
        way = httpx.ASGITransport(app=app, raise_app_exceptions=raise_server_exceptions, root_path=root_path, client=client)
        self._http = httpx.AsyncClient(transport=way, base_url=base_url, headers={"user-agent": "testclient", **(headers or {})}, cookies=cookies, follow_redirects=follow_redirects)
        self._life = None

    @property
    def headers(self):
        return self._http.headers

    @property
    def cookies(self):
        return self._http.cookies

    async def arequest(self, method, url, **options):
        return await self._http.request(method, url, **options)

    def request(self, method, url, **options):
        return run(self.arequest(method, url, **options))

    def together(self, *calls):
        """Sends several requests at the same moment. Each call is (method, url) or (method, url, options)."""
        async def all_of_them():
            return await asyncio.gather(*(self.arequest(m, u, **(o[0] if o else {})) for m, u, *o in calls))
        return run(all_of_them())

    def pieces(self, method, url, headers=None, body=b"", leave_after=None):
        """Every piece of a streamed answer as (seconds, text). `leave_after`: the caller hangs up after that many pieces."""
        async def listen():
            got, start, gone, first = [], _loop.time(), asyncio.Event(), [True]
            address = self._http._merge_url(url)
            head = [(k.lower().encode(), v.encode()) for k, v in {"host": address.host, **(headers or {})}.items()]
            scope = {"type": "http", "asgi": {"version": "3.0", "spec_version": "2.4"}, "http_version": "1.1", "method": method, "scheme": address.scheme, "path": address.path, "raw_path": address.raw_path, "query_string": address.query, "root_path": "", "headers": head, "client": ("testclient", 50000), "server": (address.host, 80)}

            async def receive():
                if first[0]:
                    first[0] = False
                    return {"type": "http.request", "body": body, "more_body": False}
                await gone.wait()
                return {"type": "http.disconnect"}

            async def send(message):
                if gone.is_set():
                    raise OSError("the caller has hung up")
                if message["type"] == "http.response.body" and message.get("body"):
                    got.append((round(_loop.time() - start, 3), message["body"].decode()))
                    if leave_after and len(got) >= leave_after:
                        gone.set()
            if leave_after:
                scope["asgi"]["spec_version"] = "2.3"
            try:
                await self.app(scope, receive, send)
            except (OSError, Exception) as error:
                if not gone.is_set():
                    raise error
            return got
        return run(listen())

    def __enter__(self):
        inbox, self._heard = asyncio.Queue(), asyncio.Queue()
        self._inbox = inbox

        async def live():
            try:
                await self.app({"type": "lifespan", "asgi": {"version": "3.0"}, "state": {}}, inbox.get, self._heard.put)
            except BaseException as error:
                await self._heard.put({"type": "crash", "error": error})
                raise

        async def begin():
            self._life = asyncio.ensure_future(live())
            await inbox.put({"type": "lifespan.startup"})
            return await self._heard.get()
        answer = run(begin())
        if answer["type"] != "lifespan.startup.complete":
            raise answer.get("error") or RuntimeError(answer.get("message", "startup failed"))
        return self

    def __exit__(self, *_):
        async def end():
            await self._inbox.put({"type": "lifespan.shutdown"})
            await self._life
        run(end())


for _verb in ("get", "post", "put", "patch", "delete", "options", "head"):
    setattr(TestClient, _verb, (lambda verb: lambda self, url, **options: self.request(verb.upper(), url, **options))(_verb))
fastapi.testclient.TestClient = TestClient

# WebSocket
class _Socket:
    def __init__(self, client, url, headers, subprotocols):
        self.app = client.app
        address = client._http._merge_url(url)
        request = client._http.build_request("GET", address, headers=headers)
        self.scope = {
            "type": "websocket", "asgi": {"version": "3.0", "spec_version": "2.5"},
            "http_version": "1.1", "scheme": "wss" if address.scheme in ("https", "wss") else "ws",
            "path": address.path, "raw_path": address.raw_path.split(b"?")[0],
            "query_string": address.query, "root_path": "", "headers": [(k.lower(), v) for k, v in request.headers.raw],
            "client": ("testclient", 50000), "server": (address.host, address.port or 80),
            "subprotocols": list(subprotocols or []), "state": {},
        }
        self.inbox, self.outbox = asyncio.Queue(), asyncio.Queue()
        self.closed = False
    async def _serve(self):
        try:
            await self.app(self.scope, self.inbox.get, self.outbox.put)
        except Exception as error:
            self.outbox.put_nowait(error)
        finally:
            self.outbox.put_nowait({"type": "websocket.close", "code": 1006})
    def __enter__(self):
        self.inbox.put_nowait({"type": "websocket.connect"})
        self.task = _loop.create_task(self._serve())
        try:
            answer = self._receive()
            self.accepted_subprotocol = answer.get("subprotocol")
            return self
        except BaseException:
            self.__exit__()
            raise

    def _receive(self):
        msg = run(self.outbox.get())
        if isinstance(msg, Exception):
            raise msg
        if msg["type"] == "websocket.close":
            raise WebSocketDisconnect(msg.get("code", 1000), msg.get("reason", ""))
        return msg

    def send_text(self, data):
        self.inbox.put_nowait({"type": "websocket.receive", "text": data})

    def send_json(self, data):
        self.send_text(_json.dumps(data, ensure_ascii=False, separators=(",", ":")))

    def receive_text(self):
        return self._receive()["text"]

    def receive_json(self):
        return _json.loads(self.receive_text())

    def close(self, code=1000, reason=None):
        if not self.closed:
            self.closed = True
            self.inbox.put_nowait({"type": "websocket.disconnect", "code": code, "reason": reason or ""})

    def __exit__(self, *_):
        self.close()
        run(self.task)

def _connect(self, url, subprotocols=None, **options):
    return _Socket(self, url, options.get("headers"), subprotocols)


TestClient.websocket_connect = _connect
