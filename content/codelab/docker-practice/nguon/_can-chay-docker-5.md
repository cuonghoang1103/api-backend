# Docker 13–16 · Chờ thu output và đo ảnh

Chưa chạy Docker, chưa thu output. Bảng dưới đây ghi giả thuyết cần đối chiếu với lượt chạy thật. Lệnh đầy đủ nằm trong chay.sh tương ứng. Không điền tay vào nguon/ra.

## Thu trên máy thử

Cần Docker Engine 29, BuildKit nhìn thấy ảnh cục bộ, Compose v2.38 trở lên hoặc v5, Buildx, Bash, Python 3, tar và timeout. Dùng máy thử với ảnh có sẵn. Từ thư mục nguon, gọi đích danh từng nhóm vì danh sách mặc định của _thu-docker.sh chỉ tìm lab Chương 1–3.

```bash
bash _thu-docker.sh c131a c131b c132a c132b c133a c133b c134a c134b
bash _thu-docker.sh c141a c141b c142a c142b c143a c143b c144a c144b
bash _thu-docker.sh c151a c151b c152a c152b c153a c153b c154a c154b
bash _thu-docker.sh c161a c161b c162a c162b c163a c163b c164a c164b
```

Mỗi lab phải trượt check.sh trước khi giải rồi đạt sau solution.sh. Mỗi khối kiem dùng trong lời giải đề #4 hoặc #5 của bài tương ứng. Kỳ vọng dòng cuối ĐẠT, không sót tài nguyên. Kiểm thêm lượt dọn khi hỏng và thời hạn 60 giây, nhất là c164a có hai lần khởi tạo Postgres.

## Ảnh và phạm vi

Alpine 3.20 đã có số đo. Ba ảnh sau dùng chung với Chương 10. Đo CONTENT SIZE trên amd64 bằng docker images trước khi khai pullSize trong _dung.mjs.

- node:22-alpine để kiểm JSON, che gói có sẵn bằng bind, thử truyền đối số, đọc TTL và dựng ảnh API nhỏ.
- redis:8-alpine cho cache có thời hạn.
- postgres:17-alpine cho ràng buộc SQL, dump và phục hồi. Khác bản 16 trong bài giảng, dùng đúng ảnh đã khai ở Chương 10.

Các tên ảnh khác trong cấu hình chỉ là dữ kiện để đọc và sửa tệp. Không kéo hay bật các dịch vụ đó. Cụ thể, node:22-bookworm-slim là đích của Dev Container, ollama/ollama:0.34.3 và ai/smollm2 là khai báo Compose. Không chạy workflow, không dùng tài khoản, không tạo cụm, không xin chứng chỉ.

## Khối dùng làm dữ kiện

| Khối | Đề | Lệnh hoặc tệp cần xem | Dự đoán cần kiểm |
|---|---|---|---|
| c131a#doc | 13.1/1 | cat .devcontainer/devcontainer.json | Có forwardPorts 3000, runArgs chưa ánh xạ cổng. |
| c131b#loi | 13.1/6 | cat compose.yaml | App chờ service_healthy, db dùng TCP. |
| c132a#doc | 13.2/1 | Hai lượt ls /usr/local/lib/node_modules trong Node, lượt sau gắn src | Lượt đầu có gói dùng chung, lượt sau thấy tệp giá và script. Kiểm danh sách gói thực tế của tag. |
| c133a#doc | 13.3/1 | psql tạo bảng tạm rồi chèn hai số 7 | Lỗi duplicate key trên ràng buộc UNIQUE. |
| c133b#loi | 13.3/6 | cat compose.yaml | pg_isready không có -h nên có thể dùng socket. |
| c134a#doc | 13.4/1 | cat compose.yaml | Cache gắn riêng từ máy ngoài ở chế độ chỉ đọc. |
| c134b#loi | 13.4/5 | od -c start.sh | Có CR trước LF. |
| c141a#doc | 14.1/1 | docker run -it với stdin từ /dev/null | CLI từ chối cấp TTY. Kiểm thông báo của Engine 29. |
| c142a#doc | 14.2/1 | redis-cli ping và ttl plan | Redis trả lời, khoá chưa hết hạn và TTL âm một. |
| c142b#loi | 14.2/6 | pg_dump --version và SQL show server_version | Hai công cụ trong container cùng phiên bản lớn 17. |
| c143a#doc | 14.3/1 | cat Caddyfile | Đích sai là localhost:80. |
| c144a#doc | 14.4/1 | docker compose config | Yêu cầu một GPU. Sau khi sửa thành all, kiểm thêm dạng chuẩn hoá của count. |
| c151a#doc | 15.1/1 | docker buildx bake -f docker-bake.hcl --print | Nhóm mặc định chỉ chọn api. Kiểm cách Buildx in target kế thừa. |
| c151b#loi | 15.1/5 | cat Dockerfile | Chỉ thị kiểm chưa nghiêm, AS viết thường, ENV dạng cũ. |
| c152a#doc | 15.2/1 | cat uid_map | Dải thứ hai bắt đầu từ 1 và 100000. UID 2 ứng với 100001. Đây là tệp bài tập, không đọc UID máy chạy. |
| c152b#loi | 15.2/5 | cat compose.yaml | Dịch vụ dùng root, chỉ bỏ CHOWN, cho phép ghi. |
| c153a#doc | 15.3/1 | docker compose config | Một replica, cỡ đợt thay là ba. |
| c153b#loi | 15.3/6 | cat compose.yaml | Có depends_on, chỉ đọc tệp, không chạy stack. |
| c154a#doc | 15.4/1 | cat web.yaml | Có livenessProbe, chưa có readinessProbe. |
| c154b#loi | 15.4/5 | cat db.yaml | Service chọn nhãn API và chuyển tới cổng 80. |
| c161a#doc | 16.1/1 | cat Dockerfile | USER root dù COPY đặt chủ tệp là node. CMD còn trỏ sai đường dẫn. |
| c161b#loi | 16.1/5 | cat .dockerignore | Thiếu quy tắc loại gói và cấu hình riêng. |
| c161b#them | 16.5/1 | printenv với biến tạm rồi cat browser.js | Biến là /api/v2, gói ví dụ vẫn chứa /api/v1. Tệp ví dụ nhỏ cho bài đọc, không chạy Next.js thật. |
| c162a#doc | 16.2/1 | docker compose config | API chỉ vào front. |
| c162b#loi | 16.2/6 | docker compose -f compose.yaml -f prod.yaml config | Chính sách restart tắt. Kiểm cách Compose in giá trị no. |
| c163a#doc | 16.3/1 | cat publish.yml | Nhóm production, cancel-in-progress là false. Bản nháp còn dùng latest, scope web và một nền tảng. |
| c163b#loi | 16.3/6 | cat smoke.sh | Kiểm healthz hai lần, không kiểm slots. |
| c164a#doc | 16.4/1 | psql đọc bookings theo id | Hai lịch mang số 1 và 3. |
| c164b#loi | 16.4/6 | JWT_SECRET=demo docker compose config | Mô hình có TZ, chưa truyền JWT_SECRET. |

## Điểm cần đối chiếu

- c132a, c141a, c141b. Kiểm bind trên Docker Desktop và Linux, đường dẫn có dấu cách, Git Bash và MSYS_NO_PATHCONV. c131a đọc JSON qua stdin bằng Node.
- c133a, c142b, c164a. Kiểm tmpfs phủ đúng VOLUME mặc định của Postgres 17, lượt chờ TCP, mã lỗi trùng khoá, pg_restore -l và dữ liệu phục hồi. c142a kiểm TTL sau khi SET kèm EX, c143b kiểm tar qua stdout và tên hai tệp.
- c144b cần Compose hiểu models. c151a cần Buildx chỉ in kế hoạch. c161a cần builder cục bộ nhìn thấy node:22-alpine và giữ nhãn ảnh. c163a chỉ kiểm các dòng cần sửa, chưa chạy actionlint.
- Bài giảng 13.4 gợi ý extra_hosts trên Desktop cũng vô hại. Cần kiểm riêng vì ánh xạ tĩnh có thể che tên được Desktop cấp. Đề chỉ thêm host-gateway trên Linux.
- Bài 16.3 mô tả concurrency như hàng đợi. GitHub Actions có thể thay lượt đang chờ bằng lượt mới hơn. Đề chỉ yêu cầu tránh triển khai đồng thời.
- Bộ soát hiện giữ số lượng cũ, yêu cầu hai bài máy và kết thúc bằng phỏng vấn ở mọi bài. Bài 16.5 theo yêu cầu riêng. Bộ soát cũng cấm chuỗi -v và --mount trong script, kể cả bind của c141a, volume của c143b và nội dung Dockerfile của c151b. Lớp thu kiểm phạm vi từng lệnh. Cần người duyệt đối chiếu các trường hợp này với quy tắc của track.
- _dung.mjs và xuất khô đang dừng ở nguon/ra/c71a.txt của Chương 7. Sau khi có dữ liệu và số đo, chạy lại cả bộ để kiểm các đề còn phụ thuộc output và bản JSON.
