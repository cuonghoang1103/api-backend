import sqlite3, sys
from doi_chieu import doi_chieu
from hang_doi import lam_het, lam_mot, mo, them
from ke_toan import moi_phieu

DON = """SELECT ma, thu_ho, substr(giao_luc, 1, 10) FROM don WHERE kho = 'Nam' AND trang_thai = 'DA_GIAO' AND thu_ho > 0
         AND giao_luc >= '2026-11-19' AND giao_luc < '2026-11-21' ORDER BY ma"""

def dong_bo(dung_sau=None):
    """Đưa đơn vào hàng đợi rồi làm cho hết. dung_sau: giả vờ máy mình tắt sau chừng đó lượt."""
    con = sqlite3.connect('file:sach.db?mode=ro', uri=True)
    don = con.execute(DON).fetchall()
    con.close()
    viec = mo('dong-bo.db')
    viec.execute("UPDATE viec SET trang_thai = 'cho' WHERE trang_thai = 'dang'")     # việc đang dở khi máy tắt
    for d in don:
        them(viec, *d)
    if dung_sau:
        for _ in range(dung_sau):
            lam_mot(viec, toi_da=6)
    elif not lam_het(viec, toi_da=6):
        viec.close()
        sys.exit('Phần mềm kế toán không trả lời. Chưa làm hết, chạy lại sau. Chưa so được hai bên.')
    ket = dict(viec.execute('SELECT trang_thai, COUNT(*) FROM viec GROUP BY 1'))
    viec.close()
    return don, ket

if __name__ == '__main__':
    print('máy tắt giữa chừng:', dong_bo(dung_sau=50)[1])
    don, ket = dong_bo()
    print('bật lại, làm nốt:  ', ket)
    so = [(p['maDon'], int(p['soTien'])) for p in moi_phieu()]
    for ten, ds in doi_chieu({ma: tien for ma, tien, _ in don}, so).items():
        print(f'{ten:32} {len(ds):4}')
