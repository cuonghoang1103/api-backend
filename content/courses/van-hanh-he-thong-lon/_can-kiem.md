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
