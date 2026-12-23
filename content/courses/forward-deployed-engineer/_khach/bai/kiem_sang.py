import sqlite3, sys
from lam_sach import lam_sach

def kiem(hom_nay='2026-11-28'):
    n = lam_sach()
    con = sqlite3.connect('sach.db')
    mot = lambda s: con.execute(s).fetchone()[0]
    ket = [
        ('số đơn khớp bản gốc', mot('SELECT COUNT(*) FROM don') == n),
        ('không đơn nào giao trước khi tạo', mot('SELECT COUNT(*) FROM don WHERE giao_luc < tao_luc') == 0),
        ('hôm nay có đơn mới', mot('SELECT MAX(tao_luc) FROM don') >= hom_nay),
        ('tiền thu hộ từ 0 tới 2 triệu', mot('SELECT COUNT(*) FROM don WHERE thu_ho NOT BETWEEN 0 AND 2000000') == 0),
    ]
    con.close()
    for ten, dat in ket:
        print('đạt ' if dat else 'HỎNG', ten)
    return all(dat for _, dat in ket)

if __name__ == '__main__':
    try:
        sys.exit(0 if kiem() else 1)
    except ValueError as loi:
        print('HỎNG', loi)
        sys.exit(1)
