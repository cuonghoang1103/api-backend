# Các điểm cần đối chiếu của nhóm D

Đã chạy các truy vấn DuckDB trên dữ liệu LabFlow của bài 0.1. Các phần dưới đây dành cho đọc hiểu, chưa chạy trên dịch vụ thật. Đã áp dụng bản đối chiếu ngày 31/12/2026 do người duyệt cung cấp. Các dòng dưới đây để kiểm lại khi quay video hoặc khi đổi phiên bản.

| Bài | Câu hoặc đoạn cần kiểm | Điều cần kiểm trước khi xuất bản | Trang chính thức |
| --- | --- | --- | --- |
| 9.1 | Ví dụ compose.yaml và đoạn về cơ sở dữ liệu ứng dụng | Tên ảnh, cổng, biến MB_DB_FILE, cách gắn volume và khuyến nghị cho bản dùng chung. Chọn phiên bản ảnh đã thử trước khi quay video. | https://www.metabase.com/docs/latest/installation-and-operation/running-metabase-on-docker |
| 9.1 | Đoạn kết nối PostgreSQL và ClickHouse | Kiểm hỗ trợ của trình kết nối với bản Metabase định dùng và yêu cầu cài thêm nếu có. | https://www.metabase.com/docs/latest/databases/connecting |
| 9.1, 12.3 | Quyền nhóm, bộ sưu tập, quyền dữ liệu và cảnh báo khi có kết quả | Kiểm quyền xem câu hỏi gốc, xuất dữ liệu, loại thông báo và điều kiện gửi theo phiên bản, gói sử dụng và kênh đã cấu hình. | https://www.metabase.com/docs/latest/permissions/introduction · https://www.metabase.com/docs/latest/questions/alerts |
| 9.2 | SQL Lab, dataset vật lý và ảo, chart, cache | Kiểm luồng lưu dataset, quyền SQL Lab, thiết lập backend cache và thời gian giữ kết quả trên bản Superset dùng để quay. | https://superset.apache.org/docs/using-superset/exploring-data/ · https://superset.apache.org/docs/configuration/cache/ |
| 9.3 | Đoạn dbt và MetricFlow | Kiểm tên khái niệm và cách định nghĩa phép đếm riêng biệt theo phiên bản. Khối active_users là ghi chú thiết kế. | https://docs.getdbt.com/docs/build/about-metricflow · https://docs.getdbt.com/docs/build/metrics-overview |
| 11.4 | Từ khoá dbt Analytics Engineering | Kiểm tên, tình trạng mở thi, mục tiêu và hướng dẫn chính thức áp dụng cho ngày thi. | https://www.getdbt.com/certifications/analytics-engineer-certification-exam |
| 11.4 | Từ khoá Google Cloud Professional Data Engineer | Kiểm tên, tình trạng mở thi, điều kiện thi, hướng dẫn và chính sách gia hạn. | https://cloud.google.com/learn/certification/data-engineer |
| 11.4 | Từ khoá AWS Certified Data Engineer – Associate | Kiểm tên, tình trạng mở thi, mã kỳ thi, hướng dẫn và chính sách gia hạn. | https://aws.amazon.com/certification/certified-data-engineer-associate/ |
| 11.4 | Từ khoá Databricks Data Engineer Associate | Kiểm tên, tình trạng mở thi, phiên bản hướng dẫn và ngày áp dụng. | https://www.databricks.com/learn/certification/data-engineer-associate |
| 12.2 | Yêu cầu CDC bảng tiến độ, lịch Dagster mỗi giờ và model dbt trên ClickHouse | Kiểm cách lấy bản chụp đầu, xử lý xoá, lịch và múi giờ, bộ chuyển đổi dbt tương thích với phiên bản kho nếu dựng bản trình diễn. | https://debezium.io/documentation/ · https://docs.dagster.io/guides/automate/schedules · https://clickhouse.com/docs/integrations/dbt |
| 12.4 | Giới hạn bộ nhớ ClickHouse và sao lưu lên R2 | Kiểm cấu hình giới hạn ở tiến trình, truy vấn và container. Kiểm tương thích API lưu trữ, quyền và quy trình khôi phục trên môi trường trình diễn. | https://clickhouse.com/docs/operations/settings/settings · https://clickhouse.com/docs/operations/backup · https://developers.cloudflare.com/r2/api/s3/api/ |

## Đồng bộ giữa các nhóm

- Bài 9.1 đã ghim metabase/metabase:v0.66.4. Bài 0.1 còn ở dạng khung trong worktree này. Khi ghép nhóm A, đối chiếu hai tệp Compose và dùng cùng thẻ ảnh. https://github.com/metabase/metabase/releases
- Bài 12.4 dùng SLO cho mục tiêu nội bộ và SLA cho thoả thuận có hậu quả khi lỡ cam kết. Bài 7.4 còn ở dạng khung trong worktree này. Khi ghép nhóm C, kiểm lại cách gọi ở bài 7.4. https://sre.google/sre-book/service-level-objectives/

## Mốc cần kiểm lại khi cập nhật

- 9.1, quyền bản mở và trình kết nối đi kèm từ 54.1. https://www.metabase.com/docs/latest/permissions/data · https://www.metabase.com/docs/latest/databases/connections/clickhouse
- 9.2, cấu hình cache, quyền theo dòng và trình kết nối ClickHouse. https://superset.apache.org/admin-docs/configuration/cache · https://superset.apache.org/admin-docs/security/ · https://superset.apache.org/user-docs/databases/supported/clickhouse
- 9.3, đặc tả từ dbt 1.12 và gói dùng API. https://docs.getdbt.com/docs/build/latest-metrics-spec · https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl
- 11.2, chiều phòng loại 2. https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/
- 11.3, giá BigQuery vùng US và tối thiểu 60 giây khi Snowflake bật kho. https://cloud.google.com/bigquery/pricing · https://docs.snowflake.com/en/user-guide/cost-understanding-compute
- 11.4, bảng phí và thời hạn lấy theo ngày 31/12/2026. Kiểm lại bốn trang bên trên và tình trạng DP-700. https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/
- 12.4, khoá riêng cho từng bản sao và bucket lock. https://developers.cloudflare.com/r2/buckets/bucket-locks/
