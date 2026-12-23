# Kho đề thi: đã rà một vòng (23/12/2026)

Kho có 50.531 câu trắc nghiệm trong `content/exams/*.mjs`. Vòng này soát chữ, ảnh và đáp án. 75 câu đang ẩn.

## Đã sửa gì

| Việc | Số câu |
|---|---|
| Đáp án sai, sửa sau khi có người soát mù | 295 lần đổi, ghi ở `_nhat-ky-doi-dap-an.json` (một số lần chỉ là đổi chỗ phương án) |
| Ảnh gắn nhầm câu | gắn lại 167, gỡ 14 |
| Phương án thiếu vế tiếng Việt | 2.892 phương án |
| Lời ghi của người chép lẫn trong đề, lời giải | khoảng 170 câu ở đề, 765 câu ở lời giải |
| Câu tự khai là "dựng lại" từ ảnh bị cắt | 335 câu nghi đợt một, 128 câu đợt hai |

Kết quả riêng của hai đợt cuối:

| | Đợt 335 | Đợt 128 |
|---|---|---|
| Chép lại nguyên văn từ đề khác hoặc từ ảnh | 68 | 7 |
| Ẩn | 14 | 15 |
| Giữ, bỏ ghi chú cũ hoặc ghi `[…]` | 101 | 34 |
| Chờ soát mù | 12 | 11 |
| Báo nhầm, không đụng | 140 | 61 |

Đợt 335 còn sửa thêm 33 câu cùng lỗi tìm thấy dọc đường (7 chép, 7 ẩn, 12 giữ, 7 chờ soát). Bảng soát mù 4 đã áp xong: sửa đáp án 11 câu, ẩn thêm 15 câu, giữ 4 câu. Bảng 5 cũng đã áp: sửa đáp án 3 câu, ẩn 13 câu, giữ 1 câu.

## Còn nghi gì

1. **Cùng câu, các đề chấm khác nhau: 145 nhóm.** Nhiều nhất là WDU203c (25), ITE302c (17), OSG202 (13), IOT102 (12), PRM392 (8). Phần lớn đã có người soát mù và chưa tìm được nguồn đủ chắc để chọn. Người học được báo thật: lúc xem lời giải có thêm dòng "Câu này các đề chấm khác nhau. Đề số 4 và 12 chọn B (…). Đề số 13 chọn A (…)…".
   - Dòng này máy chủ tự dựng từ đề đang có (`src/services/exam/traiDapAn.ts`), không ghi vào tệp đề. Sửa đề cho khớp nhau là nó tự mất.
   - Nó chỉ đi cùng lời giải, nên không hiện trước khi trả lời. Người đang thi tính giờ một đề trong nhóm cũng không thấy.
   - Danh sách: `node scripts/exam-soi-trung.mjs`.
2. **MLN131 FE13#52 và FE33#10** hỏi gần y hệt mà chấm khác nhau, chưa có trang giáo trình để chọn. Đã ghi rõ trong lời giải.
3. **Một câu nằm hai lần trong một đề: 113 nhóm.** Một phần là chụp trùng màn hình, nên câu thật ở vị trí đó chưa từng có trong kho. Lặp lại không làm sai điểm, chỉ phí một câu.
4. **104 câu ghi "chưa có nguồn chắc chắn"** trong lời giải, và 35 câu có chữ thiếu (`[…]` hoặc phương án ghi là không đọc được).
5. **SWT301, câu "The vendor contractor…"** ở 10 đề: chữ đề gốc đã hỏng, chưa có bản lành.
6. **6.322 câu không có ảnh đề gốc**, nên chỉ soát được bằng kiến thức, không so được với bản gốc.

## Thêm đề mới mà không lặp lỗi cũ

1. **Tìm câu đó ở đề khác trước.** Nhiều câu có từ 2 tới 5 bản, và thường có một bản đủ chữ.
   `node scripts/exam-soi-trung.mjs PRO192 --cau "possible output of the below program"`
2. **Ảnh thiếu chữ thì ghi là thiếu.** Dùng `[…]`. Không viết thêm hàm, con số hay phương án cho tròn: PRO192 D29#2 từng sai đáp án chỉ vì người chép tự thêm một hàm dựng.
3. **Phần thiếu quyết định đáp án thì ẩn câu:** thêm `an: true`, đừng xoá khỏi tệp. Xoá là bộ nạp xoá luôn câu trên web. Bỏ `an` rồi nạp lại thì câu về đúng chỗ, dấu trang và bình luận còn nguyên.
4. **Giữ thứ tự phương án như trong ảnh.** Cần thêm phương án thì thêm vào cuối.
5. **Mỗi ảnh một câu.** Hai câu liền nhau giống hệt nghĩa là chụp trùng.
6. **Dấu tick có sẵn trong ảnh không phải đáp án.** Đó là lựa chọn của người đi thi.
7. **Câu có mã thì chạy mã thật** rồi mới ghi đáp án. Để ý dấu `<` và `<=`: năm đề PRF192 sai cùng một chỗ này.
8. **Đổi đáp án phải có người soát mù.** Người soát xem ảnh và tự giải, không được biết đáp án đề nghị. Đổi xong ghi một dòng vào `_nhat-ky-doi-dap-an.json`.
9. **Đề và phương án đủ hai thứ tiếng.** Lời giải nói về câu hỏi, không nói về việc chép ảnh.

## Lệnh kiểm

```bash
node scripts/exam-soi-trung.mjs <MÔN>                  # đề mới có chấm ngược đề cũ không, có chụp trùng không
node scripts/exam-check.mjs content/exams/<TỆP>.mjs    # chỉ cho đề TỰ SOẠN (đề chép từ ảnh dùng khuôn khác, sẽ báo lỗi giả)
npx tsx --test scripts/exam-noi-dung.test.mjs scripts/exam-hoan-vi.test.mjs scripts/exam-loai.test.mjs scripts/exam-lich-su.test.mjs
```

Sau khi commit nội dung đề, dựng lại lịch sử rồi commit riêng. Thiếu bước này thì trang xem lại bài cũ không ghép được câu, và bài kiểm `exam-lich-su` sẽ đỏ.

```bash
node scripts/exam-lich-su-de.mjs --ghi
```

Lỗi đã gặp và bài học: tìm `DUNGLAI2312` trong `docs/so-loi.md`.
