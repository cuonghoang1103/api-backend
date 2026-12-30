# Docker thực hành: tiến độ và cách viết chương sau

Chương 1–3 có 109 đề song ngữ ở 15 bài. Đây là bản mẫu, chương sau làm y như vậy. Chương 7–9 có 105 đề ở 15 bài, làm theo mẫu đó.

| Bài | Đọc | Dự đoán | Sắp | Máy | Sự cố | Phỏng vấn | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1.1 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 1.2 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 1.3 | 1 | 1 | 0 | 2 | 3 | 1 | 8 |
| 1.4 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 1.5 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 2.1 | 1 | 1 | 0 | 2 | 3 | 1 | 8 |
| 2.2 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 2.3 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 2.4 | 1 | 2 | 0 | 2 | 1 | 1 | 7 |
| 2.5 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 3.1 | 1 | 1 | 1 | 2 | 2 | 1 | 8 |
| 3.2 | 1 | 1 | 1 | 2 | 2 | 1 | 8 |
| 3.3 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 3.4 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 3.5 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| Cộng Chương 1–3 | 15 | 16 | 12 | 30 | 21 | 15 | 109 |
| 7.1 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 7.2 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 7.3 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 7.4 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 7.5 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 8.1 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 8.2 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 8.3 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 8.4 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 8.5 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 9.1 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 9.2 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 9.3 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 9.4 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| 9.5 | 1 | 1 | 1 | 2 | 1 | 1 | 7 |
| Cộng Chương 7–9 | 15 | 15 | 15 | 30 | 15 | 15 | 105 |

`_soat.mjs` tính tổng theo danh sách bài, nên ghép thêm chương không phải sửa con số nào. Riêng số đề Chương 1–3 đã duyệt thì được giữ cố định.

## Một bài gồm những gì

- 7–8 đề, đi từ nhìn tới làm: mở bằng một đề đọc output, rồi dự đoán, sắp lệnh, hai bài máy, sự cố, và khép bằng một câu phỏng vấn.
- Mỗi đề trả lời đúng một câu hỏi nhỏ của bài giảng cùng số. Đọc bài giảng trước, đề không dùng thứ bài đó chưa dạy, trừ khi giải thích ngay trong phần Từ mới.
- Mỗi khối output chỉ dùng cho một đề. Mỗi tình huống một người, một việc khác nhau.

## Giọng văn

- Viết như người đi trước kể cho người mới: câu trọn vẹn, có chủ ngữ, câu sau nối ý câu trước. Đọc thành tiếng thấy vấp thì viết lại.
- Tình huống 2–4 câu: ai, đang làm gì, vì sao phải làm bây giờ, và mọi dữ kiện cần để giải. Người học không phải đoán ý người ra đề.
- Từ tiếng Anh mà dân nghề nói hằng ngày thì giữ (container, tag, log, digest, volume) và giải thích một lần trong `_tu.mjs`. Từ nào có tiếng Việt quen thì dùng tiếng Việt (ảnh, cổng, bật lại, xoá).
- Bản tiếng Việt viết riêng, không dịch từng chữ từ bản tiếng Anh. Bản tiếng Anh dùng câu ngắn, từ dễ.
- Không có câu đệm dùng lại cho mọi đề. Không có gì để nói thì để trống.
- Gợi ý phải đẩy người học đi một bước ("Vế phải của `-p` là cổng nào?"), không nhắc lại đề và không nói luôn đáp án. Gợi ý không dùng backtick.

## Lời giải

Ba đoạn, theo thứ tự: vì sao đúng và nhìn vào cột hay trường nào; vì sao từng lựa chọn kia sai; đi làm gặp ở đâu. Lỗi hay gặp viết dạng "Bạn … vì …. Thật ra …": có hành động, có lý do người ta làm vậy, có sự thật.

Câu trả lời phỏng vấn dài 80–120 từ, xưng "em", có một việc cụ thể đã làm và một điểm trừ của cách mình chọn. Luôn có một câu hỏi vặn kèm câu trả lời.

## Ba đề nên đọc trước khi viết

1. Đọc output, bài 2.4 đề 1, "Dấu nháy đi theo vào trong" (`nguon/bai/24.mjs`): hai lệnh, một khác biệt nhỏ, cả bốn lựa chọn đều có lý do để người ta tin.
2. Bài máy, bài 3.4 đề 4, "Cùng câu lỗi, lý do khác" (`nguon/bai/34.mjs`, lab `c34a`): việc cần làm rõ ràng, script tự kiểm nói thiếu gì, lời giải chỉ cách phân biệt hai nguyên nhân của cùng một câu lỗi.
3. Phỏng vấn, bài 3.5 đề 7, "Nửa đêm đĩa đầy" (`nguon/bai/35.mjs`): nghe như người thật kể, câu hỏi vặn đi đúng vào chỗ nguy hiểm.

## Viết một đề

Mỗi bài là một tệp `nguon/bai/<chương><bài>.mjs`, khai trong `nguon/_ds.mjs`. Các trường:

| Trường | Nội dung |
|---|---|
| `kind` | read, predict, order, manual, incident, interview |
| `title`, `story`, `ask` | cặp [Anh, Việt] |
| `terms` | tối đa 3 khoá trong `_tu.mjs`; từ chỉ được giải thích ở đề đầu tiên của bài dùng nó |
| `show` | `'c11a#doc'` để lấy output thật, hoặc chuỗi lệnh khi đề hỏi dự đoán |
| `options` | 4 lựa chọn, câu đúng viết đầu tiên, `_dung.mjs` tự xáo. Cặp là lời, chuỗi trơn là lệnh |
| `steps` | order: theo thứ tự đúng, chuỗi trơn là lệnh, cặp [EN, VI] là sự kiện. manual: các việc cần làm, dạng cặp |
| `lab`, `hide` | tên lab của bài máy. `hide:true` khi output tự kiểm làm lộ đáp án |
| `after` | khối output thật cho xem trong lời giải |
| `answer`, `hints`, `mistakes` | danh sách cặp |
| `rubric`, `follow`, `followAnswer` | chỉ dùng cho interview |

Order chỉ được có một thứ tự đúng. Nếu hai bước đổi chỗ cho nhau được thì câu hỏi phải nói rõ trình tự cần xếp.

## Làm một lab

Mỗi lab ở `nguon/lab/<tên>/`. Lab của bài máy có `setup.sh`, `check.sh`, `cleanup.sh` (người học nhận cả ba), `solution.sh` và `chay.sh`. Lab chỉ để lấy output thì có `chay.sh` là đủ.

- `setup.sh` kiểm ảnh trước. Thiếu thì in đúng lệnh `docker pull …` cần gõ rồi dừng.
- `check.sh` phải trượt khi chưa làm, nói thiếu gì, và kết thúc bằng `ĐẠT`.
- `cleanup.sh` chạy trần thì chỉ liệt kê, thêm `--yes` mới xoá, và chỉ xoá thứ của lab đó.
- Tên bắt đầu bằng `dkp-<lab>`, nhãn `dkp.lab=<lab>`, cổng trong khoảng `127.0.0.1:28xxx`.
- `bash nguon/_thu-docker.sh <lab>` chạy trên Docker thật và ghi nguyên văn vào `nguon/ra/`. Mã container, giờ, căn cột giữ như Docker in. Script từ chối ghi nếu lộ tên máy, người dùng, thư mục nhà hoặc IP nội bộ.
- `bash nguon/_thu-docker.sh --so <cũ> <mới>` so hai lượt thu, chỉ lúc này mã và giờ mới được chuẩn hoá.
- `nguon/lab/_docker.sh` đứng trước lệnh docker khi thu: thêm giới hạn RAM, CPU và chặn prune, pull, push. Từ Chương 7, volume, network và compose dùng được, nhưng tên phải bắt đầu bằng `dkp-<lab>` và thứ tạo ra phải mang nhãn. Chương nào cần build thì mở đúng lệnh đó, cũng có kiểm tên.
- Lab Compose: dịch vụ, volume và mạng `default` trong `compose.yaml` đều ghi `labels: [dkp.lab=<lab>]`, vì `cleanup.sh` tìm đồ để xoá theo nhãn. Tên dự án là `dkp-<lab>` hoặc bắt đầu bằng `dkp-<lab>-`.
- Lab trước Chương 7 mà dùng `-v`, `--mount`, hay trước Chương 9 mà dùng Compose thì `_soat.mjs` báo lỗi.
- Thêm ảnh mới thì đo cột CONTENT SIZE rồi khai trong `pullSize` của `_dung.mjs`.

## Kiểm trước khi giao

Từ gốc repo:

```bash
node content/codelab/docker-practice/_dung.mjs
node scripts/codelab-xuat-de.mjs --track docker-practice
node content/codelab/docker-practice/_soat.mjs
node scripts/codelab-kiem-noi-dung.mjs --track docker-practice
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track docker-practice
```

`_soat.mjs` báo lỗi thì sửa đề, không nới luật. Bộ kiểm không biết câu nào sai kiến thức, nên còn hai việc phải làm bằng tay:

- Che lời giải rồi giải lại từng đề chỉ từ lời đề, tốt nhất là nhờ người khác giải. Hay thiếu nhất: tên container, tệp nằm ở đâu và từ đâu mà có, hai máy có cùng loại CPU không, kéo ảnh xong đã tạo lại container chưa.
- Lời giải chỉ kết luận tới mức output cho thấy. Chưa chắc thì viết "nhiều khả năng" và nói cách kiểm tiếp.
- Câu nào nói "Docker sẽ làm thế này" mà không có output thật bên cạnh thì chạy thử. Ở ba chương đầu, cách này bắt được một câu sai về cột IMAGE của `docker ps`.
