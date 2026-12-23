import glob, os, re, sys, time
from datetime import date, timedelta
import kho_duyet as kho
from trang_duyet import DAU, NGUOI

def don_tep(hom_nay, thu_muc='.'):
    """Tệp câu nháp của từng ngày cũng chứa lời nhắn, nên cũng phải đi."""
    cu = [t for t in glob.glob(f'{thu_muc}/nhap-????-??-??.json') if date.fromisoformat(re.search(r'\d{4}-\d\d-\d\d', t)[0]) < hom_nay - timedelta(days=90)]
    for t in cu:
        os.remove(t)
    return len(cu)

if __name__ == '__main__':
    if 'that' in sys.argv:                                # dùng thật, mỗi đêm một lần: làm trên duyet.db trong thư mục đang đứng
        con = kho.mo()
        a, b = kho.don_dep(con, DAU)
        sys.exit(print(f'Quá 90 ngày: xoá {a} dòng nhật ký, {b} phiếu, {don_tep(date.fromtimestamp(DAU))} tệp câu nháp'))
    con = kho.mo(':memory:')                              # còn lại là thử, trên bản trong bộ nhớ
    kho.nap(con, 'nhap-2026-11-24.json')
    gio = DAU + 4 * 3600
    kho.giu_phieu(con, 6069, NGUOI['linh'], gio)
    kho.gui(con, 6069, NGUOI['linh'], 'Dạ đơn chưa có lượt quét mới từ 21/11 ạ. Shop gọi em qua số 0900 000 777 nhé.', gio, chac=True)
    print('trong nhật ký:', re.search(r'Shop gọi[^"]*', con.execute("SELECT chi_tiet FROM nhat_ky WHERE viec = 'gửi'").fetchone()[0])[0])
    for ngay in (89, 91):
        kho.ghi(con, gio + ngay * 86400, None, 'tự động', 'dọn dẹp')
        a, b = kho.don_dep(con, gio + ngay * 86400)
        con_lai = con.execute('SELECT (SELECT COUNT(*) FROM phieu), (SELECT COUNT(*) FROM nhat_ky)').fetchone()
        print(f'sau {ngay} ngày: xoá {a} dòng nhật ký, {b} phiếu; còn {con_lai[0]} phiếu, {con_lai[1]} dòng nhật ký')
