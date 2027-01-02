# Rà lời giảng và ảnh

|Chương|Trang|Câu VI ≥ 6 chữ|Câu EN ≥ 6 chữ|Bài đọc bằng giọng máy EN và VI|
|---|---:|---:|---:|---|
|WF 15|91|191|180|15.1|
|LX 17|54|112|107|17.3|
|LX 20|108|219|216|20.1|
|SEC 08|72|144|141|8.3|
|SEC 09|72|144|144|9.3|
|SEC 10|72|144|142|10.1|
|SEC 11|72|144|144|11.3|

`node .thu/lap.mjs` trên 30 bài cho 0% câu lặp và 0 lời EN mở đầu bằng tiêu đề ở từng chương.

Đã xem 253 ảnh Sharp của WF và LX. Chưa kiểm Chrome. SEC giữ nguyên ảnh.

## Nối sau khi tải ảnh

- WF dùng `WF/v1/wf-15-N/NNN.webp`. LX dùng `LX/v1/lx-C-N/NNN.webp` cho cả hai ngôn ngữ.
- Import mặc định từ `giang/<deck>.mjs` và đặt trước khối `ml-en` đầu tiên của bài. WF dùng `walkWf`, LX dùng `walkLx`.

`node --test scripts/kiem-slide-{wf,lx,sec}.test.mjs` đạt 68/68. Bộ chung đạt 4/5 do thiếu `content/academy/fer202/noiSpring-ma.mjs` từ trước.
