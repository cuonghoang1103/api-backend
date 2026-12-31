from pathlib import Path
from sys import argv
from tempfile import TemporaryDirectory

def check(route, target):
    for name in ("identity", "directory", "console"):
        if not (route / name).is_file():
            return "missing_" + name
    if (route / "console").read_text() != target:
        return "wrong_target"
    return "ready"

def repair(route, target, link):
    result = check(route, target)
    if result == "ready":
        link.touch()
    print(route.name, result, "online", link.exists())

with TemporaryDirectory(dir=".") as folder:
    root = Path(folder)
    link = root / "online"
    main, spare = root / "primary", root / "spare"
    for route in (main, spare):
        route.mkdir()
        for name in ("identity", "directory", "console"):
            (route / name).write_text("lab-A")
    print("preflight", check(main, "lab-A"), check(spare, "lab-A"))
    if argv[1:] == ["--check"]:
        raise SystemExit(0)
    for route in (main, spare):
        if Path("STOP").exists():
            raise SystemExit("stopped")
        (route / "directory").unlink()
    repair(main, "lab-A", link)
    repair(spare, "lab-A", link)
    (spare / "directory").write_text("lab-A")
    repair(spare, "lab-B", link)
    if not Path("STOP").exists():
        repair(spare, "lab-A", link)
        print("verify", link.exists(), check(spare, "lab-A"))
