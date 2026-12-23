"""Bản dùng thật của mot_ngay.py: bảng nhãn 2 và lời hỏi bản 3, đúng như cửa ở Chương 7 đã cho lên."""
import json, os, sqlite3, sys
from datetime import date
import kho_duyet as kho
from bo_nhap import soan
from do_nhan import luat_2
from han_muc import HetTien
from kiem_them import kiem
from mo_hinh import MODEL, ChuaCo, SaiKhoa, TamThoi, TuChoi, hoi
from phan_loai import doc_nhan, he_thong
from ra_ngoai import che
from su_that import cua_phieu
from trang_duyet import DAU

def xep(loi_nhan, khach):
    nhan = luat_2(loi_nhan)
    if nhan != 'KHAC':
        return nhan, 'luật'
    return doc_nhan(hoi(he_thong('nhan-7b.csv'), che(loi_nhan, [khach])[0], MODEL)['chu'])[0], 'mô hình'

def soan_ngay(ngay, ban='3', bo_qua=()):
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    phieu = con.execute('SELECT id, opened_at, channel, sender, body FROM tickets WHERE opened_at LIKE ? ORDER BY opened_at', (ngay + '%',)).fetchall()
    con.close()
    for so, luc, kenh, khach, loi_nhan in phieu:
        if so in bo_qua:
            continue
        o = {'so': so, 'luc': luc, 'kenh': kenh, 'khach': khach, 'loi_nhan': loi_nhan, 'nhap': None, 'luu_y': [], 'su_that': cua_phieu(so)[1]}
        try:
            o['nhan'], o['ai_xep'] = xep(loi_nhan, khach)
            if o['nhan'] != 'DON_O_DAU':
                o['luu_y'] = ['không soạn nháp cho loại này']
            elif 'loi' in o['su_that']:
                o['luu_y'] = [o['su_that']['loi']]
            else:
                o['nhap'] = soan(ban, loi_nhan, o['su_that'], khach) or None
                o['luu_y'] = kiem(o['nhap'], o['su_that']) if o['nhap'] else ['mô hình trả lời sai dạng']
        except (ChuaCo, HetTien, SaiKhoa, TamThoi, TuChoi) as loi:      # vì lý do gì thì phiếu vẫn phải tới tay nhân viên
            o = {'nhan': 'KHONG_RO', 'ai_xep': 'chưa ai', **o, 'luu_y': [f'không hỏi được mô hình: {loi}']}
        yield o

def luu(ngay, ds):
    with open(f'nhap-{ngay}.json.tam', 'w', encoding='utf-8') as f:
        json.dump(ds, f, ensure_ascii=False, indent=1)
    os.replace(f'nhap-{ngay}.json.tam', f'nhap-{ngay}.json')

if __name__ == '__main__':
    if 'them' in sys.argv:                                # dùng thật, năm phút một lần: chỉ soạn phiếu mới, rồi đưa thẳng vào trang đang mở
        ngay, cu = str(date.fromtimestamp(DAU)), []
        if os.path.exists(f'nhap-{ngay}.json'):
            with open(f'nhap-{ngay}.json', encoding='utf-8') as f:
                cu = json.load(f)
        moi = list(soan_ngay(ngay, bo_qua={o['so'] for o in cu}))
        luu(ngay, cu + moi)
        con = kho.mo()
        kho.nap(con, f'nhap-{ngay}.json')
        con.close()
        sys.exit(print(f"{ngay}: thêm {len(moi)} phiếu, {sum(o['nhap'] is not None for o in moi)} câu nháp"))
    ngay = sys.argv[1] if len(sys.argv) > 1 else '2026-11-24'
    ds = list(soan_ngay(ngay))
    luu(ngay, ds)
    print(f"{ngay}: {len(ds)} phiếu, {sum(o['nhap'] is not None for o in ds)} câu nháp")
