"""Phần Chương 10 của sinh_ma.py: hướng dẫn, năm tuần giả lập, hồ sơ bàn giao, chép ra nơi thứ hai (cài thật vào thư mục trống)."""
import glob, hashlib, os, re, shutil, subprocess, sys, tempfile
GOC = os.path.dirname(os.path.abspath(__file__))

def chay(K):
    OUT = {}; T = tempfile.mkdtemp(prefix='fde10-'); L, M = f'{T}/lam', f'{T}/tro-ly'
    shutil.copytree(K, L, ignore=shutil.ignore_patterns('la', '__pycache__', 'han-muc.json', 'da-tieu.json')); os.makedirs(M); os.makedirs(f'{T}/usb')
    for f in glob.glob(f'{GOC}/bai/*.md'): shutil.copy(f, L)
    for f in ('cai_dat.py', 'van_hanh.py', 'chep_noi_hai.py'): shutil.copy(f'{GOC}/bai/{f}', M)
    env = {**os.environ, 'PYTHONIOENCODING': 'utf-8', 'PYTHONDONTWRITEBYTECODE': '1'}; env.pop('GIO_DAU', None)
    def ch(lenh, o=L, ma=0):
        r = subprocess.run([sys.executable, *(lenh.split() if isinstance(lenh, str) else lenh)], cwd=o, capture_output=True, text=True, env=env); assert r.returncode == ma, (lenh, r.returncode, r.stdout, r.stderr); return (r.stdout + (r.stderr if ma else '')).rstrip()
    try:
        ch('soan_ngay.py'); OUT['10_huong_dan_dau'] = ch('thu_huong_dan.py huong-dan-dau.md', ma=1); OUT['10_huong_dan'] = ch('thu_huong_dan.py'); open(f'{L}/gay-dong.md', 'w').write('Sai thì bấm «Bỏ hết,\n   làm lại».'); assert 'Bỏ hết, làm lại' in ch('thu_huong_dan.py gay-dong.md', ma=1); OUT['10_phieu_tap'] = ch('phieu_tap.py')
        # người học đã sửa mã theo Chương 8 thì câu nháp bị ẩn khi thiếu bac.json: phải nói rõ, không được in bừa
        from ban_sua import sua; X = f'{T}/ban-1-2'; shutil.copytree(L, X); sua(X, '1.1'); sua(X, '1.2'); assert 'bac.json' in ch('phieu_tap.py', X, ma=1) and 'bac.json' in ch('chuan_bi_demo.py', X, ma=1)
        open(f'{X}/bac.json', 'w').write('{"bac": 3, "ai": []}'); assert ch('phieu_tap.py', X) == OUT['10_phieu_tap']
        OUT['10_nam_tuan'] = ch('nam_tuan.py'); OUT['10_co_dung'] = ch('co_dung.py nam-tuan.db'); OUT['10_truoc_sau'] = ch('truoc_sau.py')
        OUT['10_ban_giao_dau'] = ch('ban_giao.py ban-giao-dau.csv viec-con-mo.csv', ma=1); OUT['10_ban_giao'] = ch('ban_giao.py ban-giao.csv viec-con-mo.csv'); OUT['10_quyen'] = ch('so_quyen.py 2027-01-27'); OUT['10_chung_rieng'] = ch('chung_rieng.py')
        # nơi thứ hai: cài thật, sao lưu thật, chép sang một thư mục khác
        ch('dong_goi.py 1.0'); m = hashlib.sha256(open(f'{L}/tro-ly-1.0.zip', 'rb').read()).hexdigest()[:16]; ch(f'cai_dat.py cai ../lam/tro-ly-1.0.zip {m}', M); ch('cai_dat.py dung 1.0', M)
        shutil.copy(f'{L}/cotrang.db', f'{M}/du-lieu/'); ch('van_hanh.py nap', M); ch('van_hanh.py sao-luu', M)
        OUT['10_noi_hai_thieu'] = ch('chep_noi_hai.py /media/usb-khoa', M, ma=1); OUT['10_noi_hai'] = ch(f'chep_noi_hai.py {T}/usb', M, ma=1).replace(f'{T}/usb', '/media/usb-khoa'); assert len(os.listdir(f'{T}/usb')) == 2 and 'cùng một ổ đĩa' in OUT['10_noi_hai']
        # nhật ký thật của trang cũng đọc được bằng co_dung.py, không chỉ bản giả lập
        ch(['-c', "import kho_duyet as k, trang_duyet as t\ncon = k.mo('that.db'); k.nap(con, 'nhap-2026-11-24.json'); l = t.NGUOI['linh']; k.giu_phieu(con, 6035, l, t.DAU); k.gui(con, 6035, l, con.execute('SELECT nhap FROM phieu WHERE so = 6035').fetchone()[0], t.DAU + 3)"]); assert re.search(r'23/11 +1 .* 100% +0% +100%', ch('co_dung.py that.db')), ch('co_dung.py that.db')
    finally: shutil.rmtree(T, ignore_errors=True)
    return OUT
