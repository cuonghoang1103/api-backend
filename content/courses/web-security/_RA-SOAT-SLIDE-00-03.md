# Bảo mật web · Mục 0 và Chương 1–3 · Vòng 2

14 bộ, 274 trang và 274 cặp lời giảng EN/VI. Bỏ 0.8 và 0.9 theo phạm vi đợt này. Tên bộ cũng là tên tệp trong `scripts/slides-src/`, `scripts/slides-src/_aic-cam/bai/` và `content/courses/web-security/giang/`.

## Bảng rà từng bài

Cột **Mã** đếm trang có trích đoạn mã, yêu cầu, phản hồi hoặc đầu ra từ bài chữ. Chưa tính 12 trang tổng kết lệnh kiểm. **Đoán** và **Trước/sau** là số trang trong bộ. Mỗi câu đoán có ba lựa chọn và trang kế tiếp giải thích phương án dễ nhầm.

| Bộ | Trang = cặp EN/VI | Mã | Đoán | Trước/sau | Dữ liệu và các mục kỹ thuật | Kiểm hồi quy cục bộ |
|---|---:|---:|---:|---|---|---|
| sec-00-1 | 19 | 8 | 5 | 9, 15 | Juice Shop cổng 3000 và cấu hình Docker 2–9, địa chỉ được phép, WebGoat và Spring 10–12, tìm Apple và chặn trang cấu hình 13–15, dọn lab 18–19 | 4/4 |
| sec-00-2 | 18 | 8 | 6 | 10, 14 | Lịch 101, người duyệt và ranh giới tin cậy 2–7, sáu nhóm STRIDE từ xác minh người dùng đến cấp quyền 8–14, người phụ trách từng phép thử 15–18 | 6/6 |
| sec-01-1 | 20 | 10 | 6 | 10, 14 | Nối email vào SQL, câu SQLite nhận và hàng admin 2–5, gắn hai giá trị 6–11, tìm Lab và chọn cột 12–15, Prisma và Java 16–17, hồi quy 18–20 | 3/3 |
| sec-01-2 | 20 | 8 | 7 | 11, 14 | Mật khẩu kiểu đối tượng, bộ lọc MongoDB và tham số địa chỉ 2–11, mã chủ lịch trong SQL 12–14, Express, Prisma, Java và quan hệ lồng 15–17 | 4/4 |
| sec-01-3 | 18 | 7 | 10 | 8 | Tệp b301.txt, chuỗi lệnh và đối số 2–5, grep đọc tuỳ chọn 6–9, đường dẫn cùng tiền tố, liên kết và thời điểm mở 10–14, Java và quyền đọc 15–18 | 4/4 |
| sec-01-4 | 20 | 8 | 6 | 9, 11 | Tên Liam O’Brien, chuẩn hoá và giới hạn 2–9, giờ đặt phòng 10–11, HTML và CSV 12–14, tài khoản báo cáo và quyền ghi 15–18 | 4/4 |
| sec-02-1 | 21 | 8 | 7 | 13 | Bình luận lưu ở B301 và cây DOM 2–8, phản chiếu và thông báo từ địa chỉ 9–13, liên kết, HttpOnly, dữ liệu nhúng và Java 14–17, kiểm ba đường hiển thị 18–21 | 5/5 |
| sec-02-2 | 19 | 7 | 7 | 6 | Hai thẻ hồ sơ React, HTML thô và chữ 2–8, ref và props 9–12, liên kết, Next.js, JSON-LD, Spring và rà thành phần 13–19 | Lỗi nạp tệp 04, đã kiểm riêng |
| sec-02-3 | 19 | 5 | 8 | 11 | Liên kết B301 trong Markdown, cây, thẻ và thuộc tính 2–9, thứ tự làm sạch, đích, trùng tên và đọc lại cây 10–14, Java và thư viện 15–16, kiểm bản xem trước 17–19 | 6/6 |
| sec-02-4 | 19 | 6 | 10 | 12 | Nút đặt phòng, header và báo cáo 2–5, quy tắc cho phép, nonce và chặn thực thi 6–12, strict-dynamic, hash và Trusted Types 13–15, Next.js, Express, Spring và Nginx 16–19 | Lỗi nạp tệp 04, đã kiểm riêng |
| sec-03-1 | 20 | 8 | 7 | 11 | IDOR/BOLA với An, Bình và hai lịch 101–102 2–9, điều kiện chủ, 404 và ghi dữ liệu 10–13, tệp, tổ chức và xoá theo lô 14–17, hai cách triển khai và kiểm quyền 18–20 | 5/5 |
| sec-03-2 | 20 | 7 | 10 | 7, 14 | Xoá Lab-B301, RBAC và 401/403 2–9, thiếu quy tắc và phiên cũ 10–14, ABAC theo khoa, nguồn vai trò, Express và Spring 15–17 | 6/6 |
| sec-03-3 | 21 | 7 | 7 | 11 | Hạn mức 500 giờ, đăng ký và sửa hồ sơ 2–12, duyệt lịch, cập nhật lồng, kiểu và sao chép thuộc tính 13–16, DTO và trường trả về 17–19 | 6/6 |
| sec-03-4 | 20 | 7 | 5 | 10 | Bốn ca thành công bỏ sót lỗi 2–6, kết quả độc lập và ma trận quyền 7–12, dữ liệu sau từ chối, độ phủ tuyến, phiên cũ và lô hỗn hợp 13–16, tích hợp liên tục 17–20 | 39/39 và 5/5 |
| **Tổng** | **274** | **104** | | | **14 thứ tự bố cục khác nhau** | **97 ca đạt trong 13 lượt, 2 lượt lỗi nạp** |

## Hai bài làm trước

Đối chiếu 1.1 và 3.1 với `jvc-05-1` và `jvc-03-3` trước khi áp dụng cho 12 bài còn lại. Giữ một giá trị cụ thể qua nhiều trang, đánh dấu phần máy đọc và cho xem kết quả trước khi kết luận.

- **1.1** Trang 3 đánh dấu phép nối, trang 4 in câu SQL đầy đủ của lần thử với `hash_wrong`, trang 5 là phản hồi của lượt khác. Trang 8–9 đặt hai dấu hỏi cạnh lời gọi `get`. Trang 10 so cùng ca bị lỗi từ 200 về 401, rồi trang 11 xác nhận tài khoản hợp lệ vẫn vào được.
- **3.1** Từ thẻ phòng của An lần tới hai dòng SQLite. Trang 5 chỉ có mã lịch, trang 10 có thêm mã chủ. Trang 11 so 200 với 404, trang 12 đối chiếu lịch 102 với lịch không tồn tại 999. Chỉ trích các trường cần đọc, bỏ mã riêng tư của chủ lịch.

## Kết quả kiểm

- `node --test scripts/kiem-slide-sec.test.mjs` trước sửa đạt 15/15, sau sửa đạt 17/17. Giữ 15 phép cũ. Phép mới thứ nhất yêu cầu ít nhất bốn trang mã, có đoạn gốc, bản sửa và kết quả trước/sau. Đối chiếu 278 dòng trích khác rỗng với khối mã hoặc đầu ra trong đúng bài EN sau khi giải mã HTML và bỏ khoảng trắng hai đầu. Mỗi dòng có thể là một phần của dòng gốc. Phép còn lại kiểm thứ tự bố cục, giới hạn hai lần mỗi kiểu trong một bộ, logo, đường dẫn và chữ Pending.
- Đủ tên của 12 chương 0–11. Kiểm cả bìa, chân trang, ảnh `SEC/v1/<bộ>/<số trang>.webp`, tiêu đề và lời giảng. Không thấy `undefined`, `NaN` hoặc `[object` trong HTML. Chưa nối `giang/index.mjs` hay tải ảnh.
- `node --test scripts/kiem-slide.test.mjs` trước và sau đều đạt 4/5. Phép kiểm ảnh toàn kho dừng với `ERR_MODULE_NOT_FOUND` ở `content/academy/fer202/noiSpring-ma.mjs`. Phép đối chiếu lời giảng và tiêu đề đạt.
- Node v26.8.1. `node --check` trên các mô-đun SEC và `git diff --check` đạt. Đo dòng SVG bằng `beRong` không thấy chữ chồng hoặc vượt mép. Nội dung 20–45 từ mỗi trang, không tính nhận diện và chân trang. Mã từ 30 px, nhiều nhất 8 dòng sau ngắt. Chữ phụ từ 34 px, tiêu đề từ 44 px. Lời Việt 60–82 từ.
- Sharp dựng SVG ở 1920 × 1080. Đã mở đủ 274 ảnh trên bảng thu nhỏ và xem lại các trang đã chỉnh. Chưa xác nhận bằng Chrome.
- Trích chương trình từ bài chữ vào thư mục tạm trong cây làm việc. Chạy `node <tệp>` và `node --test <tệp>` tại thư mục ví dụ, rút gọn tiền tố đường dẫn trên lệnh của bài. Riêng 1.3 chỉ chạy phần đếm bình thường, kiểm tên báo cáo, tìm chữ và bốn ca hồi quy bằng `node --input-type=module`. Không chạy toàn bộ ví dụ lệnh và tệp 03. Chuỗi phiên bản grep phụ thuộc máy. Tệp trình diễn có ba dòng, tệp trong bộ thử có hai.
- Chỉ kiểm các ví dụ Node cục bộ. Không khởi chạy Docker, React, Spring hay Nginx thật. Trang 13 bài 2.1 dùng hai chuỗi thông báo khác nhau theo bài chữ. Trang 11 bài 3.3 đối chiếu cùng hai trường bị cấm, tên hiển thị của hai lượt khác nhau. Bài 3.1 xoá phần được phép, còn 3.4 từ chối cả lô. Tệp 02 bài 3.4 có 36 ca con và 3 ca cấp trên, tệp 03 có thêm 5 ca.

## Những chỗ cần đối chiếu trong bài chữ

Giữ nguyên các tệp bài đọc. Với 2.2 và 2.4 chỉ xác nhận được giới hạn của bản trích trong bài.

| Bài và tệp | Bằng chứng và cách xử lý |
|---|---|
| 0.1 · `s00-security-as-a-developer-skill.mjs` | Tiêu chí EN/VI dòng 2723 và 3416 ghi 5 ca. Đầu ra mẫu dòng 2657 và 3350 ghi 4. Chạy `node --test 04-test-phong-lab.mjs` được 4 đạt, 0 lỗi. Trang 16 ghi 4. Sáu quy tắc ở trang 9 thuộc bước kiểm cấu hình. |
| 2.2 · `s02-cross-site-scripting-xss.mjs` | Tệp 04 dòng 2018 và 2697 chỉ có một khai báo kiểm thử, kết quả mẫu ghi 7. `node --test 04-test-hoi-quy-react-xss.mjs` dừng vì tệp 02 thiếu export `createMockDomNode`. Tệp này cũng thiếu `el` và `renderToHtml`. Trang 6 dùng đầu ra của tệp 01. Kiểm riêng `setRefTextSafely` và `pickCardProps` của tệp 02 với Room B301, nhận đúng văn bản và hai trường title, data-room. |
| 2.4 · `s02-cross-site-scripting-xss.mjs` | Tệp 04 dòng 5252 và 6102 ghi rõ là trích đoạn, có 2 ca trong khi mẫu ghi 6. `node --test 04-test-hoi-quy-csp.mjs` dừng vì tệp 03 thiếu export `normalizeCspReports`. Trang 8–9 dùng hàm tạo nonce và chỉ thị trong tệp 02. Dùng `evaluateCsp` kiểm riêng cùng sự kiện inline-handler. Chính sách yếu cho phép, chính sách do `buildStrictNonceCsp` tạo chặn như trang 12. |
