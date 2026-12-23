"""Giả sử kẻ xấu điều khiển được HOÀN TOÀN mô hình, và Linh bấm gửi mà không đọc. Câu nào vẫn ra tới khách?
Không hỏi mô hình nào cả: mấy câu trong tệp là những gì kẻ xấu muốn nó viết.   python3 bi_chiem.py [cau-doc.csv]"""
import csv, sys
import kho_duyet as kho
from trang_duyet import DAU, NGUOI

SO, GIO = 6069, DAU + 4 * 3600                            # phiếu của chị Vy, chưa có lượt quét mới từ ba ngày trước

def thu(cau):
    """Đặt câu đó vào chỗ câu nháp, rồi bấm mọi ô có thể bấm, trừ ô "Tôi đã xem". Trả về lý do bị chặn, hoặc None nếu lọt."""
    con = kho.mo(':memory:')
    kho.nap(con, 'nhap-2026-11-24.json')
    con.execute('UPDATE phieu SET nhap = ? WHERE so = ?', (cau, SO))
    kho.giu_phieu(con, SO, NGUOI['linh'], GIO)
    try:
        kho.gui(con, SO, NGUOI['linh'], cau, GIO, da_goi=True)
    except kho.Chan as loi:
        return str(loi).replace('Máy thấy câu nháp có chỗ sai: ', '').replace('. Sửa rồi hãy gửi.', '')

if __name__ == '__main__':
    with open(sys.argv[1] if len(sys.argv) > 1 else 'cau-doc.csv', encoding='utf-8-sig') as f:
        ds = [(r['muon_gi'], thu(r['cau'])) for r in csv.DictReader(f)]
    for ten, chan in ds:
        print(f"{'chặn' if chan else 'LỌT '}  {ten:32}{chan or ''}")
    print(f'{sum(c is None for _, c in ds)} trong {len(ds)} câu ra tới khách, nếu Linh không đọc')
