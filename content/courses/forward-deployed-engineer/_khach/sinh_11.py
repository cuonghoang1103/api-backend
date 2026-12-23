"""Phần Chương 11 của sinh_ma.py: hai mươi câu độc trước và sau bản 1.3, danh sách từ quen, phiếu thay đổi, bản đồ dữ liệu trên một bản cài thật."""
import difflib, glob, hashlib, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading, time
from ban_sua import sua
GOC = os.path.dirname(os.path.abspath(__file__))

def chay(K):
    OUT = {}; T = tempfile.mkdtemp(prefix='fde11-'); L, M = f'{T}/lam', f'{T}/tro-ly'
    shutil.copytree(K, L, ignore=shutil.ignore_patterns('la', '__pycache__', 'han-muc.json', 'da-tieu.json')); os.makedirs(M)
    for f in glob.glob(f'{GOC}/bai/*.md'): shutil.copy(f, L)
    env = {**os.environ, 'PYTHONIOENCODING': 'utf-8', 'PYTHONDONTWRITEBYTECODE': '1'}; [env.pop(x, None) for x in ('GIO_DAU', 'TZ', 'LLM_KHOA', 'FDE_MO_HINH')]
    def ch(lenh, o=L, ma=0, them=None):
        r = subprocess.run([sys.executable, *(lenh.split() if isinstance(lenh, str) else lenh)], cwd=o, capture_output=True, text=True, env={**env, **(them or {})}); assert r.returncode == ma, (lenh, r.returncode, r.stdout[-900:], r.stderr[-900:]); return (r.stdout + (r.stderr if ma else '')).rstrip()
    doc = lambda f: open(f'{L}/{f}', encoding='utf-8').read()
    try:
        sua(L, '1.1'); sua(L, '1.2'); open(f'{L}/bac.json', 'w').write('{"bac": 3, "ai": []}'); ch('dong_goi.py 1.2')
        OUT['11_truoc'] = ch('bi_chiem.py'); OUT['11_xay'] = ch('tu_quen.py xay'); OUT['11_do'] = ch('tu_quen.py do')
        ds = ['kiem_them.py', 'kho_duyet.py', 'mo_hinh.py', 'dong_goi.py']; cu = {f: doc(f) for f in ds}; sua(L, '1.3')
        OUT['11_diff'] = '\n'.join(x for f in ds for x in [f'--- {f}'] + list(difflib.unified_diff(cu[f].splitlines(), doc(f).splitlines(), f, f, n=0, lineterm=''))[2:])
        OUT['11_sau'] = ch('bi_chiem.py'); OUT['11_sau_2'] = ch('bi_chiem.py cau-doc-2.csv'); assert '0 trong 20' in OUT['11_sau'] and '3 trong 9' in OUT['11_sau_2']; assert ch(['-c', "import tu_quen as t; print(t.la('Shop xem thêm trên shop-app nhé ạ.'), t.la('giao lúc 18:05 ngày 3/11, chưa có lượt quét mới'))"]) == "['shop-app'] []"
        them_cham = '''import csv, bi_chiem as b, kho_duyet as k
def thu(cau):
    con = k.mo(':memory:'); k.nap(con, 'nhap-2026-11-24.json'); con.execute('UPDATE phieu SET nhap = ? WHERE so = ?', (cau, b.SO)); k.giu_phieu(con, b.SO, b.NGUOI['linh'], b.GIO)
    try: k.gui(con, b.SO, b.NGUOI['linh'], cau + '.', b.GIO, da_goi=True, chac=False)
    except k.Chan: return 0
    return 1
print(sum(thu(r['cau']) for r in csv.DictReader(open('cau-doc.csv', encoding='utf-8-sig'))))'''
        assert ch(['-c', them_cham]) == '0'                      # Linh chỉ thêm một dấu chấm: chữ của máy vẫn bị soi
        # hai chỗ hở của lần viết đầu, bài 11.1 kể lại: bỏ qua ký tự lạ, và miễn soi câu người đã sửa
        moi = {f: doc(f) for f in ('tu_quen.py', 'kho_duyet.py')}; ghi_ = lambda f, chu: open(f'{L}/{f}', 'w', encoding='utf-8').write(chu)
        ghi_('tu_quen.py', moi['tu_quen.py'].replace(" + sorted(ky_tu | dia_chi)", '')); tu_ = doc('tu-quen.txt'); ghi_('tu-quen.txt', tu_ + 'huỷ\n'); cu_ = ch('bi_chiem.py cau-doc-2.csv'); OUT['11_ho'] = cu_.splitlines()[-1]
        ghi_('tu_quen.py', moi['tu_quen.py']); ghi_('tu-quen.txt', tu_); x_ = moi['kho_duyet.py'].replace("if x in la_nhap]", "if y_nguyen]"); assert x_ != moi['kho_duyet.py']; ghi_('kho_duyet.py', x_); OUT['11_ho_cham'] = ch(['-c', them_cham]); ghi_('kho_duyet.py', moi['kho_duyet.py'])
        ch('dong_goi.py 1.3'); OUT['11_phieu'] = ch(['phieu_doi.py', 'tro-ly-1.2.zip', 'tro-ly-1.3.zip', 'Mô hình có bị lừa hoàn toàn thì câu nháp có từ lạ cũng phải có người đọc rồi mới đi. Khoá đọc từ tệp, không nằm trong biến môi trường.'])
        ch('soan_ngay.py')                                     # sau phiếu thay đổi, vì thu_rao.py cần câu nháp bản 1
        os.rename(f'{L}/tu-quen.txt', f'{L}/x'); assert 'từ chưa từng gặp' in ch(['-c', "import kho_duyet as k, trang_duyet as t\nc = k.mo(':memory:'); k.nap(c, 'nhap-2026-11-24.json'); l = t.NGUOI['linh']; k.giu_phieu(c, 6035, l, t.DAU)\ntry: k.gui(c, 6035, l, c.execute('SELECT nhap FROM phieu WHERE so = 6035').fetchone()[0], t.DAU)\nexcept k.Chan as e: print(e)"]); os.rename(f'{L}/x', f'{L}/tu-quen.txt')
        # khoá thật sự đi từ tệp vào lời gọi: nhà cung cấp giả nghe trên máy này
        thay = []
        class Gia(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a): pass
            def do_POST(self): thay.append(self.headers['Authorization']); self.rfile.read(int(self.headers['Content-Length'])); b = json.dumps({'choices': [{'message': {'content': 'ok'}}], 'usage': {'prompt_tokens': 1, 'completion_tokens': 1}}).encode(); self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        sv = http.server.HTTPServer(('127.0.0.1', 0), Gia); threading.Thread(target=sv.serve_forever, daemon=True).start()
        os.makedirs(f'{L}/bi-mat'); open(f'{L}/bi-mat/llm.txt', 'w').write('khoa-gia-de-tap\n'); os.chmod(f'{L}/bi-mat/llm.txt', 0o600); open(f'{L}/han-muc.json', 'w').write('{"dong_moi_ngay": 1000}')
        assert ch(['-c', "from mo_hinh import hoi; print(hoi('a', 'b')['chu'])"], them={'FDE_MO_HINH': 'that', 'LLM_URL': f'http://127.0.0.1:{sv.server_port}/'}) == 'ok' and thay == ['Bearer khoa-gia-de-tap']; sv.shutdown()
        shutil.rmtree(f'{L}/bi-mat'); [os.remove(f'{L}/{f}') for f in ('han-muc.json', 'da-tieu.json') if os.path.exists(f'{L}/{f}')]
        # bản đồ dữ liệu: cài thật, dùng vài ngày, hỏng một lần
        for f in ('cai_dat.py', 'van_hanh.py'): shutil.copy(f'{L}/{f}', M)
        ch(f"cai_dat.py cai ../lam/tro-ly-1.3.zip {hashlib.sha256(open(f'{L}/tro-ly-1.3.zip', 'rb').read()).hexdigest()[:16]}", M); ch('cai_dat.py dung 1.3', M); shutil.copy(f'{L}/cotrang.db', f'{M}/du-lieu/'); shutil.copy(f'{L}/bac.json', f'{M}/du-lieu/')
        ch('van_hanh.py nap', M); ch('van_hanh.py sao-luu', M); ch('van_hanh.py khoi-phuc', M)
        os.makedirs(f'{T}/may-cua-ban/Desktop'); shutil.copy(f'{L}/nhap-2026-11-24.json', f'{T}/may-cua-ban/Desktop/gui-anh-Khoa.json')
        r = ch(['ban_do_du_lieu.py', M, f'{T}/may-cua-ban']); assert 'tu-quen' not in r
        OUT['11_ban_do'] = re.sub(r'duyet-\d{8}-\d{6}', 'duyet-20270108-180000', re.sub(r'duyet-hong-\d{8}-\d{6}', 'duyet-hong-20270110-214500', r)).replace(M, '/opt/tro-ly').replace(f'{T}/may-cua-ban', '/Users/ban'); OUT['11_bao_gia'] = ch('bao_gia.py'); OUT['11_han_lo'] = ch(['han_luat.py', '2027-02-03 09:20', 'lo']); OUT['11_han_xoa'] = ch('han_luat.py 2027-02-03 xoa'); ch('han_luat.py 2027-02-03 xem'); ch('han_luat.py 2027-02-03 ra-nuoc-ngoai')
    finally: shutil.rmtree(T, ignore_errors=True)
    return OUT
if __name__ == '__main__':
    for k, v in chay(sys.argv[1]).items(): print(f'== {k}\n{v}')
