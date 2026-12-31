from datetime import date
import sys

# Snapshot supplied for 2026-12-31. Dates are not fetched at runtime.
support = {
    "node": {"20": "2026-04-30", "22": "2027-04-30", "24": "2028-04-30",
             "25": "2026-06-01", "26": "2029-04-30"},
    "postgres": {"13": "2025-11-13", "14": "2026-11-12", "15": "2027-11-11",
                 "16": "2028-11-09", "17": "2029-11-08", "18": "2030-11-14",
                 "19": "2031-11-19"},
    "ubuntu": {"24.04": "2029-05-31", "25.10": "2026-07-09", "26.04": "2031-05-29"},
    "redis": {"8.0": "2026-12-01", "8.2": "2030-09-01",
              "8.4": "2026-08-10", "8.6": "2026-11-25"},
    "nginx": {"1.27": "2025-06-24"},
    "python": {"3.10": "2026-10-01"},
}
fleet = [("api", "node", "22"), ("worker", "node", "24"),
         ("db", "postgres", "14"), ("reports", "postgres", "15"),
         ("cache", "redis", "8.2"), ("proxy", "nginx", "1.27"),
         ("host", "ubuntu", "24.04"), ("job", "python", "3.10")]

today = date.fromisoformat(sys.argv[1])
for name, product, version in fleet:
    end = support.get(product, {}).get(version)
    if not end:
        print(name, "review")
        continue
    days = (date.fromisoformat(end) - today).days
    label = "expired" if days < 0 else next(
        (str(n) + "d" for n in (90, 180, 365) if days <= n), "later")
    print(name, product, version, days, label)
