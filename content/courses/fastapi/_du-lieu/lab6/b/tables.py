from sqlalchemy import (
    CheckConstraint, Column, DateTime, Integer, MetaData, String, Table, UniqueConstraint, Uuid, func,
)

metadata = MetaData()
parcels = Table(
    "parcels", metadata,
    Column("code", String, primary_key=True), Column("sender", String), Column("depot", String),
    Column("cod", Integer, nullable=False), Column("status", String, nullable=False),
)
# một dòng cho mỗi tin; khoá gửi đi chính là id
messages = Table(
    "messages", metadata,
    Column("id", Uuid, primary_key=True), Column("code", String, nullable=False), Column("kind", String, nullable=False),
    Column("cod", Integer, nullable=False), Column("at", DateTime(timezone=True), server_default=func.clock_timestamp(), nullable=False),
    Column("sent", DateTime(timezone=True)), Column("dead", DateTime(timezone=True)),
    Column("tries", Integer, server_default="0", nullable=False), Column("free_at", DateTime(timezone=True), server_default=func.now(), nullable=False),
    Column("error", String(200)),
    UniqueConstraint("code"), CheckConstraint("sent IS NULL OR dead IS NULL"),
)
