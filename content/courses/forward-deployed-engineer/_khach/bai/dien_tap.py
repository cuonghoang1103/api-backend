import os
import kho_duyet as kho
from trang_duyet import DAU, NGUOI
from vi_sao import ke

if __name__ == '__main__':
    con = kho.mo(':memory:')
    kho.nap(con, 'nhap-2026-11-24.json')
    linh, hanh, gio = NGUOI['linh'], NGUOI['hanh'], DAU + 3 * 3600 + 30 * 60          # 14:06
    p = kho.giu_phieu(con, 6071, linh, gio)
    try:
        kho.gui(con, 6071, linh, p['nhap'], gio + 9, da_goi=True)
    except kho.Chan as loi:
        print('Linh bấm gửi nguyên câu nháp:', loi)
    kho.gui(con, 6071, linh, 'Dạ hệ thống ghi đơn CT120548 đã giao lúc 18:07 hôm qua. Shop hỏi lại người nhận giúp em nhé.', gio + 41, bo_vi=1)
    print('\nTuần sau shop hỏi: "sao hôm đó trả lời vậy?"')
    print('\n'.join(ke(con, 6071)))
    p = kho.giu_phieu(con, 6054, linh, gio + 60)
    print('\nPhiếu 6054, soạn nháp lúc 10:39, mở lúc 14:07:', p['luu_y'])
    kho.bat_tat(con, hanh, False, gio + 90, 'diễn tập')
    p = kho.giu_phieu(con, 6069, linh, gio + 92)
    print('Chị Hạnh bấm tắt. Hai giây sau Linh mở phiếu 6069, câu nháp:', p['nhap'], '· sự thật vẫn còn:', p['su_that']['quet_cuoi'], p['su_that']['luc_quet'])
