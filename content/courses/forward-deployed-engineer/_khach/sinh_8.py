"""Phần Chương 8 của sinh_ma.py: đóng gói thật, cài thật vào một thư mục trống, làm hỏng, khôi phục. Trả về các kết quả in trong bài."""
import difflib, hashlib, os, re, shutil, socket, subprocess, sys, tempfile
from ban_sua import sua
GOC = os.path.dirname(os.path.abspath(__file__))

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
        ch(None, ['cat_csdl.py', '2026-11-24 10:36:00', f'{M}/du-lieu/cotrang.db'], L); ch(None, '../chay/1.0/chuong-trinh/lam_sach.py', f'{M}/du-lieu'); ch(None, '../chay/1.0/chuong-trinh/soan_ngay.py 2026-11-24', f'{M}/du-lieu')
        ch('8_bat', 'van_hanh.py bat'); ch('8_sao_luu', 'van_hanh.py sao-luu'); ch('8_trang_thai', 'van_hanh.py trang-thai')
        ch('8_kiem_lai', 'cai_dat.py kiem-lai'); q = f'{M}/chay/1.0/chuong-trinh/quyen.py'; goc = open(q, encoding='utf-8').read()
        open(q, 'w', encoding='utf-8').write(goc + '# sửa nhanh cho kịp\n'); ch('8_kiem_lai_khac', 'cai_dat.py kiem-lai', duoc_hong=True); open(q, 'w', encoding='utf-8').write(goc)
        # hỏng 1: CSDL của trang bị ghi đè nửa chừng
        ch(None, 'van_hanh.py tat')
        with open(f'{M}/du-lieu/duyet.db', 'r+b') as f: f.seek(100); f.write(b'x' * 6000)
        ch('8_bat_hong', 'van_hanh.py bat', duoc_hong=True); ch('8_khoi_phuc', 'van_hanh.py khoi-phuc'); ch(None, 'van_hanh.py bat')
        # bản 1.1
        sua(L, '1.1'); khac('8_diff_1_1', ['kho_duyet.py']); OUT['8_nhat_ky_moi'] = ch(None, 'thu_nhat_ky.py', L); ch(None, 'dong_goi.py 1.1', L)
        ch('8_phieu_1_1', ['phieu_doi.py', 'tro-ly-1.0.zip', 'tro-ly-1.1.zip', 'Tuần đầu chỉ Linh thấy câu nháp, chị Hạnh quyết. Sửa luôn một lỗi: trợ lý đang tắt mà nhật ký vẫn ghi là có câu nháp.'], L)
        ch(None, f'cai_dat.py cai ../lam/tro-ly-1.1.zip {ma("tro-ly-1.1.zip")}'); ch(None, 'cai_dat.py dung 1.1'); ch('8_so_tay', 'thu_so_tay.py')
        # bản 1.2
        ch('8_su_co', 'su_co.py', L); ds = ['trang_duyet.py', 'soan_ngay.py', 'giam_sat.py', 'don_dem.py']; sua(L, '1.2'); khac('8_diff_1_2', ds); ch('8_su_co_sua', 'su_co.py da-sua', L); ch(None, 'dong_goi.py 1.2', L)
        ch(None, f'cai_dat.py cai ../lam/tro-ly-1.2.zip {ma("tro-ly-1.2.zip")}'); ch(None, 'cai_dat.py dung 1.2'); ch(None, 'van_hanh.py tat'); ch(None, 'van_hanh.py bat', them={'TZ': 'UTC'}); assert 'ổn   đồng hồ' in ch(None, 'van_hanh.py trang-thai', them={'TZ': 'UTC'})
        goi = f'{T}/goi'; shutil.unpack_archive(f'{L}/tro-ly-1.0.zip', goi); OUT['8_goi_sach'] = ch(None, ['tim_con_sot.py', goi], L)
    finally:
        subprocess.run([sys.executable, 'van_hanh.py', 'tat'], cwd=M, capture_output=True, env=env); shutil.rmtree(T, ignore_errors=True)
    return OUT
if __name__ == '__main__':
    for k, v in chay(sys.argv[1]).items(): print(f'== {k}\n{v}')
