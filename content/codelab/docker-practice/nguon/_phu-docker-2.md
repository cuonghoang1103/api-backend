# Mỗi đề Chương 4–6 luyện điều gì

Thứ tự trong bài luôn là: đọc output, dự đoán, xếp lệnh, bài máy A, bài máy B, sự cố, phỏng vấn.

| Bài | Đọc | Dự đoán | Xếp | Máy A | Máy B | Sự cố | Phỏng vấn |
|---|---|---|---|---|---|---|---|
| 4.1 | COPY tính từ context | BuildKit chỉ gửi tệp cần | Dựng, chạy, log, gọi thử | Context rộng hơn và `-f` | `.dockerignore` chỉ cho `public` | Tệp khoá lệch, `npm ci` dừng | Dựng lại mà trang vẫn cũ |
| 4.2 | ADD bung tệp tar | VOLUME vô danh, bộ đếm | `SHELL` và pipefail | `COPY --chown` bỏ một tầng | heredoc và `set -e` | USER đặt quá sớm | Chỉ thị nào thêm tầng |
| 4.3 | Dạng exec không thay biến | ENTRYPOINT dạng shell bỏ tham số | `--entrypoint sh` | Hai dòng CMD | `exec "$@"`, stderr | CRLF trong script | `npm start` và tín hiệu dừng |
| 4.4 | ARG mất, ENV ở lại | Phạm vi của ARG | ARG trước FROM | ARG hay ENV | Secret mount bắt buộc | Gõ sai tên build-arg | NODE_ENV và devDependencies |
| 4.5 | CMD thừa hưởng từ nền | `NEXT_PUBLIC_*` ghi lúc dựng | React hai stage | Tách stage dựng trang tĩnh | `try_files` cho SPA | Next standalone thiếu static | Ảnh Python |
| 4.7 | | | | Trang có healthcheck, nhãn, cổng | ARG, ENV, script khởi động | | |
| 5.1 | `touch` không phá cache | ARG phá cache của RUN | Lần theo một lần sửa | `--no-cache-filter` | Dời ARG xuống dưới | `apt-get update` tách riêng | Máy nhanh, máy chậm |
| 5.2 | `COPY . .` phá cache | Lược đồ Prisma đổi | Workspace | Hai dòng COPY | Bind mount lúc dựng | Bind mount không ở lại | Gộp hay tách RUN |
| 5.3 | Bước chạy lại, gói lấy từ kho | `--no-cache` làm trống kho | `docker-clean` của Debian | Thêm cache mount | Kho cho UID 1001 | Kết quả ghi vào mount | Hai loại cache |
| 5.4 | `min` và `max` | Cache mount không được xuất | Main ghi, duyệt đọc | Xuất cache `local` | Chỉ main được ghi | Đầy 10 GB của GitHub | Máy CI dùng một lần |
| 5.5 | `--check` và mã thoát | Stage chạy song song | Ba lần bấm giờ | Sửa bốn cảnh báo | Bỏ phụ thuộc thừa | Giả lập CPU khác | Năm phút đi đâu |
| 5.7 | | | | Ba tệp log làm bằng chứng | Ba chỗ hãm trong một Dockerfile | | |
| 6.1 | Stage thử bị bỏ qua | Stage con thêm tệp | `--target` trong script | Không bỏ qua được bài thử | Ảnh dev và ảnh prod | Chép `node_modules` nhầm stage | Mật khẩu ở stage đầu |
| 6.2 | Thiếu trình nạp trong `scratch` | Engine Prisma glibc sang musl | Ghim digest | BusyBox trên `scratch` | Kiểm engine lúc dựng | Gói Python thiếu musllinux | Chọn ảnh nền |
| 6.3 | `rm` không làm nhẹ ảnh | `.Size` là số nào | Từ cả ảnh tới gói | Tách gói nén ra stage đầu | Cổng chặn dung lượng | Prisma CLI thừa | Ảnh 1,4 GB |
| 6.4 | CapEff, NoNewPrivs, Seccomp | Cổng 80 khi không có quyền | `docker diff` | UID 10001, bỏ capability | Chỉ đọc, tmpfs, giới hạn | Docker socket | Siết một dịch vụ web |
| 6.5 | Danh sách gói `apk` | Lọc của Trivy | Ký và kiểm bằng cosign | Tìm gói qua mọi ảnh | Cổng chặn kết quả quét | `.trivyignore` | Giờ đầu có lỗ hổng mới |
| 6.7 | | | | Ba stage, quyền, chỉ đọc | Ảnh tối giản có giấy tờ | | |
