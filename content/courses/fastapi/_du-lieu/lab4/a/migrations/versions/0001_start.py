"""people, parcels, events"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    op.create_table(
        "people",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("role", sa.String(), nullable=False),
        sa.Column("depot", sa.String()),
        sa.Column("email", sa.String(), nullable=False),
    )
    op.create_table(
        "parcels",
        sa.Column("code", sa.String(), primary_key=True),
        sa.Column(
            "sender", sa.String(), sa.ForeignKey("people.id"), nullable=False
        ),
        sa.Column("receiver", sa.String(), nullable=False),
        sa.Column("depot", sa.String(), nullable=False),
        sa.Column("weight_kg", sa.Float(), nullable=False),
        sa.Column("fee", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(), nullable=False),
        sa.Column("driver", sa.String(), sa.ForeignKey("people.id")),
        sa.Column("promised", sa.Date(), nullable=False),
        sa.CheckConstraint("weight_kg > 0", name="parcels_weight"),
        sa.CheckConstraint("fee >= 0", name="parcels_fee"),
        sa.CheckConstraint(
            "status IN ('waiting', 'on_truck', 'delivered', 'returned', 'lost')",
            name="parcels_status",
        ),
    )
    op.create_index("ix_parcels_driver", "parcels", ["driver"])
    op.create_table(
        "events",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "parcel", sa.String(), sa.ForeignKey("parcels.code"), nullable=False
        ),
        sa.Column("at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("kind", sa.String(), nullable=False),
        sa.Column("by", sa.String(), sa.ForeignKey("people.id"), nullable=False),
    )
    op.create_index("ix_events_parcel", "events", ["parcel"])


def downgrade() -> None:
    op.drop_table("events")
    op.drop_table("parcels")
    op.drop_table("people")
