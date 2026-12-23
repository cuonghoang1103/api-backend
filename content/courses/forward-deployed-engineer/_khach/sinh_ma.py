#!/usr/bin/env python3
"""Chạy thật mọi câu SQL và script trong bai/ trên bộ dữ liệu, ghi mã + kết quả vào ../_ma.mjs để bài học in ra. Không sửa tay _ma.mjs.
    python3 sinh_ma.py <thư mục khach-co-trang đã đóng gói>"""
import json, os, shutil, sqlite3, subprocess, sys
GOC = os.path.dirname(os.path.abspath(__file__)); K = os.path.abspath(sys.argv[1]); CODE, OUT = {}, {}
os.environ['CHE_BI_MAT'] = 'chi-dung-de-hoc'   # khoá để học, bài 3.6 in ra
for f in sorted(os.listdir(f'{GOC}/bai')):
    if not f.endswith(('.sql', '.py', '.csv')): continue
    p = f'{GOC}/bai/{f}'; CODE[f] = open(p, encoding='utf-8').read().rstrip()
    if f.endswith(('.py', '.csv')): shutil.copy(p, K)
THU_TU = ['lam_sach.py']                       # chạy trước: ghi sach.db cho các tệp sau
NANG = 'SELECT COUNT(*) FROM orders a, orders b, orders c'
for f in THU_TU + [x for x in CODE if x not in THU_TU and not x.endswith('.csv') and x != 'chi-doc.sql']:   # chi-doc.sql: cho PostgreSQL, đã thử trên PGlite
    lenh = ['python3', 'hoi.py', f'{GOC}/bai/{f}'] if f.endswith('.sql') else ['python3', f] + ([NANG] if f == 'hoi_gioi_han.py' else [])
    r = subprocess.run(lenh, cwd=K, capture_output=True, text=True); assert r.returncode == 0, (f, r.stderr)
    OUT[f] = r.stdout.rstrip()
for f in CODE:
    if f.endswith(('.py', '.csv')): os.remove(f'{K}/{f}')
shutil.rmtree(f'{K}/__pycache__', ignore_errors=True)
la = f'{K}/la'; os.makedirs(la); shutil.copy(f'{K}/cotrang.db', la)      # sáng hôm sau app cũ ghi một trạng thái lạ: phép kiểm phải đỏ
for f in CODE:
    if f.endswith(('.py', '.csv')): shutil.copy(f'{GOC}/bai/{f}', la)
c = sqlite3.connect(f'{la}/cotrang.db'); c.execute("UPDATE orders SET status = 'Giao rồi' WHERE code IN ('CT118007', 'CT118008')"); c.commit(); c.close()
OUT['kiem_sang_la'] = subprocess.run(['python3', 'kiem_sang.py'], cwd=la, capture_output=True, text=True).stdout.rstrip()
shutil.copy(f'{K}/cotrang.db', f'{la}/ngay-mai.db')                      # Lab 3, việc 4: một số tiền 99 triệu
c = sqlite3.connect(f'{la}/ngay-mai.db'); c.execute("UPDATE orders SET cod_amount = '99000000' WHERE code = 'CT118007'"); c.commit(); c.close()
OUT['kiem_sang_tien'] = subprocess.run(['python3', 'kiem_sang.py', 'ngay-mai.db', 'thu.db'], cwd=la, capture_output=True, text=True).stdout.rstrip()
assert not os.path.exists(f'{la}/thu.db') and not os.path.exists(f'{la}/sach.db'); shutil.rmtree(la)
for f in ('nhan-cua-toi.csv', 'sach.db', 'cho-chi-tam.csv'):
    if os.path.exists(f'{K}/{f}'): os.remove(f'{K}/{f}')
r = subprocess.run(['python3', 'hoi.py', 'DELETE FROM tickets'], cwd=K, capture_output=True, text=True); OUT['xoa'] = r.stderr.strip()
r = subprocess.run(['python3', 'hoi.py', 'SELECT channel, COUNT(*) AS n FROM tickets GROUP BY channel ORDER BY n DESC'], cwd=K, capture_output=True, text=True); OUT['kenh'] = r.stdout.rstrip()
with open(os.environ.get('FDE_RA', f'{GOC}/..') + '/_ma.mjs', 'w', encoding='utf-8') as o:
    o.write('/** SINH TỰ ĐỘNG bởi _khach/sinh_ma.py: mã và kết quả CHẠY THẬT trên bộ dữ liệu Cò Trắng. Đừng sửa tay. */\n')
    o.write(f'export const CODE = {json.dumps(CODE, ensure_ascii=False, indent=1)};\nexport const OUT = {json.dumps(OUT, ensure_ascii=False, indent=1)};\n')
print(len(CODE), 'tệp chạy xong')
