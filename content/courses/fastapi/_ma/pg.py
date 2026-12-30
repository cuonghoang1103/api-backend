"""⟦The PostgreSQL of this project. It lives in the folder tra-don/pg.|||PostgreSQL của dự án này. Nó nằm trong thư mục tra-don/pg.⟧

uv run pg.py                        ⟦starts it, if it is not running yet|||bật lên, nếu chưa chạy⟧
uv run pg.py "select * from depots" ⟦asks the database of this folder|||hỏi cơ sở dữ liệu của thư mục này⟧
uv run pg.py --empty                ⟦throws all tables of this folder away|||bỏ hết bảng của thư mục này⟧
uv run pg.py --stop                 ⟦stops the server; the data stay|||tắt máy chủ; dữ liệu vẫn còn⟧

⟦Each example folder has a database of its own. If you have a PostgreSQL yourself,|||Mỗi thư mục ví dụ có một cơ sở dữ liệu riêng. Bạn có sẵn PostgreSQL thì đặt biến⟧
⟦set PG_SERVER=postgresql://user:password@localhost:5432 and it is used instead.|||PG_SERVER=postgresql://user:password@localhost:5432, nó sẽ được dùng thay.⟧
"""

import os
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

HERE = Path(__file__).resolve().parent
HOME = HERE.parent.parent if HERE.parent.name == "lessons" else HERE
NAME = "lesson_" + re.sub(r"\W", "_", HERE.name).lower()


def _server():
    try:
        from pixeltable_pgserver import get_server
    except ImportError:
        sys.exit(f"No PostgreSQL yet. Go to {HOME} and type: uv sync --group db")
    if " " in str(HOME) and os.name != "nt":
        sys.exit(f"PostgreSQL does not start in a path with a space: {HOME}")
    return get_server(HOME / "pg", cleanup_mode=None, postgres_version=18)


def _address(database: str) -> str:
    own = os.environ.get("PG_SERVER")
    parts = urlsplit(own or _server().get_uri("postgres"))
    return urlunsplit(parts._replace(path=f"/{database}"))


def _command(database: str, sql: str) -> tuple[list[str], list[tuple]]:
    import psycopg

    with psycopg.connect(_address(database), autocommit=True) as connection:
        cursor = connection.execute(sql)
        names = [column.name for column in cursor.description or []]
        return names, cursor.fetchall() if names else []


def url() -> str:
    """⟦the address of the database of this folder; makes it if it is not there|||địa chỉ cơ sở dữ liệu của thư mục này; chưa có thì tạo⟧"""
    known = f"SELECT 1 FROM pg_database WHERE datname = '{NAME}'"
    if not _command("postgres", known)[1]:
        _command("postgres", f"CREATE DATABASE {NAME}")
    return _address(NAME)


def empty() -> None:
    _command("postgres", f"DROP DATABASE IF EXISTS {NAME} WITH (FORCE)")
    _command("postgres", f"CREATE DATABASE {NAME}")


def show(names: list[str], found: list[tuple]) -> None:
    rows = [["" if x is None else str(x) for x in row] for row in found]
    lines = [names, *rows]
    wide = [max(len(line[i]) for line in lines) for i in range(len(names))]
    for number, line in enumerate(lines):
        cells = zip(line, wide, strict=True)
        print("  ".join(cell.ljust(width) for cell, width in cells).rstrip())
        if number == 0:
            print("  ".join("-" * width for width in wide))
    print(f"({len(found)} row{'' if len(found) == 1 else 's'})")


def main(words: list[str]) -> None:
    if words == ["--stop"]:
        if os.environ.get("PG_SERVER"):
            sys.exit("this is your own server; please stop it yourself")
        _server().stop()
        print("stopped; the data are still in", HOME / "pg")
    elif words == ["--empty"]:
        empty()
        print(f"{NAME} is empty now")
    elif len(words) == 1 and not words[0].startswith("-"):
        import psycopg

        try:
            names, found = _command(urlsplit(url()).path[1:], words[0])
        except psycopg.Error as error:
            sys.exit(f"{type(error).__name__}: {error}")
        show(names, found) if names else print("done")
    elif not words:
        url()
        version = _command("postgres", "SHOW server_version")[1][0][0]
        print(f"PostgreSQL {version.split('.')[0]} is running; database {NAME}")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
