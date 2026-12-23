import json, os, time, urllib.error, urllib.request

GOC = f"http://127.0.0.1:{os.environ.get('FDE_CONG', '8099')}/api"
TAI_LIEU = {'maDon': 'CT118007', 'soTien': 45000, 'ngay': '2026-11-19', 'ghiChu': ''}     # chép y từ tài liệu
DUNG = {**TAI_LIEU, 'ngay': '19/11/2026', 'soTien': '45000'}
THU = [
    ('đúng như tài liệu', 'POST', TAI_LIEU, 'khoa-tap-ke-toan'),
    ('đổi ngày kiểu Việt', 'POST', {**TAI_LIEU, 'ngay': '19/11/2026'}, 'khoa-tap-ke-toan'),
    ('tiền viết thành chuỗi', 'POST', DUNG, 'khoa-tap-ke-toan'),
    ('gửi lại y như vậy', 'POST', DUNG, 'khoa-tap-ke-toan'),
    ('số tiền 0 đồng', 'POST', {**DUNG, 'soTien': '0'}, 'khoa-tap-ke-toan'),
    *[(f'gửi lần thứ {n}', 'POST', DUNG, 'khoa-tap-ke-toan') for n in range(3, 8)],
    ('khoá sai', 'GET', None, 'sai'),
    ('xem các phiếu', 'GET', None, 'khoa-tap-ke-toan'),
]

def goi(cach, than, khoa):
    yc = urllib.request.Request(GOC + '/phieu-thu', method=cach, headers={'X-Khoa': khoa, 'Content-Type': 'application/json'},
                                data=json.dumps(than).encode() if than else None)
    dau = time.monotonic()
    try:
        with urllib.request.urlopen(yc, timeout=5) as r:
            ma, chu = r.status, r.read()
    except urllib.error.HTTPError as loi:                  # 4xx, 5xx vẫn có thân để đọc
        ma, chu = loi.code, loi.read()
    return ma, json.loads(chu), time.monotonic() - dau

if __name__ == '__main__':
    mau = []
    for ten, cach, than, khoa in THU:
        ma, o, giay = goi(cach, than, khoa)
        mau.append({'ten': ten, 'ma': ma, 'than': o})
        gon = {**o, 'phieu': f"({len(o['phieu'])} phiếu)"} if 'phieu' in o else o
        print(f'{ten:22} {ma}  {gon}' + ('   CHẬM' if giay > 0.5 else ''))
    with open('mau.json', 'w', encoding='utf-8') as f:
        json.dump(mau, f, ensure_ascii=False, indent=1)
