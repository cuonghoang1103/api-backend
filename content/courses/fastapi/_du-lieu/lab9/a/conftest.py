import httpx2
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, make_url, text
from sqlalchemy.orm import Session

import tour
from pg import NAME, url
from stock import fill

ROOM = f"{NAME}_test"


@pytest.fixture(scope="session")
def engine():
    with create_engine(url(), isolation_level="AUTOCOMMIT").connect() as db:
        db.execute(text(f"DROP DATABASE IF EXISTS {ROOM} WITH (FORCE)"))
        db.execute(text(f"CREATE DATABASE {ROOM}"))
    engine = create_engine(make_url(url()).set(database=ROOM))
    fill(engine, tour.Base.metadata)
    yield engine
    engine.dispose()


@pytest.fixture
def db(engine):
    """one line, and afterwards nothing has happened"""
    with engine.connect() as line:
        everything = line.begin()
        with Session(line, join_transaction_mode="create_savepoint") as db:
            yield db
        everything.rollback()


@pytest.fixture
def notebook():
    return []


@pytest.fixture
def house(db, notebook):
    overrides = tour.app.dependency_overrides
    overrides[tour.get_db] = lambda: db
    overrides[tour.get_sms] = lambda: lambda *message: notebook.append(message)
    with TestClient(tour.app) as client:
        yield client
    overrides.clear()


@pytest.fixture
async def crowd(engine):
    """many lines at once; afterwards the tables are filled again"""

    def get_db():
        with Session(engine) as db:
            yield db

    tour.app.dependency_overrides[tour.get_db] = get_db
    way = httpx2.ASGITransport(tour.app)
    async with httpx2.AsyncClient(transport=way, base_url="http://test") as client:
        yield client
    tour.app.dependency_overrides.clear()
    fill(engine, tour.Base.metadata)


@pytest.fixture
def anyio_backend():
    return "asyncio"
