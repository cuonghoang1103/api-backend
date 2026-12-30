"""⟦Makes a clean folder for one example, with the ready-made files in it.|||Tạo một thư mục sạch cho một ví dụ, có sẵn các tệp cho sẵn.⟧

uv run fresh.py 0-1-bare
"""

import os
import re
import shutil
import sys
from pathlib import Path

READY = "fresh.py world.py ask.py many.py label.py".split()
READY += ["desk.py", "check_lab1.py", "check_lab2.py", "check_lab3.py"]
READY += ["pg.py", "stock.py", "check_lab4.py", "login.py", "check_lab5.py"]
READY += ["check_lab6.py", "listen.py", "model.py", "check_lab7.py"]
READY += ["shelf.py", "check_lab8.py"]
READY += ["breaker.py", "tour.py", "check_lab9.py"]
READY += ["serve.py", "gate.py", "check_lab11.py"]
READY += ["house.py", "check_lab12.py", "load.py", "gauges.py"]
READY += ["slow.py", "partner.py", "check_lab13.py"]


def main() -> None:
    if len(sys.argv) != 2 or not re.fullmatch(r"[\w-]+", sys.argv[1]):
        sys.exit("write it like this: uv run fresh.py 0-1-bare")
    here = Path(__file__).resolve().parent
    # ⟦works from the project folder and from another example|||chạy được từ thư mục dự án lẫn từ một ví dụ khác⟧
    home = here.parent if here.parent.name == "lessons" else here / "lessons"
    new = home / sys.argv[1]
    if new.exists():
        print("this folder is there already; nothing has been changed")
    else:
        shutil.copytree(here / "data", new / "data")
        for name in READY:
            shutil.copy(here / name, new)
    print("now type, in both terminals:  cd", os.path.relpath(new))


if __name__ == "__main__":
    main()
