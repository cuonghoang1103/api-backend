/**
 * Chương 1 — Năm chiếc mũ: vai trò, trách nhiệm, luật đổi mũ (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 6 bài kiến thức (1.1–1.6), 1 bài Lab thực hành trên CT Work LF #2 (1.7, dm5-1-lab) và bài kiểm tra 12 câu (1.8, dm5-1-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s01/b1-leader-pm.mjs';
import B2 from './s01/b2-ba.mjs';
import B3 from './s01/b3-dev-be-fe.mjs';
import B4 from './s01/b4-qa-tester.mjs';
import B5 from './s01/b5-doi-mu.mjs';
import B6 from './s01/b6-raci-lich-tuan.mjs';
import B7 from './s01/b7-lab.mjs';

const QUIZ1 = [
  Q('dm5-1-q1',
    'What most clearly distinguishes a real Leader/PM (hat C1) from a "slide-collector" student team leader?|||Điều gì phân biệt rõ nhất một Leader/PM thật (mũ C1) với kiểu "nhóm trưởng gom bài"?',
    [
      'The PM takes over unfinished code and reports progress by counting commits|||PM nhận code chưa xong rồi báo tiến độ bằng cách đếm commit',
      'The PM manages scope, risks and progress with evidence|||PM quản lý phạm vi, rủi ro và tiến độ bằng minh chứng',
      'The PM focuses on formatting the board for reviews|||PM tập trung trình bày bảng cho các buổi review',
      'The PM reports delays only after the final demo|||PM chỉ báo chậm sau demo cuối',
    ],
    1,
    'Like an air traffic controller, C1 governs scope, schedule, integration, risks, and honest evidence-based reporting, while capping governance overhead (≤ 3h/week solo) to still build own vertical-slice screens. Lesson 1.1.|||Như kiểm soát viên không lưu, C1 quản trị phạm vi, tiến độ, tích hợp, rủi ro và báo cáo bằng bằng chứng, đồng thời giới hạn giờ quản trị thuần (≤ 3 giờ/tuần khi làm một mình) để vẫn code miền dọc của mình. Bài 1.1.'),

  Q('dm5-1-q2',
    'What is the main project-management takeaway from the 1994–1995 Denver International Airport Automated Baggage System failure (GAO/RCED-95-35BR)?|||Bài học quản trị dự án chính từ sự cố Hệ thống hành lý tự động Sân bay Denver 1994–1995 (GAO/RCED-95-35BR) là gì?',
    [
      'Avoid databases in automated systems|||Tránh dùng cơ sở dữ liệu trong hệ tự động',
      'Freeze scope and test integration early|||Chốt phạm vi và kiểm tra tích hợp sớm',
      'Limit the number of external contractors|||Giới hạn số nhà thầu bên ngoài',
      'Split the work across services and integrate only after every feature is finished|||Chia việc theo service rồi tích hợp khi xong mọi tính năng',
    ],
    1,
    'Unfrozen scope, unrealistic scheduling ignoring technical risks, and late integration caused a roughly 16-month delay and hundreds of millions of dollars in cost overruns (exact figures vary by source) despite strong engineers. Lesson 1.1.|||Phạm vi không khoá, lịch bất khả thi phớt lờ rủi ro kỹ thuật và tích hợp muộn gây trễ khoảng 16 tháng và vượt ngân sách hàng trăm triệu USD (số liệu khác nhau tuỳ nguồn) dù có kỹ sư giỏi. Bài 1.1.'),

  Q('dm5-1-q3',
    'Under hat C2 (BA), which requirement sentence is unambiguous and ready for development & QA?|||Dưới mũ C2 (BA), câu yêu cầu nào KHÔNG mơ hồ và sẵn sàng để Dev code và QA test?',
    [
      'A student may cancel a confirmed booking near the start if the system still has enough time|||Sinh viên được huỷ lịch đã xác nhận gần giờ bắt đầu nếu hệ thống vẫn còn đủ thời gian',
      'System uses Redis to cache cancellations so it is user-friendly, etc|||Hệ thống dùng Redis để cache lệnh huỷ cho thân thiện người dùng, v.v',
      'LabFlow lets the owner or Lab Manager cancel a CONFIRMED booking at least 2 hours before start_at|||LabFlow cho chủ lượt đặt hoặc Lab Manager huỷ lịch CONFIRMED trước start_at ít nhất 2 giờ',
      'Everyone can cancel any reservation whenever they want unless there is a bug|||Ai cũng huỷ được bất kỳ lượt đặt nào khi muốn trừ khi có lỗi',
    ],
    2,
    'The rule specifies the allowed actors, booking state and exact cutoff. To complete the API contract, add 403 for an unauthorized student and 422 with SM-12 for late cancellation. Lesson 1.2.|||Quy tắc nêu rõ ai được huỷ, trạng thái lịch và mốc thời gian. Để hoàn thiện hợp đồng API, bạn thêm 403 cho sinh viên thiếu quyền và 422 kèm SM-12 khi huỷ quá muộn. Bài 1.2.'),

  Q('dm5-1-q4',
    'How does forgetting to specify negative ownership rules ("ONLY the booking owner can view/cancel this ID") under hat C2 create a top OWASP vulnerability?|||Việc quên ghi luật sở hữu phủ định ("CHỈ chủ lượt đặt mới được xem/huỷ ID này") dưới mũ C2 dẫn thẳng tới lỗ hổng OWASP hàng đầu nào?',
    [
      'BOLA, access to another user\'s booking by id|||BOLA, truy cập lịch của người khác qua ID',
      'CSRF, a request sent using the victim\'s existing session cookie|||CSRF, gửi request bằng cookie phiên hiện có của nạn nhân',
      'DNS Cache Poisoning on the university Wi-Fi|||Nhiễm độc bộ nhớ đệm DNS trên Wi-Fi trường',
      'Memory leak in Docker Desktop|||Rò rỉ bộ nhớ trong Docker Desktop',
    ],
    0,
    'When BA omits ownership/abuse cases from the spec, Dev often checks only "is user logged in?" rather than "does this record belong to currentUser?", shipping a classic BOLA/IDOR flaw. Lesson 1.2.|||Khi BA bỏ sót luật sở hữu/abuse case khỏi đặc tả, Dev thường chỉ kiểm "đã đăng nhập chưa?" thay vì "bản ghi này có thuộc currentUser không?", để lọt lỗ hổng BOLA/IDOR kinh điển. Bài 1.2.'),

  Q('dm5-1-q5',
    'Why does splitting a 5-person SWP391 team horizontally ("2 BE, 2 FE, 1 DB/Docs") fail compared to vertical slicing by business domain?|||Vì sao chia ngang nhóm SWP391 5 người ("2 BE, 2 FE, 1 DB/Docs") thất bại so với chia dọc theo miền nghiệp vụ?',
    [
      'Separate teams need identical tools to integrate|||Các nhóm riêng cần công cụ giống nhau để tích hợp',
      'Separate layers delay integration and working demos|||Tách theo tầng làm chậm tích hợp và demo luồng hoàn chỉnh',
      'Vertical slices remove the need for API contracts|||Chia theo luồng giúp khỏi cần hợp đồng API',
      'Separate layers prevent each developer from choosing a different API format|||Tách theo tầng ngăn mỗi người chọn định dạng API riêng',
    ],
    1,
    'Vertical slicing aligns ownership with complete end-to-end user screens (UI + API + DB + Tests), delivering demoable slices from Iteration 1 and clear evidence of individual work. Lesson 1.3.|||Chia dọc gắn quyền sở hữu với màn hình hoàn chỉnh đầu-cuối (UI + API + DB + Test), giao được lát cắt demo ngay từ Iteration 1 và có minh chứng đóng góp cá nhân rõ ràng. Bài 1.3.'),

  Q('dm5-1-q6',
    'Under hat C4 (Dev FE), you hid the "Approve Reservation" button for Students and added a React route guard. Is the feature now secure against unauthorized Students?|||Dưới mũ C4 (Dev FE), bạn đã ẩn nút "Duyệt đặt phòng" với Student và gắn React route guard. Tính năng này đã an toàn trước Student gọi trái phép chưa?',
    [
      'Yes, hiding the button removes the student\'s access to the approval endpoint|||Có, ẩn nút sẽ chặn sinh viên truy cập endpoint duyệt',
      'Yes, CORS controls who can call the API|||Có, CORS kiểm soát ai được gọi API',
      'No, the API must check permissions itself|||Không, API phải tự kiểm tra quyền',
      'Yes, minifying the bundle hides the route|||Có, rút gọn bundle sẽ giấu route',
    ],
    2,
    'Broken Access Control is #1 on OWASP Top 10 (2021). Frontend guards improve UX; backend security checks + DB constraints are the ONLY real lock. Lesson 1.3.|||Vượt kiểm soát truy cập đứng #1 OWASP Top 10 (2021). Chặn ở frontend chỉ để tốt cho UX; kiểm quyền ở backend + ràng buộc DB mới là ổ khoá thật duy nhất. Bài 1.3.'),

  Q('dm5-1-q7',
    'What is the difference between a Defect and a Leakage — and what does Ariane 5 Flight 501 (1996) teach hat C5 (QA)?|||Defect khác Leakage ở điểm nào — và sự cố Ariane 5 Flight 501 (1996) dạy mũ C5 (QA) bài học gì?',
    [
      'Defect is internal, Leakage reaches reviewers, retest reused code at the new boundaries|||Defect phát hiện nội bộ, Leakage lọt đến người đánh giá, kiểm lại code dùng chung ở biên mới',
      'Defect affects the UI, Leakage affects the server, reuse the original test limits|||Defect ảnh hưởng UI, Leakage ảnh hưởng server, dùng lại các mốc kiểm thử cũ',
      'Defect means a code bug, Leakage means a design bug, test only new code|||Defect là lỗi code, Leakage là lỗi thiết kế, chỉ kiểm thử code mới',
      'Defect affects a single user, Leakage affects many users, focus on high traffic|||Defect ảnh hưởng một người, Leakage ảnh hưởng nhiều người, tập trung tải cao',
    ],
    0,
    'Ariane 5 overflowed a 64-bit float to 16-bit int in reused Ariane 4 software chưa kiểm thử for Ariane 5\'s higher velocity. Honest Defect detection under C5 stops costly Leakage. Lesson 1.4.|||Ariane 5 bị tràn số khi ép float 64-bit sang int 16-bit ở mã tái dùng từ Ariane 4 chưa test lại theo vận tốc của Ariane 5. Bắt Defect trung thực dưới C5 chặn sạch Leakage đắt giá. Bài 1.4.'),

  Q('dm5-1-q8',
    'In the C5 Minimum Test Matrix for LabFlow S22 (half-open interval [start, end)), why is TC-06 (booking 11:00–13:00 right next to 09:00–11:00) essential?|||Trong Ma trận Test tối thiểu của C5 cho LabFlow S22 (khoảng nửa mở [start, end)), vì sao TC-06 (đặt ca 11:00–13:00 sát ngay ca 09:00–11:00) là bắt buộc?',
    [
      'It confirms that two bookings sharing an endpoint must return 409 Conflict|||Nó xác nhận hai lượt đặt chung mốc giờ phải trả 409 Conflict',
      'It catches incorrect rejection of adjacent bookings|||Nó bắt lỗi từ chối hai lượt đặt liền nhau',
      'It only checks CSS alignment of the calendar|||Nó chỉ kiểm căn lề CSS của lịch',
      'It replaces the need for concurrency testing|||Nó thay thế hoàn toàn nhu cầu test đồng thời',
    ],
    1,
    'Good boundary testing checks BOTH sides of the edge: overlapping must fail (409), while touching at 11:00 with half-open [09:00, 11:00) and [11:00, 13:00) MUST succeed (201). Lesson 1.4.|||Test giá trị biên giỏi phải kiểm CẢ hai phía của mép: chồng giờ phải chặn (409), còn chạm mép lúc 11:00 với khoảng nửa mở [09:00, 11:00) và [11:00, 13:00) PHẢI thành công (201). Bài 1.4.'),

  Q('dm5-1-q9',
    'Why does the Barings Bank case illustrate the need to separate roles when working solo?|||Vì sao vụ Barings Bank minh hoạ nhu cầu tách vai khi làm một mình?',
    [
      'One person controlled execution and audit, so automate both under the same role|||Một người kiểm soát cả thực hiện và kiểm toán nên bạn tự động hoá cả hai dưới cùng vai',
      'One person controlled execution and audit, so separate your review role|||Một người kiểm soát cả thực hiện và kiểm toán nên bạn tách vai review',
      'Because Barings Bank used too many checklists|||Vì Ngân hàng Barings dùng quá nhiều checklist',
      'Because Barings Bank prohibited remote work|||Vì Ngân hàng Barings cấm làm việc từ xa',
    ],
    1,
    'One person controlled both execution and settlement checks. A solo developer can reduce the risk of overlooking errors by reviewing later with a separate checklist. Lesson 1.5.|||Một người kiểm soát cả thực hiện giao dịch lẫn kiểm tra thanh toán. Khi làm một mình, bạn có thể giảm nguy cơ bỏ sót lỗi bằng cách review sau với checklist riêng. Bài 1.5.'),

  Q('dm5-1-q10',
    'Under Lesson 1.5\'s Rule 4 ("AI as Adversarial Critic"), which way of using AI respects BOTH quality AND the 100% hand-coded rule?|||Theo Luật 4 Bài 1.5 ("AI làm Người phản biện"), cách dùng AI nào vừa nâng chất lượng VỪA giữ đúng luật tự code tay 100%?',
    [
      'Ask AI for defects and write the fixes yourself|||Nhờ AI tìm lỗi rồi tự viết bản sửa',
      'Ask AI to deliver a patch for you to apply|||Nhờ AI tạo bản vá để bạn áp dụng',
      'Avoid asking AI to review requirements|||Tránh nhờ AI review yêu cầu',
      'Ask AI to rewrite the code and type its proposed fix by hand|||Nhờ AI viết lại code rồi gõ tay bản sửa AI đề xuất',
    ],
    0,
    'AI as an adversarial critic sharpens your C5 review hat while keeping 100% of code authorship and understanding in your own hands. Lesson 1.5.|||Dùng AI làm người phản biện làm sắc mũ review C5 trong khi vẫn giữ trọn 100% quyền tác giả code và sự am hiểu thật trong tay bạn. Bài 1.5.'),

  Q('dm5-1-q11',
    'When submitting official SEP490 Report 2 (Project Management Plan §3 RACI) for a solo 5-role project, which RACI format is honest and compliant?|||Khi nộp tài liệu chính thức SEP490 Report 2 (PMP §3 RACI) cho đồ án một mình 5 vai, bảng RACI nào là trung thực và đúng chuẩn?',
    [
      'Use five columns for the roles and treat each role as a separate team member|||Dùng năm cột cho các vai rồi coi mỗi vai là một thành viên riêng',
      'Leave the Accountable (A) letter blank so nobody is blamed if a milestone slips|||Bỏ trống chữ A (Accountable) để không ai bị quy trách nhiệm khi trễ mốc',
      'Use two columns for student and supervisor and explain the five roles|||Dùng hai cột sinh viên và người hướng dẫn rồi giải thích năm vai',
      'Assign "A" to both the Student and the Supervisor on every single row|||Gán chữ "A" cho cả Sinh viên lẫn Supervisor ở tất cả các hàng',
    ],
    2,
    'Two-Layer RACI preserves both daily solo discipline (Layer A on CT Work) and strict academic honesty in Report 2 (Layer B: Student + Supervisor, exactly one A per row). Lesson 1.6.|||RACI hai lớp giữ trọn cả kỷ luật vận hành hằng ngày (Lớp A trên CT Work) lẫn trung thực học thuật tuyệt đối ở Report 2 (Lớp B: Sinh viên + Supervisor, đúng một A mỗi hàng). Bài 1.6.'),

  Q('dm5-1-q12',
    'Based on Sophie Leroy\'s research on Attention Residue (2009) and Gerald Weinberg\'s switching cost rule (1992), how should you structure your solo 5-role week?|||Dựa trên nghiên cứu về Tàn dư chú ý (Attention Residue — Sophie Leroy, 2009) và quy tắc chi phí chuyển ngữ cảnh (Gerald Weinberg, 1992), bạn nên tổ chức tuần làm việc một mình 5 vai thế nào?',
    [
      'Alternate roles every few minutes to keep all tasks moving in parallel|||Đổi vai vài phút một lần để mọi việc cùng tiến triển',
      'Work in single-role blocks and review after a break|||Làm từng khối một vai rồi review sau khi nghỉ',
      'Work without a rest day to reduce handoffs|||Làm cả tuần không nghỉ để giảm bàn giao',
      'Spend most of the week planning as C1|||Dành phần lớn tuần lập kế hoạch với vai C1',
    ],
    1,
    'Single-hat time-boxing minimizes Attention Residue, builds natural cooling-off intervals for objective QA, protects Sunday rest, and feeds honest numbers directly into Weekly Reports. Lesson 1.6 & Lab 1.7.|||Time-box một mũ giảm Tàn dư chú ý, tạo sẵn khoảng nghỉ cho QA khách quan, bảo vệ ngày nghỉ Chủ nhật và đổ số liệu trung thực thẳng sang Weekly Report. Bài 1.6 & Lab 1.7.'),
];

export default {
  title: 'Chapter 1 — The Five Hats: Roles, Responsibilities & Hat-Switching Rules|||Chương 1 — Năm chiếc mũ: vai trò, trách nhiệm, luật đổi mũ',
  description: 'Trọn bộ tư duy và quy trình vận hành năm chiếc mũ C1–C5 như doanh nghiệp: Leader/PM thật khác nhóm trưởng gom bài, BA diệt mơ hồ và chặn lỗ hổng BOLA từ SRS, Dev BE & FE chia miền dọc + hợp đồng API trước khi code, QA/Tester Shift-Left chống Leakage, luật đổi mũ & tách quyền không tự duyệt, RACI hai lớp trung thực + lịch tuần time-box 6+1 + Nhật ký vai, Lab diễn tập 5 mũ trên CT Work LF #2 và Kiểm tra 12 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    B7,
    {
      title: '1.8 — Chapter 1 Quiz|||1.8 — Kiểm tra Chương 1',
      slug: 'dm5-1-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười hai câu hỏi tình huống bao trọn Chương 1: vai trò thật của C1 Leader/PM, bài học Sân bay Denver 1995, đặc tả C2 BA & lỗ hổng OWASP API1 BOLA, chia miền dọc vs chia tầng & OWASP A01, Defect vs Leakage & Ariane 5, kiểm giá trị biên nửa mở, tách biệt nhiệm vụ Barings Bank 1995, AI phản biện không viết hộ code, RACI hai lớp trung thực và time-box chống Attention Residue.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>1.8 — Check your mastery of the Five Hats</h2>
<p class="lead">Twelve scenario-based questions covering Lessons 1.1–1.7. Aim for at least 10/12 before moving on to Chapter 2 (Project Kickoff &amp; Planning). Every explanation points directly back to the lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>1.8 — Kiểm tra độ nắm vững Năm chiếc mũ</h2>
<p class="lead">Mười hai câu hỏi tình huống bao trọn Bài 1.1–1.7. Hãy đặt mục tiêu đạt tối thiểu 10/12 trước khi sang Chương 2 (Khởi động &amp; Lập kế hoạch dưới mũ PM). Mỗi giải thích đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ1 },
    },
  ],
};
