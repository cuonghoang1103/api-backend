"""Hồ sơ bàn giao có thật sự giao được chưa?   python3 ban_giao.py ban-giao.csv viec-con-mo.csv"""
import csv, os, sys
from datetime import date
from so_quyen import doc_so, soat

NGAY_CUOI = date(2027, 1, 26)
KHONG_PHAI_NGUOI = {'IT', 'cả nhóm', 'kỹ thuật', 'CSKH', 'công ty', 'quản lý', ''}

def soat_giu(ds):
    for r in ds:
        ten, giu, thay = r['thu'], r['ai_giu'], r['nguoi_thay']
        if 'bạn' in (giu, thay):
            yield f"{ten}: còn ghi tên bạn, mà từ 27/1 bạn không còn ở đây"
        if giu in KHONG_PHAI_NGUOI:
            yield f'{ten}: "{giu}" không phải tên một người'
        if thay in KHONG_PHAI_NGUOI or thay == giu:
            yield f'{ten}: {giu} nghỉ ốm thì ai làm?'
        if not os.path.exists(r['xem_o_dau']):
            yield f"{ten}: không có tệp {r['xem_o_dau']}"
        if not r['thu_lan_cuoi']:
            yield f'{ten}: chưa ai làm thử'
        elif r['ai_thu'] != giu:
            yield f"{ten}: {r['ai_thu'] or 'không rõ ai'} đã thử, còn {giu} thì chưa"
        elif (NGAY_CUOI - date.fromisoformat(r['thu_lan_cuoi'])).days > 7:
            yield f"{ten}: thử lần cuối ngày {r['thu_lan_cuoi']}, cũ quá một tuần"

def soat_mo(ds):
    for r in ds:
        if not (r['ai_lam'] and r['truoc_ngay'] and r['neu_khong_lam_thi']):
            yield f"{r['viec']}: thiếu người, ngày, hoặc hậu quả"

def doc(tep):
    with open(tep, encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

if __name__ == '__main__':
    giu, mo = doc(sys.argv[1] if len(sys.argv) > 1 else 'ban-giao.csv'), doc(sys.argv[2] if len(sys.argv) > 2 else 'viec-con-mo.csv')
    sai = list(soat_giu(giu)) + list(soat_mo(mo))
    print(f'{len(giu)} việc có người giữ, {len(mo)} việc còn mở')
    for x in sai:
        print('  CHƯA', x)
    con_quyen = [r['thu'] for r in doc_so() if r['ai_giu'] == 'bạn']
    print(f"Quyền phải trả ngày {NGAY_CUOI:%d/%m}: {', '.join(con_quyen)}")
    print('Giao được.' if not sai else f'{len(sai)} chỗ phải sửa trước buổi bàn giao.')
    sys.exit(1 if sai else 0)
