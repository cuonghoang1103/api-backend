import re, sqlite3, sys
from datetime import datetime

TEN = {'PICKED_UP': 'đã lấy hàng', 'ARRIVED_DEPOT': 'đã tới kho', 'OUT_FOR_DELIVERY': 'đang đi giao', 'DELIVERED': 'đã giao', 'FAILED': 'giao không thành'}

def tra_don(ma, luc):
    """Sự thật về MỘT đơn tại thời điểm `luc`. Không có thì nói là không có, không đoán."""
    m = re.fullmatch(r'\s*ct[\s-]*(\d{6})\s*', ma, flags=re.IGNORECASE)
    if not m:
        return {'loi': 'mã không đúng dạng'}
    ma = 'CT' + m[1]
    sach = sqlite3.connect('file:sach.db?mode=ro', uri=True)
    don = sach.execute('SELECT kho, hen FROM don WHERE ma = ?', (ma,)).fetchone()
    sach.close()
    if not don:
        return {'loi': 'không có đơn này'}
    goc = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    quet = goc.execute('SELECT event, at FROM scan_events WHERE order_code = ? AND at <= ? ORDER BY at DESC LIMIT 1', (ma, luc)).fetchone()
    goc.close()
    ra = {'ma': ma, 'kho': don[0], 'hen': don[1], 'quet_cuoi': None, 'luc_quet': None, 'con_moi': False}
    if quet:
        cu = datetime.fromisoformat(luc) - datetime.fromisoformat(quet[1])
        ra.update(quet_cuoi=TEN[quet[0]], luc_quet=quet[1], con_moi=cu.total_seconds() <= 24 * 3600)
    return ra

if __name__ == '__main__':
    for ma, luc in (('CT120750', '2026-11-24 13:41:08'), ('ct 118007', '2026-11-19 09:00:00'), ('CT118009', '2026-11-19 09:00:00')):
        print(tra_don(ma, luc))
