# Lab Chương 4–6: đã chạy trên Docker thật

Cả 36 lab đã chạy ngày 31/12/2026 trên Linux amd64, Docker Engine 29.6.2, kho ảnh containerd. Lab nào cũng trượt `check.sh` trước lời giải và đạt sau lời giải. Output nguyên văn ở `nguon/ra/`.

Muốn thu lại, đứng ở `content/codelab/docker-practice` trên máy có Bash, GNU timeout, Python 3 và curl. Cần có sẵn alpine:3.20 và nginx:1.27-alpine; khối `loi` của c41b dùng thêm node:22-alpine. Không lab nào tải ảnh hay gói từ mạng: `npm ci` ở khối đó dừng trước khi tải.

```bash
bash nguon/_thu-docker.sh c41a c41b c42a c42b c43a c43b c44a c44b c45a c45b c47a c47b
bash nguon/_thu-docker.sh c51a c51b c52a c52b c53a c53b c54a c54b c55a c55b c57a c57b
bash nguon/_thu-docker.sh c61a c61b c62a c62b c63a c63b c64a c64b c65a c65b c67a c67b
```

## Khác với điều đoán trước khi chạy

- `--no-cache` cũng cho cache mount một thư mục trống: cả bốn gói phải tải lại (5.3 đề 2).
- Đổi `uid`/`gid` của cache mount thì Docker mở một kho mới, dù `id` giữ nguyên (5.3 đề 5).
- Người dùng 10001 với `--cap-drop=ALL` vẫn nghe được cổng 80, vì Docker đặt `net.ipv4.ip_unprivileged_port_start=0` trong container (6.4 đề 2).
- `docker image inspect` với kho containerd trả `.Size` là cỡ đã nén. Docker cũ và một số bản Docker Desktop trả số khác, đề có ghi rõ máy (6.3 đề 2).
- Hai stage `sleep 5` chạy song song mất hơn 8 giây khi máy bận, nên đề hỏi khoảng và script kiểm xét log chứ không bấm giờ (5.5).
- BusyBox nhìn tên tệp để biết phải làm gì, nên chép vào `scratch` phải giữ tên `busybox` (6.2).
- `COPY $SRC /menu/` với SRC trống chép cả thư mục chứ không báo lỗi (5.5 đề 4).
- `--no-cache-filter` ghi sai tên stage thì Docker không báo gì, mọi bước vẫn CACHED (5.1 đề 4).
