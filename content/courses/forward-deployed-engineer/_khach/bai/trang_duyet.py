import json, os, sys, time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import kho_duyet as kho
from tu_dung import xet_tu_dung

# Đăng nhập giả để tập. Ngoài đời, tên người dùng lấy từ phiên đăng nhập của khách (bài 4.5), KHÔNG lấy từ trình duyệt gửi lên.
NGUOI = {'linh': {'ten': 'Linh', 'nhom': ['cskh'], 'dang_lam': True}, 'phuc': {'ten': 'Phúc', 'nhom': ['cskh'], 'dang_lam': True},
         'hanh': {'ten': 'Hạnh', 'nhom': ['cskh', 'cskh-truong-nhom'], 'dang_lam': True}, 'khoa': {'ten': 'Khoa', 'nhom': ['it'], 'dang_lam': True}}
DAU, NHANH = datetime.fromisoformat(os.environ.get('GIO_DAU', '2026-11-24 10:36:00')).timestamp(), float(os.environ.get('NHANH', '1'))
CHUONG = 300                                               # giây: phiếu chờ quá mức này thì kêu
bat_dau = time.monotonic()

def bay_gio():
    """Đồng hồ tập: ngày 24/11, chạy từ GIO_DAU. NHANH=60 thì một giây là một phút."""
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
            with open(ten, 'rb') as f:
                return self.tra(200, f.read(), 'text/html' if ten.endswith('html') else 'text/javascript')
        self.lam({})

    def do_POST(self):
        if self.headers.get('Content-Type') != 'application/json':      # trang web lạ không gửi được kiểu này nếu ta không cho phép
            return self.tra(415, {'loi': 'chỉ nhận JSON'})
        self.lam(json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}'))

    def lam(self, o):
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
            return {'gio': toi, 'tro_ly': kho.tro_ly_bat(con), 'phieu': [
                {'so': p['so'], 'luc': p['luc'][11:16], 'khach': p['khach'], 'loi_nhan': p['loi_nhan'], 'nhan': p['nhan'], 'ai_giu': p['nguoi_giu'] if p['giu_toi'] >= gio else None,
                 'keu': gio - datetime.fromisoformat(p['luc']).timestamp() > CHUONG} for p in ds]}
        if duong == '/api/mo':
            return kho.giu_phieu(con, int(o['so']), nguoi, gio)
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
    cong = int(os.environ.get('CONG', '8098'))
    print(f'Mở http://127.0.0.1:{cong}  (Ctrl+C để dừng)', flush=True)
    ThreadingHTTPServer(('127.0.0.1', cong), Trang).serve_forever()
