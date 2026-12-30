from pwdlib import PasswordHash
from sqlmodel import Session, SQLModel, select

from tables import Parcel, Person, engine
from world import parcels, people

SQLModel.metadata.create_all(engine)
with Session(engine) as db:
    if db.exec(select(Person)).first() is None:
        keep = PasswordHash.recommended()
        for id, person in people().items():
            db.add(
                Person(
                    id=id, name=person["name"], password=keep.hash(f"pretend-{id}")
                )
            )
        for code, parcel in parcels().items():
            db.add(
                Parcel(code=code, sender=parcel["sender"], status=parcel["status"])
            )
        db.commit()
print("prepared")
