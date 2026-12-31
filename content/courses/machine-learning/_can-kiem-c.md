# Nhóm C · Những điểm cần đối chiếu khi ghép khoá

- **7.1–7.6 và 9.1–9.4, liên kết tới bộ dữ liệu.** Đề gọi bài cài đặt là 0.3. Tệp `content/courses/machine-learning.mjs` qua `_chung/khung.mjs` hiện trả về `ml-0-1-cai-dat` với tiêu đề “0.1 — Cài đặt: uv, numpy, pandas, scikit-learn”. Các bài dùng tiêu đề và slug thực tế. Nếu đổi cách đánh số, kiểm lại liên kết khi ghép nhóm.
- **7.1–7.3, hai cột lịch sử.** Trong `_labflow_ml.py`, bộ sinh cập nhật lịch sử ngay sau từng dòng theo thứ tự tạo phiếu. Điểm 0,6809 ở 7.1–7.2 dựa trên giả định biết các cột đó trong mô phỏng. Khi dựng video, tránh diễn giải thành kết quả kiểm tra theo thời điểm kết thúc buổi. Một lượt đặt trước có thể diễn ra sau thời điểm tạo phiếu tiếp theo.
- **9.4, số thứ tự bài phát hiện bất thường.** Tệp khoá hiện xếp `isolation-forest` ở 9.8, tờ sự thật ghi 9.9. Phần đọc thêm dùng 9.8 theo tệp khoá.

Không còn sự kiện bên ngoài cần tra thêm. Các ví dụ Python dùng dữ liệu do bộ sinh trong khoá tạo hoặc bốn thư minh hoạ ở 7.5.

## Đối chiếu ngày 01/01/2027

- **7.4 và 7.6.** Bản đầu so AUC của SVM khi chưa cân lớp. Ở 7.4, máy báo vắng 0 lượt và mức 0,5799 chủ yếu do sai số tính điểm. Ở 7.6, 3 trong 4 cấu hình cũng báo vắng 0 lượt. Đã thêm `class_weight="balanced"` vào cả 2 bài, chạy lại 2 lần và sửa cách đọc kết quả. SVM tuyến tính đạt 0,6875, RBF tốt nhất đạt 0,6873 với 3.311 phiếu hỗ trợ. [Tài liệu SVC](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html)
- **7.3.** Chênh 11 điểm chỉ thuộc đợt chọn 800 phiếu. Đã bổ sung 9 cửa sổ đối chiếu và 2 mốc gọi tất cả hoặc không gọi ai để người học thấy mức dao động.
- **9.1.** Đã đối chiếu tương quan riêng theo kiểu phòng sau khi chốt cách chia ở bài 9.2. Mức −0,91 trên toàn bảng chủ yếu đến từ khác biệt giữa các kiểu phòng.
