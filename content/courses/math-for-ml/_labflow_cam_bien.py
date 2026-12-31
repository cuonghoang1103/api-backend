"""LabFlow sample data for Math for ML. Plain Python, no packages: every run writes the same files.

sensors.csv  2,880 hourly rows (120 days from 2026-09-01) from one lab: ts, temp_c, humidity, power_w, incident.
incident is 1 during three known faults, so you can grade an anomaly detector against the truth.
"""
import csv
import math
import random
from datetime import datetime, timedelta

rng = random.Random(2026)
start = datetime(2026, 9, 1)
# (first hour, length in hours, what broke)
faults = [(1400, 10, "cooling"), (1930, 8, "overload"), (2510, 12, "stuck")]
rows, stuck = [], None
for i in range(2880):
    ts = start + timedelta(hours=i)
    open_hours = 7 <= ts.hour < 21 and ts.weekday() < 6
    day_wave = math.sin(2 * math.pi * (ts.hour - 9) / 24)
    load = rng.gauss(0, 1)                       # hidden: how busy the room is
    power = 420 + (900 if open_hours else 0) + 130 * load + rng.gauss(0, 40)
    temp = 24.0 + 1.6 * day_wave + 0.55 * load + rng.gauss(0, 0.35)
    humidity = 62 - 4.0 * day_wave - 1.9 * load + rng.gauss(0, 1.5)
    kind = next((k for a, n, k in faults if a <= i < a + n), "")
    if kind == "cooling":                        # the room warms while the cooler draws little power
        temp += 5.5; humidity += 9; power -= 330
    elif kind == "overload":
        power += 1500; temp += 2.0
    elif kind == "stuck":                        # the sensor repeats one reading
        stuck = stuck or (round(temp, 2), round(humidity, 1))
        temp, humidity = stuck
    rows.append([ts.strftime("%Y-%m-%d %H:%M"), f"{temp:.2f}", f"{humidity:.1f}", f"{power:.0f}", int(bool(kind))])
with open("sensors.csv", "w", newline="") as f:
    out = csv.writer(f)
    out.writerow(["ts", "temp_c", "humidity", "power_w", "incident"])
    out.writerows(rows)
print("sensors.csv", len(rows), "rows,", sum(r[4] for r in rows), "incident hours")
