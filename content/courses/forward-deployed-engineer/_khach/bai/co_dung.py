"""Có ai dùng thật không? Đọc nhật ký của trang, in con số theo tuần, không in tên ai.
    python3 co_dung.py nam-tuan.db            ở chỗ khách: python3 co_dung.py duyet.db, chị Hạnh chạy, bạn ngồi cạnh"""
import json, sqlite3, sys
from collections import defaultdict
from datetime import datetime, timedelta

DOC = 8                                                   # giây: đọc 30 chữ mất chừng 7, 8 giây. GIẢ ĐỊNH, hãy tự bấm giờ một lần
KHUNG = (('8:00–11:30', 0, 11.5), ('11:30–13:30', 11.5, 13.5), ('13:30–18:00', 13.5, 24))

def luot(tep):
    """Mỗi phiếu đã gửi: tuần, giờ tới, phút chờ, có câu nháp không, gửi nguyên không, nhìn bao nhiêu giây, khách có hỏi lại về đúng đơn đó không."""
    con = sqlite3.connect(f'file:{tep}?mode=ro', uri=True)
    phieu = {so: (datetime.fromisoformat(luc), json.loads(st).get('ma')) for so, luc, st in con.execute('SELECT so, luc, su_that FROM phieu')}
    mo, sau, ra = {}, defaultdict(list), []
    for luc, ma in phieu.values():
        sau[ma].append(luc)
    for luc, so, ai, viec, ct in con.execute("SELECT luc, so, ai, viec, chi_tiet FROM nhat_ky WHERE viec IN ('mở', 'gửi') ORDER BY id"):
        o = json.loads(ct)
        if viec == 'mở':
            mo[so] = luc, ai, o['co_nhap']
        elif so in phieu and so in mo:
            (toi, ma), (luc_mo, nguoi, co_nhap) = phieu[so], mo[so]
            ra.append({'ngay': toi.date(), 'tuan': toi.date() - timedelta(days=toi.weekday()), 'gio': toi.hour + toi.minute / 60, 'ai': nguoi, 'cho': (luc - toi.timestamp()) / 60, 'nhap': co_nhap,
                       'nguyen': co_nhap and o['y_nguyen'], 'voi': co_nhap and o['y_nguyen'] and luc - luc_mo < DOC, 'sai': o['bo_vi'] == 1,
                       'hoi_lai': bool(ma) and any(timedelta(0) < toi - x < timedelta(hours=6) for x in sau[ma])})      # đếm như bài 1.5
    con.close()
    return ra

tb = lambda ds: sum(ds) / len(ds) if ds else 0
pct = lambda ds: round(100 * tb(ds))

def theo_tuan(ds):
    nhom = defaultdict(list)
    for x in ds:
        nhom[x['tuan']].append(x)
    for t in sorted(nhom):
        n = nhom[t]
        co = [x for x in n if x['nhap']]
        moi_ngay = [len({x['ai'] for x in n if x['ngay'] == d}) for d in {x['ngay'] for x in n}]
        yield t, len(n), len(co), tb([x['cho'] for x in n]), min(moi_ngay), pct([x['nguyen'] for x in co]), pct([x['sai'] for x in co]), pct([x['voi'] for x in co]), pct([x['hoi_lai'] for x in n])

if __name__ == '__main__':
    ds = luot(sys.argv[1] if len(sys.argv) > 1 else 'nam-tuan.db')
    print('tuần từ   phiếu  câu nháp  phút chờ  ít nhất mấy người mở   gửi nguyên  bỏ vì sai  gửi dưới 8 giây  hỏi lại')
    for t, n, nhap, cho, nguoi, nguyen, sai, voi, lai in theo_tuan(ds):
        print(f'{t:%d/%m}  {n:7}  {nhap:8}  {cho:8.1f}  {nguoi:12}         {nguyen:9}%  {sai:8}%  {voi:13}%  {lai:7}%')
    print('\nphút chờ theo giờ khách nhắn')
    print('tuần từ   ' + '  '.join(f'{k[0]:>12}' for k in KHUNG))
    for t in sorted({x['tuan'] for x in ds}):
        print(f'{t:%d/%m}     ' + '  '.join(f"{tb([x['cho'] for x in ds if x['tuan'] == t and a <= x['gio'] < b]):12.1f}" for _, a, b in KHUNG))
