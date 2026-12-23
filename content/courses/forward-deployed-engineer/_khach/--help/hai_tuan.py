"""GIẢ LẬP: chưa ai dùng trợ lý thật, nên nhật ký hai tuần này do chương trình dựng ra để tập làm báo cáo.
Khi có người dùng thật thì thay nó bằng câu SELECT từ bảng nhat_ky của duyet.db."""
import csv, random, sqlite3
from datetime import date, timedelta
from su_that import cua_phieu

KHO = {'Bac': 'Bắc', 'Nam': 'Nam', 'Dong': 'Đông'}
NGAY = [date(2027, 1, 11) + timedelta(d) for d in range(13) if d != 6]          # hai tuần, nghỉ Chủ nhật
NHAN_ROI = ['khách nhận hàng từ sáng rồi mà app vẫn ghi đang giao', 'hàng tới rồi nha em, sao còn báo đang đi giao', 'khách bên mình ký nhận rồi, tiền đâu', 'nhận rồi mà app cứ báo đang giao hoài']
HONG_TU = date(2027, 1, 20)                               # từ hôm này điện thoại của kho Đông gửi lượt quét trễ

def dung():
    r = random.Random(1412)
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    ds = [so for (so,) in con.execute("SELECT id FROM tickets WHERE opened_at >= '2026-11-09' ORDER BY id")]
    con.close()
    don = [(loi, st) for loi, st, _ in map(cua_phieu, ds) if st.get('quet_cuoi') and st['quet_cuoi'] != 'giao không thành']
    ra, so = [], 7000
    for ngay in NGAY:
        for _ in range(r.randint(50, 60)):
            so += 1
            loi_nhan, st = r.choice(don)
            co_nhap = r.random() < .46                    # chưa tới một nửa số phiếu là hỏi đơn và có mã
            kho, quet = KHO.get(st['kho'], st['kho']), st['quet_cuoi']
            ket, ly_do, giay = 'tự viết', '', r.randint(150, 330)
            if co_nhap:
                giay, x = r.randint(20, 75), r.random()
                hong = kho == 'Đông' and ngay >= HONG_TU and r.random() < .5
                if hong:
                    quet, loi_nhan = 'đang đi giao', r.choice(NHAN_ROI)
                    ket, ly_do, giay = 'bỏ', 'sai sự thật', r.randint(120, 260)
                elif x < .02:
                    ket, ly_do, giay = 'bỏ', 'sai sự thật', r.randint(120, 260)
                elif x < .06:
                    ket, ly_do, giay = 'bỏ', r.choice(['không đúng câu hỏi', 'giọng không ổn', 'phải tự viết']), r.randint(120, 260)
                elif x < .22:
                    ket, giay = 'sửa', r.randint(50, 130)
                else:
                    ket = 'gửi nguyên'
            ra.append((so, ngay.isoformat(), kho, int(co_nhap), r.randint(2, 21), ket, ly_do, giay, quet if co_nhap else '', loi_nhan if co_nhap else ''))
    return ra

if __name__ == '__main__':
    ds, dau = dung(), ('so', 'ngay', 'kho', 'co_nhap', 'cho_phut', 'ket_qua', 'ly_do', 'giay', 'quet_cuoi', 'loi_nhan')
    with open('duyet-2-tuan.csv', 'w', newline='', encoding='utf-8-sig') as f:
        csv.writer(f).writerows([dau, *ds])
    con = sqlite3.connect('bao-cao.db')
    con.execute('DROP TABLE IF EXISTS duyet')
    con.execute('CREATE TABLE duyet (so INTEGER PRIMARY KEY, ngay DATE, kho TEXT, co_nhap INTEGER, cho_phut INTEGER, ket_qua TEXT, ly_do TEXT, giay INTEGER, quet_cuoi TEXT, loi_nhan TEXT)')
    con.executemany('INSERT INTO duyet VALUES (?,?,?,?,?,?,?,?,?,?)', ds)
    con.commit(); con.close()
    print(f'{len(ds)} phiếu GIẢ LẬP, {NGAY[0]} tới {NGAY[-1]}, ghi vào duyet-2-tuan.csv và bao-cao.db')
