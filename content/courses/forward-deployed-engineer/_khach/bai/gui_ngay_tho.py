import sqlite3
from ke_toan import TamThoi, moi_phieu, tao_phieu

DON = """SELECT ma, thu_ho, substr(giao_luc, 1, 10) FROM don WHERE kho = 'Nam' AND trang_thai = 'DA_GIAO' AND thu_ho > 0
         AND giao_luc LIKE '2026-11-19%' ORDER BY ma LIMIT 40"""

def vnd(n):
    return f'{n:,}'.replace(',', '.')

if __name__ == '__main__':
    con = sqlite3.connect('file:sach.db?mode=ro', uri=True)
    don = con.execute(DON).fetchall()
    con.close()
    for ma, tien, ngay in don:
        for lan in range(5):
            try:
                tao_phieu(ma, tien, ngay)
                break
            except TamThoi:
                continue                                 # lỗi thì gửi lại
    trong_may = moi_phieu()
    print('Cần gửi:     ', len(don), 'phiếu,', vnd(sum(d[1] for d in don)), 'đồng')
    print('Kế toán nhận:', len(trong_may), 'phiếu,', vnd(sum(int(p['soTien']) for p in trong_may)), 'đồng')
