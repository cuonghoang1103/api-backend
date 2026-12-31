"""LabFlow sample data for Machine Learning. Plain Python, no packages: every run writes the same files.

bookings.csv  6,000 bookings: will the person show up (no_show), and how many minutes will they use (minutes_used)?
labs.csv      150 labs in three usage styles, for clustering. The style column is the hidden truth: do not train on it.
"""
import csv
import math
import random
from datetime import datetime, timedelta

rng = random.Random(2027)
people = [(rng.betavariate(2, 8), rng.choice(["student", "student", "student", "lecturer", "staff"])) for _ in range(700)]
history = [[0, 0] for _ in people]              # bookings so far, no-shows so far
start, rows = datetime(2026, 1, 5, 7), []
for i in range(6000):
    made = start + timedelta(minutes=80 * i)
    u = rng.randrange(700)
    habit, role = people[u]
    lead = min(30, int(rng.expovariate(1 / 6)))
    slot = rng.choice([7, 9, 9, 11, 13, 13, 15, 17, 19])
    day = (made + timedelta(days=lead)).weekday()
    reminder = int(rng.random() < 0.5)
    booked = rng.choice([60, 90, 120, 120, 180])
    group = 1 + int(rng.expovariate(1 / 1.5))
    before, missed = history[u]
    z = -2.6 + 5.0 * habit + 0.075 * lead - 0.7 * reminder + (0.6 if slot in (7, 19) else 0) - (0.5 if role == "lecturer" else 0) - 0.08 * group
    no_show = int(rng.random() < 1 / (1 + math.exp(-z)))
    used = "" if no_show else max(10, round(0.62 * booked + 6 * math.sqrt(group) + (8 if role == "staff" else 0) + rng.gauss(0, 11)))
    device = "" if rng.random() < 0.04 else rng.choice(["microscope", "3d_printer", "laser", "workstation"])
    rows.append([i + 1, made.strftime("%Y-%m-%d %H:%M"), u + 1, role, lead, slot, day, booked, group, reminder, device, before, missed, no_show, used])
    history[u][0] += 1
    history[u][1] += no_show
with open("bookings.csv", "w", newline="") as f:
    out = csv.writer(f)
    out.writerow("booking_id created_at user_id role lead_days start_hour weekday minutes_booked group_size reminder device past_bookings past_no_shows no_show minutes_used".split())
    out.writerows(rows)
styles = [("teaching", 9, 0.85, 105, 24), ("research", 3.5, 0.55, 210, 3), ("open", 14, 0.35, 55, 2)]
with open("labs.csv", "w", newline="") as f:
    out = csv.writer(f)
    out.writerow(["lab_id", "bookings_per_day", "morning_share", "avg_minutes", "avg_group", "style"])
    for n in range(150):
        name, per_day, morning, minutes, group = styles[n % 3]
        out.writerow([n + 1, f"{max(0.5, rng.gauss(per_day, 1.3)):.2f}", f"{min(1, max(0, rng.gauss(morning, .09))):.2f}",
                      f"{rng.gauss(minutes, 18):.0f}", f"{max(1, rng.gauss(group, group * .18)):.1f}", name])
print("bookings.csv", len(rows), "rows, no-show rate", round(sum(r[13] for r in rows) / len(rows), 4))
print("labs.csv 150 rows")
