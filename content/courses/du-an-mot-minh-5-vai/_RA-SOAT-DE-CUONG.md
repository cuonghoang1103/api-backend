# Rà soát SWP391 · 02/01/2027

## Video cần đối chiếu

Danh sách dựa trên các bài từng chứa cách chấm cũ và tệp khai báo video. Tệp chỉ có đường dẫn. Cần nghe lại trước khi kết luận video còn nói những ý này.

| Slug | Ý cần kiểm tra |
|---|---|
| dm5-0-1-bat-dau-1 | Quy đổi màn hình và mức chất lượng ra điểm. |
| dm5-0-3-ban-do-labflow | Bản đồ màn hình, trần từng vòng và mức chất lượng. |
| dm5-0-lab | Hỏi trần điểm cũ khi khởi động. |
| dm5-0-quiz | Đáp án về trần điểm và mức chất lượng. |
| dm5-1-1-leader-pm | Báo cáo tiến độ theo mức L2 và điểm dòng mã. |
| dm5-1-3-dev-be-fe-mien-doc | Tính điểm cá nhân theo màn hình. |
| dm5-1-4-qa-tester | Gắn mức L2 và lỗi lọt sau khi nộp với điểm. |
| dm5-1-6-raci-lich-tuan | Mục tiêu tuần theo L1/L2. |
| dm5-1-quiz | Lý do chia theo chức năng gắn với điểm dòng mã. |
| dm5-2-2-wbs-ct-work | Quy đổi thẻ WBS ra điểm. |
| dm5-2-3-uoc-luong-lich | Lấy L2 cho 46 yêu cầu làm mốc nộp. |
| dm5-2-5-truyen-thong-quan-tri | Báo trễ theo trần cũ và mức L2. |
| dm5-2-lab | Chốt phạm vi theo trần và điểm cũ. |
| dm5-2-quiz | Câu tính 120 điểm cho màn vừa và hệ số chất lượng. |
| dm5-3-2-nhip-tuan-weekly-report | Khẳng định tự động trừ điểm khi lỗi lọt. |
| dm5-3-3-bao-cao-rag-dashboard | Đo năng suất bằng số dòng mã và gắn với điểm. |
| dm5-3-4-xu-ly-tre-escalation | Cắt phạm vi để giữ trần và mức chất lượng. |
| dm5-3-5-quan-ly-thay-doi-cr | Đánh giá thay đổi theo số dòng được tính điểm. |
| dm5-3-lab | Chốt tuần theo mức L2 và điểm quy đổi. |
| dm5-3-quiz | Gắn tiến độ nội bộ với thang điểm cũ. |
| dm5-4-1-khoi-goi-yeu-cau | Câu hỏi xin duyệt trần điểm. |
| dm5-4-7-review-cheo-yeu-cau | Điều kiện sẵn sàng dựa trên trần cũ. |
| dm5-4-quiz | Gắn danh sách nhánh lỗi với L2. |
| dm5-6-quiz | Phương án nhiễu về tăng điểm theo dòng mã. |
| dm5-7-1-sprint-planning | Lập kế hoạch theo trần từng vòng. |
| dm5-7-2-mot-req-qua-5-vai | Quy đổi số dòng sau khi gộp PR. |
| dm5-7-4-demo-review-giang-vien | Demo chứng minh L2/L3. |
| dm5-8-1-uu-tien-luong-loi-rui-ro | Lấy L2 làm đích kiểm thử. |
| dm5-9-1-test-plan-chien-luoc | Nhân độ phức tạp với hệ số chất lượng. |
| dm5-10-1-code-freeze | Khoá mã theo L1/L2/L3. |
| dm5-10-lab | Minh chứng đạt L2. |
| dm5-10-quiz | Phương án phát hành theo L1/L2/L3. |
| dm5-11-3-hoi-dong-5-vai | Mô tả demo theo điểm dòng mã. |
| dm5-11-4-rubric-tong-duyet | Điểm sàn 5/10 và nhóm tiêu chí làm việc nhóm cũ. |
| dm5-11-quiz | Thứ tự trọng số cũ. |
| dm5-12-1-sang-doi-that | Đưa L2 vào điều kiện hoàn thành. |
| dm5-12-3-doi-de-tai-tmdt | Áp trần và mức L2 vào đề tài khác. |
| dm5-12-5-bo-cong-cu-mang-theo | Đưa L2 vào bảng kiểm. |
| dm5-12-lab | Chốt phạm vi theo trần cũ. |
| dm5-12-de-cuoi | Nhắc L2 trong tình huống đổi phạm vi. |

## Mã dùng cho slide

Đối chiếu bài 4.2–4.6 và 5.4. Các mã dưới đây áp dụng cho LabFlow.

| Mã | Nghĩa |
|---|---|
| UC-12 / S22 | Tạo lượt đặt. 9A xếp thư báo chờ duyệt, bước 10 gửi, bước 11 hiện SM-11. 8E1 hoàn tác lần ghi trượt, ca đã có người đặt. Quay về 4A.1 để chọn ca khác hoặc vào hàng chờ. |
| UC-14 / S24 | Huỷ lượt đặt theo BR-07. Ca 10:00 cho huỷ lúc 08:00. Lúc 08:01 trả 422 và SM-13. |
| UC-15 | Vào hàng chờ khi ca đã kín. |
| UC-20 / S25 | Duyệt yêu cầu đặt. |
| UC-28 / N1 | Tác vụ đánh dấu vắng mặt. |
| UC-40 | Trợ lý tra cứu bản mở rộng. |
| SM-01 | Danh sách rỗng. |
| SM-10 | Đã xác nhận lượt đặt. |
| SM-11 | Đã gửi yêu cầu để duyệt, chưa xác nhận. |
| SM-12 | Ca trùng. Chọn ca khác hoặc vào hàng chờ. |
| SM-13 | Huỷ khi còn dưới 2 giờ. |
| SM-17 | Tài nguyên không còn sẵn sàng khi duyệt. |
| SM-18 | Xung đột phiên bản khi duyệt. |
| SM-20 | Thiếu ngày. |
| SM-21 | Ngày ngoài khoảng hôm nay đến 14 ngày sau. Ngày thứ 15 trả 422. |
| SM-22 | Ngoài giờ mở cửa. |
| SM-23 | Thời lượng sai. |
| SM-26 | Mục đích trống hoặc sai độ dài. |
| SM-28 | Số người ngoài khoảng 1 đến sức chứa. A102 có 24 chỗ. |
| SM-29 | Lý do từ chối trống hoặc sai độ dài. |
| SM-99 | Lỗi hệ thống ngoài dự kiến. |
| HTTP 200 | Đọc hoặc cập nhật thành công. |
| HTTP 201 | Tạo thành công. |
| HTTP 400 | Dữ liệu sai dạng hoặc thiếu trường bắt buộc. |
| HTTP 401 | Thiếu hoặc hết hạn xác thực. |
| HTTP 403 | Sai quyền hoặc không phải chủ. |
| HTTP 404 | Thiếu tài nguyên hoặc ẩn tài nguyên riêng tư. |
| HTTP 409 | Trùng ca, sai trạng thái hoặc xung đột phiên bản. |
| HTTP 422 | Vi phạm luật nghiệp vụ. |

## Việc chưa chốt

- Hỏi giảng viên bản đề cương, lịch lớp, mẫu nhật ký AI và cách nộp 4 báo cáo tuần ở mốc tuần 3. Xác nhận cách ghi đóng góp khi tự luyện 5 vai.
- Xác nhận biểu mẫu nộp và yêu cầu RTM. Bài 4.6 dùng trang tính bổ sung. Cột G cần SDS ở Coded và Tested. Cột K cần kiểm thử hệ thống ở Tested.
- Chốt cách hiển thị SM-11 khi giảng viên duyệt thay quản lý phòng. Kiểm lại các mã bổ sung SM-17, SM-18, SM-22, SM-23 và SM-28 với nhóm làm giao diện.
- Chốt thời gian chặn đóng trên bảng. Bài luyện gợi ý nghỉ 1 giờ cho việc nhỏ, qua đêm cho việc rủi ro. Ví dụ cấu hình 12 giờ cần kiểm riêng.
- Xác nhận mẫu hồ sơ của lớp nếu cần bảng luật nghiệp vụ song ngữ. Ví dụ trong bài 4.3 hiển thị tên và nội dung luật theo ngôn ngữ đang đọc.

## Vòng 3 · Đối chiếu 15 nhận xét

| Vị trí | Kết quả |
|---|---|
| 1 · 5.1–5.2 | Đã ghi rõ reservation sở hữu lượt đặt, chi tiết, nhật ký và outbox. Ghi cùng giao dịch, gửi thư sau commit. |
| 2 · 5.3 | Tách kiểm phiên bản khi duyệt. Kiểm chủ tài khoản, nội dung và trạng thái. Đang chạy thì chờ, cùng nội dung đã xong thì trả kết quả cũ, khác nội dung trả 409. Đồng bộ 4.2, 5.4–5.6 và 8.1. |
| 3 · 5.3 | Thêm ánh xạ booking_items, room_id, asset_id sang reservation_items, lab_id, equipment_id trước SQL. |
| 4 · 5.4 | Tách ngày mất tàu 23/09/1999 và tháng NASA công bố báo cáo giai đoạn 1 là 11/1999. Dùng mốc đã chốt, không tra mạng. |
| 5 · 5.4 | Thêm 200 cho lần gửi lại đã hoàn tất. Ghi rõ phần mô tả dữ liệu gửi đã rút gọn. |
| 6 · 5.3–5.6 | Không sửa mã hết hàng, vì ví dụ cửa hàng đã dùng OUT_OF_STOCK. Ghi rõ ShopFlow và LabFlow cạnh bảng. BR-10 là hàng chờ, lý do từ chối dùng BR-17 và SM-29. |
| 7 · 5.4, 5.6 | Giữ 2 biến thể. ShopFlow có bước CONFIRMED như 12.3. Mẫu đơn giản ở 5.6 đi thẳng từ PAID sang SHIPPED. |
| 8 · 5.5, 6.5 | Tách 4 ca trên form và màn dự phòng ở ErrorBoundary. Bảng kiểm màn hình chung ở chương 1 dùng 4 trạng thái khác, gồm cả khi có dữ liệu. |
| 9 · 5.7 | Đã có chú thích SEP490. Thêm dòng phân biệt ngay trước lịch W12–W17 với tuần 3, 8, 10 của SWP391. |
| 10 · 6.1 | Tách lỗi Git, kết quả lọc tên và quét nội dung. Sửa tương tự ở 6.6, 7.7, 8.6. |
| 11 · 6.2 | Tuần 8 cần ít nhất 8 commit mỗi người. Hỏi giảng viên đếm nhánh nào, giữ PR, mã commit và tác giả thật. |
| 12 · 6.2–6.3 | Mở PR khi main đã khoá, chọn job bắt buộc sau lượt chạy đầu. Đồng bộ 6.6. |
| 13 · 6.4 | Thêm backend, frontend vào profile full. Đợi backend báo sẵn sàng sau Flyway. |
| 14 · 6.4 | Cảnh báo xoá volume trước lệnh. Bật ON_ERROR_STOP, so các dòng theo khoá. Ví dụ kiểm users, cần lặp cho mọi bảng đã nạp. |
| 15 · 6.5 | 5 + 10 + 10 + 10 + 5–10 = 40–45 phút. Quy ước nội bộ 300 dòng thay đổi mỗi PR. Ngưỡng cảnh báo CT Work cấu hình riêng. |

## Rà thêm và kiểm thử

- Chương 10. Tách thời gian mẫu và đỉnh đo được, p95 cần nhiều lần chạy. Lab 10.6 có 65 + 70 = 135 phút làm việc.
- Chương 11. Bài tập 15 phút nằm trong buổi bảo vệ 60 phút mỗi nhóm. Kịch bản SEP490 cộng đúng 5 phút 45 giây.
- Chương 12. Quét lịch sử và email qua mọi ref. Bài 12.6 tính thiếu 1 thẻ theo 1,25/3 điểm, chỉ làm tròn khi hiển thị. Đề 12.7 cộng đúng 120 phút và 100 điểm.
- Kiểm cú pháp 22 khối Bash bằng bash -n, đọc 3 mẫu YAML bằng Ruby, biên dịch OrderStatus bằng javac. Mô phỏng Git lỗi, có và không có đường dẫn khớp. Mô phỏng nạp mẫu lỗi, rỗng, khác và giống nhau.
- Chưa chạy Docker, Flyway, PostgreSQL, API, GitHub Actions, Gitleaks hay ArchUnit trên dự án thật. Không thực hiện lệnh xoá volume hay quét bí mật kho thật. Chưa xác nhận phiên bản công cụ từ bên ngoài.
- Đối chiếu HEAD giữ nguyên slug, mã và đáp án 149 câu quiz. Mô tả chương giữ nguyên. Kiểm nội dung 100 bài, 0 lỗi.
