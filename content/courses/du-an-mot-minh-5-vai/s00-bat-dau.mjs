/**
 * Mục 0 — Bắt đầu tại đây (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 5 bài học/lab (0.1–0.5) trong ./s00/ và bài kiểm tra 12 câu (0.6, dm5-0-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s00/b1-bat-dau-1.mjs';
import B2 from './s00/b2-bat-dau-2.mjs';
import B3 from './s00/b3-ban-do-labflow.mjs';
import B4 from './s00/b4-dung-cong-ty-mot-nguoi.mjs';
import B5 from './s00/b5-lab.mjs';

const QUIZ0 = [
  Q('dm5-0-q1',
    'How does this course relate to Academy SWP391 and Courses like Spring Boot / React?|||Khoá học này có quan hệ thế nào với Academy SWP391 và các khoá Spring Boot / React?',
    [
      'It replaces technical courses with one project|||Khoá học thay các môn kỹ thuật bằng một dự án',
      'It teaches one person to build the full application from a ready-made template|||Khoá học hướng dẫn một người dựng cả ứng dụng từ mẫu có sẵn',
      'It teaches one person to coordinate five project roles|||Khoá học hướng dẫn một người điều phối năm vai trong dự án',
      'It teaches Scrum terms for a theory exam|||Khoá học dạy thuật ngữ Scrum để thi lý thuyết',
    ],
    2,
    'This course avoids duplication: technical depth stays in Spring Boot/React/Testing/SWP391, while this course teaches the 5-role project operations playbook on LabFlow. Lesson 0.1.|||Khoá này giữ luật không trùng: kiến thức kỹ thuật nằm ở Spring Boot/React/Testing/SWP391, còn khoá này dạy quy trình vận hành dự án 5 vai trên LabFlow. Bài 0.1.'),

  Q('dm5-0-q2',
    'What is the core lesson of the NASA Mars Climate Orbiter (1999) and Knight Capital (2012) incidents for a solo 5-role project?|||Bài học cốt lõi từ sự cố NASA Mars Climate Orbiter (1999) và Knight Capital (2012) cho đồ án 1 mình 5 vai là gì?',
    [
      'Keep integration checks for teams with separate owners for each module|||Dành bước kiểm tra tích hợp cho nhóm có người phụ trách riêng từng module',
      'Check interfaces and releases independently against explicit contracts and checklists|||Kiểm tra giao tiếp và bản phát hành độc lập theo hợp đồng và checklist rõ ràng',
      'You should skip documentation to save time for coding|||Nên bỏ tài liệu để dành thời gian code',
      'Split the application into services to avoid checking contracts between modules|||Tách ứng dụng thành service để khỏi kiểm tra hợp đồng giữa các module',
    ],
    1,
    'Mars Climate Orbiter failed from a unit mismatch across an unverified interface; Knight Capital missed 1 of 8 servers during a manual deploy without a verification checklist. Lesson 0.1.|||Mars Climate Orbiter hỏng vì lệch đơn vị qua giao diện không được kiểm chứng; Knight Capital sót 1/8 máy chủ khi triển khai tay thiếu checklist xác minh. Bài 0.1.'),

  Q('dm5-0-q3',
    'Why does the solo 5-role method require a cooling-off gap (1–24 hours) between coding under C3/C4 and reviewing/testing under C5?|||Vì sao phương pháp 1 mình 5 vai yêu cầu một khoảng nghỉ (1–24 giờ) giữa lúc code dưới mũ C3/C4 và lúc review/test dưới mũ C5?',
    [
      'To give the CI jobs time to finish before the review starts|||Để các job CI có thời gian hoàn tất trước khi review',
      'To weaken attachment to your own code and spot mistakes on review|||Để bớt thiên vị code của mình và dễ nhận ra lỗi khi review',
      'To artificially increase logged hours on the Weekly Report|||Để tăng giả tạo số giờ trên Weekly Report',
      'Because PostgreSQL needs 24 hours to rebuild indexes|||Vì PostgreSQL cần 24 giờ để dựng lại chỉ mục',
    ],
    1,
    'Author/ownership bias makes you forgive flaws right after writing code; a cooling-off interval + a separate browser profile/checklist creates real separation of duties. Lesson 0.2.|||Thiên kiến của tác giả với sản phẩm mình làm khiến bạn dễ bỏ qua lỗi ngay sau khi vừa code; khoảng nghỉ + profile trình duyệt/checklist riêng tạo ra sự tách biệt trách nhiệm thật sự. Bài 0.2.'),

  Q('dm5-0-q4',
    'Which practice complies with the Academic Honesty Rule when practicing 5 roles solo on CT Work and GitHub?|||Cách làm nào tuân thủ đúng Luật Trung Thực Học Thuật khi tự luyện 5 vai trên CT Work và GitHub?',
    [
      'Create a separate GitHub account for each role to make contributions easier to count|||Tạo tài khoản GitHub riêng cho từng vai để dễ đếm đóng góp',
      'Copy a senior team\'s Report 3 SRS and Find-and-Replace their project name with LabFlow|||Lấy Report 3 SRS của nhóm khoá trước rồi Find-and-Replace tên dự án thành LabFlow',
      'Declare all five roles openly, use one Git identity and tag each contribution by role|||Công khai năm vai, dùng một danh tính Git và gắn nhãn từng đóng góp theo vai',
      'Record AI use only when the assistant writes an entire feature|||Chỉ ghi việc dùng AI khi trợ lý viết trọn một tính năng',
    ],
    2,
    'Never forge Git identities or copy sample reports. Declare solo 5-role transparently, keep one real Git identity, and log AI mentor usage honestly in Template5. Lesson 0.2 & 0.4.|||Không bao giờ giả danh tính Git hay chép báo cáo mẫu. Công khai 1 người 5 vai, giữ một danh tính Git thật và ghi nhận việc dùng AI mentor trung thực trong Template5. Bài 0.2 & 0.4.'),

  Q('dm5-0-q5',
    'According to the Stanford study (Perry et al., ACM CCS 2023) cited in Lesson 0.2, what is the hidden danger of copying AI-generated code without hand-coding and verifying it?|||Theo nghiên cứu của Đại học Stanford (Perry et al., ACM CCS 2023) nêu ở Bài 0.2, nguy cơ ngầm khi chép code AI mà không tự gõ và kiểm chứng là gì?',
    [
      'Users spent more time debugging because the generated code failed to compile|||Người dùng mất thêm thời gian debug vì code sinh ra không biên dịch được',
      'Users wrote less secure code while feeling more confident about its security|||Người dùng viết code kém an toàn hơn dù tự tin hơn về độ an toàn',
      'Users produced more secure code because the assistant checked each suggestion|||Người dùng viết code an toàn hơn vì trợ lý kiểm tra từng gợi ý',
      'Users relied on fewer libraries and reduced their attack surface|||Người dùng dùng ít thư viện hơn nên giảm nguy cơ bị tấn công',
    ],
    1,
    'False confidence + hidden security bugs (such as missing backend @PreAuthorize or race conditions) is why LabFlow enforces 100% hand-coding and using AI strictly as a mentor/reviewer. Lesson 0.2.|||Sự tự tin ảo + lỗ hổng bảo mật ngầm (như quên @PreAuthorize ở backend hay lỗi tranh chấp) là lý do LabFlow giữ luật tự code tay 100% và chỉ dùng AI làm mentor/phản biện. Bài 0.2.'),

  Q('dm5-0-q6',
    'You have a heavy exam week and only 14 hours available for LabFlow. What does the anti-burnout rule recommend?|||Tuần này bạn dính lịch thi nặng và chỉ còn 14 giờ cho LabFlow. Luật chống kiệt sức khuyên bạn làm gì?',
    [
      'Keep the scope and work through Sunday|||Giữ phạm vi rồi làm cả Chủ nhật',
      'Move unfinished cards to Done and finish their tests after the exams|||Chuyển thẻ dở sang Done rồi hoàn tất test sau kỳ thi',
      'Keep WIP at most two and record the P2 cuts|||Giữ WIP tối đa hai và ghi rõ phần P2 đã cắt',
      'Postpone all reports until exams end|||Dời mọi báo cáo đến khi thi xong',
    ],
    2,
    'Cut low-priority scope visibly rather than cutting sleep or quality, real PMs manage scope transparently instead of hiding delays. Lesson 0.2.|||Cắt phạm vi ưu tiên thấp một cách minh bạch thay vì cắt giấc ngủ hay chất lượng, PM thật quản lý phạm vi công khai thay vì giấu trễ. Bài 0.2.'),

  Q('dm5-0-q7',
    'In the 20-minute LabFlow reading route (Lesson 0.3), which item is LOCKED and which item MUST be confirmed with your lecturer in Week 1 via a Q&A card?|||Trong đường đọc 20 phút LabFlow (Bài 0.3), mục nào ĐÃ CHỐT và mục nào BẮT BUỘC phải hỏi giảng viên xác nhận ở Tuần 1 qua thẻ Q&A?',
    [
      'Lock PostgreSQL and MaxLOC, confirm the project architecture and coding method|||Chốt PostgreSQL và MaxLOC, hỏi lại kiến trúc dự án và cách viết code',
      'Lock the modular monolith and hand coding, confirm PostgreSQL, MaxLOC and BR values|||Chốt monolith dạng module và tự viết code, hỏi lại PostgreSQL, MaxLOC và giá trị BR',
      'Lock the service split, confirm the choice of database with the lecturer|||Chốt cách chia service, hỏi giảng viên về lựa chọn cơ sở dữ liệu',
      'Lock all proposed business rules, confirm only the presentation schedule|||Chốt mọi quy tắc nghiệp vụ đề xuất, chỉ hỏi lại lịch thuyết trình',
    ],
    1,
    'Never treat proposed BR numbers or stack exceptions as automatically approved, log Week-1 Q&A cards with fallback options (e.g., MySQL UNIQUE constraint if PostgreSQL is rejected). Lesson 0.3.|||Đừng mặc định số BR đề xuất hay ngoại lệ stack đã được duyệt, luôn tạo thẻ Q&A Tuần 1 kèm phương án dự phòng (vd ràng buộc UNIQUE trên MySQL nếu bị từ chối PostgreSQL). Bài 0.3.'),

  Q('dm5-0-q8',
    'In SWP391 LOC grading on LabFlow, a Medium (M = 120 LOC) screen works on the happy path only (Quality L1) instead of covering unhappy cases (Quality L2). What happens?|||Theo luật chấm LOC SWP391 trên LabFlow, một màn Medium (M = 120 LOC) chỉ chạy happy path (Quality L1) thay vì có đủ unhappy case (Quality L2). Điều gì xảy ra?',
    [
      'It earns 120 LOC because the happy path works and the UI is complete|||Màn hình được 120 LOC vì luồng chính chạy được và UI hoàn chỉnh',
      'It earns 60 LOC at L1 instead of 90 LOC for a screen that meets L2|||Màn hình được 60 LOC ở L1 thay vì 90 LOC nếu đạt L2',
      'It is automatically upgraded to Complex (240 LOC)|||Nó tự động được nâng lên Complex (240 LOC)',
      'Quality level only matters in Iteration 3|||Mức chất lượng chỉ tính ở Iteration 3',
    ],
    1,
    'Golden rule of LabFlow & SWP391: bring every screen to at least Quality L2 (1 happy + ≥ 3 unhappy cases) before starting the next screen. Lesson 0.3.|||Luật vàng của LabFlow & SWP391: đưa mọi màn hình đạt tối thiểu Quality L2 (1 happy + ≥ 3 unhappy case) rồi mới sang màn mới. Bài 0.3.'),

  Q('dm5-0-q9',
    'What is the difference between a Defect and a Leakage in LabFlow / SWP391?|||Defect và Leakage khác nhau thế nào trong LabFlow / SWP391?',
    [
      'Defect is found in backend logic, Leakage in the user interface|||Defect nằm trong logic backend, Leakage nằm ở giao diện',
      'Defect is found before submission, Leakage after submission|||Defect được phát hiện trước khi nộp, Leakage sau khi nộp',
      'Leakage only refers to memory leaks in Java|||Leakage chỉ là lỗi rò rỉ bộ nhớ trong Java',
      'There is no difference; they are synonyms|||Không khác nhau; là hai từ đồng nghĩa',
    ],
    1,
    'Catching bugs yourself as Defects under the C5 QA hat protects your score; letting bugs slip to the lecturer creates penalised Leakage. Lesson 0.3.|||Tự bắt lỗi dạng Defect dưới mũ QA C5 giúp bảo vệ điểm; để lọt lỗi tới tay giảng viên sẽ thành Leakage bị trừ điểm. Bài 0.3.'),

  Q('dm5-0-q10',
    'Why should you enable GitHub Branch Protection (including "Do not allow bypassing" for admins) on main even when working completely alone?|||Vì sao bạn vẫn nên bật Branch Protection trên GitHub (kèm tuỳ chọn không cho admin vượt qua) cho nhánh main ngay cả khi làm một mình?',
    [
      'It automatically backs up your local database every night|||Nó tự động sao lưu cơ sở dữ liệu dưới máy bạn mỗi đêm',
      'It forces changes through a PR and configured checks|||Nó buộc thay đổi đi qua PR và các bước kiểm tra đã cấu hình',
      'It creates a backup branch for every local commit before you push|||Nó tạo nhánh dự phòng cho mỗi commit cục bộ trước khi bạn push',
      'It hides your commit history from lecturers|||Nó giấu lịch sử commit khỏi giảng viên',
    ],
    1,
    'Server-side branch protection (available on private repos with GitHub Student Pack/Pro, or on PII-free public repos / GitLab Free) is the real lock; client-side hooks are only seatbelt reminders. Lesson 0.4 & Lab 0.5.|||Bảo vệ nhánh phía máy chủ (hỗ trợ kho private khi có GitHub Student Pack/Pro, hoặc trên kho public không PII / GitLab Free) mới là ổ khoá thật; hook dưới máy chỉ là tiếng nhắc thắt dây an toàn. Bài 0.4 & Lab 0.5.'),

  Q('dm5-0-q11',
    'You accidentally committed .env containing your database password and pushed it, then deleted .env in the very next commit. What is true?|||Bạn lỡ commit tệp .env chứa mật khẩu CSDL và push lên, rồi xoá .env ở ngay commit kế tiếp. Điều nào đúng?',
    [
      'The password is safe because the latest commit removed the file from the branch|||Mật khẩu an toàn vì commit mới nhất đã xoá file khỏi nhánh',
      'The password remains in the history of the branch, so treat it as exposed and rotate it|||Mật khẩu còn trong lịch sử Git nên bạn đổi ngay',
      'Add .env to .gitignore to erase the old version|||Thêm .env vào .gitignore để xoá bản cũ',
      'Keep the password if the repository is private|||Giữ mật khẩu nếu repository riêng tư',
    ],
    1,
    'Git keeps every historical snapshot. The Toyota T-Connect (2022) incident shows why you must never leave access keys in public repos, scan for secrets before pushing, and rotate keys immediately upon leak, while .gitignore + .env.example on Commit #1 serve as preventive safeguards. Lesson 0.4.|||Git lưu mọi ảnh chụp lịch sử. Sự cố Toyota T-Connect (2022) cho thấy tuyệt đối không để khoá truy cập trong kho public, phải quét secret trước khi push và đổi khoá ngay khi lộ, còn .gitignore + .env.example từ Commit #1 là biện pháp phòng ngừa. Bài 0.4.'),

  Q('dm5-0-q12',
    'In Lab 0.5 (Day-0 Commissioning), why does C5 QA intentionally try to push directly to main and drag an empty-Evidence card to Done?|||Trong Lab 0.5 (Khai trương Ngày 0), vì sao mũ C5 QA cố tình thử push thẳng lên main và kéo thẻ trống Evidence sang Done?',
    [
      'To break the workspace so you have to rebuild it|||Để phá hỏng không gian làm việc cho bạn dựng lại',
      'To verify that branch protection and the Done rule actually block invalid actions|||Để kiểm tra bảo vệ nhánh và quy tắc Done thực sự chặn thao tác sai',
      'To trigger the first CI run and activate the board\'s automation rules|||Để kích hoạt lần chạy CI đầu và quy tắc tự động của bảng',
      'Because CT Work only activates webhooks after a failed push|||Vì CT Work chỉ kích hoạt webhook sau một lần push lỗi',
    ],
    1,
    'Testing the smoke alarm before cooking catches silent misconfigurations (such as forgetting "Include administrators" on GitHub branch protection). Lab 0.5.|||Bấm thử chuông báo cháy trước khi nấu giúp phát hiện cấu hình sót (như quên tích "Include administrators" ở branch protection trên GitHub). Lab 0.5.'),
];

export default {
  title: 'Section 0 — Start Here|||Mục 0 — Bắt đầu tại đây',
  description: 'Mục khởi động trọn vẹn cho khoá Đồ án một mình đóng 5 vai: hiểu mô hình 1 người 5 vai cùng lịch sử/sự cố có nguồn, cách học nhịp 10+10 tuần, luật trung thực và tự code tay 100%, đường đọc bản đồ LabFlow AI trong 20 phút, dựng không gian CT Work + GitHub + lịch họp và bài Lab khai trương có rubric.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    {
      title: '0.6 — Section 0 Quiz|||0.6 — Kiểm tra Mục 0',
      slug: 'dm5-0-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười hai câu trắc nghiệm tình huống kiểm tra toàn bộ Mục 0: mô hình 1 người 5 vai, bài học từ sự cố thật, cơ chế đổi mũ, trung thực học thuật, bẫy code AI (Stanford/ACM CCS 2023), đường đọc LabFlow, luật LOC/Leakage, bảo vệ nhánh, bảo mật .env và nghiệm thu Ngày 0.',
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Quiz</span>
<h2>0.6 — Check your Day-0 readiness</h2>
<p class="lead">Twelve scenario-based questions covering Lessons 0.1–0.5. Aim for at least 10/12 before starting Chapter 1 and Week 1 on LabFlow. Every explanation points back to the exact lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Kiểm tra</span>
<h2>0.6 — Kiểm tra độ sẵn sàng Ngày 0</h2>
<p class="lead">Mười hai câu hỏi tình huống bao trọn Bài 0.1–0.5. Hãy đặt mục tiêu đạt tối thiểu 10/12 trước khi sang Chương 1 và bắt đầu Tuần 1 của LabFlow. Mỗi giải thích đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ0 },
    },
  ],
};
