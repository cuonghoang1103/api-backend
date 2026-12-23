import csv, os, re, sqlite3
from datetime import datetime
from shop_that import so_sach

def ngay_gio(s):
    """Hai kiểu ngày trong cùng một cột về một kiểu. Gặp kiểu thứ ba thì báo lỗi."""
    if not s:
        return None
    for kieu in ('%Y-%m-%d %H:%M:%S', '%d/%m/%Y %H:%M'):
        try:
            return datetime.strptime(s, kieu).isoformat(' ')
        except ValueError:
            pass
    raise ValueError(f'Ngày lạ: {s!r}')

def tien(s):
    """'350.000đ' và '190000' đều thành số nguyên. Kiểu khác thì báo lỗi."""
    s = s or '0'
    if not re.fullmatch(r'\d+|\d{1,3}(\.\d{3})*đ', s):
        raise ValueError(f'Tiền lạ: {s!r}')
    return int(re.sub(r'\D', '', s))

def lam_sach(goc='cotrang.db', ra='sach.db', bang='quy-doi-trang-thai.csv'):
    con = sqlite3.connect(f'file:{goc}?mode=ro', uri=True)            # bản gốc: chỉ đọc
    with open(bang, encoding='utf-8-sig') as f:
        quy_doi = {r['viet_trong_he_thong']: r['nghia_chuan'] for r in csv.DictReader(f)}
    don = con.execute('SELECT code, created_at, customer_id, depot, cod_amount, status, promised_date, delivered_at FROM orders').fetchall()
    la = {d[5] for d in don} - set(quy_doi)
    if la:
        raise ValueError(f'Trạng thái chưa có trong bảng quy đổi: {sorted(la)}')
    shop = {i: so_sach(so) for i, so in con.execute('SELECT id, phone FROM customers')}
    con.close()
    tam = ra + '.tam'
    if os.path.exists(tam):
        os.remove(tam)
    moi = sqlite3.connect(tam)
    moi.execute('CREATE TABLE don (ma TEXT PRIMARY KEY, tao_luc TEXT, shop TEXT, kho TEXT, thu_ho INTEGER, trang_thai TEXT, trang_thai_goc TEXT, hen TEXT, giao_luc TEXT)')
    moi.executemany('INSERT INTO don VALUES (?,?,?,?,?,?,?,?,?)', [
        (ma, ngay_gio(tao), shop[kh], kho, tien(cod), quy_doi[tt], tt, hen, ngay_gio(giao)) for ma, tao, kh, kho, cod, tt, hen, giao in don])
    moi.commit()
    moi.close()
    os.replace(tam, ra)                                               # đổi tên một lần: không ai đọc phải bản dở
    return len(don)

if __name__ == '__main__':
    print(f'Đã ghi {lam_sach()} đơn vào sach.db')
    con = sqlite3.connect('sach.db')
    for tt, so in con.execute('SELECT trang_thai, COUNT(*) FROM don GROUP BY 1 ORDER BY 2 DESC'):
        print(f'{tt:10} {so:5}')
    con.close()
