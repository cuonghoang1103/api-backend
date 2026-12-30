# Mỗi đề Chương 10–12 luyện điều gì

Thứ tự trong bài luôn là: đọc output, dự đoán, xếp lệnh, bài máy A, bài máy B, sự cố, phỏng vấn. Bài 10.3, 11.5, 12.2 và 12.4 có hai sự cố.

| Bài | Đọc | Dự đoán | Xếp | Máy A | Máy B | Sự cố | Phỏng vấn |
|---|---|---|---|---|---|---|---|
| 10.1 | Cột Ports: cổng máy khác cổng dịch vụ | Mạng `internal` và đường ra ngoài | Mốc khởi động lần đầu | Mở lối qua nginx | Trang web không tra được tên kho | Dữ liệu mẫu và profile | Kể lại sơ đồ hệ thống |
| 10.2 | Hai lần "ready", socket và TCP | Thư mục init chỉ chạy khi trống | Đổi mật khẩu Postgres | PGDATA nằm ngoài volume | Hàng đợi Redis: AOF, noeviction | Cache và allkeys-lru | RDB hay AOF |
| 10.3 | Một mã ảnh, ba lệnh | Migration hỏng giữa lượt `up` | Sửa bảng trước, thay api sau | Ba vai chung một ảnh | Healthcheck không biết nói không | P3018 rồi P3009; engine Prisma và musl | Mở rộng rồi thu hẹp bảng |
| 10.4 | Địa chỉ ghi cứng trong JS | URL cho SSR và cho trình duyệt | Đóng gói standalone | Dựng lại với địa chỉ mới | `HOSTNAME` làm ứng dụng nghe sai chỗ | Thiếu thư mục public | Một ảnh, hai thương hiệu |
| 11.1 | RestartCount khác số lần chạy | `always` và `unless-stopped` sau mất điện | Tắt hẳn mà không xoá | Nâng số lần thử lại | `docker update` không tạo lại container | Khoảng chờ gấp đôi | Thứ tự sau khi máy khởi động lại |
| 11.2 | MemorySwap gồm cả RAM | `cpus` bóp chứ không giết | Đặt trần theo số đo | Bản báo cáo chạm trần RAM | Bốn trần trong Compose | Hết RAM toàn máy | Heap Node trong container |
| 11.3 | Log nằm ngoài tầng ghi | Bộ đệm `non-blocking` đầy | Giữ log trước khi thay | Xoay json-file | Driver `local` | Xoá tệp đang mở | Log nên đi về đâu |
| 11.4 | `up --wait` và mã thoát | Khoảng trống khi thay một bản | Từ commit tới máy chủ | Tự quay về bản tốt | SIGTERM và việc đang dở | Hai lượt phát hành chồng nhau | Mười phút toàn lỗi |
| 11.5 | Dangling không nghĩa là trống | Còn bao lâu thì đầy ổ | Đo từ chung tới riêng | Xoá đúng một volume | Nhịp báo phải kiểm thật | Trang mới trả 404; chọn thứ được xoá | Ổ đầy hằng tháng |
| 12.1 | Trạng thái Created | 125 và mã của chương trình | Thu bằng chứng | Sửa lệnh khởi chạy sai | Ai đã dừng container | Mã 139 | Năm phút đầu tiên |
| 12.2 | CRLF trong dòng `#!` | Dạng exec không thay biến | Tìm bên giữ cổng | Trả lại dấu xuống dòng | Tệp gắn nhầm thành thư mục | Thiếu tag; đăng nhập theo tài khoản | exec format error |
| 12.3 | `localhost` ra `::1` | `docker stop` và 137 | Vào xem một dịch vụ cứ lên là tắt | Sai tên dịch vụ | Sửa healthcheck, giữ ứng dụng | Từ chối kết nối, sai cổng | Exited (0) |
| 12.4 | Bước hỏng khác nguyên nhân | Ngữ cảnh dựng và `-f` | Dừng ở stage ngay trước | Chữ hoa chữ thường | `.dockerignore` | Hết RAM khi dựng; cache của bước tải | Xanh ở máy, đỏ ở CI |

Đề 4 của 12.3 dùng lab `c123b`, đề 5 dùng `c123a`, vì sửa tên dịch vụ dễ hơn sửa healthcheck.

Hai bài chỉ có bài máy, ghép kiến thức của cả chương:

- 10.5: dựng đủ sáu dịch vụ, sửa bốn chỗ proxy chuyển sai, đặt chốt kiểm trước khi mở cửa.
- 12.5: bốn ca trực. Ca 1 và 2 cùng trả 404 nhưng khác nguyên nhân, ca 3 là dữ liệu không nằm trên volume, ca 4 là chương trình chạm trần RAM.
