from ghep_ma import con, tim_ma

LOAI = ('hỏi đơn', 'giao trễ', 'Trễ', 'tre', 'late')
phieu = con.execute(f"SELECT opened_at, order_code, body FROM tickets WHERE type IN {LOAI}").fetchall()
dem = {}
for luc, o_ma, body in phieu:
    ma = tim_ma(o_ma, body)
    kho, co = '(không rõ đơn)', 0
    if ma:
        kho, co = con.execute(
            """SELECT o.depot, EXISTS (SELECT 1 FROM scan_events s WHERE s.order_code = o.code
                   AND s.at <= ? AND julianday(?) - julianday(s.at) <= 1)
               FROM orders o WHERE o.code = ?""", (luc, luc, ma)).fetchone()
    n, k = dem.get(kho, (0, 0))
    dem[kho] = (n + 1, k + co)
for kho, (n, k) in sorted(dem.items()):
    print(f'{kho:16} {n:3} phiếu · {k:3} có lượt quét trong 24 giờ · {k / n:.0%}')
tong, duoc = sum(n for n, _ in dem.values()), sum(k for _, k in dem.values())
print(f'Cả ba kho: {duoc} / {tong} = {duoc / tong:.0%}')
