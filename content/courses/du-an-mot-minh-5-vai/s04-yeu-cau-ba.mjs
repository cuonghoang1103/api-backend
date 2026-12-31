/**
 * Chương 4 — Yêu cầu (mũ BA) (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 7 bài kiến thức (4.1–4.7), 1 bài Lab thực hành trên CT Work LF #2 (4.8, dm5-4-lab) và bài kiểm tra 12 câu (4.9, dm5-4-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s04/b1-khoi-goi-yeu-cau.mjs';
import B2 from './s04/b2-use-case-dac-ta.mjs';
import B3 from './s04/b3-business-rule-du-lieu.mjs';
import B4 from './s04/b4-screen-flow-wireframe.mjs';
import B5 from './s04/b5-user-story-ac.mjs';
import B6 from './s04/b6-report3-srs-rtm.mjs';
import B7 from './s04/b7-review-cheo-yeu-cau.mjs';
import B8 from './s04/b8-lab.mjs';

const QUIZ4 = [
  Q('dm5-4-q1',
    'You need your lecturer/client to confirm the lab cancellation rule before writing SRS v1.0. Which Q&A entry follows enterprise BA best practice?|||Bạn cần giảng viên/khách hàng chốt luật huỷ phòng lab trước khi viết SRS v1.0. Dòng Q&A nào đúng chuẩn BA doanh nghiệp?',
    [
      '“How should cancellations work? Can you describe the whole process?”|||“Nên huỷ lịch thế nào? Bạn mô tả cả quy trình được không?”',
      '“We propose a two-hour cutoff for free cancellation. Can you confirm it?”|||“Mình đề xuất mốc hai giờ để huỷ miễn phí. Bạn xác nhận giúp mình nhé?”',
      '“We plan to use two hours unless we hear otherwise. Can we close this item now?”|||“Mình sẽ dùng mốc hai giờ nếu chưa có ý kiến khác. Mình đóng mục này nhé?”',
      '“Can you approve the cancellation screen so we can start coding?”|||“Bạn duyệt màn huỷ lịch để mình bắt đầu code được không?”'
    ],
    1,
    'A closed question with a concrete proposed default gets fast written sign-off, proves domain understanding, and traces straight into BR-07. Lesson 4.1.|||Câu hỏi đóng kèm đề xuất cụ thể giúp nhận xác nhận bằng văn bản nhanh, chứng tỏ nắm nghiệp vụ và truy vết thẳng sang BR-07. Bài 4.1.'),

  Q('dm5-4-q2',
    'When is a row in your Q&A List truly considered "Closed"?|||Khi nào một dòng trong bảng Q&A List mới thật sự được coi là "Đã đóng (Closed)"?',
    [
      'The moment you send the question email|||Ngay lúc bạn bấm gửi email hỏi',
      'After the lecturer confirms the answer verbally during the weekly meeting|||Sau khi giảng viên xác nhận bằng lời trong cuộc họp tuần',
      'After recording the decision and linking the updated requirement|||Sau khi ghi quyết định và liên kết yêu cầu đã cập nhật',
      'At Week 20 right before zipping Report 7|||Ở Tuần 20 ngay trước lúc nén Report 7'
    ],
    2,
    'Verbal nods vanish in 3 weeks; closing a Q&A requires updating the actual BR/UC artifact and recording the trace ID. Lesson 4.1.|||Cái gật đầu miệng sẽ bị quên sau 3 tuần; đóng Q&A phải cập nhật vào đúng BR/UC và gắn mã truy vết. Bài 4.1.'),

  Q('dm5-4-q3',
    'Spot the classic Report 3 SRS error in this Use Case line: "Postcondition: System displays SM-10 and users cannot cancel within 2 hours (BR-07)."|||Tìm các lỗi Report 3 SRS kinh điển trong dòng Use Case sau: "Postcondition: System displays SM-10 and users cannot cancel within 2 hours (BR-07)."',
    [
      'It describes what the user sees and the rule that led to it, so it is complete|||Câu mô tả điều người dùng thấy và quy tắc tạo ra kết quả nên đã đủ',
      'It names the system generically and lists a message and a rule instead of the final state|||Câu dùng tên chung và ghi thông báo cùng quy tắc thay vì trạng thái cuối',
      'Only one error: missing an SQL INSERT query inside Postcondition|||Chỉ một lỗi: thiếu câu lệnh SQL INSERT trong Postcondition',
      'Only one error: BR-07 should be written in Vietnamese|||Chỉ một lỗi: mã BR-07 phải viết bằng tiếng Việt'
    ],
    1,
    'SEP490/SWP391 Report 3 rules: always write "LabFlow", keep Postconditions strictly to resulting data state across all endings, with ZERO BR-xx or SM-xx mixed in. Lesson 4.2.|||Luật Report 3 SEP490/SWP391: luôn dùng tên "LabFlow", Postcondition chỉ mô tả trạng thái dữ liệu sau mọi kiểu kết thúc, tuyệt đối không trộn BR-xx hay SM-xx. Bài 4.2.'),

  Q('dm5-4-q4',
    'In a Use Case Diagram for LabFlow AI, how must "Email Service" and "Join Waitlist" (optional when slot is full) be drawn relative to "Create Reservation"?|||Trong sơ đồ Use Case của LabFlow AI, "Email Service" và "Join Waitlist" (tuỳ chọn khi ca kín) phải vẽ thế nào so với "Create Reservation"?',
    [
      'Leave Email Service outside with no line; draw Create Reservation --«include»--> Join Waitlist|||Đặt Email Service bên ngoài không cần đường nối; vẽ Create Reservation --«include»--> Join Waitlist',
      'Connect Email Service to Create Reservation and draw «extend» from Join Waitlist to it|||Nối Email Service với Create Reservation và vẽ «extend» từ Join Waitlist tới đó',
      'Merge Email Service and Student into one Primary Actor|||Gộp Email Service và Student làm một Primary Actor',
      'Connect Email Service to Create Reservation and draw «extend» from it to Join Waitlist|||Nối Email Service với Create Reservation và vẽ «extend» từ đó tới Join Waitlist'
    ],
    1,
    'Secondary actors MUST connect to every UC that invokes them, and «extend» always points FROM the conditional extension UC TO the base UC. Lesson 4.2.|||Secondary actor PHẢI nối tới từng UC gọi nó, còn «extend» luôn có mũi tên đi TỪ UC mở rộng có điều kiện TỚI UC gốc. Bài 4.2.'),

  Q('dm5-4-q5',
    'What is the core BA & Business-Rule lesson from the 2024 Moffatt v. Air Canada tribunal ruling (2024 BCCRT 149) for LabFlow AI?|||Bài học cốt lõi về BA & Business Rule từ phán quyết Moffatt kiện Air Canada năm 2024 (2024 BCCRT 149) dành cho LabFlow AI là gì?',
    [
      'Put the policy in the chatbot prompt and rely on the model to apply it consistently|||Đưa chính sách vào prompt rồi dựa vào mô hình để áp dụng nhất quán',
      'Enforce policy in backend rules and specify when AI must decline to answer|||Thực thi chính sách ở backend và quy định khi nào AI phải từ chối trả lời',
      'AI chatbots are legally exempt from company rules|||Chatbot AI được miễn trừ pháp lý khỏi quy định công ty',
      'Only airlines need Business Rule catalogs|||Chỉ hãng hàng không mới cần bảng Business Rule'
    ],
    1,
    'Air Canada was held liable when its chatbot invented a rule contradicting actual policy; deterministic rule enforcement and explicit AI no-answer guardrails (BR-33) prevent this. Lesson 4.3.|||Air Canada phải chịu trách nhiệm khi chatbot tự bịa luật trái chính sách thật; thực thi luật tất định ở code/DB và luật không-bịa (BR-33) chặn đứng rủi ro này. Bài 4.3.'),

  Q('dm5-4-q6',
    'Which Non-Functional Requirement (NFR) is written properly in measurable Planguage format for Report 3 §4?|||Yêu cầu phi chức năng (NFR) nào dưới đây được viết đúng chuẩn Planguage đo được cho Report 3 §4?',
    [
      'For 50 simultaneous bookings, expect the site to feel fast and easy to use|||Với 50 lượt đặt đồng thời, mong đợi trang nhanh và dễ dùng',
      'For 50 simultaneous bookings of one slot, expect 1 confirmation and 49 conflicts|||Với 50 lượt đặt cùng khung giờ, mong đợi 1 xác nhận và 49 xung đột',
      'For 50 simultaneous bookings, use Redis and React memoisation for each request|||Với 50 lượt đặt đồng thời, dùng Redis và React memo cho từng request',
      'For 50 simultaneous bookings, expect a quick response and few conflicts|||Với 50 lượt đặt đồng thời, mong đợi phản hồi nhanh và ít xung đột'
    ],
    1,
    'Planguage requires Ambition, Scale (unit/method), Goal, and Minimum (Fail), making NFRs objectively measurable in Report 5. Lesson 4.3.|||Planguage bắt buộc đủ Ambition, Scale (đơn vị/cách đo), Goal và Minimum (Fail) để Report 5 đo được bằng số thật. Bài 4.3.'),

  Q('dm5-4-q7',
    'In SRS §1.4.2 Screen Authorization, the cell for (Admin Settings S19, Student) is blank. Your React frontend hides the "Settings" sidebar link for Students. Is this security requirement satisfied?|||Trong bảng Phân quyền màn hình SRS §1.4.2, ô (Admin Settings S19, Student) để trống. Frontend React của bạn đã ẩn mục "Settings" trên menu của Student. Yêu cầu bảo mật này đã đạt chưa?',
    [
      'Yes, the hidden button prevents students from reaching the settings endpoint|||Có, nút bị ẩn ngăn sinh viên truy cập endpoint cài đặt',
      'No, enforce the restriction on the API and verify that students receive 403|||Không, kiểm tra quyền ở API rồi xác minh sinh viên nhận mã 403',
      'Yes, as long as the React route uses a gray disabled button|||Rồi, miễn là giao diện React tô xám nút đó đi',
      'No, you must delete the Admin Settings screen completely|||Chưa, phải xoá bỏ hoàn toàn màn Admin Settings'
    ],
    1,
    'Attackers bypass React menus with curl/Burp in seconds; Screen Authorization blank cells are Backend 403 contracts, not just UI hiding. Lesson 4.4.|||Kẻ tấn công vượt menu React bằng curl/Burp trong vài giây; ô trống trên Ma trận Phân quyền là hợp đồng chặn 403 ở Backend chứ không chỉ ẩn UI. Bài 4.4.'),

  Q('dm5-4-q8',
    'What are the 5 UI States every wireframe/mockup must account for BEFORE C4 Dev FE starts coding a screen?|||5 Trạng thái giao diện (UI States) mà mọi wireframe/mockup phải tính đủ TRƯỚC KHI C4 Dev FE bắt đầu code một màn hình là gì?',
    [
      'Initial, focused, hovered, pressed and disabled controls|||Ban đầu, nhận focus, rê chuột, nhấn và vô hiệu hoá',
      'Populated, empty, loading, validation error and server error|||Có dữ liệu, trống, đang tải, lỗi kiểm tra và lỗi máy chủ',
      'Desktop, Tablet, TV, Smartwatch, and Print|||Desktop, Tablet, TV, Smartwatch và Bản in',
      'Login, Register, Logout, Forgot Password, and Home|||Login, Register, Logout, Quên mật khẩu và Trang chủ'
    ],
    1,
    'Designing all 5 states upfront prevents Citibank-style UX confusion, double-submit bugs, blank crash screens, and missing error layouts. Lesson 4.4.|||Thiết kế đủ 5 trạng thái ngay từ đầu chặn nhầm lẫn UX kiểu Citibank, lỗi bấm đúp Submit, màn trắng khi lỗi và thiếu chỗ hiện thông báo. Bài 4.4.'),

  Q('dm5-4-q9',
    'To systematically cover unhappy cases (supporting Quality L2 preparation — confirm exact grading criteria with your lecturer) AND catch OWASP bugs early on every LabFlow Req card, which recommended Given/When/Then AC checklist should hat C2 use?|||Để phủ bài bản các ca lỗi (hỗ trợ chuẩn bị mục tiêu Quality L2 — xác nhận tiêu chí chấm cụ thể với giảng viên) VÀ chặn lỗ hổng OWASP sớm trên mỗi thẻ Req LabFlow, mũ C2 nên dùng checklist thiết kế AC Given/When/Then đề xuất nào?',
    [
      'One success case and four variations of the same valid form submission|||Một ca thành công và bốn biến thể gửi form hợp lệ',
      'Only technical sub-tasks ("Create SQL table", "Write JPA Repo")|||Chỉ cần các việc con kỹ thuật ("Tạo bảng SQL", "Viết JPA Repo")',
      'One success, three failure cases and one permission abuse case|||Một ca thành công, ba ca lỗi và một ca lạm dụng quyền',
      'A 1-sentence note saying "Follow SRS"|||Một câu ngắn ghi "Làm theo SRS"'
    ],
    2,
    'The "1 + 3 + 1" Given/When/Then list is a recommended AC design checklist (not a SWP391 rule or automatic L2 guarantee) that helps build happy, unhappy, and Evil security scenarios into every ticket from Day 1; always confirm L2 criteria with your lecturer. Lesson 4.5.|||Bộ "1 + 3 + 1" Given/When/Then là checklist đề xuất để thiết kế AC (không phải quy định SWP391 hay bảo đảm tự động đạt L2), giúp đưa đủ kịch bản đẹp, ca lỗi và bảo mật vào từng thẻ từ Ngày 1; luôn xác nhận tiêu chí chấm L2 với giảng viên. Bài 4.5.'),

  Q('dm5-4-q10',
    'In Report 3 SRS §1.5 Conceptual ERD, your teammate suggests creating two separate tables — `students` and `lab_staff` — with duplicate email/password columns because they have different permissions. What does the SEP490 Report 3 rule say?|||Trong ERD khái niệm Report 3 SRS §1.5, đồng đội gợi ý tách thành hai bảng riêng — `students` và `lab_staff` — lặp lại các cột email/mật khẩu chỉ vì họ khác quyền. Quy tắc Report 3 SEP490 nói gì?',
    [
      'Create separate user tables for every role to avoid joining with the roles table|||Tạo bảng người dùng riêng từng vai để khỏi join bảng roles',
      'Keep one users table and link it to roles|||Giữ một bảng users rồi liên kết với roles',
      'Do not include User in the ERD at all|||Không cần vẽ bảng User trong ERD',
      'Store all roles as a comma-separated string inside the Labs table|||Lưu hết vai trò thành chuỗi cách nhau dấu phẩy trong bảng Labs'
    ],
    1,
    'A top Report 3/4 lecturer trap: derive entities from Normal Flow nouns and never split User/Staff tables just for roles. Lessons 4.3 & 4.6.|||Một trong những lỗi thầy hay bắt nhất ở Report 3/4: rút thực thể từ danh từ Normal Flow và không tách bảng User/Staff chỉ vì khác vai trò. Bài 4.3 & 4.6.'),

  Q('dm5-4-q11',
    'Where should you place your Requirement Traceability Matrix (RTM), when should you create it, and what does a blank `SDS §` cell mean on a row whose Status is `Coded`?|||Bạn nên đặt Ma trận truy vết yêu cầu (RTM) ở đâu, khởi tạo khi nào, và một ô `SDS §` để trống trên dòng có Status là `Coded` có ý nghĩa gì?',
    [
      'Insert RTM between the template sheets and fill design links after coding ends|||Chèn RTM giữa các sheet mẫu rồi điền liên kết thiết kế khi code xong',
      'Append RTM after SRS v0.9 and flag each coded row missing a design reference|||Thêm RTM cuối file sau SRS v0.9 và đánh dấu dòng đã code thiếu tham chiếu thiết kế',
      'Delete Sheet 5 (Defects) and rename it RTM|||Xoá Sheet 5 (Defects) đi và đổi tên thành RTM',
      'Only track NFRs and skip Use Cases and Business Rules|||Chỉ theo dõi NFR, bỏ qua Use Case và Business Rule'
    ],
    1,
    'Starting RTM at SRS v0.9 and placing it as the last sheet catches missing SDS diagrams and missing tests automatically via COUNTIFS before submission. Lesson 4.6.|||Dựng RTM ngay từ SRS v0.9 ở sheet cuối cùng giúp tự động bắt lỗi thiếu sơ đồ SDS và thiếu test bằng COUNTIFS trước khi nộp. Bài 4.6.'),

  Q('dm5-4-q12',
    'You just finished drafting UC-12 and S22 AC under hat C2 (BA) at 21:00. Under the Solo Cross-Review Protocol (Lesson 4.7), what is the RIGHT way to validate your spec before starting Chapter 5 Design?|||Bạn vừa viết xong nháp UC-12 và AC cho S22 dưới mũ C2 (BA) lúc 21:00. Theo Quy trình Review chéo Solo (Bài 4.7), cách ĐÚNG để thẩm định đặc tả trước khi vào Thiết kế Chương 5 là gì?',
    [
      'Approve the draft as C2 immediately and let C5 review only the implemented feature|||Duyệt bản nháp ngay với vai C2 rồi để C5 chỉ review tính năng đã code',
      'Ask AI to silently rewrite the entire SRS document from scratch and submit without reading|||Bảo AI viết lại toàn bộ file SRS từ đầu rồi đem nộp luôn không cần đọc',
      'Take a break, review as C5, correct the defects as C2 and check DoR before approval|||Nghỉ rồi review với vai C5, sửa lỗi với vai C2 và kiểm DoR trước khi duyệt',
      'Skip requirement review completely and catch requirement bugs during Final Presentation|||Bỏ hẳn bước review yêu cầu và để tới buổi Bảo vệ cuối rồi sửa sau'
    ],
    2,
    'Cooling-off breaks author blindness; rotating C3/C4 + C5 + C1 with checklists (and AI strictly as a defect hunter) catches defects at 1/100th the post-release cost (Boehm & Basili, 2001). Lesson 4.7.|||Nghỉ ngắt mạch phá chứng mù tác giả; xoay mũ C3/C4 + C5 + C1 có checklist (và AI chỉ liệt kê lỗi) bắt lỗi với chi phí rẻ hơn tới 100 lần so với sau phát hành (Boehm & Basili, 2001). Bài 4.7.')
];

export default {
  title: 'Chapter 4 — Requirements Engineering (BA Hat)|||Chương 4 — Yêu cầu (mũ BA)',
  description: 'Trọn bộ quy trình Phân tích & Đặc tả Yêu cầu chuẩn doanh nghiệp và SEP490/SWP391 dưới mũ C2 BA trên CT Work (LF #2): Khơi gợi yêu cầu & Sổ Q&A câu hỏi đóng (bài học FBI VCF 170 triệu USD); Main Workflow & Đặc tả Use Case 7 dòng 6 Luật Vàng (bài học Knight Capital 2012, OWASP A04); Business Rules 5 loại song ngữ, System Messages riêng từng tham số, Data Dictionary & NFR Planguage (bài học Air Canada 2024, OWASP API6); Screen Flow, Ma trận phân quyền chặn 403 Backend, Wireframe/Figma 5 trạng thái UI & Duyệt Mockup (bài học Citibank 900 triệu USD); User Story lát cắt dọc INVEST + AC Given/When/Then "1+3+1" (bài học BBC DMI); Report 3 SRS tăng dần v0.9→v1.2 + khởi tạo RTM 3 bảng có COUNTIFS (bài học truy vết Boeing 737 MAX); Review chéo 3 mũ Dev Khả thi / QA Kiểm được + STRIDE-lite (Fagan 1976 & Boehm/Basili 2001); Lab trọn gói BA trên CT Work và Kiểm tra 12 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    B7,
    B8,
    {
      title: '4.9 — Chapter 4 Quiz|||4.9 — Kiểm tra Chương 4',
      slug: 'dm5-4-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười hai câu hỏi tình huống bao trọn Chương 4: Q&A câu hỏi đóng & tiêu chí đóng Q&A, 6 Luật Vàng Đặc tả UC 7 dòng, Secondary Actor & chiều mũi tên «extend», bài học Air Canada 2024 & BR-33, NFR Planguage đo được, ảo giác ẩn nút OWASP A01, 5 trạng thái UI, checklist AC đề xuất "1+3+1" Given/When/Then, lỗi tách bảng User/Staff trong ERD, khởi tạo RTM 3 bảng với COUNTIFS và quy trình Review chéo 3 mũ có nghỉ ngắt mạch.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>4.9 — Check your mastery of Requirements Engineering (BA Hat)</h2>
<p class="lead">Twelve scenario-based questions covering Lessons 4.1–4.8. Aim for at least 10/12 before switching to the Dev Lead / Architect hat in Chapter 5 (System Architecture, ERD, OpenAPI &amp; Report 4 SDS). Every explanation points directly to the lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>4.9 — Kiểm tra độ nắm vững Phân tích Yêu cầu (mũ BA)</h2>
<p class="lead">Mười hai câu hỏi tình huống bao trọn Bài 4.1–4.8. Hãy đặt mục tiêu đạt tối thiểu 10/12 trước khi đổi sang mũ Dev Lead / Kiến trúc sư ở Chương 5 (Kiến trúc hệ thống, ERD, OpenAPI &amp; Report 4 SDS). Mỗi lời giải đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ4 },
    },
  ],
};
