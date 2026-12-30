# Chỗ còn cần người xem

- Mọi output thu trên Linux, Docker Engine 29, CPU Intel/AMD. Docker Desktop trên Mac và Windows chưa chạy thử. Trên máy arm64, mã ảnh và dung lượng sẽ khác số trong đề.
- Hai câu lỗi ở Chương 3 không tự tạo lại được nên lấy từ bài giảng: `pull access denied` (3.1 đề 7) và `toomanyrequests` (3.3 đề 6).
- Dung lượng tải ghi trong phần Chuẩn bị: alpine:3.20 khoảng 4 MB, nginx:1.27-alpine khoảng 22 MB, redis:8-alpine khoảng 46 MB, node:22-alpine khoảng 62 MB, postgres:17-alpine khoảng 121 MB, đo bằng cột CONTENT SIZE.
- Chương 4–6: các đề về CI, kho ảnh, Trivy, cosign, apt, npm và Prisma không có lab chạy thật, vì cần mạng hoặc ảnh lớn. Lời đề ghi rõ dữ kiện, output trong khối là của lệnh đã chạy hoặc trích cấu hình.
- 6.3 đề 2 hỏi `.Size` trên máy chủ Linux dùng kho containerd. Docker Desktop và Docker cũ trả số khác, lời giải có nói.
- 6.5 đề 1 dùng số phiên bản đã vá tự đặt, đề có ghi rõ, để không gắn với một CVE thật.
- Chương 10–12: 10.4 mô phỏng cách đóng gói của Next.js bằng Node thuần. Phần Prisma (10.3), kho ảnh riêng (12.2) và hết RAM toàn máy (11.2 đề 6) không có lab, lời đề ghi đủ dữ kiện.
- 11.1 đề 2 (máy chủ mất điện) và 11.3 đề 6 (xoá tệp log đang mở) giải theo tài liệu, chưa làm thật vì máy thu đang chạy việc khác.
- 11.5: `--filter until=24h` tính theo giờ tạo container, lấy từ tài liệu Docker, chưa chạy vì không `prune` trên máy thu.
- Chương 13–16: phần không có lab, giải theo tài liệu và bài giảng: Dev Containers trong VS Code, Testcontainers, Docker Desktop trên Mac và Windows (13.4, gồm cả `extra_hosts` trỏ `host-gateway` trên Desktop), HTTPS tự động (14.3), GPU (14.4), builder qua SSH và SBOM (15.1), rootless, userns-remap và Podman (15.2), Swarm (15.3), Kubernetes và kind (15.4), GitHub Actions và GHCR (16.3).
- 13.2: tài liệu Compose nói `watch` cần user trong container ghi được vào thư mục đích. Đo với Compose 5.3.1 thì `sync` vẫn chép được vào thư mục của root dù `user: 1000`. Bài giảng giữ theo tài liệu, không có đề nào hỏi điểm này.
- 15.2 đề 1: dải số `524288` là của máy thu. Bài giảng chạy rootless trong container nên dải là `100000`. Cả hai đều đúng, số nào tuỳ `/etc/subuid`.
- 15.3 và 15.4: máy thu không bật Swarm và không có cụm Kubernetes. Hai lab mỗi bài dùng Compose để làm lại đúng cơ chế (thay từng bản, probe, base64 của Secret).
- 16.2 đề 5: `look.sh` hiện `log=10mx3` ngay từ đầu nếu máy đã đặt mặc định log trong `daemon.json`, như máy thu. Bộ kiểm xét thêm việc `max-size` có được khai đúng một lần trong `prod.yaml`.
- 16.3 đề 2 (`concurrency`) theo tài liệu GitHub đọc ngày 31/12/2026, chưa chạy thử ba lần đẩy liên tiếp.
