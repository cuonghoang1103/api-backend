# Nhóm B · Đối chiếu trước khi dựng video

Các ví dụ Python đã chạy cục bộ. Những mục dưới đây cần đối chiếu với tài liệu chính thức của phiên bản dùng khi quay. Các cấu hình và truy vấn dành cho đọc hiểu chưa được chạy trên dịch vụ thật.

| Bài | Câu hoặc đoạn | Điều cần kiểm | Trang chính thức |
|---|---|---|---|
| 4.1 | Đăng ký từ URI của model và đổi champion | Kiểm API log_model, kiểu cây được phép trong skops, hỗ trợ alias của kho và cách lưu artifact với MLflow 3.19 | https://mlflow.org/docs/latest/ml/model-registry/ và https://mlflow.org/docs/latest/api_reference/python_api/mlflow.sklearn.html |
| 4.2 | TorchScript và đường xuất cho dự án mới | Kiểm tình trạng hỗ trợ và hướng chuyển đổi của PyTorch | https://docs.pytorch.org/docs/stable/jit.html |
| 4.2, 4.5, 5.5 | Xuất ONNX và tạo phiên CPU | Kiểm tương thích opset, zipmap, kiểu đầu ra, cấu hình luồng và phiên bản bộ thực thi | https://onnx.ai/sklearn-onnx/ và https://onnxruntime.ai/docs/ |
| 4.2 | GGUF cho llama.cpp | Đối chiếu kiến trúc và định dạng trọng số được bản đích hỗ trợ | https://github.com/ggml-org/llama.cpp |
| 4.3 | safetensors xuất phát từ công việc năm 2022 | Xác nhận mốc lịch sử và phạm vi bảo vệ khi đọc tensor | https://github.com/huggingface/safetensors |
| 4.3 | Xác minh chữ ký và danh tính | Đối chiếu quy trình xác minh tệp, danh tính người ký và tổ chức cấp danh tính với Sigstore | https://docs.sigstore.dev/cosign/verifying/verify/ |
| 4.4 | Mốc 2019 của model card và 2018 của datasheet | Kiểm bản công bố và bản thảo đầu tiên khi ghi nguồn | https://arxiv.org/abs/1810.03993 và https://arxiv.org/abs/1803.09010 |
| 4.5 | Ảnh CUDA và bộ thực thi | Kiểm thư viện và tương thích với trình điều khiển của máy đích | https://docs.nvidia.com/deploy/cuda-compatibility/ |
| 5.2 | Vòng đời và kiểm bằng TestClient | Đối chiếu phiên bản FastAPI, Pydantic và httpx khi dựng lab | https://fastapi.tiangolo.com/advanced/testing-events/ |
| 5.2 | Đóng gói và gom lô động | Đối chiếu hỗ trợ định dạng, bộ thực thi và cách lập lịch của bản chọn | https://docs.bentoml.com/ và https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/ |
| 5.3 | Bản kê InferenceService | Kiểm API, minReplicas, maxReplicas, scaleMetric, scaleTarget, runtime ONNX, storageUri, quyền đọc và chế độ Knative hỗ trợ co về không | https://kserve.github.io/website/ và https://knative.dev/docs/serving/autoscaling/ |
| 5.5 | Lịch gửi yêu cầu khi kiểm tải | Kiểm cách chọn executor trong k6 khi quay minh hoạ | https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/ |
| 5.6 | Bộ thực thi trên thiết bị | Kiểm hỗ trợ phép toán, trình duyệt, thiết bị và đường chuyển đổi | https://ai.google.dev/edge/litert và https://developer.apple.com/documentation/coreml và https://onnxruntime.ai/docs/tutorials/web/ |
| 8.4 | Tỷ lệ kịp hạn theo phiên bản | Kiểm tên chuỗi, giá trị nhãn le, cửa sổ rate và cách hiển thị khi thiếu dữ liệu trên Grafana | https://prometheus.io/docs/practices/histograms/ và https://grafana.com/docs/grafana/latest/ |

Khi quay bài 5.5, đo lại thời gian trên máy quay và giữ nguyên đơn vị micro giây. Bài 4.4 và 8.3 dùng riêng tháng 10 với 2.976 lượt. Bài 8.5 dùng từ 01/10 tới hết dữ liệu với 3.169 lượt.
