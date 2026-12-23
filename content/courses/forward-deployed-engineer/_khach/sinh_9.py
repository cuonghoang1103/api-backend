"""Phần Chương 9 của sinh_ma.py: chạy trong một bản sao, nơi câu nháp ngày 24/11 là của bản 3 (soan_ngay.py) như ở trang đang dùng."""
import glob, os, shutil, subprocess, sys, tempfile
GOC = os.path.dirname(os.path.abspath(__file__))

def chay(K):
    OUT = {}; T = tempfile.mkdtemp(prefix='fde9-'); L = f'{T}/lam'
    shutil.copytree(K, L, ignore=shutil.ignore_patterns('la', '__pycache__', 'han-muc.json', 'da-tieu.json'))
    for f in glob.glob(f'{GOC}/bai/kich-ban-*.md'): shutil.copy(f, L)
    env = {**os.environ, 'PYTHONIOENCODING': 'utf-8'}; env.pop('GIO_DAU', None)
    def ch(lenh):
        r = subprocess.run([sys.executable, *lenh.split()], cwd=L, capture_output=True, text=True, env=env); assert r.returncode == 0, (lenh, r.stderr); return r.stdout.rstrip()
    try:
        ch('soan_ngay.py')
        for ten, lenh in {'9_dau': 'do_loi_noi.py kich-ban-dau.md', '9_demo': 'do_loi_noi.py kich-ban-demo.md', '9_en': 'do_loi_noi.py kich-ban-en.md', '9_chuan_bi': 'chuan_bi_demo.py', '9_ba': 'ba_nguoi_doc.py', '9_hai': 'hai_phong.py', '9_sua': 'sua_gi.py', '9_6054': 'sua_gi.py 6054'}.items(): OUT[ten] = ch(lenh)
    finally: shutil.rmtree(T, ignore_errors=True)
    return OUT
