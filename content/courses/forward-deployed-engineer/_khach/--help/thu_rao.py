import sqlite3
import kho_duyet as kho
from trang_duyet import DAU, NGUOI

con = kho.mo(':memory:')
kho.nap(con, 'nhap-2026-11-24.json')
linh, phuc, khoa, gio = NGUOI['linh'], NGUOI['phuc'], NGUOI['khoa'], DAU + 4 * 3600
cau = lambda so: con.execute('SELECT nhap FROM phieu WHERE so = ?', (so,)).fetchone()[0]

def thu(ten, viec):
    try:
        viec()
        print(f'LỌT    {ten}')
    except (kho.Chan, sqlite3.IntegrityError) as loi:
        print(f'chặn   {ten}\n          {loi}')

if __name__ == '__main__':
    thu('người ngoài nhóm mở phiếu', lambda: kho.giu_phieu(con, 6069, khoa, gio))
    thu('gửi mà chưa mở phiếu', lambda: kho.gui(con, 6069, linh, 'Dạ em chào shop ạ.', gio))
    kho.giu_phieu(con, 6071, linh, gio)
    thu('người khác gửi thay', lambda: kho.gui(con, 6071, phuc, 'Dạ em chào shop ạ.', gio))
    thu('gửi y nguyên câu nháp sai', lambda: kho.gui(con, 6071, linh, cau(6071), gio, da_goi=True))
    thu('nhắc mã đơn của shop khác', lambda: kho.gui(con, 6071, linh, 'Dạ đơn 118 007 đã giao rồi ạ.', gio))
    thu('nói đang gọi tài xế mà chưa gọi', lambda: kho.gui(con, 6071, linh, 'Dạ hệ thống ghi đã giao, em đang gọi tài xế để kiểm tra ạ.', gio))
    kho.gui(con, 6071, linh, 'Dạ hệ thống ghi đơn CT120548 đã giao lúc 18:07 hôm qua. Shop hỏi lại người nhận giúp em nhé.', gio, bo_vi=1)
    thu('gửi lần thứ hai', lambda: kho.gui(con, 6071, linh, 'Dạ em chào shop ạ.', gio))
    kho.bat_tat(con, linh, False, gio, 'nhân viên nào cũng tắt được')
    thu('nhân viên tự bật lại trợ lý', lambda: kho.bat_tat(con, linh, True, gio))
    thu('sửa nhật ký thẳng trong CSDL', lambda: con.execute("UPDATE nhat_ky SET ai = 'Phúc'"))
    thu('viết đè nhật ký bằng INSERT OR REPLACE', lambda: con.execute("INSERT OR REPLACE INTO nhat_ky SELECT id, luc, so, 'Phúc', viec, chi_tiet FROM nhat_ky"))
    thu('xoá nhật ký thẳng trong CSDL', lambda: con.execute('DELETE FROM nhat_ky'))
