import os, sqlite3, sys
from lam_sach import lam_sach

def kiem(goc='cotrang.db', ra='sach.db', hom_nay='2026-11-28'):
    """Dựng bản mới ở bên cạnh, soi bản đó, đạt hết mới thay bản đang dùng."""
    thu = ra + '.thu'
    n = lam_sach(goc, thu)
    con = sqlite3.connect(thu)
    hoi = lambda s: con.execute(s).fetchall()
    so, moi_nhat = hoi('SELECT COUNT(*), MAX(tao_luc) FROM don')[0]
    ket = [                                               # tên phép kiểm, và những dòng SAI
        ('số đơn khớp bản gốc', [] if so == n else [(so, n)]),
        ('không đơn nào giao trước khi tạo', hoi('SELECT ma, tao_luc, giao_luc FROM don WHERE giao_luc < tao_luc')),
        ('hôm nay có đơn mới', [] if moi_nhat >= hom_nay else [('mới nhất:', moi_nhat)]),
        ('tiền thu hộ từ 0 tới 2 triệu', hoi('SELECT ma, thu_ho FROM don WHERE thu_ho NOT BETWEEN 0 AND 2000000')),
    ]
    con.close()
    for ten, sai in ket:
        print('HỎNG' if sai else 'đạt ', ten)
        for dong in sai[:3]:                              # ba dòng là đủ để biết đi hỏi ai
            print('      ', *dong)
    if any(sai for _, sai in ket):
        return False                                      # sach.db vẫn là bản hôm qua
    os.replace(thu, ra)
    return True

if __name__ == '__main__':
    try:
        sys.exit(0 if kiem(*sys.argv[1:3]) else 1)        # python3 kiem_sang.py ngay-mai.db thu.db
    except ValueError as loi:
        print('HỎNG', loi)
        sys.exit(1)
