# Docker 13–16 · Phạm vi luyện tập

Số sau dấu # là thứ tự đề trong bài. Tổng 130 đề, gồm 32 bài máy và 29 khối dữ kiện chờ thu. Mỗi bài từ 13.1 đến 16.4 đi từ đọc kết quả tới phỏng vấn. Bài 16.5 có sáu ca độc lập. Các bài .5 của Chương 13–15 là quiz nên bỏ qua.

## Chương 13 · Vòng phát triển

### 13.1 · 8 đề

- #1 phân biệt forwardPorts của trình soạn thảo với cổng Docker khi dùng CLI. #2 phân biệt tạo, bật lại và gắn lại. #3 so phiên bản công cụ ở hai nơi, chạy test bằng CLI và nhận ra vai trò của nhãn.
- #4 sửa devcontainer.json, chọn Debian cho glibc, khai extension và lệnh sau khi tạo. #5 chọn dịch vụ làm việc, gắn thư mục mã, giữ tiến trình sống. #6 xử lý cuộc đua giữa postCreateCommand và cơ sở dữ liệu.
- #7 phân biệt nơi chạy terminal và nơi lưu mã, chọn image hay Dockerfile. #8 cân nhắc features, chi phí, Codespaces và việc tách môi trường phát triển khỏi ảnh phát hành.

### 13.2 · 8 đề

- #1 phát hiện thư mục bị bind che. #2 kiểm bản sao node_modules trong volume cũ và vấn đề gói native khác nền tảng. #3 chọn sync, sync+restart, rebuild và ignore theo loại tệp.
- #4 kiểm hai bước đưa tệp vào rồi nạp lại tiến trình. #5 sửa địa chỉ inspector, cổng loopback và ánh xạ đường dẫn gỡ lỗi.
- #6 phát hiện trình theo dõi mất dấu khi đổi tên tệp. #7 kiểm quyền ghi target và các tiện ích cần cho watch. #8 đo thời gian từ Lưu tới phản hồi, cân nhắc init và tín hiệu dừng.

### 13.3 · 8 đề

- #1 đọc lỗi vi phạm UNIQUE trên Postgres thật. #2 dự đoán dữ liệu sau khi dừng tmpfs. #3 sắp bước dùng service container trong CI, lấy mã trước khi nạp seed.
- #4 kiểm ràng buộc hai cột bằng SQL và thử chèn trùng. #5 đặt tmpfs và chu kỳ kiểm TCP. #6 phân biệt máy chủ tạm qua socket với máy chủ chính, hiểu giới hạn của up --wait.
- #7 so chi phí fsync trên Linux và Mac. #8 chọn Testcontainers, đọc cổng ngẫu nhiên, dọn sau lỗi và phân biệt test tích hợp với unit test.

### 13.4 · 8 đề

- #1 đọc chỗ gắn lồng nhau và quyền ghi trước khi đo chi phí chia sẻ tệp nhỏ qua VirtioFS. #2 phân biệt host.docker.internal trên Desktop với host-gateway và địa chỉ nghe trên Linux. #3 đổi context, kiểm RAM của engine, trả lại context cũ.
- #4 tách cache sang volume trong máy ảo. #5 sửa CRLF và đặt luật Git. #6 chuyển mã từ /mnt/c vào WSL2 để nhận sự kiện tệp.
- #7 phân biệt kích thước biểu kiến, số khối đã cấp và dung lượng Docker. #8 so CPU, RAM, hệ tệp, Rosetta, kiến trúc đích, giấy phép và công cụ thay thế.

## Chương 14 · Hộp đồ nghề

### 14.1 · 7 đề

- #1 đọc lỗi TTY trong CI. #2 dự đoán chủ tệp trên Linux, chọn UID/GID. #3 chạy SQLite trên CSV và ép kiểu số.
- #4 dùng Alpine sort với đường dẫn có dấu cách, gắn chỉ đọc, ghi kết quả từ shell máy ngoài. #5 giữ đối số trong hàm shell, dùng tag cụ thể và cân nhắc cache.
- #6 đọc ENTRYPOINT của ffmpeg để đặt tham số. #7 chọn khi nào mượn Pandoc, so hai bản Node, tính thời gian tải và giới hạn thư mục gắn.

### 14.2 · 8 đề

- #1 đọc trạng thái Redis và TTL. #2 phân biệt biến khởi tạo, script init và dữ liệu có sẵn. #3 tách SMTP của Mailpit khỏi giao diện web.
- #4 thay giá trị Redis kèm hạn, kiểm qua Node. #5 xuất custom dump bằng pg_dump và phục hồi bằng pg_restore. #6 so phiên bản client và server.
- #7 chọn Adminer, RabbitMQ, MinIO theo giao thức, phân biệt với MySQL, MongoDB và Redis. #8 kiểm sẵn sàng, lưu dữ liệu, chọn nguồn ảnh và phương án thay thế khi nhà phát hành gỡ ảnh.

### 14.3 · 7 đề

- #1 theo dấu kết nối từ proxy đến loopback riêng. #2 xét hậu quả mất CA trong volume Caddy. #3 kiểm dấu vân tay gốc và thử HTTPS bằng curl.
- #4 sửa Caddyfile dùng tls internal. #5 nén volume qua container phụ, so nội dung và giữ bản sao ngoài máy.
- #6 giới hạn cổng quản trị, hiểu đường chuyển tiếp của Docker qua tường lửa. #7 chọn nguồn ảnh, ghim tag, kiểm khoá ký, nâng cấp và quay lui có tính tới dữ liệu. Ca thay tệp bằng rename được luyện ở 16.4 #7.

### 14.4 · 8 đề

- #1 đọc yêu cầu GPU trong mô hình đã chuẩn hoá. #2 chọn Metal trên Mac. #3 kiểm driver, bộ nhớ đã cấp, tiến trình và runtime trước giờ bảo trì.
- #4 sửa khai báo NVIDIA và giữ model trong volume, API ở loopback. #5 nối ứng dụng tới model qua Docker Model Runner, dùng LLM_URL và LLM_MODEL.
- #6 phân biệt driver và toolkit, tính thời điểm khởi động lại daemon. #7 đọc tên thiết bị CDI. #8 lựa chọn cách chạy theo phần cứng, kiểm bộ nhớ và đo độ trễ.

## Chương 15 · Nâng cao

### 15.1 · 8 đề

- #1 đọc kế hoạch Bake. #2 tính ảnh hưởng của đổi secret lên cache. #3 chọn driver và thêm nút gốc qua SSH, tránh chi phí giả lập.
- #4 sửa nhóm mặc định, kế thừa nền tảng, kiểm ngữ cảnh và tag. #5 bật kiểm nghiêm Dockerfile và giữ secret chỉ ở bước cần dùng.
- #6 giới hạn phạm vi dùng SSH agent. #7 chọn đầu ra khi builder chỉ giữ kết quả trong cache. #8 đối chiếu SBOM, provenance, nền tảng và digest.

### 15.2 · 7 đề

- #1 đọc uid_map của rootless. #2 dự đoán kho ảnh khi bật userns-remap. #3 dùng mạng chung của Podman pod, xuất manifest, hiểu vai trò trình cung cấp Compose.
- #4 tính ánh xạ ở ranh giới hai dải. #5 siết user, capability, quyền ghi và quyền mới. #6 phân biệt seccomp với quyền tệp, AppArmor và SELinux.
- #7 đánh giá nhóm docker trên máy dùng chung, kiểm điều kiện rootless, cổng thấp và mạng overlay.

### 15.3 · 8 đề

- #1 đọc số bản và cỡ đợt cập nhật. #2 phân biệt slot với task khi manager thay bản hỏng. #3 kiểm trạng thái cụm, cổng, token và số manager.
- #4 sửa chính sách cập nhật và quay lui. #5 cấp secret cho đúng dịch vụ, giữ volume, bỏ phụ thuộc khởi động. #6 phân biệt khoá bị bỏ qua có cảnh báo và âm thầm.
- #7 phân biệt routing mesh, địa chỉ dịch vụ và địa chỉ task. #8 so Compose, Swarm một nút và nhiều nút, thử khi cập nhật, tính đến lưu trữ và dọn stack.

### 15.4 · 8 đề

- #1 phân biệt readiness với liveness. #2 nhận dạng Pod thay thế cùng khuôn. #3 theo dõi rollout, lịch sử và quay lui.
- #4 sửa Deployment, giới hạn CPU và RAM. #5 sửa Service, selector, targetPort và chọn PVC. #6 xử lý ba điểm vướng khi chuyển bằng Kompose.
- #7 kiểm trạng thái nút kind, phiên bản client và kubeconfig. #8 ghép ConfigMap, Secret, Ingress, Gateway và cân nhắc vận hành cụm.

## Chương 16 · Ứng dụng đặt lịch phòng khám

### 16.1 · 7 đề

- #1 phân biệt USER, chown và chương trình gọi trong CMD. #2 xác định đích Prisma theo libc và OpenSSL. #3 chọn đầu vào cho npm ci và cache.
- #4 dựng bản Node tối giản có runtime riêng. #5 sửa .dockerignore để loại gói cục bộ và giữ tệp mẫu. #6 kiểm tài nguyên Next.js standalone.
- #7 kiểm dung lượng truyền, truy vấn thật, quyền ghi, healthcheck, tini và SIGTERM trước khi phát hành.

### 16.2 · 8 đề

- #1 truy vết DNS giữa front và back. #2 phát hiện Mailpit còn sót khi đổi cấu hình. #3 xếp mốc db, migrate, api và web.
- #4 nối mạng và chờ migration hoàn thành. #5 đặt trần RAM, xoay log bằng neo YAML và kiểm mô hình đã gộp. #6 phân biệt hành vi sau lần dừng tay.
- #7 xử lý thiếu healthcheck ở đích dev. #8 tách tệp phát triển, watch, thư thử và tệp production, kiểm cấu hình đã áp dụng.

### 16.3 · 8 đề

- #1 đọc concurrency và phân biệt lượt đang chạy với lượt chờ. #2 chặn triển khai thiếu ảnh. #3 xếp up --wait, kiểm nginx, nạp lại và thử qua cửa vào.
- #4 sửa workflow dựng runtime cho hai nền tảng, truy vết commit và tách scope cache. #5 kiểm tín hiệu lỗi HTTP trong script. #6 phát hiện kiểm trùng đường dẫn và bỏ sót /api/slots.
- #7 giữ kín thông tin đăng nhập kho. #8 diễn tập quay lui, giữ log, trả mã lỗi, kiểm cấu hình theo commit và tránh triển khai đồng thời.

### 16.4 · 8 đề

- #1 phân biệt số thứ tự bị bỏ qua với mất lịch. #2 quy đổi thời điểm qua nửa đêm. #3 đọc trạng thái và log theo giờ, kiểm driver thực tế.
- #4 sao lưu và khôi phục sang máy chủ riêng. #5 buộc truyền biến vào API. #6 chẩn đoán restart do thiếu biến. #7 so mã kiểm khi nginx nạp nhầm tệp cũ.
- #8 tổ chức lịch sao lưu, kiểm dữ liệu và theo dõi OOM. Các ca thiếu đĩa, sai libc và đường truy cập qua proxy nằm ở 16.5.

### 16.5 · 6 đề trực ca

- #1 truy dấu URL trong gói web và biến lúc chạy. #2 xét tương thích ngược của migration khi đã ghim digest. #3 bảo toàn hiện trạng và kiểm bản lưu trước khi chọn mốc khôi phục.
- #4 phân biệt healthcheck proxy, DNS, địa chỉ nghe và cổng công bố. #5 bảo vệ dữ liệu và ảnh quay lui khi đĩa cạn. #6 tách lỗi native engine khỏi OOM cùng lúc trên hai dịch vụ.
