/**
 * Chương 8 — Iteration 2: luồng lõi & thay đổi giữa chừng (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 5 bài kiến thức (8.1–8.5), 1 bài Lab điều phối Iteration 2 trên CT Work LF #2 (8.6, dm5-8-lab)
 * và bài kiểm tra 10 câu tình huống (8.7, dm5-8-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s08/b1-uu-tien-luong-loi-rui-ro.mjs';
import B2 from './s08/b2-tich-hop-be-fe-hop-dong-cors.mjs';
import B3 from './s08/b3-change-request-giua-iteration.mjs';
import B4 from './s08/b4-no-ky-thuat-ghi-do-tra.mjs';
import B5 from './s08/b5-nghen-vai-can-tai-wip-cat-pham-vi.mjs';
import B6 from './s08/b6-lab.mjs';

const QUIZ8 = [
  Q('dm5-8-q1',
    'At the start of Iteration 2 (SWP-M2, Weeks 4–8), why does Risk-First Sequencing (Boehm 1988) put LabFlow\'s concurrent booking engine (S22) and Gate G1 (end of Week 5) in Wave 1 ahead of easy settings/UI screens?|||Khi mở màn Iteration 2 (SWP-M2, Tuần 4–8), vì sao nguyên tắc Xếp Thứ Tự Rủi-Ro-Đi-Trước (Boehm 1988) đặt lõi đặt lịch đồng thời (S22) và Gate G1 (cuối Tuần 5) vào Đợt 1 (P0) trước các màn cài đặt/UI dễ làm?',
    [
      'Finish easy screens first to build a buffer before testing the critical flow|||Xong màn dễ trước để có thời gian dự phòng rồi mới kiểm tra luồng chính',
      'Expose the critical risks before spending time on low-priority features|||Phát hiện rủi ro lớn khi còn thời gian xử lý',
      'Get the most screens ready for grading|||Hoàn thành nhiều màn nhất để chấm điểm',
      'Reduce the number of regression tests|||Giảm số test hồi quy',
    ],
    1,
    'Building and proving the riskiest core engine first prevents last-minute architectural collapse before Demo Day (Barry Boehm\'s Spiral Model, 1988). Lesson 8.1.|||Xây và kiểm chứng lõi rủi ro cao nhất trước giúp tránh sập kiến trúc phút chót trước ngày Demo (Mô hình Xoắn ốc của Barry Boehm, 1988). Bài 8.1.'),

  Q('dm5-8-q2',
    'A developer protects against double-booking using only `if (!repo.existsOverlap(labId, start, end)) repo.save(...)` in Java and tests it by clicking quickly in two browser tabs. What security/engineering vulnerability still remains?|||Một lập trình viên chỉ chống đặt trùng bằng câu lệnh `if (!repo.existsOverlap(labId, start, end)) repo.save(...)` trong Java rồi tự test bằng cách bấm nhanh hai tab trình duyệt. Lỗ hổng kỹ thuật/bảo mật nào vẫn còn nguyên?',
    [
      'A race condition, enforce the rule in PostgreSQL|||Race condition, áp dụng ràng buộc ở PostgreSQL',
      'No race condition, the Java condition makes checking and saving atomic|||Không có race condition, điều kiện Java khiến kiểm tra và lưu thành nguyên tử',
      'Only a minor CSS layout bug in Chrome|||Chỉ là một lỗi bố cục CSS nhỏ trên Chrome',
      'A Git merge conflict on application.yml|||Một xung đột merge Git trên file application.yml',
    ],
    0,
    'Manual clicks in two tabs rarely overlap closely enough, whereas CWE-362 race conditions happen when two requests arrive almost simultaneously and both pass the if-check; only database-level constraints + atomic conditional updates + real PostgreSQL concurrency tests guarantee the invariant. Lesson 8.1.|||Tự bấm tay hai tab khó chạm sát thời điểm, trong khi tranh chấp CWE-362 xảy ra khi hai request đến gần như cùng lúc và cùng vượt qua câu if; chỉ ràng buộc cấp CSDL + cập nhật nguyên tử có điều kiện + test đồng thời PostgreSQL thật mới bảo đảm bất biến. Bài 8.1.'),

  Q('dm5-8-q3',
    'Your React app passes all MSW mock tests, and Spring Boot works in Postman, yet submitting S22 in the browser fails with a CORS error on the custom `Idempotency-Key` header. What is the SAFE, enterprise fix?|||Ứng dụng React qua sạch mọi test mock MSW, còn Spring Boot chạy ngon trên Postman, nhưng khi bấm gửi S22 trên trình duyệt lại bị lỗi CORS với header tuỳ chỉnh `Idempotency-Key`. Cách sửa AN TOÀN chuẩn doanh nghiệp là gì?',
    [
      'Allow all origins with credentials so the same configuration works everywhere|||Cho mọi origin gửi thông tin xác thực để dùng chung cấu hình ở mọi nơi',
      'Remove the `Idempotency-Key` header completely so no preflight runs|||Xoá bỏ hoàn toàn header `Idempotency-Key` để trình duyệt khỏi gửi preflight',
      'Use a dev proxy and allow the intended origins and Idempotency-Key header in production|||Dùng proxy khi dev và cho phép origin dự kiến cùng header Idempotency-Key khi triển khai',
      'Move the POST body parameters into URL query strings to bypass CORS|||Chuyển toàn bộ dữ liệu thân POST lên tham số URL để vượt qua CORS',
    ],
    2,
    'Wildcard CORS with credentials is an OWASP API8:2023 security misconfiguration (especially dangerous when auth relies on cross-site SameSite=None cookies or reflected-origin APIs); use Vite dev proxy locally, an explicit allowlist in staging/prod, and HttpOnly + SameSite=Lax/Strict cookies. Lesson 8.2.|||Mở CORS dấu sao kèm credentials là lỗi cấu hình bảo mật OWASP API8:2023 (đặc biệt nguy hiểm khi xác thực dùng cookie SameSite=None hoặc API phản chiếu Origin); hãy dùng Vite dev proxy ở máy dev, danh sách trắng rõ ràng ở staging/prod và cookie HttpOnly + SameSite=Lax/Strict. Bài 8.2.'),

  Q('dm5-8-q4',
    'During live BE–FE integration, React expects `startAt` (ISO-8601 UTC) as frozen in `docs/openapi.yaml`, but the Spring Boot endpoint returns `start_time` in naive local string format causing a 7-hour shift. Who owns the fix and where must it be fixed?|||Khi tích hợp BE–FE thật, React đọc trường `startAt` (ISO-8601 UTC) đúng như bản `docs/openapi.yaml` đã khoá, nhưng API Spring Boot lại trả `start_time` dạng chuỗi giờ địa phương không múi giờ làm lệch 7 tiếng. Ai chịu trách nhiệm và phải sửa ở đâu?',
    [
      'C4 should accept both field names and convert the time in each component|||C4 cần nhận cả hai tên trường rồi đổi giờ trong từng component',
      'C3 should restore the agreed field and add a contract test|||C3 cần khôi phục trường đã thống nhất rồi thêm test hợp đồng',
      'Delete `docs/openapi.yaml` so there is no mismatch|||Xoá file `docs/openapi.yaml` đi cho hết lệch',
      'Leave it as-is and warn users in Vietnam to mentally add 7 hours|||Để nguyên và nhắc người dùng Việt Nam tự cộng nhẩm 7 tiếng',
    ],
    1,
    'Never hack around a contract violation in the consuming layer, fix the side that diverged from the frozen OpenAPI spec (lesson of NASA Mars Climate Orbiter 1999). Lesson 8.2.|||Không bao giờ vá tạm lỗi vi phạm hợp đồng ở phía gọi API, hãy sửa đúng bên đi lệch khỏi OpenAPI đã khoá (bài học NASA Mars Climate Orbiter 1999). Bài 8.2.'),

  Q('dm5-8-q5',
    'Mid-Iteration 2, your lecturer casually asks in one sentence: "Shorten check-in window from 15 to 10 minutes AND build a full safety-quiz subsystem before booking hazardous gear." What is the FIRST professional move under hats C2 + C1?|||Giữa Iteration 2, giảng viên nói gọn một câu: "Sửa cửa sổ check-in từ 15 xuống 10 phút VÀ làm thêm hẳn phân hệ thi quiz an toàn trước khi đặt thiết bị nguy hiểm." Bước đi chuyên nghiệp ĐẦU TIÊN dưới mũ C2 + C1 là gì?',
    [
      'Accept both as one change and estimate the effort after starting implementation|||Nhận cả hai thành một thay đổi rồi ước lượng công sau khi bắt đầu code',
      'Reject both requests because scope is frozen|||Từ chối cả hai vì đã chốt phạm vi',
      'Split the requests and assess each change separately|||Tách yêu cầu rồi đánh giá từng thay đổi riêng',
      'Implement only the easy request without approval|||Chỉ làm yêu cầu dễ mà chưa xin duyệt',
    ],
    2,
    'Splitting bundled requests into atomic CRs + running 6-dimension Impact Analysis lets you say Yes to cheap high-value tweaks while negotiating heavy scope cleanly (avoiding Denver Airport 1994 scope creep). Lesson 8.3.|||Chẻ yêu cầu gộp thành CR nguyên tử + chạy Phân tích ảnh hưởng 6 chiều giúp bạn nhận gọn các chỉnh sửa rẻ-giá-trị-cao trong khi đàm phán phần nặng minh bạch (tránh vỡ phạm vi kiểu Sân bay Denver 1994). Bài 8.3.'),

  Q('dm5-8-q6',
    'After the lecturer approves `CR-01a` (BR-08 check-in window 15 → 10 min), when and how must you run the 5-Point Baseline Sync?|||Sau khi giảng viên duyệt `CR-01a` (cửa sổ check-in BR-08 từ 15 → 10 phút), bạn phải chạy Đồng bộ nền 5 điểm khi nào và gồm những gì?',
    [
      'Wait until final submission to update all documents in a single pass|||Chờ đến lúc nộp cuối để cập nhật mọi tài liệu một lượt',
      'Update the specification and trace links before merging|||Cập nhật đặc tả và liên kết truy vết trước khi merge',
      'Update the Java code first and defer the SRS until the next release|||Cập nhật code Java trước rồi để bản phát hành sau mới sửa SRS',
      'Delete BR-08 from SRS so there is no conflict|||Xoá luôn BR-08 khỏi SRS cho khỏi mâu thuẫn',
    ],
    1,
    'Code always follows the updated specification; completing all 5 baseline points (CT Work, SRS Record of Changes, Project Tracking, RTM, Weekly Report) before merging the CR PR prevents defense contradictions and unreviewed security holes. Lesson 8.3.|||Code luôn đi theo đặc tả đã cập nhật; hoàn tất đủ 5 điểm nền (CT Work, SRS Record of Changes, Project Tracking, RTM, Weekly Report) trước khi merge PR của CR giúp tránh mâu thuẫn khi bảo vệ và lỗ hổng bảo mật không được review. Bài 8.3.'),

  Q('dm5-8-q7',
    'Under Martin Fowler\'s Technical Debt Quadrant and the Equifax (2017, CVE-2017-5638) lesson, which shortcut is STRICTLY FORBIDDEN to defer as "Technical Debt for next sprint"?|||Theo Góc Phần Tư Nợ Kỹ Thuật của Martin Fowler và bài học Equifax (2017, CVE-2017-5638), đường tắt nào BỊ CẤM TUYỆT ĐỐI không được khất sang "Nợ kỹ thuật sprint sau"?',
    [
      'Keeping a synchronous notification step with a documented retry plan|||Giữ bước thông báo đồng bộ kèm kế hoạch thử lại đã ghi rõ',
      'Leaving an admin endpoint open to all users until the next iteration|||Để mọi người dùng truy cập endpoint quản trị đến vòng lặp sau',
      'Duplicating a helper temporarily with a tracked cleanup ticket|||Tạm nhân đôi hàm hỗ trợ và theo dõi bằng ticket dọn code',
      'Using synchronous mail with a tracked plan to move it to the outbox|||Gửi mail đồng bộ và ghi kế hoạch chuyển sang outbox',
    ],
    1,
    'Security Debt and Data-Integrity Debt are high-interest toxic P0 flaws, NEVER deferrable (Equifax 2017 exposed ~145–147M people\'s data via an unpatched Struts CVE). Lesson 8.4.|||Nợ Bảo Mật và Nợ Toàn Vẹn Dữ Liệu là lỗi độc hại mức P0, TUYỆT ĐỐI không được khất (Equifax 2017 lộ dữ liệu khoảng 145–147 triệu người do chậm vá lỗ hổng Struts CVE). Bài 8.4.'),

  Q('dm5-8-q8',
    'On CT Work in Week 7, 5 PRs are piled up waiting in `In Review (3_Done)` (C5 QA bottleneck, exceeding the WIP ≤ 2 per-column limit) while 2 more cards sit in `2_Doing`. Applying Goldratt\'s Theory of Constraints and Little\'s Law, what should you do FIRST?|||Trên CT Work ở Tuần 7, 5 PR đang ùn ứ chờ ở cột `In Review (3_Done)` (điểm nghẽn C5 QA, vượt trần WIP ≤ 2 mỗi cột) trong khi 2 thẻ khác vẫn ở `2_Doing`. Áp dụng Lý thuyết Điểm Nghẽn của Goldratt và Định luật Little, bạn phải làm gì TRƯỚC TIÊN?',
    [
      'Start more backend work to keep development utilisation high during QA|||Bắt đầu thêm việc backend để nhóm dev bận trong lúc QA',
      'Skip unhappy cases to reduce the review queue quickly|||Bỏ qua ca lỗi để giảm nhanh hàng đợi review',
      'Pause new work and review the five waiting PRs|||Dừng việc mới rồi review năm PR đang chờ',
      'Extend working hours to finish the remaining development tasks|||Tăng giờ làm để hoàn thành việc phát triển còn lại',
    ],
    2,
    'Optimizing upstream Dev while QA is jammed only inflates WIP and Lead Time (Little\'s Law); freezing 2_Doing and elevating the bottleneck clears Done output cleanly down to target ≤ 1 without sacrificing security. Lesson 8.5.|||Tối ưu Dev phía trên khi QA đang tắc chỉ làm phình WIP và tăng Lead Time (Định luật Little); đóng băng 2_Doing và dồn lực gỡ điểm nghẽn giúp hạ hàng chờ về mục tiêu ≤ 1 mà không hy sinh bảo mật. Bài 8.5.'),

  Q('dm5-8-q9',
    'With 7 days left before `SWP-M2` and a genuine hour shortfall even after WIP rebalancing, which choice follows the 4-Rung Controlled Scope Cut Ladder?|||Còn 7 ngày tới mốc `SWP-M2` và sau khi cân tải WIP quỹ giờ vẫn thiếu thật, lựa chọn nào tuân đúng Thang Cắt Phạm Vi 4 Nấc có kiểm soát?',
    [
      'Keep all twelve screens and reduce negative testing to meet the deadline|||Giữ đủ mười hai màn rồi giảm test lỗi để kịp hạn',
      'Defer optional polish and record the scope change|||Dời phần trau chuốt phụ rồi ghi thay đổi phạm vi',
      'Remove the core cancellation flow without notice|||Bỏ luồng huỷ chính mà không thông báo',
      'Work at night to preserve every feature|||Làm ban đêm để giữ mọi tính năng',
    ],
    1,
    'Trimming low-priority P2/Wave 3 or secondary Iter 2 scope transparently protects core Sprint Goal, exception tests, security invariants, and sustainable engineering stamina. Lesson 8.5.|||Cắt minh bạch phần P2/Đợt 3 hoặc mục phụ Iter 2 ưu tiên thấp giúp bảo vệ Sprint Goal lõi, kiểm thử nhánh lỗi, bất biến bảo mật và sức bền kỹ thuật. Bài 8.5.'),

  Q('dm5-8-q10',
    'Before passing the Chapter 8 Lab Rubric, your audit script outputs: `backend/ReservationService.java:42: // TODO: check quota later` and `CorsConfig.java:18: allowedOriginPatterns("*")`. Can you pass the lab right now?|||Trước khi tự chấm Rubric Lab Chương 8, lệnh quét của bạn in ra: `backend/ReservationService.java:42: // TODO: check quota later` và `CorsConfig.java:18: allowedOriginPatterns("*")`. Bạn có được tính Đạt bài lab ngay lúc này không?',
    [
      'Yes, the overall score can offset missing tickets and broad CORS settings|||Có, tổng điểm có thể bù cho việc thiếu ticket và cấu hình CORS quá rộng',
      'No, both the untracked TODO and the unrestricted CORS rule violate the lab requirements|||Không, cả TODO thiếu ticket lẫn quy tắc CORS quá rộng đều vi phạm yêu cầu lab',
      'Only the CORS line matters; orphan TODOs are fine if nobody reads the code|||Chỉ dòng CORS quan trọng; TODO mồ côi không sao nếu không ai đọc code',
      'Just hide the audit script output from your lab report|||Chỉ cần giấu kết quả lệnh quét khỏi báo cáo lab là xong',
    ],
    1,
    'Zero orphan TODOs and zero toxic security shortcuts are explicit red-line pass criteria in Lesson 8.4 & Lab 8.6.|||0 TODO mồ côi và 0 đường tắt bảo mật độc hại là tiêu chí lằn ranh đỏ bắt buộc ở Bài 8.4 & Lab 8.6.'),
];

export default {
  title: 'Chapter 8 — Iteration 2: Core Flows & Mid-Flight Changes|||Chương 8 — Iteration 2: luồng lõi & thay đổi giữa chừng',
  description: 'Điều phối Iteration 2 (SWP-M2, Tuần 4–8) khi dự án vào vùng giông gió thật: xếp thứ tự Rủi-Ro-Đi-Trước (3 đợt ưu tiên P0/P1/P2, Gate G1 cuối Tuần 5 với btree_gist + Testcontainers 2/10/50 chống đặt trùng & phòng TOCTOU CWE-362), sổ tay tích hợp BE–FE 5 phút (hợp đồng OpenAPI, mock, CORS/Auth an toàn OWASP API8), xử lý Change Request giữa vòng với Phân tích ảnh hưởng 6 chiều & đồng bộ nền 5 điểm, quản trị Nợ Kỹ Thuật 4 bước (Góc Fowler, bài học Netscape 6 & cấm khất Nợ Bảo Mật kiểu Equifax 2017), gỡ nghẽn cổ chai vai trò bằng WIP ≤ 2/cột & Thang Cắt Phạm Vi 4 nấc, kèm Lab thực chiến CT Work LF #2 và Kiểm tra 10 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    {
      title: '8.7 — Chapter 8 Quiz|||8.7 — Kiểm tra Chương 8',
      slug: 'dm5-8-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu hỏi tình huống bao trọn Chương 8: Xếp thứ tự Rủi-Ro-Đi-Trước (Boehm Spiral 1988) & phòng TOCTOU CWE-362 (btree_gist/23P01), chẩn đoán hợp đồng BE–FE & CORS an toàn (Mars Climate Orbiter 1999 & OWASP API8), chẻ Change Request + Phân tích ảnh hưởng 6 chiều + Đồng bộ nền 5 điểm (Sân bay Denver 1994), Góc Phần Tư Nợ Kỹ Thuật Fowler & bài học Equifax (2017), Lý thuyết Điểm Nghẽn Goldratt + Định luật Little + Thang Cắt Phạm Vi 4 nấc và lằn ranh đỏ Lab 8.6.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>8.7 — Check your mastery of Iteration 2: Core Flows &amp; Mid-Flight Changes</h2>
<p class="lead">Ten scenario-based questions covering Lessons 8.1–8.6. Aim for at least 8/10 before advancing to Chapter 9 (Testing Like a QA Team). Every explanation points straight back to the exact lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>8.7 — Kiểm tra độ nắm vững Iteration 2: Luồng lõi &amp; Thay đổi giữa chừng</h2>
<p class="lead">Mười câu hỏi tình huống bao trọn Bài 8.1–8.6. Hãy đặt mục tiêu đạt tối thiểu 8/10 trước khi bước sang Chương 9 (Kiểm thử như một đội QA). Mỗi giải thích đều trỏ thẳng về bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ8 },
    },
  ],
};
