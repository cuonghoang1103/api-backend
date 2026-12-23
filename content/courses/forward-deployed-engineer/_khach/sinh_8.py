"""Phần Chương 8 của sinh_ma.py: đóng gói thật, cài thật vào một thư mục trống, làm hỏng, khôi phục. Trả về các kết quả in trong bài."""
import difflib, hashlib, os, re, shutil, socket, subprocess, sys, tempfile
from ban_sua import sua
GOC = os.path.dirname(os.path.abspath(__file__))

def xau(thu_muc, doi_ten, bat_buoc=False):
    """Bản mới có đụng cấu trúc dữ liệu: thêm một cột (lành), hay đổi tên một cột (chặn đường lùi)."""
    CUOI = '''WHEN OLD.trang_thai = 'xong' BEGIN SELECT RAISE(ABORT, 'phiếu đã gửi rồi'); END;""" % GIU_LOG)\n'''; ra = []
    for f in ('kho_duyet.py', 'trang_duyet.py') if doi_ten else ('kho_duyet.py',):
        with open(f'{thu_muc}/{f}', encoding='utf-8') as t: cu = t.read()
        moi = cu.replace('nguoi_giu', 'ai_giu') if doi_ten else cu
        if f == 'kho_duyet.py':
            assert moi.count(CUOI) == 1; dong = """    if 'nguoi_giu' in [c[1] for c in con.execute('PRAGMA table_info(phieu)')]:\n        con.execute('ALTER TABLE phieu RENAME COLUMN nguoi_giu TO ai_giu')\n""" if doi_ten else """    if 'ghi_chu' not in [c[1] for c in con.execute('PRAGMA table_info(phieu)')]:\n        con.execute('ALTER TABLE phieu ADD COLUMN ghi_chu TEXT')\n"""
            if bat_buoc: dong += "    con.execute('CREATE TRIGGER IF NOT EXISTS phai_co_nguon BEFORE INSERT ON phieu WHEN NEW.ghi_chu IS NULL BEGIN SELECT RAISE(IGNORE); END')\n"      # cột mới bắt buộc: bản cũ không biết mà điền
            moi = moi.replace(CUOI, CUOI + dong); ra = dong.rstrip()
        with open(f'{thu_muc}/{f}', 'w', encoding='utf-8') as t: t.write(moi)
    return ra
def chay(K):
    OUT = {}; T = tempfile.mkdtemp(prefix='fde8-'); L = f'{T}/lam'; M = f'{T}/tro-ly'
    shutil.copytree(K, L, ignore=shutil.ignore_patterns('la', '__pycache__', 'zip')); os.makedirs(M)
    for f in ('cai_dat.py', 'van_hanh.py', 'thu_so_tay.py', 'SO-TAY-VAN-HANH.md'): shutil.copy(f'{GOC}/bai/{f}', M)
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); cong = str(s.getsockname()[1])
    env = {**os.environ, 'CONG': cong, 'PYTHONDONTWRITEBYTECODE': '1', 'PYTHONIOENCODING': 'utf-8'}
    env.pop('GIO_DAU', None); env.pop('TZ', None)
    def ch(ten, lenh, o=M, them=None, duoc_hong=False):
        r = subprocess.run([sys.executable, *lenh] if isinstance(lenh, list) else [sys.executable, *lenh.split()], cwd=o, capture_output=True, text=True, env={**env, **(them or {})})
        assert duoc_hong or r.returncode == 0, (ten, lenh, r.stdout[-900:], r.stderr[-900:])
        chu = (r.stdout + (r.stderr if duoc_hong else '')).rstrip()
        for a, b in ((cong, '8098'), (r'duyet-\d{8}-\d{6}', 'duyet-20270108-180000'), (r'trong \d+\.\d giây', 'trong 0.0 giây')): chu = re.sub(a, b, chu)      # cổng, giờ sao lưu và phần mười giây đổi theo lần chạy
        if ten: OUT[ten] = chu
        return chu
    ma = lambda t: hashlib.sha256(open(f'{L}/{t}', 'rb').read()).hexdigest()[:16]
    truoc = {f: open(f'{L}/{f}', encoding='utf-8').read() for f in os.listdir(L) if f.endswith('.py')}
    def khac(ten, ds):                                     # đúng những dòng học viên phải sửa
        ra = []
        for f in ds:
            nay = open(f'{L}/{f}', encoding='utf-8').read(); d = list(difflib.unified_diff(truoc[f].splitlines(), nay.splitlines(), f, f, n=1, lineterm=''))[2:]
            ra += [f'--- {f}'] + [x for x in d]; truoc[f] = nay
        OUT[ten] = '\n'.join(ra)
    for f in ('han-muc.json', 'da-tieu.json'):
        if os.path.exists(f'{L}/{f}'): os.remove(f'{L}/{f}')
    try:
        ch(None, 'mot_ngay.py', L); OUT['8_nhat_ky_cu'] = ch(None, 'thu_nhat_ky.py', L)
        ch('8_goi_1_0', 'dong_goi.py 1.0', L)
        ch('8_cai_sai', f'cai_dat.py cai ../lam/tro-ly-1.0.zip 3e65 540a 44b1 587f', duoc_hong=True)
        ch('8_cai', f'cai_dat.py cai ../lam/tro-ly-1.0.zip {ma("tro-ly-1.0.zip")}'); ch('8_dung', 'cai_dat.py dung 1.0')
        ch(None, ['cat_csdl.py', '2026-11-24 10:36:00', f'{M}/du-lieu/cotrang.db'], L); ch('8_nap_dau', 'van_hanh.py nap')
        ch('8_bat', 'van_hanh.py bat'); ch('8_sao_luu', 'van_hanh.py sao-luu'); ch('8_trang_thai', 'van_hanh.py trang-thai', duoc_hong=True)
        ch('8_kiem_lai', 'cai_dat.py kiem-lai'); q = f'{M}/chay/1.0/chuong-trinh/quyen.py'; goc = open(q, encoding='utf-8').read()
        open(q, 'w', encoding='utf-8').write(goc + '# sửa nhanh cho kịp\n'); ch('8_kiem_lai_khac', 'cai_dat.py kiem-lai', duoc_hong=True); open(q, 'w', encoding='utf-8').write(goc)
        # hỏng 1: CSDL của trang bị ghi đè nửa chừng
        ch(None, 'van_hanh.py tat')
        with open(f'{M}/du-lieu/duyet.db', 'r+b') as f: f.seek(100); f.write(b'x' * 6000)
        ch('8_bat_hong', 'van_hanh.py bat', duoc_hong=True); ch('8_khoi_phuc', 'van_hanh.py khoi-phuc'); ch(None, 'van_hanh.py bat')
        # hỏng 2: mất điện giữa lúc ghi, còn sót tệp -journal, rồi mới khôi phục
        ch(None, 'van_hanh.py sao-luu'); ch(None, 'van_hanh.py tat')
        subprocess.run([sys.executable, '-c', "import os, sqlite3\nc = sqlite3.connect('duyet.db', isolation_level=None)\nc.execute('PRAGMA cache_size = 5')\nc.execute('PRAGMA cache_spill = 5')\nc.execute('BEGIN')\nc.execute(\"UPDATE phieu SET loi_nhan = loi_nhan || ?\", ('x' * 9000,))\nos._exit(9)"], cwd=f'{M}/du-lieu')
        assert os.path.exists(f'{M}/du-lieu/duyet.db-journal'); ch(None, 'van_hanh.py khoi-phuc'); assert not os.path.exists(f'{M}/du-lieu/duyet.db-journal') and any(t.endswith('.db-journal') for t in os.listdir(f'{M}/du-lieu')); ch(None, 'van_hanh.py bat'); assert '22 phiếu' in ch(None, 'van_hanh.py sao-luu')
        # bản 1.1
        sua(L, '1.1'); khac('8_diff_1_1', ['kho_duyet.py']); OUT['8_nhat_ky_moi'] = ch(None, 'thu_nhat_ky.py', L); ch(None, 'dong_goi.py 1.1', L)
        ch('8_phieu_1_1', ['phieu_doi.py', 'tro-ly-1.0.zip', 'tro-ly-1.1.zip', 'Tuần đầu chỉ Linh thấy câu nháp, chị Hạnh quyết. Sửa luôn một lỗi: trợ lý đang tắt mà nhật ký vẫn ghi là có câu nháp.'], L)
        ch(None, f'cai_dat.py cai ../lam/tro-ly-1.1.zip {ma("tro-ly-1.1.zip")}'); ch(None, 'cai_dat.py dung 1.1'); ch('8_so_tay', 'thu_so_tay.py')
        # gõ lui hai lần: không được quay lại bản vừa bỏ
        ch(None, 'cai_dat.py dung 1.1'); ch('8_lui', 'cai_dat.py lui'); ch('8_lui_nua', 'cai_dat.py lui'); ch(None, 'cai_dat.py dung 1.1')
        # một bản đổi tên cột: cửa phải chặn; và nếu vẫn cố đưa lên rồi lùi thì trang chết
        X = f'{T}/xau'; shutil.copytree(L, X); xau(X, doi_ten=False); ch(None, 'dong_goi.py 1.2-thu', X); OUT['8_lui_them'] = ch(None, 'thu_lui.py tro-ly-1.1.zip tro-ly-1.2-thu.zip', X)
        shutil.rmtree(X); shutil.copytree(L, X); xau(X, doi_ten=False, bat_buoc=True); k = f'{X}/kho_duyet.py'; s = open(k, encoding='utf-8').read(); s = s.replace("INTO phieu (so, luc, khach, loi_nhan, nhan, nhap, su_that, luu_y) VALUES (?,?,?,?,?,?,?,?)", "INTO phieu (so, luc, khach, loi_nhan, nhan, nhap, su_that, luu_y, ghi_chu) VALUES (?,?,?,?,?,?,?,?,0)"); open(k, 'w', encoding='utf-8').write(s); ch(None, 'dong_goi.py 1.2-thu', X); OUT['8_lui_im'] = ch(None, 'thu_lui.py tro-ly-1.1.zip tro-ly-1.2-thu.zip', X); assert 'không vào được' in OUT['8_lui_im'], OUT['8_lui_im']
        shutil.rmtree(X); shutil.copytree(L, X); OUT['8_diff_xau'] = xau(X, doi_ten=True); ch(None, 'dong_goi.py 1.2-thu', X); OUT['8_lui_xau'] = ch(None, 'thu_lui.py tro-ly-1.1.zip tro-ly-1.2-thu.zip', X)
        p = subprocess.run([sys.executable, 'phieu_doi.py', 'tro-ly-1.1.zip', 'tro-ly-1.2-thu.zip', 'Đổi tên một cột cho dễ hiểu.'], cwd=X, capture_output=True, text=True, env=env); assert p.returncode == 1 and 'cai_dat.py' not in p.stdout; OUT['8_phieu_xau'] = (p.stdout + p.stderr).strip()
        ch(None, 'van_hanh.py tat'); ch(None, 'van_hanh.py bat'); ch(None, 'van_hanh.py sao-luu'); ch(None, f'cai_dat.py cai ../xau/tro-ly-1.2-thu.zip {hashlib.sha256(open(f"{X}/tro-ly-1.2-thu.zip", "rb").read()).hexdigest()}')
        ch(None, 'cai_dat.py dung 1.2-thu'); ch(None, 'van_hanh.py tat'); ch(None, 'van_hanh.py bat'); ch(None, 'cai_dat.py lui'); ch(None, 'van_hanh.py tat'); ch('8_bat_sau_lui', 'van_hanh.py bat', duoc_hong=True); assert 'KHÔNG dùng được' in OUT['8_bat_sau_lui']
        ch('8_khoi_phuc_sau_lui', 'van_hanh.py khoi-phuc'); ch(None, 'van_hanh.py bat')
        # mất hẳn duyet.db: không được tự tạo cái trống
        ch(None, 'van_hanh.py tat'); os.remove(f'{M}/du-lieu/duyet.db'); ch('8_mat_tep', 'van_hanh.py bat', duoc_hong=True); assert 'KHÔNG bật' in OUT['8_mat_tep'] and not os.path.exists(f'{M}/du-lieu/duyet.db'); ch(None, 'van_hanh.py khoi-phuc'); ch(None, 'van_hanh.py bat')
        # mất điện giữa lần cài đầu: chưa đổi tên thư mục thì coi như chưa cài
        D2 = f'{T}/moi'; os.makedirs(D2); shutil.copy(f'{GOC}/bai/cai_dat.py', D2)
        subprocess.run([sys.executable, '-c', "import os, sys, cai_dat\nn = [0]\nr = os.replace\ndef dut(a, b):\n    n[0] += 1\n    if n[0] == 3: os._exit(9)\n    r(a, b)\nos.replace = dut\ncai_dat.cai(*sys.argv[1:])", f'{L}/tro-ly-1.0.zip', ma('tro-ly-1.0.zip')], cwd=D2, env=env)
        assert not os.path.exists(f'{D2}/chay/1.0'); assert 'Đã cài bản 1.0, thêm 5 tệp' in ch(None, f'cai_dat.py cai {L}/tro-ly-1.0.zip {ma("tro-ly-1.0.zip")}', D2)
        # bản 1.2
        ch('8_su_co', 'su_co.py', L); ds = ['trang_duyet.py', 'soan_ngay.py', 'giam_sat.py', 'don_dem.py']; sua(L, '1.2'); khac('8_diff_1_2', ds); ch('8_su_co_sua', 'su_co.py da-sua', L); ch(None, 'dong_goi.py 1.2', L)
        ch(None, f'cai_dat.py cai ../lam/tro-ly-1.2.zip {ma("tro-ly-1.2.zip")}'); ch(None, 'cai_dat.py dung 1.2'); ch(None, 'van_hanh.py tat'); ch(None, 'van_hanh.py bat', them={'TZ': 'UTC'}); assert 'ổn   đồng hồ' in ch(None, 'van_hanh.py trang-thai', them={'TZ': 'UTC'}, duoc_hong=True)
        # phiếu mới trong ngày vào trang mà không bật lại; dọn đêm; đồng hồ thật
        os.remove(f'{M}/du-lieu/cotrang.db'); ch(None, ['cat_csdl.py', '2026-11-24 11:30:00', f'{M}/du-lieu/cotrang.db'], L); ch('8_nap', 'van_hanh.py nap'); assert 'thêm 0 phiếu' in ch(None, 'van_hanh.py nap'); assert 'xoá 0 dòng nhật ký, 0 phiếu' in ch(None, 'van_hanh.py don-dem')
        ch(None, ['-c', f"import sys; sys.path.insert(0, '{M}/chay/1.2/chuong-trinh'); import kho_duyet as k; k.ghi(k.mo(), 1803870000, None, 'tự động', 'dọn dẹp')"], f'{M}/du-lieu'); ch('8_don_dem', 'van_hanh.py don-dem', them={'GIO_DAU': '2027-03-01 19:00:00'}); assert ' 32 phiếu' in OUT['8_don_dem'], OUT['8_don_dem']
        open(f'{M}/GIO_DAU', 'w').write('bay-gio'); assert 'giờ thật' in ch(None, 'van_hanh.py trang-thai', duoc_hong=True)
        goi = f'{T}/goi'; shutil.unpack_archive(f'{L}/tro-ly-1.0.zip', goi); OUT['8_goi_sach'] = ch(None, ['tim_con_sot.py', goi], L)
    finally:
        subprocess.run([sys.executable, 'van_hanh.py', 'tat'], cwd=M, capture_output=True, env=env); shutil.rmtree(T, ignore_errors=True)
    return OUT
if __name__ == '__main__':
    for k, v in chay(sys.argv[1]).items(): print(f'== {k}\n{v}')
