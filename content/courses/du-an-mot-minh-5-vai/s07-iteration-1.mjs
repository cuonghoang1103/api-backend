/**
 * Chương 7 — Sprint viết mã đầu tiên (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 6 bài kiến thức (7.1–7.6), 1 bài Lab chạy trọn vòng mẫu chuẩn sprint viết mã đầu tiên trên CT Work LF #2 (7.7, dm5-7-lab)
 * và bài kiểm tra 10 câu tình huống (7.8, dm5-7-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s07/b1-sprint-planning.mjs';
import B2 from './s07/b2-mot-req-qua-5-vai.mjs';
import B3 from './s07/b3-theo-doi-giua-iteration.mjs';
import B4 from './s07/b4-demo-review-giang-vien.mjs';
import B5 from './s07/b5-retro-mot-nguoi.mjs';
import B6 from './s07/b6-dong-iteration-package-rtm.mjs';
import B7 from './s07/b7-lab.mjs';

const QUIZ7 = [
  Q('dm5-7-q1',
    'Why is deferring Authentication & RBAC (WF0) until Iteration 3 while building 10 CRUD screens in the first coding sprint a severe security & planning trap?|||Vì sao việc đẩy Xác thực & Phân quyền RBAC (WF0) sang Iteration 3 trong khi code trước 10 màn CRUD ở sprint viết mã đầu tiên là một cái bẫy bảo mật và lập kế hoạch nghiêm trọng?',
    [
      'Spring Boot requires a login handler before it can register CRUD routes|||Spring Boot cần handler đăng nhập mới đăng ký được route CRUD',
      'React Router cannot render any public or CRUD pages until a shared role-based route guard and token refresh interceptor exist|||React Router không hiển thị được bất kỳ trang CRUD nào nếu chưa có route guard theo vai trò và bộ làm mới token',
      'Some endpoints may miss authorization checks, exposing other users\' records and forcing rework|||Một số endpoint có thể thiếu kiểm tra quyền, lộ dữ liệu người khác và phải sửa lại',
      'PostgreSQL disables unique constraints and row-level locking on CRUD tables whenever application-layer RBAC annotations are missing|||PostgreSQL tắt các ràng buộc duy nhất và khoá dòng trên bảng CRUD khi tầng ứng dụng chưa gắn annotation RBAC',
    ],
    2,
    'Putting WF0 Auth + RBAC + shared Route Guard in the first coding sprint ensures every subsequent screen inherits authorization checks by default. Lesson 7.1.|||Đưa WF0 Auth + RBAC + Route Guard chung ngay vào sprint viết mã đầu tiên bảo đảm mọi màn hình xây sau đều thừa hưởng lớp bảo vệ mặc định. Bài 7.1.'),

  Q('dm5-7-q2',
    'What is the core engineering lesson of the Therac-25 accidents (Leveson & Turner, IEEE Computer 1993) for moving a Req card across CT Work columns?|||Bài học kỹ thuật cốt lõi từ thảm hoạ Therac-25 (Leveson & Turner, IEEE Computer 1993) cho việc chuyển trạng thái thẻ Req qua các cột CT Work là gì?',
    [
      'Separate implementation, QA verification and approval|||Tách việc code, kiểm thử QA và duyệt',
      'Let the author approve the change when its unit tests pass|||Để người viết code duyệt thay đổi khi unit test qua',
      'Let one role handle every sign-off|||Để một vai xử lý mọi bước duyệt',
      'Let the UI developer approve all backend changes|||Để dev UI duyệt mọi thay đổi backend',
    ],
    0,
    'Leveson & Turner noted the Therac-25 software was written by a single programmer, had no independent code review, and was tested mainly at the overall system level. Separating Build (C3/C4) from QA Sign-off (C5) and Merge/Done (C1) catches blind spots early. Lesson 7.2.|||Leveson & Turner chỉ ra phần mềm Therac-25 do một lập trình viên viết, không có review code độc lập, và test chủ yếu ở mức cả hệ thống. Tách Xây dựng (C3/C4) khỏi Ký duyệt QA (C5) và Merge/Done (C1) giúp bắt sớm điểm mù. Bài 7.2.'),

  Q('dm5-7-q3',
    'While testing LabFlow\'s S03 Login under hat C5 (QA) after an overnight gap, you notice the API returns "Email not found" (or 401) for unknown emails, while returning "Wrong password" (or 423 Locked after 5 tries) ONLY for real emails. What flaw did C5 catch?|||Khi test màn S03 Login dưới mũ C5 (QA) sau khoảng nghỉ qua đêm, bạn thấy API trả "Email không tồn tại" (hoặc 401) cho email lạ, còn với email thật thì trả "Sai mật khẩu" (hoặc 423 Locked sau 5 lần sai). C5 vừa bắt được lỗ hổng nào?',
    [
      'A harmless error distinction because both login attempts failed|||Khác biệt vô hại vì cả hai lần đăng nhập đều lỗi',
      'A PostgreSQL Flyway migration ordering error caused by adding the failed_logins column before creating the users table|||Một lỗi thứ tự migration Flyway PostgreSQL do thêm cột failed_logins trước khi tạo bảng users trong CSDL',
      'A CORS preflight mismatch between Vite localhost and Spring Security that blocks valid login tokens from being stored|||Một lỗi lệch CORS preflight giữa Vite localhost và Spring Security làm chặn việc lưu token đăng nhập hợp lệ',
      'Account enumeration because different responses reveal which addresses are registered|||Dò tài khoản vì phản hồi khác nhau làm lộ địa chỉ đã đăng ký',
    ],
    3,
    'Independent QA testing catches user enumeration, both in error wording AND via status codes like 423 returned only for existing accounts. Lesson 7.2.|||Bước QA độc lập giúp bắt lỗi dò tài khoản, cả ở câu thông báo lỗi LẪN ở mã 423 chỉ trả cho tài khoản có thật. Bài 7.2.'),

  Q('dm5-7-q4',
    'Halfway through the first coding sprint, your CT Work Burndown chart has been completely FLAT for 4 days even though you coded 16 hours. What is the FIRST root cause to inspect and fix?|||Đi được nửa sprint viết mã đầu tiên, biểu đồ Burndown trên CT Work của bạn đi NGANG hoàn toàn suốt 4 ngày dù bạn đã code 16 giờ. Nguyên nhân gốc ĐẦU TIÊN cần kiểm và xử lý là gì?',
    [
      'Check the chart settings and hide unfinished tasks from the burndown|||Kiểm tra cấu hình biểu đồ rồi ẩn việc chưa xong khỏi burndown',
      'Check for oversized cards and finish a smaller slice|||Kiểm tra thẻ quá lớn rồi hoàn tất một phần nhỏ hơn',
      'Add more P2 cards to improve throughput|||Thêm thẻ P2 để tăng tốc độ hoàn tất',
      'Schedule two nights of extra coding|||Xếp thêm hai đêm viết code',
    ],
    1,
    'A flat-line Burndown (Shape B) signals oversized work-in-progress or stale board updates; splitting into small mergeable slices restores flow immediately. Lesson 7.3.|||Đường Burndown đi ngang (Dáng B) báo hiệu thẻ quá to hoặc quên kéo thẻ; chẻ thành các mảnh nhỏ merge được sẽ khôi phục dòng chảy ngay. Bài 7.3.'),

  Q('dm5-7-q5',
    'What is "Watermelon Reporting" in project management, and what is the right response when your sprint actually turns Red at midpoint?|||"Báo cáo Dưa Hấu" (Watermelon Reporting) trong quản trị dự án là gì, và hành động đúng khi sprint thật sự chuyển Đỏ ở giữa vòng là gì?',
    [
      'Reporting each role separately, combine all reports into one green status|||Báo riêng từng vai, hãy gộp các báo cáo thành một trạng thái xanh',
      'Cutting tests to meet a deadline, extend the sprint|||Cắt test để kịp hạn, hãy kéo dài sprint',
      'Reporting green despite delays, report the actual risk early|||Báo xanh dù chậm tiến độ, hãy báo rủi ro thật sớm',
      'Hiding delays until demo day, wait for a full report|||Giấu chậm đến ngày demo, hãy chờ đủ báo cáo',
    ],
    2,
    'Honest early Amber/Red visibility + controlled P2 de-scoping protects core Sprint Goal quality and prevents panic-driven security vulnerabilities. Lesson 7.3.|||Báo Vàng/Đỏ trung thực sớm kèm cắt phạm vi P2 có kiểm soát giúp bảo vệ chất lượng Sprint Goal lõi và chặn lỗ hổng bảo mật do hoảng loạn. Bài 7.3.'),

  Q('dm5-7-q6',
    'To prevent both a COMDEX-1998-style live crash AND accidental secret leaks during your first coding sprint Lecturer Demo, which preparation combo is mandatory?|||Để phòng cả cú sập demo trực tiếp kiểu COMDEX 1998 LẪN tai nạn lộ bí mật khi trình diễn sprint viết mã đầu tiên trước giảng viên, tổ hợp chuẩn bị nào là bắt buộc?',
    [
      'Freeze a tested build, use fake data and prepare a backup demo|||Chốt bản đã kiểm thử, dùng dữ liệu giả và chuẩn bị demo dự phòng',
      'Use your daily browser profile and edit the running app if the demo fails|||Dùng hồ sơ trình duyệt hằng ngày rồi sửa ứng dụng đang chạy nếu demo lỗi',
      'Show only the happy path and skip rehearsal|||Chỉ trình bày luồng chính rồi bỏ tập trước',
      'Use real customer data to make the demo realistic|||Dùng dữ liệu khách thật để demo sát thực tế',
    ],
    0,
    'Freezing main early, resetting clean synthetic seed data, using a sanitized demo profile, rehearsing unhappy paths, and having an offline Plan B video protect both reliability and security. Lesson 7.4.|||Khoá main sớm, reset dữ liệu giả sạch, dùng profile demo sạch, tập đủ ca lỗi và có video Phương án B ngoại tuyến bảo vệ cả độ ổn định lẫn an toàn thông tin. Bài 7.4.'),

  Q('dm5-7-q7',
    'During the first coding sprint review, your lecturer spots a 500 crash on whitespace search AND asks if you can add PDF export in Iteration 2. How should you triage these two remarks within 24 hours?|||Trong buổi Review sprint viết mã đầu tiên, giảng viên bắt ra lỗi 500 khi tìm kiếm toàn dấu cách VÀ hỏi bạn có thể thêm tính năng xuất PDF ở Iteration 2 không. Bạn nên phân loại hai góp ý này thế nào trong 24 giờ?',
    [
      'Add the export to the sprint and treat the crash as optional polish|||Thêm xuất PDF vào sprint rồi coi lỗi sập là việc chỉnh sửa phụ',
      'Record both remarks as closed notes inside the Weekly Report Personal Grade block without creating any cards on CT Work|||Ghi cả hai góp ý thành ghi chú đã xong trong mục Personal Grade của Weekly Report mà không cần tạo thẻ trên CT Work',
      'Treat the whitespace crash as an out-of-scope edge case because normal users rarely type only spaces, and code PDF export right away|||Coi lỗi dấu cách là trường hợp ngoài phạm vi vì người dùng thật ít khi gõ toàn khoảng trắng, và bắt tay code xuất PDF ngay',
      'Log the crash as Leakage for priority repair and the PDF export as a change request|||Ghi lỗi sập là Leakage cần sửa ưu tiên và xuất PDF là yêu cầu thay đổi',
    ],
    3,
    'Lecturer-found bugs are Leakage (fix first!), while new features are Change Requests needing impact analysis, both recorded across CT Work, Tracking, and Weekly Report Section II. Lesson 7.4.|||Lỗi giảng viên tìm ra là Leakage (sửa đầu tiên!), còn tính năng mới là Change Request cần đánh giá tác động, cả hai đều ghi đồng bộ lên CT Work, Tracking và Weekly Report mục II. Bài 7.4.'),

  Q('dm5-7-q8',
    'Which output belongs to a Data-First Solo Retrospective (Google SRE blameless culture + Toyota 5 Whys) rather than emotional guilt?|||Đầu ra nào đúng chất một buổi Retro Dữ Liệu Một Người (văn hoá không đổ lỗi Google SRE + 5 Whys Toyota) thay vì tự dằn vặt cảm tính?',
    [
      'A personal account of the week and a list of lessons without follow-up tasks|||Bản kể lại tuần làm việc và danh sách bài học không có việc tiếp theo',
      'Sprint metrics and up to two testable improvements|||Số liệu sprint và tối đa hai cải tiến kiểm tra được',
      'A long list of ideas for the next sprint|||Danh sách dài ý tưởng cho sprint sau',
      'A report based only on commit counts|||Báo cáo chỉ dựa vào số commit',
    ],
    1,
    'Real numbers + blameless root cause + at most 2 measurable Process Experiments actually change engineering habits between iterations. Lesson 7.5.|||Con số thật + nguyên nhân gốc không đổ lỗi + tối đa 2 Thử nghiệm Quy trình đo được mới thật sự nâng cấp thói quen kỹ thuật giữa các vòng. Bài 7.5.'),

  Q('dm5-7-q9',
    'While updating the 6-sheet Project Tracking Excel workbook at the close of the first coding sprint, what classic template trap must you fix on the Scope sheet, and how should TimeLogs be filled?|||Khi cập nhật file Excel Project Tracking 6 sheet lúc đóng sprint viết mã đầu tiên, bạn phải gỡ cái bẫy mẫu kinh điển nào ở sheet Scope, và sheet TimeLogs phải được điền thế nào?',
    [
      'Remove the dropdown and calculate person-days from TimeLogs using matching work package names|||Bỏ danh sách chọn rồi tính ngày công từ TimeLogs theo tên gói việc khớp nhau',
      'Keep the dropdown and count completed tasks as one person-day each|||Giữ danh sách chọn rồi tính mỗi việc đã xong là một ngày công',
      'Remove the Q&A and Defects sheets if they have fewer than five rows so the workbook stays concise for the lecturer to grade|||Xoá bớt sheet Q&A và Defects nếu có ít hơn năm dòng để file Excel gọn nhẹ hơn cho giảng viên chấm điểm',
      'Shorten WBS screen names into casual Vietnamese abbreviations while keeping full English names only inside the SRS document|||Rút gọn tên màn hình trên WBS thành viết tắt tiếng Việt thân thiện, chỉ giữ tên tiếng Anh đầy đủ bên trong tài liệu SRS',
    ],
    0,
    'The FPT Tracking template accidentally applies the Status dropdown to column G (Actual Effort); clearing validation and using SUMIF(TimeLogs)/8 keeps Scope numeric and honest. Lesson 7.6 & Lab Hint 2.|||File mẫu Project Tracking FPT vô tình đặt dropdown Status đè lên cột G (Actual Effort); xoá validation và dùng SUMIF(TimeLogs)/8 giữ số liệu Scope chuẩn và trung thực. Bài 7.6 & Gợi ý Lab 2.'),

  Q('dm5-7-q10',
    'While auditing your 14-column RTM at the close of the first coding sprint, you see two rows with blank cells: (A) UC-12 "Create Reservation" (Status = Planned, Iter 2) has blank SDS § & System Test; (B) UC-05 "Manage Labs" (Status = Coded, coding sprint) has blank SDS § & System Test. Which one is a RED-FLAG defect blocking submission?|||Khi soát bảng RTM 14 cột cuối sprint viết mã đầu tiên, bạn thấy hai dòng có ô trống: (A) UC-12 "Create Reservation" (Status = Planned, Iter 2) trống cột SDS § và kiểm thử hệ thống; (B) UC-05 "Manage Labs" (Status = Coded, sprint viết mã) trống cột SDS § và kiểm thử hệ thống. Dòng nào là CỜ ĐỎ lỗi nặng chặn việc nộp bài?',
    [
      'Flag both rows because every planned feature needs test evidence before coding|||Đánh dấu cả hai vì mọi tính năng dự kiến đều cần minh chứng test trước khi code',
      'Flag UC-12 because planned work needs final tests before coding|||Đánh dấu UC-12 vì việc dự kiến cần test hoàn chỉnh trước khi code',
      'Flag neither row because the RTM is an optional appendix|||Không đánh dấu dòng nào vì RTM là phụ lục tuỳ chọn',
      'Flag only UC-05 because it is already coded|||Chỉ đánh dấu UC-05 vì đã code',
    ],
    3,
    'RTM\'s superpower (preventing Mars-Climate-Orbiter-style sync drift) is flagging missing SDS on Coded or Tested rows and missing System Tests on Tested rows BEFORE submitting LabFlow_Sprint1_Package (or Package v1 in SEP490). Lesson 7.6.|||Sức mạnh của RTM (chặn lệch đồng bộ kiểu Mars Climate Orbiter) là phát hiện ngay thiếu SDS ở Coded hoặc Tested và thiếu kiểm thử hệ thống ở Tested TRƯỚC KHI nộp LabFlow_Sprint1_Package (hay Package v1 ở SEP490). Bài 7.6.'),
];

export default {
  title: 'Chapter 7 — The First Coding Sprint|||Chương 7 — Sprint viết mã đầu tiên',
  description: 'Vận hành trọn một vòng sprint viết mã đầu tiên chuẩn như công ty thật cho dự án một mình 5 vai: Sprint Planning kiểm sức chứa 75% & ưu tiên Auth/RBAC, đưa 1 Req đi trọn qua 5 mũ bàn giao tách quyền, theo dõi Burndown & xử lý lệch giữa vòng không Báo cáo Dưa Hấu, khoá bản Demo & phân loại góp ý thành thẻ trong 24h, Retro dữ liệu một người, đóng vòng với Git tag sprint1 + gói nộp sạch + Project Tracking 6 sheet + RTM 14 cột + Weekly Report, kèm Lab chạy song song sprint viết mã đầu tiên thật và Kiểm tra 10 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    B7,
    {
      title: '7.8 — Chapter 7 Quiz|||7.8 — Kiểm tra Chương 7',
      slug: 'dm5-7-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu hỏi tình huống bao trọn Chương 7: ưu tiên Auth/RBAC, bài học Therac-25 (1993) & lỗi User Enumeration (kể cả mã 423), đọc dáng Burndown & tránh Báo cáo Dưa Hấu, khoá Demo + Phương án B (COMDEX 1998) & phân loại Leakage vs CR, Retro dữ liệu Google SRE & 5 Whys, sửa bẫy Actual Effort trên Project Tracking và soát lỗ hổng RTM 14 cột.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Quiz</span>
<h2>7.8 — Check your mastery of the first coding sprint End-to-End (The Reference Cycle)</h2>
<p class="lead">Ten scenario-based questions covering Lessons 7.1–7.7. Aim for at least 8/10 before moving on to Chapter 8 (Iteration 2: Core Flows &amp; Mid-Flight Changes). Every explanation points directly back to the exact lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>7.8 — Kiểm tra độ nắm vững sprint viết mã đầu tiên từ đầu tới cuối (vòng mẫu chuẩn)</h2>
<p class="lead">Mười câu hỏi tình huống bao trọn Bài 7.1–7.7. Hãy đặt mục tiêu đạt tối thiểu 8/10 trước khi bước sang Chương 8 (Iteration 2: Luồng lõi &amp; Thay đổi giữa chừng). Mỗi giải thích đều trỏ thẳng về bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ7 },
    },
  ],
};
