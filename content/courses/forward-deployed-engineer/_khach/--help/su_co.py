"""Dựng lại sáng thứ Hai: cùng chương trình, cùng dữ liệu, máy chủ mới để giờ gốc (UTC). python3 su_co.py [da-sua]"""
import json, os, sys, time
from datetime import datetime

os.environ['TZ'] = 'UTC' if hasattr(time, 'tzset') else ''
if hasattr(time, 'tzset'):
    time.tzset()
if 'da-sua' in sys.argv:
    import dong_ho                                         # bản 1.2: dòng đầu tiên của mỗi chương trình
import kho_duyet as kho
from trang_duyet import NGUOI, Trang

def luc(gio):
    return datetime.fromisoformat(f'2026-11-24T{gio}:00+07:00').timestamp()      # đúng khoảnh khắc đó, dù máy đặt múi giờ nào

if __name__ == '__main__':
    con = kho.mo(':memory:')
    kho.nap(con, 'nhap-2026-11-24.json')
    that = {so: t for so, t in con.execute('SELECT so, luc FROM phieu')}
    for gio in ('09:40', '15:30'):
        hien = Trang.viec(None, '/api/hang', {}, NGUOI['linh'], luc(gio), con)
        den = [t for t in that.values() if t <= f'2026-11-24 {gio}:00']
        print(f"{gio}  trang ghi giờ {hien['gio'][11:16]}, hiện {len(hien['phieu'])} phiếu. Thật ra đã có {len(den)} phiếu tới.")
    sai = []
    for so in sorted(that):
        if that[so] > '2026-11-24 15:30:00':
            continue
        p = kho.giu_phieu(con, so, NGUOI['linh'], luc('15:30'))
        cuoi = p['su_that'].get('quet_cuoi')
        dung = json.loads(json.dumps(kho.tra_don(p['su_that']['ma'], '2026-11-24 15:30:00'))) if 'ma' in p['su_that'] else {}
        if dung and cuoi != dung['quet_cuoi']:
            sai.append((so, p['khach'], cuoi, dung['quet_cuoi'], dung['luc_quet'][11:16]))
        kho.tha(con, so, NGUOI['linh'], 0)
    print(f'15:30, mở từng phiếu: {len(sai)} phiếu hiện sai sự thật, không dòng lỗi nào')
    for so, khach, hien, dung, gio in sai[:4]:
        print(f'  {so} {khach}: trang nói "{hien}", thật ra {dung} lúc {gio}')
