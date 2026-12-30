"""⟦Who is it, what may this ticket do, which parcels exist for this person?|||Là ai, tấm vé này được làm gì, với người này thì có những đơn nào?⟧"""

from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, HTTPException, Security
from fastapi.security import OAuth2PasswordBearer, SecurityScopes
from sqlalchemy import Select, false, select

from keys import Refused, read
from tables import Account, Db, Parcel, Person

RIGHTS = {
    "parcels:read": "look at parcels",
    "parcels:write": "send, give away, report",
    "takings:read": "see the money",
}
ROLES = {
    "customer": {"parcels:read", "parcels:write"},
    "driver": {"parcels:read", "parcels:write"},
    "dispatcher": set(RIGHTS),
    "manager": set(RIGHTS),
}
bearer = OAuth2PasswordBearer(tokenUrl="v1/token", scopes=RIGHTS)


@dataclass(frozen=True)
class Visitor:
    id: str
    role: str
    depot: str | None


def stop(why: str) -> HTTPException:
    return HTTPException(401, why, headers={"WWW-Authenticate": "Bearer"})


def get_me(
    needs: SecurityScopes, token: Annotated[str, Depends(bearer)], db: Db
) -> Visitor:
    try:
        number, scope = read(token)
    except Refused:
        raise stop("please log in") from None
    query = select(Person).join(Account).where(Person.id == number)
    person = db.scalar(query)
    if person is None:
        raise stop("please log in")
    if missing := set(needs.scopes) - (scope & ROLES[person.role]):
        raise HTTPException(403, f"this ticket lacks {', '.join(sorted(missing))}")
    return Visitor(person.id, person.role, person.depot)


Me = Annotated[Visitor, Depends(get_me)]
Reader = Annotated[Visitor, Security(get_me, scopes=["parcels:read"])]
Writer = Annotated[Visitor, Security(get_me, scopes=["parcels:write"])]
Cashier = Annotated[Visitor, Security(get_me, scopes=["takings:read"])]


def visible(me: Visitor) -> Select[tuple[Parcel]]:
    query = select(Parcel)
    match me.role:
        case "manager":
            return query
        case "dispatcher":
            return query.where(Parcel.depot == me.depot)
        case "driver":
            return query.where(Parcel.driver == me.id)
        case "customer":
            return query.where(Parcel.sender == me.id)
    return query.where(false())


def find(db: Db, me: Visitor, code: str, *roles: str) -> Parcel:
    """⟦404 for what the person cannot see, 403 for what is not their task|||404 với thứ người đó không thấy được, 403 với việc không phải của họ⟧"""
    query = visible(me).where(Parcel.code == code)
    if roles:
        query = query.with_for_update()
    parcel = db.scalar(query)
    if parcel is None:
        raise HTTPException(404, "no such parcel")
    if roles and me.role not in roles:
        raise HTTPException(403, f"only for: {', '.join(roles)}")
    return parcel
