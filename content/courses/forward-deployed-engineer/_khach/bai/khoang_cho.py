import csv
from datetime import datetime, timedelta
from statistics import mean

with open('quan-sat-linh.csv', encoding='utf-8-sig') as f:
    rows = list(csv.DictReader(f))

cach = []                                   # phút từ lúc xong một lượt tới lúc mở hộp phiếu lần sau
xong_truoc = None
for r in rows:
    bat_dau = datetime.fromisoformat(f"{r['ngay']} {r['gio']}")
    if xong_truoc and bat_dau.date() == xong_truoc.date():
        phut = (bat_dau - xong_truoc).total_seconds() / 60
        if phut > 10:
            cach.append(phut)
    xong_truoc = bat_dau + timedelta(seconds=int(r['giay_tong']))
print(f'Linh quay lại hộp phiếu {len(cach)} lần, mỗi lần cách nhau trung bình {mean(cach):.0f} phút')
