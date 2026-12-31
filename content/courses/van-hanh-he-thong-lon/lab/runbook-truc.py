import json
from pathlib import Path
from tempfile import TemporaryDirectory

def check(path, root):
    alerts = json.loads(path.read_text())
    errors = []
    for alert in alerts:
        name = alert["id"]
        for field in ("owner", "severity", "first_action", "runbook"):
            if not str(alert.get(field) or "").strip():
                errors.append(name + ": missing " + field)
        if alert.get("severity") not in ("page", "ticket", None):
            errors.append(name + ": invalid severity")
        book = alert.get("runbook")
        if book and (Path(book).name != book or not (root / book).is_file()):
            errors.append(name + ": missing file")
    print("FAIL" if errors else "PASS", len(errors))
    for error in errors:
        print(error)
    return not errors

with TemporaryDirectory(dir='.') as folder:
    root = Path(folder)
    path = root / "alerts.json"
    alerts = [{"id": "booking", "owner": "", "severity": "page",
               "runbook": "booking.md"},
              {"id": "mail", "owner": "messaging", "severity": "ticket",
               "first_action": "Check oldest delivery", "runbook": "mail.md"}]
    (root / "mail.md").write_text("Check delivery age")
    path.write_text(json.dumps(alerts))
    assert not check(path, root)
    alerts[0].update(owner="booking-team", first_action="Check booking success")
    (root / "booking.md").write_text("Check booking success and queue age")
    path.write_text(json.dumps(alerts))
    assert check(path, root)
