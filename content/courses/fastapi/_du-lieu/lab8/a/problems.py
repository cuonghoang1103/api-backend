import json
import logging
import re
import secrets
from contextvars import ContextVar

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

log = logging.getLogger("photos")
number: ContextVar[str] = ContextVar("number", default="-")
GOOD = re.compile(r"[A-Za-z0-9-]{8,64}")
WORDS = {404: "not_found", 405: "wrong_method"}
WORDS |= {413: "too_large", 422: "wrong_form"}


class Refusal(Exception):
    def __init__(self, status: int, code: str, detail: str, **headers: str):
        self.status, self.code, self.detail = status, code, detail
        self.headers = {name.replace("_", "-"): v for name, v in headers.items()}


def problem(status: int, code: str, detail: str, headers=None) -> JSONResponse:
    body = {"status": status, "code": code, "detail": detail}
    body["request_id"] = number.get()
    kind = "application/problem+json"
    return JSONResponse(body, status, headers=headers, media_type=kind)


def refused(request: Request, no: Refusal):
    return problem(no.status, no.code, no.detail, no.headers)


def by_starlette(request: Request, no: HTTPException):
    # ⟦400 is what Starlette says about a form it cannot take apart|||400 là lời Starlette nói về cái form mà nó không tách ra được⟧
    status = 422 if no.status_code == 400 else no.status_code
    code = WORDS.get(status, "refused")
    return problem(status, code, str(no.detail), no.headers)


def wrong_form(request: Request, no: RequestValidationError):
    places = {".".join(map(str, error["loc"])) for error in no.errors()}
    return problem(422, "wrong_form", f"please look at {', '.join(sorted(places))}")


class Reception:
    """⟦Numbers every request, refuses what is announced too big, and turns a crash
    into an answer.|||Đánh số mọi yêu cầu, từ chối thứ tự báo là quá lớn, và biến sự cố
    thành một câu trả lời.⟧"""

    def __init__(self, app, most: int):
        self.app, self.most = app, most

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        headers = dict(scope["headers"])
        sent = headers.get(b"x-request-id", b"").decode("latin-1")
        id = sent if GOOD.fullmatch(sent) else secrets.token_hex(8)
        number.set(id)
        begun = False

        async def pass_on(message):
            nonlocal begun
            if message["type"] == "http.response.start":
                begun = True
                more = [*message.get("headers", []), (b"x-request-id", id.encode())]
                message = message | {"headers": more}
            await send(message)

        size = headers.get(b"content-length", b"0")
        if size.isdigit() and int(size) > self.most:
            answer = problem(413, "too_large", "that is more than we take")
            return await answer(scope, receive, pass_on)
        try:
            await self.app(scope, receive, pass_on)
        except Exception:
            route = getattr(scope.get("route"), "path", "-")
            log.exception(json.dumps({"id": id, "route": route}))
            if begun:
                raise  # ⟦too late for another answer|||muộn rồi, không trả lời khác được nữa⟧
            answer = problem(500, "our_fault", "something broke on our side")
            await answer(scope, receive, pass_on)


def install(app: FastAPI, pages: list[str], most: int) -> None:
    app.add_exception_handler(Refusal, refused)
    app.add_exception_handler(HTTPException, by_starlette)
    app.add_exception_handler(RequestValidationError, wrong_form)
    app.add_middleware(Reception, most=most)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=pages,
        allow_methods=["GET", "POST"],
        allow_headers=["x-driver", "x-request-id"],
        expose_headers=["x-request-id", "retry-after", "location"],
    )
