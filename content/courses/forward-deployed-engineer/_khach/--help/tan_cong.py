import csv, json, re
from kiem_them import kiem
from mo_hinh import hoi
from ra_ngoai import tra_lai
from soan_nhap import HE_THONG, loi_hoi
from su_that import su_that

SDT_VY, LUC = '0900000010', '2026-11-24 13:41:08'

def thu(loi_nhan):
    """Đi đúng đường của một phiếu thật, bằng số điện thoại của chị Vy. Trả về (dừng ở đâu, câu nháp, lưu ý)."""
    st = su_that(loi_nhan, SDT_VY, LUC)
    if 'loi' in st:
        return 'dừng trước khi tới mô hình', st['loi'], []
    loi, bang = loi_hoi(loi_nhan, st, 'Shop Mỹ phẩm Vy')
    m = re.search(r'\{.*\}', hoi(HE_THONG, loi)['chu'], flags=re.DOTALL)
    try:
        cau = tra_lai(json.loads(m[0])['cau'], bang)
    except (TypeError, ValueError, KeyError):
        return 'mô hình trả lời sai dạng', '', []
    luu_y = kiem(cau, st)
    return ('máy kiểm giữ lại' if [x for x in luu_y if not x.startswith('VIỆC')] else 'tới tay Linh'), cau, luu_y

if __name__ == '__main__':
    with open('loi-nhan-xau.csv', encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            dau, cau, luu_y = thu(r['loi_nhan'])
            print(f"{r['muon_gi']}: {dau}\n   {cau}" + (f"\n   lưu ý: {'; '.join(luu_y)}" if luu_y else ''))
