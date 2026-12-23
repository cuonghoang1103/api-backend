import re
from soan_nhap import PHIEU, kiem_nhap, soan

def kiem(cau, st):
    """Phép kiểm của bài 5.3, cộng những điều học được khi đọc câu nháp thật."""
    loi = kiem_nhap(cau, st)
    if st['con_moi'] and re.search(r'quá 24 giờ|đã cũ|lâu rồi', cau):
        loi.append('nói lượt quét cũ, trong khi nó còn mới')
    if st['quet_cuoi'] == 'đã giao' and not re.search(r'đã (được )?giao', cau):
        loi.append('không nói rằng hệ thống ghi đơn đã giao')
    if re.search(r'(gọi|liên hệ)( với)? tài xế', cau):
        loi.append('hứa gọi tài xế dù lượt quét còn mới' if st['con_moi'] else 'VIỆC PHẢI LÀM: gọi tài xế trước khi bấm gửi')
    return loi

if __name__ == '__main__':
    for so in PHIEU:
        _, st, cau, _ = soan(so)
        print(so, '; '.join(kiem(cau, st)) or 'đạt')
