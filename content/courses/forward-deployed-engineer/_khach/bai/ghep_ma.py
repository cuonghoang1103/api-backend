import re, sqlite3

con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
don = {r[0] for r in con.execute('SELECT code FROM orders')}

def tim_ma(o_ma, loi_nhan):
    """Lấy mã đơn từ ô mã, không có thì tìm trong lời nhắn. Chỉ nhận mã CÓ THẬT trong bảng orders."""
    for chu in (o_ma or '', loi_nhan):
        for so in re.findall(r'CT[\s-]*(\d{6})', chu, flags=re.IGNORECASE):
            if 'CT' + so in don:
                return 'CT' + so
    return None

if __name__ == '__main__':
    phieu = con.execute('SELECT order_code, body FROM tickets').fetchall()
    truoc = sum(o_ma in don for o_ma, _ in phieu)
    sau = sum(tim_ma(o_ma, body) is not None for o_ma, body in phieu)
    print(f'Nối được theo ô mã:             {truoc} / {len(phieu)} = {truoc / len(phieu):.0%}')
    print(f'Nối được khi đọc cả lời nhắn:   {sau} / {len(phieu)} = {sau / len(phieu):.0%}')
