"""Lời giải thứ hai: async, vé là số ngẫu nhiên nằm trong bảng, luật là một bảng dữ liệu."""
from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, Integer, MetaData, String, Table, false, func, Boolean

metadata = MetaData()
people = Table("people", metadata, Column("id", String, primary_key=True), Column("name", String, nullable=False), Column("role", String, nullable=False), Column("depot", String))
accounts = Table("accounts", metadata, Column("person", ForeignKey("people.id"), primary_key=True), Column("password", String, nullable=False))
sessions = Table("sessions", metadata,
    Column("id", Integer, primary_key=True), Column("person", ForeignKey("people.id"), nullable=False), Column("scope", String, nullable=False))
tickets = Table("tickets", metadata,
    Column("digest", String, primary_key=True), Column("kind", String, nullable=False),
    Column("session", ForeignKey("sessions.id", ondelete="CASCADE"), nullable=False),
    Column("made", DateTime(timezone=True), server_default=func.now(), nullable=False), Column("spent", Boolean, server_default=false(), nullable=False))
parcels = Table("parcels", metadata,
    Column("code", String, primary_key=True), Column("sender", ForeignKey("people.id"), nullable=False), Column("receiver", String, nullable=False),
    Column("address", String, nullable=False), Column("depot", String, nullable=False), Column("fee", Integer, nullable=False), Column("cod", Integer, nullable=False),
    Column("status", String, nullable=False), Column("driver", ForeignKey("people.id")), Column("internal_note", String), CheckConstraint("cod >= 0"))
