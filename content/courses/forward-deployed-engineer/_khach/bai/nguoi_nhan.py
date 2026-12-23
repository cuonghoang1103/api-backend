import csv, sqlite3
from collections import Counter
from bo_mau import doc
from thong_ke import kappa, pt

def hai_nguoi():
    """[(số phiếu, chị Hạnh, chị Mai, lời nhắn)]: 80 phiếu mà hai người cùng gán nhãn, không nhìn bài nhau."""
    hanh = {so: (nhan, chu) for so, nhan, _, chu, _ in doc('sua')}
    with open('nhan-mai.csv', encoding='utf-8-sig') as f:
        return [(int(r['id']), hanh[int(r['id'])][0], r['nhan'], hanh[int(r['id'])][1]) for r in csv.DictReader(f)]

if __name__ == '__main__':
    ds = hai_nguoi()
    a, b = [x[1] for x in ds], [x[2] for x in ds]
    print(f'{len(ds)} phiếu, giống nhau {sum(x == y for x, y in zip(a, b))}, tức {pt(sum(x == y for x, y in zip(a, b)) / len(ds))}; kappa {kappa(a, b):.2f}')
    for (h, m), n in Counter((x, y) for x, y in zip(a, b) if x != y).most_common():
        vd = next(chu for _, x, y, chu in ds if (x, y) == (h, m))
        print(f'  {n:2} phiếu  Hạnh {h}, Mai {m}: "{vd}"')
