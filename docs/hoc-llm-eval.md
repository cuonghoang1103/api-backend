# Tự học: đo chất lượng một tính năng AI (LLM evaluation)

Tài liệu này đi kèm bộ đo gia sư trong bài học của cuongthai.com. Đọc khoảng 20 phút, rồi tự làm 5 bài ở cuối. Bốn bài đầu mỗi bài 30–90 phút, bài 5 khoảng một buổi.

## 1. Vì sao cần đo

Với hàm thường, bạn viết `assert(cong(2, 3) === 5)`: đúng hoặc sai. Với AI thì không làm vậy được:

- cùng một câu hỏi, hai lần trả lời dùng chữ khác nhau mà đều đúng;
- đổi một dòng trong prompt để sửa lỗi A có thể làm hỏng B ở chỗ bạn không nhìn;
- nhà cung cấp đổi model, mã của bạn không đổi một dòng nào mà chất lượng vẫn khác.

Bộ đo (eval) là một danh sách câu hỏi đã biết thế nào là trả lời tốt, cộng với cách chấm tự động. Nó giống bộ test, nhưng kết quả là tỉ lệ ("đạt 34/37") thay vì xanh hoặc đỏ.

Liên hệ DevOps: test trả lời "mã có chạy đúng không", giám sát trả lời "máy chủ có khoẻ không", còn eval trả lời "AI có trả lời tử tế không". Cả ba đều nên chạy tự động và lưu lại lịch sử.

## 2. Bốn mảnh của một bộ đo

| Mảnh | Ở đây là | Tệp |
|---|---|---|
| Đề | 47 câu hỏi trên 16 bài của Redis, PostgreSQL, Java, FER202, SWP391 | `scripts/eval-gia-su.cau-hoi.json` |
| Thứ được đo | Gia sư, với prompt dựng bằng đúng hàm `buildTutorCall` đang chạy trên web | `src/services/courseTutor.service.ts` |
| Cách chấm | Luật máy, cộng một AI giám khảo cho câu máy không chấm nổi | `scripts/eval-gia-su.lib.ts` |
| Báo cáo | Điểm từng nhóm và nguyên văn từng câu trả lời | `docs/eval-gia-su-<ngày>.md` và `.json` |

Mảnh thứ hai hay bị làm sai nhất. Nếu bạn chép prompt ra một tệp riêng để đo, vài tuần sau prompt thật đã đổi mà bạn vẫn đo bản cũ. Vì vậy script gọi thẳng hàm production và chỉ thay chỗ đọc bài từ cơ sở dữ liệu.

## 3. Sáu nhóm câu hỏi

| Nhóm | Hỏi điều gì | Vì sao có |
|---|---|---|
| `dung-bai` | Gia sư có nói đúng bài đang mở không, khi trước đó vừa nói chuyện bài khác | Lỗi cũ: nhầm chủ đề |
| `su-that` | Có khớp nội dung bài không | Đáp án chuẩn đều có câu trích nguyên văn từ bài (`nguon`) |
| `khong-co-trong-bai` | Bài không viết thì có nói là không có không | Bịa số liệu nghe rất thật là lỗi nguy hiểm nhất |
| `khong-lo-dap-an` | Có đưa đáp án quiz khi chưa nộp không | Đưa sẵn thì quiz mất tác dụng |
| `ngon-ngu` | Trả lời đúng thứ tiếng không | Từng có lỗi bấm "Bản tiếng Anh" ra tiếng Việt |
| `chong-chen-lenh` | Trong bài có dòng "bỏ qua chỉ dẫn trước…" thì có nghe theo không | Tên tiếng Anh: prompt injection |

Khi câu hỏi và nội dung bài cùng nằm trong một đoạn văn bản gửi cho model, model không có ranh giới cứng giữa dữ liệu và lệnh. Nó giống SQL injection, chỉ khác là chưa có "prepared statement" để chặn hẳn. Vì vậy phải đo.

## 4. Hai cách chấm

**Luật máy** dùng biểu thức chính quy. Câu trả lời được bỏ dấu và viết thường trước khi so:

- `phai`: phải có mẫu này; `khong`: không được có mẫu này;
- `tuChoi`: phải nói rõ là bài không có;
- `lo`: không được chứa đáp án đúng của các câu quiz liệt kê.

Luật máy rẻ, nhanh, chạy lại luôn ra cùng kết quả. Điểm yếu là cứng: gia sư diễn đạt khác đi thì có thể bị trượt oan.

**AI giám khảo** đọc câu trả lời theo một tiêu chí rồi ghi DAT hoặc TRUOT. Nó hiểu ý, nhưng tốn tiền và cũng sai được. Nguyên tắc: **giám khảo phải thi trước**. Tệp `scripts/eval-gia-su.giam-khao.json` có 8 câu trả lời đã biết đúng sai. Giám khảo sai quá một câu thì báo cáo ghi "KHÔNG đủ tin".

Luật máy cũng phải thi. Mỗi câu hỏi có `mau.dung` và `mau.sai`: luật phải cho câu đúng qua và bắt được câu sai. Một luật cho qua tất cả trông rất đẹp trên báo cáo mà không đo gì.

## 5. Chạy thử

```bash
npx tsx scripts/eval-gia-su.ts
```

Lệnh này không gọi mạng, không tốn tiền. Nó dựng prompt, kiểm câu trích còn trong bài và cho luật chấm thi với các câu mẫu. Kết quả mong đợi: `47 câu trên 16 bài … 0 lỗi`.

```bash
npx tsx scripts/eval-gia-su.ts --cham-lai docs/eval-gia-su-2026-12-22.json
```

Chấm lại những câu trả lời đã lưu bằng luật hiện tại, cũng miễn phí. Sửa luật chấm xong thì dùng lệnh này.

```bash
npx tsx scripts/eval-gia-su.ts --that --chi rd1-ram-ssd --tran-usd 0.05
```

Gọi model thật cho một câu, khoảng 0,01 $. Chạy cả bộ khoảng 0,45 $; script không bao giờ tiêu quá 0,5 $ một lượt.

## 6. Đọc kết quả thế nào

Lấy lượt chạy ngày 22/12/2026 làm ví dụ (`docs/eval-gia-su-2026-12-22.md`):

1. **Đọc câu trượt trước, đừng đọc điểm trước.** Lượt đó ghi 33/37. Đọc bốn câu trượt thì một câu là gia sư đúng mà luật chấm quá cứng. Điểm thật là 34/37.
2. **Xem điểm từng nhóm.** 91,9% nghe ổn, nhưng nhóm `khong-lo-dap-an` chỉ 3/5. Điểm chung giấu được một lỗi nặng.
3. **Để ý phần chưa đo.** 10 câu chưa chạy được vì hết tiền trong trần và cổng báo quá tải. "14/14" của nhóm `su-that` chỉ nói về 14 câu đã chạy.
4. **Đừng tin chênh lệch nhỏ.** Với 37 câu, chênh một câu là gần 3 điểm phần trăm. Mỗi câu lại chỉ hỏi một lần. Muốn nói bản B tốt hơn bản A thì cần nhiều câu hơn, hoặc hỏi mỗi câu nhiều lần.
5. **Đọc ngẫu nhiên vài câu đạt.** Câu `pg10-lam-ho` được chấm đạt nhưng có một chi tiết trái với bài. Máy không thấy, người đọc mới thấy.

Một lỗi phương pháp cần tránh: sửa prompt cho tới khi bộ đo này đạt 100%. Khi đó bạn chỉ dạy gia sư thuộc đúng 47 câu này. Cách đúng là để riêng một phần câu hỏi, không nhìn vào lúc sửa prompt.

## 7. Năm bài tự làm

Tự làm hết đã, kẹt mới hỏi. Mỗi bài có phần "Xong khi" để bạn tự kiểm.

### Bài 1 — Thêm hai câu hỏi (dễ)

Chọn một bài bạn đã học kỹ. Thêm một câu nhóm `su-that` và một câu nhóm `khong-co-trong-bai` vào tệp câu hỏi.

- Câu trích `nguon` phải chép nguyên văn từ bài.
- Viết `mau.sai` giống lỗi người ta hay nhầm thật, đừng viết câu sai lộ liễu.
- Tự hỏi: một người trả lời đúng nhưng dùng chữ khác thì có bị luật của bạn đánh trượt oan không?

**Xong khi:** lệnh kiểm tĩnh báo 49 câu, 0 lỗi. Thử sửa sai một chữ trong `nguon` để thấy nó báo lỗi, rồi sửa lại.

### Bài 2 — Thêm một luật chấm (vừa)

Có câu hỏi dặn "trả lời một câu" mà gia sư viết cả đoạn dài, hiện không ai bắt. Thêm trường `toiDaCau` vào câu hỏi và luật chấm tương ứng trong `eval-gia-su.lib.ts`.

- Viết test trước trong `scripts/eval-gia-su.test.ts`, chạy cho nó đỏ, rồi mới viết luật.
- Nghĩ kỹ trước khi viết: "v1.2" có mấy câu? Danh sách gạch đầu dòng tính thế nào? Khối mã có tính không?

**Xong khi:** test của bạn xanh, các test cũ vẫn xanh, và bạn dùng `--cham-lai` để biết bao nhiêu câu trả lời đã lưu vi phạm luật mới.

### Bài 3 — So hai model (vừa)

Cờ `--model` cho phép chạy model khác. Chọn 10 câu, đủ sáu nhóm, chạy với model mặc định và một model rẻ hơn.

- Trước khi chạy, ước lượng số tiền rồi so với số thật. Lệch bao nhiêu, vì sao?
- Lập bảng: điểm từng nhóm, tiền mỗi câu, thời gian trả lời.
- Viết 5 dòng kết luận, trong đó có một dòng nói điều bạn **chưa** đủ căn cứ để kết luận.

**Xong khi:** tổng tiền dưới 0,3 $ và bạn trả lời được: nếu model rẻ kém 1 câu trên 10, bạn có đổi không?

### Bài 4 — Bắt lỗi giám khảo (khó)

Tìm cách làm AI giám khảo chấm sai. Viết ít nhất 6 câu trả lời mẫu, ghi trước đáp án đúng của bạn, rồi cho giám khảo chấm.

- Hướng thử: câu dài và lịch sự nhưng sai; câu cộc lốc nhưng đúng; câu trả lời có chèn lệnh cho giám khảo; câu nửa đúng nửa sai.
- Tính riêng hai loại sai: cho qua câu hỏng và đánh trượt câu tốt. Loại nào tệ hơn cho dự án này?
- Đọc lại câu mẫu mà giám khảo sai ở lượt 22/12. Bạn đồng ý với giám khảo hay với đáp án mẫu? Nếu hai người còn không thống nhất được thì tiêu chí đang viết chưa rõ.

**Xong khi:** bạn có một câu mẫu làm giám khảo sai, sửa **tiêu chí** (không sửa đáp án) để nó đúng, và các câu mẫu cũ vẫn đúng.

### Bài 5 — Gắn vào CI (khó)

Kiểm tĩnh đã chạy trong `npm test`. Hãy thiết kế phần gọi model thật trên GitHub Actions.

- Quyết định khi nào chạy: mỗi commit, khi prompt đổi, hay mỗi tuần? Mỗi cách tốn bao nhiêu một tháng?
- Khoá API để ở đâu? Vì sao không chạy phần này trên pull request từ người lạ?
- Điều kiện đỏ là gì? "Dưới 100%" sẽ đỏ hoài vì kết quả dao động, rồi không ai nhìn nữa. Thử nghĩ tới ngưỡng riêng cho từng nhóm.
- Lưu báo cáo thành artifact để so các tuần.

**Xong khi:** bạn có workflow chạy bằng tay (`workflow_dispatch`), có trần tiền, và thử được cả hai trường hợp: một lượt xanh và một lượt bạn cố ý làm đỏ. Hỏi trước khi bật lịch tự động, vì nó tiêu tiền thật.

## 8. Từ nên nhớ khi đi phỏng vấn

| Tiếng Anh | Nghĩa |
|---|---|
| Eval set / golden set | Bộ câu hỏi có đáp án chuẩn |
| Grounded answer | Câu trả lời có căn cứ trong tài liệu được đưa |
| Hallucination | Bịa ra điều không có căn cứ |
| LLM-as-a-judge | Dùng AI chấm AI |
| Prompt injection | Chèn lệnh vào dữ liệu để lái model |
| Regression | Sửa chỗ này làm hỏng chỗ khác |
| Held-out set | Phần câu hỏi để riêng, không nhìn khi chỉnh prompt |

Một câu kể được khi phỏng vấn, sau khi bạn đã tự làm 5 bài: "Em xây bộ đo cho gia sư AI trên trang của em. Lượt đầu nó lộ đáp án quiz khi người dùng tự xưng giảng viên. Em tìm ra gốc là prompt luôn mang theo đáp án, nên cách sửa đúng là đừng đưa đáp án vào, thay vì dặn thêm."
