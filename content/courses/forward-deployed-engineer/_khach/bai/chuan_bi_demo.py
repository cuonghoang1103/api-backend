"""Mười phút trước buổi demo: bấm thử đúng những phiếu sẽ bấm, trên bản sao trong bộ nhớ."""
import json, sys
import kho_duyet as kho
from trang_duyet import DAU, NGUOI, Trang

PHIEU = [6046, 6044, 6037]

def thu(con, so, gio):
    linh = NGUOI['linh']
    p = kho.giu_phieu(con, so, linh, gio)
    st = p['su_that']
    yield f"{so} {p['khach']}: {st.get('quet_cuoi') or st.get('loi')}, {'có' if p['nhap'] else 'KHÔNG CÓ'} câu nháp"
    if p['nhap']:
        try:
            kho.gui(con, so, linh, p['nhap'], gio)
            yield '     bấm gửi luôn: gửi được'
        except kho.Chan as loi:
            yield f'     bấm gửi luôn: {loi}'

if __name__ == '__main__':
    con = kho.mo(':memory:')
    kho.nap(con, 'nhap-2026-11-24.json')
    hang = Trang.viec(None, '/api/hang', {}, NGUOI['linh'], DAU, con)['phieu']
    for so in [int(x) for x in sys.argv[1:]] or PHIEU:
        if so not in [p['so'] for p in hang]:
            print(f'{so}: chưa hiện trên trang lúc mở, chọn phiếu khác')
            continue
        print('\n'.join(thu(con, so, DAU)))
    chu = json.dumps(hang, ensure_ascii=False)
    print(f"Người xem sẽ đọc được: {len({p['khach'] for p in hang})} tên shop, {sum(p['loi_nhan'].upper().count('CT1') for p in hang)} mã đơn, "
          f"{len(set(kho.re.findall(dict(kho.MAU)['SDT'], chu)))} số điện thoại.\nCó ai trong phòng không được biết những thứ đó không?")
