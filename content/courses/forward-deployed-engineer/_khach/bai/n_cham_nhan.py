import csv
from collections import Counter

def doc(ten):
    with open(ten, encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

toi = {r['id']: r for r in doc('nhan-cua-toi.csv')}
dung = {r['id']: r['loai_dung'] for r in doc('dap-an-nhan-50-phieu.csv')}
khop = sum(toi[i]['loai'].strip().upper() == loai for i, loai in dung.items())
print(f'Khớp {khop} / {len(dung)} phiếu')
for i, loai in dung.items():
    if toi[i]['loai'].strip().upper() != loai:
        print(f"  {i}  bạn ghi {toi[i]['loai'] or '(trống)':12} đáp án {loai:12} {toi[i]['loi_nhan'][:58]}")
print('Phân bố đúng:', ', '.join(f'{k} {v}' for k, v in Counter(dung.values()).most_common()))
