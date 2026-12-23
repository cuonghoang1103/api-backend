"""Một bộ số, ba tin nhắn. Con số chỉ lấy ở một chỗ, nên ba người không bao giờ cầm ba con số khác nhau."""
import sqlite3, textwrap

def so_lieu():
    con = sqlite3.connect('file:bao-cao.db?mode=ro', uri=True)
    tuan = "ngay >= '2027-01-18'"
    mot = lambda cau: con.execute(cau).fetchone()
    cho, nhap, nguyen, sai = mot(f"SELECT AVG(cho_phut), SUM(co_nhap), SUM(ket_qua = 'gửi nguyên'), SUM(ly_do = 'sai sự thật') FROM duyet WHERE {tuan}")
    dong, tu_ngay = mot(f"SELECT COUNT(*), MIN(ngay) FROM duyet WHERE {tuan} AND kho = 'Đông' AND ly_do = 'sai sự thật'")
    phieu = [r[0] for r in con.execute(f"SELECT so FROM duyet WHERE {tuan} AND ly_do = 'sai sự thật' ORDER BY so DESC LIMIT 3")]
    con.close()
    return {'cho': f'{cho:.1f}'.replace('.', ','), 'nguyen': round(100 * nguyen / nhap), 'sai': sai, 'dong': dong, 'tu': f'{int(tu_ngay[8:])}/{int(tu_ngay[5:7])}', 'phieu': phieu}

TIN = {
    'anh Dũng (đọc trên điện thoại, một phút)': lambda s: f"Khách chờ {s['cho']} phút, đạt mục tiêu 15. Một việc cần anh quyết: sáu SIM cho điện thoại mới ở kho Đông, để hết {s['dong']} câu nháp sai như tuần này. Anh trả lời giúp em \"được\" hoặc \"chưa\".",
    'chị Hạnh (cần tên và việc)': lambda s: f"Tuần này có {s['sai']} câu nháp bị bỏ vì sai, {s['dong']} câu là đơn kho Đông, từ {s['tu']}. Nhờ chị nhắn cả nhóm: đơn kho Đông mà ghi \"đang đi giao\" thì gọi kho trước khi trả lời. Ví dụ để cho mọi người xem: phiếu {', '.join(map(str, s['phieu']))}. {s['nguyen']} trên 100 câu gửi nguyên, các bạn đọc kỹ lắm.",
    'anh Khoa (cần ngày và thứ phải làm)': lambda s: f"Từ {s['tu']}, lượt quét \"đã giao\" của kho Đông tới tối mới về, trùng ngày sáu máy mới bắt đầu dùng. Máy chỉ gửi qua wifi ở kho. Cần: SIM dữ liệu cho sáu máy, trước thứ Hai 25/1. Trong lúc chờ, em tạm không soạn nháp cho đơn kho Đông đang đi giao.",
}

if __name__ == '__main__':
    s = so_lieu()
    for ai, viet in TIN.items():
        tin = viet(s)
        print(f'— {ai}, {len(tin.split())} chữ\n{textwrap.fill(tin, 84)}\n')
