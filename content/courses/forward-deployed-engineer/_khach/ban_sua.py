"""Hai lần sửa của Chương 8, làm trên bản sao: 1.0 là mã Chương 6–7, 1.1 thêm bậc thang và sửa nhật ký, 1.2 đặt giờ Việt Nam. 1.3 (Chương 11): từ lạ thì phải đọc, trạng thái nói ra phải là thật, khoá nằm trong tệp."""
SUA = {
    '1.1': {'kho_duyet.py': [
        ("from kiem_them import kiem\n", "from bac_thang import duoc_thay\nfrom kiem_them import kiem\n"),
        ("    co_nhap = p['nhap'] and tro_ly_bat(con)\n", "    co_nhap = p['nhap'] and tro_ly_bat(con) and duoc_thay(nguoi['ten'])\n"),
        ("    y_nguyen = cau == (p['nhap'] or '').strip()\n", "    mo_ra = con.execute(\"SELECT chi_tiet FROM nhat_ky WHERE so = ? AND ai = ? AND viec = 'mở' ORDER BY id DESC LIMIT 1\", (so, nguoi['ten'])).fetchone()\n    nhap = p['nhap'] if json.loads(mo_ra[0])['co_nhap'] else None          # chỉ ghi câu nháp mà người này đã thật sự thấy\n    y_nguyen = cau == (nhap or '').strip()\n"),
        ("cau=cau, nhap=p['nhap'], su_that=st", "cau=cau, nhap=nhap, su_that=st"),
    ]},
    '1.2': {f: [(dau, 'import dong_ho                                             # phải là dòng import đầu tiên\n' + dau)] for f, dau in (
        ('trang_duyet.py', 'import json, os, sys, time\n'), ('soan_ngay.py', 'import json, os, sqlite3, sys\n'), ('giam_sat.py', 'import json, os, sqlite3, sys, tempfile, time\n'), ('don_dem.py', 'import glob, os, re, sys, time\n'))},
    '1.3': {'kiem_them.py': [                                                      # Chương 11: kẻ xấu điều khiển được mô hình thì còn gì đứng giữa
        ("    if re.search(r'(gọi|liên hệ)( với)? tài xế', cau):\n", "    for noi, chu in (('đã giao', r'(?<!chưa )đã (được )?giao'), ('đang đi giao', 'đang đi giao')):\n        if re.search(chu, cau) and st['quet_cuoi'] != noi:\n            loi.append(f'nói \"{noi}\", mà hệ thống ghi: {st[\"quet_cuoi\"] or \"chưa quét\"}')\n    if re.search(r'(gọi|liên hệ)( với)? tài xế', cau):\n"),
    ], 'kho_duyet.py': [
        ("from tra_don import tra_don\n", "from tra_don import tra_don\nfrom tu_quen import la\n"),
        ("    if re.search(r'(gọi|liên hệ)( với)? tài xế', cau) and not da_goi:\n", "    la_nhap = la(nhap or '', p['khach'])\n    tu_la = [x for x in la(cau, p['khach']) if x in la_nhap]          # chỉ soi chữ của máy. Chữ người gõ thêm thì người chịu trách nhiệm\n    if tu_la and not chac:\n        raise Chan(f'Câu nháp có từ chưa từng gặp: {\", \".join(tu_la[:5])}. Đọc lại cả câu, rồi đánh dấu \"Tôi đã xem, vẫn gửi\".')\n    if re.search(r'(gọi|liên hệ)( với)? tài xế', cau) and not da_goi:\n"),
    ], 'mo_hinh.py': [
        ("import hashlib, http.client, json, os, urllib.error, urllib.request\nfrom datetime import date\n", "import hashlib, http.client, json, os, urllib.error, urllib.request\nfrom datetime import date\nimport bi_mat\n"),
        ("'Bearer ' + os.environ['LLM_KHOA'].strip()", "'Bearer ' + bi_mat.doc('llm.txt')"),
    ], 'dong_goi.py': [("MAC_DINH = ['nhan-7.csv',", "MAC_DINH = ['tu-quen.txt', 'nhan-7.csv',")]},
}

def sua(thu_muc, ban):
    for tep, ds in SUA[ban].items():
        with open(f'{thu_muc}/{tep}', encoding='utf-8') as f: chu = f.read()
        for cu, moi in ds:
            assert chu.count(cu) == 1, (ban, tep, cu, chu.count(cu)); chu = chu.replace(cu, moi)
        with open(f'{thu_muc}/{tep}', 'w', encoding='utf-8') as f: f.write(chu)
