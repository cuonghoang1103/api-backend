"""Bài làm ở nhà của bài 12.3: xưởng thép Đại Phong (ĐẶT RA). Sinh hai sổ cân, chạy lại ra y hệt.   python3 tao_bai_o_nha.py
Sự thật được giấu trong đó: cân B cộng thừa 18 kg mỗi lần; ca đêm hay dùng cân B; không ai lấy thép cả."""
import csv, os, random
from datetime import datetime, timedelta
R = random.Random(1203); GOC = f'{os.path.dirname(os.path.abspath(__file__))}/phat/bai-o-nha'
cat, kho, lo = [], [], 4101
for n in range(18):                                        # ba tuần, thứ Hai tới thứ Bảy
    ngay = datetime(2026, 10, 5) + timedelta(days=n + n // 6)
    for ca, dau, so_lo in (('ngày', 7, R.randint(20, 24)), ('đêm', 19, R.randint(14, 18))):
        for g in sorted(R.randrange(0, 660) for _ in range(so_lo)):
            gio = ngay + timedelta(hours=dau, minutes=g); that = R.choice((R.uniform(260, 620), R.uniform(620, 1500))); can = 'B' if R.random() < (.8 if ca == 'đêm' else .2) else 'A'
            kg = round(that + (18 if can == 'B' else 0) + R.gauss(0, 1.2)); nguoi = R.choice(('Tài', 'Bình') if ca == 'ngày' else ('Lộc', 'Sơn'))
            dong = [f'L{lo}', gio.strftime('%Y-%m-%d %H:%M'), ca, can, nguoi, kg]; cat.append(dong)
            if R.random() < .035: cat.append(dong[:])       # máy in kẹt giấy, in lại phiếu
            gk = gio + timedelta(minutes=R.randint(25, 200)); k = that + R.gauss(0, 1.2)
            if not (n == 17 and g > 330 and ca == 'đêm'):   # lô cuối đêm cuối chưa vào kho
                kho.append([f'L{lo}', gk.strftime('%Y-%m-%d %H:%M'), 'Hiền' if R.random() < .07 else 'Thu', k])
            lo += 1
kho = sorted(([a, b, c, f'{k / 1000:.3f}'.replace('.', ',') if c == 'Hiền' else str(round(k))] for a, b, c, k in kho), key=lambda r: r[1])      # cô Hiền ghi bằng tấn
for ten, dau, ds in (('can-cat.csv', ['lo', 'gio', 'ca', 'can', 'nguoi', 'kg'], cat), ('can-kho.csv', ['lo', 'gio', 'nguoi', 'kg'], kho)):
    with open(f'{GOC}/{ten}', 'w', newline='', encoding='utf-8-sig') as f: w = csv.writer(f); w.writerow(dau); w.writerows(ds)
print(len(cat), 'dòng bàn cắt,', len(kho), 'dòng kho')
