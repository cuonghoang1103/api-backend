from fastapi import APIRouter, FastAPI

from problems import HANDLERS
from routers import parcels

v1 = APIRouter(prefix="/v1")
v1.include_router(parcels.router)


@v1.get("/health")
async def health() -> dict[str, bool]:
    return {"ok": True}


app = FastAPI(exception_handlers=HANDLERS)
app.include_router(v1)
