# Lab Chương 10–12: đã chạy trên Docker thật

Cả 33 lab đã chạy ngày 31/12/2026 trên Linux amd64, Docker Engine 29.6.2, Compose v5.3.1. Lab nào cũng trượt `check.sh` trước lời giải và đạt sau lời giải. Output nguyên văn ở `nguon/ra/`.

Muốn thu lại, đứng ở `content/codelab/docker-practice` trên máy có Bash, GNU timeout, Python 3 và curl, đã có sẵn alpine:3.20, nginx:1.27-alpine, node:22-alpine, postgres:17-alpine và redis:8-alpine:

```bash
bash nguon/_thu-docker.sh c101a c101b c102a c102b c103a c103b c104a c104b c105a c105b c105c
bash nguon/_thu-docker.sh c111a c111b c112a c112b c113a c113b c114a c114b c115a c115b
bash nguon/_thu-docker.sh c121a c121b c122a c122b c123a c123b c124a c124b c125a c125b c125c c125d
```

## Khác với điều đoán trước khi chạy

- Chỉ khai `--memory 64m` thì `MemorySwap` là 128 MiB, tức container còn được thêm 64 MiB swap, không phải 0.
- Trong 30 lượt chạy rất ngắn đều chạm trần RAM, 4 lượt ra 137 mà `OOMKilled` vẫn là `false`.
- `docker compose up -d` với migration hỏng: api cũ đã bị thay, api mới nằm ở `Created`. Không bản nào trả lời khách.
- `docker build --target build` vẫn chạy bước hỏng khi bước đó nằm trong chính stage `build`. Phải nhắm stage đứng trước.
- Trong ảnh alpine, `wget` gọi `localhost` bằng `::1` trước. Ứng dụng chỉ nghe IPv4 thì healthcheck báo `Connection refused` dù trang vẫn mở được.
- Thay một container chạy đơn lẻ có khoảng trống thật: 23 lần gọi liên tiếp nhận mã `000`.
- alpine:3.20 không có sẵn `httpd` của busybox, nên lab cần máy chủ web thì dùng Node hoặc nginx.

## Chưa chạy được ở đây

- Next.js và Prisma thật: 10.4 dùng một bản dựng nhỏ bằng Node theo đúng quy tắc của Next.js. Các mã P3018, P3009 và lỗi engine musl lấy từ bài giảng.
- Khởi động lại máy chủ (11.1 đề 2 và 7), hết RAM toàn máy (11.2 đề 6), ổ đầy vì tệp log đã xoá (11.3 đề 6): không gây ra trên máy dùng chung, lời giải theo tài liệu.
- `docker container prune`, `image prune`, `builder prune` (11.5): không chạy trên máy dùng chung.
- Kho ảnh riêng, đăng nhập theo tài khoản, exec format error trên CPU khác (12.2 đề 6, 7, 8).
