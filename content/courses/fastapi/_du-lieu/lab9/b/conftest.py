from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

import pg
import tour
from stock import pour


@pytest.fixture(scope="session")
def make_session():
    own = pg.url()
    name = f"{pg.NAME}_test"
    with create_engine(own, isolation_level="AUTOCOMMIT").connect() as line:
        line.execute(text(f"DROP DATABASE IF EXISTS {name} WITH (FORCE)"))
        line.execute(text(f"CREATE DATABASE {name}"))
    engine = create_engine(own.rsplit("/", 1)[0] + "/" + name, pool_size=10)
    tour.Base.metadata.create_all(engine)
    yield sessionmaker(engine)
    engine.dispose()


@pytest.fixture
def day(make_session):
    """a fresh day: real connections, full tables, a phone that only listens"""
    with make_session.begin() as db:
        db.execute(text("TRUNCATE people, parcels, events"))
    pour(make_session.kw["bind"], tour.Base.metadata)
    phone = SimpleNamespace(messages=[], dead=False)

    def sessions():
        with make_session() as db:
            yield db

    def sms(to, words):
        if phone.dead:
            import httpx2

            raise httpx2.ReadTimeout("nobody there")
        phone.messages.append(to)

    swap = {tour.get_db: sessions, tour.get_sms: lambda: sms}
    tour.app.dependency_overrides = swap
    with TestClient(tour.app) as client:

        def ask(person, path, json=None):
            verb = "GET" if json is None else "POST"
            headers = {"x-person": person} if person else {}
            return client.request(verb, f"/v1/{path}", json=json, headers=headers)

        yield SimpleNamespace(
            ask=ask, phone=phone, open=make_session, client=client
        )
    tour.app.dependency_overrides = {}
