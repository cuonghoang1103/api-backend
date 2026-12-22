# Link tài nguyên hỏng, rà 23/12/2026

Quét bằng `scripts/kiem-link-tai.mjs`: 269.346 link, đối chiếu danh sách tệp thật trên R2, link thiếu được HEAD lại.
Chạy lại: `npm run link:kiem -- --md ra.md`. Mọi link **tải về** (zip, sql, pdf…) và mọi video nay đều có tệp. Phần còn lại là ảnh trong bài.

| Nhóm | Số link | Trạng thái |
|---|---|---|
| Gói lab khoá Đọc code cũ (`legacy-express`, `legacy-spring-api`) | 2 | đã đóng gói và đưa lên |
| Slide bài 0.8, 0.9 khoá AI Coding | 25 | đã dựng từ nguồn và đưa lên |
| Slide khoá Authentication, TypeScript | 62 | chưa sửa, mục 1 |
| Hình minh hoạ | 90 | chưa có hình, mục 2 |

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

Lúc soạn, bài đặt sẵn chỗ cho hình và để lại lời mô tả (`agy-a-<MÔN>/out/<bài>.anh.json`), nhưng không ai vẽ. Không có tệp ảnh nào trên Mac hay máy nhà. Nên vẽ sơ đồ hoặc gỡ thẻ ảnh; không sinh ảnh chụp ẩn dụ (xem sổ lỗi HINHSAI2312).

| Khoá | Bài | Số hình |
|---|---|---|
| MAS291 | `mas291-d2-3-khong-gian-mau-bien-co` | 1 |
| MMA301 | `mma301-d0-7-bat-dau-tai-day` | 1 |
| MMA301 | `mma301-d1-3-react-native-chay-the-nao` | 1 |
| MMA301 | `mma301-d1-4-moi-truong-expo` | 1 |
| MMA301 | `mma301-d1-6-component-cot-loi-sau` | 1 |
| MMA301 | `mma301-d1-7-stylesheet-flexbox` | 1 |
| MMA301 | `mma301-d1-8-styled-components-theme` | 1 |
| MMA301 | `mma301-d1-9-lab` | 1 |
| MMA301 | `mma301-d2-3-stack-tab-drawer` | 1 |
| MMA301 | `mma301-d2-4-textinput-form` | 1 |
| MMA301 | `mma301-d2-5-formik-yup` | 1 |
| MMA301 | `mma301-d2-6-lab` | 1 |
| MMA301 | `mma301-d3-3-usestate-usereducer` | 2 |
| MMA301 | `mma301-d3-4-context-api` | 2 |
| MMA301 | `mma301-d3-5-redux-toolkit` | 2 |
| MMA301 | `mma301-d3-6-flatlist-sectionlist` | 2 |
| MMA301 | `mma301-d3-7-pull-refresh-infinite` | 2 |
| MMA301 | `mma301-d3-8-lab` | 1 |
| SWE202c | `swe202c-d0-2-bat-dau-tai-day` | 1 |
| SWE202c | `swe202c-d1-3-sdlc-tu-so-0` | 1 |
| WDP301 | `wdp301-d0-7-bat-dau-tai-day` | 1 |
| WDP301 | `wdp301-d1-3-lap-nhom-moi-truong` | 1 |
| WDP301 | `wdp301-d1-4-thu-thap-yeu-cau` | 1 |
| WDP301 | `wdp301-d1-5-viet-srs` | 1 |
| WDP301 | `wdp301-d1-6-lap-ke-hoach-iteration` | 1 |
| WDP301 | `wdp301-d1-7-lab` | 1 |
| WDP301 | `wdp301-d2-2-thiet-ke-sds-csdl` | 1 |
| WDP301 | `wdp301-d2-4-mongoose-sau` | 1 |
| WDP301 | `wdp301-d2-5-lab` | 1 |
| WDP301 | `wdp301-d3-2-bao-mat-api` | 1 |
| WDP301 | `wdp301-d3-3-tinh-nang-chung` | 1 |
| WDP301 | `wdp301-d3-4-lab` | 1 |
| WDP301 | `wdp301-d4-2-cau-truc-frontend` | 1 |
| WDP301 | `wdp301-d4-3-state-goi-api` | 1 |
| WDP301 | `wdp301-d4-4-lab` | 1 |
| WDP301 | `wdp301-d5-2-tu-kiem-tich-hop` | 1 |
| WDP301 | `wdp301-d5-3-client-react-native` | 1 |
| WDP301 | `wdp301-d5-4-lab` | 1 |
| WDP301 | `wdp301-d6-2-git-flow-nhom` | 2 |
| WDP301 | `wdp301-d6-3-merge-request-review` | 2 |
| WDP301 | `wdp301-d6-4-sprint-va-nhom` | 2 |
| WDP301 | `wdp301-d6-5-lab` | 1 |
| WED201c | `wed201c-d0-4-bat-dau-tai-day` | 1 |
| WED201c | `wed201c-d1-5-web-chay-the-nao` | 1 |
| web-security | `sec-10-2-cong-cu` | 1 |
| web-security | `sec-3-5-lab` | 1 |
| web-security | `sec-4-1-mat-khau` | 2 |
| web-security | `sec-4-2-phien` | 2 |
| web-security | `sec-4-3-jwt` | 2 |
| web-security | `sec-4-4-brute-force` | 2 |
| web-security | `sec-4-5-lab` | 1 |
| web-security | `sec-5-1-csrf` | 2 |
| web-security | `sec-5-2-cors` | 2 |
| web-security | `sec-5-3-clickjacking` | 2 |
| web-security | `sec-5-4-header` | 2 |
| web-security | `sec-5-5-lab` | 1 |
| web-security | `sec-6-1-ssrf` | 2 |
| web-security | `sec-6-2-upload` | 2 |
| web-security | `sec-6-3-xml-deser` | 2 |
| web-security | `sec-6-4-redos` | 2 |
| web-security | `sec-6-5-lab` | 1 |
| web-security | `sec-7-1-env` | 2 |
| web-security | `sec-7-2-git` | 2 |
| web-security | `sec-7-3-docker-ci` | 2 |
| web-security | `sec-7-4-frontend` | 2 |
| web-security | `sec-7-5-lab` | 1 |
