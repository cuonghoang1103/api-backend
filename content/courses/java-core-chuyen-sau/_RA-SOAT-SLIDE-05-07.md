# Rà soát slide Java Core chương 5–7

Có 176 trang, mỗi trang có một đoạn giảng tiếng Anh và một đoạn tiếng Việt. Các bộ mới chưa được gắn vào khoá hoặc tải lên CDN.

## Đối chiếu bài chữ

Mỗi cột đánh số là số mục h3 của bài chữ. Các ô ghi số trang, tính bìa là trang 1. Mục 0 được lồng vào trang mở ví dụ thực hành. Dấu gạch ngang ở mục 9 của 5.2 và 7.1 là do hai bài đánh số đến mục 8. Không bỏ mục kỹ thuật nào.

| Bài | Trang | Hình khác nhau | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Thực hành |
|---|---:|---:|---|---|---|---|---|---|---|---|---|---|---|
| 5.1 | 21 | 8 | 3, 5 | 2–3 | 4 | 5–10, 12 | 11–12 | 13–15 | 16–17 | 18–19 | 17–18 | 20 | 21 |
| 5.2 | 22 | 8 | 3, 8 | 2–6 | 7–8 | 9–10 | 11–15 | 16–18 | 19–20 | 13–15, 20 | 21 | — | 22 |
| 5.3 | 24 | 9 | 2, 6 | 2–7 | 8 | 9–10 | 11 | 12–21 | 22 | 22 | 15–16, 20–21 | 23 | 24 |
| 6.1 | 20 | 8 | 2–3 | 2–6 | 7–8 | 9–12 | 13–14 | 15–16 | 17 | 18 | 14, 19 | 19 | 20 |
| 6.2 | 24 | 10 | 2–3 | 2–12 | 13–14 | 15 | 16–17 | 18–19 | 20–21 | 22 | 18, 22–23 | 23 | 24 |
| 7.1 | 23 | 9 | 2 | 2–3, 20 | 4–15 | 16–18 | 20–21 | 19 | 21 | 21, 23 | 22 | — | 23 |
| 7.2 | 20 | 8 | 3 | 2–3 | 4–7 | 10–12 | 8–9 | 13–16 | 16–17 | 18 | 17 | 19 | 20 |
| 7.3 | 22 | 8 | 2 | 4 | 2–3, 5 | 6–8 | 9–10 | 11–12 | 13–17 | 18–19 | 20 | 21 | 22 |

Mục tiêu được đặt ở bìa, thuật ngữ được giải thích khi xuất hiện, ý tổng kết nằm ở câu dưới hình và bài thực hành cuối. Cột hình đếm kiểu vẽ khác nhau, không cộng các bước của cùng hình, bảng chữ thông thường, cửa sổ lệnh, mã, bìa, câu đoán, phỏng vấn hay bài tập.

- **5.3** — Trang 2–5 theo con trỏ và giới hạn. Trang 12–15 đi quanh vòng chọn khoá. Trang 17–20 phóng to phần gửi chậm. Các vạch trong hàng gửi chỉ minh hoạ tiến độ, không phải tỉ lệ đo.
- **6.2** — Trang 4–6 lắp các nơi nhận từ phải sang trái. Trang 7–10 theo từng mã qua bộ lọc và tín hiệu dừng đi ngược sau A-3.
- **7.1** — Trang 4–15 nhóm theo việc xử lý văn bản, mô hình dữ liệu, duyệt danh sách, chờ HTTP, đo bộ nhớ và khởi động dịch vụ. Tên JDK trong danh sách ở trang 7–11 là dữ liệu của ví dụ chạy trên JDK 21.

## Những chỗ cần đối chiếu trong bài chữ

Giữ nguyên các tệp s05, s06 và s07. Các dòng dưới đây chỉ vị trí ở bản tiếng Anh trong tệp nguồn.

- **5.3, s05 dòng 4215, 4885, 4951, 5097** — Phần chuẩn bị hướng dẫn chạy trực tiếp, nhưng đoạn 04 chỉ chú thích việc main làm, 05 lược vòng chọn và máy khách, 06 lược phần gọi thử. Ba đoạn trích thiếu main. Muốn lặp lại số đo phải có chương trình đầy đủ.
- **5.3, s05 dòng 4822 và 4865** — Nhánh chép tệp thoát khi transferTo trả 0 mà chưa xác nhận đã đủ byte. Nhánh TCP cộng 0 rồi có thể lặp mãi. Cần phân biệt chưa tiến thêm với đã hoàn tất. Trang 11 nhắc xử lý riêng trường hợp này.
- **5.3, s05 dòng 4926** — Bài gom keys() và selectedKeys() vào cùng một nhận định về an toàn luồng. Với JDK 21, tập khoá đăng ký cho phép truy cập đồng thời, còn tập đã chọn cần được phối hợp khi có nhiều luồng. Không nên suy ra mọi thao tác register đều phải chờ select kết thúc.
- **7.1, s07 dòng 503** — Câu nói mọi lớp dịch với --enable-preview đều mang dấu 65.65535 quá rộng. Cờ cho phép dùng tính năng preview. Cần xét lớp có phụ thuộc tính năng preview hay không. Trang 16–17 chỉ kết luận cho PreviewStructured trong ví dụ.
- **7.2, s07 dòng 1472–1499** — Ví dụ có bản khai mô-đun và Main nhưng thiếu mã của các lớp như CacheClient, CacheStore và InMemoryStore. Chép riêng các khối đó chưa đủ để dựng ứng dụng.
- **7.3, s07 dòng 3184–3217** — Ví dụ đóng gói gọi MrJarMain và biên dịch cả bản 17. Phần trích chỉ cho thấy HexEncoder bản gốc và bản 21. Cần thêm nguồn còn thiếu để tái lập lệnh đóng gói.

## Kiểm tra tại máy

- Node v26.8.1, `node --check` trên 25 tệp MJS mới đều đạt. Nạp cả tám bộ, đối chiếu số trang, số đoạn EN và VI, thứ tự tiêu đề, ba lựa chọn và đáp án ở trang kế. Đối chiếu chuỗi lệnh và phần kết quả trích trong từng trang terminal với bài chữ.
- Dùng `beRong` kiểm bề rộng và giao nhau của chữ. Sharp dựng SVG 1920 × 1080. Đã xem từng trang trên các bảng ảnh và mở lại nhóm trang sau chỉnh sửa. Nội dung tiếng Anh 24–45 từ mỗi trang, không tính logo và khung điều hướng. Lời Việt 60–78 từ. Cỡ chữ nhỏ nhất 38 px, tiêu đề và kết luận từ 44 px.
- `node --test scripts/kiem-slide.test.mjs` trước và sau đều đạt 4/5. Ca kiểm ảnh toàn kho dừng khi nạp khoá FER202 do thiếu `content/academy/fer202/noiSpring-ma.mjs`. Ca đối chiếu tiêu đề đạt. Không sửa test.
- Chưa kiểm trên Chrome hay CDN. Kết quả Java được trích từ bài chữ, không chạy lại các chương trình Java hoặc xác minh các mốc phát hành qua mạng.
