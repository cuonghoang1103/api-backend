"""Sinh dữ liệu mẫu LabFlow: chạy lại lúc nào cũng ra đúng cùng một bộ. Chỉ dùng thư viện chuẩn."""
import csv, random
from datetime import datetime, timedelta

r = random.Random(2026)
pick = lambda n: int(r.random() * n)          # chỉ dùng random() để mọi bản Python cho cùng kết quả
START = datetime(2026, 9, 1)
FAC = ["Biology", "Chemistry", "Physics", "Computing"]

def save(name, head, rows):
    with open(name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(head); w.writerows(rows)
    print(f"{name:14} {len(rows):>6} rows")

labs = [(i, f"Lab {i:02}", FAC[pick(4)], 10 + 5 * pick(5)) for i in range(1, 21)]
users = [(i, f"user{i:03}@example.com", FAC[pick(4)], "staff" if r.random() < .1 else "student") for i in range(1, 301)]
bookings, events = [], []
for i in range(1, 5001):
    made = START + timedelta(minutes=pick(91 * 1440))
    begin = made + timedelta(hours=1 + pick(240))
    x = r.random()
    status = "completed" if x < .72 else "cancelled" if x < .90 else "no_show" if x < .97 else "pending"
    minutes = 60 * (1 + pick(3))
    fee = minutes * 500 if status != "cancelled" else 0
    changed = made if status == "pending" else made + timedelta(minutes=5 + pick(2880))
    bookings.append((i, 1 + pick(20), 1 + pick(300), status, made, begin, minutes, fee, changed))
for i in range(1, 20001):
    x = r.random()
    kind = "view_lab" if x < .60 else "open_form" if x < .85 else "submit_booking"
    at = START + timedelta(seconds=pick(91 * 86400))
    late = 0 if r.random() < .95 else 60 * (1 + pick(360))      # 5% sự kiện tới muộn
    events.append((i, 1 + pick(300), 1 + pick(20), kind, at, at + timedelta(seconds=1 + late)))

save("labs.csv", ["lab_id", "name", "faculty", "seats"], labs)
save("users.csv", ["user_id", "email", "faculty", "role"], users)
save("bookings.csv", ["booking_id", "lab_id", "user_id", "status", "booked_at", "starts_at", "minutes", "fee_vnd", "updated_at"], bookings)
save("events.csv", ["event_id", "user_id", "lab_id", "event_name", "event_at", "received_at"], events)
