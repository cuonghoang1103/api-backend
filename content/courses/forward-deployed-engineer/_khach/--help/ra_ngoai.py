import re
from shop_that import so_sach

MAU = [('DON', r'CT[\s-]?\d{6}'), ('SDT', r'(?:\+?84|0)(?:[\s.-]?\d){9}')]

def che(chu, ten_biet=()):
    """Thay thứ nhận ra người bằng chỗ trống có số. Trả về (chữ được gửi đi, bảng để thay lại; bảng này ở lại máy mình)."""
    bang = {}
    def giu(loai, that):
        khoa = so_sach(that) if loai == 'SDT' else 'CT' + re.sub(r'\D', '', that) if loai == 'DON' else that
        for o, cu in bang.items():
            if cu == khoa:
                return o
        o = f'[{loai}_{sum(k.startswith("[" + loai) for k in bang) + 1}]'
        bang[o] = khoa
        return o
    for ten in sorted(ten_biet, key=len, reverse=True):            # tên shop thì hệ thống biết sẵn
        chu = re.sub(re.escape(ten), lambda m: giu('SHOP', ten), chu, flags=re.IGNORECASE)
    for loai, mau in MAU:
        chu = re.sub(mau, lambda m: giu(loai, m[0]), chu, flags=re.IGNORECASE)
    return chu, bang

def tra_lai(chu, bang):
    for o, that in bang.items():
        chu = chu.replace(o, that)
    return chu

if __name__ == '__main__':
    goc = 'Shop Mỹ phẩm Vy đây, đơn CT119817 giao cho chị Hoa 0900 000 763, ct119817 gọi +84900000763 không được'
    gui, bang = che(goc, ['Shop Mỹ phẩm Vy'])
    print('Gửi đi: ', gui)
    print('Giữ lại:', bang)
    print('Thay lại:', tra_lai('Dạ em kiểm tra đơn [DON_1] cho [SHOP_1] ạ.', bang))
