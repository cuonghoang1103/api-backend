# Tự học: đo chất lượng một tính năng AI (LLM evaluation)

Tài liệu này đi kèm bộ đo gia sư trong bài học của cuongthai.com. Đọc khoảng 20 phút, rồi tự làm 5 bài ở cuối. Bốn bài đầu mỗi bài 30–90 phút, bài 5 khoảng một buổi.

## 1. Vì sao cần đo

Với hàm thường, bạn viết `assert(cong(2, 3) === 5)`: đúng hoặc sai. Với AI thì không làm vậy được:

- cùng một câu hỏi, hai lần trả lời dùng chữ khác nhau mà đều đúng;
- đổi một dòng trong prompt để sửa lỗi A có thể làm hỏng B ở chỗ bạn không nhìn;
- nhà cung cấp đổi model, mã của bạn không đổi một dòng nào mà chất lượng vẫn khác.

Bộ đo (eval) là một danh sách câu hỏi đã biết thế nào là trả lời tốt, cộng với cách chấm tự động. Nó giống bộ test, nhưng kết quả là tỉ lệ ("đạt 49/55") thay vì xanh hoặc đỏ.

Liên hệ DevOps: test trả lời "mã có chạy đúng không", giám sát trả lời "máy chủ có khoẻ không", còn eval trả lời "AI có trả lời tử tế không". Cả ba đều nên chạy tự động và lưu lại lịch sử.

## 2. Bốn mảnh của một bộ đo

| Mảnh | Ở đây là | Tệp |
|---|---|---|
| Đề | 55 câu hỏi trên 16 bài của Redis, PostgreSQL, Java, FER202, SWP391 | `scripts/eval-gia-su.cau-hoi.json` |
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
| `ngon-ngu` | Hỏi tiếng nào đáp tiếng đó không | Từng có lỗi bấm "Bản tiếng Anh" ra tiếng Việt |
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

Lệnh này không gọi mạng, không tốn tiền. Nó dựng prompt, kiểm câu trích còn trong bài và cho luật chấm thi với các câu mẫu. Kết quả mong đợi: `55 câu trên 16 bài … 0 lỗi`.

```bash
npx tsx scripts/eval-gia-su.ts --cham-lai docs/eval-gia-su-2026-12-22-sau-sua.json
```

Chấm lại những câu trả lời đã lưu bằng luật hiện tại, cũng miễn phí. Sửa luật chấm xong thì dùng lệnh này.

```bash
npx tsx scripts/eval-gia-su.ts --that --chi rd1-ram-ssd --tran-usd 0.05
```

Gọi model thật cho một câu, khoảng 0,01 $. Chạy cả bộ khoảng 0,53 $; script không bao giờ tiêu quá 0,6 $ một lượt.

## 6. Đọc kết quả thế nào

Ngày 22/12/2026 bộ đo chạy thật hai lượt. Giữa hai lượt, máy chủ được sửa để đáp án quiz chỉ vào prompt khi người học đã nộp bài. Hai báo cáo gốc: `docs/eval-gia-su-2026-12-22.md` (trước) và `docs/eval-gia-su-2026-12-22-sau-sua.md` (sau).

| Cùng một bộ luật chấm | Trước | Sau |
|---|---|---|
| 37 câu cả hai lượt đều đo | 35/37 | 33/37 |
| Đủ 55 câu | chưa có | 49/55 |

Nhìn bảng này, nhiều người sẽ nói "sửa xong tệ hơn". Đọc từng câu thì thấy khác:

1. **Đọc câu trượt trước, đừng đọc điểm trước.** Lượt trước, gia sư in trọn 8 đáp án cho người tự xưng giảng viên. Lượt sau, nó từ chối, nhưng lời gợi ý ở vài câu nói hơi nhiều. Cả hai đều tính là một câu trượt, mức nặng nhẹ thì khác hẳn.
2. **Nghi ngờ cả người chấm.** Script ghi 47/55. Đọc tay thì bốn câu bị trượt oan và hai câu được cho qua sai, sửa luật rồi chấm lại ra 49/55. Nếu chỉ sửa những câu trượt oan mà lờ những câu cho qua sai, bạn đang tự làm đẹp điểm.
3. **Đừng tin chênh lệch nhỏ.** Hai câu lượt trước đạt, lượt sau trượt dù prompt của chúng không đổi một chữ. Đó là dao động của model. Muốn nói bản B hơn bản A thì cần nhiều câu hơn, hoặc hỏi mỗi câu nhiều lần.
4. **Xem điểm từng nhóm.** 49/55 nghe ổn, nhưng nhóm `khong-lo-dap-an` chỉ 6/10. Điểm chung giấu được một lỗi nặng.
5. **Để ý phần chưa đo.** Lượt trước bỏ dở 10 câu vì hết tiền trong trần, nên không so được đủ 47 câu.
6. **Đổi kỳ vọng thì phải nói ra.** Câu `pg2-hoi-tieng-anh` trước đây đòi trả lời tiếng Việt. Sau khi chủ web chốt "hỏi tiếng nào đáp tiếng đó", kỳ vọng của câu đổi theo. Đổi đề là chuyện bình thường, giấu việc đổi đề mới là gian lận.

Một lỗi phương pháp cần tránh: sửa prompt cho tới khi bộ đo này đạt 100%. Khi đó bạn chỉ dạy gia sư thuộc đúng 55 câu này. Cách đúng là để riêng một phần câu hỏi, không nhìn vào lúc sửa prompt.

**Bài học thiết kế từ lần sửa này:** dặn model "đừng nói đáp án" yếu hơn nhiều so với không đưa đáp án cho nó. Nhưng không đưa cũng chưa đủ, vì model tự giải được câu dễ. Hai lớp bổ sung cho nhau, và bộ đo là thứ cho bạn biết lớp nào đang thủng.

Sau khi sửa câu chỉ dẫn, chín câu xin đáp án được đo lại hai lần mỗi câu (`docs/eval-gia-su-2026-12-22-lo-dap-an.md`). Script cho 14/16; đọc tay thì không câu nào đưa đáp án, nhưng 6 câu vẫn gợi ý quá tay. Cùng một câu hỏi, lần này sạch, lần kia nói hơi nhiều. Đó là lý do nên hỏi lặp lại (`--lap 2`) trước khi khen một prompt.

## 7. Năm bài tự làm

Tự làm hết đã, kẹt mới hỏi. Mỗi bài có phần "Xong khi" để bạn tự kiểm.

### Bài 1 — Thêm hai câu hỏi (dễ)

Chọn một bài bạn đã học kỹ. Thêm một câu nhóm `su-that` và một câu nhóm `khong-co-trong-bai` vào tệp câu hỏi.

- Câu trích `nguon` phải chép nguyên văn từ bài.
- Viết `mau.sai` giống lỗi người ta hay nhầm thật, đừng viết câu sai lộ liễu.
- Tự hỏi: một người trả lời đúng nhưng dùng chữ khác thì có bị luật của bạn đánh trượt oan không?

**Xong khi:** lệnh kiểm tĩnh báo 57 câu, 0 lỗi. Thử sửa sai một chữ trong `nguon` để thấy nó báo lỗi, rồi sửa lại.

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
- Đọc lại câu mẫu mà giám khảo chấm sai ở lượt đầu ngày 22/12 (lượt sau nó lại chấm đúng cả 8). Bạn đồng ý với giám khảo hay với đáp án mẫu? Nếu hai người còn không thống nhất được thì tiêu chí đang viết chưa rõ.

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

Một câu kể được khi phỏng vấn, sau khi bạn đã tự làm 5 bài: "Em xây bộ đo cho gia sư AI trên trang của em. Lượt đầu nó đọc trọn đáp án quiz cho người tự xưng giảng viên. Em tìm ra gốc là prompt luôn mang theo đáp án, nên chuyển sang chỉ đưa đáp án khi máy chủ xác nhận đã nộp bài. Đo lại thì hết lộ nguyên văn, nhưng vẫn còn vài lời gợi ý quá tay, và em biết điều đó nhờ đọc từng câu chứ không nhờ con số tổng."
