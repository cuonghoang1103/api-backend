import re
from datetime import date
from doc_xlsx import doc_xlsx

def doc_so(ten='so-cod-tuan-47.xlsx', nam=2026):
    """Đọc sổ thu hộ. Trả về (các dòng tiền, tổng ghi trong sổ). Dòng lạ thì báo lỗi, không bỏ qua."""
    ra, tong = [], None
    for so, o in doc_xlsx(ten):
        ngay, ma, nhan = str(o.get('A', '')).strip(), str(o.get('B', '')), str(o.get('C', ''))
        if so <= 4 or nhan == 'Cộng trang':                 # tiêu đề, và dòng cộng xen giữa
            continue
        if nhan == 'TỔNG':
            tong = int(o['D'])
            continue
        m = re.fullmatch(r'(\d{1,2})/(\d{1,2})(?:/(\d{4}))?', ngay)
        so_ma = re.fullmatch(r'\s*ct\s*(\d{6})\s*', ma, flags=re.IGNORECASE)
        if not m or int(m[3] or nam) != nam or not so_ma or 'D' not in o:
            raise ValueError(f'Dòng {so} không đọc được: {o}')
        ra.append({'dong': so, 'ngay': date(nam, int(m[2]), int(m[1])).isoformat(), 'ma': 'CT' + so_ma[1], 'tien': int(o['D'])})
    cong = sum(r['tien'] for r in ra)
    if cong != tong:
        raise ValueError(f'Cộng các dòng ra {cong}, sổ ghi {tong}')
    return ra, tong

if __name__ == '__main__':
    ds, tong = doc_so()
    print(len(ds), 'dòng tiền, tổng', f'{tong:,}'.replace(',', '.'), 'đồng, khớp dòng TỔNG trong sổ')
    print('Dòng đầu:', ds[0])
