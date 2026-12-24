from typing import Annotated

from fastapi import APIRouter, Path, Query, Response
from starlette.concurrency import run_in_threadpool

from forms import Detail, Draft, Found, Line, Search
from label import make_label
from store import Parcel, store

router = APIRouter(prefix="/parcels", tags=["parcels"])
Code = Annotated[str, Path(pattern=r"^SM-\d{4}$")]
UNKNOWN = {404: {"description": "no such parcel"}}


@router.get("")
async def search(q: Annotated[Search, Query()]) -> Found:
    rows = store.search(q.depot, q.status)
    lines = [Line.model_validate(r) for r in rows[q.offset :][: q.limit]]
    return Found(items=lines, total=len(rows), limit=q.limit, offset=q.offset)


@router.post("", status_code=201)
async def add(draft: Draft, response: Response) -> Line:
    row = store.add(Parcel(code="", **draft.model_dump(mode="json")))
    response.headers["Location"] = f"/v1/parcels/{row.code}"
    return Line.model_validate(row)


@router.get("/{code}", responses=UNKNOWN)
async def show(code: Code) -> Detail:
    row = store.get(code)
    line = Line.model_validate(row).model_dump()
    return Detail(
        **line, events=[{"at": e["at"], "kind": e["kind"]} for e in row.history]
    )


@router.delete(
    "/{code}",
    status_code=204,
    responses=UNKNOWN | {409: {"description": "too late"}},
)
async def cancel(code: Code) -> Response:
    store.cancel(code)
    return Response(status_code=204)


@router.get("/{code}/label", responses=UNKNOWN)
async def label(code: Code) -> dict[str, str]:
    store.get(code)
    return {"code": code, "label": await run_in_threadpool(make_label, code)}
