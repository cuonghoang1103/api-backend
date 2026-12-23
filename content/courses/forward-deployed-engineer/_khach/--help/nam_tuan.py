"""GIẢ LẬP: nhật ký năm tuần sau khi bạn rời đi, ghi vào đúng các bảng của duyet.db. Có giấu ba chuyện để bạn tìm."""
import json, os, random
from datetime import date, datetime, timedelta
import kho_duyet as kho

NGHI = {date(2027, 2, 4) + timedelta(d) for d in range(7)}                       # nghỉ Tết 4 tới 10/2
NGAY = [d for d in (date(2027, 1, 25) + timedelta(i) for i in range(34)) if d.weekday() < 6 and d not in NGHI]
TUAN = [(date(2027, 1, 25), 60, .03), (date(2027, 2, 1), 78, .04), (date(2027, 2, 11), 44, .05), (date(2027, 2, 15), 52, .17), (date(2027, 2, 22), 55, .33)]      # từ ngày, phiếu mỗi ngày, tỷ lệ gửi mà không đọc
NGUOI = ['Linh', 'Phúc', 'Mai', 'Ngân']

def dung(tep='nam-tuan.db'):
    if os.path.exists(tep):
        os.remove(tep)
    r, con, so = random.Random(2701), kho.mo(tep), 8000
    con.execute('BEGIN')

    def phieu(luc, khach, tuan, ma):
        """Một phiếu, từ lúc tới cho tới lúc được trả lời. Trả về giờ gửi, và khách có phải hỏi lại không."""
        nonlocal so
        so += 1
        trua = 11.5 <= luc.hour + luc.minute / 60 < 13.5
        cho = r.uniform(2, 20)
        if trua and tuan >= 2:                            # sau Tết không ai xếp lịch trực trưa nữa
            cho = (luc.replace(hour=13, minute=30) - luc).seconds / 60 + r.uniform(1, 25)
        co_nhap, ai = bool(ma) and r.random() < .8, r.choice(NGUOI)
        mo, sai, bo_vi, y_nguyen, giay = luc + timedelta(minutes=cho), r.random() < .04, None, False, r.uniform(150, 330)
        khong_doc = co_nhap and r.random() < TUAN[tuan][2]
        if khong_doc:
            y_nguyen, giay = True, r.uniform(1.5, 6)
        elif co_nhap:
            y_nguyen, giay = not sai and r.random() < .78, r.uniform(15, 75)
            bo_vi = 1 if sai else None
        gui = mo + timedelta(seconds=giay)
        con.execute("INSERT INTO phieu (so, luc, khach, trang_thai, su_that, luu_y) VALUES (?,?,?,'xong',?,'[]')", (so, luc.isoformat(' ')[:19], khach, json.dumps({'ma': ma} if ma else {})))
        kho.ghi(con, mo.timestamp(), so, ai, 'mở', co_nhap=co_nhap)
        kho.ghi(con, gui.timestamp(), so, ai, 'gửi', nhap='…' if co_nhap else None, y_nguyen=y_nguyen, bo_vi=bo_vi)
        return gui, r.random() < (.75 if khong_doc and sai else .22 if khong_doc else .16 if cho > 30 else .04)

    for ngay in NGAY:
        tuan = max(i for i, t in enumerate(TUAN) if t[0] <= ngay)
        for i in range(round(TUAN[tuan][1] * r.uniform(.9, 1.1))):
            luc, khach = datetime(ngay.year, ngay.month, ngay.day, 8) + timedelta(minutes=r.uniform(0, 550)), f'Shop {ngay:%d%m}-{i}'
            ma = f'CT{int(ngay.strftime("%j")) * 1000 + 200000 + i}' if r.random() < .57 else None      # chừng 43 trên 100 lời nhắn không có mã
            gui, hoi_lai = phieu(luc, khach, tuan, ma)
            if hoi_lai and gui.hour < 17:
                phieu(gui + timedelta(minutes=r.uniform(20, 60)), khach, tuan, ma)
    con.execute('COMMIT')
    con.close()
    return so - 8000

if __name__ == '__main__':
    print(f'{dung()} phiếu GIẢ LẬP, {NGAY[0]} tới {NGAY[-1]}, ghi vào nam-tuan.db')
