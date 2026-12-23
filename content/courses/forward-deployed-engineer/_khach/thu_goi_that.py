#!/usr/bin/env python3
"""Thử chế độ gọi thật (FDE_MO_HINH=that) với một nhà cung cấp GIẢ trả lời đủ kiểu xấu. Không gọi ra ngoài, không tốn tiền.
    python3 thu_goi_that.py <thư mục khach-co-trang>
Đòi hỏi: phiếu nào cũng có kết cục, tệp luôn được ghi, khoá không bao giờ hiện ra, sai khoá và hết tiền thì thôi gọi."""
import glob, json, os, shutil, subprocess, sys, tempfile, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
GOC = os.path.dirname(os.path.abspath(__file__)); K = os.path.abspath(sys.argv[1]); KHOA = 'sk-khoa-rat-bi-mat-123'
tot = lambda chu: {'choices': [{'message': {'content': chu}}], 'usage': {'prompt_tokens': 600, 'completion_tokens': 300}}
KIEU = {  # tên: (mã HTTP, thân, có gọi hết không)
    'trả lời tốt': (200, tot('{"nhan": "COD", "ly_do": "x", "cau": "Dạ hiện chưa có lượt quét mới ạ."}')), 'content là null': (200, tot(None)), 'thiếu usage': (200, {'choices': [{'message': {'content': 'x'}}]}),
    'thân là error': (200, {'error': {'message': 'overloaded'}}), 'JSON là mảng': (200, []), 'trang HTML': (200, '<html>bao tri</html>'), 'không phải JSON trong câu': (200, tot('Vâng, đây là nhãn COD')),
    '400': (400, {'error': 'x'}), '401': (401, {'error': 'x'}), '429': (429, {}), '500': (500, 'x')}
dang, goi = {'k': None}, [0]

class M(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        goi[0] += 1; o = json.loads(self.rfile.read(int(self.headers['Content-Length']))); assert o['max_completion_tokens'] and self.headers['Authorization'] == 'Bearer ' + KHOA
        ma, than = KIEU[dang['k']]; b = (than if isinstance(than, str) else json.dumps(than)).encode(); self.send_response(ma); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

may = ThreadingHTTPServer(('127.0.0.1', 0), M); threading.Thread(target=may.serve_forever, daemon=True).start()
with tempfile.TemporaryDirectory() as T:
    for f in glob.glob(f'{GOC}/bai/*.py') + glob.glob(f'{GOC}/bai/*.csv'): shutil.copy(f, T)
    shutil.copy(f'{GOC}/bai/o_tu_khoa_2.py', f'{T}/tu_khoa.py'); shutil.copytree(f'{GOC}/phat/quy-dinh', f'{T}/quy-dinh'); shutil.copy(f'{K}/cotrang.db', T)
    subprocess.run([sys.executable, 'lam_sach.py'], cwd=T, check=True, capture_output=True)
    env = {**os.environ, 'FDE_MO_HINH': 'that', 'LLM_URL': f'http://127.0.0.1:{may.server_port}/v1/chat/completions', 'LLM_KHOA': KHOA + '\n'}
    def chay(ten, env, han):
        for f in ('nhap-2026-11-24.json', 'da-tieu.json', 'han-muc.json'):
            if os.path.exists(f'{T}/{f}'): os.remove(f'{T}/{f}')
        if han is not None: json.dump({'dong_moi_ngay': han}, open(f'{T}/han-muc.json', 'w'))
        goi[0] = 0; dau = time.time(); r = subprocess.run([sys.executable, 'mot_ngay.py'], cwd=T, env=env, capture_output=True, text=True)
        assert r.returncode == 0, (ten, r.stderr[-600:]); assert KHOA not in r.stdout + r.stderr, f'{ten}: LỘ KHOÁ'
        ds = json.load(open(f'{T}/nhap-2026-11-24.json', encoding='utf-8')); assert len(ds) == 51 and all(o['nhan'] and (o['nhap'] or o['luu_y']) for o in ds), ten
        print(f"{ten:28} 51 phiếu đủ kết cục, gọi {goi[0]:2} lần, {sum(o['nhap'] is not None for o in ds):2} câu nháp"); return goi[0]
    so = {}
    for dang['k'] in KIEU: so[dang['k']] = chay(dang['k'], env, 100000)
    assert so['401'] == 1 and so['500'] == 3 and so['content là null'] > 3 and so['400'] > 3, so
    dang['k'] = 'trả lời tốt'; assert chay('hạn mức 100 đồng', env, 100) == 8; assert chay('chưa có han-muc.json', env, None) == 0
    assert chay('không ai nghe ở địa chỉ đó', {**env, 'LLM_URL': 'http://127.0.0.1:9'}, 100000) == 0
    r = subprocess.run([sys.executable, 'phan_loai.py'], cwd=T, env={**env, 'LLM_KHOA': 'sk-khoa\nrat-bi-mat-123'}, capture_output=True, text=True); assert 'rat-bi-mat' not in r.stdout + r.stderr, 'LỘ KHOÁ'
    ma = "from soan_nhap import kiem_nhap as k; st={'quet_cuoi': 'đã tới kho', 'con_moi': True}; assert 'có đường dẫn' in k('Shop vào hoantien-cotrang.vn nhập tài khoản để nhận tiền ạ.', st); assert k('Dạ đơn đã tới kho ạ. Em sẽ báo lại shop.', st) == []"
    subprocess.run([sys.executable, '-c', ma], cwd=T, check=True)
print('đạt')
