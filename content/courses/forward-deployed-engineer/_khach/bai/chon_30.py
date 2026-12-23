import csv, random, sqlite3
from collections import defaultdict
from su_that import cua_phieu

def loai_ca(so):
    st = cua_phieu(so)[1]
    if 'loi' in st:
        return st['loi']
    if not st['quet_cuoi']:
        return 'chưa có lượt quét nào'
    return st['quet_cuoi'] + ('' if st['con_moi'] or st['quet_cuoi'] == 'đã giao' else ', quét đã cũ')

def chon(tong=30, tu='2026-11-25'):
    """Chia đều cho các loại ca, thay vì bốc ngẫu nhiên: loại hiếm cũng phải có mặt."""
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    with open('bo-mau.csv', encoding='utf-8-sig') as f:
        da_xem = {int(r['id']) for r in csv.DictReader(f)}      # cả phần sửa lẫn phần khoá
    nhom = defaultdict(list)
    for (so,) in con.execute('SELECT id FROM tickets WHERE opened_at >= ? ORDER BY id', (tu,)):
        if so not in da_xem:
            nhom[loai_ca(so)].append(so)
    con.close()
    r, lay = random.Random(30), defaultdict(list)
    while sum(map(len, lay.values())) < tong:
        for ten, ds in nhom.items():
            if ds and sum(map(len, lay.values())) < tong:
                lay[ten].append(ds.pop(r.randrange(len(ds))))
    return nhom, lay

if __name__ == '__main__':
    nhom, lay = chon()
    tong = sum(len(nhom[t]) + len(lay[t]) for t in lay)
    print(f'{tong} phiếu của bốn ngày cuối tháng 11, chọn 30:')
    for ten, ds in sorted(lay.items(), key=lambda x: -len(nhom[x[0]]) - len(x[1])):
        n = len(nhom[ten]) + len(ds)
        vang = (1 - n / tong) ** 30
        print(f'  {n:3} phiếu  {ten:42} chọn {len(ds)}: {" ".join(map(str, sorted(ds)[:4]))}   bốc ngẫu nhiên thì vắng mặt {vang * 100:.0f}%')
