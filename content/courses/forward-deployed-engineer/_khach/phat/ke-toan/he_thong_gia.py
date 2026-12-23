#!/usr/bin/env python3
"""Ba hệ thống GIẢ của khách, chạy trên máy bạn: phần mềm kế toán cũ, Odoo, Jira. / Three FAKE systems on your own machine.

    python3 he_thong_gia.py            rồi mở cửa sổ terminal thứ hai / then open a second terminal
Dừng: Ctrl+C. Dữ liệu nằm trong RAM, chạy lại là sạch. / Data lives in memory; a restart cleans it.

Phần mềm kế toán cố ý khó chịu như thật: chậm, thỉnh thoảng lỗi, và tài liệu của nó viết sai.
The accounting software misbehaves on purpose, like the real one: slow, sometimes failing, with a manual that is wrong.
"""
import json, os, re, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

CONG = int(os.environ.get('FDE_CONG', '8099'))
KHOA = {'ke-toan': 'khoa-tap-ke-toan', 'odoo': 'khoa-tap-odoo'}      # khoá để tập, không mở được gì ngoài đời
khoa_ghi = threading.Lock()
phieu, su_kien, dem, issue = [], [], {'post': 0}, []
doi_tac = [{'id': 7, 'name': 'Shop Phụ kiện An Khang', 'phone': '0900000003', 'comment': False}, {'id': 9, 'name': 'Shop Mỹ phẩm Vy', 'phone': '0900 000 010', 'comment': False}]
# Sự kiện "đã đối soát" mà phần mềm kế toán phát ra: có cái tới hai lần, có cái tới sai thứ tự
for so, ma in ((1, 'CT118007'), (2, 'CT118008'), (4, 'CT118011'), (3, 'CT118010'), (4, 'CT118011'), (5, 'CT118014')):
    su_kien.append({'id': so, 'loai': 'da_doi_soat', 'maDon': ma})


class May(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def tra(self, ma, o, cho=0):
        if cho: time.sleep(cho)
        than = json.dumps(o, ensure_ascii=False).encode()
        try:
            self.send_response(ma); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(than)))
            if ma == 503: self.send_header('Retry-After', '1')
            self.end_headers(); self.wfile.write(than)
        except (BrokenPipeError, ConnectionResetError): pass            # bên gọi đã bỏ đi vì chờ lâu

    def than(self):
        try: return json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
        except ValueError: return None

    def do_GET(self):
        u = urlparse(self.path); q = {k: v[0] for k, v in parse_qs(u.query).items()}
        if self.headers.get('X-Khoa') != KHOA['ke-toan']: return self.tra(200, {'ok': False, 'loi': 'sai khoa'})   # vâng, 200
        if u.path == '/api/phieu-thu':
            ds = [p for p in phieu if q.get('ghiChu') in (None, p['ghiChu'])]; tr = int(q.get('trang', 1))
            return self.tra(200, {'ok': True, 'tong': len(ds), 'phieu': ds[(tr - 1) * 20:tr * 20]})
        if u.path == '/api/su-kien': return self.tra(200, {'ok': True, 'suKien': [s for s in su_kien if s['id'] > int(q.get('sau', 0))]})
        self.tra(200, {'ok': False, 'loi': 'khong co chuc nang nay'})

    def do_POST(self):
        o = self.than(); u = self.path
        if u.startswith('/json/2/'): return self.odoo(u, o)
        if u == '/rest/api/3/issue': return self.jira(o)
        if self.headers.get('X-Khoa') != KHOA['ke-toan']: return self.tra(200, {'ok': False, 'loi': 'sai khoa'})
        if u != '/api/phieu-thu' or o is None: return self.tra(200, {'ok': False, 'loi': 'khong hieu yeu cau'})
        if not re.fullmatch(r'\d\d/\d\d/\d{4}', str(o.get('ngay', ''))): return self.tra(200, {'ok': False, 'loi': 'ngay sai'})
        if not isinstance(o.get('soTien'), str): return self.tra(200, {'ok': False, 'loi': 'soTien phai la chuoi'})
        if not o['soTien'].isdigit() or int(o['soTien']) == 0: return self.tra(200, {'ok': False, 'loi': 'soTien khong hop le'})
        with khoa_ghi:
            dem['post'] += 1; n = dem['post']
            if n % 7 == 0: return self.tra(503, {'ok': False, 'loi': 'may ban'})                 # chưa ghi gì
            phieu.append({'so': f'PT{len(phieu) + 1:05d}', 'maDon': o.get('maDon', ''), 'soTien': o['soTien'], 'ngay': o['ngay'], 'ghiChu': o.get('ghiChu', '')})
            so = phieu[-1]['so']
        self.tra(200, {'ok': True, 'so': so}, cho=.7 if n % 5 == 0 else 0)                        # đã ghi rồi, mà trả lời chậm

    def odoo(self, u, o):
        """Mô phỏng theo tài liệu JSON-2 của Odoo 19 (câu lỗi ngoài đời có thể khác): POST /json/2/<model>/<method>, Authorization: Bearer <khoá API>."""
        if (self.headers.get('Authorization') or '').lower() != 'bearer ' + KHOA['odoo']: return self.tra(401, {'name': 'werkzeug.exceptions.Unauthorized', 'message': 'Invalid apikey', 'arguments': ['Invalid apikey', 401], 'context': {}, 'debug': ''})
        _, _, _, model, method = u.split('/')
        if model != 'res.partner': return self.tra(403, {'name': 'odoo.exceptions.AccessError', 'message': f'You are not allowed to access {model}', 'arguments': [], 'context': {}, 'debug': ''})
        if method == 'search_read':
            ds = [d for d in doi_tac if all(op == '=' and d.get(f) == v or op == 'ilike' and str(v).lower() in str(d.get(f)).lower() for f, op, v in o.get('domain', []))]
            return self.tra(200, [{k: d[k] for k in ['id'] + [f for f in o.get('fields', d) if f != 'id']} for d in ds])
        if method == 'write':
            for d in doi_tac:
                if d['id'] in o.get('ids', []): d.update(o['vals'])
            return self.tra(200, True)
        self.tra(422, {'name': 'builtins.TypeError', 'message': f'unknown method {method}', 'arguments': [], 'context': {}, 'debug': ''})

    def jira(self, o):
        """Mô phỏng theo tài liệu Jira Cloud REST v3 (câu lỗi ngoài đời có thể khác): POST /rest/api/3/issue, HTTP Basic (email + API token)."""
        if not (self.headers.get('Authorization') or '').startswith('Basic '): return self.tra(401, {'errorMessages': ['You are not authenticated.'], 'errors': {}})
        f = (o or {}).get('fields', {}); thieu = {k: f'{k} is required.' for k in ('project', 'issuetype', 'summary') if not f.get(k)}
        if thieu: return self.tra(400, {'errorMessages': [], 'errors': thieu})
        issue.append(f); k = f"{f['project']['key']}-{len(issue)}"
        self.tra(201, {'id': str(10000 + len(issue)), 'key': k, 'self': f'http://127.0.0.1:{CONG}/rest/api/3/issue/{10000 + len(issue)}'})


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
    print(f'Hệ thống giả chạy ở http://127.0.0.1:{CONG}  (Ctrl+C để dừng / to stop)', flush=True)
    try: ThreadingHTTPServer(('127.0.0.1', CONG), May).serve_forever()
    except KeyboardInterrupt: pass
