import json
from ke_toan import SaiKhoa, TamThoi, TuChoi, hieu

MONG = {'đúng như tài liệu': TuChoi, 'đổi ngày kiểu Việt': TuChoi, 'tiền viết thành chuỗi': None, 'gửi lần thứ 7': TamThoi, 'khoá sai': SaiKhoa}

if __name__ == '__main__':
    with open('mau.json', encoding='utf-8') as f:             # câu trả lời thật, ghi lại từ do_api.py
        mau = {m['ten']: m for m in json.load(f)}
    for ten, mong in MONG.items():
        try:
            hieu(mau[ten]['ma'], mau[ten]['than'])
            ra = None
        except (SaiKhoa, TamThoi, TuChoi) as loi:
            ra = type(loi)
        assert ra is mong, f'{ten}: mong {mong}, ra {ra}'
    print(f'{len(MONG)} câu trả lời mẫu đều hiểu đúng, không cần nối vào máy của khách')
