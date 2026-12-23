import json, os
from cham_luat import cham
from bac_thang import xet
from soan_ngay import soan_ngay

if __name__ == '__main__':
    tong, sai, hong, nhan_vien = 0, 0, 0, 0
    for ngay in ('2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28'):
        ds = list(soan_ngay(ngay))                          # chỉ ghi ra tệp, không đưa lên màn hình của ai
        nhap = [o for o in ds if o['nhap']]
        loi = [(o['so'], x) for o in nhap for x in cham(o['nhap'], o['su_that'], o['luc'], hua_som=True)]
        kho_hoi = sum('không hỏi được mô hình' in ''.join(o['luu_y']) for o in ds)
        print(f'{ngay}: {len(ds)} phiếu, {len(nhap)} câu nháp, luật chê {len({so for so, _ in loi})}, không hỏi được mô hình {kho_hoi}')
        for so, x in loi:
            print(f'     {so}: {x}')
        tong, sai, hong = tong + len(nhap), sai + len({so for so, _ in loi}), hong + kho_hoi
    print(f'Cộng: {tong} câu nháp, {sai} câu có lỗi →', xet(tong, sai))
