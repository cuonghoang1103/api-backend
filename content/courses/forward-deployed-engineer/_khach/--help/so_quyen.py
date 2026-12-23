import csv, sys
from datetime import date

def doc_so(tep='so-quyen.csv'):
    with open(tep, encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

def soat(ds, hom_nay):
    """Quyền không có ngày hết là quyền ở lại mãi mãi."""
    for r in ds:
        if not r['het_ngay']:
            yield r, 'KHÔNG có ngày hết hạn'
        elif date.fromisoformat(r['het_ngay']) < hom_nay:
            yield r, f"quá hạn từ {r['het_ngay']} mà vẫn còn trong sổ"

if __name__ == '__main__':
    hom_nay = date.fromisoformat(sys.argv[1] if len(sys.argv) > 1 else '2027-01-07')
    ds = doc_so()
    print(f'Soát ngày {hom_nay}:')
    for r, vi_sao in soat(ds, hom_nay):
        print(f"  {r['thu']} ({r['ai_giu']}): {vi_sao}. Hỏi {r['ai_cap']}")
    print('Ngày cuối của bạn, trả lại:')
    for r in ds:
        if r['ai_giu'] == 'bạn':
            print(f"  [ ] {r['thu']}: {r['cach_dong']}. Xác nhận: {r['ai_cap']} ____")
