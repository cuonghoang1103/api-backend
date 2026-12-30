"""all tables, in plain SQL"""

from alembic import op

revision = "3b1f"
down_revision = None

UP = """
CREATE TABLE people (
    id varchar PRIMARY KEY, name varchar NOT NULL, role varchar NOT NULL,
    depot varchar, email varchar NOT NULL
);
CREATE TABLE parcels (
    code varchar PRIMARY KEY,
    sender varchar NOT NULL REFERENCES people,
    receiver varchar NOT NULL,
    depot varchar NOT NULL,
    weight_kg float NOT NULL CHECK (weight_kg > 0),
    fee integer NOT NULL CHECK (fee >= 0),
    status varchar NOT NULL
        CHECK (status = ANY ('{waiting,on_truck,delivered,returned,lost}')),
    driver varchar REFERENCES people,
    promised date NOT NULL
);
CREATE TABLE events (
    id serial PRIMARY KEY,
    parcel varchar NOT NULL REFERENCES parcels,
    at timestamptz NOT NULL,
    kind varchar NOT NULL,
    by varchar NOT NULL REFERENCES people
);
CREATE INDEX ix_events_parcel ON events (parcel);
"""


def upgrade() -> None:
    op.execute(UP)


def downgrade() -> None:
    op.execute("DROP TABLE events, parcels, people")
