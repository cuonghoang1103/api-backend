"""Người không thích công cụ mà vẫn sửa câu nháp thì đang viết yêu cầu cho bạn. Đọc những chỗ sửa đó.
Chỉ thấy điều bị ĐỔI, không thấy điều bị BỎ: vẫn phải tự đọc.   python3 sua_gi.py 6054 : in cặp câu của một phiếu"""
import csv, json, re, sys, textwrap

def cap(tep='ngan-sua.csv', nhap='nhap-2026-11-24.json'):
    with open(nhap, encoding='utf-8') as f:
        kho = {o['so']: o for o in json.load(f)}
    with open(tep, encoding='utf-8-sig') as f:
        return [(kho[int(r['so'])], r['cau_gui']) for r in csv.DictReader(f)]

KIEU = {
    'chào bằng tên shop': lambda cu, moi: moi.startswith('Chào shop') and not cu.startswith('Chào shop'),
    'ký tên mình': lambda cu, moi: moi.endswith(' Ngân'),
    'nói "tối qua", "hôm nay" thay cho ngày tháng': lambda cu, moi: bool(re.search(r'tối qua|sáng nay|hôm nay|mai mới', moi)) and not re.search(r'tối qua|sáng nay|hôm nay', cu),
    'đổi sự thật (giờ, mã đơn)': lambda cu, moi: set(re.findall(r'CT\d+|\d\d:\d\d', cu)) != set(re.findall(r'CT\d+|\d\d:\d\d', moi)),
    'bỏ câu thừa ở cuối': lambda cu, moi: len(re.findall(r'[.?!](?:\s|$)', cu)) > len(re.findall(r'[.?!](?:\s|$)', moi)),
}

if __name__ == '__main__':
    ds = cap()
    if len(sys.argv) > 1:
        o, moi = next(x for x in ds if x[0]['so'] == int(sys.argv[1]))
        sys.exit(print(textwrap.fill('NHÁP  ' + o['nhap'], 84), textwrap.fill('GỬI   ' + moi, 84), sep='\n\n'))
    print(f'{len(ds)} câu nháp Ngân đã sửa rồi gửi')
    for ten, thu in KIEU.items():
        print(f"  {sum(thu(o['nhap'], moi) for o, moi in ds):2} lần  {ten}")
