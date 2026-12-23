import sqlite3, sys

con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
bang = sys.argv[1] if len(sys.argv) > 1 else 'orders'
tong = con.execute(f'SELECT COUNT(*) FROM {bang}').fetchone()[0]
print(f'{bang}: {tong} dòng')
print(f"{'cột':16} {'trống':>7} {'khác nhau':>10}   hay gặp nhất")
for _, cot, *_ in con.execute(f'PRAGMA table_info({bang})').fetchall():
    trong, khac = con.execute(f"SELECT SUM({cot} IS NULL OR {cot} = ''), COUNT(DISTINCT {cot}) FROM {bang}").fetchone()
    hay, n = con.execute(f"SELECT {cot}, COUNT(*) AS n FROM {bang} WHERE {cot} IS NOT NULL AND {cot} <> '' GROUP BY {cot} ORDER BY n DESC, {cot} LIMIT 1").fetchone()
    print(f'{cot:16} {trong / tong:7.0%} {khac:10}   {str(hay)[:26]} ({n})')
