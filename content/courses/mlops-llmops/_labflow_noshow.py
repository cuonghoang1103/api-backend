"""Dữ liệu dự đoán vắng mặt của LabFlow: chạy lại lúc nào cũng ra đúng cùng một bộ. Chỉ dùng thư viện chuẩn."""
import csv, math, random
from datetime import datetime, timedelta

r = random.Random(2027)
pick = lambda n: int(r.random() * n)          # chỉ dùng random() để mọi bản Python cho cùng kết quả
START = datetime(2026, 7, 1)
habit = {u: r.random() ** 3 for u in range(1, 401)}          # thói quen vắng mặt của từng người, 0..1
seen = {u: [0, 0] for u in habit}                            # [số lần đặt, số lần vắng] trước lượt này
rows = []
for i in range(1, 12001):
    booked = START + timedelta(minutes=i * 15)               # 125 ngày, xếp theo thời gian
    user = 1 + pick(400)
    # từ 01/10 được đặt trước tới 30 ngày thay vì 7 ngày: dữ liệu vào bắt đầu trôi
    window = 7 * 24 if booked < datetime(2026, 10, 1) else 30 * 24
    lead = 1 + pick(window)
    starts = (booked + timedelta(hours=lead)).replace(minute=0)
    minutes = 60 * (1 + pick(3))
    reminded = 1 if r.random() < .5 else 0
    n, miss = seen[user]
    z = -3.4 + 3.6 * habit[user] + .008 * lead + (.5 if starts.hour < 9 else 0) - .7 * reminded
    no_show = 1 if r.random() < 1 / (1 + math.exp(-z)) else 0
    rows.append((i, booked, user, lead, starts.hour, starts.isoweekday(), minutes, reminded, n, round(miss / n, 4) if n else 0, no_show))
    seen[user] = [n + 1, miss + no_show]

with open("noshow.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["booking_id", "booked_at", "user_id", "lead_hours", "start_hour", "weekday", "minutes", "reminded", "past_bookings", "past_no_show_rate", "no_show"])
    w.writerows(rows)
print("noshow.csv", len(rows), "rows,", sum(x[-1] for x in rows), "no-shows")
