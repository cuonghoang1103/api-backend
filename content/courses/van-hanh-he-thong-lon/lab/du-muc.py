import json
from pathlib import Path
import sys

groups = {
    "slo": ("list book check", "good total deadline target window"),
    "forecast": ("quiet opening peak", "users calls seconds rate capacity headroom"),
    "runbook": ("primary key cache canary migration", "signal owner first stop recovery verify"),
    "backup": ("copy restore", "owner time evidence"),
    "privacy": ("inventory access retention deletion", "owner evidence"),
    "dashboard": ("minute", "source numerator denominator alert"),
}
template = {group: {name: dict.fromkeys(fields.split(), "")
                    for name in names.split()}
            for group, (names, fields) in groups.items()}

def missing(data, expected, prefix=""):
    for name, field in expected.items():
        value = data.get(name) if isinstance(data, dict) else None
        path = prefix + name
        if isinstance(field, dict):
            yield from missing(value, field, path + ".")
        elif not isinstance(value, str) or not value.strip():
            yield path

if sys.argv[1:] == ["--template"]:
    print(json.dumps(template, indent=2))
elif len(sys.argv) == 2:
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        sys.exit("RED " + str(exc))
    gaps = list(missing(data, template))
    if gaps:
        print("RED", len(gaps), *gaps, sep="\n")
        sys.exit(1)
    print("GREEN structure only")
else:
    sys.exit("du-muc.py --template / du-muc.py plan.json")
