# Link tài nguyên hỏng, rà 23/12/2026

Quét bằng `scripts/kiem-link-tai.mjs`: 269.346 link, đối chiếu danh sách tệp thật trên R2, link thiếu được HEAD lại.
Chạy lại: `npm run link:kiem -- --md ra.md`. Mọi link **tải về** (zip, sql, pdf…) và mọi video nay đều có tệp.

| Nhóm | Số link | Trạng thái |
|---|---|---|
| Gói lab khoá Đọc code cũ (`legacy-express`, `legacy-spring-api`) | 2 | đã đóng gói và đưa lên |
| Slide bài 0.8, 0.9 khoá AI Coding | 25 | đã dựng từ nguồn và đưa lên |
| Slide khoá Authentication, TypeScript | 62 | đã xếp lại lời giảng, mục 1 |
| Hình minh hoạ | 90 | đã gỡ thẻ ảnh; hình cần vẽ ở `docs/hinh-can-ve-2312.json` |

## 1. Phần giảng lệch bộ slide (đã sửa)

Tệp `giang/<bài>.mjs` có nhiều mục hơn số slide trong `scripts/slides-src/<bài>.mjs`, nên cuối bài hiện ô ảnh vỡ và lời giảng nằm dưới sai hình.

Đã xếp lại theo đúng tiêu đề từng slide ở 53 bài: 39 bài thừa mục, 8 bài đủ số mục mà lời vẫn lệch (Authentication 6.1, 7.1, Lab 6, 9, 10, 11, 12; TypeScript 12.3), 6 bài Networking thiếu một mục (4.4, 4.5, 5.2, 7.1, 7.2, 7.3). Mục không có slide thì gộp thành chữ dưới slide cùng ý; slide chưa có lời thì viết thêm VI và EN. `scripts/kiem-slide.test.mjs` nay so cả số trang lẫn tiêu đề.

## 2. Hình minh hoạ có link nhưng chưa từng được vẽ

Đã gỡ 90 thẻ ảnh ở 66 bài. Danh sách theo bài, vị trí và ý cần vẽ (VI, EN): `docs/hinh-can-ve-2312.json`.

## 3. Lỗi trong chính ảnh slide (chưa sửa)

- Khối mã trống: Authentication 7.5 slide 3, 9.5 slide 3.
- Hình ổ khoá đè lên tiêu đề bìa: Authentication 6.2, 6.4, 11.1, Lab 10.

Muốn sửa phải dựng lại bộ, đẩy lên đường mới `AUTH/v2` và khai trong `VER` của `content/courses/authentication/_slides.mjs`, rồi chạy `npm run slide:ke-khai`.
