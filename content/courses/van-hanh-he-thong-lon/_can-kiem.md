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

## Chương 7 và 8

Luật 91/2025/QH15 đã đối chiếu với bản văn do người biên soạn cung cấp. Các chi tiết nghị định và bản tin EY dưới đây dùng dữ kiện người biên soạn cung cấp, chưa tra lại qua mạng.

| Bài | Câu hoặc nội dung cần kiểm | Nơi mở |
| --- | --- | --- |
| 7.1 | Danh mục dữ liệu cơ bản và nhạy cảm. Kiểm phân loại theo trường hợp cụ thể trước khi đưa thêm ví dụ. | vbpl.moj.gov.vn, Nghị định 356/2025/NĐ-CP |
| 7.5 | Hạn phản hồi hai ngày làm việc, các hạn thực hiện và gia hạn. Kiểm cách tính ngày bắt đầu, ngày cuối, ngày nghỉ, điều kiện và thủ tục gia hạn. Mã dùng lịch giả định. | vbpl.moj.gov.vn, Nghị định 356/2025/NĐ-CP Điều 5 |
| 7.5 | Ngưỡng 100.000 chủ thể, phạm vi ngoại lệ đối với doanh nghiệp nhỏ, khởi nghiệp, siêu nhỏ và hộ kinh doanh. | vbpl.moj.gov.vn, Luật 91/2025/QH15 Điều 38 và Nghị định 356 Điều 41 |
| 7.5 | Mức 50–70 triệu, tới 40 triệu và xác minh tuổi trẻ em. Kiểm điều khoản, đối tượng áp dụng và cách tính mức phạt trước khi dùng cho vụ việc cụ thể. | Nghị định 330/2026/NĐ-CP và bản tin pháp lý của EY tháng 10/2026 về nghị định này |
| 7.5 | So sánh nghĩa vụ thông báo vi phạm theo GDPR. | EUR-Lex, Quy định 2016/679, Điều 33 |
| 7.5, 8.4 | Trường hợp báo người bị ảnh hưởng trong tài chính, ngân hàng, vị trí và sinh trắc học. Kiểm phạm vi, người báo, thời hạn và nội dung. | vbpl.moj.gov.vn, Nghị định 356 và văn bản chuyên ngành tương ứng |
| 8.1 | Cách đọc CVSS theo phiên bản, đặc điểm danh mục KEV. Điểm và thông báo trong lab là giả định. | first.org, CVSS và cisa.gov, Known Exploited Vulnerabilities Catalog |
| 8.2 | Chế độ under-attack, phạm vi thử thách và khách API. | Tài liệu chính thức của dịch vụ biên đang dùng |
| 8.3 | Đoạn tham khảo cho máy có MFA ở cổng quản trị. Kiểm `PubkeyAuthentication`, `PasswordAuthentication`, `KbdInteractiveAuthentication`, `PermitRootLogin` và thiết lập theo từng kết nối. | OpenSSH, sshd_config và sshd. Lab đã chạy `sshd -T` với tệp tạm. |
| 8.2–8.3 | Cây khoá học hiện chỉ nhắc Ethical Hacking. Nếu bổ sung bài riêng về kiểm thử phòng thủ có uỷ quyền, kiểm slug trước khi liên kết. | Danh mục khoá học, DevSecOps 6.4 và Threat Modeling 8.5 |

## Đã đối chiếu, 31/12/2026

- Lab 7.4 đã chạy đúng trên PostgreSQL 17.12 (`postgres:17-alpine`). Chín lab còn lại của Chương 7 và 8 đã chạy lại, kết quả khớp bài.
- Hạn phản hồi và hạn thực hiện quyền khớp Nghị định 356/2025/NĐ-CP Điều 5. Mốc 72 giờ và phạm vi khớp Điều 23 Luật 91/2025/QH15. Mức phạt của Nghị định 330/2026 mới đối chiếu với bản tin EY, chưa đọc bản gốc.

## Chương 9 và 10

| Bài | Điều cần đối chiếu | Nơi kiểm |
| --- | --- | --- |
| 9.1 | Ví dụ PromQL dùng histogram cổ điển, tên chỉ số và nhãn mẫu. Kiểm ranh giới bucket, đơn vị và `histogram_quantile` trên hệ thống đích. | Prometheus, Querying functions và Histograms and summaries |
| 9.2 | Hai chuỗi burn_ratio_60m và burn_ratio_5m là giả định. Kiểm cách tạo chuỗi, nhóm nhãn và trường hợp thiếu dữ liệu trước khi bật cảnh báo. | Prometheus, Recording rules và Alerting rules |
| 10.1 | Ngày hết hỗ trợ dùng đúng bảng người biên soạn tra sáng 31/12/2026. Trước lần cập nhật tiếp theo, đối chiếu lịch chính thức, chính sách từng gói và các nhánh Redis, nginx. | endoflife.date và lịch phát hành chính thức của Node.js, PostgreSQL, Ubuntu, Redis, nginx và Python |
| 10.2 | Lab đã chạy trên PostgreSQL 14.19 và 18.4. Kiểm lại lỗi khác thiết lập checksum, thống kê cột được chuyển, số byte tồn và thời gian bắt kịp trên bản dựng khác. | PostgreSQL 18, pg_upgrade, initdb, Logical Replication Restrictions |

Đã đối chiếu 31/12/2026: `Dockerfile.pg14-18` dựng được trên máy Linux từ `postgres:18`, chạy qua cả hai chế độ copy và link. Tám lab của Chương 9 và 10 đã chạy lại, khớp bài.

## Chương 11 và 12

| Bài | Điểm cần đối chiếu | Nơi kiểm |
| --- | --- | --- |
| 11.2 | Thử proxy với kết nối đã mở và kết nối mới. Kiểm cách huỷ yêu cầu của thư viện đang dùng, tách khỏi việc bên gọi ngừng đợi. | Tài liệu thư viện PostgreSQL hoặc Redis, Toxiproxy và Chaos Mesh |
| 12.1 | Báo cáo cho ngày 04/10/2021 nhưng không ghi giờ hay múi giờ của lệnh. Chỉ dùng ngày. | [Meta Engineering](https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/) |
| 12.2 | Đối chiếu phần 21 trường, 20 đầu vào và biện pháp sửa với bản nguyên nhân đầy đủ. Mốc 04:09 và 05:27 UTC theo bản sơ bộ, ước tính 8,5 triệu máy theo Microsoft. | [CrowdStrike RCA](https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf) và [Microsoft](https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/) |
| 12.3 | Ví dụ SQL dùng tham số của trình điều khiển. Đã thử lần lượt trên PostgreSQL 18.4, bản cũ và danh sách rỗng đều bị từ chối. Cần kiểm thêm hai phiên cạnh tranh. | PostgreSQL, UPDATE và Explicit Locking |
| 12.4 | Phần mở đầu ghi mốc cuối 00:00 UTC, phần Data loss impact ghi 23:30 UTC. Bài chỉ dùng mốc phục hồi 17:20 UTC và các mốc tải, nhân bản khoảng 19:00 và 23:00 UTC. Đối chiếu cả pg_dump 9.2 và máy chủ 9.6. | [GitLab](https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/), Timeline, Database backups using pg_dump, Data loss impact |
| 12.4 | Hai câu SQL minh hoạ cần tên cụm riêng và bảng lịch sử restore_checks. Đã thử trên PostgreSQL 18.4 với máy chính và nguồn chỉ có lần kiểm hỏng. Cần kiểm thêm bản sao và nguồn chưa có lịch sử. | PostgreSQL, Recovery Information Functions và cluster_name |
| 3.1, 12.5 | Chưa dùng số 3,5 tỉ yêu cầu và 14 triệu người vào. Cần xác minh đơn vị, khoảng thời gian và nguồn gốc từng con số trước khi cân nhắc bổ sung. | [Ticketmaster](https://business.ticketmaster.com/press-release/taylor-swift-the-eras-tour-onsale-explained/) và bản ghi phát biểu của Liberty Media |

Đã đối chiếu 31/12/2026: bài 12.1 và 12.3 khớp báo cáo chính thức của Meta, Cloudflare và AWS về mốc giờ, múi giờ và chuỗi nguyên nhân. Chín lab của Chương 11 và 12 đã chạy lại, khớp bài.

## Chốt khoá

- 12.1 và 12.3 đã đối chiếu báo cáo gốc, các mốc giờ khớp. Chín lab Chương 11–12 đã chạy lại.
- 0.1 đã kiểm hai bản mã dựng cụm tạm với PostgreSQL 18.4. Số đo cũ giữ nguyên phiên bản đã đo.
- 3.2 lệnh kiểm `cua.conf` đã qua trong ảnh `nginx:1.30-alpine` (31/12/2026).
- 13.1–13.3 bãi tập đã chạy với Node 26.8.1 và Python 3 trên macOS. Đã chạy lại đủ hai phiên năm phút trên Node 22.23.3, macOS, khi không có bàn phím (bản đầu tự thoát im lặng, đã sửa). Đã chạy trên Fedora với Node 22.22.2 và Python 3.14 (thử nhanh và một phiên một phút, đủ dòng, tự dọn). Chưa thử bản Node 22.13 tối thiểu, đặc biệt cờ `--experimental-sqlite`, thao tác dừng và đọc lệnh từ terminal.
