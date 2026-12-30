from pwdlib import PasswordHash
from sqlalchemy import create_engine, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from settings import settings
from tables import Account, Base, Parcel, Person
from world import parcels, people

engine = create_engine(settings.place)
Base.metadata.create_all(engine)
with Session(engine) as db:
    if not db.scalar(select(func.count()).select_from(Account)):
        keep = PasswordHash.recommended()
        names = [{"id": id, "name": p["name"]} for id, p in people().items()]
        db.execute(insert(Person).on_conflict_do_nothing(), names)
        doors = [
            {"person": id, "password": keep.hash(f"pretend-{id}")}
            for id in people()
        ]
        db.execute(insert(Account).on_conflict_do_nothing(), doors)
        boxes = [
            {x: p[x] for x in ("code", "sender", "status")}
            for p in parcels().values()
        ]
        db.execute(insert(Parcel).on_conflict_do_nothing(), boxes)
        db.commit()
print("ready")
