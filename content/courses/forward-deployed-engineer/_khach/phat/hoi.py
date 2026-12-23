#!/usr/bin/env python3
"""Hỏi CSDL của Cò Trắng mà không thể làm hỏng nó. / Ask the Co Trang database without being able to damage it.

    python3 hoi.py "SELECT channel, COUNT(*) FROM tickets GROUP BY channel"
    python3 hoi.py cau-hoi.sql            (đọc câu lệnh từ tệp / read the query from a file)

Mở ở chế độ chỉ đọc, in tối đa 40 dòng. / Opens read-only, prints at most 40 rows.
"""
import os, sqlite3, sys

DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cotrang.db')
if len(sys.argv) != 2:
    sys.exit(__doc__)
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')          # Windows: in được tiếng Việt / prints Vietnamese on Windows
sql = sys.argv[1]
if sql.endswith('.sql'):
    with open(sql, encoding='utf-8') as f:
        sql = f.read()
con = sqlite3.connect('file:' + DB.replace('\\', '/').replace(' ', '%20') + '?mode=ro', uri=True)
try:
    cur = con.execute(sql)
except sqlite3.Error as loi:
    sys.exit(f'Lỗi / Error: {loi}')
rows = [['' if v is None else f'{v:.2f}' if isinstance(v, float) else str(v) for v in r] for r in cur.fetchmany(41)]
cot = [d[0] for d in cur.description or []]
rong = [min(60, max(len(x) for x in [c] + [r[i] for r in rows])) for i, c in enumerate(cot)]
print('  '.join(c.ljust(w) for c, w in zip(cot, rong)).rstrip())
print('  '.join('-' * w for w in rong))
for r in rows[:40]:
    print('  '.join((v if len(v) <= w else v[:w - 1] + '…').ljust(w) for v, w in zip(r, rong)).rstrip())
print(f'({min(len(rows), 40)} dòng / rows{", còn nữa / more" if len(rows) > 40 else ""})')
