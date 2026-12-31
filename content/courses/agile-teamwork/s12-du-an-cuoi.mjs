/**
 * Chương 12 — Dự án cuối khoá: điều hành một sprint cho dự án nhóm (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s12/; ./s12/_ma.mjs là tệp SINH (mã + output thật: Node 22.22.2, git 2.55.0) bởi scratchpad/agt/lab/ch12/tao-ma.mjs
 * (chạy lại tất cả: lab/ch12/chay-het.sh). Slug + title 4 bài cũ GIỮ NGUYÊN theo khung (agl-9-1 … agl-9-4, nhờ giuSlugDuAnCuoi);
 * thêm agl-9-5-de-thi (đề PE có giờ) + agl-9-6-quiz-tong (kiểm tra tổng kiểu FE) — key khác hẳn bài Chương 9 (agl-9-5-qa-cr, agl-9-6-uoc-luong-man-day).
 * Mô tả cũ của khung "Đặt lịch phòng khám" ⇒ LabFlow như Mục 0 đã hứa.
 */
import { Q } from './_chung.mjs';
import B1 from './s12/b1-chuan-bi.mjs';
import B2 from './s12/b2-thuc-hien.mjs';
import B3 from './s12/b3-ket-thuc.mjs';
import B4 from './s12/b4-tong-ket.mjs';
import B5 from './s12/b5-de-thi.mjs';

const QUIZ12 = [
  Q('agl12-1', 'Which statement is one of the four values of the Agile Manifesto?|||Câu nào là một trong bốn giá trị của Tuyên ngôn Agile?', [
    'Processes and tools over individuals and interactions|||Quy trình và công cụ hơn cá nhân và tương tác',
    'Responding to change over following a plan|||Phản hồi thay đổi hơn làm theo kế hoạch',
    'Comprehensive documentation over working software|||Tài liệu đầy đủ hơn phần mềm chạy được',
    'Contract negotiation over customer collaboration|||Đàm phán hợp đồng hơn cộng tác với khách hàng',
  ], 1, 'The manifesto values the items on the left more — it does not throw the right ones away. Lesson 1.1.|||Tuyên ngôn coi trọng vế trái hơn — không vứt bỏ vế phải. Bài 1.1.'),
  Q('agl12-2', 'According to the Scrum Guide 2020, what is the Sprint Goal?|||Theo Scrum Guide 2020, Sprint Goal là gì?', [
    'The full list of sprint tickets|||Danh sách đầy đủ ticket của sprint',
    'The sprint’s single objective|||Mục tiêu duy nhất của sprint',
    'The team’s velocity target|||Mục tiêu velocity của nhóm',
    'The date of the Sprint Review|||Ngày diễn ra Sprint Review',
  ], 1, 'And a good one is checkable by someone outside the team. Lessons 1.2, 12.1.|||Và mục tiêu tốt thì người ngoài nhóm kiểm được. Bài 1.2, 12.1.'),
  Q('agl12-3', 'For a stable Kanban system, which relation holds between the long-run averages?|||Với hệ Kanban ổn định, công thức nào đúng cho các giá trị trung bình dài hạn?', [
    'Cycle time = WIP ÷ throughput|||Cycle time = WIP ÷ throughput',
    'Cycle time = throughput ÷ WIP|||Cycle time = throughput ÷ WIP',
    'Cycle time = WIP × throughput|||Cycle time = WIP × throughput',
    'Cycle time = WIP + throughput|||Cycle time = WIP + throughput',
  ], 0, 'So cutting WIP cuts waiting time. Lesson 1.3.|||Vì vậy giảm WIP là giảm thời gian chờ. Bài 1.3.'),
  Q('agl12-4', 'Why split work by screen when each person is graded on their contribution to a screen?|||Vì sao chia việc theo màn hình khi từng người được chấm theo đóng góp cho màn hình đó?', [
    'Layer ownership makes features easier to deliver|||Chia theo tầng giúp bàn giao tính năng dễ hơn',
    'Screen ownership reduces handoffs and clarifies credit|||Phụ trách trọn màn hình giảm bàn giao và rõ đóng góp',
    'The supervisor forbids separate frontend roles|||Người giám sát cấm vai trò frontend riêng',
    'Backend work earns fewer points than UI work|||Việc backend được ít điểm hơn việc UI',
  ], 1, 'Lessons 2.2, 12.1.|||Bài 2.2, 12.1.'),
  Q('agl12-5', 'LF-25 is carried over: 5 points, only the review fixes left (about 1 point of work). How did sprint 3 plan it?|||LF-25 dở từ sprint trước: 5 điểm, chỉ còn sửa theo review (khoảng 1 điểm việc). Sprint 3 lên kế hoạch thế nào?', [
    'Count 5 for capacity and 1 for completed velocity|||Tính 5 vào sức chứa và 1 vào velocity khi xong',
    'Count 1 for capacity and 5 for completed velocity|||Tính 1 vào sức chứa và 5 vào velocity khi xong',
    'Count 1 for capacity and 1 for completed velocity|||Tính 1 vào sức chứa và 1 vào velocity khi xong',
    'Count 5 for capacity and 5 for completed velocity|||Tính 5 vào sức chứa và 5 vào velocity khi xong',
  ], 1, 'The same effect makes the first two days of the burndown look steep. Lessons 12.1, 12.3.|||Cũng hiệu ứng đó làm hai ngày đầu burndown dốc đứng. Bài 12.1, 12.3.'),
  Q('agl12-6', 'The leader spends about 30 % of their time coordinating. How should capacity handle it?|||Trưởng nhóm dành khoảng 30 % thời gian để điều phối. Năng lực nên xử lý thế nào?', [
    'Ignore it in the current sprint only|||Bỏ qua riêng ở sprint hiện tại',
    'Subtract it from this sprint alone|||Chỉ trừ ở sprint hiện tại',
    'Treat both sprints consistently|||Tính nhất quán giữa hai sprint',
    'Double the leader’s point estimate|||Nhân đôi ước lượng của trưởng nhóm',
  ], 2, 'Otherwise the same overhead is counted twice. Lesson 12.1.|||Không thì cùng một phần điều phối bị đếm hai lần. Bài 12.1.'),
  Q('agl12-7', 'The team capacity fits, but one member is +2.9 points over their personal capacity and another −3.1. What do you do?|||Năng lực nhóm vừa, nhưng một người vượt năng lực riêng +2.9 điểm và một người thiếu −3.1. Bạn làm gì?', [
    'Keep the plan because total capacity fits|||Giữ kế hoạch vì tổng sức chứa đủ',
    'Trade tickets to balance both workloads|||Đổi ticket để cân bằng việc hai người',
    'Give both members the same number of tickets|||Giao hai người cùng số ticket',
    'Ask the overloaded member to work overtime|||Nhờ người quá tải làm thêm giờ',
  ], 1, 'Screens keep their owners (LOC); planning only nudges. Lessons 6.6, 12.1.|||Màn giữ chủ (LOC); planning chỉ chỉnh được một chút. Bài 6.6, 12.1.'),
  Q('agl12-8', 'Which commit message follows Conventional Commits and the team’s ticket rule?|||Lời nhắn commit nào theo Conventional Commits và luật mã ticket của nhóm?', [
    'feat: send overdue reminders by email|||feat: gửi email nhắc trả trễ',
    'feat(LF-74): send overdue reminders by email|||feat(LF-74): gửi email nhắc trả trễ',
    'LF-74: send overdue reminders by email|||LF-74: gửi email nhắc trả trễ',
    'feat[LF-74]: send overdue reminders by email|||feat[LF-74]: gửi email nhắc trả trễ',
  ], 1, 'The ticket in the scope lets reports map commits to screens. Lessons 3.1, 3.5.|||Mã ticket trong scope giúp báo cáo quy commit về màn. Bài 3.1, 3.5.'),
  Q('agl12-9', 'A PR contains a password. The author adds a second commit that removes it. Is the PR safe to merge?|||PR có mật khẩu. Tác giả thêm commit thứ hai xoá nó. PR đã an toàn để merge chưa?', [
    'Yes, the latest revision removes it|||Có, bản mới nhất đã xoá mật khẩu',
    'No, the first commit still exposes it|||Không, commit đầu vẫn lộ mật khẩu',
    'Yes, private repositories hide old commits|||Có, kho riêng giấu commit cũ',
    'No, unless the merge uses squash|||Không, trừ khi merge bằng squash',
  ], 1, 'Anyone who fetched the branch still has it (the drill showed C2’s clone). Lesson 12.2.|||Ai đã fetch nhánh vẫn còn giữ nó (bài diễn tập cho thấy bản clone của C2). Bài 12.2.'),
  Q('agl12-10', 'A developer account is compromised. What risk remains for secrets in its private repositories?|||Một tài khoản lập trình viên bị chiếm. Secret trong kho riêng của tài khoản đó gặp rủi ro gì?', [
    'Private repositories prevent credential leaks|||Kho riêng ngăn lộ thông tin xác thực',
    'A stolen account exposes stored secrets|||Tài khoản bị chiếm làm lộ secret đã lưu',
    'Only public repositories expose stored secrets|||Chỉ kho công khai mới làm lộ secret đã lưu',
    'The hosting service publishes private keys|||Dịch vụ lưu trữ công bố khoá riêng',
  ], 1, 'Private visibility does not protect secrets from someone who controls an authorized account. A leaked credential may also grant access to other systems.|||Kho riêng vẫn để lộ secret nếu người khác chiếm được tài khoản có quyền truy cập. Thông tin xác thực bị lộ còn có thể mở đường vào hệ thống khác.'),
  Q('agl12-11', 'A member has had a card for three working days without a commit and did not post a standup. Your first step?|||Một thành viên giữ thẻ ba ngày làm việc không commit và không gửi standup. Bước đầu tiên?', [
    'Report the delay to the supervisor immediately|||Báo chậm tiến độ cho người giám sát ngay',
    'Bring it up at the next daily meeting|||Nêu việc này trong buổi họp ngày tiếp theo',
    'Ask privately about the blocker and offer pairing|||Hỏi riêng về vướng mắc và đề nghị làm cùng',
    'Take over the ticket and finish it alone|||Nhận ticket rồi tự hoàn thành',
  ], 2, 'In sprint 3 the cause was "stuck and embarrassed to ask", not laziness. Lessons 6.5, 12.2.|||Ở sprint 3 nguyên nhân là "kẹt và ngại hỏi", không phải lười. Bài 6.5, 12.2.'),
  Q('agl12-12', 'The supervisor adds a 2-point requirement in the middle of the sprint. What is the best response?|||Giảng viên thêm một yêu cầu 2 điểm giữa sprint. Cách xử lý tốt nhất?', [
    'Add it quietly to an existing ticket|||Lặng lẽ thêm vào ticket hiện có',
    'Defer the request without checking impact|||Hoãn yêu cầu mà không kiểm tra tác động',
    'Record a separate ticket and trade equivalent work|||Tạo ticket riêng và đổi việc tương đương',
    'Ask everyone to work through the weekend|||Yêu cầu cả nhóm làm cuối tuần',
  ], 2, 'Lesson 12.2.|||Bài 12.2.'),
  Q('agl12-13', 'A member complains in the team channel after their PR was blocked for a secret. How does the leader reply?|||Một thành viên phàn nàn trên kênh nhóm sau khi PR bị chặn vì có bí mật. Trưởng nhóm trả lời thế nào?', [
    'Explain the author’s mistake in the team channel|||Nêu lỗi của tác giả trong kênh nhóm',
    'Explain privately and share the fix publicly|||Giải thích riêng rồi công khai cách sửa',
    'Ignore the comment until the next meeting|||Bỏ qua bình luận đến buổi họp sau',
    'Unblock the PR to avoid a public argument|||Gỡ chặn PR để tránh tranh cãi công khai',
  ], 1, 'The rule stays; where you say each part changes. Lessons 6.5, 12.2.|||Luật giữ nguyên; thay đổi là nói phần nào ở đâu. Bài 6.5, 12.2.'),
  Q('agl12-14', 'Why did the reply checker first flag the GOOD message as "judging the person"?|||Vì sao lần đầu bộ soát tin trả lời cờ tin TỐT là "phán xét con người"?', [
    'The message judged the author’s competence|||Tin nhắn phán xét năng lực tác giả',
    'A substring matched inside “mật khẩu”|||Chuỗi con khớp trong “mật khẩu”',
    'The message exceeded the length limit|||Tin nhắn vượt giới hạn độ dài',
    'The message lacked a ticket reference|||Tin nhắn thiếu mã ticket',
  ], 1, 'Fix: letter-class boundaries (\\p{L}, flag u). Same bug in "khá"/"Khác". Lessons 12.2, 12.3.|||Sửa: ranh giới theo lớp chữ cái (\\p{L}, cờ u). Cùng lỗi với "khá"/"Khác". Bài 12.2, 12.3.'),
  Q('agl12-15', 'A screen works on the developer’s laptop but failed its second review. Do you demo it at the sprint review?|||Một màn chạy trên máy lập trình viên nhưng trượt review lần hai. Có demo ở sprint review không?', [
    'Yes, the local demo worked as intended|||Có, demo trên máy cá nhân chạy đúng',
    'Yes, if the presenter mentions the bug|||Có, nếu người trình bày nhắc tới lỗi',
    'No, it still fails the Definition of Done|||Không, màn hình chưa đạt Definition of Done',
    'No, unless the supervisor requests it|||Không, trừ khi người giám sát yêu cầu',
  ], 2, 'Lesson 12.3.|||Bài 12.3.'),
  Q('agl12-16', 'The retro checker flagged "CI runs gitleaks on every PR…" as a zombie of "CI runs tests on every PR…" (which was done). What was wrong?|||Bộ soát retro cờ "CI chạy gitleaks cho mọi PR…" là xác sống của "CI chạy test cho mọi PR…" (đã làm xong). Sai ở đâu?', [
    'Both tasks use the same words and must be duplicates|||Hai việc dùng cùng từ nên chắc chắn trùng',
    'The earlier task was complete and the new one differs|||Việc cũ đã xong và việc mới khác nội dung',
    'The checker bans gitleaks from continuous integration|||Trình kiểm tra cấm dùng gitleaks trong CI',
    'The new task was missing an assigned owner|||Việc mới thiếu người phụ trách',
  ], 1, 'Check the checker. Lesson 12.3.|||Soát lại cả bộ soát. Bài 12.3.'),
  Q('agl12-17', 'In the retro log, actions with owner + deadline + ticket were done 8/8. Actions missing one of the three?|||Trong sổ retro, hành động có chủ + hạn + ticket được làm 8/8. Hành động thiếu một trong ba thì sao?', [
    '4/4|||4/4', '2/4|||2/4', '0/4|||0/4', '8/8|||8/8',
  ], 2, 'The strongest argument for the format. Lesson 12.3.|||Lý lẽ mạnh nhất cho cách viết đó. Bài 12.3.'),
  Q('agl12-18', 'The forecast for 8 tickets by 16/04 is 89 % with sprints 2 + 3 as the sample, 98 % with sprint 3 alone. Which goes in the report?|||Dự báo 8 ticket trước 16/04 là 89 % khi lấy mẫu sprint 2 + 3, 98 % khi chỉ lấy sprint 3. Báo cáo dùng số nào?', [
    '98%, using only the latest sprint|||98%, chỉ dùng sprint mới nhất',
    '89%, accounting for carryover|||89%, có tính việc chuyển tiếp',
    '93.5%, averaging both estimates|||93,5%, lấy trung bình hai dự báo',
    'No number, just a status update|||Không nêu số, chỉ báo trạng thái',
  ], 1, 'Lessons 7.4, 12.3.|||Bài 7.4, 12.3.'),
  Q('agl12-19', 'What does a green kiem-sprint.sh (exit code 0) prove?|||kiem-sprint.sh xanh (mã thoát 0) chứng minh điều gì?', [
    'The sprint met all business objectives|||Sprint đạt mọi mục tiêu kinh doanh',
    'The sprint pack satisfies the automated checks|||Hồ sơ sprint qua các phép kiểm tự động',
    'The code has no remaining defects|||Mã không còn lỗi nào',
    'The supervisor will accept the delivery|||Người giám sát sẽ nhận bàn giao',
  ], 1, 'Lesson 12.4.|||Bài 12.4.'),
  Q('agl12-20', 'Which STAR answer would pass the course’s checker?|||Câu trả lời STAR nào qua được bộ soát của khoá?', [
    'Four parts, team effort, a general result and a lesson|||Bốn phần, nỗ lực nhóm, kết quả chung và bài học',
    'Four parts, my actions, measured results and a lesson|||Bốn phần, việc tôi làm, kết quả có số và bài học',
    'A list of tools, project names and completed tickets|||Danh sách công cụ, tên dự án và ticket đã xong',
    'A story about a teammate’s mistake and the final result|||Câu chuyện về lỗi của đồng đội và kết quả cuối',
  ], 1, 'Lesson 12.4; technique in Interview prep 2.2.|||Bài 12.4; kỹ thuật ở Phỏng vấn 2.2.'),
];

export default {
  title: 'Chapter 12 — Capstone: run a sprint for a team project|||Chương 12 — Dự án cuối khoá: điều hành một sprint cho dự án nhóm',
  description: 'Dự án cuối khoá chạy thật: điều hành trọn sprint 3 của LabFlow (08/03–26/03/2027) bằng chính công cụ chương 1–8 — planning có cân LOC cả kỳ và năng lực từng người, ba tuần daily/PR/review với đổi phạm vi giữa sprint, thành viên im lặng, mật khẩu trong PR (diễn tập git thật, Uber 2016) và va chạm; review chỉ demo cái Done, retro bằng dữ liệu, dự báo, báo cáo tin xấu trước (HealthCare.gov 2013); một lệnh soát hồ sơ sprint, câu chuyện STAR có bằng chứng; đề thi PE 120 phút và kiểm tra tổng 20 câu.',
  lessons: [B1, B2, B3, B4, B5,
    {
      title: '12.6 — Final quiz|||12.6 — Kiểm tra tổng',
      slug: 'agl-9-6-quiz-tong',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Hai mươi câu kiểu FE trải cả khoá, neo vào các lần chạy thật của dự án cuối khoá: Tuyên ngôn và Sprint Goal, định luật Little, chia theo màn, ticket dở và thời gian điều phối trong năng lực, cân theo người, Conventional Commits, bí mật trong PR và Uber 2016, thành viên im lặng, thêm việc giữa sprint, va chạm, lỗi so chuỗi con tiếng Việt, demo chỉ cái Done, xác sống retro, chọn mẫu dự báo, ý nghĩa của "xanh", STAR.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Final quiz</span>
<h2>The whole course in twenty questions</h2>
<p class="lead">Twenty questions across the course, anchored in the real runs of the capstone. Thirty minutes. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Kiểm tra tổng</span>
<h2>Cả khoá trong hai mươi câu</h2>
<p class="lead">Hai mươi câu trải cả khoá, neo vào các lần chạy thật của dự án cuối khoá. Ba mươi phút. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 1800, questions: QUIZ12 },
    },
  ],
};
