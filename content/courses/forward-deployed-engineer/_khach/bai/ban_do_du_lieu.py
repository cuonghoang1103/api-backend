"""Dữ liệu của khách đang nằm ở những đâu, và ai xoá, bao giờ?   python3 ban_do_du_lieu.py /opt/tro-ly [thư mục khác…]"""
import fnmatch, os, re, sys, time, zipfile
from ra_ngoai import MAU

AI_XOA = [                                                # mẫu tên, ai xoá, bao giờ. Không khớp dòng nào: chưa ai nhận
    ('*/du-lieu/duyet.db', 'don-dem, mỗi tối', 'quá 90 ngày'), ('*/du-lieu/nhap-*.json', 'don-dem, mỗi tối', 'quá 90 ngày'), ('*/du-lieu/duyet-hong-*', 'don-dem, mỗi tối', 'quá 90 ngày'),
    ('*/du-lieu/sach.db', 'nap, năm phút một lần', 'dựng lại theo bản gốc'), ('*/sao-luu/duyet-*.db', 'sao-luu', 'giữ 14 bản, chừng một tuần'),
]

def dem(duong):
    with open(duong, 'rb') as f:
        du = f.read()
    if zipfile.is_zipfile(duong):
        with zipfile.ZipFile(duong) as z:
            du = b'\n'.join(z.read(t) for t in z.namelist())
    chu = du.decode('utf-8', 'ignore')
    return [len(set(re.findall(mau, chu))) for _, mau in MAU]

def di(goc):
    for thu_muc, _, ds in os.walk(goc):
        for ten in sorted(ds):
            duong = os.path.join(thu_muc, ten)
            if '/chay/' in duong.replace(os.sep, '/'):   # chương trình, đã soi lúc đóng gói
                continue
            don, sdt = dem(duong)
            if don >= 3 or sdt >= 3:
                ai = next((x[1:] for x in AI_XOA if fnmatch.fnmatch(duong.replace(os.sep, '/'), x[0])), None)
                yield os.path.relpath(duong, goc), don, sdt, ai

if __name__ == '__main__':
    trong = 0
    for goc in sys.argv[1:]:
        print(f'{goc}\n  {"tệp":36}{"mã đơn":>7}{"số ĐT":>7}  ai xoá, bao giờ')
        for ten, don, sdt, ai in di(goc):
            trong += ai is None
            print(f"  {ten:36}{don:7}{sdt:7}  {', '.join(ai) if ai else 'CHƯA AI NHẬN'}")
    print(f'{trong} chỗ có dữ liệu mà chưa ai nhận việc xoá')
