import sqlite3, time
from gui_ngay_tho import DON, vnd
from ke_toan import TamThoi, moi_phieu, tao_phieu, tim_phieu

def gui(ma, tien, ngay, so_lan=6, nghi=0.05):
    """Gửi đúng một phiếu thu cho đơn này, dù gọi bao nhiêu lần. Trả về số phiếu."""
    dau = f'CT-Trang/{ma}/{ngay}'                        # dấu của mình, nằm trong ô ghi chú
    for lan in range(so_lan):
        try:
            co = tim_phieu(dau)                          # hỏi trước: lần trước có tới nơi không?
            return co[0]['so'] if co else tao_phieu(ma, tien, ngay, dau)
        except TamThoi:
            time.sleep(nghi * 2 ** lan)                  # 0,05 rồi 0,1 rồi 0,2 giây…
    raise TamThoi(f'{ma}: thử {so_lan} lần vẫn chưa được')

if __name__ == '__main__':
    con = sqlite3.connect('file:sach.db?mode=ro', uri=True)
    don = con.execute(DON).fetchall()
    con.close()
    for d in don:
        gui(*d)
    for d in don:                                        # chạy lại cả mẻ, như khi máy khởi động lại giữa chừng
        gui(*d)
    trong_may = moi_phieu()
    print('Cần gửi:     ', len(don), 'phiếu,', vnd(sum(d[1] for d in don)), 'đồng')
    print('Kế toán nhận:', len(trong_may), 'phiếu,', vnd(sum(int(p['soTien']) for p in trong_may)), 'đồng')
