"""Packs your work into hand-in.zip:  uv run hand_in.py [more files of yours]

Only the files on this list go in, and those that you name yourself. So nothing
goes out by accident: no .env, no key, no database.
"""

import re
import subprocess
import sys
import zipfile
from pathlib import Path

FILES = ["REPORT.md", "plan.md", "facts.py", "tools.py", "loop.py", "doors.py"]
FILES += ["evaluate.py", "mine.py"]
KEY = re.compile(r"\b(sk|pk|ghp|AKIA)[-_]?[A-Za-z0-9_-]{16,}")

names = [*FILES, *sys.argv[1:]]
for name in names:
    path = Path(name)
    if not path.is_file():
        sys.exit(f"{name} is missing")
    if path.resolve().parent != Path.cwd() or name.startswith("."):
        sys.exit(f"{name}: only files that lie in this folder")
    if KEY.search(path.read_text("utf-8")):
        sys.exit(f"{name} contains something that looks like a key; take it out")

marks = subprocess.run(
    [sys.executable, "check.py"], capture_output=True, text=True, encoding="utf-8"
)
with zipfile.ZipFile("hand-in.zip", "w", zipfile.ZIP_DEFLATED) as box:
    for name in names:
        box.write(name)
    box.writestr("points.txt", marks.stdout)
print(marks.stdout.strip().splitlines()[-1])
print("hand-in.zip:", ", ".join([*names, "points.txt"]))
