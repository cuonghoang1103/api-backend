# Code Lab `dsa-interview-practice` — tiến độ (15/11/2026)

Bộ luyện chấm tự động cho khoá Courses `dsa-interview` (Coding Interview Prep). Track theo quy ước `<courseSlug>-practice`
(`src/services/codeLab.practice.ts`), module slug = slug bài học ⇒ thẻ "🏋️ Luyện tập" tự hiện dưới bài.

## Cấu trúc

- `nguon/_dsa.mjs` — bộ dựng chung: `bai()` (đề viết hàm, máy chấm `js`), `mod()`, `boc()` + `__cay/__raCay/__ds/__raDs`
  (cây / danh sách liên kết trong lời gọi kiểm), kiểm hiệu năng `perf` (đầu vào lớn sinh bằng Park–Miller hạt giống cố định),
  lời giải sai mẫu `saiMau`. `mongDoi` của mọi kiểm = chạy LỜI GIẢI trong `node:vm`.
- `nguon/_dung-track.mjs` — dựng `_track.json` theo thứ tự bài của khoá.
- `nguon/_kiem-sai-mau.mjs` — chấm các sai mẫu bằng máy chấm trình duyệt thật (Chromium, CSP web).
- `nguon/dsa-N-M-*.mjs` — một module / bài học; `dsa-interview-practice__<slug>.json` — SINH RA, đừng sửa tay.

## Kiểm hiệu năng — vì sao không có `choToiDa`

`choToiDa` chỉ là của loại `dom`. Máy chấm `js` chạy mỗi kiểm trong Worker mới, `performance.now()`/`Date.now()` trong đó là
đồng hồ GIẢ của harness; trần duy nhất là **4 s giờ thật mỗi kiểm** (`TRAN_THAT_MS`, `frontend/src/components/code-lab/cham/chamJs.ts`).
Nên kiểm hiệu năng chọn n sao cho lời giải đúng chạy vài chục ms còn vét cạn cần ≥ 10¹⁰ bước. Bộ dựng tự kiểm: lời giải xong
mỗi kiểm hiệu năng < 1 s trong Node (máy bận: `DSA_TRAN_GIAI_MS=3000`); sai mẫu `chiHieuNang` phải ĐẠT mọi kiểm thường và TRƯỢT mọi
kiểm hiệu năng (trần 3 s trong vm; trình duyệt báo "quá 4s").

## Lệnh

```bash
DSA_IN=1 node scripts/codelab-xuat-de.mjs --track dsa-interview-practice [--chi <module>]
node content/codelab/dsa-interview-practice/nguon/_dung-track.mjs
node scripts/codelab-kiem-noi-dung.mjs --track dsa-interview-practice
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track dsa-interview-practice [--app]
npx tsx content/codelab/dsa-interview-practice/nguon/_kiem-sai-mau.mjs [--chi <module>]
```

## Trạng thái — 15/11/2026: XONG đợt 1 (chưa nạp, chưa deploy)

21 module · 74 đề (EASY → HARD) · 604 kiểm (334 ẩn, 59 kiểm hiệu năng) · 137 sai mẫu (55 loại "đúng nhưng chậm").
Module = các bài dạy: 1.1 1.2 1.3 · 2.1 2.2 2.3 · 3.1 3.2 3.3 · 4.1 4.3 · 5.1 5.2 5.3 · 6.1 6.3 · 7.2 7.3 · 8.1 · 9.2 9.3.
Đề tự soạn, bối cảnh đời thật; không trùng các đề LeetCode đã nêu trong bài tương ứng. Không có kiểm hiệu năng ở đề vốn đã
O(n) và không có vét cạn chậm hơn đáng bắt (duyệt cây 5.1/5.2, vài đề danh sách liên kết).

Kết quả lượt kiểm cuối (máy đang rất bận, load 300–600 do phiên khác ⇒ xuất với `DSA_TRAN_GIAI_MS=4000`):
- `codelab-xuat-de.mjs`: 74/74 đề sạch · `codelab-kiem-noi-dung.mjs`: không lỗi.
- `codelab-kiem-cham-trinh-duyet.mjs`: lời giải 604/604 kiểm đạt, mọi code khởi đầu trượt — cả chế độ web lẫn `--app`.
- `_kiem-sai-mau.mjs`: 137/137 sai mẫu bị máy chấm trình duyệt bắt; 55 sai mẫu "chỉ chậm" đạt mọi kiểm thường và chỉ trượt
  kiểm hiệu năng ("quá 4s"; vài bản đệ quy trượt vì `RangeError` tràn stack ở n lớn — đúng bẫy ghi trong "Lỗi hay gặp").

## Đa ngôn ngữ JS · Java · Python (07/12/2026)

62/74 đề khai `kieu` (spec `docs/codelab-authoring/DA-NGON-NGU.md`) ⇒ trang bài có ô chọn JavaScript / Java / Python;
code khởi đầu Java/Python + bộ kiểm dạng dữ liệu sinh tự động (JSON có thêm `tests.daNgon` + `kiem[].du`).
12 đề KHÔNG biểu diễn được (giữ JS): groupSameSoftware, rankSubmissions, printOrder, helpDeskOrder (tham số object) ·
kthFromEnd, moveLastToFront (ListNode mang chuỗi) · splitHalves (trả mảng ListNode + so danh tính nút), removeMiddle
(ListNode chuỗi) · cartMax, lockerFloorCeil (mảng có null) · commonFreeSlots (int[][][]) · countInRange (kiểm hiệu năng
20 000 truy vấn trên cây 200 000 nút ⇒ > 24 triệu ký tự tham số). Gợi ý kiểu cho đề mới:
`node content/codelab/dsa-interview-practice/nguon/_de-xuat-kieu.mjs`. Xuất lại nhanh (bỏ thử sai mẫu): `DSA_BO_SAI=1`.

## Đợt 2 — phiên B (07/12/2026, chưa nạp, chưa deploy)

+61 đề (16 dễ / 27 vừa / 18 khó) · 577 kiểm (343 ẩn, 51 hiệu năng) · 126 sai mẫu. 5 module MỚI: 8.2 `dsa-8-2-to-hop` (6),
8.3 `dsa-8-3-cat-nhanh` (5), 9.1 `dsa-9-1-nhap-mon` (5), 9.4 `dsa-9-4-nhan-dien` (6), 9.5 `dsa-9-5-greedy` (6); thêm 2–3 đề
vào 4.1 4.3 5.1 5.2 5.3 6.1 6.3 7.2 7.3 8.1 9.2 9.3 (đề mới nằm CUỐI mỗi module, đánh dấu "đợt 2" trong nguồn).
Đa ngôn ngữ: 57/61 có `kieu`; bỏ 4 — findPeakHour (nhiều đáp án đúng, kiểm bằng hàm soát), scoreRange · medianOfTwo ·
kthSmallestScore (kiểm hiệu năng hàng nghìn lời gọi trên đầu vào lớn ⇒ > 24 triệu ký tự tham số).
Lưu ý khi soạn: lời giải tham chiếu chạy trong `node:vm` — gọi `Math.*` trong vòng lặp nóng chậm cả chục lần (tra biến
toàn cục qua interceptor) ⇒ đặt bí danh cục bộ (`var ceil = Math.ceil`) hoặc so sánh tay.

## Đợt 2 — phiên A (07/12/2026, chưa nạp, chưa deploy)

+61 đề (17 dễ / 27 vừa / 17 khó) · 561 kiểm (330 ẩn, 48 hiệu năng) · 126 sai mẫu (47 "chỉ chậm"). 6 module MỚI: 1.5 `dsa-1-5-bit` (6),
4.2 `dsa-4-2-xoay` (5), 5.5 `dsa-5-5-trie` (6), 6.2 `dsa-6-2-trung-vi` (5), 7.1 `dsa-7-1-bieu-dien` (6), 7.4 `dsa-7-4-dijkstra` (6);
thêm 3 đề vào 1.1 1.2 1.3 2.1 2.2 2.3 3.1 3.2 3.3 (đề mới nằm CUỐI mỗi module, khối "Đợt 2 (07/12/2026)" trong nguồn).
Đa ngôn ngữ: 58/61 có `kieu`; bỏ 3 ở 4.2 — newestIndex · unreturnedKey (kiểm hiệu năng gọi hàm hàng nghìn lần trên mảng
2·10⁶ ⇒ > 24 triệu ký tự tham số), findOnTrail (tham số là đối tượng API `trail` đếm số lần đọc). Đã thử Python thật
(CPython + harnessPython/danhGia) cho đề bit, trie, Dijkstra, hai heap, danh sách liên kết.
Lưu ý: tên tham số không được là từ khoá Python/Java (`from` → `src`); ListNode chỉ mang số nguyên; kiểm so DANH TÍNH nút
không chuyển sang ngôn ngữ khác được (đã bỏ).

## Việc còn lại

- **Danh mục Code Lab**: track chạy theo quy ước `<courseSlug>-practice` nên thẻ "🏋️ Luyện tập" dưới bài đã đủ; muốn track
  hiện trong danh mục Code Lab thì thêm một dòng `PRACTICE_CATALOG` (+ tuỳ chọn `PRACTICE_TRACK_BY_COURSE['dsa-interview']`)
  ở `src/services/codeLab.practice.ts` — CHƯA làm (ngoài phạm vi tệp của đợt này).
- Nạp (sau deploy, trong container backend): `codelab-create-track.mjs --file content/codelab/dsa-interview-practice/_track.json --apply`
  rồi `codelab-seed-authored.mjs --dir content/codelab/dsa-interview-practice --apply --update`.
- Chạy lại lượt kiểm cuối lúc máy rảnh (không đặt `DSA_TRAN_GIAI_MS`) để chắc lời giải đúng < 1 s trong Node.
- Tuỳ chọn: module "Lab" cuối mỗi nhóm chương (chưa làm). Sau đợt 2 mọi bài thuật toán chương 1–9 (trừ bài "luyện"/quiz) đã có module luyện.
