PHIEU_MOI_NGAY = 54        # đo ở bài 1.5
TI_LE_HOI_DON = 0.5        # tự gán nhãn và bấm giờ đều ra khoảng một nửa
TRA_LOI_DUOC = 0.5         # phần có dữ liệu để trả lời, đo ở bài 1.6
GIAY_MOI_PHIEU = 206       # đo ở bài 1.3: phiếu hỏi đơn KHÔNG phải gọi tài xế
BOT_DUOC = 0.7             # GIẢ ĐỊNH: nhân viên chỉ còn đọc và bấm duyệt
LUONG_THANG = 10_000_000   # GIẢ ĐỊNH: lương một nhân viên, đồng
GIO_THANG = 26 * 8

phieu = PHIEU_MOI_NGAY * TI_LE_HOI_DON * TRA_LOI_DUOC
gio_hien_tai = phieu * GIAY_MOI_PHIEU / 3600
gio_bot = gio_hien_tai * BOT_DUOC
tien = gio_bot * 26 * LUONG_THANG / GIO_THANG
print(f'Phiếu công cụ giúp được, mỗi ngày:  {phieu:.1f}')
print(f'Giờ công cho các phiếu đó hôm nay:  {gio_hien_tai:.1f} giờ')
print(f'Bớt được mỗi ngày:                  {gio_bot:.1f} giờ')
print(f'Quy ra tiền mỗi tháng:              {tien / 1e6:.1f} triệu đồng')
print(f'Tết, phiếu gấp ba, bớt mỗi ngày:    {gio_bot * 3:.1f} giờ')
