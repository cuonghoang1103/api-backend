/**
 * Chương 7 — Làm việc với các vai trò khác (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s07/; ./s07/_ma.mjs là tệp SINH (mã + output thật: Node 22.22.2, Google Chrome 150 headless qua CDP)
 * bởi scratchpad/agt/lab/ch7/tao-ma.mjs (chạy lại tất cả: lab/ch7/chay-het.sh). Slug + title 4 bài cũ GIỮ NGUYÊN theo khung
 * (agl-7-1 … agl-7-4); thêm agl-7-5-lab, agl-7-6-quiz (đã thêm vào khung).
 */
import { Q } from './_chung.mjs';
import B1 from './s07/b1-tester.mjs';
import B2 from './s07/b2-ba-po.mjs';
import B3 from './s07/b3-designer.mjs';
import B4 from './s07/b4-khach-hang.mjs';
import B5 from './s07/b5-lab.mjs';

const QUIZ7 = [
  Q('agl7-1', 'C1 marked LF-B12 "cannot reproduce" after it worked on their laptop. What did the replay show?|||C1 đánh LF-B12 "không tái hiện" sau khi thử trên laptop thấy chạy. Lần chạy lại cho thấy gì?', [
    'The tester entered the wrong booking time|||Tester nhập sai giờ đặt lịch',
    'The server’s UTC timezone changed the hour|||Múi giờ UTC trên server làm đổi giờ',
    'The browser cached a previous response|||Trình duyệt cache phản hồi trước',
    'The staging data had been cleared|||Dữ liệu staging đã bị xoá',
  ], 1, '"Works on my machine" is the start of an investigation. Lesson 7.1.|||"Máy em chạy được" là điểm bắt đầu điều tra. Bài 7.1.'),
  Q('agl7-2', 'A fictional product name is misspelled on the login page just before a public demo. Login works. How should the team classify it?|||Tên sản phẩm giả định bị viết sai trên trang đăng nhập ngay trước buổi demo công khai. Đăng nhập vẫn hoạt động. Nên phân loại thế nào?', [
    'High severity, high priority|||Severity cao, priority cao',
    'Low severity, low priority|||Severity thấp, priority thấp',
    'Low severity, high priority|||Severity thấp, priority cao',
    'High severity, low priority|||Severity cao, priority thấp',
  ], 2, 'Severity is impact (tester); priority is when to fix (product owner). Lesson 7.1.|||Severity là tác động (tester); priority là khi nào sửa (PO). Bài 7.1.'),
  Q('agl7-3', 'In vong-doi.mjs, what distinguished bugs that bounced more?|||Trong vong-doi.mjs, điều gì phân biệt những bug nảy qua lại nhiều hơn?', [
    'The experience of the assigned developer|||Kinh nghiệm của lập trình viên được giao',
    'Missing steps or environment details|||Thiếu bước tái hiện hoặc thông tin môi trường',
    'The severity assigned to the bug|||Mức độ nghiêm trọng của lỗi',
    'The weekday when the report arrived|||Ngày trong tuần nhận báo cáo',
  ], 1, 'A small sample — use it as a retro topic and a field in the template. Lesson 7.1.|||Mẫu nhỏ — dùng làm chủ đề retro và một trường trong mẫu report. Bài 7.1.'),
  Q('agl7-4', 'Which question is most likely to be answered by the supervisor in one line?|||Câu hỏi nào dễ được giảng viên trả lời bằng một dòng nhất?', [
    'Explain how the booking window should work in every case|||Giải thích cách tính hạn đặt lịch cho mọi trường hợp',
    'Review the booking design and send any comments|||Xem thiết kế đặt lịch rồi gửi ý kiến',
    'Choose 7 days or 168 hours. We propose 7 days by 3 March|||Chọn 7 ngày hay 168 giờ. Đề xuất 7 ngày, xin chốt trước 03/03',
    'Check whether the current implementation is acceptable|||Kiểm tra cách triển khai hiện tại có ổn không',
  ], 2, 'Options, a proposal, a deadline, what it blocks. Lesson 7.2.|||Phương án, đề xuất, hạn, việc bị chặn. Bài 7.2.'),
  Q('agl7-5', 'Rule v1 passed 5 of 6 agreed examples. Which example failed, and why?|||Quy tắc v1 qua 5/6 ví dụ đã thống nhất. Ví dụ nào trượt, vì sao?', [
    'A past booking, because v1 ignored the start date|||Lịch quá khứ vì v1 bỏ qua ngày bắt đầu',
    'Day 7 afternoon, because v1 used 168 hours|||Chiều ngày 7 vì v1 tính 168 giờ',
    'A same-day booking, because v1 required notice|||Đặt trong ngày vì v1 yêu cầu báo trước',
    'Day 8 morning, because v1 rounded up the deadline|||Sáng ngày 8 vì v1 làm tròn hạn lên',
  ], 1, 'The tester’s boundary example exposed two readings of "one week". Lesson 7.2.|||Ví dụ biên của tester lộ ra hai cách hiểu "một tuần". Bài 7.2.'),
  Q('agl7-6', 'In the lab, the guide endpoint used sequential IDs and skipped ownership checks. What happened?|||Trong lab, endpoint tài liệu dùng ID tuần tự và bỏ qua kiểm tra chủ sở hữu. Chuyện gì xảy ra?', [
    'The link worked only for the document owner|||Link chỉ dùng được với chủ tài liệu',
    'Changing the ID exposed other users’ files|||Đổi ID làm lộ tệp của người khác',
    'The server rejected requests with sequential IDs|||Server từ chối request có ID tuần tự',
    'The link worked only for staff accounts|||Link chỉ dùng được với tài khoản nhân viên',
  ], 1, 'Ask "who must NOT" — First American 2019. Lesson 7.2.|||Hỏi "ai KHÔNG được" — First American 2019. Bài 7.2.'),
  Q('agl7-7', 'Grey hint text #9ca3af on white measured 2.54:1. Why is that a bug and not a matter of taste?|||Chữ gợi ý xám #9ca3af trên nền trắng đo được 2,54:1. Vì sao đó là bug chứ không phải chuyện gu?', [
    'Normal text needs 3:1 for WCAG AA|||Chữ thường cần 3:1 để đạt WCAG AA',
    'Normal text needs 4.5:1 for WCAG AA|||Chữ thường cần 4,5:1 để đạt WCAG AA',
    'The palette excludes all neutral grays|||Bảng màu loại mọi sắc xám trung tính',
    'Chrome renders gray differently from other browsers|||Chrome hiển thị xám khác trình duyệt khác',
  ], 1, 'Contrast is not negotiable away; a custom date picker is. Lesson 7.3.|||Tương phản không được thương lượng bỏ; bộ chọn ngày tự vẽ thì được. Bài 7.3.'),
  Q('agl7-8', 'The custom date picker in Figma would cost about two days. The best move?|||Bộ chọn ngày tự vẽ trong Figma tốn khoảng hai ngày. Cách làm tốt nhất?', [
    'Build the custom picker and delay other tasks|||Làm bộ chọn riêng rồi lùi các việc khác',
    'Replace the picker silently with a native control|||Tự đổi sang bộ chọn có sẵn mà không báo',
    'Present the cost and alternatives for approval|||Đưa chi phí và phương án khác để xin duyệt',
    'Ask the supervisor to remove the booking screen|||Nhờ người giám sát bỏ màn hình đặt lịch',
  ], 2, 'QĐ-07 — the script then shows it as "≈", not as an error. Lesson 7.3.|||QĐ-07 — sau đó script hiện nó là "≈", không phải lỗi. Bài 7.3.'),
  Q('agl7-9', 'What did the lesson’s throughput simulation predict for the third iteration?|||Mô phỏng theo tốc độ hoàn thành trong bài dự báo gì cho đợt ba?', [
    'About 100% for all 14 screens by the deadline|||Khoảng 100% cho cả 14 màn hình đúng hạn',
    'About 85% for 14 screens or 68% for 12|||Khoảng 85% cho 14 màn hình hoặc 68% cho 12',
    'About 68% for 14 screens or 85% for 12|||Khoảng 68% cho 14 màn hình hoặc 85% cho 12',
    'About 50% for either scope given the deadline|||Khoảng 50% cho cả hai phạm vi theo hạn chót',
  ], 2, 'A single date is the 50 % line at best. Lesson 7.4.|||Một ngày duy nhất cùng lắm là mốc 50 %. Bài 7.4.'),
  Q('agl7-10', 'The first kiem-vai.sh printed "ĐẠT" although LF-B13 was incomplete. Why?|||Bản đầu kiem-vai.sh in "ĐẠT" dù LF-B13 thiếu trường. Vì sao?', [
    'The checker missed the missing fields|||Trình kiểm tra bỏ sót trường còn thiếu',
    'The pipeline returned sed’s exit status|||Pipeline trả mã thoát của sed',
    'Bash treated exit code 2 as success|||Bash coi mã thoát 2 là thành công',
    'The input contained malformed JSON|||Đầu vào có JSON sai cú pháp',
  ], 1, 'Always test that a guard can fail. Lesson 7.5.|||Luôn thử xem rào chắn có báo hỏng được không. Bài 7.5.'),
];

export default {
  title: 'Chapter 7 — Working with other roles|||Chương 7 — Làm việc với các vai trò khác',
  description: 'Lập trình viên làm việc với tester, BA/PO, designer và khách — chạy thật trên LabFlow: report lỗi JSON chạy lại trên đúng phiên bản + múi giờ ("máy em chạy được" vs staging UTC), thống kê bóng bàn bug, test chéo khi nhóm không có tester (Post Office Horizon 2019); soát chữ không kiểm được trong yêu cầu, câu hỏi đóng, ba bên + bảng ví dụ chạy được (v1 5/6 → v2 6/6), "ai KHÔNG được" (First American 2019, Mars Climate Orbiter 1999); so màn thật với spec designer trong Chrome headless (13 lệch → 0, tương phản WCAG, Robles v. Domino’s 2019); thư gửi giảng viên không thuật ngữ, dự báo Monte Carlo 68 %/85 % (TSB 2018); lab mốc dự án: bộ bốn vai + kiem-vai.sh.',
  lessons: [B1, B2, B3, B4, B5,
    {
      title: '7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7',
      slug: 'agl-7-6-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu: "máy em chạy được" và múi giờ, severity/priority, report thiếu môi trường, câu hỏi đóng, ví dụ biên "một tuần", "ai KHÔNG được", tương phản WCAG, thương lượng thiết kế, dự báo có xác suất, pipefail.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten questions drawn from the real runs of this chapter. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười câu lấy từ chính các lần chạy thật trong chương. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ7 },
    },
  ],
};
