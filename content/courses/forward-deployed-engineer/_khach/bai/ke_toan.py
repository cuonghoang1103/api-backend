import http.client, json, os, urllib.error, urllib.parse, urllib.request

GOC = f"http://127.0.0.1:{os.environ.get('FDE_CONG', '8099')}/api"
CHO = 0.4                                          # giây; phần mềm này bình thường trả lời ngay

class TamThoi(Exception):
    """Có thể thử lại: máy bận, mất mạng, chờ quá lâu."""

class TuChoi(Exception):
    """Riêng việc này sai, thử lại cũng vô ích."""

class SaiKhoa(Exception):
    """Không việc nào gửi được cả: dừng hết, đừng đánh hỏng từng việc."""

def hieu(ma_http, o):
    """Một chỗ duy nhất quyết định câu trả lời này nghĩa là gì."""
    if ma_http >= 500 or ma_http == 429:
        raise TamThoi(f'HTTP {ma_http}')
    if ma_http in (401, 403) or o.get('loi') == 'sai khoa':
        raise SaiKhoa(o.get('loi', f'HTTP {ma_http}'))
    if ma_http >= 400 or not o.get('ok'):          # phần mềm này báo lỗi mà vẫn trả mã 200
        raise TuChoi(o.get('loi', f'HTTP {ma_http}'))
    return o

def goi(cach, duong, than=None):
    yc = urllib.request.Request(GOC + duong, method=cach, headers={'X-Khoa': os.environ.get('KT_KHOA', 'khoa-tap-ke-toan'), 'Content-Type': 'application/json'},
                                data=json.dumps(than).encode() if than is not None else None)
    try:
        with urllib.request.urlopen(yc, timeout=CHO) as r:
            return hieu(r.status, json.loads(r.read()))
    except urllib.error.HTTPError as loi:
        return hieu(loi.code, {})
    except (OSError, http.client.HTTPException, ValueError) as loi:   # hết giờ chờ, đứt kết nối, trang "bảo trì" không phải JSON
        raise TamThoi(type(loi).__name__)

def tao_phieu(ma_don, tien, ngay, ghi_chu=''):
    """ngay: '2026-11-19'. Hàm này đổi sang đúng dạng mà phần mềm chịu nhận."""
    nam, thang, ng = ngay.split('-')
    return goi('POST', '/phieu-thu', {'maDon': ma_don, 'soTien': str(tien), 'ngay': f'{ng}/{thang}/{nam}', 'ghiChu': ghi_chu})['so']

def tim_phieu(ghi_chu):
    return goi('GET', '/phieu-thu?' + urllib.parse.urlencode({'ghiChu': ghi_chu}))['phieu']

def moi_phieu():
    ra, trang = [], 1
    while True:
        o = goi('GET', f'/phieu-thu?trang={trang}')
        ra += o['phieu']
        if len(ra) >= o['tong'] or not o['phieu']:
            return ra
        trang += 1
