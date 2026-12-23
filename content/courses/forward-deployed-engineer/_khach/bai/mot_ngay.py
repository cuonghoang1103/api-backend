import json, sqlite3, sys
from collections import Counter
from han_muc import HetTien
from kiem_them import kiem
from mo_hinh import ChuaCo, SaiKhoa, TamThoi, TuChoi
from phan_loai import phan_loai
from soan_nhap import soan
from su_that import cua_phieu

def mot_ngay(ngay):
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    phieu = con.execute("SELECT id, opened_at, channel, sender, body FROM tickets WHERE opened_at LIKE ? ORDER BY opened_at", (ngay + '%',)).fetchall()
    con.close()
    for so, luc, kenh, khach, loi_nhan in phieu:
        o = {'so': so, 'luc': luc, 'kenh': kenh, 'khach': khach, 'loi_nhan': loi_nhan, 'nhap': None, 'luu_y': []}
        o['su_that'] = cua_phieu(so)[1]
        try:
            o['nhan'], o['ai_xep'], o['ly_do'] = phan_loai(loi_nhan, ten_biet=[khach])
            if o['nhan'] != 'DON_O_DAU':
                o['luu_y'] = ['không soạn nháp cho loại này']
            elif 'loi' in o['su_that']:
                o['luu_y'] = [o['su_that']['loi']]
            else:
                _, st, o['nhap'], loi = soan(so)
                o['luu_y'] = kiem(o['nhap'], st) if o['nhap'] else loi
        except (ChuaCo, HetTien, SaiKhoa, TamThoi, TuChoi) as loi:      # vì lý do gì thì phiếu vẫn phải tới tay nhân viên
            o = {'nhan': 'KHONG_RO', 'ai_xep': 'chưa ai', 'ly_do': '', **o, 'luu_y': [f'không hỏi được mô hình: {loi}']}
        yield o

if __name__ == '__main__':
    ngay = sys.argv[1] if len(sys.argv) > 1 else '2026-11-24'
    ds = list(mot_ngay(ngay))
    with open(f'nhap-{ngay}.json', 'w', encoding='utf-8') as f:
        json.dump(ds, f, ensure_ascii=False, indent=1)
    print(f'{len(ds)} phiếu ngày {ngay}')
    print('ai xếp nhãn: ', dict(Counter(o['ai_xep'] for o in ds)))
    print('nhãn:        ', dict(Counter(o['nhan'] for o in ds).most_common()))
    print('có câu nháp: ', sum(o['nhap'] is not None for o in ds))
    print('không có, vì:', dict(Counter(o['luu_y'][0] for o in ds if o['nhap'] is None).most_common()))
    print('lưu ý trên câu nháp:', dict(Counter(x for o in ds if o['nhap'] for x in o['luu_y']).most_common()))
