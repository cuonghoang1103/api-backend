# Chương 9 · Các điểm cần kiểm lại

- 9.1 và 9.2 dùng Java 21.0.9 để mô phỏng sự cố sau khi ghi xong tệp. Hai ví dụ chạy tuần tự. Nếu dùng để dạy về mất điện hoặc ghi đồng thời, cần thí nghiệm riêng.
- 9.2 dùng cách phân loại của Richardson theo khung khoá. Kiểm lại nguồn gốc thuật ngữ khi bổ sung tài liệu tham khảo. Quy tắc huỷ và thời điểm chốt của WF-301 là giả định riêng của tình huống này.
- 9.3 dùng API node:sqlite. Đã chạy với Node 26.8.1. Người duyệt đã xác nhận kết quả khớp trên Node 22.23.3. Chưa kiểm tra trên Windows.
- 9.3 dùng đoạn minh hoạ Spring Boot. Cần kiểm tra cách đăng ký giao dịch, cấu hình nguồn dữ liệu và cách tạo mã sự kiện trong dự án cụ thể. Các chi tiết PostgreSQL, Debezium và Spring Modulith lấy từ danh sách sự thật ngày 02/01/2027.
- 9.4 dùng dữ liệu giả định. Mốc 6 giây là tình huống mở bài. Cần đo truy vấn, kiểm tra chỉ mục và cách chuyển bảng đọc trên dữ liệu thật trước khi áp dụng.
- 9.5 chỉ minh hoạ cách tính trạng thái của một đơn. Khi chọn Axon hoặc EventStoreDB, cần kiểm tra cách ghi theo phiên bản và cách xử lý dữ liệu cần xoá trên hệ thống cụ thể. Quy định lưu giữ và xoá phụ thuộc yêu cầu của dự án.
- 9.6 dùng bộ phát lại tự viết, chưa chạy Temporal hoặc Camunda. Chi tiết về giới hạn, phiên bản và giấy phép lấy từ danh sách ngày 02/01/2027. Cần kiểm tra điều kiện của môi trường triển khai trước khi chọn.
- Hình dùng SVG trong thẻ img theo mẫu hinhToan. Đã dựng và xem từng bản EN và VI bằng Sharp ở 360 px. Cần xem trên trang học ở màn hình 390 px để kiểm tra phần đệm, phông chữ và bộ lọc HTML.

# Chương 10–11 · Các điểm cần kiểm lại

- 10.1 đo thời gian thật bằng đồng hồ Java với 3 lần chờ mô phỏng. Tỷ lệ thành công là giả định độc lập để tập tính. Cần đo lại trên đường gọi thật và kiểm tra lỗi chung. Các biểu thức NumPy ở 10.1 và 11.4 chỉ minh hoạ, chưa chạy vì môi trường thiếu NumPy.
- 10.2–10.4 dùng mô hình cục bộ để minh hoạ cách trình bày, đếm lượt gọi và chọn đường đọc. Kiểm tra lại phiên bản cũ mới cùng dữ liệu, quyền đọc và cách xử lý khi dịch vụ chậm trước khi triển khai.
- 10.4 lấy mốc Fowler 2004 từ khung khoá. 10.5 dùng thông tin Pact do người giao cung cấp ngày 02/01/2027. Đoạn Pact chỉ minh hoạ. Kiểm tra cấu hình kiểm tương tác với dự án Spring cụ thể.
- 11.1 trình bày ATAM theo 9 bước ở mức nguyên tắc. 11.2 là buổi rút gọn do nhóm tổ chức. Chép mẫu sang ghi chú của nhóm để điền.
- 11.3 kiểm import trong mã nguồn bằng Java 21. Kiểm tra quy tắc trên lớp đã biên dịch và cấu hình chạy trong CI của dự án nếu cần. Đoạn ArchUnit chỉ minh hoạ.
- 11.4 dùng bảng thời gian giả định để minh hoạ phép tính. Chỉ lấy công phát sinh và tần suất sửa có ghi nhận của nhóm khi chọn việc thực tế. 11.5 là đề luyện, mọi ràng buộc thuộc tình huống hư cấu.

# Chương 12–14 · Các điểm cần kiểm lại

- 12.1 dùng mô tả Team Topologies và mốc bản thứ hai theo danh sách người giao. 12.2–12.5 dùng tình huống giả định cho nhóm 5 người. Kiểm quyền quyết định và yêu cầu thực tế trước khi dùng mẫu tin nhắn.
- 13.1–13.2 dùng thông tin ngày 02/01/2027 do người giao cung cấp. Xem lại trang chính thức trước khi đăng ký. Số câu thi CPSA-F chưa xác nhận.
- 13.3–13.4 dùng dữ liệu ví dụ cho phỏng vấn. Kiểm lại vai trò và kết quả thật trước khi kể về một dự án.
- 14.1–14.5 là đề bài. Mã Java chỉ minh hoạ ở miền thư viện. Kiểm các phiên bản, lệnh chạy, quy tắc ArchUnit, CI và cách dựng sơ đồ trong kho của nhóm thực hiện. Đồng bộ Spring Modulith 2.x với Spring Boot 4 nếu nhóm chọn dùng.
- Cần đối chiếu liên kết Academy trên bản dữ liệu có đủ khoá SWD392 và STM301. Bản repo này thiếu nội dung đích. Các liên kết ngoài chưa được kiểm qua mạng.

# Chương 0 và 3–8 · Ghi nhận khi thêm hình

## Số tiền trong ví dụ

- Bài 7.1, `s07-tactical-domain-driven-design.mjs`, mục 3 ghi “33.333,33 × 3 = 99.999,99 — bốc hơi mất 1 đồng!” và bản Anh ghi “33,333.33 × 3 = 99,999.99 — 1 đồng vanishes into thin air!” Chênh lệch ở phép tính này là 0,01 đồng. Khi lấy phần nguyên 33.333 đồng cho mỗi người thì tổng là 99.999 đồng, còn dư đúng 1 đồng để chia như ví dụ `Money.allocate(3)`.

## Lệnh thực hành trong bản làm việc hiện tại

- Bài Bắt đầu tại đây (1/2), `s00-why-software-architecture-is-its-own-dis.mjs`, ghi “Mở terminal tại thư mục làm việc và chạy `node chay/swarch-0-8-bat-dau-tai-day/01-compare-change-cost.ts`.” Lệnh này trả `MODULE_NOT_FOUND` trên Node 26.8.1. Cả 34 bài lý thuyết vừa rà đều có lệnh chạy từ `chay/swarch-…` nhưng bản làm việc thiếu thư mục `chay/`. Cần kiểm tra gói mã đi kèm khi phát cho người học. Chưa xác định lỗi trong mã demo.

## Mốc giới thiệu bài học

Các trích đoạn dưới đây dùng “đang biên soạn” hoặc “sắp ra mắt” cho bài đã có nội dung trong `content/courses/`. Cần đối chiếu lịch mở trên web trước khi sửa.

- 0.2, `s00-why-software-architecture-is-its-own-dis.mjs` — “Ở khoá Apache Kafka (đang biên soạn)” và “Mở System Design (đang biên soạn)”.
- 3.2 và 3.4, `s03-monolithic-architecture-styles.mjs` — “bài sắp ra mắt System Design 12.3”, “bài sắp ra mắt Data Engineering 3.1 — ETL và ELT”, “bài sắp ra mắt Kafka 8.1 — Kafka Streams”.
- 4.1, 4.3, 4.4 và 4.5, `s04-distributed-architecture-styles-and-choo.mjs` — “bài sắp ra mắt API Gateway 0.1”, “bài sắp ra mắt System Design 12.3”, “các bài sắp ra mắt Kafka 4.4 và Background Jobs 6.3”, “bài sắp ra mắt Kafka 0.1”, “Chương 4 sắp ra mắt của khoá Cloud Architecture”, “các bài sắp ra mắt Cloud Architecture 4.1, Cloud Architecture 4.5”.
- 8.1, 8.2, 8.3 và 8.5, `s08-event-driven-architecture-in-depth.mjs` — “khoá sắp ra mắt Kafka · Bài 8.4”, “Cloud Architecture · Bài 4.3 (sắp ra mắt)”, “Background Jobs · Bài 6.4 (sắp ra mắt)”, “Kafka 5.3 — JSON, Avro, Protobuf và Schema Registry — sắp ra mắt”, “khoá sắp ra mắt Data Engineering · Bài 8.3”, “Kafka 4.1 và Kafka 4.3 sắp ra mắt”.
