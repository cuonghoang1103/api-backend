import sqlite3
from ke_toan import SaiKhoa, TamThoi, TuChoi
from gui_an_toan import gui

def mo(ten='viec.db'):
    con = sqlite3.connect(ten, isolation_level=None)
    con.execute("""CREATE TABLE IF NOT EXISTS viec (id INTEGER PRIMARY KEY, ma TEXT, tien INTEGER, ngay TEXT,
                   trang_thai TEXT DEFAULT 'cho', so_lan INTEGER DEFAULT 0, loi TEXT, ket_qua TEXT, UNIQUE (ma, ngay))""")
    return con

def them(con, ma, tien, ngay):
    con.execute('INSERT OR IGNORE INTO viec (ma, tien, ngay) VALUES (?, ?, ?)', (ma, tien, ngay))   # cùng đơn, cùng ngày: vẫn là một

def lam_mot(con, toi_da=3):
    """Làm một việc. Trả về 'xong', 'từ chối', 'thử lại', hoặc '' khi hết việc."""
    v = con.execute("""UPDATE viec SET trang_thai = 'dang', so_lan = so_lan + 1
                       WHERE id = (SELECT id FROM viec WHERE trang_thai = 'cho' ORDER BY so_lan, id LIMIT 1)
                       RETURNING id, ma, tien, ngay, so_lan""").fetchone()       # lấy và đánh dấu trong MỘT câu
    if not v:
        return ''
    id_, ma, tien, ngay, lan = v
    try:
        con.execute("UPDATE viec SET trang_thai = 'xong', ket_qua = ? WHERE id = ?", (gui(ma, tien, ngay, so_lan=1), id_))
        return 'xong'
    except TuChoi as loi:                                 # riêng việc này sai: để người xem, làm tiếp việc khác
        con.execute("UPDATE viec SET trang_thai = 'hong', loi = ? WHERE id = ?", (f'bị từ chối: {loi}', id_))
        return 'từ chối'
    except TamThoi as loi:                                # có thể đã ghi rồi mà trả lời không tới
        con.execute('UPDATE viec SET trang_thai = ?, loi = ? WHERE id = ?',
                    ('hong' if lan >= toi_da else 'cho', f'chưa biết đã ghi chưa, tìm CT-Trang/{ma}/{ngay} trước ({loi})', id_))
        return 'thử lại'
    except SaiKhoa:                                       # lỗi của cả hệ thống, không phải của việc này: trả việc về chỗ cũ
        con.execute("UPDATE viec SET trang_thai = 'cho', so_lan = so_lan - 1 WHERE id = ?", (id_,))
        raise

def lam_het(con, toi_da=3):
    """Ba việc liền không gửi được thì phần mềm kia đang tắt: dừng lượt này, lượt sau làm tiếp. True nếu đã hết việc."""
    lien = 0
    while lien < 3 and (kq := lam_mot(con, toi_da)):
        lien = lien + 1 if kq == 'thử lại' else 0
    return lien < 3

if __name__ == '__main__':
    con = mo()
    for i in range(20):
        them(con, f'CT12{i:04d}', 100000 + i * 1000, '2026-11-19')
    them(con, 'CT129999', 0, '2026-11-19')                # một phiếu 0 đồng, phần mềm sẽ từ chối
    them(con, 'CT120000', 100000, '2026-11-19')           # thêm nhầm lần hai
    them(con, 'CT120000', 100000, '2026-11-21')           # giao lại vào ngày khác: phiếu mới
    try:
        if not lam_het(con):
            print('Phần mềm kế toán không trả lời. Dừng lượt này, lượt sau làm tiếp.')
    except SaiKhoa as loi:
        print(f'Dừng hết, báo anh Khoa: {loi}')
    for tt, n in con.execute('SELECT trang_thai, COUNT(*) FROM viec GROUP BY 1 ORDER BY 1'):
        print(f'{tt:6} {n}')
    for ma, lan, loi in con.execute("SELECT ma, so_lan, loi FROM viec WHERE trang_thai = 'hong'"):
        print(f'cần người xem: {ma} sau {lan} lần, {loi}')
    print('phải thử hơn một lần:', con.execute("SELECT COUNT(*) FROM viec WHERE so_lan > 1").fetchone()[0], 'việc')
    con.close()
