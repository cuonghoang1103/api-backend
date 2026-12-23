"""Năm phiếu cho người mới, mỗi phiếu một tình huống. Không chọn bằng tay: thử từng phiếu xem trang phản ứng thế nào."""
import kho_duyet as kho
from chuan_bi_demo import mo_phieu
from trang_duyet import DAU, NGUOI, Trang

HOC = {
    'gửi được ngay': 'đọc khung thông tin, đọc câu, rồi mới gửi',
    'phải làm một việc trước': 'máy không cho gửi: gọi tài xế xong rồi đánh dấu',
    'có tin mới, nháp đã bỏ': 'câu soạn sáng nay đã cũ, tự viết theo khung thông tin',
    'không có mã đơn': 'hỏi lại mã, đừng đoán',
    'trợ lý không đụng tới': 'trả lời như trước giờ',
}

def tinh_huong(con, so):
    linh = NGUOI['linh']
    p, da_soan = mo_phieu(con, so, linh, DAU)
    if not p['nhap']:
        luu_y = ' '.join(p['luu_y'])
        return 'có tin mới, nháp đã bỏ' if da_soan else 'không có mã đơn' if 'không có mã' in luu_y else 'trợ lý không đụng tới' if 'không soạn nháp' in luu_y else None
    try:
        kho.gui(con, so, linh, p['nhap'], DAU)
        return 'gửi được ngay'
    except kho.Chan as loi:
        return 'phải làm một việc trước' if 'gọi tài xế' in str(loi) else None

if __name__ == '__main__':
    con = kho.mo(':memory:')
    kho.nap(con, 'nhap-2026-11-24.json')
    chon = {}
    for p in Trang.viec(None, '/api/hang', {}, NGUOI['linh'], DAU, con)['phieu']:
        chon.setdefault(tinh_huong(con, p['so']), p)
    for ten, hoc in HOC.items():
        p = chon.get(ten)
        print(f"{p['so'] if p else '----'}  {ten:25} {hoc}\n      khách: {p['loi_nhan'] if p else 'hôm nay không có phiếu nào như vậy'}")
