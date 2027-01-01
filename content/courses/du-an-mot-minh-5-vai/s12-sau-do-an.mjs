/**
 * Chương 12 — Sau đồ án & tổng kết khoá (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 5 bài kiến thức & cẩm nang (12.1–12.5), 1 bài Lab thực hành trên CT Work (12.6, dm5-12-lab),
 * 1 Đề thực hành cuối khoá kiểu PE 120 phút (12.7, dm5-12-de-cuoi) và bài Kiểm tra tổng kết khoá 15 câu (12.8, dm5-12-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s12/b1-sang-doi-that.mjs';
import B2 from './s12/b2-bang-chung-nang-luc.mjs';
import B3 from './s12/b3-doi-de-tai-tmdt.mjs';
import B4 from './s12/b4-quy-mo-doanh-nghiep.mjs';
import B5 from './s12/b5-bo-cong-cu-mang-theo.mjs';
import B6 from './s12/b6-lab.mjs';
import B7 from './s12/b7-de-cuoi.mjs';

const QUIZ12 = [
  Q('dm5-12-q1',
    'According to Brooks\'s Law (1975), when you move from a solo 5-hat project (n = 1) to a real 5-person SEP490 team (n = 5), how many external communication paths exist and which habit MUST change on Day 1?|||Theo Định luật Brooks (1975), khi bạn chuyển từ dự án 1 người 5 mũ (n = 1) sang nhóm SEP490 5 người thật (n = 5), có bao nhiêu đường giao tiếp và thói quen nào BẮT BUỘC phải đổi ngay Ngày 1?',
    [
      '5 paths, ask each developer to report only to the leader|||5 đường trao đổi, yêu cầu từng người chỉ báo cáo cho trưởng nhóm',
      '10 paths, coordinate dependencies across the team|||10 đường trao đổi, điều phối phụ thuộc trong nhóm',
      '0 paths, let the board handle coordination|||0 đường trao đổi, để bảng tự điều phối',
      '25 paths, replace slices with separate layers|||25 đường trao đổi, thay luồng bằng các tầng riêng',
    ],
    1,
    'n(n−1)/2 = 5×4/2 = 10 communication paths. Solo veterans fail real teams when they act as a bottleneck hero instead of enforcing Dual Ownership, peer review buddies, and disciplined repo-split onboarding. Lesson 12.1.|||n(n−1)/2 = 5×4/2 = 10 kênh giao tiếp. Người từng làm solo hay vấp ở đội thật nếu ôm việc làm anh hùng thay vì áp dụng Sở hữu Kép, cặp review chéo và onboarding bài bản khi tách repo. Bài 12.1.'),

  Q('dm5-12-q2',
    'When transitioning from a solo v1 prototype (e.g., LabFlow v1) into a real 5-person SEP490 Capstone team, what does the Repo-Split & Inheritance Declaration rule require?|||Khi chuyển từ bản prototype solo v1 (vd LabFlow v1) sang nhóm đồ án tốt nghiệp SEP490 5 người thật, quy tắc Tách repo & khai báo kế thừa quy định gì?',
    [
      'Import the prototype unchanged because the team can start from a working baseline|||Nhập nguyên bản mẫu vì nhóm có thể bắt đầu từ bản chạy được',
      'Confirm reuse rules and treat the prototype as a reference|||Xác nhận quy định dùng lại và xem bản mẫu là tài liệu tham khảo',
      'Leave the prototype out of the project history|||Bỏ bản mẫu khỏi lịch sử dự án',
      'Share the prototype\'s admin login with the team|||Chia sẻ tài khoản quản trị bản mẫu với nhóm',
    ],
    1,
    'Repo-split & transparent inheritance declaration protects academic integrity AND gives every teammate genuine code ownership so all 5 can defend confidently. Lesson 12.1 & 11.5.|||Tách repo & khai báo kế thừa minh bạch vừa bảo vệ liêm chính học thuật vừa giúp cả 5 thành viên thật sự làm chủ code để bảo vệ tự tin. Bài 12.1 & 11.5.'),

  Q('dm5-12-q3',
    'Which CV bullet best applies Google\'s XYZ Formula AND stays 100% honest about a solo 5-role project?|||Dòng CV nào áp dụng chuẩn nhất Công thức XYZ của Google ĐỒNG THỜI trung thực 100% về dự án 1 người đóng 5 vai?',
    [
      '“Led five developers to deliver a booking system with full test coverage”|||“Dẫn dắt năm lập trình viên bàn giao hệ thống đặt phòng có độ phủ test đầy đủ”',
      '"Participated in building a lab booking web app and learned Git and PostgreSQL."|||"Tham gia làm web đặt phòng lab và học Git cùng PostgreSQL."',
      '“Prevented double bookings in a 50-request concurrency test using an exclusion constraint”|||“Chặn đặt trùng trong test 50 request đồng thời bằng ràng buộc loại trừ”',
      '"Built 100% bug-free enterprise AI platform with 99.999% uptime."|||"Xây dựng nền tảng AI doanh nghiệp không lỗi 100% với uptime 99,999%."',
    ],
    2,
    'Strong XYZ bullets pair measurable verifiable outcomes with concrete engineering actions while being completely honest about solo scope and real tech stack. Lesson 12.2.|||Dòng CV XYZ mạnh ghép kết quả đo kiểm chứng được với hành động kỹ thuật cụ thể và trung thực tuyệt đối về phạm vi làm một mình lẫn công nghệ thật. Bài 12.2.'),

  Q('dm5-12-q4',
    'Before making a university project repository public — or writing about your OJT work on a CV — which security & NDA check is MANDATORY?|||Trước khi bật chế độ công khai cho repo đồ án — hoặc viết về công việc OJT lên CV — bước kiểm tra bảo mật & NDA nào là BẮT BUỘC?',
    [
      'Delete local configuration and check only the files in the latest commit|||Xoá cấu hình cục bộ rồi chỉ kiểm tra file trong commit mới nhất',
      'Scan history, rotate leaked secrets and remove private data|||Quét lịch sử, thay secret bị lộ rồi loại dữ liệu riêng tư',
      'Show real account details to prove ownership|||Hiện thông tin tài khoản thật để chứng minh sở hữu',
      'Keep personal emails in the test data|||Giữ email cá nhân trong dữ liệu test',
    ],
    1,
    'Secrets inside past git commits stay exploitable even after deleting the file in HEAD (GitGuardian 2024), and leaking NDA client assets can end an OJT/job immediately. Lesson 12.2.|||Bí mật từng nằm trong commit cũ vẫn bị khai thác dù bạn xoá file ở HEAD (GitGuardian 2024), còn làm lộ tài sản khách hàng dưới NDA có thể khiến bạn mất việc ngay lập tức. Bài 12.2.'),

  Q('dm5-12-q5',
    'Your lecturer switches your topic on Monday to a Multi-Vendor E-Commerce Marketplace ("ShopFlow"). Which combination protects BOTH inventory accuracy under flash-sale load AND payment integrity?|||Thứ Hai giảng viên đổi đề tài sang Sàn thương mại điện tử nhiều người bán ("ShopFlow"). Cặp cơ chế nào bảo vệ ĐỒNG THỜI tính chính xác tồn kho lúc flash sale VÀ tính toàn vẹn thanh toán?',
    [
      'Read stock in Java and save the new quantity in a separate database call|||Đọc tồn kho trong Java rồi lưu số lượng mới bằng lời gọi riêng',
      'Use an atomic conditional update that subtracts stock only if enough units remain|||Dùng cập nhật nguyên tử có điều kiện, chỉ trừ tồn kho khi còn đủ số lượng',
      'Disable the Buy button in React after 1 click and skip database constraints|||Ẩn nút Mua trên React sau 1 cú bấm và bỏ qua ràng buộc CSDL',
      'Allow negative stock_qty and manually email buyers the next morning to apologize|||Cho phép tồn kho âm rồi sáng hôm sau gửi email xin lỗi khách hàng bằng tay',
    ],
    1,
    'Client-side price tampering, TOCTOU flash-sale overselling, and forged/replayed webhooks are the top three e-commerce attack vectors, all solved at the backend + DB invariant layer. Lesson 12.3.|||Sửa giá từ client, chạy đua TOCTOU bán âm kho và giả/lặp webhook là ba đòn tấn công lớn nhất trên TMĐT, đều phải chặn ở tầng backend + ràng buộc CSDL. Bài 12.3.'),

  Q('dm5-12-q6',
    'How does LabFlow AI\'s core engineering design map onto ShopFlow (Multi-Vendor E-Commerce)?|||Các mẫu kỹ thuật lõi của LabFlow AI ánh xạ sang ShopFlow (Sàn TMĐT) như thế nào?',
    [
      'Reuse the booking interval constraint unchanged to prevent negative stock|||Dùng nguyên ràng buộc khoảng đặt phòng để ngăn tồn kho âm',
      'Map booking exclusivity to atomic stock control and reuse the same concurrency testing approach|||Ánh xạ chống đặt trùng sang kiểm soát tồn kho nguyên tử rồi dùng lại cách kiểm thử đồng thời',
      'Only the CSS theme transfers; database and QA practices are completely unrelated|||Chỉ giữ được giao diện CSS; thiết kế CSDL và QA hoàn toàn không liên quan',
      'ShopFlow requires 15 microservices on Day 1 while LabFlow uses a monolith|||ShopFlow bắt buộc làm 15 microservices ngay Ngày 1 còn LabFlow dùng monolith',
    ],
    1,
    'Most software delivery mastery is domain-independent: once you own the underlying concurrency, idempotency, state-machine, and scope-auth patterns, pivoting domains takes days instead of months. Lesson 12.3.|||Phần lớn năng lực làm dự án không phụ thuộc đề tài: khi đã làm chủ mẫu đồng thời, idempotent, máy trạng thái và phân quyền phạm vi, đổi đề tài chỉ tính bằng ngày. Bài 12.3.'),

  Q('dm5-12-q7',
    'In a 60-person enterprise program (e.g., 6 Scrum squads), what is the primary purpose of Scrum of Scrums (or SAFe PI Planning at larger scale)?|||Trong chương trình doanh nghiệp 60 người (vd 6 đội Scrum), mục đích chính của Scrum of Scrums (hoặc SAFe PI Planning ở quy mô lớn hơn) là gì?',
    [
      'Assign each developer\'s daily tasks through a single programme manager|||Giao việc hằng ngày cho từng lập trình viên qua một quản lý chương trình',
      'Coordinate dependencies and shared API changes across squads|||Điều phối phụ thuộc và thay đổi API chung giữa các nhóm',
      'Replace unit testing and code reviews inside each squad|||Thay thế unit test và code review bên trong từng squad',
      'Merge all 60 people into a single 3-hour Daily Standup every morning|||Gộp cả 60 người vào một buổi Daily Standup dài 3 tiếng mỗi sáng',
    ],
    1,
    'At multi-squad scale (Conway\'s Law), cross-team dependencies become the #1 delay driver; Scrum of Scrums and PI Planning align interfaces and blockers across squads. Lesson 12.4.|||Ở quy mô nhiều đội (Định luật Conway), phụ thuộc liên đội trở thành nguyên nhân trễ số 1; Scrum of Scrums và PI Planning giúp đồng bộ giao diện và gỡ tắc giữa các đội. Bài 12.4.'),

  Q('dm5-12-q8',
    'What shared engineering lesson connects the Knight Capital trading meltdown (~$440–$460M lost in 45 min, 2012) and the CrowdStrike Falcon global outage (~8.5M Windows machines, 2024)?|||Bài học kỹ thuật chung nào kết nối thảm hoạ giao dịch Knight Capital (lỗ ~440–460 triệu USD trong 45 phút, 2012) và sự cố toàn cầu CrowdStrike Falcon (~8,5 triệu máy Windows, 2024)?',
    [
      'Deploy to everyone at once so every machine runs the same configuration|||Triển khai đồng loạt để mọi máy chạy cùng cấu hình',
      'Validate releases and roll them out in stages|||Kiểm tra bản phát hành rồi triển khai theo từng đợt',
      'Replace automated checks with a manual review|||Thay kiểm tra tự động bằng review thủ công',
      'Treat configuration as separate from releases|||Coi cấu hình tách khỏi bản phát hành',
    ],
    1,
    'Knight Capital (SEC Rel. 34-70694 cites ~$460M; Knight Form 8-K reported ~$440M) proved manual deploys and dead feature flags are lethal; CrowdStrike (PIR 2024) proved config/content updates need strict validation and progressive Canary Rings. Lesson 12.4.|||Knight Capital (SEC ghi ~460 triệu; Knight báo ~440 triệu) chứng minh deploy tay và cờ cũ cực kỳ nguy hiểm; CrowdStrike (PIR 2024) chứng minh cập nhật cấu hình cũng cần kiểm biên chặt và vòng Canary tăng dần. Bài 12.4.'),

  Q('dm5-12-q9',
    'In enterprise production operations, what is the right order of action when an on-call alert wakes you at 2 a.m. AND what happens promptly after recovery (e.g., within ~48–72 hours depending on company policy)?|||Trong vận hành production doanh nghiệp, thứ tự hành động ĐÚNG khi cảnh báo trực on-call reo lúc 2 giờ sáng là gì VÀ việc gì diễn ra ngay sau khi khôi phục (vd trong ~48–72 giờ tuỳ chính sách công ty)?',
    [
      'Find the exact cause before taking any action to restore service|||Tìm nguyên nhân chính xác trước khi khôi phục dịch vụ',
      'Restore service first, then investigate and document the cause in a post-incident review|||Khôi phục dịch vụ trước rồi điều tra và ghi nguyên nhân trong buổi rà soát sự cố',
      'SSH straight into the prod database and manually delete rows until alerts stop|||SSH thẳng vào DB production và xoá tay dữ liệu tới khi hết cảnh báo',
      'Mute the alert channel until Monday morning standup|||Tắt tiếng kênh cảnh báo cho tới buổi standup sáng thứ Hai',
    ],
    1,
    'Mitigate customer impact first via Runbook/rollback; analyze systemic root causes afterward in a Blameless Postmortem so the same class of outage cannot repeat. Lesson 12.4.|||Cầm máu cho khách hàng trước bằng Runbook/rollback; phân tích nguyên nhân gốc hệ thống sau đó trong Blameless Postmortem để cùng nhóm lỗi không tái diễn. Bài 12.4.'),

  Q('dm5-12-q10',
    'What is the "Dirty Template Risk" warned about in Lesson 12.5\'s Take-Home Toolkit?|||"Rủi ro Mẫu bẩn" (Dirty Template Risk) được cảnh báo trong Bộ công cụ mang theo Bài 12.5 là gì?',
    [
      'Starting with a blank template that lacks the previous project\'s examples|||Bắt đầu bằng mẫu trống thiếu ví dụ của dự án trước',
      'Reusing a filled template with old data still inside|||Dùng lại mẫu đã điền mà còn sót dữ liệu cũ',
      'Exporting the report to PDF before review|||Xuất báo cáo sang PDF trước khi review',
      'Saving the template version in Git|||Lưu phiên bản mẫu trong Git',
    ],
    1,
    'Keep a clean blank toolkit folder with explicit placeholders and always run a Find-All audit before submission or reuse. Lesson 12.5.|||Luôn giữ thư mục mẫu trống sạch có chỗ giữ rõ ràng và chạy quét Find-All trước khi nộp hoặc tái sử dụng. Bài 12.5.'),

  Q('dm5-12-q11',
    'Course Synthesis (Ch 0–1): Why does the Solo 5-Hat method insist on a cooling-off gap (1–24 hours) between coding (C3/C4) and reviewing/testing (C5), plus 1 real Git identity?|||Tổng hợp khoá (Ch 0–1): Vì sao phương pháp 1 người 5 mũ nhấn mạnh khoảng nghỉ làm nguội (1–24 giờ) giữa lúc code (C3/C4) và lúc review/test (C5), cộng với 1 danh tính Git thật?',
    [
      'Spread commits across several days to make each role look independent|||Rải commit qua nhiều ngày để từng vai có vẻ độc lập',
      'Reduce bias during self-review and make the real author of every contribution visible|||Giảm thiên vị khi review và minh bạch tác giả',
      'Avoid GitHub limits on review frequency|||Tránh giới hạn tần suất review của GitHub',
      'Avoid duplicate cards in the board|||Tránh trùng thẻ trên bảng',
    ],
    1,
    'Separation of duties + cooling-off gap catches real bugs; 1 real Git identity + honest solo/AI disclosure prevents academic-integrity failure. Lessons 0.2, 1.5, 11.5.|||Tách nhiệm vụ + khoảng nghỉ làm nguội giúp bắt lỗi thật; 1 danh tính Git thật + công khai trung thực về solo/AI giúp tránh vi phạm liêm chính học thuật. Bài 0.2, 1.5, 11.5.'),

  Q('dm5-12-q12',
    'Course Synthesis (Ch 2–3 & PE 12.7): Mid-Iteration 2, your team is 20% behind velocity and a stakeholder demands a large new feature immediately. Which PM action is RIGHT?|||Tổng hợp khoá (Ch 2–3 & PE 12.7): Giữa Iteration 2, đội đang chậm 20% velocity và khách/GV đòi thêm ngay một tính năng lớn. Hành động PM nào là ĐÚNG?',
    [
      'Accept the request and postpone the impact analysis until the next iteration|||Nhận yêu cầu rồi dời phân tích ảnh hưởng sang vòng sau',
      'Assess the change and offer a documented trade-off|||Đánh giá thay đổi rồi đề xuất phương án đánh đổi có ghi lại',
      'Ignore the request until the next milestone|||Bỏ qua yêu cầu tới mốc tiếp theo',
      'Work overtime to keep the original plan|||Làm thêm giờ để giữ kế hoạch ban đầu',
    ],
    1,
    'Never absorb unbudgeted scope silently or sacrifice sleep/quality, make scope, schedule, and quality trade-offs visible with written sign-off. Lessons 12.5, 12.7.|||Không bao giờ âm thầm nuốt phạm vi phát sinh hay đánh đổi giấc ngủ/chất lượng, luôn minh bạch bài toán đánh đổi phạm vi–lịch–chất lượng bằng văn bản. Bài 12.5, 12.7.'),

  Q('dm5-12-q13',
    'Course Synthesis (Ch 5 & PE 12.7): Why is a Modular Monolith (with clean module facades, separate migrations, and ArchUnit checks) the preferred architecture for a 1–5 person capstone over Microservices?|||Tổng hợp khoá (Ch 5 & PE 12.7): Vì sao Modular Monolith (có facade module sạch, migration tách bạch và kiểm ArchUnit) được ưu tiên hơn Microservices cho đồ án 1–5 người?',
    [
      'It lets every module share database tables without checking dependencies|||Nó cho mọi module dùng chung bảng mà không kiểm tra dependency',
      'It keeps module boundaries without distributed overhead|||Nó giữ ranh giới module mà tránh chi phí hệ phân tán',
      'It avoids the need for API contracts|||Nó loại bỏ nhu cầu có hợp đồng API',
      'It lets teams deploy each module independently|||Nó cho nhóm triển khai riêng từng module',
    ],
    1,
    'A clean Modular Monolith delivers working, verifiable software under capstone constraints and earns higher defense marks than half-broken Microservices. Chapter 5 & Lesson 12.7.|||Modular Monolith sạch tạo ra sản phẩm chạy chắc, kiểm chứng được trong khung thời gian đồ án và ghi điểm hội đồng cao hơn hẳn Microservices làm dở dang. Chương 5 & Bài 12.7.'),

  Q('dm5-12-q14',
    'Course Synthesis (Ch 9–10 & PE 12.7): On MediSlot, Patient A modifies the URL to GET /api/v1/prescriptions/{patientB_id} using Patient A\'s valid JWT. What vulnerability is being tested and what is the ONLY safe fix?|||Tổng hợp khoá (Ch 9–10 & PE 12.7): Trên MediSlot, Bệnh nhân A đổi URL thành GET /api/v1/prescriptions/{id_benh_nhan_B} kèm JWT hợp lệ của chính mình. Đây là kiểm thử lỗ hổng nào và đâu là cách vá DUY NHẤT an toàn?',
    [
      'XSS, escape the id in the page before sending the request to the API|||XSS, escape ID trên trang trước khi gửi request đến API',
      'IDOR, enforce ownership in the backend lookup|||IDOR, kiểm tra chủ sở hữu khi tra cứu ở backend',
      'Slow query, remove the ownership filter|||Truy vấn chậm, bỏ bộ lọc chủ sở hữu',
      'CORS, limit requests to the frontend origin|||CORS, giới hạn request từ origin frontend',
    ],
    1,
    'UI hiding is never security; object-level authorization MUST run server-side against the đã kiểm chứng JWT identity and be proved by automated tests. Lessons 10.2, 12.7.|||Ẩn giao diện không bao giờ là bảo mật; phân quyền cấp đối tượng PHẢI chạy ở server dựa trên danh tính JWT đã xác thực và chứng minh bằng test tự động. Bài 10.2, 12.7.'),

  Q('dm5-12-q15',
    'Course Synthesis (Ch 10–11): Which combination best locks in an 8–9+ defense score on SWP391/SEP490?|||Tổng hợp khoá (Ch 10–11): Tổ hợp chuẩn bị nào khoá chặt nhất mức điểm bảo vệ 8–9+ ở SWP391/SEP490?',
    [
      'Read each report aloud and leave the live demo for the final minute|||Đọc từng báo cáo rồi để demo trực tiếp đến phút cuối',
      'Complete traceability, evidence-based slides and a rehearsed demo|||Truy vết đầy đủ, slide có minh chứng và demo đã tập',
      'Copying a senior group\'s Report 7 and hiding your AI Usage Report|||Chép Report 7 của khoá trước và giấu AI Usage Report',
      'Skipping live demo completely and showing static Figma mockups|||Bỏ hẳn demo chạy thật và chỉ mở bản vẽ Figma tĩnh',
    ],
    1,
    'Every pillar reinforces the others: verifiable artifacts, calm live/Plan-B demo with failure paths, fast evidence retrieval, rehearsed 5-hat PREP answers, and total honesty. Chapter 11 & 12.|||Mọi trụ cột nâng đỡ nhau: hồ sơ kiểm chứng được, demo/Plan B bình tĩnh có đường lỗi, mở bằng chứng nhanh, trả lời PREP 5 mũ nhuần nhuyễn và trung thực tuyệt đối. Chương 11 & 12.'),
];

export default {
  title: 'Chapter 12 — After the Project & Course Wrap-Up|||Chương 12 — Sau đồ án & tổng kết khoá',
  description: 'Khép lại hành trình 1 người 5 vai và mở cửa sang chặng tiếp theo: chuyển từ 5 mũ sang đội thật SEP490/OJT (Định luật Brooks, Sở hữu Kép, tách repo & khai báo kế thừa), dựng Bộ Hồ sơ Bằng chứng 4 tầng cho CV/phỏng vấn, Đổi đề tài trong 1 tuần làm mẫu trọn trên Sàn TMĐT ShopFlow, Lên quy mô doanh nghiệp 20–100 người (CMMI, môi trường, Canary/Blue-Green, On-Call), Bộ công cụ mang theo một trang, Lab thực hành trên CT Work, Đề thực hành cuối khoá kiểu PE 120 phút và Bài kiểm tra tổng kết 15 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    B7,
    {
      title: '12.8 — Final Course Comprehensive Quiz (15 Questions)|||12.8 — Kiểm tra tổng kết khoá (15 câu)',
      slug: 'dm5-12-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười lăm câu tổng kết Chương 12 và toàn khoá (0–12): chuyển sang đội thật & Định luật Brooks, tách repo & khai báo kế thừa, CV công thức XYZ & kiểm toán bí mật/NDA, đổi đề tài sang Sàn TMĐT (chống bán âm + HMAC webhook), Scrum of Scrums/SAFe, bài học Knight Capital & CrowdStrike, On-Call/Postmortem, Rủi ro mẫu bẩn, xử lý CR giữa sprint, Modular Monolith, IDOR/BOLA và công thức bảo vệ 8–9+ điểm.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Final Comprehensive Quiz</span>
<h2>Verify full-course mastery (Chapters 0–12)</h2>
<p class="lead">Fifteen scenario questions spanning Chapter 12 (real-team handover, career evidence, 1-week e-commerce topic pivot, enterprise scale, toolkit) and core engineering principles from the entire course. Aim for ≥ 13/15 before your defense or OJT interviews!</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Kiểm tra tổng kết khoá</span>
<h2>Kiểm chứng độ làm chủ toàn khoá (Chương 0–12)</h2>
<p class="lead">Mười lăm câu tình huống phủ trọn Chương 12 (sang đội thật, hồ sơ bằng chứng nghề nghiệp, đổi đề tài 1 tuần sang Sàn TMĐT, quy mô doanh nghiệp, bộ công cụ) cùng các nguyên tắc xương sống của cả khoá. Nhắm ≥ 13/15 trước khi bước vào bảo vệ hoặc phỏng vấn OJT!</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ12 },
    },
  ],
};
