# Link tài nguyên hỏng, rà 23/12/2026

Quét bằng `scripts/kiem-link-tai.mjs`: 269.346 link, đối chiếu danh sách tệp thật trên R2, link thiếu được HEAD lại.
Chạy lại: `npm run link:kiem -- --md ra.md`. Mọi link **tải về** (zip, sql, pdf…) và mọi video nay đều có tệp. Phần còn lại là ảnh trong bài.

| Nhóm | Số link | Trạng thái |
|---|---|---|
| Gói lab khoá Đọc code cũ (`legacy-express`, `legacy-spring-api`) | 2 | đã đóng gói và đưa lên |
| Slide bài 0.8, 0.9 khoá AI Coding | 25 | đã dựng từ nguồn và đưa lên |
| Slide khoá Authentication, TypeScript | 62 | đang xếp lại lời giảng theo đợt, mục 1 |
| Hình minh hoạ | 90 | đã gỡ thẻ ảnh; hình cần vẽ ở `docs/hinh-can-ve-2312.json` |

## 1. Phần giảng dài hơn bộ slide

Bộ slide chưa bao giờ có các trang này: tệp `giang/<bài>.mjs` có nhiều mục hơn số slide trong `scripts/slides-src/<bài>.mjs`. Bài hiện ô ảnh vỡ ở cuối. Ở hai bài mở ra xem (Auth 7.5, 9.2), lời giảng còn **lệch với hình**: slide 9 của 7.5 là "Summary" mà lời bên dưới nói về "Migrating off passwords".

Cách sửa: xếp lại lời giảng theo đúng tiêu đề từng slide, mục không có slide thì gộp vào slide gần nghĩa nhất. Không cần vẽ thêm ảnh. Phải đọc từng bài.

| Khoá | Bài | Slide thiếu |
|---|---|---|
| authentication | `auth-6-2-xac-minh-email` | 11 |
| authentication | `auth-6-3-dat-lai-mat-khau` | 11 |
| authentication | `auth-6-4-do-tai-khoan` | 11 |
| authentication | `auth-6-5-doi-email-va-xoa` | 10, 11 |
| authentication | `auth-7-2-totp` | 11 |
| authentication | `auth-7-3-dang-ky-va-khoi-phuc` | 10, 11 |
| authentication | `auth-7-4-passkey` | 11 |
| authentication | `auth-7-5-trien-khai-passkey` | 10, 11 |
| authentication | `auth-8-1-oauth-la-gi` | 10 |
| authentication | `auth-8-2-luong-code-pkce` | 10 |
| authentication | `auth-8-3-state-nonce-redirect` | 9, 10 |
| authentication | `auth-8-4-id-token` | 9, 10 |
| authentication | `auth-8-5-lam-client-that` | 9, 10 |
| authentication | `auth-9-1-phan-quyen-la-gi` | 10 |
| authentication | `auth-9-2-rbac` | 9, 10 |
| authentication | `auth-9-3-abac-rebac` | 10 |
| authentication | `auth-9-4-nhieu-tenant` | 10 |
| authentication | `auth-9-5-dat-phep-kiem-o-dau` | 9, 10 |
| authentication | `auth-10-1-nhoi-tin-vat` | 9, 10 |
| authentication | `auth-10-2-lua-dao` | 9, 10 |
| authentication | `auth-10-3-cap-phien` | 9, 10 |
| authentication | `auth-10-4-tang-con-nguoi` | 9, 10 |
| authentication | `auth-10-5-chiem-truoc-va-dua` | 9, 10 |
| authentication | `auth-11-1-bi-mat` | 9, 10 |
| authentication | `auth-11-2-xoay-khoa` | 9, 10 |
| authentication | `auth-11-3-gioi-han-tan-suat` | 9, 10 |
| authentication | `auth-11-4-nhat-ky-kiem-toan` | 9, 10 |
| authentication | `auth-11-5-giam-sat` | 9, 10 |
| authentication | `auth-12-1-nam-phut-dau` | 9, 10 |
| authentication | `auth-12-2-tam-hinh-dang` | 9, 10 |
| authentication | `auth-12-3-hop-do-nghe` | 9, 10 |
| authentication | `auth-12-4-soat-kho-ma` | 9, 10 |
| authentication | `auth-12-5-loi-ket` | 9, 10 |
| authentication | `auth-8-7-lab-id-token` | 9 |
| typescript | `typescript-8-4-exclude-returntype-awaited` | 8 |
| typescript | `typescript-9-1-tsc-and-tsconfig` | 8 |
| typescript | `typescript-9-2-strict-mode` | 7 |
| typescript | `typescript-9-3-extra-safety-flags` | 7 |
| typescript | `typescript-9-4-target-lib-module` | 7 |

## 2. Hình minh hoạ có link nhưng chưa từng được vẽ

Đã gỡ 90 thẻ ảnh ở 66 bài. Danh sách theo bài, vị trí và ý cần vẽ (VI, EN): `docs/hinh-can-ve-2312.json`.
