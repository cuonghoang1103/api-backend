# Đối chiếu trước khi dựng video

Các bài dưới đây đã có ví dụ cục bộ riêng. Những mục cần dịch vụ, thiết bị hoặc thông tin đang thay đổi cần xem lại trên trang chính thức. Chưa tra mạng trong lượt soạn này.

| Bài | Câu hoặc đoạn cần xem | Việc cần kiểm | Trang chính thức |
| --- | --- | --- | --- |
| 0.1 | “Một tệp Compose cho cả khoá” | Kiểm phiên bản Compose hỗ trợ dockerfile_inline, thẻ ảnh MinIO, biến cấu hình, cổng console và cách tạo bucket. Chốt thẻ ảnh trước khi quay. | https://docs.docker.com/compose/compose-file/build/ và https://min.io/docs/minio/ |
| 0.1 | “Máy chủ chuyển tệp thay khách hàng” | Thử khởi động theo thứ tự, ghi rồi đọc artifact từ bucket bằng MLflow 3.19.0. Kiểm điều kiện sẵn sàng của PostgreSQL và giới hạn truy cập máy chủ. | https://mlflow.org/docs/latest/ml/tracking/ và https://hub.docker.com/_/postgres |
| 0.1 | “Ban đầu Prometheus tự kiểm tra mình” | Kiểm thẻ ảnh, đường dẫn cấu hình, nguồn Grafana và truy vấn up. Kiểm hướng dẫn NVIDIA Container Toolkit nếu quay phần GPU. | https://prometheus.io/docs/prometheus/latest/configuration/configuration/ và https://grafana.com/docs/grafana/latest/datasources/prometheus/ và https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/ |
| 1.2 | “Mức hai thay đổi cách phát hành chính pipeline” | Đối chiếu tên từng mức, ranh giới tự động hoá huấn luyện và phát hành pipeline. | https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning |
| 1.3 | “Dùng ML Test Score để rà soát” | Đối chiếu tên bốn nhóm phép kiểm trong bài gốc. | https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/ |
| 2.1 | “DVC tự quản lý định dạng siêu dữ liệu riêng” | Kiểm thao tác thêm dữ liệu, lưu metadata, đồng bộ kho S3 tương thích và khôi phục. Đối chiếu quy trình nhánh của lakeFS. | https://dvc.org/doc và https://docs.lakefs.io/ |
| 2.2 | “Ghi tự động và giới hạn” | Thử riêng autolog với MLflow 3.19.0 và scikit-learn 1.10.0 trên môi trường khác. Ở lab hiện tại tiến trình dừng trong fit, có lần trả mã 134. Ví dụ chính dùng ghi trực tiếp. Kiểm lệnh giao diện và chuyển artifact khi dùng server. | https://mlflow.org/docs/latest/ml/tracking/autolog/ và https://mlflow.org/docs/latest/ml/tracking/ |
| 2.2 | “Dịch vụ quản lý sẵn như Weights & Biases” | Kiểm lựa chọn lưu trữ, quyền truy cập và xuất hồ sơ trước khi minh hoạ dịch vụ. | https://docs.wandb.ai/ |
| 2.3 | “Với uv” và “Một số thuật toán cuDNN” | Kiểm quy trình khoá và đồng bộ gói, điều kiện tất định của framework và GPU dùng khi quay. | https://docs.astral.sh/uv/concepts/projects/sync/ và https://docs.pytorch.org/docs/stable/notes/randomness.html |
| 2.4 | “Hydra bổ sung gì?” | Kiểm cú pháp ghi đè theo cấu trúc dự án, hành vi quét và bộ chọn tham số của Optuna. | https://hydra.cc/docs/intro/ và https://optuna.readthedocs.io/ |
| 3.1 | “Ánh xạ bài thực hành sang Feast” | Kiểm API đăng ký, lấy lịch sử, materialization, cấu hình kho trực tuyến và quy ước thời gian trước khi quay. Lab cục bộ dùng Parquet, DuckDB và từ điển. | https://docs.feast.dev/ |
| 3.3 | “Chọn công cụ chạy” | Đối chiếu cách khai báo bước, lưu đệm và chạy lại trên từng nền tảng. | https://docs.prefect.io/ và https://docs.zenml.io/ và https://www.kubeflow.org/docs/components/pipelines/ |
| 3.4 | “Các framework làm gì?” | Kiểm chiến lược chia trạng thái, cách lưu điểm kiểm phân tán và điều kiện khôi phục khi đổi số tiến trình. | https://docs.pytorch.org/docs/stable/distributed.html và https://www.deepspeed.ai/ và https://docs.ray.io/en/latest/train/train.html |
| 12.4 | “AWS Certified Machine Learning Engineer – Associate” | Kiểm tên hiện hành, tình trạng mở thi, mã, đối tượng và đề cương. | https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/ |
| 12.4 | “Google Cloud Professional Machine Learning Engineer” | Kiểm tên, điều kiện, lịch và nhóm năng lực đang được đánh giá. | https://cloud.google.com/learn/certification/machine-learning-engineer |
| 12.4 | “Databricks Certified Machine Learning Associate và Professional” | Kiểm từng cấp, tên, đề cương mới và kỳ thi còn mở. | https://www.databricks.com/learn/certification |
| 12.4 | “Microsoft Azure AI Engineer Associate, gắn với AI-102” | Ưu tiên xác minh tình trạng ngừng thi, ngày hiệu lực và lộ trình thay thế. Chỉ dùng AI-102 làm tên tham khảo cho đến khi xác nhận. | https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/ và https://learn.microsoft.com/en-us/credentials/certifications/retired-certification-exams |

