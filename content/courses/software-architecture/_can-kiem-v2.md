# Chương 9 · Các điểm cần kiểm lại

- 9.1 và 9.2 dùng Java 21.0.9 để mô phỏng sự cố sau khi ghi xong tệp. Hai ví dụ chạy tuần tự. Nếu dùng để dạy về mất điện hoặc ghi đồng thời, cần thí nghiệm riêng.
- 9.2 dùng cách phân loại của Richardson theo khung khoá. Kiểm lại nguồn gốc thuật ngữ khi bổ sung tài liệu tham khảo. Quy tắc huỷ và thời điểm chốt của WF-301 là giả định riêng của tình huống này.
- 9.3 dùng API node:sqlite. Đã chạy với Node 26.8.1. Người duyệt đã xác nhận kết quả khớp trên Node 22.23.3. Chưa kiểm tra trên Windows.
- 9.3 dùng đoạn minh hoạ Spring Boot. Cần kiểm tra cách đăng ký giao dịch, cấu hình nguồn dữ liệu và cách tạo mã sự kiện trong dự án cụ thể. Các chi tiết PostgreSQL, Debezium và Spring Modulith lấy từ danh sách sự thật ngày 02/01/2027.
- 9.4 dùng dữ liệu giả định. Mốc 6 giây là tình huống mở bài. Cần đo truy vấn, kiểm tra chỉ mục và cách chuyển bảng đọc trên dữ liệu thật trước khi áp dụng.
- 9.5 chỉ minh hoạ cách tính trạng thái của một đơn. Khi chọn Axon hoặc EventStoreDB, cần kiểm tra cách ghi theo phiên bản và cách xử lý dữ liệu cần xoá trên hệ thống cụ thể. Quy định lưu giữ và xoá phụ thuộc yêu cầu của dự án.
- 9.6 dùng bộ phát lại tự viết, chưa chạy Temporal hoặc Camunda. Chi tiết về giới hạn, phiên bản và giấy phép lấy từ danh sách ngày 02/01/2027. Cần kiểm tra điều kiện của môi trường triển khai trước khi chọn.
- Hình dùng SVG trong thẻ img theo mẫu hinhToan. Đã dựng và xem từng bản EN và VI bằng Sharp ở 360 px. Cần xem trên trang học ở màn hình 390 px để kiểm tra phần đệm, phông chữ và bộ lọc HTML.
