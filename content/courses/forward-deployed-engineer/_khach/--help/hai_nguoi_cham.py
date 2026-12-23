import csv
from thong_ke import kappa, pt

with open('cham-chuan.csv', encoding='utf-8-sig') as f:
    DS = [{k: int(v) for k, v in r.items()} for r in csv.DictReader(f)]

if __name__ == '__main__':
    print(f'{len(DS)} câu nháp, hai người chấm không nhìn điểm của nhau')
    for ten, cot in (('đúng sự thật', 'dung'), ('khách hiểu đúng', 'hieu')):
        a, b = [r[f'lan_1_{cot}'] for r in DS], [r[f'nguoi_2_{cot}'] for r in DS]
        giong = sum(x == y for x, y in zip(a, b))
        print(f'  {ten:16} giống nhau {giong}/{len(DS)}, tức {pt(giong / len(DS))}; kappa {kappa(a, b):.2f}; '
              f'câu bị chê: {a.count(0)} và {b.count(0)}, cùng chê {sum(x == y == 0 for x, y in zip(a, b))}')
