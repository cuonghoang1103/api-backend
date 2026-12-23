"""Hai phòng, một bộ số. Mỗi bên đúng một phần, và phần nào sửa được thì ghi rõ."""
import sqlite3
from collections import Counter, defaultdict
from do_nhan import luat_2
from su_that import cua_phieu

def dem():
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    don = dict(con.execute('SELECT depot, COUNT(*) FROM orders GROUP BY depot'))
    ra = defaultdict(Counter)
    for so, loi_nhan, luc in con.execute('SELECT id, body, opened_at FROM tickets').fetchall():
        st = cua_phieu(so)[1]
        if 'loi' in st or luat_2(loi_nhan) != 'DON_O_DAU':     # chỉ những phiếu mà luật chắc chắn là hỏi đơn (bài 7.2)
            continue
        c = ra[st['kho']]
        c['phiếu'] += 1
        c['quét cũ'] += st['quet_cuoi'] != 'đã giao' and not st['con_moi']
        c['chưa tới hẹn'] += luc[:10] <= st['hen'] and st['quet_cuoi'] != 'đã giao'
    con.close()
    return don, ra

if __name__ == '__main__':
    don, ra = dem()
    print('            hỏi trên 100 đơn   lượt quét đã cũ hoặc không có   hỏi khi chưa qua ngày hẹn')
    for kho in ('Bắc', 'Nam', 'Đông'):
        c = ra[kho]
        print(f"  kho {kho:5} {100 * c['phiếu'] / don[kho]:8.1f}        {c['quét cũ']:4} trên {c['phiếu']:3}, tức {100 * c['quét cũ'] / c['phiếu']:.0f}%           {c['chưa tới hẹn']:4} trên {c['phiếu']:3}, tức {100 * c['chưa tới hẹn'] / c['phiếu']:.0f}%")
