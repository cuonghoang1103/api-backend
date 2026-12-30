# Chỗ còn cần người xem

- Mọi output thu trên Linux, Docker Engine 29, CPU Intel/AMD. Docker Desktop trên Mac và Windows chưa chạy thử. Trên máy arm64, mã ảnh và dung lượng sẽ khác số trong đề.
- Hai câu lỗi ở Chương 3 không tự tạo lại được nên lấy từ bài giảng: `pull access denied` (3.1 đề 7) và `toomanyrequests` (3.3 đề 6).
- Dung lượng tải ghi trong phần Chuẩn bị: alpine:3.20 khoảng 4 MB, nginx:1.27-alpine khoảng 22 MB, đo bằng cột CONTENT SIZE.
- Chương 4–6: các đề về CI, kho ảnh, Trivy, cosign, apt, npm và Prisma không có lab chạy thật, vì cần mạng hoặc ảnh lớn. Lời đề ghi rõ dữ kiện, output trong khối là của lệnh đã chạy hoặc trích cấu hình.
- 6.3 đề 2 hỏi `.Size` trên máy chủ Linux dùng kho containerd. Docker Desktop và Docker cũ trả số khác, lời giải có nói.
- 6.5 đề 1 dùng số phiên bản đã vá tự đặt, đề có ghi rõ, để không gắn với một CVE thật.
