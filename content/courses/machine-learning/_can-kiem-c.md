# Nhóm C · Những điểm cần đối chiếu khi ghép khoá

- **7.1–7.6 và 9.1–9.4, liên kết tới bộ dữ liệu.** Đề gọi bài cài đặt là 0.3. Tệp `content/courses/machine-learning.mjs` qua `_chung/khung.mjs` hiện trả về `ml-0-1-cai-dat` với tiêu đề “0.1 — Cài đặt: uv, numpy, pandas, scikit-learn”. Các bài dùng tiêu đề và slug thực tế. Nếu đổi cách đánh số, kiểm lại liên kết khi ghép nhóm.
- **7.1–7.3, hai cột lịch sử.** Trong `_labflow_ml.py`, bộ sinh cập nhật lịch sử ngay sau từng dòng theo thứ tự tạo phiếu. Điểm 0,6809 ở 7.1–7.2 dựa trên giả định biết các cột đó trong mô phỏng. Khi dựng video, tránh diễn giải thành kết quả kiểm tra theo thời điểm kết thúc buổi. Một lượt đặt trước có thể diễn ra sau thời điểm tạo phiếu tiếp theo.
- **9.4, số thứ tự bài phát hiện bất thường.** Tệp khoá hiện xếp `isolation-forest` ở 9.8, tờ sự thật ghi 9.9. Phần đọc thêm dùng 9.8 theo tệp khoá.

Không còn sự kiện bên ngoài cần tra thêm. Các ví dụ Python dùng dữ liệu do bộ sinh trong khoá tạo hoặc bốn thư minh hoạ ở 7.5.
