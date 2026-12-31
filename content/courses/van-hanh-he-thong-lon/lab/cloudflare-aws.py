from pathlib import Path
from tempfile import TemporaryDirectory

def config(folder, guarded):
    active = ["a", "b", "c"]
    candidate = active + active
    file = Path(folder) / "features"
    file.write_text("\n".join(candidate))
    rows = file.read_text().splitlines()
    if guarded and (len(rows) > 4 or len(set(rows)) != len(rows)):
        print("rejected", len(rows), "kept", len(active))
        return
    if len(rows) > 4:
        raise ValueError("reader_limit")

def race(guarded):
    plans = {1: ["A"], 2: ["B"], 3: ["C"]}
    active = 1
    delayed = 2
    assert delayed > active
    active = 3
    if not guarded or delayed > active:
        active = delayed
    for version in list(plans):
        if version < 3 and (not guarded or version != active):
            del plans[version]
    print("guarded", guarded, "active", active,
          "addresses", len(plans.get(active, [])))

with TemporaryDirectory(dir=".") as folder:
    for guarded in (False, True):
        if Path("STOP").exists():
            raise SystemExit("stopped")
        try:
            config(folder, guarded)
        except ValueError as exc:
            print("reader_failed", exc)
        race(guarded)
