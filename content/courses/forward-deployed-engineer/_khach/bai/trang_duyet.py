import json, os, sys, time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import kho_duyet as kho
from tu_dung import xet_tu_dung

# Đăng nhập giả để tập. Ngoài đời, tên người dùng lấy từ phiên đăng nhập của khách (bài 4.5), KHÔNG lấy từ trình duyệt gửi lên.
NGUOI = {'linh': {'ten': 'Linh', 'nhom': ['cskh'], 'dang_lam': True}, 'phuc': {'ten': 'Phúc', 'nhom': ['cskh'], 'dang_lam': True},
         'hanh': {'ten': 'Hạnh', 'nhom': ['cskh', 'cskh-truong-nhom'], 'dang_lam': True}, 'khoa': {'ten': 'Khoa', 'nhom': ['it'], 'dang_lam': True}}
GIO_DAU, NHANH = os.environ.get('GIO_DAU', '2026-11-24 10:36:00'), float(os.environ.get('NHANH', '1'))
DAU = time.time() if GIO_DAU == 'bay-gio' else datetime.fromisoformat(GIO_DAU).timestamp()
CONG = int(os.environ.get('CONG', '8098'))
CHUONG = 300                                               # giây: phiếu chờ quá mức này thì kêu
bat_dau = time.monotonic()

def bay_gio():
    """Đồng hồ tập: ngày 24/11, chạy từ GIO_DAU. NHANH=60 thì một giây là một phút. GIO_DAU=bay-gio là giờ thật."""
    return DAU + (time.monotonic() - bat_dau) * NHANH

class Trang(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def tra(self, ma, than, kieu='application/json'):
        than = than if isinstance(than, bytes) else json.dumps(than, ensure_ascii=False).encode()
        self.send_response(ma)
        for k, v in (('Content-Type', kieu + '; charset=utf-8'), ('Content-Length', str(len(than))), ('Cache-Control', 'no-store'),
                     ('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'")):
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(than)

    def do_GET(self):
        if self.path in ('/', '/trang.js'):
            ten = 'trang.html' if self.path == '/' else 'trang.js'
            with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), ten), 'rb') as f:          # nằm cạnh chương trình, không nằm cạnh dữ liệu
                return self.tra(200, f.read(), 'text/html' if ten.endswith('html') else 'text/javascript')
        self.lam({})

    def dung_nha(self):
        """Trang web lạ có thể đổi tên miền của nó trỏ về 127.0.0.1. Khi đó header Host vẫn mang tên của nó."""
        if self.headers.get('Host') in (f'127.0.0.1:{CONG}', f'localhost:{CONG}'):
            return True
        self.tra(403, {'loi': 'sai địa chỉ'})

    def do_POST(self):
        if self.headers.get('Content-Type') != 'application/json':      # trang web lạ không gửi được kiểu này nếu ta không cho phép
            return self.tra(415, {'loi': 'chỉ nhận JSON'})
        try:
            o = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
        except ValueError:
            return self.tra(400, {'loi': 'yêu cầu không phải JSON'})
        self.lam(o)

    def lam(self, o):
        if not self.dung_nha():
            return
        nguoi, gio, con = NGUOI.get(self.headers.get('X-Nguoi', '')), bay_gio(), kho.mo()
        try:
            if not nguoi:
                return self.tra(401, {'loi': 'chưa đăng nhập'})
            self.tra(200, self.viec(self.path, o, nguoi, gio, con))
        except kho.Chan as loi:
            self.tra(409, {'loi': str(loi)})
        except (KeyError, TypeError, ValueError):
            self.tra(400, {'loi': 'yêu cầu không đúng dạng'})
        finally:
            con.close()

    def viec(self, duong, o, nguoi, gio, con):
        if duong == '/api/hang':
            toi = datetime.fromtimestamp(gio).isoformat(' ')[:19]
            ds = con.execute("SELECT so, luc, khach, loi_nhan, nhan, nguoi_giu, giu_toi FROM phieu WHERE trang_thai = 'cho' AND luc <= ? ORDER BY luc", (toi,)).fetchall()
            return {'gio': toi, 'nhanh': NHANH, 'tro_ly': kho.tro_ly_bat(con), 'phieu': [
                {'so': p['so'], 'luc': p['luc'][11:16], 'khach': p['khach'], 'loi_nhan': p['loi_nhan'], 'nhan': p['nhan'], 'ai_giu': p['nguoi_giu'] if p['giu_toi'] >= gio else None,
                 'keu': gio - datetime.fromisoformat(p['luc']).timestamp() > CHUONG} for p in ds]}
        if duong == '/api/mo':
            return kho.giu_phieu(con, int(o['so']), nguoi, gio)
        if duong == '/api/giu-them':
            return kho.giu_them(con, int(o['so']), nguoi, gio) or {}
        if duong == '/api/tha':
            return kho.tha(con, int(o['so']), nguoi, gio) or {}
        if duong == '/api/gui':
            y_nguyen = kho.gui(con, int(o['so']), nguoi, o['cau'], gio, bool(o.get('da_goi')), o.get('bo_vi'), bool(o.get('chac')))
            return {'y_nguyen': y_nguyen, 'da_dung': xet_tu_dung(con, gio)}
        if duong == '/api/cong-tac':
            return kho.bat_tat(con, nguoi, bool(o['bat']), gio, str(o.get('vi_sao', ''))[:200]) or {}
        raise kho.Chan('không có việc này')

if __name__ == '__main__':
    con = kho.mo()
    kho.nap(con, sys.argv[1] if len(sys.argv) > 1 else 'nhap-2026-11-24.json')
    con.close()
    print(f'Mở http://127.0.0.1:{CONG}  (Ctrl+C để dừng). BẢN TẬP: chưa đăng nhập thật, chưa gửi tin cho khách.', flush=True)
    ThreadingHTTPServer(('127.0.0.1', CONG), Trang).serve_forever()
