# Các điểm cần đối chiếu trước khi dựng video

Các câu dưới đây nêu nguyên tắc hoặc tình huống minh hoạ. Khi chọn bản phần mềm để quay, đối chiếu với tài liệu chính thức của đúng bản đó. Các con số dùng để tính là giả định. Riêng bảng RunPod ở bài 11.3 ghi giá đối chiếu ngày 31/12/2026. Kết quả Python là đầu ra chuẩn của lượt chạy cục bộ.

| Bài | Câu hoặc đoạn cần đối chiếu | Điều cần kiểm | Trang chính thức nên mở |
|---|---|---|---|
| 6.1 | Đoạn nêu Llama, Qwen, Mistral và Gemma | Điều kiện tải, dùng thương mại và phân phối bản sửa của đúng bộ trọng số. Khi quay cần lấy giá đầu vào, đầu ra và hạn mức từ nhà cung cấp đã chọn. | llama.com, qwen.readthedocs.io, docs.mistral.ai, ai.google.dev/gemma |
| 6.2 | Đoạn về Docker và máy chủ tương thích OpenAI | Ảnh, thiết bị GPU, quyền gắn thư mục, cấu hình chat, API gửi dần và huỷ, cỡ khối và cách lập lịch. | docs.vllm.ai, docs.docker.com, docs.nvidia.com/datacenter/cloud-native |
| 6.3 | Bảng lựa chọn engine và đoạn về dùng lại tiền tố | Tình trạng bảo trì TGI, hỗ trợ kiến trúc và phần cứng, định dạng GGUF, cấu hình bộ đệm và giải mã suy đoán. | huggingface.co/docs/text-generation-inference, docs.sglang.ai, nvidia.github.io/TensorRT-LLM, github.com/ggml-org/llama.cpp, docs.ollama.com, docs.vllm.ai |
| 6.4 | Đoạn chọn định dạng cho vLLM | Ma trận hỗ trợ AWQ, GPTQ, FP8 theo kiến trúc, GPU, kernel và định dạng KV. Phép NumPy chỉ minh hoạ làm tròn. | docs.vllm.ai, docs.nvidia.com |
| 6.5 | Đoạn đo tải và bảng 24, 48, 80 GB | Tên lệnh, cờ đo, quy ước TTFT và TPOT, cách tính thông lượng, đơn vị và dung lượng thiết bị thực. | docs.vllm.ai, docs.nvidia.com |
| 6.6 | Đoạn LiteLLM và bảng xử lý sự cố | Cấu hình tuyến, phân loại lỗi, điều kiện thử lại khi gửi dần, giới hạn và cách đối soát chi phí. Kiểm riêng các quy tắc do ứng dụng thực thi. | docs.litellm.ai |
| 7.1 | Đoạn so prompt, RAG và tinh chỉnh | Nếu chọn API để quay, kiểm hỗ trợ tinh chỉnh, đơn vị tính phí, điều kiện dùng dữ liệu. | Tài liệu nhà cung cấp được chọn và huggingface.co/docs/trl |
| 7.2 | Đoạn Presidio và định dạng hội thoại | Bộ nhận diện cho tiếng Việt, cách thay thông tin và mẫu chat của model đích. | presidio.dataprivacystack.org, github.com/data-privacy-stack/presidio, huggingface.co/docs/transformers |
| 7.3 | Mẫu YAML và đoạn theo dõi lượt chạy | Tên lớp đích, tham số PEFT và TRL, cấu hình Hydra, kiểu lượng tử, nội dung điểm kiểm và khả năng chạy tiếp. YAML là quy ước dự án. Ví dụ SQLite đã chạy với MLflow 3.19. | huggingface.co/docs/peft, huggingface.co/docs/trl, hydra.cc, mlflow.org/docs |
| 7.4 | Đoạn về model tham chiếu và beta | Cách chọn bản tham chiếu, tính điểm token, cắt chuỗi và cấu hình hàm mất mát khi dùng TRL. | huggingface.co/docs/trl, arxiv.org/abs/2305.18290, arxiv.org/abs/2203.02155 |
| 7.5 | Đoạn ký duyệt đúng gói | Cơ chế gắn phê duyệt với phiên bản và báo cáo của registry được chọn. Các ngưỡng trong bài là quy tắc giả lập. | mlflow.org/docs |
| 7.6 | Đoạn nạp và gỡ lúc chạy | Hỗ trợ Multi-LoRA, giới hạn hạng, số adapter, quyền quản trị và cách phối hợp tiến trình phục vụ. | docs.vllm.ai, huggingface.co/docs/peft |
| 11.1 | Bảng so nền tảng | Tên sản phẩm hiện hành, phạm vi quản lý, khả năng xuất dữ liệu, khu vực, phụ phí và quyền truy cập. | docs.aws.amazon.com/sagemaker, cloud.google.com/vertex-ai/docs, docs.databricks.com, learn.microsoft.com/azure/machine-learning, mlflow.org/docs |
| 11.2 | Manifest pod và đoạn chia GPU | Tên tài nguyên node công bố, hỗ trợ MIG, chế độ chia thời gian, trình điều khiển, nhãn node và quy tắc co giãn. Ảnh trong manifest là ví dụ. | kubernetes.io/docs, docs.nvidia.com/datacenter/cloud-native/gpu-operator, docs.nvidia.com/datacenter/tesla/mig-user-guide |
| 11.3 | Đoạn thuê theo giờ và máy spot | Giá theo vùng, đơn vị làm tròn, điều kiện thu hồi, khoản lưu trữ còn lại sau khi tắt. | docs.runpod.io, docs.lambda.ai, docs.vast.ai, tài liệu dịch vụ spot được chọn |
| 11.4 | Đoạn về đường hầm và tuyến dự phòng | Phạm vi lắng nghe của chuyển tiếp ngược, quyền truy cập thiết bị, kiểm sẵn sàng, điều kiện chuyển dữ liệu sang API thuê. | man.openbsd.org/ssh, man.openbsd.org/sshd_config, tailscale.com/kb, tài liệu API được chọn |


## Đính chính theo đối chiếu ngày 31/12/2026

- 6.2. C bắt đầu ở bước 6 với lô tĩnh và bước 2 với lô liên tục. Đã sửa chênh lệch từ ba thành bốn bước theo kết quả mô phỏng.
- 6.3. TGI đã ngừng phát triển, kho lưu trữ từ 21/03/2026. Đã chuyển sang hướng dẫn di chuyển, cập nhật tên bài và mô tả. TensorRT-LLM từ 1.0 có thể nạp model trực tiếp.
- 11.1. Đã cập nhật tên Amazon SageMaker AI. Trang Vertex AI chuyển hướng, chưa xác minh ngày đổi tên. Xem docs.cloud.google.com/gemini/platform.
- 11.3. Chưa kiểm được giá Vast.ai. Bảng RunPod chưa phân biệt Secure và Community cho mọi dòng. Khi quay, đối chiếu www.runpod.io/pricing và docs.runpod.io/pods/pricing.
- Các lệnh triển khai, cấu hình GPU, vLLM, LiteLLM, TRL và mạng chỉ để đọc hiểu. Các đường dẫn chính thức trong bài lấy theo danh sách đối chiếu, chưa mở lại qua mạng.
