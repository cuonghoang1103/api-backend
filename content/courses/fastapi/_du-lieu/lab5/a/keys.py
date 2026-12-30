"""⟦Passwords, letters and slips. Nothing in here knows about parcels.|||Mật khẩu, thư và phiếu. Ở đây không biết gì về đơn hàng.⟧"""

import hashlib
import os
import secrets
from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from tables import Slip

KEY = os.environ.get("TRADON_KEY") or secrets.token_hex(32)
LETTER, SLIP = timedelta(minutes=15), timedelta(days=30)
hasher = PasswordHash.recommended()
NOBODY = hasher.hash(secrets.token_hex(16))


class Refused(Exception):
    pass


def right(password: str, kept: str | None) -> bool:
    fits = hasher.verify(password, kept or NOBODY)
    return fits and kept is not None


def write(person: str, scope: str) -> str:
    now = datetime.now(UTC)
    claims = {"sub": person, "scope": scope, "aud": "api", "exp": now + LETTER}
    return jwt.encode(claims, KEY, algorithm="HS256")


def read(token: str) -> tuple[str, set[str]]:
    must = {"require": ["exp", "sub", "aud", "scope"]}
    try:
        claims = jwt.decode(
            token, KEY, algorithms=["HS256"], audience="api", options=must
        )
    except jwt.InvalidTokenError as error:
        raise Refused from error
    return claims["sub"], set(claims["scope"].split())


def fingerprint(slip: str) -> str:
    return hashlib.sha256(slip.encode()).hexdigest()


def new_slip(db: Session, person: str, scope: str, family: str = "") -> str:
    slip = secrets.token_urlsafe(32)
    family = family or secrets.token_hex(8)
    until = datetime.now(UTC) + SLIP
    who = {"person": person, "scope": scope, "family": family}
    db.add(Slip(key=fingerprint(slip), until=until, **who))
    return slip


def exchange(db: Session, slip: str) -> tuple[Slip, str]:
    """⟦the old slip and the new one; the caller commits|||phiếu cũ và phiếu mới; bên gọi tự commit⟧"""
    old = db.get(Slip, fingerprint(slip), with_for_update=True)
    if old is None or old.until < datetime.now(UTC):
        raise Refused
    if old.used:
        close(db, Slip.family == old.family)
        db.commit()  # ⟦before the exception|||trước ngoại lệ⟧
        raise Refused
    old.used = True
    return old, new_slip(db, old.person, old.scope, old.family)


def end(db: Session, slip: str) -> None:
    families = select(Slip.family).where(Slip.key == fingerprint(slip))
    close(db, Slip.family.in_(families))


def close(db: Session, which) -> None:
    db.execute(delete(Slip).where(which))
