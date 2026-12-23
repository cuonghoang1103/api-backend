#!/usr/bin/env python3
"""Chạy thật mọi câu SQL và script trong bai/ trên bộ dữ liệu, ghi mã + kết quả vào ../_ma.mjs để bài học in ra. Không sửa tay _ma.mjs.
    python3 sinh_ma.py <thư mục khach-co-trang đã đóng gói>"""
import json, os, shutil, subprocess, sys
GOC = os.path.dirname(os.path.abspath(__file__)); K = os.path.abspath(sys.argv[1]); CODE, OUT = {}, {}
for f in sorted(os.listdir(f'{GOC}/bai')):
    if not f.endswith(('.sql', '.py')): continue
    p = f'{GOC}/bai/{f}'; CODE[f] = open(p, encoding='utf-8').read().rstrip()
    if f.endswith('.py'): shutil.copy(p, K)
for f in CODE:
    lenh = ['python3', 'hoi.py', f'{GOC}/bai/{f}'] if f.endswith('.sql') else ['python3', f]
    r = subprocess.run(lenh, cwd=K, capture_output=True, text=True); assert r.returncode == 0, (f, r.stderr)
    OUT[f] = r.stdout.rstrip()
for f in CODE:
    if f.endswith('.py'): os.remove(f'{K}/{f}')
shutil.rmtree(f'{K}/__pycache__', ignore_errors=True)
if os.path.exists(f'{K}/nhan-cua-toi.csv'): os.remove(f'{K}/nhan-cua-toi.csv')
r = subprocess.run(['python3', 'hoi.py', 'DELETE FROM tickets'], cwd=K, capture_output=True, text=True); OUT['xoa'] = r.stderr.strip()
r = subprocess.run(['python3', 'hoi.py', 'SELECT channel, COUNT(*) AS n FROM tickets GROUP BY channel ORDER BY n DESC'], cwd=K, capture_output=True, text=True); OUT['kenh'] = r.stdout.rstrip()
with open(os.environ.get('FDE_RA', f'{GOC}/..') + '/_ma.mjs', 'w', encoding='utf-8') as o:
    o.write('/** SINH TỰ ĐỘNG bởi _khach/sinh_ma.py: mã và kết quả CHẠY THẬT trên bộ dữ liệu Cò Trắng. Đừng sửa tay. */\n')
    o.write(f'export const CODE = {json.dumps(CODE, ensure_ascii=False, indent=1)};\nexport const OUT = {json.dumps(OUT, ensure_ascii=False, indent=1)};\n')
print(len(CODE), 'tệp chạy xong')
