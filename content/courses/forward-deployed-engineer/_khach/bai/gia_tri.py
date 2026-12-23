PHIEU_MOI_NGAY = 54        # đo ở bài 1.5
TI_LE_HOI_DON = 0.5        # 28/50 phiếu tự gán nhãn, 20/40 phiếu bấm giờ: khoảng một nửa
GIAY_MOI_PHIEU = 338       # đo ở bài 1.3, riêng phiếu "đơn ở đâu"
TRA_LOI_DUOC = 0.5         # phần có dữ liệu để trả lời, đo ở bài 1.6
BOT_DUOC = 0.7             # GIẢ ĐỊNH: nhân viên chỉ còn đọc và bấm duyệt
LUONG_THANG = 10_000_000   # GIẢ ĐỊNH: lương một nhân viên, đồng
GIO_THANG = 26 * 8

phieu = PHIEU_MOI_NGAY * TI_LE_HOI_DON
gio_hien_tai = phieu * GIAY_MOI_PHIEU / 3600
gio_bot = gio_hien_tai * TRA_LOI_DUOC * BOT_DUOC
tien = gio_bot * 26 * LUONG_THANG / GIO_THANG
print(f'Phiếu hỏi đơn mỗi ngày:      {phieu:.0f}')
print(f'Giờ công mỗi ngày hiện nay:  {gio_hien_tai:.1f} giờ')
print(f'Bớt được mỗi ngày:           {gio_bot:.1f} giờ')
print(f'Quy ra tiền mỗi tháng:       {tien / 1e6:.1f} triệu đồng')
print(f'Tết, phiếu gấp ba:           {gio_hien_tai * 3:.1f} giờ công mỗi ngày, bớt được {gio_bot * 3:.1f} giờ')
