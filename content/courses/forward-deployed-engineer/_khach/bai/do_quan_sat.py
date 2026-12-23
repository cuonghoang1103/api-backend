import csv
from statistics import mean, median

with open('quan-sat-linh.csv', encoding='utf-8-sig') as f:
    rows = list(csv.DictReader(f))

tong = [int(r['giay_tong']) for r in rows]
print(f'{len(rows)} phiếu · trung bình {mean(tong):.0f} giây · trung vị {median(tong):.0f} giây')

for cot in ('giay_tim', 'giay_goi', 'giay_go_tra_loi'):
    print(f'{cot:16} {100 * sum(int(r[cot]) for r in rows) / sum(tong):4.0f} %')

theo_viec = {}
for r in rows:
    theo_viec.setdefault(r['viec'], []).append(int(r['giay_tong']))
for viec, ds in sorted(theo_viec.items(), key=lambda x: -len(x[1])):
    print(f'{viec:14} {len(ds):2} phiếu · {mean(ds):3.0f} giây')

hoi_don = [r for r in rows if r['viec'] == 'đơn ở đâu']
for ten, nhom in (('phải gọi', [r for r in hoi_don if int(r['giay_goi'])]), ('không gọi', [r for r in hoi_don if not int(r['giay_goi'])])):
    print(f'đơn ở đâu, {ten}: {len(nhom)} phiếu · {mean(int(r["giay_tong"]) for r in nhom):.0f} giây')
