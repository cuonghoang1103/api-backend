"""Hai lần sửa của Chương 8, làm trên bản sao: 1.0 là mã Chương 6–7, 1.1 thêm bậc thang và sửa nhật ký, 1.2 đặt giờ Việt Nam."""
SUA = {
    '1.1': {'kho_duyet.py': [
        ("from kiem_them import kiem\n", "from bac_thang import duoc_thay\nfrom kiem_them import kiem\n"),
        ("    co_nhap = p['nhap'] and tro_ly_bat(con)\n", "    co_nhap = p['nhap'] and tro_ly_bat(con) and duoc_thay(nguoi['ten'])\n"),
        ("    y_nguyen = cau == (p['nhap'] or '').strip()\n", "    mo_ra = con.execute(\"SELECT chi_tiet FROM nhat_ky WHERE so = ? AND ai = ? AND viec = 'mở' ORDER BY id DESC LIMIT 1\", (so, nguoi['ten'])).fetchone()\n    nhap = p['nhap'] if json.loads(mo_ra[0])['co_nhap'] else None          # chỉ ghi câu nháp mà người này đã thật sự thấy\n    y_nguyen = cau == (nhap or '').strip()\n"),
        ("cau=cau, nhap=p['nhap'], su_that=st", "cau=cau, nhap=nhap, su_that=st"),
    ]},
    '1.2': {f: [(dau, 'import dong_ho                                             # phải là dòng import đầu tiên\n' + dau)] for f, dau in (
        ('trang_duyet.py', 'import json, os, sys, time\n'), ('soan_ngay.py', 'import json, os, sqlite3, sys\n'), ('giam_sat.py', 'import json, os, sqlite3, sys, tempfile, time\n'), ('don_dem.py', 'import glob, os, re, sys, time\n'))},
}

def sua(thu_muc, ban):
    for tep, ds in SUA[ban].items():
        with open(f'{thu_muc}/{tep}', encoding='utf-8') as f: chu = f.read()
        for cu, moi in ds:
            assert chu.count(cu) == 1, (ban, tep, cu, chu.count(cu)); chu = chu.replace(cu, moi)
        with open(f'{thu_muc}/{tep}', 'w', encoding='utf-8') as f: f.write(chu)
