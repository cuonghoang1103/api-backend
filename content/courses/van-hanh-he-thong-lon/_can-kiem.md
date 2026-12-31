# Chương 3 và 4

Số đo trong lab thuộc các tình huống giả định. Bài 3.1 dùng số liệu Ticketmaster đã được đối chiếu theo thông tin người biên soạn cung cấp.

| Bài | Nội dung | Cần đối chiếu | Trang chính thức nên mở |
| --- | --- | --- | --- |
| 3.2 | Cấu hình nginx tham khảo | Kiểm tra `limit_req_zone`, `limit_req`, `limit_req_status`, `limit_conn_zone`, `limit_conn`, `limit_conn_status`, `proxy_cache_path`, `proxy_cache`, `proxy_cache_valid`, `proxy_cache_use_stale updating`, `proxy_cache_lock`, `proxy_pass` trên bản đang dùng. | nginx.org, tài liệu ngx_http_limit_req_module, ngx_http_limit_conn_module và ngx_http_proxy_module |
| 3.4 | Spring Boot và Resilience4j | Kiểm tra tên thuộc tính `maxConcurrentCalls`, `maxWaitDuration`, `limitForPeriod`, `limitRefreshPeriod`, `timeoutDuration` và cách gắn Bulkhead, RateLimiter trên phiên bản dự án. | resilience4j.readme.io, Getting Started với Spring Boot |
| 3.4 | Envoy | Kiểm tra trạng thái thử nghiệm của adaptive concurrency filter và phạm vi overload manager theo phiên bản. | envoyproxy.io, Adaptive Concurrency và Overload Manager |
| 4.3 | CrowdStrike 07/2024 | Đối chiếu phạm vi máy Windows và loại cập nhật nội dung. | CrowdStrike, Channel File 291 Incident Root Cause Analysis |
| 4.4 | SQL thử khoá, chỉ mục và lấp dữ liệu | Chạy lại `lab/khoa.py` và SQL trong bài trên PostgreSQL mục tiêu. Kiểm tra `ALTER TABLE … ADD COLUMN`, `lock_timeout`, `CREATE INDEX CONCURRENTLY`, `pg_index.indisvalid`, `FOR UPDATE SKIP LOCKED` và kết quả đối soát. | postgresql.org, Explicit Locking, ALTER TABLE, CREATE INDEX, SELECT |
| 4.5 | Cloudflare 11/2025 | Đối chiếu chuỗi thay đổi quyền, truy vấn sinh tệp và giới hạn kích thước trước khi bổ sung số liệu. | blog.cloudflare.com, bài Cloudflare outage on November 18, 2025 |

## Đã đối chiếu 31/12/2026

- 3.2 nginx: khối cấu hình đặt trong `http`/`server` qua `nginx -t` trên nginx 1.27.
- 4.3 CrowdStrike 07/2024: bản cập nhật nội dung Channel File 291, máy Windows. Khớp báo cáo nguyên nhân gốc của hãng.
- 4.4 SQL: chạy lại trên PostgreSQL 17.12. Thêm cột chặn đọc và ghi, chỉ mục thường chỉ chặn ghi, chỉ mục đồng thời hợp lệ, lấp 205 dòng ra 100, 100, 5, 0.
- 4.5 Cloudflare 18/11/2025: đổi quyền cơ sở dữ liệu, truy vấn trả dòng trùng, tệp phình to vượt giới hạn, không phải tấn công. Khớp các bản phân tích sau sự cố.

## Chương 5 và 6

| Bài | Điều cần đối chiếu | Trang chính thức nên mở |
| --- | --- | --- |
| 5.3 | Cấu hình tham khảo PgBouncer, chưa chạy. Kiểm tra `pool_mode`, `max_client_conn`, `default_pool_size`, `reserve_pool_size` và cách thư viện ứng dụng dùng câu lệnh chuẩn bị sẵn. | pgbouncer.org, Configuration và Features |
| 6.3 | Tên bốn mức phục hồi. Chi phí và thời gian trong bảng là ví dụ giả định. | AWS Well-Architected Reliability Pillar, Disaster recovery strategies |
| 6.4 | Ngày 31/01/2017, thao tác xoá nhầm trên máy chính lúc xử lý nhân bản, các đường phục hồi không dùng được và bản chụp được dùng để khôi phục. | GitLab, Postmortem of database outage of January 31, GitLab.com |

Đã chạy 31/12/2026: cả 8 lab Chương 5–6 trong `postgres:17-alpine` (17.12), đều thoát 0, kết quả logic trùng bản 14.19; chỉ số mili giây và byte của bản sao lưu khác nhau.
