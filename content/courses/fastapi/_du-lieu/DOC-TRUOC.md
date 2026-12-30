# Tra Don

The project folder of the course FastAPI on cuongthai.com. The parcel service Sao Mai
Express, all people, addresses and phone numbers are invented.

    uv sync                 installs FastAPI and everything it needs
    uv run fresh.py NAME    makes a clean folder lessons/NAME for one example
    cd lessons/NAME         in both terminals
    uv run fastapi dev      starts your API; leave it running
    uv run ask.py /docs     asks it something, from the second terminal

Ready for you: world.py (reads data/), ask.py (sends one request), many.py (sends many),
label.py and check_lab1.py (Lesson 1.7), check_lab2.py (Lesson 2.5),
desk.py (Lesson 3.2), check_lab3.py (Lesson 3.5), pg.py (Lesson 4.1),
stock.py (Lesson 4.2), check_lab4.py (Lesson 4.6), login.py (Lesson 5.1),
check_lab5.py (Lesson 5.6), check_lab6.py (Lesson 6.5), listen.py (Lesson 7.1),
model.py (Lesson 7.3), check_lab7.py (Lesson 7.6), shelf.py (Lesson 8.6),
check_lab8.py (Lesson 8.7).

From Chapter 4 on you need a database. It comes as a package and stays in this folder:

    uv sync --group db      SQLAlchemy, SQLModel, Alembic and PostgreSQL 18, about 35 MB
    uv run pg.py            starts it; its data are in the folder pg
    uv run pg.py --stop     stops it

From Chapter 5 on you need a few packages more: uv sync --all-groups

The clock of this world stands still: today is always 24 December 2026.
