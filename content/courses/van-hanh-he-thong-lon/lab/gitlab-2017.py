from pathlib import Path
from tempfile import TemporaryDirectory

def audit(file, now):
    if not file.exists():
        return "missing"
    if file.stat().st_size == 0:
        return "empty"
    try:
        stamp, count = map(int, file.read_text().split())
    except ValueError:
        return "invalid"
    if not 0 <= now - stamp <= 60:
        return "stale"
    return "fresh" if count == 4 else "wrong_count"

def check_target(expected, actual):
    host, role = actual
    prompt = f"lab/{host}/{role}>"
    permitted = actual == expected and role == "replica"
    print(prompt, "allowed", permitted)

with TemporaryDirectory(dir=".") as folder:
    copy = Path(folder) / "snapshot"
    for sample in ("", "30 4", "95 3", "95 4"):
        if Path("STOP").exists():
            raise SystemExit("stopped")
        copy.write_text(sample)
        result = audit(copy, 100)
        print("GREEN" if result == "fresh" else "RED", result)
    expected = ("db-b", "replica")
    check_target(expected, ("db-a", "primary"))
    check_target(expected, expected)
