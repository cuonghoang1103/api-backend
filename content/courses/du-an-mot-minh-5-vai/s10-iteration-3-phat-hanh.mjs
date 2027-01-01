/**
 * Chương 10 — Iteration 3, chất lượng phi chức năng & phát hành (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 5 bài kiến thức (10.1–10.5), 1 bài Lab diễn tập phát hành trên CT Work LF #2 (10.6, dm5-10-lab) và bài kiểm tra 10 câu (10.7, dm5-10-quiz) đúng quy định KE-HOACH.md.
 */
import { Q } from './_chung.mjs';
import B1 from './s10/b1-code-freeze.mjs';
import B2 from './s10/b2-bao-mat-api.mjs';
import B3 from './s10/b3-hieu-nang.mjs';
import B4 from './s10/b4-release-deploy.mjs';
import B5 from './s10/b5-report6-user-guides.mjs';
import B6 from './s10/b6-lab.mjs';

const QUIZ10 = [
  Q('dm5-10-q1',
    'What is the main difference between Feature Freeze, Code Freeze, and Hard Freeze during Iteration 3?|||Sự khác nhau chính giữa Feature Freeze, Code Freeze và Hard Freeze trong Iteration 3 là gì?',
    [
      'Stop coding at all three gates and use the different names for different reports|||Dừng code ở cả ba mốc và dùng tên khác nhau cho từng báo cáo',
      'Stop new features, then restrict fixes, then lock the release|||Dừng tính năng mới, rồi giới hạn bản sửa, cuối cùng khoá bản phát hành',
      'Freeze features, then freeze tests, then delete old branches|||Đóng băng tính năng, rồi test, cuối cùng xoá nhánh cũ',
      'Freeze code first, then allow features until the final review|||Chốt code trước rồi thêm tính năng đến buổi review cuối',
    ],
    1,
    'The three-stage funnel tightens change risk step by step and enforces consistent, verified releases, avoiding last-minute regressions (Brooks 20–50%) and unverified manual deployments like Knight Capital (2012). Lesson 10.1.|||Phễu khoá ba tầng siết rủi ro thay đổi theo từng nấc và buộc kiểm chứng đồng bộ bản phát hành, tránh lỗi hồi quy phút chót (Brooks 20–50%) và triển khai thủ công thiếu kiểm chứng như Knight Capital (2012). Bài 10.1.'),

  Q('dm5-10-q2',
    'Two days after Code Freeze, you discover: (A) a Student can approve their own reservation via curl, and (B) a dashboard badge color is 2 shades too light. How should hats C1 + C5 triage them?|||Hai ngày sau Code Freeze, bạn phát hiện: (A) Student tự duyệt lịch của mình qua curl, và (B) màu huy hiệu trên dashboard hơi nhạt hơn thiết kế. Mũ C1 + C5 phải phân loại thế nào?',
    [
      'Fix both issues in one patch because the freeze applies only to new features|||Sửa cả hai trong một bản vá vì mốc đóng băng chỉ áp dụng cho tính năng mới',
      'Defer both issues because the code is frozen|||Dời cả hai lỗi vì code đã chốt',
      'Fix the authorization bug with a regression test and defer the cosmetic change|||Sửa lỗi phân quyền kèm test hồi quy rồi dời phần chỉnh giao diện',
      'Fix the visible badge first to improve the demo|||Sửa nhãn dễ thấy trước để cải thiện demo',
    ],
    2,
    'Ruthless triage fixes P0 security blockers immediately with full regression while refusing low-value P3 cosmetic tweaks that risk fresh regressions. Lesson 10.1.|||Phân loại dứt khoát vá ngay lỗi chặn bảo mật P0 kèm hồi quy, đồng thời từ chối sửa thẩm mỹ P3 dễ gây lỗi lây. Bài 10.1.'),

  Q('dm5-10-q3',
    'When cutting an unfinished P2 screen cleanly during Week 9, which step is ESSENTIAL to avoid losing credibility with the defense panel?|||Khi cắt gọn một màn hình P2 chưa kịp làm ở Tuần 9, bước nào là BẮT BUỘC để không mất uy tín trước hội đồng?',
    [
      'Keep the menu link and show a work-in-progress message until the screen is ready|||Giữ link trên menu rồi báo đang làm đến khi màn hình xong',
      'Remove entry points and update the backlog and scope documents|||Bỏ lối vào rồi cập nhật backlog và tài liệu phạm vi',
      'Keep the screen in scope until the final report|||Giữ màn trong phạm vi đến báo cáo cuối',
      'Ship the incomplete screen with untested errors|||Phát hành màn chưa hoàn tất khi chưa kiểm thử',
    ],
    1,
    'Clean scope cuts keep SRS, Tracking, RTM, and live UI 100% consistent, and preserve exception tests on core screens. Lesson 10.1.|||Cắt phạm vi sạch giữ SRS, Tracking, RTM và giao diện thật khớp 100%, đồng thời giữ đủ ca kiểm thử nhánh lỗi ở các màn lõi. Bài 10.1.'),

  Q('dm5-10-q4',
    'During your C5 red-team check, Student A copies their valid JWT and sends GET /api/v1/reservations/{studentB_id} via curl, receiving 200 OK with Student B\'s details. What vulnerability is this?|||Trong phiên tự tấn công của C5, Student A dùng JWT hợp lệ của mình gọi GET /api/v1/reservations/{studentB_id} qua curl và nhận 200 OK kèm dữ liệu của Student B. Đây là lỗ hổng gì?',
    [
      'Broken object authorization on the booking id|||Lỗi phân quyền theo ID lượt đặt',
      'Cross-site scripting through the approval form\'s input field|||XSS qua trường nhập trên form duyệt',
      'SQL injection in the database query|||SQL injection trong truy vấn cơ sở dữ liệu',
      'Missing authentication on the endpoint|||Thiếu xác thực ở endpoint',
    ],
    0,
    'Authentication and role checks are NOT enough, every {id} endpoint must also verify object ownership on the server (returning 403 or 404). Lesson 10.2.|||Xác thực và kiểm vai trò là CHƯA đủ, mọi endpoint theo {id} còn phải kiểm quyền sở hữu ở server (trả 403 hoặc 404). Bài 10.2.'),

  Q('dm5-10-q5',
    'Which pre-demo Spring Boot hardening pair prevents BOTH sensitive Actuator exposure (management.endpoints.web.exposure.include=*) AND 1-click OOM Denial of Service via ?size=1000000 (OWASP API4:2023)?|||Cặp chốt làm cứng Spring Boot nào trước demo chặn ĐỒNG THỜI việc mở toang Actuator (management.endpoints.web.exposure.include=*) VÀ lỗi từ chối dịch vụ OOM bằng ?size=1000000 (OWASP API4:2023)?',
    [
      'Expose every Actuator route and hide sensitive fields only in the UI|||Mở mọi route Actuator và chỉ che trường nhạy cảm trên UI',
      'Expose only health publicly and enforce a maximum page size on the server|||Chỉ công khai health và giới hạn kích thước trang ở máy chủ',
      'Disable PostgreSQL foreign keys and hide the /actuator URL from React menus|||Tắt khoá ngoại PostgreSQL và ẩn đường dẫn /actuator khỏi menu React',
      'Increase container RAM to 64 GB while keeping /actuator/heapdump public|||Tăng RAM container lên 64 GB và vẫn để công khai /actuator/heapdump',
    ],
    1,
    'Exposing * is a severe misconfiguration even when /actuator/env masks secret values (it still leaks config structure/paths, and /heapdump can leak secrets in RAM); enforcing maxPageSize blocks 1-click OWASP API4 resource exhaustion. Lessons 10.2 & 10.3.|||Mở * luôn là lỗi cấu hình nghiêm trọng kể cả khi /actuator/env che giá trị bí mật (vẫn lộ cấu trúc cấu hình/đường dẫn, còn /heapdump có thể chứa bí mật trong RAM); khoá trần maxPageSize chặn đòn cạn tài nguyên OWASP API4. Bài 10.2 & 10.3.'),

  Q('dm5-10-q6',
    'Why must your pre-demo performance check use a right-sized synthetic dataset (e.g., 5,000–20,000 rows) AND measure p95 latency rather than relying on 5 demo rows and averages?|||Vì sao kiểm tra hiệu năng trước demo phải dùng dữ liệu giả quy mô vừa đủ (vd 5.000–20.000 dòng) VÀ đo phân vị p95 thay vì chỉ dùng 5 dòng mẫu và số trung bình?',
    [
      'To expose query bottlenecks and measure tail latency|||Để phát hiện truy vấn chậm và đo độ trễ ở nhóm chậm nhất',
      'To ensure PostgreSQL can create indexes only after the table has enough rows|||Để PostgreSQL chỉ tạo index sau khi bảng có đủ dòng',
      'Because you must always deploy 20,000 dummy rows during your live 15-minute defense|||Vì bạn bắt buộc phải để nguyên 20.000 dòng rác lúc tập trình bày 15 phút',
      'Because p95 is always smaller than the average|||Vì p95 luôn nhỏ hơn giá trị trung bình',
    ],
    0,
    'Keep seed-perf.sql separate from clean seed-demo.sql: realistic row counts expose real bottlenecks, and p95 reveals true user experience (Jakob Nielsen thresholds). Lesson 10.3.|||Tách riêng seed-perf.sql với seed-demo.sql sạch: dữ liệu đủ dày làm lộ nút thắt thật và p95 phản ánh đúng trải nghiệm người dùng (ngưỡng Jakob Nielsen). Bài 10.3.'),

  Q('dm5-10-q7',
    'You already tagged and submitted v1.0 for Software Package Version 1, then spot a P1 bug an hour later. What is the RIGHT release-engineering action?|||Bạn vừa gắn tag và nộp v1.0 cho Software Package Version 1, một giờ sau phát hiện một lỗi P1. Hành động chuẩn kỹ nghệ phát hành là gì?',
    [
      'Move the existing tag to the corrected commit to preserve the submitted version number|||Chuyển tag cũ sang commit đã sửa để giữ số phiên bản đã nộp',
      'Review the fix, create a new annotated tag and keep the submitted version intact|||Review bản sửa, tạo tag có chú thích mới rồi giữ nguyên phiên bản đã nộp',
      'Edit the code directly inside the submitted zip file without committing to Git|||Sửa code trực tiếp bên trong file zip nộp mà không commit lên Git',
      'Switch the demo laptop to a local unmerged branch during presentation|||Chuyển laptop demo sang nhánh local chưa merge lúc thuyết trình',
    ],
    1,
    'Submitted tags are immutable audit markers, never rewrite or move them; increment cleanly to a new patch tag with updated Release Notes. Lesson 10.4.|||Tag đã nộp là mốc kiểm toán bất biến, không bao giờ ghi đè hay dời đi; hãy tăng sang tag vá mới kèm Release Notes cập nhật. Bài 10.4.'),

  Q('dm5-10-q8',
    'What is the core operational lesson from the January 31, 2017 GitLab.com database outage — and how does it apply to your LabFlow release?|||Bài học vận hành cốt lõi từ sự cố mất CSDL GitLab.com ngày 31/01/2017 là gì — và nó áp vào bản phát hành LabFlow thế nào?',
    [
      'Keep multiple backup copies and verify only their file sizes before submission|||Giữ nhiều bản sao rồi chỉ kiểm tra kích thước file trước khi nộp',
      'Test restores and clean starts before trusting a backup|||Thử phục hồi và khởi động sạch trước khi tin bản sao lưu',
      'Always bundle your live .env file inside the backup zip so restore is faster|||Luôn kẹp sẵn file .env thật vào zip sao lưu để khôi phục nhanh hơn',
      'Rely on the database volume to recover the data after a failed deployment|||Dựa vào volume của cơ sở dữ liệu để khôi phục dữ liệu sau khi triển khai lỗi',
    ],
    1,
    'All five of GitLab\'s backup mechanisms failed when needed because restores were not verified routinely, proving why clean-machine & restore drills are mandatory DoD items. Lesson 10.4.|||Cả năm cơ chế sao lưu của GitLab đều trục trặc khi cần vì không được kiểm thử phục hồi định kỳ, chứng minh vì sao diễn tập máy sạch & restore là mục DoD bắt buộc. Bài 10.4.'),

  Q('dm5-10-q9',
    'How should you determine the Server Hardware Requirements (Minimum / Recommended RAM & CPU) in Report 6 Section 2.1?|||Bạn nên xác định thông số Server Hardware Requirements (RAM & CPU Tối thiểu / Khuyến nghị) trong Report 6 mục 2.1 bằng cách nào?',
    [
      'Copy the development machine specifications because it runs the demo successfully|||Chép cấu hình máy dev vì máy đó chạy demo thành công',
      'Estimate the hardware from the team size|||Ước lượng phần cứng từ số người trong nhóm',
      'Measure CPU and memory during a realistic load test|||Đo CPU và bộ nhớ khi chạy test tải thực tế',
      'Measure memory once while the app is idle|||Đo bộ nhớ một lần khi ứng dụng rảnh',
    ],
    2,
    'Periodic docker stats sampling under load captures the true peak (unlike a single snapshot), letting you defend every hardware number confidently when examiners ask "Why 4 GB RAM?". Lessons 10.3 & 10.5.|||Lấy mẫu docker stats định kỳ suốt đợt tải mới bắt được đỉnh thật (khác với chụp 1 phát), giúp bạn tự tin trả lời khi hội đồng hỏi "Sao cần 4 GB RAM?". Bài 10.3 & 10.5.'),

  Q('dm5-10-q10',
    'Which combination of practices makes Report 6 Section 3 (User Manual) pass both ISO/IEC/IEEE 26514 quality and strict FPT defense scrutiny?|||Tổ hợp thực hành nào giúp Report 6 mục 3 (User Manual) vừa đạt chất lượng ISO/IEC/IEEE 26514 vừa vượt qua sự soi xét gắt của hội đồng FPT?',
    [
      'Show every screen in full-size screenshots and let readers infer the steps|||Chụp toàn màn hình cho từng trang để người đọc tự suy ra các bước',
      'Document only the most common student tasks|||Chỉ viết hướng dẫn việc sinh viên hay làm',
      'Map each role to concise instructions and annotated examples|||Chỉ dẫn từng vai đến hướng dẫn ngắn và ví dụ có chú thích',
      'Translate only the labels on each page|||Chỉ dịch nhãn trên mỗi trang',
    ],
    2,
    'Complete role coverage, 100% SRS-UI label parity, callout-matched final screenshots (①②③④ ↔ Steps 1–4), clean synthetic data, honest AI/IoT limits, and UAT Stranger Test verification eliminate all 7 classic Report 6 traps. Lesson 10.5 & Lab 10.6.|||Đủ mọi vai, khớp tên 100% SRS–UI, ảnh bản cuối đánh số khớp bước (①②③④ ↔ Step 1–4), dữ liệu giả sạch, nêu rõ giới hạn AI/IoT và kiểm qua Phép thử người lạ loại bỏ sạch 7 bẫy kinh điển ở Report 6. Bài 10.5 & Lab 10.6.'),
];

export default {
  title: 'Chapter 10 — Iteration 3, Non-Functional Quality & Release|||Chương 10 — Iteration 3, chất lượng phi chức năng & phát hành',
  description: 'Khép lại Iteration 3 như một đội ngũ phát hành chuyên nghiệp: phễu khoá phạm vi ba tầng (Feature/Code/Hard Freeze) & phân loại P0–P3 từ bài học triển khai thiếu kiểm chứng Knight Capital (2012), kiểm toán bảo mật tối thiểu OWASP & tự tấn công API dưới mũ C5, đo hiệu năng vừa đủ (p95, EXPLAIN ANALYZE, chống API4 DoS, lấy mẫu đỉnh docker stats thật), phát hành Software Package 9 hạng mục (+ SWP-M3) với tag bất biến + diễn tập máy sạch & backup/restore (GitLab 2017), viết Report 6 Software User Guides chuẩn mẫu SEP490, Lab diễn tập phát hành trọn gói trên CT Work LF #2 và Kiểm tra 10 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    {
      title: '10.7 — Chapter 10 Quiz|||10.7 — Kiểm tra Chương 10',
      slug: 'dm5-10-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu hỏi tình huống bao trọn Chương 10: phễu khoá 3 tầng & triage P0–P3, cắt phạm vi sạch, OWASP API1 BOLA, khoá Actuator & chống OWASP API4 DoS, dữ liệu giả vừa đủ & p95, tag bất biến, bài học backup/restore GitLab (2017), lấy mẫu đỉnh docker stats cho Report 6 §2.1 và chuẩn User Manual khớp SRS/UI.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz</span>
<h2>10.7 — Check your mastery of Iteration 3, NFR Hardening &amp; Release</h2>
<p class="lead">Ten scenario-based questions covering Lessons 10.1–10.6. Aim for at least 8/10 before moving on to Chapter 11 (Final Reports &amp; 8–9 Defense). Every explanation points directly back to the lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>10.7 — Kiểm tra độ nắm vững Iteration 3, Chất lượng phi chức năng &amp; Phát hành</h2>
<p class="lead">Mười câu hỏi tình huống bao trọn Bài 10.1–10.6. Hãy đặt mục tiêu đạt tối thiểu 8/10 trước khi sang Chương 11 (Hồ sơ cuối &amp; Bảo vệ 8–9 điểm). Mỗi giải thích đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 750, questions: QUIZ10 },
    },
  ],
};
