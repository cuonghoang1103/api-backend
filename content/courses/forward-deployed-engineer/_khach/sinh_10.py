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
        # máy chủ chết hẳn: chỉ còn ổ USB; thư mục trống, làm đúng mục 7 của sổ tay
        import socket
        with socket.socket() as so_: so_.bind(('127.0.0.1', 0)); env['CONG'] = str(so_.getsockname()[1])
        open(f'{M}/du-lieu/bac.json', 'w').write('{"bac": 2, "ai": ["Linh", "Ngân"]}'); ch(['-c', "import sys; sys.path.insert(0, '../chay/1.0/chuong-trinh'); import kho_duyet as k, trang_duyet as t\ncon = k.mo(); l = t.NGUOI['linh']; k.giu_phieu(con, 6034, l, t.DAU); k.gui(con, 6034, l, 'Dạ shop cho em xin mã đơn ạ.', t.DAU + 40)"], f'{M}/du-lieu')
        import time; time.sleep(1.1); ch('van_hanh.py sao-luu', M); ch(f'chep_noi_hai.py {T}/usb', M, ma=1); [shutil.copy(x, f'{T}/usb') for x in (f'{L}/tro-ly-1.0.zip', f'{M}/cai_dat.py', f'{M}/van_hanh.py')]; shutil.rmtree(M)
        N = f'{T}/may-moi/tro-ly'; os.makedirs(N); U = f'{T}/usb'; [shutil.copy(f'{U}/{x}', N) for x in ('tro-ly-1.0.zip', 'cai_dat.py', 'van_hanh.py')]
        ch(f'cai_dat.py cai tro-ly-1.0.zip {m}', N); ch('cai_dat.py dung 1.0', N); ch(f'-m zipfile -e {U}/cai-dat.zip du-lieu', N); shutil.copy(f'{L}/cotrang.db', f'{N}/du-lieu/')
        try:
            kq = [ch(f"van_hanh.py khoi-phuc {sorted(glob.glob(f'{U}/duyet-*.db'))[-1]}", N), ch('van_hanh.py nap', N), ch('van_hanh.py bat', N), ch(['-c', "import json, sqlite3; print('phiếu 6034:', sqlite3.connect('du-lieu/duyet.db').execute('SELECT trang_thai FROM phieu WHERE so = 6034').fetchone()[0]); print('bac.json:', open('du-lieu/bac.json').read())"], N)]
        finally: subprocess.run([sys.executable, 'van_hanh.py', 'tat'], cwd=N, env=env, capture_output=True)
        OUT['10_may_chet'] = re.sub(r'duyet-\d{8}-\d{6}', 'duyet-20270122-180000', '\n'.join(kq)).replace(env['CONG'], '8098'); OUT['10_may_chet'] = re.sub(r'trong \d+\.\d giây', 'trong 0.0 giây', OUT['10_may_chet']); assert '6034: xong' in OUT['10_may_chet'] and 'Ngân' in OUT['10_may_chet'] and 'Đã bật' in OUT['10_may_chet']
        # Lab 10, việc 1 và 2: người bạn chỉ có những tệp trong bảng; hai loại gói
        ch(['cat_csdl.py', '2026-11-24 10:36:00', 'cat.db'])
        for ban, bac in (('1.0', False), ('1.2', True)):
            F = f'{T}/ban-{ban}'; os.makedirs(F); D = X if ban == '1.2' else L
            if ban == '1.2': ch('dong_goi.py 1.2', X)
            [shutil.copy(f'{D}/{x}', F) for x in (f'tro-ly-{ban}.zip', 'cai_dat.py', 'van_hanh.py')]; k = hashlib.sha256(open(f'{F}/tro-ly-{ban}.zip', 'rb').read()).hexdigest()[:16]
            ch(f'cai_dat.py cai tro-ly-{ban}.zip {k}', F); ch(f'cai_dat.py dung {ban}', F); shutil.copy(f'{L}/cat.db', f'{F}/du-lieu/cotrang.db')
            if bac: open(f'{F}/du-lieu/bac.json', 'w').write('{"bac": 3, "ai": []}')
            try: assert '22 phiếu' in ch('van_hanh.py nap', F) and '22 phiếu đang chờ' in ch('van_hanh.py bat', F); assert ch(['-c', f"import json, urllib.request as u\nr = u.Request('http://127.0.0.1:{env['CONG']}/api/mo', data=b'{{\"so\": 6035}}', headers={{'X-Nguoi': 'linh', 'Content-Type': 'application/json'}})\nprint(bool(json.load(u.urlopen(r))['nhap']))"], F) == 'True'
            finally: subprocess.run([sys.executable, 'van_hanh.py', 'tat'], cwd=F, env=env, capture_output=True)
        # nhật ký thật của trang cũng đọc được bằng co_dung.py, không chỉ bản giả lập
        ch(['-c', "import kho_duyet as k, trang_duyet as t\ncon = k.mo('that.db'); k.nap(con, 'nhap-2026-11-24.json'); l = t.NGUOI['linh']; k.giu_phieu(con, 6035, l, t.DAU); k.gui(con, 6035, l, con.execute('SELECT nhap FROM phieu WHERE so = 6035').fetchone()[0], t.DAU + 3)"]); assert re.search(r'23/11 +1 .* 100% +0% +100%', ch('co_dung.py that.db')), ch('co_dung.py that.db')
    finally: shutil.rmtree(T, ignore_errors=True)
    return OUT
