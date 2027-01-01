/**
 * 10.5 — Report 6 — Hướng dẫn sử dụng (Software User Guides) (dm5-10-5-report6-user-guides).
 * Nguồn chính: ngu-canh/sep490/06-Report6-Software-User-Guides.md và 00-TONG-QUAN.md.
 * Dạy quy trình tổng quát viết tài liệu bàn giao người dùng/vận hành (theo tinh thần ISO/IEC/IEEE 26514 nhưng tuân thủ khung mẫu thầy):
 * 3 trụ cột (Deliverable Package · Installation Guides với số đo docker stats thật · User Manual theo vai với ảnh đánh số bước ①②③④ khớp 100% SRS/UI),
 * kiểm chứng bằng "Phép thử người lạ" khi UAT, và các lỗi thầy/hội đồng hay bắt.
 * Nguồn thật đã kiểm: ISO/IEC/IEEE 26514:2022 (Systems and software engineering — Design and development of information for users).
 */
import { bang, cl, note, phongVan, thuatNgu, tomTat, out, ac, cs, vo, dm, lf, mu, viecLabflow, apDung } from '../_chung.mjs';

const L105 = (en) => {
  const t = (a, b) => (en ? a : b);
  return vo(en, 'Chapter 10 · Lesson 10.5', 'Chương 10 · Bài 10.5', `
<h2>${t('10.5 — Report 6: Software User Guides', '10.5 — Report 6 — Hướng dẫn sử dụng')}</h2>
<p class="lead">${t(
    'Many teams treat Report 6 (Software User Guides — or Final Release Document FRD22 in SWP391) as an afterthought: pasting 40 blurry screenshots with zero explanations at 03:00 AM the night before submission. Yet examiners read Report 6 to answer a brutal question: <strong>"Could a real user or new engineer actually install, run, and operate this software without calling the author?"</strong> Grounded in the official FPT SEP490 Report 6 template and the task-oriented principles of <strong>ISO/IEC/IEEE 26514</strong>, this lesson teaches you how to build a crisp, auditable handover document across all five hats — from evidence-based hardware specs to callout-numbered user manuals that match your SRS and real UI word for word.',
    'Nhiều nhóm coi Report 6 (Software User Guides — hay Final Release Document FRD22 ở SWP391) như thủ tục phụ: dán vội 40 tấm ảnh mờ không chú thích lúc 3 giờ sáng trước ngày nộp. Nhưng hội đồng lại đọc Report 6 để trả lời một câu hỏi rất thẳng: <strong>"Một người dùng thật hay một kỹ sư mới tiếp quản có tự cài, tự chạy và tự dùng được phần mềm này mà không cần gọi điện hỏi tác giả không?"</strong> Bám sát khung mẫu chuẩn SEP490 Report 6 kết hợp nguyên lý hướng tác vụ của chuẩn <strong>ISO/IEC/IEEE 26514</strong>, bài này dạy bạn xây dựng bộ tài liệu bàn giao sắc nét qua năm chiếc mũ — từ thông số phần cứng đo thật cho tới hướng dẫn sử dụng đánh số bước khớp từng chữ với SRS và giao diện thật.')}</p>

<h3>${t('Everyday picture: the IKEA assembly booklet that skips Step 4', 'Liên tưởng đời thường: cuốn hướng dẫn lắp đồ IKEA quên mất Bước 4')}</h3>
<p>${t(
    'Imagine buying a high-end desk where every wooden panel and steel bolt is precision-cut — yet the instruction booklet calls Screw B "Bolt D", skips Step 4, and prints diagrams from last year\'s discontinued model. You will spend two angry hours failing to assemble it and leave a 1-star review calling the product defective. Software suffers the exact same fate: <strong>when Installation Guides omit an environment variable or User Manuals show buttons renamed three sprints ago, examiners conclude the team lacks engineering discipline.</strong>',
    'Hãy tưởng tượng bạn mua một chiếc bàn cao cấp có gỗ và ốc vít gia công cực chuẩn — nhưng cuốn hướng dẫn lại gọi nhầm Ốc B thành Bu-lông D, bỏ sót Bước 4 và in hình minh hoạ của mẫu năm ngoái đã ngừng bán. Bạn sẽ loay hoay hai tiếng trong bực bội rồi đánh giá 1 sao cho cả sản phẩm. Phần mềm cũng chịu chung số phận: <strong>khi Installation Guide thiếu một biến môi trường hoặc User Manual hiện tên nút đã đổi từ ba sprint trước, hội đồng kết luận ngay nhóm thiếu kỷ luật kỹ thuật.</strong>')}</p>

<h3>${t('1. Purpose, Audience &amp; Standard — why Report 6 answers exactly THREE questions', '1. Mục đích, người đọc &amp; chuẩn mực — Report 6 trả lời đúng BA câu hỏi')}</h3>
<p>${t(
    'Under <strong>ISO/IEC/IEEE 26514</strong> (the international standard for user information design), great documentation is <em>task-oriented, audience-segmented, and verified against the final build</em>. Remember Rule #1 of the document suite: <strong>when an international standard differs from your lecturer\'s template, the lecturer\'s template ALWAYS wins for heading structure</strong>; use the standard to raise content quality. Report 6 answers three concrete questions:',
    'Theo chuẩn quốc tế <strong>ISO/IEC/IEEE 26514</strong> (thiết kế thông tin cho người dùng), tài liệu tốt phải <em>hướng theo tác vụ, tách theo đối tượng đọc và kiểm chứng trên bản build cuối</em>. Hãy nhớ Nguyên tắc số 1 của bộ hồ sơ: <strong>khi chuẩn quốc tế khác bố cục mẫu của giảng viên, mẫu của giảng viên LUÔN thắng về khung đề mục</strong>; ta dùng chuẩn quốc tế để nâng chất lượng nội dung bên trong. Report 6 trả lời đúng ba câu hỏi:')}</p>

<pre><code>${t(`  REPORT 6 — SOFTWARE USER GUIDES (Data Flow &amp; Suggested 5-Hat Split for SEP490)
  * Note for SWP391 (LabFlow): C5 compiles/owns Final Release Document (FRD22) in W10
    using inputs from C1-C4!
  ================================================================================
  [1. Deliverable Package]  &lt;-- "WHAT are we handing over?"
       ^                        Input: C1 Leader/PM (matches Software Package 10.4)
       |
  [2. Installation Guides]  &lt;-- "HOW do we install, configure &amp; boot it?"
       ^                        Input: C3 Dev BE + C4 Dev FE (sampled docker stats 10.3!)
       |
  [3. User Manual]          &lt;-- "HOW does each role accomplish each task?"
       ^                        Input: C2 BA (exact SRS Screen Flow &amp; final UI labels!)
       |
  [Verification &amp; FRD22]    &lt;-- Lead: C5 QA (Clean-Machine Install + UAT "Stranger Test"
                                + Screenshot PII/Secret Audit) ---&gt; Feeds Report 7!`, `  Report 6 · Hướng dẫn cài và sử dụng
    ↓
  Rà nhãn màn hình, minh họa từng bước
    ↓
  Mời người mới thử, kiểm ảnh và dữ liệu riêng tư
    ↓
  Đưa kết quả vào Report 7`)}</code></pre>

<h3>${t('2. Mandatory Report 6 Skeleton (keep exact English headings &amp; numbering)', '2. Khung đề mục BẮT BUỘC của Report 6 (giữ nguyên tên tiếng Anh &amp; số mục)')}</h3>
<p>${t('Written in academic/technical English (confirm with your supervisor whether to insert <code>II. Definition and Acronyms</code> and shift <em>Release Package &amp; User Guides</em> to <code>III</code> for parity with other reports). Use real Word Heading 1–5 styles so the Table of Contents auto-updates cleanly. <strong>Role-ownership note:</strong> in LabFlow\'s SWP391 assignment table, <strong>C5</strong> owns and compiles the Week-10 Final Release Document (<code>FRD22</code>); the <em>Suggested Hat</em> column below shows the functional 5-hat contribution split used in SEP490 Report 6:', 'Viết bằng tiếng Anh kỹ thuật rõ gọn (hỏi thầy xem có chèn <code>II. Definition and Acronyms</code> để đẩy <em>Release Package &amp; User Guides</em> xuống <code>III</code> cho đồng bộ với các báo cáo khác không). Dùng style Heading 1–5 thật của Word để Mục lục tự động cập nhật chuẩn số trang. <strong>Lưu ý phân công vai:</strong> ở SWP391 (theo bảng phân công LabFlow), <strong>C5</strong> là người chủ trì tổng hợp Final Release Document (<code>FRD22</code>) vào Tuần 10; cột <em>Mũ gợi ý (SEP490)</em> dưới đây là cách chia đầu vào theo 5 vai cho Report 6 SEP490:')}</p>

${bang(
  [t('Mandatory Section (Exact EN Heading)', 'Đề mục bắt buộc (Giữ nguyên tiếng Anh)'), t('What goes inside (General Rule)', 'Nội dung bên trong (Quy tắc tổng quát)'), t('Suggested Hat (SEP490)<br><em>SWP391 FRD22 Lead: C5</em>', 'Mũ gợi ý (SEP490)<br><em>SWP391 FRD22 chủ trì: C5</em>'), t('LabFlow Concrete Mapping', 'Ánh xạ cụ thể trên LabFlow')],
  [
    ['<code>I. Record of Changes</code>', t('4-column table: <code>Date | A*M, D | In charge | Change Description</code> (<code>*A-Added, M-Modified, D-Deleted</code>). Update every version (e.g., 0.5 draft → 0.9 full → 1.0 final).', 'Bảng 4 cột: <code>Date | A*M, D | In charge | Change Description</code> (<code>*A-Added, M-Modified, D-Deleted</code>). Cập nhật mỗi lần sửa (0.5 nháp → 0.9 đầy đủ → 1.0 bản chốt).'), `${mu('C1', en)}`, t('Draft Installation at Package v1 (v0.5), full User Manual Day 129 (v0.9), final screenshots after Round 3 &amp; UAT Day 132 (v1.0).', 'Nháp cài đặt ở Package v1 (v0.5), viết đủ User Manual ngày 129 (v0.9), chốt ảnh sau Round 3 &amp; UAT ngày 132 (v1.0).')],
    ['<code>II. Release Package &amp; User Guides</code><br><code>1. Deliverable Package</code>', t('Table <code>No. | Deliverable Item | Description</code>. Keep all <strong>9 mandatory items</strong> in exact template order with real filenames/URLs/tags, then append project-specific items.', 'Bảng <code>No. | Deliverable Item | Description</code>. Giữ đúng thứ tự <strong>9 hạng mục mẫu</strong> kèm tên file/URL/tag thật, rồi nối thêm mục đặc thù dự án.'), `${mu('C1', en)}`, t('Matches Lesson 10.4 Package 1-to-1 + items 10–12 (IoT Firmware/Simulator, AI Eval Datasets, Docker Deployment Files).', 'Khớp 1-1 với gói ở Bài 10.4 + mục 10–12 (Firmware/Simulator IoT, Bộ Eval AI, File triển khai Docker).')],
    ['<code>2. Installation Guides</code><br><code>2.1 System Requirements</code>', t('<strong>A. Hardware Requirements</strong> (1. Client Devices · 2. Server Hardware — Minimum &amp; Recommended from REAL measurements). <strong>B. Software Requirements</strong> (1. Network &amp; Browser · 2. Server Software with exact versions).', '<strong>A. Hardware Requirements</strong> (1. Client Devices · 2. Server Hardware — Tối thiểu &amp; Khuyến nghị từ SỐ ĐO THẬT). <strong>B. Software Requirements</strong> (1. Network &amp; Browser · 2. Server Software kèm phiên bản cụ thể).'), `${mu('C3', en)} + ${mu('C4', en)}`, t('Client: desktop + smartphone with camera (QR). Server: Spring Boot, PostgreSQL+pgvector, Mosquitto, AI gateway + ESP32/INA219/SCT-013. Note clearly: <strong>web camera QR requires HTTPS</strong> (or localhost).', 'Client: máy tính + điện thoại có camera (QR). Server: Spring Boot, PostgreSQL+pgvector, Mosquitto, AI gateway + ESP32/INA219/SCT-013. Ghi rõ: <strong>camera quét QR trên web bắt buộc HTTPS</strong> (hoặc localhost).')],
    ['<code>2.2 Installation Instruction</code>', t('<strong>2.2.1 Install Back-end</strong> (Dev steps + Start Project) · <strong>2.2.2 Install Front-end</strong> (Dev steps + Start Project) · <strong>Production Environment</strong> (1. Deployment · 2. Repository). Each step: <em>Action → Command → Expected Result</em>. Include Demo Accounts + 1-command Reset.', '<strong>2.2.1 Install Back-end</strong> (Các bước Dev + Start Project) · <strong>2.2.2 Install Front-end</strong> (Các bước Dev + Start Project) · <strong>Production Environment</strong> (1. Deployment · 2. Repository). Mỗi bước: <em>Làm gì → Lệnh → Kết quả mong đợi</em>. Kèm bảng Tài khoản demo + lệnh Reset.'), `${mu('C3', en)} + ${mu('C4', en)}`, t('JDK 21, Docker Compose v2, Node LTS; copy <code>.env.example</code> → <code>.env</code> (zero real keys!); verify <code>/actuator/health</code> = <code>UP</code>; plus IoT ESP32/simulator setup.', 'JDK 21, Docker Compose v2, Node LTS; copy <code>.env.example</code> → <code>.env</code> (không ghi khoá thật!); kiểm <code>/actuator/health</code> = <code>UP</code>; cộng phần cài ESP32/simulator.')],
    ['<code>3. User Manual</code><br><code>3.1 Overview</code> · <code>3.2..3.n</code>', t('<strong>3.1 Overview:</strong> system purpose, <strong>Role-to-Section map</strong>, access URL, bold/caption conventions. Then one <code>3.x</code> per feature group (consistently naming roles), one <code>3.x.y</code> per function with workflow diagram + numbered screenshots.', '<strong>3.1 Overview:</strong> mục đích hệ thống, <strong>bảng Vai trò → Mục cần đọc</strong>, URL truy cập, quy ước chữ đậm/caption. Sau đó mỗi nhóm chức năng một mục <code>3.x</code> (ghi vai nhất quán), mỗi chức năng một mục <code>3.x.y</code> kèm sơ đồ luồng + ảnh đánh số.'), `${mu('C2', en)}`, t('All 6 roles (Guest, Student, Lecturer, Lab Staff, Lab Manager, Admin) across sections <code>3.2–3.10</code>, including v2 IoT Metering (<code>3.7</code>) &amp; AI Lab Assistant (<code>3.8</code>) with honest limitations.', 'Đủ 6 vai (Guest, Student, Lecturer, Lab Staff, Lab Manager, Admin) qua mục <code>3.2–3.10</code>, gồm cả v2 Đo IoT (<code>3.7</code>) &amp; Trợ lý AI (<code>3.8</code>) nêu rõ giới hạn trung thực.')]
  ]
)}

<h3>${t('3. How to write Section 2 (Installation Guides) so a stranger succeeds on the FIRST try', '3. Cách viết Mục 2 (Installation Guides) để người lạ cài thành công ngay LẦN ĐẦU')}</h3>
<ul>
<li>${t('<strong>Quote MEASURED hardware numbers — never copy-paste:</strong> Take the true peak container CPU/RAM you obtained by sampling <code>docker stats --no-stream</code> periodically (e.g., every 2 seconds into a log file) across your load window in Lesson 10.3 (e.g., k6 + 50-request burst / simulated IoT devices). Set <strong>Minimum</strong> = measured peak + safety buffer; <strong>Recommended</strong> = ~2× Minimum, and add one honest sentence: <em>"Peak sampled every 2s via docker stats under Docker Compose with load profile X."</em> When an examiner asks "Why 4 GB RAM?", you answer with evidence.', '<strong>Dùng thông số phần cứng ĐO THẬT — cấm chép bài mẫu:</strong> Lấy đỉnh CPU/RAM container thật thu được bằng vòng lặp lấy mẫu <code>docker stats --no-stream</code> định kỳ (vd mỗi 2 giây ghi ra file) xuyên suốt đợt tải ở Bài 10.3 (vd k6 + bắn 50 request song song / simulator thiết bị IoT). Đặt <strong>Minimum</strong> = đỉnh đo được + biên an toàn; <strong>Recommended</strong> = ~gấp đôi Minimum, kèm một câu minh bạch: <em>"Đỉnh lấy mẫu mỗi 2 giây bằng docker stats trên Docker Compose với kịch bản tải X."</em> Hội đồng hỏi "Sao 4 GB RAM?", bạn có số thật trả lời ngay.')}</li>
<li>${t('<strong>Read exact software versions from your terminal:</strong> Never guess versions — run <code>java -version</code>, <code>node -v</code>, <code>docker --version</code>, and <code>psql --version</code> and record the exact tested builds and browsers (Chrome, Edge, Safari iOS).', '<strong>Đọc đúng phiên bản phần mềm từ terminal:</strong> Không đoán phiên bản — chạy <code>java -version</code>, <code>node -v</code>, <code>docker --version</code>, <code>psql --version</code> rồi ghi chính xác bản đã test cùng các trình duyệt đã chạy ở System Test.')}</li>
<li>${t('<strong>Every install step has a verifiable checkpoint:</strong> Pair every command with what the installer should SEE (e.g., <em>"Run <code>docker compose up -d postgres mosquitto</code> → <code>docker compose ps</code> shows status <code>healthy</code>"</em>; <em>"Open <code>http://localhost:8080/actuator/health</code> → returns <code>UP</code>"</em>). Use a monospace font (Consolas/Menlo) and disable Word\'s "smart quotes" so copy-pasted commands never break.', '<strong>Mọi bước cài phải có điểm tự kiểm chứng:</strong> Ghép mỗi lệnh với kết quả người cài PHẢI thấy (vd <em>"Chạy <code>docker compose up -d postgres mosquitto</code> → <code>docker compose ps</code> hiện <code>healthy</code>"</em>; <em>"Mở <code>http://localhost:8080/actuator/health</code> → trả <code>UP</code>"</em>). Dùng font đơn cách (Consolas/Menlo) và tắt tự đổi dấu nháy cong của Word để lệnh copy-paste không bị lỗi.')}</li>
</ul>

<h3>${t('4. How to write Section 3 (User Manual) &amp; Annotate Screenshots like a Pro', '4. Cách viết Mục 3 (User Manual) &amp; Chú thích ảnh màn hình chuẩn chuyên nghiệp')}</h3>
<p>${t('First, always put a <strong>Role-to-Section Map</strong> right inside <code>3.1 Overview</code> so every reader jumps straight to their tasks (e.g., on LabFlow: Guest → 3.2 · Student → 3.2, 3.3, 3.5, 3.7, 3.8 · Lecturer → 3.2, 3.3, 3.4 · Lab Staff → 3.2, 3.5, 3.6 · Lab Manager → 3.2, 3.4, 3.6, 3.7, 3.9 · Admin → 3.2, 3.10). Then document EVERY function <code>3.x.y</code> using this exact 5-part reusable card:', 'Trước hết, luôn đặt một <strong>Bảng Vai trò → Mục cần đọc</strong> ngay trong <code>3.1 Overview</code> để mỗi đối tượng nhảy thẳng tới việc của mình (vd trên LabFlow: Guest → 3.2 · Student → 3.2, 3.3, 3.5, 3.7, 3.8 · Lecturer → 3.2, 3.3, 3.4 · Lab Staff → 3.2, 3.5, 3.6 · Lab Manager → 3.2, 3.4, 3.6, 3.7, 3.9 · Admin → 3.2, 3.10). Tiếp theo, viết MỌI chức năng <code>3.x.y</code> theo đúng khuôn 5 phần dùng lại được này:')}</p>

${out(t(`[REUSABLE USER MANUAL FEATURE CARD — Section 3.x.y <Exact Screen/Function Name from SRS>]
Example filled on a different domain (E-commerce Marketplace — 3.2.3 Checkout &amp; Place Order)
— write your own LabFlow screen cards from scratch in Lab 10.6!

Brief Description:
  Review cart items, apply an optional voucher, confirm shipping address, and place an order.

Step-by-step Guide:
  Step 1: Open **Shopping Cart**, verify item quantities, and click **Proceed to Checkout**. (Figure 3.2.3-1, callout (1))
  Step 2: Select or add a **Shipping Address** and pick a **Delivery Method**. (callout (2))
  Step 3: Optionally enter a **Voucher Code** and click **Apply** to recalculate the total. (callout (3))
  Step 4: Choose a **Payment Method** and click **Place Order**. (callout (4))

Interface:
  [Insert crisp 1440px screenshot from FINAL build with red numbered circles ①②③④
   matching Steps 1-4 exactly! Caption below: "Figure 3.2.3-1. Checkout &amp; Place Order screen"]

Result:
  Stock is reserved atomically, the order status becomes **Pending Payment** (or **Paid** in
  sandbox mode), and an order confirmation appears under **My Orders**.

Notes / Common Errors:
  - "Item out of stock" -> Another buyer purchased the last unit; adjust quantity or remove the item.
  - "Voucher expired or minimum spend not met" -> Check voucher terms before retrying.`, `[Thẻ hướng dẫn · Mục 3.x.y · Tên đúng theo SRS]
Ví dụ 3.2.3 Thanh toán trên sàn thương mại điện tử. Tự viết thẻ LabFlow ở bài 10.6.

Mô tả
  Kiểm giỏ hàng, áp mã giảm giá nếu có, xác nhận địa chỉ và đặt hàng.

Thao tác
  1. Mở Giỏ hàng, kiểm số lượng, bấm Thanh toán.
  2. Chọn hoặc thêm địa chỉ và chọn cách giao hàng.
  3. Nếu có mã giảm giá, nhập mã rồi bấm Áp dụng để tính lại tổng tiền.
  4. Chọn cách thanh toán và bấm Đặt hàng.

Giao diện
  [Ảnh bản cuối rộng 1440 px, khoanh đỏ ①②③④ tương ứng các bước]
  Hình 3.2.3-1. Màn hình thanh toán và đặt hàng.

Kết quả
  Hệ thống giữ hàng trong một giao dịch. Mục Đơn hàng của tôi báo Chờ thanh toán
  hoặc Đã thanh toán khi dùng môi trường thử nghiệm.

Lỗi thường gặp
  - Hết hàng -&gt; Giảm số lượng hoặc bỏ mặt hàng.
  - Mã hết hạn hoặc chưa đủ giá trị đơn tối thiểu -&gt; Kiểm điều kiện áp dụng.`))}

<h4>${t('Five Non-Negotiable Screenshot &amp; Honesty Rules', 'Năm quy tắc không nhân nhượng về ảnh chụp &amp; sự trung thực')}</h4>
<ol>
<li>${t('<strong>100% Label Parity (SRS ↔ Real UI ↔ Report 6):</strong> Button names, screen titles, and system error messages in Report 6 MUST match both the live UI and your SRS Screen Flow letter for letter. If you spot a mismatch while taking screenshots, fix one of them AND record it in <em>Record of Changes</em>!', '<strong>Khớp tên 100% (SRS ↔ Giao diện thật ↔ Report 6):</strong> Tên nút, tên màn hình và câu báo lỗi trong Report 6 PHẢI giống hệt cả giao diện đang chạy lẫn Screen Flow trong SRS. Nếu lúc chụp ảnh thấy lệch, sửa một trong hai VÀ ghi vào <em>Record of Changes</em>!')}</li>
<li>${t('<strong>Final Build + Uniform Framing + Numbered Callouts:</strong> Capture ONLY from the final Round-3 build using clean fake data at a fixed browser width (e.g., 1440 px desktop; mobile screens captured vertically side-by-side). Draw red circular callouts ①②③④ whose numbers match Steps 1–4 (or 1–N) 1-to-1, and add Word captions (<code>Figure 3.x.y</code>) referenced in text.', '<strong>Bản build cuối + Khung hình đồng đều + Đánh số khớp bước:</strong> Chỉ chụp từ bản build cuối sau Round 3 trên dữ liệu giả sạch ở một cỡ cửa sổ cố định (vd 1440 px desktop; màn điện thoại chụp dọc đặt cạnh nhau). Vẽ chấm tròn đỏ đánh số ①②③④ trùng khớp 1-1 với Step 1–4 (hoặc 1–N) và chèn caption chuẩn Word (<code>Figure 3.x.y</code>) có nhắc tới trong chữ.')}</li>
<li>${t('<strong>Compress cleanly without ruining legibility:</strong> Use Word\'s <em>Compress Pictures</em> before exporting PDF so the file stays manageable while every button label remains sharp.', '<strong>Nén ảnh gọn nhưng vẫn đọc rõ chữ:</strong> Dùng tính năng <em>Compress Pictures</em> trước khi xuất PDF để file không nặng hàng trăm MB mà chữ trên nút vẫn sắc nét.')}</li>
<li>${t('<strong>Document AI / IoT Boundaries Honestly (matching Report 1 Limitations):</strong> On LabFlow v2, explicitly guide users on system limits: <em>"Ask the Lab" answers ONLY from verified lab documents — always check citations, and "not found in lab documents" is safe intended behaviour, not a bug; component vision suggests labels with confidence scores — inspect physically before wiring circuits; dangerous tools require valid safety training; IoT auto check-in marks No-show if the device is not powered on within the check-in window.</em>', '<strong>Nêu rõ giới hạn AI / IoT trung thực (khớp mục Limitations của Report 1):</strong> Với LabFlow v2, hướng dẫn thẳng cho người dùng: <em>"Ask the Lab" chỉ trả lời từ tài liệu lab — luôn xem trích dẫn, câu "không tìm thấy trong tài liệu" là hành vi an toàn đúng thiết kế chứ không phải lỗi; nhận diện linh kiện kèm độ tin cậy — kiểm tra mắt thường trước khi cắm mạch; thiết bị nguy hiểm cần chứng nhận an toàn còn hạn; auto check-in IoT sẽ tính No-show nếu máy không bật trong cửa sổ check-in.</em>')}</li>
<li>${t('<strong>Run the "Stranger Test" during UAT:</strong> Under hat ', '<strong>Chạy "Phép thử người lạ" trong buổi UAT:</strong> Dưới mũ ')}${mu('C5', en)}${t(', hand your draft Report 6 (v0.9) to 2–3 real UAT participants (or a classmate who never saw your code) and watch them complete tasks silently. Every time they hesitate ("Wait, where is the citation button?"), fix Report 6 BEFORE freezing v1.0!', ', đưa bản nháp Report 6 (v0.9) cho 2–3 người tham gia UAT (hoặc một bạn chưa từng xem code của bạn) và ngồi im quan sát họ làm theo hướng dẫn. Cứ chỗ nào họ khựng lại ("Khoan, nút trích dẫn ở đâu?"), sửa ngay Report 6 TRƯỚC khi chốt v1.0!')}</li>
</ol>

<h3>🕵️ ${t('The security &amp; privacy angle: redacting screenshots &amp; credentials in User Guides', 'Góc bảo mật &amp; quyền riêng tư: che thông tin nhạy cảm trong ảnh chụp &amp; tài liệu cài đặt')}</h3>
<p>${t(
    'User Guides are often shared widely (LMS, OneDrive, GitHub, defense committee, future cohorts). A shockingly common mistake is leaking sensitive data right inside Report 6 screenshots or installation snippets: (1) JWT/reset tokens visible in browser address bars, (2) real classmates\' Gmail addresses or phone numbers in the User List screenshot, (3) real AI/SMTP API keys pasted into the <code>.env</code> example block, or (4) production admin passwords printed in plain text. <strong>Mandatory C5 Privacy Audit:</strong> Use ONLY synthetic demo accounts (<code>student1@demo.local</code>), blur/redact any sensitive fields or tokens, show ONLY placeholder values in <code>.env.example</code>, and note explicitly that demo passwords apply solely to local/staging demo instances.',
    'Hướng dẫn sử dụng thường được chia sẻ rất rộng (LMS, OneDrive, GitHub, hội đồng, khoá sau). Một lỗi cực kỳ phổ biến là làm lộ dữ liệu nhạy cảm ngay trong ảnh chụp hoặc đoạn lệnh của Report 6: (1) lộ JWT/reset token ngay trên thanh địa chỉ trình duyệt, (2) lộ Gmail hoặc số điện thoại thật của bạn cùng lớp trong ảnh Danh sách người dùng, (3) dán nhầm API key AI/SMTP thật vào khối <code>.env</code> mẫu, hoặc (4) in thẳng mật khẩu admin production. <strong>Kiểm toán riêng tư bắt buộc của C5:</strong> CHỈ dùng tài khoản demo giả (<code>student1@demo.local</code>), làm mờ mọi token/trường nhạy cảm, chỉ in giá trị giả trong <code>.env.example</code> và ghi rõ mật khẩu demo chỉ dùng cho môi trường demo/staging.')}</p>

<h3>${t('5. Seven Classic Lecturer &amp; Panel Traps on Report 6 — and how to avoid them', '5. Bảy lỗi thầy/hội đồng hay bắt nhất ở Report 6 — và cách tránh')}</h3>
<ul>
<li>${t('<strong>Screen/button names differ from SRS or live UI:</strong> Cross-check every <code>3.x.y</code> title against SRS Screen Flow and your final build.', '<strong>Tên màn/tên nút lệch với SRS hoặc giao diện thật:</strong> Đối chiếu từng tiêu đề <code>3.x.y</code> với Screen Flow của SRS và bản build cuối.')}</li>
<li>${t('<strong>Installation Guide fails on a second machine:</strong> Missing env vars, forgotten Flyway/seed step, or wrong port — always validate via Lesson 10.4\'s Clean-Machine Drill.', '<strong>Hướng dẫn cài không chạy được trên máy khác:</strong> Thiếu biến môi trường, quên bước migrate/seed hoặc sai cổng — luôn kiểm chứng bằng bài Máy sạch ở Bài 10.4.')}</li>
<li>${t('<strong>Hardware specs copied from another team\'s template:</strong> Leaving ".NET SDK / SQL Server" or unmeasured "16 GB RAM" guarantees immediate panel pushback.', '<strong>Thông số phần cứng/công nghệ sót từ bài mẫu nhóm khác:</strong> Để sót chữ ".NET SDK / SQL Server" hay bịa "16 GB RAM" chắc chắn bị hội đồng vặn ngay.')}</li>
<li>${t('<strong>Missing roles or missing v2 core features:</strong> Students routinely document Student + Staff and forget <strong>Lecturer</strong>, <strong>Admin</strong>, or SEP490\'s <strong>IoT/AI</strong> modules.', '<strong>Thiếu vai trò hoặc thiếu phần v2 trọng tâm:</strong> Hay viết mỗi Student + Staff mà quên <strong>Lecturer</strong>, <strong>Admin</strong> hoặc phần <strong>IoT/AI</strong> của SEP490.')}</li>
<li>${t('<strong>Screenshots without steps, or callout numbers that do not match Step 1–4:</strong> Always pair every screenshot with numbered callouts synced 1-to-1 with text.', '<strong>Chỉ dán ảnh không có bước, hoặc số trên ảnh không khớp Step 1–4:</strong> Luôn gắn vòng tròn số khớp 1-1 với các bước trong chữ.')}</li>
<li>${t('<strong>Outdated table of contents, broken captions, or mixed Vietnamese inside an English report:</strong> Run <em>Update Field → Update entire table</em> before exporting PDF.', '<strong>Mục lục cũ sai số trang, thiếu caption hoặc trộn tiếng Việt vào báo cáo tiếng Anh:</strong> Luôn bấm <em>Update Field → Update entire table</em> trước khi xuất PDF.')}</li>
<li>${t('<strong>Leaked secrets or real personal data in screenshots:</strong> Always run C5\'s Privacy Audit before uploading.', '<strong>Lộ bí mật hoặc dữ liệu cá nhân thật trong ảnh chụp:</strong> Luôn chạy bước kiểm toán riêng tư của C5 trước khi nộp.')}</li>
</ul>

${phongVan([
  [t('"Why do engineering teams invest time in installation runbooks and user manuals when the code already works?"', '"Vì sao các đội kỹ thuật vẫn đầu tư thời gian viết hướng dẫn cài đặt và hướng dẫn sử dụng khi code đã chạy tốt rồi?"'), t('Because working code locked inside one developer\'s head is a single point of failure. A clean Installation Guide cuts onboarding time for new teammates from days to under an hour and makes deployments repeatable; a task-oriented User Manual reduces support tickets and proves during UAT that real users can complete workflows without verbal coaching.', 'Vì code chạy được mà mọi cách cài/dùng chỉ nằm trong đầu một người là điểm lỗi đơn lẻ cực kỳ rủi ro. Hướng dẫn cài đặt chuẩn rút ngắn thời gian onboard người mới từ vài ngày xuống dưới một giờ và giúp triển khai tái lập được; còn User Manual hướng tác vụ giảm tải hỗ trợ vận hành và chứng minh trong buổi UAT rằng người dùng thật tự thao tác được không cần cầm tay chỉ việc.')]
], en)}

${apDung([
  [t('Different topic — Multi-vendor E-commerce Marketplace', 'Đề tài khác — Sàn thương mại điện tử nhiều người bán'), t('Segment Section 3 cleanly into <strong>3.2 Buyer Guide</strong> (Browse, Cart, Checkout, Track Order, Return/Refund), <strong>3.3 Seller Center Guide</strong> (Create Listing, Manage Inventory, Fulfill Orders, Payouts), and <strong>3.4 Admin Operations Guide</strong> (Approve Sellers, Dispute Resolution, Commission Settings), with sandbox payment test cards listed in Section 2.2.', 'Chia Mục 3 rạch ròi thành <strong>3.2 Hướng dẫn Người mua</strong> (Tìm hàng, Giỏ, Thanh toán, Theo dõi đơn, Hoàn trả), <strong>3.3 Hướng dẫn Người bán</strong> (Đăng sản phẩm, Quản lý tồn kho, Giao hàng, Đối soát) và <strong>3.4 Hướng dẫn Admin</strong> (Duyệt shop, Xử lý khiếu nại, Cấu hình chiết khấu), kèm thẻ thanh toán sandbox ở Mục 2.2.')],
  [t('Real 5-person team (SEP490 Capstone)', 'Đồ án nhóm thật 5 người (SEP490)'), t('Split Section 3.2–3.10 by vertical-slice ownership (each developer drafts the User Manual pages &amp; callout screenshots for their OWN screens using one shared callout style), while ONE designated Document Editor checks uniform 1440 px framing, SRS label parity, captions, and Table of Contents before export.', 'Chia Mục 3.2–3.10 theo đúng miền dọc (mỗi dev viết phần User Manual &amp; chụp ảnh đánh số cho chính màn hình CỦA MÌNH theo cùng một kiểu callout), rồi giao MỘT người biên tập chốt khung 1440 px đồng nhất, khớp tên với SRS, caption và Mục lục trước khi xuất PDF.')],
  [t('Large enterprise / outsourcing company (FPT Software, 20–100 people)', 'Công ty lớn / dự án outsourcing (FPT Software, 20–100 người)'), t('Documentation is treated as <strong>Docs-as-Code</strong> (Markdown in Git rendered via Docusaurus/MkDocs/Confluence, reviewed in PRs alongside code changes): Technical Writers produce customer-facing Help Centers and release notes, while DevOps/SRE maintains Production Deployment Runbooks and Disaster Recovery guides.', 'Tài liệu được quản trị kiểu <strong>Docs-as-Code</strong> (Markdown trong Git dựng bằng Docusaurus/MkDocs/Confluence, review ngay trên PR cùng lúc đổi code): Technical Writer biên soạn Trung tâm trợ giúp cho khách và release notes, còn DevOps/SRE duy trì Runbook triển khai Production và tài liệu khôi phục thảm hoạ.')]
], en)}

${viecLabflow([
  [t('Under hats <strong>C1 + C3/C4</strong>, draft Report 6 Section <code>1. Deliverable Package</code> (all 9 mandatory items + LabFlow items 10–12 matching Lesson 10.4) and Section <code>2. Installation Guides</code> (using your REAL <code>docker stats</code> numbers from Lesson 10.3 and exact verified commands) in CT Work <code>docs</code> / Word.', 'Dưới mũ <strong>C1 + C3/C4</strong>, soạn Report 6 Mục <code>1. Deliverable Package</code> (đủ 9 hạng mục mẫu + mục 10–12 của LabFlow khớp Bài 10.4) và Mục <code>2. Installation Guides</code> (dùng SỐ ĐO <code>docker stats</code> thật từ Bài 10.3 và lệnh đã kiểm chứng) trên CT Work <code>docs</code> / Word.'), t('Every filename/tag matches the actual release archive; Installation Steps run cleanly on a fresh environment with zero exposed secrets.', 'Mọi tên file/tag khớp gói phát hành thật; các bước cài chạy trơn trên môi trường sạch và không lộ bất kỳ bí mật nào.')],
  [t('Under hats <strong>C2 + C5</strong>, draft Section <code>3.1 Overview</code> (6-role table) + Section <code>3.2–3.10</code> (or SWP391 core screens) using the 5-part Feature Card with numbered callout screenshots ①②③④ matching Steps 1–4 from the final build, then run the C5 Privacy &amp; SRS-Parity Audit before exporting PDF.', 'Dưới mũ <strong>C2 + C5</strong>, soạn Mục <code>3.1 Overview</code> (bảng 6 vai) + Mục <code>3.2–3.10</code> (hoặc các màn lõi SWP391) theo khuôn 5 phần kèm ảnh đánh số bước ①②③④ khớp Step 1–4 từ bản build cuối, rồi chạy kiểm toán Riêng tư &amp; Khớp tên SRS của C5 trước khi xuất PDF.'), t('100% of screen/button labels match SRS &amp; live UI, zero real PII/tokens appear in screenshots, and Table of Contents + captions update cleanly.', '100% tên màn/tên nút khớp SRS &amp; UI thật, ảnh sạch PII/token thật và Mục lục + caption cập nhật chuẩn.')]
], en)}

${thuatNgu([
  ['ISO/IEC/IEEE 26514', t('International standard for designing and developing user documentation — emphasizing task orientation, audience clarity, and verification against the real product.', 'Tiêu chuẩn quốc tế về thiết kế và phát triển tài liệu người dùng — nhấn mạnh hướng tác vụ, phân đối tượng rõ và kiểm chứng trên sản phẩm thật.')],
  [t('Screenshot Callout', 'Screenshot Callout (Chú thích đánh số trên ảnh)'), t('Numbered visual marker (①②③④) placed directly over buttons/fields on a screenshot so each number maps 1-to-1 to Steps 1–4 in the written guide.', 'Ký hiệu số đánh trực tiếp lên nút/ô nhập trên ảnh chụp (①②③④) để mỗi số khớp 1-1 với Step 1–4 trong bài hướng dẫn.')],
  [t('Label Parity', 'Label Parity (Khớp tên nhất quán)'), t('Ensuring every screen title, button label, and error code is written identically across SRS, live UI, test cases, and Report 6.', 'Bảo đảm mọi tên màn hình, tên nút và mã lỗi giống hệt nhau xuyên suốt SRS, giao diện thật, test case và Report 6.')],
  [t('Stranger Test', 'Stranger Test (Phép thử người lạ)'), t('Validating Installation Guides and User Manuals by letting someone unfamiliar with the codebase follow them silently with zero verbal hints.', 'Kiểm chứng tài liệu cài đặt và hướng dẫn dùng bằng cách để người chưa biết code tự làm theo trong im lặng không nhắc miệng.')],
  ['Docs-as-Code', t('Enterprise practice of storing technical docs in Git (Markdown), reviewing them in PRs alongside code changes, and publishing via CI.', 'Thực hành doanh nghiệp lưu tài liệu kỹ thuật trong Git (Markdown), review trong PR song song với code và xuất bản qua CI.')]
], en)}

${tomTat([
  t('Report 6 answers three concrete questions: What is handed over (Deliverable Package), How to install &amp; run it (Installation Guides), and How each role uses it (User Manual).', 'Report 6 trả lời đúng ba câu hỏi: Bàn giao những gì (Deliverable Package), Cài và chạy thế nào (Installation Guides) và Mỗi vai dùng ra sao (User Manual).'),
  t('Keep the exact English heading skeleton of the lecturer\'s template, fill hardware specs from REAL sampled <code>docker stats</code> peaks, and test every install command on a clean machine.', 'Giữ nguyên khung đề mục tiếng Anh của mẫu thầy, điền thông số phần cứng từ ĐỈNH ĐO THẬT của <code>docker stats</code> lấy mẫu theo tải và thử mọi lệnh cài trên máy sạch.'),
  t('Document every feature with the 5-part card (Brief Description → Step-by-step → Callout-numbered screenshot ①②③④ → Result → Notes/Errors) with 100% SRS-to-UI label parity.', 'Viết mỗi chức năng theo khuôn 5 phần (Mô tả ngắn → Từng bước → Ảnh đánh số ①②③④ → Kết quả → Lưu ý/Lỗi) khớp tên 100% giữa SRS và UI thật.'),
  t('Audit screenshots for leaked tokens/real PII, document AI/IoT limits honestly, and validate Report 6 via the Stranger Test during UAT.', 'Soát ảnh tránh lộ token/PII thật, ghi giới hạn AI/IoT trung thực và kiểm chứng Report 6 bằng Phép thử người lạ trong buổi UAT.')
], en)}
<p>${t('Cross-references: ', 'Đọc thêm: ')}${cs('agile-teamwork', 'agl-5-1-readme', t('Agile Teamwork 5.1 — READMEs that get people running', 'Agile Teamwork 5.1 — README giúp người khác chạy ngay'))} · ${cs('agile-teamwork', 'agl-10-1-nda', t('Agile Teamwork 10.1 — NDAs & protecting information', 'Agile Teamwork 10.1 — NDA & bảo vệ thông tin'))} · ${cs('tieng-anh-ky-thuat-di-lam', 'tak-1-1-tai-lieu', t('Technical English 1.1 — How technical documents are structured', 'Technical English 1.1 — Cấu trúc tài liệu kỹ thuật'))}. ${t('Next: ', 'Bài tiếp: ')}${dm('dm5-10-lab', t('10.6 — Lab: Iteration 3 Hardening, Release & Report 6 Dry Run on CT Work', '10.6 — Lab: Diễn tập trọn gói Iteration 3, bảo mật, hiệu năng & phát hành trên CT Work'))}.</p>
`);
};

export default {
  title: '10.5 — Report 6: Software User Guides|||10.5 — Report 6 — Hướng dẫn sử dụng',
  slug: 'dm5-10-5-report6-user-guides',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Hướng dẫn viết Report 6 (Software User Guides) chuẩn khung SEP490 và tinh thần ISO/IEC/IEEE 26514: 3 phần cốt lõi (Deliverable Package · Installation Guides từ số đo docker stats thật · User Manual đủ vai với ảnh callout ①②③④ khớp 100% SRS/UI), Phép thử người lạ khi UAT và 7 lỗi hội đồng hay bắt.',
  content: L105(true) + L105(false),
};
