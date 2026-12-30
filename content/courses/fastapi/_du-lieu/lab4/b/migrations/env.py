from alembic import context
from sqlalchemy import create_engine

from pg import url
from tables import metadata

engine = create_engine(url(), connect_args={"options": "-c lock_timeout=3000"})

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=metadata)
    with context.begin_transaction():
        context.run_migrations()
