"""Đổi khoá của nhà cung cấp trong lúc đang chạy. Nhà cung cấp ở đây là giả, chạy ngay trong tệp này."""
import threading, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

con_hieu_luc, lan_cuoi = set(), {}                        # nhà cung cấp biết khoá nào còn dùng được, và lần cuối thấy nó

class NhaCungCap(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        k = self.headers['Authorization']
        lan_cuoi[k] = int(self.path[1:])
        self.send_response(200 if k in con_hieu_luc else 401)
        self.end_headers()

def goi(cong, khoa, luot):
    yc = urllib.request.Request(f'http://127.0.0.1:{cong}/{luot}', headers={'Authorization': khoa})
    try:
        with urllib.request.urlopen(yc) as r:
            return r.status == 200
    except urllib.error.HTTPError:
        return False

def dien(ten, cong, viec):
    """40 lần hỏi liền nhau. `viec` nói ở lần thứ mấy thì ai làm gì."""
    con_hieu_luc.clear(); con_hieu_luc.add('CU'); lan_cuoi.clear()
    dang_dung, hong = ['CU'], []
    for luot in range(1, 41):
        for lam in viec.get(luot, []):
            lam(dang_dung)
        if not goi(cong, dang_dung[0], luot):
            hong.append(luot)
    print(f'{ten}: hỏng {len(hong)} trên 40 lần hỏi' + (f', từ lần {hong[0]} tới lần {hong[-1]}' if hong else ''))
    print(f"     khoá cũ được thấy lần cuối ở lần {lan_cuoi['CU']}")

tao_moi = lambda d: con_hieu_luc.add('MOI')
huy_cu = lambda d: con_hieu_luc.discard('CU')
ghi_tep = lambda d: d.__setitem__(0, 'MOI')

if __name__ == '__main__':
    may = ThreadingHTTPServer(('127.0.0.1', 0), NhaCungCap)
    threading.Thread(target=may.serve_forever, daemon=True).start()
    dien('Huỷ trước, thay sau    ', may.server_port, {15: [huy_cu, tao_moi], 24: [ghi_tep]})
    dien('Tạo, thay, chờ, rồi huỷ', may.server_port, {10: [tao_moi], 15: [ghi_tep], 30: [huy_cu]})
