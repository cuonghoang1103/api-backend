from http import HTTPStatus

from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


class Refusal(Exception):
    def __init__(self, status: int, detail: str):
        self.status, self.detail = status, detail


def answer(status: int, detail: str, headers=None, **more):
    return JSONResponse(
        {
            "title": HTTPStatus(status).phrase,
            "status": status,
            "detail": detail,
            **more,
        },
        status_code=status,
        headers=headers,
        media_type="application/problem+json",
    )


async def on_refusal(_, e: Refusal):
    return answer(e.status, e.detail)


async def on_http(_, e: HTTPException):
    return answer(e.status_code, str(e.detail), e.headers)


async def on_form(_, e: RequestValidationError):
    wrong = [{"field": str(x["loc"][-1]), "message": x["type"]} for x in e.errors()]
    return answer(422, f"{len(wrong)} fields are wrong", errors=wrong)


HANDLERS = {
    Refusal: on_refusal,
    HTTPException: on_http,
    RequestValidationError: on_form,
}
