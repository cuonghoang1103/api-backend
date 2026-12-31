/**
 * Chương 3 — Nhánh, commit và pull request (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s03/; ./s03/_ma.mjs là tệp SINH (mã + output thật: git 2.55.0, Node 22.22.2, Java 25, Flyway 12.4.0,
 * PostgreSQL 16) bởi scratchpad/agt/lab/ch3/tao-ma.mjs. Slug + title 4 bài cũ GIỮ NGUYÊN theo khung (agl-3-1 … agl-3-4);
 * thêm agl-3-5-lab và agl-3-6-quiz (đã thêm vào khung trong ../agile-teamwork.mjs).
 */
import { Q } from './_chung.mjs';
import B1 from './s03/b1-quy-uoc.mjs';
import B2 from './s03/b2-pr-tot.mjs';
import B3 from './s03/b3-ci.mjs';
import B4 from './s03/b4-merge.mjs';
import B5 from './s03/b5-lab.mjs';

const QUIZ3 = [
  Q('agl3-1', 'Why does LabFlow put the ticket ID (LF-21) as the scope of every commit message?|||Vì sao LabFlow đặt mã ticket (LF-21) làm scope của mọi lời nhắn commit?', [
    'To meet the required Conventional Commits format|||Để đáp ứng định dạng bắt buộc của Conventional Commits',
    'To trace commits back to tickets and owners|||Để lần từ commit về ticket và người phụ trách',
    'To let GitHub accept the branch for review|||Để GitHub chấp nhận nhánh cho review',
    'To shorten every commit message automatically|||Để tự rút gọn thông điệp commit',
  ], 1, 'The scope is a team choice on top of the standard; LabFlow chose traceability. Lesson 3.1.|||Scope là lựa chọn của nhóm đặt trên chuẩn chung; LabFlow chọn truy vết. Bài 3.1.'),
  Q('agl3-2', 'C5 reinstalled their laptop and a commit "xong màn báo hỏng" reached the branch. What caught it?|||C5 cài lại máy và commit "xong màn báo hỏng" lọt lên nhánh. Cái gì bắt được nó?', [
    'The local commit-msg hook rejected it|||Hook commit-msg cục bộ từ chối commit',
    'CI checked every commit on the branch|||CI kiểm tra từng commit trên nhánh',
    'Git validated the subject on push|||Git kiểm tra tiêu đề khi push',
    'The reviewer spotted it during merge|||Người review phát hiện khi merge',
  ], 1, 'core.hooksPath was not set on the new clone, so the hook never ran. Hooks are convenience; the required CI check is the rule. Lesson 3.1.|||Bản clone mới chưa đặt core.hooksPath nên hook không chạy. Hook là tiện lợi; check CI bắt buộc mới là luật. Bài 3.1.'),
  Q('agl3-3', 'C4’s branch has CI green, 495 changed lines (452 generated INSERTs), two screens and 10 formatting-only lines in menu.js. What should happen?|||Nhánh của C4 CI xanh, 495 dòng đổi (452 dòng INSERT sinh ra), hai màn và 10 dòng chỉ đổi định dạng trong menu.js. Nên làm gì?', [
    'Merge the whole branch because CI passed|||Merge cả nhánh vì CI đã qua',
    'Split screens and seed data|||Tách màn hình và dữ liệu mẫu',
    'Ask two reviewers to approve the combined diff|||Nhờ hai người duyệt toàn bộ diff gộp',
    'Squash the commits into a single change|||Gộp các commit thành một thay đổi',
  ], 1, 'Green CI says nothing about whether a human can review it; the reformat also creates conflicts for everyone. Lesson 3.2.|||CI xanh không nói gì về chuyện con người review nổi hay không; phần định dạng lại còn tạo xung đột cho cả nhóm. Bài 3.2.'),
  Q('agl3-4', 'What does the xz-utils backdoor (CVE-2024-3094, disclosed 29/03/2024) teach about code review?|||Cửa hậu xz-utils (CVE-2024-3094, công bố 29/03/2024) dạy gì về code review?', [
    'Trust changes from established maintainers|||Tin thay đổi của người bảo trì lâu năm',
    'Review binary fixtures and generated files|||Review fixture nhị phân và tệp sinh tự động',
    'Reserve reviews for senior developers|||Dành việc review cho lập trình viên cấp cao',
    'Focus on changes in compression algorithms|||Tập trung vào thay đổi thuật toán nén',
  ], 1, 'Keep generated files out of feature PRs and review them deliberately. Lesson 3.2.|||Tách tệp sinh tự động khỏi PR tính năng và review chúng có chủ đích. Bài 3.2.'),
  Q('agl3-5', 'PR #1 (V3__dat_lich.sql) and PR #2 (V3__muon_tra.sql) are both green and touch different files. #2 merges, then #1 merges. What happens on main?|||PR #1 (V3__dat_lich.sql) và PR #2 (V3__muon_tra.sql) đều xanh và chạm các tệp khác nhau. #2 merge, rồi #1 merge. Điều gì xảy ra trên main?', [
    'Git reports a conflict between the SQL files|||Git báo xung đột giữa hai tệp SQL',
    'Flyway applies both files in merge order|||Flyway áp dụng hai tệp theo thứ tự merge',
    'Flyway reports duplicate version 3 migrations|||Flyway báo trùng migration phiên bản 3',
    'GitHub rejects the second merge automatically|||GitHub tự từ chối lượt merge thứ hai',
  ], 2, 'With checks in loose mode, #1’s green result was computed on an older main. Lesson 3.3.|||Khi check ở chế độ loose, kết quả xanh của #1 được tính trên main cũ. Bài 3.3.'),
  Q('agl3-6', 'Which rule requires checks against the latest base branch before merge?|||Quy tắc nào yêu cầu kiểm tra với bản mới nhất của nhánh nền trước khi merge?', [
    'Require a pull request before merging|||Yêu cầu pull request trước khi merge',
    'Require up-to-date branches before merge|||Yêu cầu cập nhật nhánh trước khi merge',
    'Delete the source branch automatically|||Tự xoá nhánh nguồn',
    'Allow squash merging on the target branch|||Cho phép squash merge trên nhánh đích',
  ], 1, 'GitHub calls it "strict"; a merge queue gives the same guarantee without asking authors to update. Lesson 3.3.|||GitHub gọi là "strict"; merge queue cho cùng bảo đảm mà không bắt tác giả tự cập nhật. Bài 3.3.'),
  Q('agl3-7', 'In the lab’s Flyway configuration, what happened after reverting the file for an applied version 4 migration?|||Với cấu hình Flyway trong lab, chuyện gì xảy ra khi hoàn tác tệp migration phiên bản 4 đã áp dụng?', [
    'It drops the table from the reverted migration|||Nó xoá bảng của migration đã hoàn tác',
    'It fails validation because the file is missing|||Nó lỗi validation vì thiếu tệp',
    'It applies nothing and leaves version 4 intact|||Không áp dụng gì và giữ nguyên phiên bản 4',
    'It rebuilds the missing migration from history|||Nó dựng lại migration thiếu từ lịch sử',
  ], 2, 'Migrations only move forward: undo with a new migration (V5__xoa_ngay_nghi.sql). Lesson 3.3.|||Migration chỉ đi tới: hoàn tác bằng migration mới (V5__xoa_ngay_nghi.sql). Bài 3.3.'),
  Q('agl3-8', 'In Bash without pipefail, why can node --test piped through grep and head report success after a failed test?|||Trong Bash không bật pipefail, vì sao node --test qua grep và head có thể báo thành công dù test lỗi?', [
    'The test runner ignores syntax errors in CI|||Trình chạy test bỏ qua lỗi cú pháp trong CI',
    'The pipeline reports the last command’s status|||Pipeline báo trạng thái của lệnh cuối',
    'The grep filter removes the failed test status|||Bộ lọc grep xoá trạng thái test lỗi',
    'CI reuses the previous successful result|||CI dùng lại kết quả thành công trước đó',
  ], 1, 'CI is code — break something on purpose to prove each check can go red. Lesson 3.3.|||CI cũng là code — cố ý làm hỏng để chứng minh mỗi bước kiểm có thể chuyển đỏ. Bài 3.3.'),
  Q('agl3-9', 'C2’s PR conflicts with C1’s merged PR in dat-lich/routes.js. Both added a route for different screens. Best action?|||PR của C2 xung đột với PR đã merge của C1 ở dat-lich/routes.js. Cả hai thêm route cho hai màn khác nhau. Làm gì là tốt nhất?', [
    'Remove the markers and keep both import lists|||Xoá dấu xung đột và giữ hai danh sách import',
    'Accept the incoming version for the whole file|||Nhận bản từ nhánh kia cho toàn bộ tệp',
    'Keep both routes, confirm intent and run CI|||Giữ hai route, xác nhận ý định rồi chạy CI',
    'Ask the other author to revert their change|||Nhờ tác giả kia hoàn tác thay đổi',
  ], 2, 'Deleting the markers produced two "export default [" — CI went red. Lesson 3.4.|||Xoá dấu đánh dấu sinh ra hai "export default [" — CI chuyển đỏ. Bài 3.4.'),
  Q('agl3-10', 'tep-nong.mjs shows menu.js touched by 5 people and routes.js by 4. What does the leader do at the next planning?|||tep-nong.mjs cho thấy menu.js bị 5 người sửa và routes.js bị 4 người. Trưởng nhóm làm gì ở buổi planning tới?', [
    'Reserve those files for the team lead alone|||Dành riêng hai tệp đó cho trưởng nhóm',
    'Register menu and route placeholders in one PR|||Thêm mục menu và route tạm trong một PR',
    'Replace squash merges with merge commits|||Đổi squash merge sang merge commit',
    'Schedule each merge at a different time|||Xếp mỗi lần merge vào một giờ khác nhau',
  ], 1, 'Same day, same branches: 0 conflicts and C2’s diff was exactly one file. Lesson 3.4.|||Cùng ngày, cùng nhánh: 0 xung đột và diff của C2 đúng một tệp. Bài 3.4.'),
];

export default {
  title: 'Chapter 3 — Branches, commits and pull requests|||Chương 3 — Nhánh, commit và pull request',
  description: 'Quy trình Git của đội nhìn từ vai trưởng nhóm, chạy thật trên repo LabFlow 5 người: quy ước nhánh/commit theo ticket và báo cáo đóng góp theo màn; PR nhỏ + script tự soát; CI nhóm (commit, test, thứ tự migration, Flyway trên PostgreSQL) và ba lần dấu xanh nói dối; xung đột, tệp nóng, PR khung ở planning, chính sách squash; lab mốc dự án và diễn tập cả nhóm.',
  lessons: [B1, B2, B3, B4, B5,
    {
      title: '3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3',
      slug: 'agl-3-6-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu: scope là mã ticket, hook vs CI, PR to dù CI xanh, bài học xz 2024, hai migration V3, nhánh phải cập nhật, revert migration trên CSDL dùng chung, ống lệnh nuốt mã thoát, giải xung đột theo nghĩa, tệp nóng và PR khung.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten questions drawn from the real runs of this chapter. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười câu lấy từ chính các lần chạy thật trong chương. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ3 },
    },
  ],
};
