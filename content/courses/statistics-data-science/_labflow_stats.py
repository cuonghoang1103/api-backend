"""Dữ liệu thống kê của LabFlow: bốn tệp, chạy lại lúc nào cũng ra đúng cùng một bộ. Chỉ dùng thư viện chuẩn."""
import csv, math, random
from datetime import date, timedelta

r = random.Random(2028)
pick = lambda n: int(r.random() * n)                          # chỉ dùng random() để mọi bản Python cho cùng kết quả
gauss = lambda m, s: m + s * math.sqrt(-2 * math.log(1 - r.random())) * math.cos(2 * math.pi * r.random())
yes = lambda p: 1 if r.random() < p else 0
logistic = lambda z: 1 / (1 + math.exp(-z))

def save(name, head, rows):
    with open(name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(head); w.writerows(rows)
    print(f"{name:15} {len(rows):>5} rows")

# 1. Thí nghiệm: chia ngẫu nhiên người dùng nhận giao diện đặt phòng mới
rows = []
for u in range(1, 6001):
    new = yes(.5)
    before = max(0, round(gauss(8, 3), 1))                    # số giờ dùng phòng trong tháng trước
    after = max(0, round(before * .8 + 1.6 + .35 * new + gauss(0, 1.8), 1))
    rows.append((u, "new" if new else "old", "mobile" if yes(.4) else "desktop", before, after, yes(.20 + .03 * new)))
save("experiment.csv", ["user_id", "variant", "device", "hours_before", "hours_after", "booked_again"], rows)

# 2. Quan sát: buổi hướng dẫn an toàn do người dùng TỰ đăng ký, người nhiều kinh nghiệm hay đăng ký hơn
rows = []
for u in range(1, 3001):
    exp = pick(6)                                             # số học kỳ đã dùng phòng thí nghiệm
    risky = yes(.3)                                           # làm thí nghiệm rủi ro cao
    trained = yes(logistic(-1.6 + .5 * exp + .6 * risky))
    errors = max(0, round(gauss(9 - 1.1 * exp + 2.5 * risky - 1.0 * trained, 1.5), 1))
    rows.append((u, exp, risky, trained, errors))
save("training.csv", ["user_id", "semesters", "risky_work", "trained", "error_score"], rows)

# 3. Chuỗi thời gian: lượt đặt mỗi ngày, có xu hướng, mùa vụ theo tuần, một đợt nghỉ và hai ngày bất thường
rows, day0 = [], date(2025, 9, 1)
week = [12, 14, 13, 12, 8, -22, -30]
for i in range(480):
    d = day0 + timedelta(days=i)
    v = 60 + .06 * i + week[d.weekday()] + gauss(0, 4)
    if date(2026, 2, 14) <= d <= date(2026, 2, 22): v *= .15
    if d in (date(2026, 5, 20), date(2026, 10, 7)): v += 45
    rows.append((d, max(0, round(v))))
save("daily.csv", ["day", "bookings"], rows)

# 4. Đánh giá: 24 phòng, có phòng chỉ vài lượt chấm
rows = []
for lab in range(1, 25):
    true = gauss(3.9, .35)
    for _ in range([3, 5, 8, 15, 40, 90][pick(6)]):
        rows.append((lab, min(5, max(1, round(gauss(true, .9))))))
save("ratings.csv", ["lab_id", "stars"], rows)
