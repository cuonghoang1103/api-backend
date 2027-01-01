/**
 * Chương 5 — Thiết kế (mũ Dev lead / kiến trúc) (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 7 bài kiến thức (5.1–5.7), 1 bài Lab thực hành trên CT Work LF #2 & repo (5.8, dm5-5-lab) và bài kiểm tra 12 câu (5.9, dm5-5-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s05/b1-chon-kien-truc.mjs';
import B2 from './s05/b2-modular-monolith.mjs';
import B3 from './s05/b3-thiet-ke-csdl.mjs';
import B4 from './s05/b4-hop-dong-api-openapi.mjs';
import B5 from './s05/b5-thiet-ke-frontend.mjs';
import B6 from './s05/b6-sequence-state-diagram.mjs';
import B7 from './s05/b7-report4-sds-review.mjs';
import B8 from './s05/b8-lab.mjs';

const QUIZ5 = [
  Q('dm5-5-q1',
    'At your Final Defense, a committee member asks: "Why did you choose a Modular Monolith instead of Microservices for LabFlow AI?" Which response is strongest?|||Tại buổi Bảo vệ, một giám khảo hỏi: "Tại sao nhóm chọn Modular Monolith mà không làm Microservices cho LabFlow AI?" Câu trả lời nào thuyết phục nhất?',
    [
      '“A monolith lets every module share its internal entities without extra interfaces”|||“Monolith cho phép mọi module dùng chung entity nội bộ mà không cần interface”',
      '“One team can enforce module boundaries without distributed overhead”|||“Một nhóm có thể giữ ranh giới module mà không chịu chi phí hệ phân tán”',
      '"Monoliths never need module boundaries or architecture docs."|||"Monolith không cần ranh giới module hay tài liệu kiến trúc gì cả."',
      '"We didn\'t know Microservices existed until today."|||"Nhóm không biết Microservices tồn tại cho tới hôm nay ạ."'
    ],
    1,
    'A strong defense answer ties Conway\'s Law, real industry evidence (Segment 2018, Prime Video\'s monitoring service 2023, Shopify), ACID booking needs, ArchUnit enforcement, and a concrete extraction path together. Lesson 5.1.|||Câu trả lời bảo vệ thuyết phục kết nối Luật Conway, dẫn chứng thực tế (Segment 2018, dịch vụ giám sát của Prime Video 2023, Shopify), nhu cầu ACID lõi, kiểm ranh giới ArchUnit và lộ trình tách rõ ràng. Bài 5.1.'),

  Q('dm5-5-q2',
    'Why must an Architecture Decision Record (ADR) include an "Alternatives Considered & Why Rejected" section?|||Vì sao một Architecture Decision Record (ADR) bắt buộc phải có mục "Các phương án đã cân nhắc & Lý do bác bỏ"?',
    [
      'To show that the chosen design is the only option the team evaluated|||Để cho thấy thiết kế đã chọn là phương án duy nhất nhóm đánh giá',
      'To preserve the reasons for a decision and its trade-offs|||Để lưu lý do ra quyết định và các đánh đổi',
      'So you can delete the ADR file once coding starts|||Để xoá file ADR đi ngay khi bắt đầu code',
      'Because Git refuses to commit Markdown files without that heading|||Vì Git từ chối commit file Markdown nếu thiếu tiêu đề đó'
    ],
    1,
    'ADRs (Nygard, 2011) preserve architectural context and rejected alternatives so decisions remain auditable and never get blindly overturned. Lesson 5.1.|||ADR (Nygard, 2011) lưu giữ bối cảnh và các phương án bị bác để mọi quyết định đều kiểm chứng được và không bị lật lại vô căn cứ. Bài 5.1.'),

  Q('dm5-5-q3',
    'Which practice VIOLATES the 5 Modular Monolith Boundary Rules and secretly turns your app into a Big Ball of Mud?|||Thao tác nào dưới đây VI PHẠM 5 Nguyên tắc Ranh giới Modular Monolith và âm thầm biến ứng dụng thành khối bùn rối?',
    [
      'Calling the public Catalog API from reservation to look up a lab|||Gọi API Catalog công khai từ reservation để tra phòng',
      'Injecting a repository from catalog.internal into reservation|||Tiêm repository từ catalog.internal vào reservation',
      'Publishing ReservationCreated for another module to handle|||Phát sự kiện ReservationCreated cho module khác xử lý',
      'Running an ArchUnit check for dependency cycles in CI|||Chạy kiểm tra vòng phụ thuộc bằng ArchUnit trong CI'
    ],
    1,
    'Directly injecting another module\'s internal repository and spanning one transaction across multiple modules + external SMTP violates Rules 1, 3, and 4. Lesson 5.2.|||Tiêm thẳng repository nội bộ của module khác và gộp nhiều module + SMTP ngoài vào một transaction phá vỡ Nguyên tắc 1, 3 và 4. Bài 5.2.'),

  Q('dm5-5-q4',
    'How do you guarantee automatically on every Pull Request that no teammate breaks your Modular Monolith package boundaries?|||Làm thế nào để tự động bảo đảm ở mọi Pull Request rằng không ai phá vỡ ranh giới package của Modular Monolith?',
    [
      'Write a polite reminder at the bottom of README.md and hope nobody forgets at 2 AM|||Viết lời nhắc lịch sự cuối tệp README.md và cầu mong lúc 2 giờ sáng không ai quên',
      'Run ArchUnit checks in CI to fail the build on forbidden imports or cycles|||Chạy ArchUnit trong CI để build lỗi khi có import bị cấm hoặc vòng phụ thuộc',
      'Move all entities into a single `common/` package so every module can access everything|||Dồn toàn bộ entity vào một gói `common/` chung để module nào cũng truy cập được hết',
      'Review imports manually at the end of each iteration and record exceptions|||Rà import thủ công cuối mỗi vòng rồi ghi các ngoại lệ'
    ],
    1,
    'ArchUnit / Spring Modulith turns architectural rules into executable CI gates rather than ignored prose. Lesson 5.2.|||ArchUnit / Spring Modulith biến luật kiến trúc thành cổng kiểm tự động trên CI thay vì văn bản dễ bị quên. Bài 5.2.'),

  Q('dm5-5-q5',
    'Why is checking `if (!repo.existsOverlap(labId, start, end)) repo.save(...)` in Java NOT enough to stop double-booking (and what real-world bug class is this)?|||Vì sao viết `if (!repo.existsOverlap(labId, start, end)) repo.save(...)` trong Java KHÔNG đủ chặn đặt trùng (và đây là lớp lỗ hổng thực tế nào)?',
    [
      'Java does not support `if` statements inside `@Service` classes|||Java không hỗ trợ lệnh `if` trong lớp `@Service`',
      'Concurrent checks can both pass, so enforce overlap in the database|||Hai lượt kiểm tra đều có thể qua nên chặn trùng ở cơ sở dữ liệu',
      'A transaction around the check and insert automatically serialises the requests|||Transaction bao quanh kiểm tra và insert tự xếp các request tuần tự',
      'PostgreSQL cannot store timestamps with timezones|||PostgreSQL không lưu được thời gian kèm múi giờ'
    ],
    1,
    'TOCTOU check-then-act fails under concurrency; enforcing the exclusion constraint in PostgreSQL (and proving it with 50-thread Testcontainers tests) makes double-booking physically impossible. Lesson 5.3.|||Kiểm rồi mới ghi (TOCTOU) gãy khi chạy đồng thời; khoá bằng exclusion constraint ngay trong PostgreSQL (và chứng minh bằng test 50 luồng trên Testcontainers) làm đặt trùng trở thành bất khả thi. Bài 5.3.'),

  Q('dm5-5-q6',
    'On LabFlow AI, two Lab Managers open the exact same `PENDING_APPROVAL` reservation at 10:00 and click Approve and Reject 1 second apart. Which database/JPA mechanism prevents silent overwrites?|||Trên LabFlow AI, hai Lab Manager mở cùng một đơn `PENDING_APPROVAL` lúc 10:00 rồi bấm Duyệt và Từ chối cách nhau 1 giây. Cơ chế CSDL/JPA nào ngăn việc ghi đè âm thầm?',
    [
      'Optimistic locking with @Version on the reservation entity|||Khoá lạc quan bằng @Version trên entity lượt đặt',
      'Automatic schema updates with Hibernate ddl-auto=update|||Tự cập nhật schema bằng Hibernate ddl-auto=update',
      'Disabling foreign keys on `reservations`|||Tắt khoá ngoại trên bảng `reservations`',
      'Storing dates as `VARCHAR` strings|||Lưu ngày tháng dưới dạng chuỗi `VARCHAR`'
    ],
    0,
    'Optimistic locking (`@Version`) protects concurrent edits on the same record, pairing with Exclusion Constraint (two users, same slot) and `idempotency_key` (one user double-clicking). Lesson 5.3.|||Khoá lạc quan (`@Version`) bảo vệ xung đột sửa cùng một bản ghi, bổ sung cho Exclusion Constraint (hai người đua cùng slot) và `idempotency_key` (một người bấm đúp). Bài 5.3.'),

  Q('dm5-5-q7',
    'What is the core benefit of Contract-First API Design (freezing `openapi.yaml` BEFORE coding), and which OWASP API vulnerability happens if `POST /api/v1/reservations` accepts `userId` and `status` directly in the request body?|||Lợi ích cốt lõi của Thiết kế Hợp đồng API trước (chốt `openapi.yaml` TRƯỚC khi code) là gì, và lỗ hổng OWASP API nào xảy ra nếu `POST /api/v1/reservations` nhận thẳng `userId` và `status` trong request body?',
    [
      'Parallel development with fewer tests, risk of duplicate requests from the client|||Phát triển song song với ít test hơn, có nguy cơ request trùng từ client',
      'Parallel development with a shared contract, risk of impersonation and mass assignment|||Phát triển song song theo hợp đồng chung, có nguy cơ mạo danh và mass assignment',
      'OpenAPI replaces the need for PostgreSQL migrations|||OpenAPI thay thế hoàn toàn nhu cầu viết migration PostgreSQL',
      'Only GraphQL needs API contracts; REST never needs them|||Chỉ GraphQL mới cần hợp đồng API; REST không cần'
    ],
    1,
    'Contract-First unlocks parallel BE/FE work (avoiding Mars Climate Orbiter-style mismatches) and forces narrow Request DTOs where actor identity comes strictly from the đã kiểm chứng JWT. Lesson 5.4.|||Contract-First cho phép BE/FE chạy song song (tránh lệch giao tiếp kiểu Mars Climate Orbiter) và ép dùng Request DTO gọn nơi danh tính người gọi lấy tuyệt đối từ JWT đã xác thực. Bài 5.4.'),

  Q('dm5-5-q8',
    'In a React + TypeScript Frontend Design (Lesson 5.5), where should (A) the fetched list of available labs and (B) search/filter/page query controls on screen `S20` live?|||Trong Thiết kế Frontend React + TypeScript (Bài 5.5), (A) danh sách phòng lab trống gọi từ API và (B) bộ lọc tìm kiếm/số trang trên màn `S20` nên đặt ở nhóm State nào?',
    [
      'Use React Context for both so all pages share the same list and filters|||Dùng React Context cho cả hai để các trang chung danh sách và bộ lọc',
      'Use TanStack Query for labs and URL parameters for filters|||Dùng TanStack Query cho phòng và tham số URL cho bộ lọc',
      'Store both inside `localStorage` alongside the JWT refresh token|||Lưu cả hai vào `localStorage` chung chỗ với JWT refresh token',
      'Put everything into one `window.appState` global variable|||Đặt tất cả vào một biến toàn cục `window.appState`'
    ],
    1,
    'Separating Server State (TanStack Query) from URL State (React Router search params) eliminates manual fetch race conditions and keeps filtered views refreshable and shareable. Lesson 5.5.|||Tách Server State (TanStack Query) khỏi URL State (React Router search params) xoá bỏ lỗi đua fetch tay và giữ bộ lọc không mất khi F5 hay chia sẻ link. Bài 5.5.'),

  Q('dm5-5-q9',
    'A React app stores the refresh token in localStorage and relies on ProtectedRoute alone to restrict admin actions. How should you address both risks?|||Ứng dụng React lưu refresh token trong localStorage và chỉ dựa vào ProtectedRoute để giới hạn thao tác quản trị. Bạn xử lý hai rủi ro này thế nào?',
    [
      'Keep the token in localStorage and let the React route guard enforce roles|||Giữ token trong localStorage rồi để route guard của React kiểm tra quyền',
      'Avoid storing refresh tokens in localStorage and enforce roles on the API|||Tránh lưu refresh token trong localStorage và kiểm tra vai trò ở API',
      'Encrypt the token in localStorage and trust the browser\'s role check|||Mã hoá token trong localStorage rồi tin kiểm tra vai trò của trình duyệt',
      'Move the token to sessionStorage and check roles only when rendering the menu|||Chuyển token sang sessionStorage rồi chỉ kiểm tra quyền khi render menu'
    ],
    1,
    'Prevent XSS token theft via HttpOnly refresh cookies + zero unsafe HTML injection, and always back UX Route Guards with real Backend authorization. Lesson 5.5.|||Chặn mất token qua XSS bằng cookie HttpOnly + cấm chèn HTML không an toàn, và luôn có phân quyền Backend thật phía sau Route Guard. Bài 5.5.'),

  Q('dm5-5-q10',
    'Which statement about Sequence Diagrams & State Machines in Report 4 SDS is TRUE?|||Nhận định nào sau đây về Sequence Diagram & State Machine trong Report 4 SDS là ĐÚNG?',
    [
      'Keep diagrams in the report and let the UI decide which transitions are legal|||Lưu sơ đồ trong báo cáo rồi để UI quyết định chuyển trạng thái nào hợp lệ',
      'Keep diagrams in Git, match code names and enforce state transitions in domain methods|||Lưu sơ đồ trong Git, đồng bộ tên với code và kiểm soát chuyển trạng thái ở phương thức domain',
      'Sending SMTP emails directly inside a `@Transactional` booking method is best practice|||Gửi email SMTP trực tiếp bên trong hàm `@Transactional` đặt lịch là cách làm chuẩn nhất',
      'Draw all 25 diagrams in Week 20 from memory without checking the code|||Để tới Tuần 20 ngồi nhớ lại rồi vẽ cả 25 sơ đồ không cần đối chiếu code'
    ],
    1,
    'Versioned PlantUML diagrams showing transactions, outbox, and failure branches, paired with Backend State Machines, prevent Therac-25 (1985–87; Leveson & Turner 1993) concurrency bugs, OWASP A04 state-skipping, and diagram–code drift. Lesson 5.6.|||PlantUML quản lý phiên bản lộ rõ transaction, outbox và nhánh lỗi, đi kèm State Machine ở Backend, ngăn lỗi đồng thời kiểu Therac-25 (1985–87; Leveson & Turner 1993), lỗi nhảy cóc OWASP A04 và lệch sơ đồ–code. Bài 5.6.'),

  Q('dm5-5-q11',
    'What is the #1 Report 4 SDS error lecturers catch most often in SEP490/SWP391 (and how does your `RTM` sheet stop it automatically)?|||Lỗi Report 4 SDS số 1 mà giảng viên hay bắt nhất ở SEP490/SWP391 là gì (và sheet `RTM` chặn nó tự động bằng cách nào)?',
    [
      'Inconsistent fonts in the class descriptions and method signatures|||Font chữ không thống nhất giữa mô tả class và chữ ký phương thức',
      'Missing or outdated diagrams for coded functions|||Thiếu sơ đồ hoặc sơ đồ cũ cho chức năng đã code',
      'Missing section numbers in the report|||Thiếu số mục trong báo cáo',
      'Missing comments in each diagram|||Thiếu chú thích ở mỗi sơ đồ'
    ],
    1,
    'Every coded function MUST have a matching Class + Sequence Diagram in SDS §2.x; RTM `COUNTIFS` catches omissions before submission. Lesson 5.7.|||Mọi function đã code PHẢI có Class + Sequence Diagram khớp tên trong SDS §2.x; công thức `COUNTIFS` trên RTM bắt sót trước khi nộp. Bài 5.7.'),

  Q('dm5-5-q12',
    'You just finished your Report 4 SDS draft at 22:00 under hats C3 + C4. Under the Solo Cross-Hat Design Review Protocol, what MUST happen before you sign off Design Freeze and begin Chapter 6 coding?|||Bạn vừa viết xong bản nháp Report 4 SDS lúc 22:00 dưới mũ C3 + C4. Theo Quy trình Design Review chéo Solo, điều gì BẮT BUỘC diễn ra trước khi ký Chốt Thiết kế và sang lập trình Chương 6?',
    [
      'Approve the design immediately and check security after implementation|||Duyệt thiết kế ngay rồi kiểm tra bảo mật sau khi code',
      'Review after a break with the design checklist and resolve major defects before sign-off|||Nghỉ rồi review theo checklist thiết kế, sửa lỗi lớn trước khi duyệt',
      'Ask AI to generate the entire Spring Boot backend without reviewing the design|||Nhờ AI sinh luôn toàn bộ backend Spring Boot mà khỏi cần review thiết kế',
      'Delete Section 4.5 (PDF Generation) completely even if the template requires keeping the heading|||Xoá luôn tiêu đề Mục 4.5 (Xuất PDF) dù mẫu yêu cầu giữ tiêu đề'
    ],
    1,
    'Cooling-off breaks author blindness; cross-hat review with the 10-Point Checklist + 6-letter STRIDE check catches concurrency, contract, and security flaws when fixes still cost minutes instead of days. Lesson 5.7.|||Nghỉ để đầu óc nguội phá chứng mù tác giả; review chéo bằng Checklist 10 điểm + soi đủ 6 chữ STRIDE bắt gọn lỗi đồng thời, hợp đồng và bảo mật lúc sửa mới tốn vài phút thay vì vài ngày. Bài 5.7.')
];

export default {
  title: 'Chapter 5 — System Design (Dev Lead / Architect Hat)|||Chương 5 — Thiết kế (mũ Dev lead / kiến trúc)',
  description: 'Trọn bộ quy trình Thiết kế Hệ thống chuẩn doanh nghiệp và SEP490/SWP391 dưới mũ Dev Lead / Kiến trúc sư (C3 BE + C4 FE + C1/C5 review): Chọn kiến trúc có lập luận (Monolith thường · Modular Monolith · Microservices, Luật Conway 1968, dẫn chứng Segment 2018 / dịch vụ giám sát audio/video Amazon Prime Video 2023 / Shopify 2019 & viết ADR); Modular Monolith làm đúng với 5 Nguyên tắc Ranh giới, package-by-feature & kiểm tự động ArchUnit; Thiết kế CSDL vật lý ERD → Flyway, bảng 7 cột SDS §1.3 & 3 lá chắn chống đặt trùng (PostgreSQL EXCLUDE USING gist + idempotency_key + @Version, bài học TOCTOU Starbucks 2015); Hợp đồng API OpenAPI 3.1 trước khi code để BE & FE chạy song song (bài học Mars Climate Orbiter 1999, OWASP API1 BOLA & API3); Thiết kế Frontend React+TS với Cây Component, 4 nhóm State, Route Guard & bảo mật frontend (chống script lạ, XSS & lưu token an toàn); Sequence & State Diagram bằng PlantUML trong Git (bài học Therac-25 1985–87; Leveson & Turner 1993, OWASP A04); Report 4 SDS tăng dần v1.0–v1.3 & Design Review chéo 10 điểm + 6 chữ STRIDE (bài học Healthcare.gov 2013); Lab trọn gói 120 phút làm việc thực trên CT Work LF #2 và Kiểm tra 12 câu.',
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
      title: '5.9 — Chapter 5 Quiz|||5.9 — Kiểm tra Chương 5',
      slug: 'dm5-5-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười hai câu hỏi tình huống bao trọn Chương 5: bảo vệ lựa chọn Modular Monolith theo Luật Conway & dẫn chứng thật, vai trò của ADR, 5 Nguyên tắc Ranh giới & ArchUnit, lỗi TOCTOU & PostgreSQL Exclusion Constraint + @Version, Contract-First OpenAPI & BOLA/Mass Assignment, phân loại 4 nhóm State React & bảo mật cookie HttpOnly/Route Guard, PlantUML Sequence/State Machine chặn nhảy cóc, bẫy số 1 của Report 4 SDS + RTM COUNTIFS và Quy trình Design Review chéo sau khi nghỉ để đầu óc nguội.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>5.9 — Check your mastery of System Design (Dev Lead / Architect Hat)</h2>
<p class="lead">Twelve scenario-based questions covering Lessons 5.1–5.8. Aim for at least 10/12 before moving to Chapter 6 (Engineering Foundation, Git Flow, CI, Docker &amp; Self Code Review). Every explanation links directly to the lesson to revisit.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>5.9 — Kiểm tra độ nắm vững Thiết kế Hệ thống (mũ Dev lead / kiến trúc)</h2>
<p class="lead">Mười hai câu hỏi tình huống bao trọn Bài 5.1–5.8. Hãy đặt mục tiêu đạt tối thiểu 10/12 trước khi bước sang Chương 6 (Nền kỹ thuật, Git Flow, CI, Docker &amp; Tự Review Code). Mỗi lời giải đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ5 },
    },
  ],
};
