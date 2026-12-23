from collections import Counter
from ghep_ma import con, tim_ma

LOAI = ('hỏi đơn', 'giao trễ', 'Trễ', 'tre', 'late')
TEN = {'ARRIVED_DEPOT': 'đã tới kho', 'PICKED_UP': 'đã lấy hàng', 'OUT_FOR_DELIVERY': 'đang đi giao', 'DELIVERED': 'đã giao', 'FAILED': 'giao hỏng'}
dem = Counter()
for luc, o_ma, body in con.execute(f"SELECT opened_at, order_code, body FROM tickets WHERE type IN {LOAI}").fetchall():
    ma = tim_ma(o_ma, body)
    quet = ma and con.execute("""SELECT event FROM scan_events WHERE order_code = ? AND at <= ?
                                 AND julianday(?) - julianday(at) <= 1 ORDER BY at DESC LIMIT 1""", (ma, luc, luc)).fetchone()
    dem['không rõ đơn' if not ma else TEN[quet[0]] if quet else 'không có lượt quét mới'] += 1
for ten, n in dem.most_common():
    print(f'{ten:24} {n:3}')
