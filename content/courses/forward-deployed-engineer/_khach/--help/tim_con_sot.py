"""Ngày cuối: trong máy bạn còn sót dữ liệu nào của khách? python3 tim_con_sot.py <thư mục>"""
import os, re, sys, tempfile
from ra_ngoai import MAU

def soi(goc):
    """Trả về [(tệp, những gì nhận ra được)]. Nhìn vào nội dung, vì tên tệp hay nói dối."""
    for thu_muc, con, ds in os.walk(goc):
        con[:] = sorted(x for x in con if x not in ('.git', 'node_modules'))
        for ten in sorted(ds):
            duong = os.path.join(thu_muc, ten)
            with open(duong, 'rb') as f:
                du = f.read(5_000_000)
            chu = du.decode('utf-8', 'ignore')
            thay = [f'{len(set(re.findall(mau, chu)))} {ten_mau}' for ten_mau, mau in (('mã đơn', MAU[0][1]), ('số điện thoại', MAU[1][1])) if len(set(re.findall(mau, chu))) >= 3]
            if du[:15] == b'SQLite format 3':
                thay.insert(0, 'tệp CSDL')
            if thay:
                yield os.path.relpath(duong, goc), ', '.join(thay)

if __name__ == '__main__':
    if len(sys.argv) > 1:
        ds = list(soi(sys.argv[1]))
    else:                                                # ví dụ: một chiếc máy tính sau tám tuần làm ở chỗ khách
        with tempfile.TemporaryDirectory() as tam:
            for sang, nguon in {'du-an/cotrang.db': 'cotrang.db', 'du-an/kho_duyet.py': 'kho_duyet.py', 'Downloads/thu-1.json': 'nhap-2026-11-24.json', 'Desktop/ghi chú.txt': 'bo-mau.csv', '.Trash/cũ.db': 'sach.db'}.items():
                os.makedirs(os.path.dirname(f'{tam}/{sang}'), exist_ok=True)
                with open(nguon, 'rb') as a, open(f'{tam}/{sang}', 'wb') as b:
                    b.write(a.read())
            ds = list(soi(tam))
    for ten, thay in ds:
        print(f'{ten}: {thay}')
    print(f'{len(ds)} tệp còn dữ liệu của khách')
