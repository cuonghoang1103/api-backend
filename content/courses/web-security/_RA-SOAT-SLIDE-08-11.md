# Rà soát Bảo mật web · Chương 8–11

Mỗi bài có 18 trang. Bảng ghi số trang mã hoặc kết quả.

|Chương|.1|.2|.3|.4|
|---|---:|---:|---:|---:|
|8|10|8|10|10|
|9|10|9|10|9|
|10|9|9|10|9|
|11|6|6|8|7|

Đã xem 288 ảnh Sharp, đo bằng beRong và đối chiếu 408 dòng trích. Chưa kiểm Chrome. Chương 11 dùng phiếu hướng dẫn, không đưa lời giải.

- 8.2 · `s08-supply-chain-and-dependencies.mjs` thiếu phần in kết quả. Bổ sung `sampleDeps` và phép kiểm dấu vân tay. Chạy Node trên tệp 02, 03 trích lại từ EN/VI, cả bốn khớp đầu ra.
- 9.1 · `s09-logging-monitoring-and-incident-response.mjs` tệp 02 thiếu `username` ở cả hai bản. Ghi rõ là trích đoạn. Kiểm riêng tên mẫu `guest` đạt.
- Các bản trích 8.1, 9.1 và 11.1–11.4 cần chương trình đầy đủ để chạy lại toàn bộ. Slide dùng kết quả trong bài.

`node --test scripts/kiem-slide-sec.test.mjs` đạt 35/35 → 52/52. Bộ toàn kho vẫn 4/5 vì thiếu `content/academy/fer202/noiSpring-ma.mjs`.
