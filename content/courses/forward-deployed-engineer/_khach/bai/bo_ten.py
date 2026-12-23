"""Bỏ tên khỏi một tệp CSV trước khi mang ra khỏi chỗ khách. Cột nào cũng phải khai, quên một cột thì dừng.
    python3 bo_ten.py khach-mau.csv sach.csv --thay ten,dien_thoai --chu ghi_chu --giu ngay,dich_vu --bo ma"""
import csv, re, sys

def khoa(x):
    """0903.000.118 và +84 903 000 118 là một."""
    so = re.sub(r'\D', '', x)
    return '0' + so[-9:] if len(so) >= 9 else ' '.join(x.lower().split())

def bo_ten(ds, viec):
    con_lai = [c for c in ds[0] if c not in sum(viec.values(), [])]
    if con_lai:
        raise SystemExit(f'DỪNG: chưa khai cột {", ".join(con_lai)}. Thay, giữ hay bỏ?')
    so, ra, xem = {}, [], []                               # bảng tên ↔ mã chỉ nằm ở đây, chương trình tắt là mất
    for r in ds:
        moi = {}
        for c in viec['thay']:
            bang = so.setdefault(c, {})
            moi[c] = f'{c}-{bang.setdefault(khoa(r[c]), len(bang) + 1)}' if r[c] else ''
        moi.update({c: r[c] for c in viec['giu']})
        for c in viec['chu']:
            chu = r[c]
            for tu in {t for x in ds for d in viec['thay'] for t in x[d].split() if t[:1].isalpha() and len(t) > 1}:
                chu = re.sub(rf'\b{re.escape(tu)}\b', '…', chu, flags=re.I)       # chữ nào có trong một cái tên thì che, HOA hay hoa cũng vậy
            chu = re.sub(r'\S+@\S+', '[email]', re.sub(r'\+?\d[\d .]{7,}\d', '[số]', chu))
            moi[c] = chu
            if chu.strip():                                # máy không biết chữ nào là tên người, nên không đoán
                xem.append((len(ra) + 1, c, chu))
        ra.append(moi)
    return ra, xem

if __name__ == '__main__':
    viec = {k: [] for k in ('thay', 'chu', 'giu', 'bo')}
    for k, v in zip(sys.argv[3::2], sys.argv[4::2]):
        viec[k.lstrip('-')] = v.split(',')
    with open(sys.argv[1], encoding='utf-8-sig') as f:
        ra, xem = bo_ten(list(csv.DictReader(f)), viec)
    with open(sys.argv[2], 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, list(ra[0])); w.writeheader(); w.writerows(ra)
    print(f'{len(ra)} dòng vào {sys.argv[2]}, không còn cột: {", ".join(viec["bo"]) or "không bỏ cột nào"}')
    for c in viec['giu']:                                  # cột giữ nguyên cũng có thể giấu tên: cho xem có những gì
        gia = sorted({r[c] for r in ra})
        print(f'cột {c} giữ nguyên, {len(gia)} giá trị: {" · ".join(gia[:6])}{" …" if len(gia) > 6 else ""}')
    print(f'{len(xem)} dòng còn chữ tự do, đọc hết bằng mắt:')
    for n, c, chu in xem:
        print(f'  dòng {n}, {c}: {chu}')
