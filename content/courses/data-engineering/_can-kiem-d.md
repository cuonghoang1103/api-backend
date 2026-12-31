# Các điểm cần đối chiếu của nhóm D

Đã chạy các truy vấn DuckDB trên dữ liệu LabFlow của bài 0.1. Các phần dưới đây dành cho đọc hiểu, chưa chạy trên dịch vụ thật. Chưa mở các trang chính thức trong phiên soạn bài.

| Bài | Câu hoặc đoạn cần kiểm | Điều cần kiểm trước khi xuất bản | Trang chính thức |
| --- | --- | --- | --- |
| 9.1 | Ví dụ compose.yaml và đoạn về cơ sở dữ liệu ứng dụng | Tên ảnh, cổng, biến MB_DB_FILE, cách gắn volume và khuyến nghị cho bản dùng chung. Chọn phiên bản ảnh đã thử trước khi quay video. | https://www.metabase.com/docs/latest/installation-and-operation/running-metabase-on-docker |
| 9.1 | Đoạn kết nối PostgreSQL và ClickHouse | Kiểm hỗ trợ của trình kết nối với bản Metabase định dùng và yêu cầu cài thêm nếu có. | https://www.metabase.com/docs/latest/databases/connecting |
| 9.1, 12.3 | Quyền nhóm, bộ sưu tập, quyền dữ liệu và cảnh báo khi có kết quả | Kiểm quyền xem câu hỏi gốc, xuất dữ liệu, loại thông báo và điều kiện gửi theo phiên bản, gói sử dụng và kênh đã cấu hình. | https://www.metabase.com/docs/latest/permissions/introduction · https://www.metabase.com/docs/latest/questions/alerts |
| 9.2 | SQL Lab, dataset vật lý và ảo, chart, cache | Kiểm luồng lưu dataset, quyền SQL Lab, thiết lập backend cache và thời gian giữ kết quả trên bản Superset dùng để quay. | https://superset.apache.org/docs/using-superset/exploring-data/ · https://superset.apache.org/docs/configuration/cache/ |
| 9.3 | Đoạn dbt và MetricFlow | Kiểm tên khái niệm và cách định nghĩa phép đếm riêng biệt theo phiên bản. Khối active_users là ghi chú thiết kế. | https://docs.getdbt.com/docs/build/about-metricflow · https://docs.getdbt.com/docs/build/metrics-overview |
| 11.4 | Từ khoá dbt Analytics Engineering | Kiểm tên, tình trạng mở thi, mục tiêu và hướng dẫn chính thức áp dụng cho ngày thi. | https://www.getdbt.com/certifications |
| 11.4 | Từ khoá Google Cloud Professional Data Engineer | Kiểm tên, tình trạng mở thi, điều kiện thi, hướng dẫn và chính sách gia hạn. | https://cloud.google.com/learn/certification/data-engineer |
| 11.4 | Từ khoá AWS Certified Data Engineer – Associate | Kiểm tên, tình trạng mở thi, mã kỳ thi, hướng dẫn và chính sách gia hạn. | https://aws.amazon.com/certification/certified-data-engineer-associate/ |
| 11.4 | Từ khoá Databricks Data Engineer Associate | Kiểm tên, tình trạng mở thi, phiên bản hướng dẫn và ngày áp dụng. | https://www.databricks.com/learn/certification/data-engineer-associate |
| 12.2 | Yêu cầu CDC bảng tiến độ, lịch Dagster mỗi giờ và model dbt trên ClickHouse | Kiểm cách lấy bản chụp đầu, xử lý xoá, lịch và múi giờ, bộ chuyển đổi dbt tương thích với phiên bản kho nếu dựng bản trình diễn. | https://debezium.io/documentation/ · https://docs.dagster.io/guides/automate/schedules · https://clickhouse.com/docs/integrations/dbt |
| 12.4 | Giới hạn bộ nhớ ClickHouse và sao lưu lên R2 | Kiểm cấu hình giới hạn ở tiến trình, truy vấn và container. Kiểm tương thích API lưu trữ, quyền và quy trình khôi phục trên môi trường trình diễn. | https://clickhouse.com/docs/operations/settings/settings · https://clickhouse.com/docs/operations/backup · https://developers.cloudflare.com/r2/api/s3/api/ |
