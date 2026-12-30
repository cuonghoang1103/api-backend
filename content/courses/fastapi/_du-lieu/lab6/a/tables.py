from datetime import datetime

from sqlalchemy import DateTime, create_engine, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pg import url

engine = create_engine(url(), pool_pre_ping=True)


class Base(DeclarativeBase):
    type_annotation_map = {datetime: DateTime(timezone=True), dict: JSONB}


metadata = Base.metadata


class Parcel(Base):
    __tablename__ = "parcels"
    code: Mapped[str] = mapped_column(primary_key=True)
    sender: Mapped[str]
    depot: Mapped[str]
    cod: Mapped[int]
    status: Mapped[str]


class Event(Base):
    """⟦the outbox: messages that have to leave the house|||hộp thư đi: những tin phải ra khỏi nhà⟧"""

    __tablename__ = "outbox"
    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(unique=True)
    data: Mapped[dict]
    state: Mapped[str] = mapped_column(default="waiting")
    tries: Mapped[int] = mapped_column(default=0)
    due: Mapped[datetime] = mapped_column(server_default=func.now(), index=True)
    error: Mapped[str | None]
