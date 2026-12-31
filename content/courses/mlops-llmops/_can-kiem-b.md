# Nhóm B · Đối chiếu trước khi dựng video

Các ví dụ Python đã chạy cục bộ. Những mục dưới đây cần đối chiếu với tài liệu chính thức của phiên bản dùng khi quay. Các cấu hình và truy vấn dành cho đọc hiểu chưa được chạy trên dịch vụ thật.

| Bài | Câu hoặc đoạn | Điều cần kiểm | Trang chính thức |
|---|---|---|---|
| 4.1 | Đăng ký từ URI của model và đổi champion | Kiểm API log_model, kiểu cây được phép trong skops, hỗ trợ alias của kho và cách lưu artifact với MLflow 3.19 | https://mlflow.org/docs/latest/ml/model-registry/ và https://mlflow.org/docs/latest/api_reference/python_api/mlflow.sklearn.html |
| 4.2 | TorchScript và đường xuất cho dự án mới | Kiểm tình trạng hỗ trợ và hướng chuyển đổi của PyTorch | https://docs.pytorch.org/docs/stable/jit.html |
| 4.2, 4.5, 5.5 | Xuất ONNX và tạo phiên CPU | Kiểm tương thích opset, zipmap, kiểu đầu ra, cấu hình luồng và phiên bản bộ thực thi | https://onnx.ai/sklearn-onnx/ và https://onnxruntime.ai/docs/ |
| 4.2 | GGUF cho llama.cpp | Đối chiếu kiến trúc và định dạng trọng số được bản đích hỗ trợ | https://github.com/ggml-org/llama.cpp |
| 4.3 | safetensors xuất phát từ công việc năm 2022 | Xác nhận mốc lịch sử và phạm vi bảo vệ khi đọc tensor | https://github.com/safetensors/safetensors |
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

## Rà soát 31/12/2026

Đã cập nhật các điểm dưới đây theo đối chiếu của người duyệt. Khi dựng video, đối chiếu lại với phiên bản thực tế của môi trường quay.

| Bài | Đoạn đã sửa | Nguồn đối chiếu |
|---|---|---|
| 4.1 | LoggedModel tách khỏi artifact của run. Stage cũ, mặc định skops và giới hạn khi tắt thực thi mã | https://mlflow.org/docs/latest/ml/mlflow-3/ và https://mlflow.org/docs/latest/ml/model-registry/workflow/ cùng mã MLflow 3.19.0 trong lab |
| 4.2 | PyTorch 2.16 đã gỡ API Python của TorchScript. Đối chiếu skops và nhà cung cấp thực thi | https://github.com/pytorch/pytorch/releases/tag/v2.16.0 và https://scikit-learn.org/stable/model_persistence.html và https://onnxruntime.ai/docs/execution-providers/ |
| 4.3 | safetensors chuyển sang PyTorch Foundation, giới hạn quét pickle và ký danh sách tệp | https://huggingface.co/blog/safetensors-joins-pytorch-foundation và https://github.com/mmaitre314/picklescan/security/advisories và https://github.com/sigstore/model-transparency |
| 4.4–4.5 | Phân phối dữ liệu, YAML của thẻ model, driver máy chủ và ảnh OCI riêng | https://huggingface.co/docs/hub/model-cards và https://kubernetes.io/docs/tasks/configure-pod-container/image-volumes/ và https://kserve.github.io/website/docs/model-serving/storage/providers/oci |
| 5.1–5.2 | Suy luận bất đồng bộ, httpx2, tên Dynamo-Triton, gom lô và tuyến đồng bộ | https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html và https://developer.nvidia.com/dynamo-triton và https://github.com/bentoml/BentoML/blob/main/docs/source/get-started/adaptive-batching.rst và https://fastapi.tiangolo.com/async/ và mã Starlette 1.11.2 trong lab |
| 5.2 | Tình trạng kho và giấy phép | https://github.com/pytorch/serve và https://github.com/huggingface/text-generation-inference và https://github.com/SeldonIO/seldon-core |
| 5.3 | Bổ sung protocolVersion v2, đổi gốc kho và thư mục phiên bản số, phân biệt mục tiêu mềm với giới hạn cứng. Đã đọc YAML hai lượt, chưa thử trên cụm | https://kserve.github.io/website/docs/model-serving/predictive-inference/frameworks/onnx và https://knative.dev/docs/serving/autoscaling/concurrency/ và https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/model_repository.html |
| 5.4 | Giữ mã và số liệu. Hàm băm chỉ nhận mã người dùng, muốn đổi nhóm phải ghép mã thí nghiệm trước khi băm | https://kserve.github.io/website/docs/model-serving/predictive-inference/rollout-strategies/canary và https://en.wikipedia.org/wiki/Rule_of_three_(statistics) |
| 5.5 | Sửa câu hỏi p99, bổ sung giới hạn lượng tử hoá và số luồng | https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html và https://onnxruntime.ai/docs/performance/tune-performance/threading.html |
| 5.6 | Kiểm đường chuyển đổi, phân biệt backend và runtime | https://developers.google.com/edge/litert/conversion/overview và https://github.com/apple/coremltools/releases/tag/6.0 và https://github.com/apple/coremltools/blob/main/coremltools/_deps/__init__.py và https://developer.apple.com/documentation/coreai và https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API |
| 8.1 | Thay ví dụ cảm biến đo lệch bằng phòng mới nóng hơn. Sửa chuyện dự báo tồn kho và gian lận | https://www.technologyreview.com/2020/05/11/1001563/covid-pandemic-broken-ai-machine-learning-amazon-retail-fraud-humans-in-the-loop/ |
| 8.2, 8.6 | Ghim Evidently 0.7.23 và pandas dưới 3.1. Người duyệt đã chạy với pandas 3.0.6. Sửa cách diễn giải p-value và ngưỡng KS | https://github.com/evidentlyai/evidently/issues/1974 và https://docs.evidentlyai.com/metrics/explainer_drift |
| 8.3 | Kiểm lại hai lượt xác suất nhị thức, khoảng Wilson và nhóm điểm dưới 0,2 bằng dữ liệu LabFlow. CBPE cần xác suất còn hiệu chuẩn tốt | https://github.com/NannyML/nannyml/blob/main/docs/how_it_works/performance_estimation.rst |
| 8.4 | Thống nhất đếm khi hoàn tất, phân biệt GPU-Util và SM Activity, bổ sung native histogram và KV cache | https://docs.nvidia.com/deploy/nvidia-smi/index.html và https://docs.nvidia.com/datacenter/dcgm/latest/user-guide/feature-overview.html và https://prometheus.io/docs/specs/native_histograms/ và https://github.com/vllm-project/vllm/blob/main/vllm/config/cache.py |
| 8.5 | Đổi tổng thể thành lượt đặt, giải thích cửa sổ huấn luyện và lựa chọn duyệt của LabFlow | https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning |
