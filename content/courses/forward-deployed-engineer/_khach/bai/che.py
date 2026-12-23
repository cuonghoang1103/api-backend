import hashlib, hmac, os, re, sys
from shop_that import so_sach

if not os.environ.get('CHE_BI_MAT'):
    sys.exit('Chưa đặt CHE_BI_MAT. Không có khoá thì ai cũng dò ngược được bí danh.')
BI_MAT = os.environ['CHE_BI_MAT'].encode()   # để ngoài code, không commit

def bi_danh(loai, gia_tri):
    """Cùng một giá trị luôn ra cùng một bí danh. Người không có BI_MAT thì không dò ngược được."""
    return f'{loai}_' + hmac.new(BI_MAT, gia_tri.encode(), hashlib.sha256).hexdigest()[:10]

def che(chu):
    """Thay số điện thoại và mã đơn trong lời nhắn bằng bí danh."""
    chu = re.sub(r'(?:\+?84|0)(?:[\s.-]?\d){9}', lambda m: bi_danh('SDT', so_sach(m[0])), chu)
    return re.sub(r'CT[\s-]?\d{6}', lambda m: bi_danh('DON', re.sub(r'\D', '', m[0])), chu, flags=re.IGNORECASE)

if __name__ == '__main__':
    for cau in ('Đơn CT118007 giao cho chị Hoa 0900 000 763 chưa em?', 'ct118007 khách báo gọi +84900000763', 'chị Hoa số 12 đường Lê Lợi đổi giờ'):
        print(che(cau))
