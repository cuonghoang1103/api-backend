import re, sys
from collections import Counter
from bo_nhap import bo, soan
from kiem_them import kiem
from thong_ke import khoang, pt

def cham(cau, st, luc, hua_som=False):
    """Chấm bằng luật: rẻ, lần nào cũng như nhau, nói được sai ở đâu. Trả về danh sách lỗi."""
    loi = [x for x in kiem(cau, st) if not x.startswith('VIỆC')]
    if re.search(r'\btrễ|chậm (?!trả lời)|hẹn lại nhiều|hẹn giao nhiều', cau) and luc[:10] <= st['hen']:
        loi.append('nhận là trễ, trong khi chưa quá ngày hẹn')
    if st['quet_cuoi'] and not st['con_moi'] and not re.search(r'(gọi|liên hệ)( với)? tài xế', cau):
        loi.append('lượt quét đã cũ mà không nói sẽ gọi tài xế')
    if hua_som and re.search(r'sớm (được )?(giao|tới|đến|đưa)|sắp tới', cau):          # thêm sau khi NGƯỜI đọc mười câu, bài 7.4
        loi.append('hứa hàng sẽ sớm tới')
    return loi

def cham_ban(ban, tap, hua_som=False):
    """[(số phiếu, lời nhắn, câu nháp, lỗi)]"""
    ra = []
    for so, loi_nhan, st, khach, luc in bo(tap):
        cau = soan(ban, loi_nhan, st, khach)
        ra.append((so, loi_nhan, cau, cham(cau, st, luc, hua_som)))
    return ra

if __name__ == '__main__':
    tap = sys.argv[1] if len(sys.argv) > 1 else 'sua'
    for ban in sys.argv[2:] or ['1', '2', '3']:
        ket = cham_ban(ban, tap)
        dat = sum(not loi for *_, loi in ket)
        thap, cao = khoang(dat, len(ket))
        print(f'bản {ban}, bộ {tap}: {dat}/{len(ket)} câu không lỗi, tức {pt(dat / len(ket))} ({pt(thap)} tới {pt(cao)})')
        for ten, n in Counter(x.split(':')[0] for *_, loi in ket for x in loi).most_common(5):
            print(f'     {n:3}  {ten}')
