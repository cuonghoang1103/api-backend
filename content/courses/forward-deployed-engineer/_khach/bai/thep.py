"""Xưởng thép Đại Phong: thép thiếu ở đâu? Chạy trong thư mục có can-cat.csv và can-kho.csv.   python3 thep.py"""
import csv
from statistics import median

def doc(tep):
    with open(tep, encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

def kg(chu):
    """"0,873" là tấn, ghi kiểu Việt Nam. "873" là kg. Bên kia không có lô nào nhẹ hơn 100 kg."""
    so = float(chu.replace(',', '.'))
    return so * 1000 if so < 100 else so

def thieu(ds):
    """Kho thiếu bao nhiêu phần trăm so với bàn cắt."""
    a, b = sum(x['cat'] for x in ds), sum(x['kho'] for x in ds)
    return 100 * (a - b) / a if a else 0                   # tuần cân B đem đi chỉnh thì không có phiếu nào

def giua(ds):
    return f'{median(ds):4.0f}' if ds else '   -'

if __name__ == '__main__':
    cat, kho = doc('can-cat.csv'), doc('can-kho.csv')
    tho_a, tho_b = sum(float(r['kg']) for r in cat), sum(float(r['kg'].replace(',', '.')) for r in kho)
    print(f'cộng thẳng hai cột          kho thiếu {100 * (tho_a - tho_b) / tho_a:5.2f}%')
    b1 = sum(kg(r['kg']) for r in kho)
    print(f'đổi tấn ra kg               kho thiếu {100 * (tho_a - b1) / tho_a:5.2f}%   ({sum("," in r["kg"] for r in kho)} dòng ghi bằng tấn)')
    mot = {tuple(r.values()): r for r in cat}                      # giống nhau từng ô, cả giờ lẫn kg: phiếu in lại
    b2 = sum(float(r['kg']) for r in mot.values())
    print(f'bỏ phiếu in hai lần         kho thiếu {100 * (b2 - b1) / b2:5.2f}%   ({len(cat) - len(mot)} dòng)')
    vao = {r['lo']: kg(r['kg']) for r in kho}
    lo = [{**r, 'cat': float(r['kg']), 'kho': vao[r['lo']]} for r in mot.values() if r['lo'] in vao]
    print(f'bỏ lô chưa vào kho          kho thiếu {thieu(lo):5.2f}%   ({len(mot) - len(lo)} lô)')

    print('\nkho thiếu, theo ca và theo cân   (số lô)')
    print('           cân A          cân B          cả hai')
    for ca in ('ngày', 'đêm'):
        o = [[x for x in lo if x['ca'] == ca and x['can'] in c] for c in ('A', 'B', 'AB')]
        print(f'ca {ca:5}' + ''.join(f'{thieu(d):7.2f}% ({len(d):3})' for d in o))

    print('\nmỗi lô lệch bao nhiêu kg, lô đứng giữa')
    for can in 'AB':
        nhe, nang = [[x['cat'] - x['kho'] for x in lo if x['can'] == can and (x['cat'] < 620) == n] for n in (True, False)]
        print(f'cân {can}:  lô nhẹ {giua(nhe)} kg   lô nặng {giua(nang)} kg')
