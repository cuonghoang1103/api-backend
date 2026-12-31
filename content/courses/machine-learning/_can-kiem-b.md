# Machine Learning · nhóm B

## Đối chiếu trước khi xuất bản

- **Các bài 5, 6 và 8**. Câu dẫn “bộ dữ liệu ở bài 0.3” theo thứ tự học trong đề. Khung hiện tại đánh số hai bài mở đầu riêng, nên mục Cài đặt có tiêu đề 0.1 và slug `ml-0-1-cai-dat`. Kiểm lại cách đánh số hiển thị khi ghép bài của nhóm A. Nguồn trong kho là `content/courses/machine-learning.mjs` và `content/courses/_chung/khung.mjs`.
- **5.5**. Đoạn về skops và ONNX chỉ giới thiệu cách chọn định dạng. Nếu bổ sung ví dụ chuyển đổi, kiểm tra kiểu dữ liệu và từng bước được hỗ trợ trong [tài liệu lưu mô hình của scikit-learn](https://scikit-learn.org/stable/model_persistence.html). Ví dụ thực hành dùng joblib với tệp tự tạo.
- **8.3**. Câu về XGBoost và LightGBM là phần đọc hiểu. Phòng lab thiếu hai thư viện này. Nếu bổ sung mã, đối chiếu [XGBoost](https://xgboost.readthedocs.io/en/stable/tutorials/categorical.html) và [LightGBM](https://lightgbm.readthedocs.io/en/stable/) rồi chạy trên cùng tập chia.
- **8.4**. Câu “Tôi sẽ chọn logistic làm bản đầu” dựa trên độ đơn giản và kết quả của bộ giả lập. Nếu thêm số đo thời gian hoặc bộ nhớ, cần đo trên cùng máy và ghi cách đo. Các kết quả AUC và số lượt vắng trong danh sách được tính trực tiếp từ `bookings.csv`.

## Ghi chú về dữ liệu

- **5.4, 8.2–8.4**. Số lần vắng trước đây trong bộ sinh được cập nhật ngay sau mỗi dòng. Khi dùng dữ liệu thật, hãy kiểm tra thời điểm chốt kết quả trước khi tính lịch sử. Nguồn đối chiếu là `_labflow_ml.py`.
- **6.1–6.4**. Mốc chia giữ theo mã lượt trước khi lọc khách có mặt. Trên 969 khách tới trong 1.200 lượt cuối, mô hình tuyến tính dùng hai cột đạt R² 0,808. Đây là số đo trong phòng lab với đúng phép chia này.
