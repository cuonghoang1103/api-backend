/**
 * Chương 5 — Viết tài liệu kỹ thuật (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s05/; ./s05/_ma.mjs là tệp SINH (mã + output thật: Node 22.22.2, node:22-alpine 22.23.5 trong container, git 2.55.0)
 * bởi scratchpad/agt/lab/ch5/tao-ma.mjs (chạy lại tất cả: lab/ch5/chay-het.sh). Slug + title 4 bài cũ GIỮ NGUYÊN theo khung
 * (agl-5-1 … agl-5-4); thêm agl-5-5-lab và agl-5-6-quiz (đã thêm vào khung trong ../agile-teamwork.mjs).
 */
import { Q } from './_chung.mjs';
import B1 from './s05/b1-readme.mjs';
import B2 from './s05/b2-adr.mjs';
import B3 from './s05/b3-rfc.mjs';
import B4 from './s05/b4-postmortem.mjs';
import B5 from './s05/b5-lab.mjs';

const QUIZ5 = [
  Q('agl5-1', 'Why is the author of a README the worst person to test it?|||Vì sao tác giả README là người kiểm nó kém nhất?', [
    'The author types commands too quickly|||Tác giả gõ lệnh quá nhanh',
    'Existing tools and habits hide missing steps|||Công cụ sẵn có và thói quen che bước bị thiếu',
    'The author cannot run the container locally|||Tác giả không chạy được container cục bộ',
    'The author tests only on the intended platform|||Tác giả chỉ thử trên nền tảng dự kiến',
  ], 1, 'In the real run, "copy .env.example" was missing because the author’s .env existed since week 1. Lesson 5.1.|||Trong lần chạy thật, bước "chép .env.example" bị thiếu vì .env của tác giả có từ tuần 1. Bài 5.1.'),
  Q('agl5-2', 'Running the team README in a clean container for the first time also revealed…|||Lần đầu chạy README nhóm trong container sạch còn phát hiện ra…',
    ['The README was the only source of errors|||README là nguồn lỗi duy nhất',
      'The project’s npm test command failed|||Lệnh npm test của dự án bị lỗi',
      'Node had a security issue in the container|||Node có lỗi bảo mật trong container',
      'Docker needed network access for the build|||Docker cần mạng để build'],
    1, 'node --test test/ did not accept a directory; nobody ran tests through npm test. Lesson 5.1.|||node --test test/ không nhận thư mục; chưa ai chạy test qua npm test. Bài 5.1.'),
  Q('agl5-3', 'How should the "who owns which screen" table in the README be kept correct?|||Nên giữ bảng "ai phụ trách màn nào" trong README đúng bằng cách nào?', [
    'Have the leader edit both files every week|||Để trưởng nhóm sửa cả hai tệp mỗi tuần',
    'Generate it from the CSV and check it in CI|||Sinh từ CSV rồi kiểm tra trong CI',
    'Remove it and use the grading sheet instead|||Xoá bảng và dùng bảng chấm điểm thay thế',
    'Keep a manually updated copy in team chat|||Giữ bản cập nhật thủ công trong nhóm chat',
  ], 1, 'One source of truth; ban-do.mjs --kiem caught the forgotten S24 row. Lesson 5.1.|||Một nguồn sự thật; ban-do.mjs --kiem bắt được dòng S24 bị quên. Bài 5.1.'),
  Q('agl5-4', 'The team changes its mind about an accepted ADR. What is the right move?|||Nhóm đổi ý về một ADR đã chấp nhận. Làm thế nào là đúng?', [
    'Rewrite the decision in the accepted ADR|||Viết lại quyết định trong ADR đã duyệt',
    'Delete the old ADR and reuse its number|||Xoá ADR cũ rồi dùng lại số đó',
    'Link a new ADR that replaces the old one|||Liên kết ADR mới thay thế bản cũ',
    'Announce the new decision in team chat|||Báo quyết định mới trong chat nhóm',
  ], 2, 'Nygard: decisions can be "superseded" with a reference to the replacement. ADR 0007 superseded 0003. Lesson 5.2.|||Nygard: quyết định có thể "bị thay thế" kèm liên kết tới bản thay. ADR 0007 thay 0003. Bài 5.2.'),
  Q('agl5-5', 'Two branches both created ADR 0005 and git merged them without conflict. Why did git not notice?|||Hai nhánh cùng tạo ADR 0005 và git merge không xung đột. Vì sao git không thấy?', [
    'Git ignores the contents of Markdown files|||Git bỏ qua nội dung tệp Markdown',
    'The same number appeared in different files|||Cùng số xuất hiện trong hai tệp khác nhau',
    'A force push resolved the conflict automatically|||Force push tự xử lý xung đột',
    'The ADRs were stored outside version control|||ADR được lưu ngoài hệ quản lý phiên bản',
  ], 1, 'adr.mjs kiem caught it. Lesson 5.2 and 3.3.|||adr.mjs kiem bắt được. Bài 5.2 và 3.3.'),
  Q('agl5-6', 'In RFC-001 the "no AI" option wins the weighted matrix. What went wrong?|||Ở RFC-001 phương án "không AI" thắng ma trận trọng số. Sai ở đâu?', [
    'The team used weights that were too small|||Nhóm dùng trọng số quá nhỏ',
    'The team ignored the highest total score|||Nhóm bỏ qua tổng điểm cao nhất',
    'Hard constraints were checked too late|||Ràng buộc bắt buộc được kiểm tra quá muộn',
    'The team compared too many options at once|||Nhóm so sánh quá nhiều lựa chọn cùng lúc',
  ], 2, 'Constraints filter; weights rank what is left. Lesson 5.3.|||Ràng buộc để lọc; trọng số để xếp hạng phần còn lại. Bài 5.3.'),
  Q('agl5-7', 'When option A was scored "by feeling", what did the sensitivity check show?|||Khi phương án A được chấm "theo cảm tính", phép thử độ nhạy cho thấy gì?', [
    'Option B won across all tested weights|||Phương án B thắng với mọi trọng số đã thử',
    'Small weight changes flipped the winner|||Đổi nhẹ trọng số làm đổi phương án thắng',
    'Option A won across all tested weights|||Phương án A thắng với mọi trọng số đã thử',
    'The ranking changed only after removing a criterion|||Thứ hạng chỉ đổi khi bỏ một tiêu chí',
  ], 1, 'With honest scores B never flipped; with optimistic scores it led by 2. Lesson 5.3.|||Với điểm trung thực B không bao giờ lật; với điểm lạc quan nó chỉ hơn 2. Bài 5.3.'),
  Q('agl5-8', 'A filter masks both full names from the user table. It also masks “hoa” in a question about flowers. What went wrong?|||Bộ lọc che được hai họ tên trong bảng người dùng, nhưng cũng che chữ “hoa” trong câu hỏi về hoa. Lỗi gì xảy ra?', [
    'The filter stopped recognizing email addresses|||Bộ lọc ngừng nhận ra địa chỉ email',
    'The filter masked a common word as a name|||Bộ lọc che nhầm từ thường thành tên',
    'The script exceeded the time budget|||Script vượt giới hạn thời gian',
    'The script exposed previously masked IDs|||Script để lộ ID từng được che',
  ], 1, 'The filter treats a common word as a name. Matching a user table can hide useful text and still miss sensitive details, so omit private data before sending the question.|||Bộ lọc nhầm từ thông thường với tên riêng. So với bảng người dùng có thể che nhầm chữ hữu ích mà vẫn bỏ sót dữ liệu nhạy cảm, nên loại dữ liệu riêng trước khi gửi câu hỏi.'),
  Q('agl5-9', 'Which duration did the fictional staging incident timeline report as longest?|||Trong tình huống giả định trên staging, khoảng thời gian nào dài nhất theo nhật ký?', [
    'Repair took 11 hours and 29 minutes|||Sửa lỗi mất 11 giờ 29 phút',
    'Detection took 11 hours and 29 minutes|||Phát hiện lỗi mất 11 giờ 29 phút',
    'Recovery took 21 hours and 15 minutes|||Khôi phục mất 21 giờ 15 phút',
    'Review took 12 hours and 30 minutes|||Đánh giá mất 12 giờ 30 phút',
  ], 1, 'Same lesson as GitLab 2017: alerts sent where nobody looks are no alerts. Lesson 5.4.|||Cùng bài học với GitLab 2017: cảnh báo gửi tới nơi không ai nhìn thì không phải cảnh báo. Bài 5.4.'),
  Q('agl5-10', 'Which is a good postmortem action item?|||Hành động khắc phục nào trong postmortem là tốt?', [
    'Everyone reviews all migration files more carefully|||Mọi người xem kỹ hơn mọi tệp migration',
    'C1 learns the migration rules after the incident|||C1 học quy tắc migration sau sự cố',
    'C1 adds a CI migration gate by 26 February in LF-70|||C1 thêm kiểm tra migration trong CI trước 26/02',
    'The team avoids database migrations next sprint|||Nhóm tránh migration CSDL ở sprint tới',
  ], 2, 'Specific, checkable, one owner, a date, a ticket. Lesson 5.4.|||Cụ thể, kiểm được, một chủ, một hạn, một ticket. Bài 5.4.'),
];

export default {
  title: 'Chapter 5 — Technical writing|||Chương 5 — Viết tài liệu kỹ thuật',
  description: 'Tài liệu nhóm được kiểm như mã, chạy thật trên LabFlow: README chạy thử trong container sạch (bắt cả npm test hỏng của dự án) với bảng màn → người sinh từ CSV; sổ ADR mẫu Nygard với công cụ moi/chap-nhan/ds/kiem (bắt hai ADR 0005, ADR thay thế sau sự cố); RFC trợ lý AI với ma trận lọc ràng buộc, thử độ nhạy, đo dữ liệu gửi ra ngoài và thử che dữ liệu cá nhân (Samsung 2023); postmortem không đổ lỗi dựng dòng thời gian từ git + CI + chat (GitLab 2017); lab mốc dự án: một bước CI cho mọi tài liệu.',
  lessons: [B1, B2, B3, B4, B5,
    {
      title: '5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5',
      slug: 'agl-5-6-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu: vì sao tác giả không kiểm được README, npm test hỏng, bảng phân công sinh tự động, thay ADR, hai ADR 0005, ràng buộc cứng trong ma trận, điểm cảm tính, che dữ liệu cá nhân, thời gian phát hiện sự cố, hành động khắc phục tốt.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten questions drawn from the real runs of this chapter. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười câu lấy từ chính các lần chạy thật trong chương. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ5 },
    },
  ],
};
