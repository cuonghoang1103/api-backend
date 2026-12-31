/**
 * Chương 4 — Code review (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s04/; ./s04/_ma.mjs là tệp SINH (mã + output thật: Node 22.22.2, git 2.55.0, Java 25, PostgreSQL 16, GCC 16.1.1)
 * bởi scratchpad/agt/lab/ch4/tao-ma.mjs. Slug + title 4 bài cũ GIỮ NGUYÊN theo khung (agl-4-1 … agl-4-4);
 * thêm agl-4-5-lab và agl-4-6-quiz (đã thêm vào khung trong ../agile-teamwork.mjs).
 */
import { Q } from './_chung.mjs';
import B1 from './s04/b1-muc-dich.mjs';
import B2 from './s04/b2-viet-review.mjs';
import B3 from './s04/b3-nhan-review.mjs';
import B4 from './s04/b4-checklist.mjs';
import B5 from './s04/b5-lab.mjs';

const QUIZ4 = [
  Q('agl4-1', 'According to Bacchelli & Bird (Microsoft, 2013), what do modern code reviews mostly deliver besides finding defects?|||Theo Bacchelli & Bird (Microsoft, 2013), ngoài bắt lỗi, review hiện đại chủ yếu mang lại gì?', [
    'Faster compilation and shorter build times|||Biên dịch nhanh và giảm thời gian build',
    'Knowledge sharing and alternative solutions|||Chia sẻ kiến thức và tìm giải pháp khác',
    'Higher output per developer in lines of code|||Tăng số dòng mã mỗi lập trình viên viết',
    'Fewer meetings and shorter planning sessions|||Ít cuộc họp và thời gian lập kế hoạch ngắn hơn',
  ], 1, 'Reviewers learn how the code works and suggest other approaches. In the exercise, a useful sign is that two people can explain each screen.|||Người review hiểu thêm cách mã hoạt động và đề xuất cách làm khác. Trong bài tập, dấu hiệu dễ kiểm tra là mỗi màn hình có hai người giải thích được.'),
  Q('agl4-2', 'In the simulation, the leader reviews every PR and has three exam days in a busy iteration. What happened?|||Trong mô phỏng, trưởng nhóm review mọi PR và có ba ngày thi trong một iteration bận. Chuyện gì xảy ra?', [
    'Median wait stayed flat and all 30 PRs met the deadline|||Thời gian chờ không đổi, cả 30 PR đúng hạn',
    'Median wait hit nine days and 13 PRs missed the deadline|||Chờ trung vị chín ngày, 13 PR trễ hạn',
    'Rotation took nine days longer per PR than leader review|||Luân phiên chậm hơn trưởng nhóm review chín ngày mỗi PR',
    'All 30 PRs merged on time with shorter reviews|||Cả 30 PR merge đúng hạn với lượt review ngắn hơn',
  ], 1, 'One reviewer is a single point of failure. Lesson 4.1.|||Một người review là điểm chết duy nhất. Bài 4.1.'),
  Q('agl4-3', 'C2 writes "sai rồi, sửa đi" on the leader’s SQL concatenation and approves "to make the demo". What is the main problem?|||C2 viết "sai rồi, sửa đi" ở chỗ nối chuỗi SQL của trưởng nhóm rồi duyệt "cho kịp demo". Vấn đề chính là gì?', [
    'The comment gives too much implementation detail|||Bình luận nêu quá nhiều chi tiết triển khai',
    'The approval lets a known security issue through|||Lượt duyệt cho lỗi bảo mật đã biết lọt qua',
    'The junior reviewer lacks authority to comment|||Người review ít kinh nghiệm không có quyền góp ý',
    'The comment should be a nonblocking nitpick|||Bình luận nên là góp ý nhỏ không chặn merge',
  ], 1, 'issue (blocking) + evidence + proposal ⇒ Request changes. Lesson 4.2.|||issue (blocking) + bằng chứng + đề xuất ⇒ Request changes. Bài 4.2.'),
  Q('agl4-4', 'Which Conventional Comments label marks a trivial, nonblocking detail?|||Nhãn Conventional Comments nào đánh dấu chi tiết nhỏ không chặn merge?', [
    'issue|||issue',
    'todo|||todo',
    'nitpick|||nitpick',
    'suggestion|||suggestion',
  ], 2, 'Nitpicks are trivial preferences, non-blocking by nature. Lesson 4.2.|||Nitpick là sở thích nhỏ, bản chất không chặn. Bài 4.2.'),
  Q('agl4-5', 'An author replies "ok" and resolves a blocking thread themselves. Why does tra-loi.mjs report an error?|||Tác giả trả lời "ok" và tự đóng một luồng chặn. Vì sao tra-loi.mjs báo lỗi?', [
    'The reply must be written in English|||Phản hồi phải viết bằng tiếng Anh',
    'The reviewer must verify the fix first|||Người review phải kiểm bản sửa trước',
    'The lead must close all discussion threads|||Trưởng nhóm phải đóng mọi luồng thảo luận',
    'The author must push a replacement branch|||Tác giả phải push nhánh thay thế',
  ], 1, 'Reply "Fixed in <hash>" and let the reviewer resolve. Lesson 4.3.|||Trả lời "Đã sửa ở <hash>" và để người review đóng. Bài 4.3.'),
  Q('agl4-6', 'Author and reviewer have argued five rounds in a thread about 401 vs 200. Next step?|||Tác giả và người review đã cãi năm lượt trong một luồng về 401 hay 200. Bước tiếp?', [
    'Let the senior developer decide in the thread|||Để lập trình viên cấp cao quyết định trong luồng',
    'Call briefly and record the decision|||Gọi trao đổi ngắn rồi ghi quyết định',
    'Close the PR and reopen it after the sprint|||Đóng PR rồi mở lại sau sprint',
    'Ask the supervisor to decide the status code|||Nhờ người giám sát chọn mã trạng thái',
  ], 1, 'AC/BR → team agreement → a third person; never taste. Lesson 4.3.|||AC/BR → thoả thuận nhóm → người thứ ba; không bao giờ là sở thích. Bài 4.3.'),
  Q('agl4-7', 'Why is IDOR the bug reviewers miss most often?|||Vì sao IDOR là lỗi người review bỏ sót nhiều nhất?', [
    'The bug occurs only in older Java versions|||Lỗi chỉ xảy ra ở bản Java cũ',
    'The missing ownership check is easy to overlook|||Dễ bỏ sót bước kiểm tra chủ sở hữu',
    'The linter reports it only on release builds|||Linter chỉ báo lỗi ở bản build phát hành',
    'The bug requires SQL string concatenation|||Lỗi cần SQL ghép chuỗi',
  ], 1, 'A request from one account exposed another account’s private booking in the lab. A reviewer needs to test what happens when the caller owns a different record.|||Trong lab, yêu cầu từ một tài khoản làm lộ lịch đặt riêng của tài khoản khác. Người review cần thử trường hợp bên gọi chỉ sở hữu bản ghi khác.'),
  Q('agl4-8', 'Why does the fixed API return 404 instead of 403 for another user’s private booking?|||Vì sao API đã sửa trả 404 thay vì 403 cho lịch đặt riêng của người khác?', [
    'A 404 avoids the cost of checking permissions|||Mã 404 tránh chi phí kiểm tra quyền',
    'A 403 would reveal that the booking exists|||Mã 403 sẽ tiết lộ lịch đặt có tồn tại',
    'Spring Boot cannot return 403 for a GET|||Spring Boot không trả được 403 cho GET',
    'The manager receives 404 for every booking|||Quản lý nhận 404 cho mọi lịch đặt',
  ], 1, 'And users who are allowed (lab manager, BR-07) still get 200. Lesson 4.4.|||Và người được phép (quản lý lab, BR-07) vẫn nhận 200. Bài 4.4.'),
  Q('agl4-9', 'What would have caught Apple’s "goto fail" (CVE-2014-1266) besides human review?|||Ngoài con người review, thứ gì đã có thể bắt lỗi "goto fail" của Apple (CVE-2014-1266)?', [
    'A faster compiler with more optimization passes|||Trình biên dịch nhanh hơn với nhiều lượt tối ưu',
    'Compiler warnings and a negative signature test|||Cảnh báo trình biên dịch và test chữ ký sai',
    'Squash merges and a shorter commit history|||Squash merge và lịch sử commit ngắn hơn',
    'Code owners and a required senior approval|||Code owner và yêu cầu duyệt của cấp cao',
  ], 1, 'In the rebuilt version, gcc -Wall pointed at the duplicated line. Lesson 4.4.|||Ở bản dựng lại, gcc -Wall chỉ thẳng vào dòng lặp. Bài 4.4.'),
  Q('agl4-10', 'PR #33 was approved by C1, then C2 pushed another commit. With the LabFlow protection rules, what happens?|||PR #33 được C1 duyệt, rồi C2 đẩy thêm một commit. Với luật bảo vệ của LabFlow, chuyện gì xảy ra?', [
    'The earlier approval still allows the merge|||Lượt duyệt trước vẫn cho phép merge',
    'The earlier approval becomes stale|||Lượt duyệt trước hết hiệu lực',
    'GitHub deletes the branch after the new push|||GitHub xoá nhánh sau lần push mới',
    'The author needs a new PR for the commit|||Tác giả cần PR mới cho commit',
  ], 1, '"Dismiss stale pull request approvals when new commits are pushed": an approval covers only code that was read. Lesson 4.5.|||"Dismiss stale pull request approvals when new commits are pushed": lượt duyệt chỉ bao phủ phần mã đã được đọc. Bài 4.5.'),
];

export default {
  title: 'Chapter 4 — Code review|||Chương 4 — Code review',
  description: 'Code review nhìn từ vai trưởng nhóm, chạy thật trên PR của chính trưởng nhóm LabFlow: review để cùng hiểu và mô phỏng ba cách chia người review; viết nhận xét có nhãn, bằng chứng, đề xuất và làm cho việc chặn trưởng nhóm an toàn; nhận góp ý, kết thúc bất đồng, xử lý người review khó; checklist theo ưu tiên với IDOR/SQL injection tấn công thật trên PostgreSQL và goto fail dựng lại; lab mốc dự án: CODEOWNERS, xoay vòng cả kỳ, luật bảo vệ main.',
  lessons: [B1, B2, B3, B4, B5,
    {
      title: '4.6 — Chapter 4 quiz|||4.6 — Kiểm tra Chương 4',
      slug: 'agl-4-6-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu: review để làm gì, điểm chết "trưởng nhóm duyệt hết", nhận xét không nhãn + APPROVE, nitpick, tự đóng luồng chặn, cãi quá hai lượt, vì sao IDOR khó thấy, 404 thay 403, goto fail, duyệt cũ bị bỏ.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten questions drawn from the real runs of this chapter. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười câu lấy từ chính các lần chạy thật trong chương. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ4 },
    },
  ],
};
