# Phạm vi luyện tập Docker 10–12

Số sau dấu # là thứ tự đề trong bài, tính từ 1. Tổng 102 đề, 33 bài máy. Bài 10.5 và 12.5 ghép nhiều kỹ năng. Các bài còn lại mở bằng đọc kết quả và kết thúc bằng phỏng vấn.

## Chương 10 · Dựng hệ thống

### 10.1 · 7 đề

- #1 và #4 đọc cột Ports, phân biệt cổng trên máy với cổng dịch vụ. Thử đường đi qua nginx, giữ nguyên đường dẫn.
- #2 và #5 xem đường mặc định và kiểm tra từ hai phía. Mạng riêng đặt internal, API có hai giao diện, bên xem không tra được tên kho.
- #3 xếp mốc db khoẻ, migration hoàn tất, API khoẻ rồi proxy lên. #6 tách dữ liệu mẫu bằng profile.
- #7 bàn giao sơ đồ gọi nhau, tệp nền, cấu hình phát triển, kiểm tệp sau khi gộp.

### 10.2 · 7 đề

- #1 phân biệt máy chủ tạm qua socket với máy chủ chính qua TCP. #2 kiểm thư mục init chỉ chạy khi dữ liệu trống. #3 đổi mật khẩu bằng SQL và thay ứng dụng theo đúng thứ tự.
- #4 đặt PGDATA trong thư mục con, gắn volume đúng vị trí của Postgres 17, kiểm qua TCP, thử giữ dòng dữ liệu sau khi tạo lại.
- #5 hàng đợi Redis với AOF, maxmemory, noeviction và khoảng dự phòng. #6 cache tái tạo được dùng allkeys-lru. #7 chọn RDB hoặc AOF theo mức mất dữ liệu, kiểm phục hồi.

### 10.3 · 8 đề

- #1 và #4 so mã ảnh và lệnh của ba vai, CMD mặc định, worker riêng, migration chạy một lần. #2 phân biệt chốt khởi động với khả năng giữ bản cũ.
- #3 chạy migration tương thích trước lúc thay API. #6 kiểm lịch sử và cấu trúc thật khi P3018 dẫn tới P3009.
- #5 healthcheck Node kiểm cả lỗi kết nối lẫn HTTP 503. #7 và #8 đối chiếu CPU, libc, OpenSSL, ảnh cuối nhiều tầng, quyền chạy, init chuyển tín hiệu và truy vấn thử.

### 10.4 · 7 đề

- #1 và #4 phân biệt giá trị trong gói JS với biến lúc chạy. Dựng lại bằng build arg và thử ghi đè sau đó.
- #2 và #7 chọn URL cho SSR và trình duyệt, đường tương đối và cấu hình công khai lúc chạy.
- #3 và #6 đóng gói standalone, static và public. Thử từng loại tài nguyên. #5 kiểm HOSTNAME từ cả loopback và dịch vụ bên cạnh.
- Bài máy mô phỏng quy tắc của Next.js bằng Node thuần. Bài #3 dùng đường dẫn thật của bản dựng Next.js.

### 10.5 · 3 bài máy

- #1 ghép mạng, healthcheck, migration, ngõ vào nginx. Theo dõi công việc qua Redis, worker và Postgres.
- #2 tách đường gọi của máy chủ và trình duyệt, bảo toàn /api/, kiểm Host, giao thức, chuỗi địa chỉ và cache tệp có tên theo nội dung. Lời giải nhắc chỗ kết thúc TLS và nạp lại sau gia hạn.
- #3 thử chốt trên bản cũ, chạy bước nâng cấu trúc, thay hai vai ứng dụng, nạp lại nginx và thử phiên bản, dữ liệu, tuyến cần đăng nhập.

## Chương 11 · Vận hành

### 11.1 · 7 đề

- #1 và #4 đếm lượt đầu và lượt thử lại có trần. #6 ghép sự kiện die và start để thấy thời gian chờ tăng dần.
- #2 dự đoán sau lần dừng chủ động. #3 và #5 đổi chính sách tại chỗ, kiểm giờ bật và mã container.
- #7 phân biệt daemon với Compose, điều kiện tự bật, thứ tự phụ thuộc, systemd, thử lại kết nối và giới hạn của live restore.

### 11.2 · 7 đề

- #1 đọc RAM và tổng RAM cộng swap. #2 và #5 kiểm CPU bị bóp, giới hạn tiến trình và hạn mức Compose qua HostConfig.
- #3 đo tải, dự phòng, áp dụng và xác nhận. #4 tạo lỗi OOM trong trần cứng. #6 phân biệt nạn nhân với nguồn gây thiếu RAM toàn máy.
- #7 chọn heap Node, chừa bộ đệm và thư viện native, đo lại sau lô lớn.

### 11.3 · 7 đề

- #1 phân biệt dung lượng tầng ghi với log. #2 cân nhắc mất dòng khi bộ đệm đầy. #3 giữ cả hai luồng trước khi thay container.
- #4 thử xoay json-file theo kích thước và số tệp. #5 đổi driver local và kiểm bằng docker logs.
- #6 giải thích vì sao xoá đường dẫn vẫn giữ khối đĩa. #7 chọn định dạng cho bộ thu, cấu hình mặc định và theo dịch vụ, kiểm việc gửi log.

### 11.4 · 7 đề

- #1 và #4 đọc kết quả chờ sức khoẻ, giữ tag tốt, quay lui và báo thất bại. #2 dự đoán khoảng trống khi thay một bản.
- #3 chạy thử ảnh đã dựng, dùng tag commit, kéo rồi thay trên máy đích. #5 xử lý SIGTERM, chờ yêu cầu đang chạy và đo giới hạn dừng.
- #6 tránh hai lượt triển khai chồng nhau. #7 mở rộng rồi thu hẹp cấu trúc bảng, giữ khả năng quay lui.

### 11.5 · 8 đề

- #1 và #4 đọc trạng thái dangling, xác minh quyền sở hữu, xoá đúng tên. #2 tính thời gian còn lại từ tốc độ tăng.
- #3 đo đĩa rồi tới tổng Docker và từng mục. #7 và #8 chọn cache theo tuổi, phạm vi bộ dựng, giữ ảnh quay lui, đo sau dọn và báo kết quả.
- #5 kiểm tệp sao lưu và mã HTTP trước khi gửi nhịp. #6 báo động theo triệu chứng của người dùng.

## Chương 12 · Chẩn đoán

### 12.1 · 7 đề

- #1 và #4 tách lỗi trước khi chạy mã khỏi lỗi ứng dụng. #2 phân biệt lỗi CLI 125 với mã do tiến trình trả. #3 giữ trạng thái, mã thoát, cờ OOM, log và mã ảnh.
- #5 đối chiếu tín hiệu và thao tác dừng. #6 khoanh vùng lỗi truy cập bộ nhớ 139. #7 phân loại bốn tầng, đổi một thứ và kiểm lại.

### 12.2 · 8 đề

- #1 và #4 tệp tồn tại nhưng trình thông dịch sai do CRLF. #2 dạng exec giữ nguyên dấu đô la. #3 xem bên giữ cổng và container còn sót sau thất bại.
- #5 phân biệt tệp với thư mục gắn nhầm. #6 và #7 tách thiếu tag, lỗi quyền đọc theo tài khoản và hạn mức tải.
- #8 kiểm kiến trúc của từng tệp, bộ nạp, quyền thực thi và ảnh đa nền tảng.

### 12.3 · 7 đề

- #1 và #5 đối chứng trang thật với phép kiểm lỗi. #2 suy từ tín hiệu cuối, thời gian dừng và cờ OOM.
- #3 dùng bản thử một lần để giữ nguyên điều kiện lỗi. #4 và #6 phân biệt lỗi tra tên với từ chối kết nối, kiểm cổng và địa chỉ nghe.
- #7 giải thích thoát 0 do tiến trình tách ra chạy nền, kiểm PID 1 và cách dừng.

### 12.4 · 8 đề

- #1 đọc nguyên nhân phía trên dòng tổng kết. #2 phân biệt ngữ cảnh với vị trí Dockerfile. #3 dừng ở tầng nguồn và thử lại lệnh lỗi.
- #4 kiểm chữ hoa thường trên Linux. #5 kiểm tệp bị loại và ngoại lệ. #6 tách đỉnh RAM trên máy dựng khỏi trần lúc chạy.
- #7 kiểm cache của bước tải dữ liệu. #8 tái hiện trên cây sạch, so commit, nền tảng, tệp chưa theo dõi, mạng và quyền lấy phụ thuộc, chạy thử ảnh cuối.

### 12.5 · 4 ca trực

- #1 và #2 cùng trả 404. So phiên bản đang chạy, gọi trực tiếp, xem đường dẫn đến API, kiểm lại sau khi thay bản hoặc nạp cấu hình.
- #3 phục hồi dữ liệu từ bản bàn giao, dùng volume có tên, thử thay container lần nữa.
- #4 đối chiếu log và cờ OOM, sửa chỗ giữ bộ đệm, thử đủ lô dưới cùng trần. Mỗi ca để lại phép kiểm hoặc biên bản cho lần sau.
