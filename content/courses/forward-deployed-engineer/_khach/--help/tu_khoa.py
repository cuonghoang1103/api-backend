import csv, re, unicodedata

def bo_dau(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')

LUAT = [                                         # xét từ trên xuống, luật nào trúng trước thì lấy
    ('HU_HONG_MAT', r'mop|vo|uot|mat hang|thieu 1 mon'),
    ('DOI_DIA_CHI', r'doi (dia chi|so dien|gio)|doi don|giao toi cong ty'),
    ('HUY_HOAN', r'huy|hoan'),
    ('COD', r'cod|tien|doi soat|thu ho'),
    ('BANG_GIA', r'bang gia|phi giao|giam gia|hang dong lanh'),
    ('DON_O_DAU', r'dau roi|chua (thay )?giao|khi nao giao|tre|co giao|o kho|nhan duoc|kiem tra giup|sao chua giao'),
]
def doan(loi_nhan):
    s = bo_dau(loi_nhan)
    return next((loai for loai, mau in LUAT if re.search(r'\b(' + mau.strip() + r')\b', s)), 'KHAC')

if __name__ == '__main__':
    with open('nhan-cua-toi.csv', encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        r['loai'] = doan(r['loi_nhan'])
    with open('nhan-cua-toi.csv', 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, ['id', 'loi_nhan', 'loai'])
        w.writeheader()
        w.writerows(rows)
    print(f'Luật từ khoá (bản 2, theo từng chữ) đã điền {len(rows)} phiếu.')
