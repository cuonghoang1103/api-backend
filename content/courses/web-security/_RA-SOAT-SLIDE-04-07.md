# Bảo mật web · Chương 4–7

|Chương|.1|.2|.3|.4|
|---|---|---|---|---|
|4|19/8|18/8|18/9|18/8|
|5|19/9|18/8|18/7|18/10|
|6|18/7|18/9|18/8|18/10|
|7|18/9|18/9|19/10|20/10|

Mỗi ô ghi tổng trang/trang mã hoặc kết quả. Có 139 trang mã hoặc kết quả. Đã xem 293 ảnh Sharp và đo bằng `beRong`, chưa xem Chrome. HTML 274 trang cũ giữ nguyên.

`node --test scripts/kiem-slide-sec.test.mjs` đạt 17/17 → 35/35. `kiem-slide.test.mjs` vẫn 4/5, thiếu `content/academy/fer202/noiSpring-ma.mjs`.

## Sửa EN/VI

- `node --test --test-reporter=spec 04-*.mjs` từng bài đạt 0.1 (4/4), 2.2 (7/7), 2.4 (6/6).
- 6.4 · `s06-server-side-request-forgery-and-file-upl.mjs` chuyển tuyến nhập trước giới hạn 64 KiB. Express giả lập quyền, báo cáo 100.000 ký tự cho quản trị viên 413 → 200, người khác 413 → 403. Với 530.000 ký tự vẫn 413.

## Bản trích EN · node --test

|Bài|Kết quả|
|---|---|
|4.1, 4.2, 5.1, 5.3|Đạt 6/6, 7/7, 7/7, 7/7|
|4.3|3/6, ba ca bị chặn mở cổng loopback|
|4.4, 5.4, 6.4, 7.1–7.3|04 thiếu `test` (7.2 dùng 05)|
|5.2, 6.1, 6.2|03 thiếu lần lượt `createHardenedCorsApp`, `SsrfBlockedError`, `MAX_ATTACHMENT_BYTES`|
|6.3|02 thiếu `parseSafeYamlConfig`|
|7.4|Chỉ có lệnh và kết quả 04|

Với bản trích thiếu, slide giữ kết quả từ bài.
