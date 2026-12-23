"""python3 cat_csdl.py "2026-11-24 10:36:00" ra.db : CSDL của khách đúng như lúc đó, chưa có gì của tương lai."""
import sqlite3, sys

def cat(luc, ra, goc='cotrang.db'):
    a, b = sqlite3.connect(f'file:{goc}?mode=ro', uri=True), sqlite3.connect(ra)
    a.backup(b)
    a.close()
    b.execute('DELETE FROM scan_events WHERE at > ?', (luc,))
    b.execute('DELETE FROM tickets WHERE opened_at > ?', (luc,))
    b.commit()
    return b

if __name__ == '__main__':
    con = cat(*sys.argv[1:3])
    print('lượt quét mới nhất:', con.execute('SELECT MAX(at) FROM scan_events').fetchone()[0])
