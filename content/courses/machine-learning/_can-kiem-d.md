# Nhóm D · Machine Learning Fundamentals

Các bài 9.5–9.8, 10.1–10.7 và 11.1–11.4 dùng dữ liệu sinh tại chỗ hoặc bộ diabetes đi kèm scikit-learn. Mỗi bài có một đoạn Python độc lập. Chạy trong thư mục có hai tệp CSV từ bài Cài đặt. Bài 9.8 tự ghi lại `sensors.csv`.

## Những điểm cần đối chiếu khi duyệt

- **Đường dẫn bài Cài đặt.** Đề bài gọi đây là bài 0.3 theo vị trí đọc. Khung hiện sinh tiêu đề 0.1 và slug `ml-0-1-cai-dat` vì hai bài mở đầu dùng số riêng. Các liên kết lấy đúng tiêu đề và slug từ khung. Khi đổi cách đánh số, kiểm lại cả lời dẫn và liên kết trong 15 bài.
- **9.5–9.7.** Bảng sao là dữ liệu minh hoạ có hạt giống 42. `bookings.csv` thiếu mã phòng và điểm sao, nên không thể suy ra ma trận người–phòng từ hai tệp của bài Cài đặt. Các bảng nhỏ ở ba bài phục vụ ba phép thử riêng.
- **10.5.** Ví dụ cộng đóng góp SHAP chỉ để đọc hiểu. Lab thiếu thư viện SHAP. Nếu bổ sung thực hành, kiểm lại thang điểm đầu ra và cách chọn dữ liệu nền trong [tài liệu SHAP](https://shap.readthedocs.io/).
- **10.7 và 11.1–11.4.** Lịch sử trong mô phỏng được cập nhật theo thứ tự tạo phiếu. Trong sổ thật, một phiếu đặt trước có thể chưa đến ngày sử dụng. Cần đối chiếu thời điểm xác nhận kết quả trước khi dùng lịch sử hoặc số lượt vắng hôm qua để dự báo.
- **11.2.** Mốc tham chiếu dùng `load_diabetes(as_frame=True, scaled=False)` và chia ngẫu nhiên 20% với hạt giống 42. Đối chiếu mô tả tại `data.DESCR` hoặc [tài liệu bộ dữ liệu](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_diabetes.html).
- **11.3–11.4.** Bản tham chiếu mã hoá vai trò bằng one-hot, chuẩn hoá các cột số bằng StandardScaler. Cờ giờ biên nhận một ở giờ 7 và 19. Tỉ lệ lịch sử lấy số lần từng vắng chia cho số lượt từng đặt cộng một. Giữ cả hai số đếm gốc. Bản tham chiếu dùng hồi quy logistic với alpha bằng một và ngưỡng 0,5. Nếu đổi đặc trưng hoặc ngưỡng, kiểm lại số phiếu được đánh dấu và số lượt vắng bỏ sót.

## Môi trường đối chiếu

Python 3.13, NumPy 2.5.5, pandas 3.1.2, scikit-learn 1.10.0. Khi đổi phiên bản, kiểm lại các số đã làm tròn và cách chia khoảng ở bài 10.6. Các bài dự án chỉ cung cấp yêu cầu, dữ liệu, gợi ý và số tham chiếu.
