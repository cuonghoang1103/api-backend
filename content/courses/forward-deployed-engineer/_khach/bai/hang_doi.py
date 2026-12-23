import sqlite3
from ke_toan import TamThoi, TuChoi
from gui_an_toan import gui

def mo(ten='viec.db'):
    con = sqlite3.connect(ten, isolation_level=None)
    con.execute("""CREATE TABLE IF NOT EXISTS viec (id INTEGER PRIMARY KEY, ma TEXT UNIQUE, tien INTEGER, ngay TEXT,
                   trang_thai TEXT DEFAULT 'cho', so_lan INTEGER DEFAULT 0, loi TEXT, ket_qua TEXT)""")
    return con

def them(con, ma, tien, ngay):
    con.execute('INSERT OR IGNORE INTO viec (ma, tien, ngay) VALUES (?, ?, ?)', (ma, tien, ngay))   # UNIQUE: thêm hai lần vẫn là một

def lam_mot(con, toi_da=3):
    v = con.execute("""UPDATE viec SET trang_thai = 'dang', so_lan = so_lan + 1
                       WHERE id = (SELECT id FROM viec WHERE trang_thai = 'cho' ORDER BY so_lan, id LIMIT 1)
                       RETURNING id, ma, tien, ngay, so_lan""").fetchone()       # lấy và đánh dấu trong MỘT câu
    if not v:
        return False
    id_, ma, tien, ngay, lan = v
    try:
        con.execute("UPDATE viec SET trang_thai = 'xong', ket_qua = ? WHERE id = ?", (gui(ma, tien, ngay, so_lan=1), id_))
    except TuChoi as loi:                                 # thử lại vô ích: để người xem
        con.execute("UPDATE viec SET trang_thai = 'hong', loi = ? WHERE id = ?", (str(loi), id_))
    except TamThoi as loi:
        con.execute('UPDATE viec SET trang_thai = ?, loi = ? WHERE id = ?', ('hong' if lan >= toi_da else 'cho', str(loi), id_))
    return True

if __name__ == '__main__':
    con = mo()
    for i in range(20):
        them(con, f'CT12{i:04d}', 100000 + i * 1000, '2026-11-19')
    them(con, 'CT129999', 0, '2026-11-19')                # một phiếu 0 đồng, phần mềm sẽ từ chối
    them(con, 'CT120000', 100000, '2026-11-19')           # thêm nhầm lần hai
    while lam_mot(con):
        pass
    for tt, n in con.execute('SELECT trang_thai, COUNT(*) FROM viec GROUP BY 1 ORDER BY 1'):
        print(f'{tt:6} {n}')
    for ma, lan, loi in con.execute("SELECT ma, so_lan, loi FROM viec WHERE trang_thai = 'hong'"):
        print(f'cần người xem: {ma} sau {lan} lần, lý do: {loi}')
    print('phải thử hơn một lần:', con.execute("SELECT COUNT(*) FROM viec WHERE so_lan > 1").fetchone()[0], 'việc')
    con.close()
