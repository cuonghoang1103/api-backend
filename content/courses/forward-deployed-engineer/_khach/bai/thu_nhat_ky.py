"""Trợ lý đang tắt. Phúc mở phiếu, không thấy câu nháp nào, và tự viết. Nhật ký kể lại có đúng vậy không?"""
import json
import kho_duyet as kho
from trang_duyet import DAU, NGUOI

con, phuc = kho.mo(':memory:'), NGUOI['phuc']
kho.nap(con, 'nhap-2026-11-24.json')
kho.bat_tat(con, phuc, False, DAU, 'thử')
p = kho.giu_phieu(con, 6069, phuc, DAU)
kho.gui(con, 6069, phuc, 'Dạ đơn chưa có lượt quét mới, em nhờ kho kiểm tra rồi nhắn lại shop ạ.', DAU + 60)
ghi = json.loads(con.execute("SELECT chi_tiet FROM nhat_ky WHERE viec = 'gửi'").fetchone()[0])
print('Phúc thấy câu nháp:       ', p['nhap'] is not None)
print('nhật ký nói Phúc thấy nó: ', ghi['nhap'] is not None)
print('ĐÚNG' if (p['nhap'] is None) == (ghi['nhap'] is None) else 'SAI: báo cáo thứ Sáu sẽ tính đây là một câu nháp bị sửa')
