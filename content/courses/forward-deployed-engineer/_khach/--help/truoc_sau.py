"""Trước và sau, trên một trang. "Trước" đọc từ CSDL tháng Mười Một, "sau" đọc từ nhật ký; cả hai cùng một cách đếm."""
import sqlite3, sys
from collections import defaultdict
from datetime import date, datetime, timedelta
from co_dung import luot, pct, tb

MO_CUA = 8                                                # giờ mở cửa: chỉ đếm phiếu tới từ 8:00 tới 17:30, vì nhật ký chỉ có chừng đó

def truoc():
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    ds = [(datetime.fromisoformat(a), b and s == 'CLOSED' and datetime.fromisoformat(b), k) for a, b, k, s in con.execute('SELECT opened_at, first_reply_at, order_code, status FROM tickets')]
    con.close()
    sau = defaultdict(list)
    for toi, _, ma in ds:
        sau[ma].append(toi)
    ds = [x for x in ds if MO_CUA <= x[0].hour + x[0].minute / 60 < 17.5]
    return {'phieu': len(ds), 'ngay': len({x[0].date() for x in ds}), 'cho': [(b - a).seconds / 60 for a, b, _ in ds if b],
            'hoi_lai': [bool(ma) and any(timedelta(0) < a - x < timedelta(hours=6) for x in sau[ma]) for a, _, ma in ds]}

def sau(tep, tu):
    ds = [x for x in luot(tep) if x['ngay'] >= tu and x['gio'] < 17.5]
    nhap = [x for x in ds if x['nhap']]
    return {'phieu': len(ds), 'ngay': len({x['ngay'] for x in ds}), 'cho': [x['cho'] for x in ds], 'hoi_lai': [x['hoi_lai'] for x in ds],
            'nguyen': pct([x['nguyen'] for x in nhap]), 'nhin': pct([x['nguyen'] and not x['voi'] for x in nhap])}

if __name__ == '__main__':
    tep, tu = (sys.argv[1:] + ['nam-tuan.db', '2027-02-15'][len(sys.argv) - 1:])[:2]
    a, b = truoc(), sau(tep, date.fromisoformat(tu))
    giua = lambda ds: sorted(ds)[len(ds) // 2]
    print(f"{'':34}{'tháng 11/2026':>15}{'từ ' + tu[8:] + '/' + tu[5:7]:>12}{'mục tiêu':>12}")
    for ten, x, y, muc in (('phiếu mỗi ngày', a['phieu'] / a['ngay'], b['phieu'] / b['ngay'], ''), ('phút chờ, trung bình', tb(a['cho']), tb(b['cho']), '15'), ('phút chờ, phiếu đứng giữa', giua(a['cho']), giua(b['cho']), ''),
                           ('hỏi lại trong 6 giờ, trên 100', 100 * tb(a['hoi_lai']), 100 * tb(b['hoi_lai']), 'không tăng'), ('câu nháp gửi nguyên, trên 100', None, b['nguyen'], '70'), ('  trong đó nhìn từ 8 giây trở lên', None, b['nhin'], '')):
        print(f"{ten:34}{'—' if x is None else f'{x:.1f}':>15}{y:>12.1f}{muc:>12}")
    print(f"đếm trên {a['phieu']} và {b['phieu']} phiếu, tới trong khoảng 8:00 tới 17:30")
