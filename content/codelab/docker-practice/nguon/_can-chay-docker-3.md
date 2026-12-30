# Lab Chương 7–9: đã chạy trên Docker thật

Cả 30 lab đã chạy ngày 31/12/2026 trên Linux amd64, Docker Engine 29.6.2, Compose v5.3.1. Lab nào cũng trượt `check.sh` trước lời giải và đạt sau lời giải. Output nguyên văn ở `nguon/ra/`.

Muốn thu lại, đứng ở `content/codelab/docker-practice` trên máy có Bash, GNU timeout, Python 3 và curl, đã có sẵn alpine:3.20 và nginx:1.27-alpine:

```bash
bash nguon/_thu-docker.sh c71a c71b c72a c72b c73a c73b c74a c74b c75a c75b
bash nguon/_thu-docker.sh c81a c81b c82a c82b c83a c83b c84a c84b c85a c85b
bash nguon/_thu-docker.sh c91a c91b c92a c92b c93a c93b c94a c94b c95a c95b
```

Lab `a` của mỗi bài cho output đề 1 (khối `doc`), đề 2 (`doan`) và đề 4 (`kiem`). Lab `b` cho đề 6 (`loi`) và đề 5 (`kiem`). Riêng 7.5 đề 6 xem thêm khối `pipefail` của c75b trong lời giải.

## Khác với điều đoán trước khi chạy

- `command: sleep 2 && echo done` trong Compose bị cắt còn `["sleep","2"]`, thoát mã 0, không một lời báo. Đặt cả dòng trong nháy kép vẫn vậy.
- `0755` không nháy vào container thành 493, `0027` thành 23, `1.10` thành 1.1.
- `docker cp` vào chỗ đang gắn tmpfs thoát mã 0, còn tệp rơi vào tầng ghi bên dưới.
- Gọi một cổng đã mở mà bên trong không ai nghe thì curl báo `Recv failure: Connection reset by peer`, mã 56, không phải "refused".
- Gọi thẳng IP của container ở mạng khác thì im lặng tới hết giờ, mã 28.
- nginx với `--read-only` hỏng lần lượt ở `/var/cache/nginx` rồi `/run`, không báo cả hai cùng lúc.
- Tra một tên không tồn tại có thể chờ vài giây, vì DNS của Docker hỏi tiếp ra ngoài. Vì vậy các lệnh tra tên sai không kèm `-m 3`.

## Chưa chạy được ở đây

- Docker Desktop trên Mac và Windows: thay tệp bằng `mv` khi gắn riêng tệp (7.3), host networking (8.4), tốc độ bind mount (7.3).
- Máy chủ có ufw (8.2 đề 7): lời giải theo bài giảng và tài liệu của Docker, chưa đo trên máy thật.
