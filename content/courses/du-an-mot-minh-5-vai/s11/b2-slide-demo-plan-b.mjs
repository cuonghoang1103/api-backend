/**
 * 11.2 — Slide & kịch bản demo (kế hoạch B khi demo hỏng) (dm5-11-2-slide-demo-plan-b).
 * Nguồn chính: ngu-canh/sep490/10-Thuyet-trinh-va-Bao-ve.md và ngu-canh/labflow-ai.md (mục Chuẩn bị bảo vệ).
 * KHÔNG lặp hướng dẫn điền từng trang Template7 của SWP391 7.2–7.3 (tóm 1–2 câu + dẫn link);
 * tập trung vào: nguyên lý Slide Khẳng định – Bằng chứng (Assertion–Evidence, Michael Alley 2013), kịch bản 15 phút cho MỘT NGƯỜI
 * (cả v1 SWP391 lẫn v2 SEP490 IoT/AI), thiết kế kịch bản demo có Failure Path sống, Kế hoạch B chuyển trong 30 giây,
 * sự cố demo thật (Windows 98 COMDEX 1998 · iPhone 4 WWDC 2010), và góc phòng rủi ro ngày bảo vệ.
 */
import { bang, cl, note, phongVan, thuatNgu, tomTat, out, ac, cs, vo, dm, lf, mu, viecLabflow, apDung } from '../_chung.mjs';

const L112 = (en) => {
  const t = (a, b) => (en ? a : b);
  return vo(en, 'Chapter 11 · Lesson 11.2', 'Chương 11 · Bài 11.2', `
<h2>${t('11.2 — Defense Slides &amp; Live Demo Script (with a 30-Second Plan B)', '11.2 — Slide &amp; kịch bản demo (kế hoạch B khi demo hỏng)')}</h2>
<p class="lead">${t(
    'In SWP391, Software implementation accounts for <strong>40% of the Final Presentation grade</strong> — and in SEP490, your live demo + measured results decide immediately whether the panel views your system as real engineering or slides-only hype. Yet great systems routinely collapse on stage for avoidable reasons: wall-of-text slides that eat 12 of a 15-minute rehearsal, auditorium Wi-Fi blocking MQTT or API calls, typing long forms live while nervous, or freezing in panic when a live service hiccups. This lesson gives you a complete solo-presenter slide architecture, a failure-path demo script, and an airtight <strong>30-second Plan B</strong>.',
    'Ở SWP391, Phần triển khai phần mềm chiếm <strong>40% điểm Final Presentation</strong> — còn ở SEP490, buổi demo thật kèm số đo quyết định ngay lập tức liệu hội đồng thấy bạn làm kỹ thuật thật hay chỉ "vẽ slide cho đẹp". Thế nhưng rất nhiều hệ thống tốt vẫn sập ngay trên sân khấu vì những lỗi hoàn toàn tránh được: slide đầy chữ ngốn hết 12 phút trong bài tập 15 phút, Wi-Fi hội trường chặn cổng MQTT hay làm rớt mạng, gõ form dài trong lúc run tay, hoặc đứng hình khi dịch vụ đột ngột trục trặc. Bài này trao cho bạn cấu trúc slide chuẩn cho một người trình bày, kịch bản demo có đường lỗi sống và <strong>Kế hoạch B chuyển mượt trong 30 giây</strong>.')}</p>

<h3>${t('Everyday picture: the Formula 1 pit-stop choreography &amp; famous live-demo crashes', 'Liên tưởng đời thường: kịch bản thay lốp F1 &amp; những cú sập demo kinh điển của các ông lớn')}</h3>
<p>${t(
    'An F1 pit crew changes four tires in 2 seconds not because they rush, but because every hand movement is scripted and a backup wheel gun sits one inch away. Live tech demos obey Murphy\'s Law even for the richest companies on Earth:',
    'Đội kỹ thuật F1 thay bốn chiếc lốp trong 2 giây không phải vì họ làm ẩu, mà vì từng động tác đã có kịch bản sẵn và súng bắn ốc dự phòng nằm ngay tầm tay. Demo phần mềm trực tiếp tuân theo Định luật Murphy ngay cả với những tập đoàn giàu nhất hành tinh:')}</p>
<ul>
<li>${t('<strong>Microsoft Windows 98 COMDEX Live Demo (April 1998):</strong> On stage in front of thousands, plugging in a USB scanner triggered a Blue Screen of Death right behind Bill Gates. What saved the room was zero panic and immediate composure — proving live hardware/driver demos ALWAYS carry failure risk.', '<strong>Demo trực tiếp Windows 98 tại COMDEX (tháng 4/1998):</strong> Trước hàng nghìn khán giả, cú cắm máy quét USB gây màn hình xanh chết chóc (BSOD) ngay sau lưng Bill Gates. Thứ cứu cả khán phòng là thái độ bình tĩnh không hoảng loạn — chứng minh demo có phần cứng/môi trường trực tiếp LUÔN tiềm ẩn rủi ro hỏng đột xuất.')}</li>
<li>${t('<strong>Apple iPhone 4 WWDC Keynote (June 2010):</strong> Steve Jobs\' live Safari demo froze because over 500 audience Wi-Fi hotspots saturated the auditorium spectrum. Your university defense room is a mini-WWDC: shared campus Wi-Fi drops packets, blocks non-HTTP ports (like MQTT 1883/8883), or forces captive portals right when you hit Submit!', '<strong>Keynote ra mắt iPhone 4 tại WWDC (tháng 6/2010):</strong> Phần demo Safari của Steve Jobs đứng hình vì hơn 500 điểm phát Wi-Fi trong khán phòng làm nghẽn băng tần. Phòng bảo vệ ở trường là một WWDC thu nhỏ: Wi-Fi trường hay rớt gói, chặn cổng ngoài HTTP (như MQTT 1883/8883) hoặc đòi đăng nhập cổng web đúng giây bạn bấm Submit!')}</li>
</ul>

<p>${t(
    'Note on avoiding duplication: if you need the page-by-page breakdown of FPT\'s 9-slide SWP391 <code>Template7</code>, read ',
    'Lưu ý không trùng lặp: nếu bạn cần hướng dẫn điền từng trang trong bộ 9 slide <code>Template7</code> của SWP391, hãy mở ')}${ac('software-development-project', 'swp391-7-2-report-presentation', t('SWP391 7.2 — Final Presentation, slide by slide', 'SWP391 7.2 — Hướng dẫn từng slide Final Presentation'))}${t(' and ', ' và ')}${ac('software-development-project', 'swp391-7-3-presentation-template-demo-qa', t('SWP391 7.3 — Filling Template7 & the 15-minute script', 'SWP391 7.3 — Điền Template7 & kịch bản 15 phút'))}${t(
    '. Below we upgrade that foundation with the <strong>Assertion–Evidence slide method</strong>, a <strong>1-person timing sheet</strong> covering both SWP391 core and SEP490 IoT/AI pillars, failure-path demo engineering, and your 30-second Plan B.',
    '. Dưới đây ta nâng cấp nền đó bằng <strong>phương pháp Slide Khẳng định – Bằng chứng</strong>, <strong>bảng phân giờ cho MỘT NGƯỜI</strong> (phủ cả lõi SWP391 lẫn trụ IoT/AI của SEP490), thiết kế demo có đường lỗi sống và Kế hoạch B 30 giây.')}</p>

<h3>${t('1. Assertion–Evidence Slides — make examiners grasp your engineering BEFORE they ask', '1. Slide "Khẳng định – Bằng chứng" — để hội đồng thấy năng lực TRƯỚC khi kịp hỏi')}</h3>
<p>${t(
    'Research in engineering communication by <strong>Michael Alley</strong> (Penn State University, <em>The Craft of Scientific Presentations</em>, 2nd ed., 2013) shows audiences retain far more when a slide replaces generic topic titles + walls of bullet points with the <strong>Assertion–Evidence</strong> structure: (1) a <strong>1-sentence claim</strong> as the headline, (2) <strong>visual evidence</strong> (crisp diagram, real screenshot, measured chart, or schema) filling 70% of the body, and (3) a <strong>data-source footer</strong> (report section, commit/tag, dataset version, sample size <code>n</code>). Always check first whether your department mandates an official template (if yes, the official template wins on structure; apply Assertion–Evidence inside each slide!).',
    'Nghiên cứu truyền thông kỹ thuật của <strong>Michael Alley</strong> (Đại học Penn State, <em>The Craft of Scientific Presentations</em>, tái bản lần 2, 2013) chỉ ra người nghe nhớ sâu hơn hẳn khi slide thay tiêu đề chung chung + rừng gạch đầu dòng bằng cấu trúc <strong>Assertion–Evidence (Khẳng định – Bằng chứng)</strong>: (1) tiêu đề là <strong>một câu khẳng định trọn vẹn</strong>, (2) phần thân là <strong>bằng chứng trực quan</strong> (sơ đồ vẽ lại sắc nét, ảnh chụp thật, biểu đồ số đo, schema) chiếm 70% diện tích, và (3) chân slide ghi <strong>nguồn dữ liệu</strong> (mục báo cáo, tag/commit, phiên bản dataset, cỡ mẫu <code>n</code>). Luôn hỏi thầy trước xem bộ môn có mẫu slide bắt buộc không (nếu có, giữ khung mẫu đó và áp Assertion–Evidence vào bên trong!).')}</p>

<ul>
<li>${t('<strong>Weak topic headline:</strong> <em>"Architecture &amp; Database"</em> + 8 bullets of 12pt text.', '<strong>Tiêu đề yếu kiểu mục lục:</strong> <em>"Kiến trúc &amp; Cơ sở dữ liệu"</em> + 8 gạch đầu dòng chữ 12pt.')}</li>
<li>${t('<strong>Strong Assertion–Evidence headline:</strong> <em>"PostgreSQL exclusion constraint guarantees 1 winner under 50 parallel bookings — no app-level race."</em> + clean 2-box diagram + footer <code>Evidence: IT-RES-03 (Testcontainers PG16), tag v1.0, Report 7 §IV.2</code>.', '<strong>Tiêu đề mạnh kiểu Khẳng định – Bằng chứng:</strong> <em>"Ràng buộc Exclusion trên PostgreSQL bảo đảm đúng 1 lượt thành công dưới 50 request đồng thời."</em> + sơ đồ 2 khối rõ nét + chân slide <code>Bằng chứng: IT-RES-03 (Testcontainers PG16), tag v1.0, Report 7 §IV.2</code>.')}</li>
</ul>

<h4>${t('Solo 15-Minute Rehearsal (adaptable to 10-minute slots)', 'Tập trình bày 15 phút cho MỘT NGƯỜI (co giãn sang 10 phút)')}</h4>
<p>${t("SWP391 gives each group 60 minutes for presentation and questions. The 15-minute plan below is a practice run. Ask your lecturer how to divide the actual slot.", "SWP391 dành 60 phút cho mỗi nhóm trình bày và trả lời câu hỏi. Bảng 15 phút dưới đây dùng để tập. Hãy hỏi giảng viên cách chia thời gian của buổi thật.")}</p>
<p>${t('Always confirm your exact presentation slot length and language (English/Vietnamese) with your supervisor by Week 19. Notice that <strong>Live Demo starts by minute 5:15</strong> — never spend 10 minutes talking before showing running software! Every slide pulls numbers strictly from frozen Report 7 (zero freshly invented numbers):', 'Luôn hỏi thầy thời lượng thật và ngôn ngữ trình bày (Anh/Việt) ngay từ Tuần 19. Chú ý quy tắc vàng: <strong>Demo trực tiếp phải bắt đầu chậm nhất ở phút 5:15</strong> — đừng bao giờ nói slide suốt 10 phút mới mở phần mềm! Mọi con số trên slide lấy đúng từ Report 7 đã chốt (cấm tự nghĩ số mới):')}</p>

${bang(
  ['#', t('Slide Block (Reusable for Any Project)', 'Khối Slide (Dùng lại cho mọi đề tài)'), t('Solo Time (15′)', 'Giờ (15′)'), t('Owner Hat', 'Mũ nói'), t('LabFlow Concrete Assertion &amp; Visual Evidence', 'Khẳng định &amp; Bằng chứng cụ thể trên LabFlow')],
  [
    ['1', t('<strong>Cover &amp; 1-Sentence Hook</strong>', '<strong>Bìa &amp; Câu mở 15 giây</strong>'), '0:00–0:20', `${mu('C1', en)}`, t('Registered title, group code, real name, supervisor. Say 1 crisp sentence: <em>"LabFlow AI proves not only who booked a lab device, but whether it was actually used."</em>', 'Tên đề tài đăng ký, mã nhóm, tên thật, GV hướng dẫn. Nói gọn 1 câu: <em>"LabFlow AI giúp phòng lab biết không chỉ ai đã đặt máy, mà máy có thật sự được dùng hay không."</em>')],
    ['2–3', t('<strong>Problem, Scope &amp; Honest Limits</strong>', '<strong>Bài toán, Phạm vi &amp; Giới hạn</strong>'), '0:20–2:00', `${mu('C2', en)}`, t('Real lab pain points (cited from R1) → v1 core (WF0–WF3, 6 actors) + v2 research (IoT + AI) → clear <strong>Limitations &amp; Exclusions</strong>.', 'Nỗi đau phòng lab (có nguồn từ R1) → lõi v1 (WF0–WF3, 6 actor) + v2 (IoT + AI) → nêu rõ <strong>Limitations &amp; Exclusions</strong>.')],
    ['4', t('<strong>Architecture &amp; Core Tech Decisions</strong>', '<strong>Kiến trúc &amp; Quyết định lõi</strong>'), '2:00–3:00', `${mu('C3', en)}`, t('Redrawn high-contrast diagram: React ↔ Spring Boot Modular Monolith ↔ PostgreSQL + pgvector (+ Mosquitto/ESP32/AI gateway in v2). State WHY modular monolith &amp; exclusion constraint.', 'Sơ đồ vẽ riêng sắc nét cho slide: React ↔ Spring Boot Modular Monolith ↔ PostgreSQL + pgvector (+ Mosquitto/ESP32/AI gateway ở v2). Nêu rõ vì sao modular monolith &amp; exclusion constraint.')],
    ['5–6', t('<strong>Key Technical / Research Pillars</strong>', '<strong>Trụ kỹ thuật / nghiên cứu chính</strong>'), '3:00–5:15', `${mu('C3', en)} + ${mu('C4', en)}`, t('<strong>SWP391:</strong> ERD core tables + State Machines + Concurrency proof. <strong>SEP490 v2:</strong> Pillar 1 IoT metering (session error vs ground truth, p95 ingest, dedup) · Pillar 2 AI Lab Assistant (RAG recall@k, groundedness, citation, no-answer, vision accuracy, injection block rate — with <code>n</code> &amp; dataset version at footer).', '<strong>SWP391:</strong> Bảng lõi ERD + State Machine + chứng minh concurrency. <strong>SEP490 v2:</strong> Trụ 1 Đo IoT (sai số phiên, p95 ingest, khử trùng) · Trụ 2 Trợ lý AI (recall@k, groundedness, citation, no-answer, vision, tỉ lệ chặn injection — kèm cỡ mẫu <code>n</code> &amp; version dataset ở chân slide).')],
    ['7–9', t('<strong>LIVE DEMO (Happy + Failure Paths)</strong>', '<strong>DEMO TRỰC TIẾP (Đường đúng + Đường lỗi)</strong>'), '5:15–11:00', `${mu('C4', en)} + ${mu('C5', en)}`, t('Swimlane map on Slide 7 (10 sec), then switch directly to live tagged build — executing the 6-step scripted choreography below.', 'Sơ đồ swimlane ở Slide 7 (10 giây), rồi chuyển thẳng sang bản build đã tag — chạy kịch bản 6 nhịp bên dưới.')],
    ['10–11', t('<strong>PM Process &amp; Quality Evidence</strong>', '<strong>Quy trình PM &amp; Bằng chứng Chất lượng</strong>'), '11:00–12:45', `${mu('C1', en)} + ${mu('C5', en)}`, t('Timeline + Est vs. Actual effort (Tracking) + 2 real risks handled; 4 test levels (UT/IT/ST counts, Round 1 → Round 3 defect closure, JaCoCo, UAT) + honest solo 5-role note.', 'Tiến độ + Công sức dự tính vs thực tế (Tracking) + 2 rủi ro đã xử lý; 4 cấp test (số ca UT/IT/ST, lỗi giảm từ Round 1 → 3, JaCoCo, UAT) + ghi chú trung thực 1 người 5 vai.')],
    ['12–13', t('<strong>Limitations, Future Work &amp; Q&amp;A</strong>', '<strong>Giới hạn, Hướng phát triển &amp; Hỏi đáp</strong>'), '12:45–15:00', `${mu('C1', en)}`, t('Honest limits (bench-scale ESP32, self-authored eval set, small dataset) + concrete pilot plan → clean Q&amp;A slide with 1-sentence closing.', 'Giới hạn trung thực (1 bench ESP32, bộ eval tự soạn, dữ liệu nhỏ) + kế hoạch pilot thực tế → slide Q&amp;A kèm câu chốt gọn.')]
  ]
)}

<p>${t('<strong>10-minute compressed version:</strong> Merge Slides 2+3, drop Slide 10 (put 1 effort line onto Slide 11), and trim demo to Core Booking/409 + 1 main v2 pillar (IoT or Ask the Lab). Slide hygiene rules: font ≥ 18 pt, redraw diagrams for projector contrast (never tiny blurry Word crops), identical screen/table names to Report 3–7, zero real PII, and export BOTH <code>Presentation.pptx</code> and <code>Presentation.pdf</code> (embedded fonts, tested on another laptop).', '<strong>Bản nén 10 phút:</strong> Gộp Slide 2+3, bỏ Slide 10 (đưa 1 dòng effort vào Slide 11) và rút demo còn Luồng lõi Đặt/409 + 1 trụ v2 chính (IoT hoặc Ask the Lab). Luật trình bày slide: chữ ≥ 18 pt, vẽ lại sơ đồ rõ cho máy chiếu (không cắt ảnh mờ từ Word), tên màn/bảng khớp 100% Report 3–7, không PII thật và xuất CẢ <code>Presentation.pptx</code> lẫn <code>Presentation.pdf</code> (nhúng font, mở thử trên máy khác).')}</p>

<h3>${t('2. Engineering a Bulletproof Live Demo Script (Happy Path + Mandatory Failure Path)', '2. Thiết kế Kịch bản Demo bất bại (Đường đúng + BẮT BUỘC có Đường lỗi)')}</h3>
<p>${t(
    'A demo that only clicks "Create → Save → Success" looks like a mocked UI. What instantly convinces examiners your backend rules are real is showing <strong>at least ONE live failure path per workflow</strong> — proving database constraints, state machines, security filters, and graceful fallbacks actually work under pressure. Notice how you prep ZERO live typing: pre-seeded clean accounts in colour-coded browser profiles, pre-logged smartphone for QR, pre-typed terminal commands, and MailTrap already open:',
    'Một màn demo chỉ bấm "Tạo → Lưu → Thành công" trông rất giống giao diện dựng giả. Thứ thuyết phục hội đồng ngay lập tức rằng logic backend của bạn là thật chính là <strong>mỗi luồng demo có ít nhất MỘT đường lỗi (failure path) chạy sống</strong> — chứng minh ràng buộc DB, state machine, lớp bảo mật và cơ chế dự phòng đều hoạt động thật. Tuyệt đối KHÔNG gõ form dài trực tiếp trên sân khấu: chuẩn bị sẵn profile trình duyệt theo vai, điện thoại đăng nhập sẵn, terminal đặt sẵn lệnh và MailTrap mở sẵn:')}</p>

<h4>${t('2A. SWP391 Core v1 Demo Script — 3 Mandatory Workflows (~5 min 45 sec, tag <code>iter3</code>)', '2A. Kịch bản Demo SWP391 lõi v1 — 3 luồng bắt buộc (~5 phút 45 giây, tag <code>iter3</code>)')}</h4>
<p>${t('In SWP391, examiners grade three core workflows (and in a 5-person team, each member demos the screens they own; when solo, you switch across pre-staged role browser profiles):', 'Ở SWP391, hội đồng chấm trọn ba luồng lõi (với nhóm 5 người, mỗi thành viên demo đúng màn hình miền dọc của mình; khi làm solo, bạn chuyển qua các profile trình duyệt theo vai đã mở sẵn):')}</p>
${bang(
  [t('SWP391 Flow &amp; Time', 'Luồng SWP391 &amp; Thời lượng'), t('Screens &amp; Role Slice', 'Màn hình &amp; Vai phụ trách'), t('Happy Path (Clean Flow)', 'Đường đúng (Happy Path)'), t('Mandatory Live Failure Path', 'Đường lỗi sống BẮT BUỘC')],
  [
    [t('<strong>Flow 1: Lab Booking &amp; Anti-Overlap</strong><br>(2:00)', '<strong>Luồng 1: Đặt lab &amp; Chống trùng</strong><br>(2:00)'), t('S20, S21, S22, S23, S24, S26<br>(C2, C1, C3 · Student A &amp; B)', 'S20, S21, S22, S23, S24, S26<br>(C2, C1, C3 · Student A &amp; B)'), t('Student A searches a free lab for tomorrow → books 09:00–11:00 → <code>201 CONFIRMED</code> → after B joins the waitlist, cancels in Tab 1 → Waitlist promotion job holds slot for Student B.', 'Student A tìm lab trống ngày mai → đặt 09:00–11:00 → <code>201 CONFIRMED</code> → sau khi B vào hàng chờ, huỷ ở Tab 1 → job promotion đôn Student B từ waitlist lên giữ chỗ.'), t('Student B submits exact same slot in Tab 2 → <strong><code>409 Conflict</code></strong> from DB exclusion constraint + Join Waitlist prompt (plus mention <code>IT-RES-03</code>: 50 parallel → 1 winner).', 'Student B bấm đặt đúng khung giờ ở Tab 2 → <strong><code>409 Conflict</code></strong> từ exclusion constraint DB + gợi ý vào waitlist (nhắc <code>IT-RES-03</code>: 50 request song song → đúng 1 thành công).')],
    [t('<strong>Flow 2: Approval, QR Check-In &amp; No-Show</strong><br>(2:00)', '<strong>Luồng 2: Duyệt, Quét QR &amp; No-Show</strong><br>(2:00)'), t('S22, S25, S28, S29, N1<br>(C2, C3, C1 · Lecturer, Manager, Staff)', 'S22, S25, S28, S29, N1<br>(C2, C3, C1 · Lecturer, Manager, Staff)'), t('Lecturer books approval-required lab → Manager approves in S25 → Staff scans QR in S28 → <code>CHECKED_IN</code>; another overdue booking is marked <code>NO_SHOW</code> by job N1 freeing the slot.', 'Lecturer đặt lab cần duyệt → Manager duyệt ở S25 → Staff quét QR ở S28 → <code>CHECKED_IN</code>; buổi khác quá cửa sổ không check-in → job N1 đánh <code>NO_SHOW</code> giải phóng slot.'), t('Staff scans the <strong>same QR a second time</strong> → blocked (<strong>"QR already used"</strong> + audit); plus pre-typed <code>curl</code> as Student calling Approve API → <strong><code>403 Forbidden</code></strong>.', 'Staff quét lại <strong>đúng mã QR đó lần hai</strong> → bị chặn (<strong>"QR đã sử dụng"</strong> + ghi audit); kèm lệnh <code>curl</code> bằng token Student gọi API duyệt → <strong><code>403 Forbidden</code></strong>.')],
    [t('<strong>Flow 3: Equipment Loan &amp; Maintenance</strong><br>(1:45)', '<strong>Luồng 3: Mượn thiết bị &amp; Bảo trì</strong><br>(1:45)'), t('S30, S31, S34, S35, S36, S41, S45<br>(C4, C5, C2 · Staff, Manager, Admin)', 'S30, S31, S34, S35, S36, S41, S45<br>(C4, C5, C2 · Staff, Manager, Admin)'), t('Staff checks out kit (S30) → returns with damage report (S31/S34) → equipment enters <code>MAINTENANCE</code> → repaired → verified by a <em>different</em> person → ticket <code>CLOSED</code> → Dashboard &amp; Audit log reflect full trace.', 'Staff cho mượn (S30) → trả kèm báo hỏng (S31/S34) → thiết bị sang <code>MAINTENANCE</code> → sửa xong → người <em>khác</em> verify → đóng ticket → Dashboard &amp; Audit log hiện trọn vết.') , t('Student attempts to book/loan the <code>MAINTENANCE</code> device → <strong>blocked at backend</strong> (BR-11); OR technician tries to self-verify own repair → <strong>blocked (BR-13)</strong>.', 'Student thử đặt/mượn thiết bị đang <code>MAINTENANCE</code> → <strong>bị chặn ở backend</strong> (BR-11); HOẶC người sửa tự bấm Verify → <strong>bị chặn (BR-13)</strong>.')]
  ]
)}

<h4>${t('2B. SEP490 v2 Demo Script — Core + IoT &amp; AI Research Pillars (5 min 45 sec, tag <code>v2.0-sep490-reference</code>)', '2B. Kịch bản Demo SEP490 v2 — Lõi + Hai trụ Nghiên cứu IoT &amp; AI (5 phút 45 giây, tag <code>v2.0-sep490-reference</code>)')}</h4>
${out(t(`LIVE DEMO CHOREOGRAPHY — LABFLOW AI SEP490 v2 (5 min 45 sec · 1 Solo Presenter · Tag Final Build)
=================================================================================================
[Pre-stage before entering room]
  - Browser Profile 1 (Student A) | Profile 2 (Student B) | Profile 3 (Lab Staff/Manager)
  - Phone logged in as Lab Staff (HTTPS QR ready) + Terminal tab (curl/eval/test ready)
  - Clean DB restored via 1 command (./scripts/reset-demo-db.sh) — ZERO manual DB edits!

Step 1 (1:00) CORE BOOKING + CONCURRENCY FAILURE PATH
  -> Student A searches Lab IoT -> books 09:00-11:00 -> 201 CONFIRMED + QR generated
  -> Student B books exact same slot -> [FAILURE PATH: 409 Conflict + Join Waitlist prompt]
  -> Lab Staff scans QR -> CHECKED_IN -> scans SAME QR again -> [FAILURE PATH: "QR already used"]

Step 2 (1:30) PILLAR 1: IOT USAGE METERING (SEP490 v2)
  -> Reservation linked to metered device -> switch load ON (ESP32 SCT-013 or Simulator)
  -> Usage session appears -> Auto Check-in (source: IoT) on Today's Sessions Board
  -> Mention measured session error + offline reconnect dedup (deviceId, seq)

Step 3 (1:30) PILLAR 2: ASK THE LAB (RAG) + NO-ANSWER FAILURE PATH (SEP490 v2)
  -> Scan device QR -> Assistant opens scoped to THAT device
  -> Ask safety question -> grounded answer WITH clickable citation opening exact manual section
  -> Ask out-of-scope question -> [FAILURE PATH: honest "Not found in lab documents" no-answer]

Step 4 (0:45) COMPONENT VISION + DETERMINISTIC CALCULATOR (SEP490 v2)
  -> Upload/capture component image -> top label + confidence score
  -> Run LED resistor / voltage divider calculator -> state clearly: "Unit-tested code does math, NOT LLM"

Step 5 (0:30) SAFETY GATING + API SECURITY FAILURE PATH
  -> Uncertified Student tries booking hazardous tool -> blocked on UI
  -> Switch to Terminal -> run pre-typed curl bypassing UI -> [FAILURE PATH: 403/422 blocked at backend!]

Step 6 (0:30) GRACEFUL FALLBACK FAILURE PATH
  -> Toggle AI gateway OFF -> Ask the Lab shows polite "temporarily unavailable" notice
  -> Switch tab -> Core Lab Booking STILL works 100% cleanly! -> Transition to Slide 10.`, `Kịch bản luyện tập SEP490 v2 · 5 phút 45 giây · 1 người trình bày
Chuẩn bị tài khoản demo sinh viên A, B, nhân viên và quản lý. Mở sẵn điện thoại
quét QR qua HTTPS, cửa sổ lệnh và CSDL vừa khôi phục từ bản mẫu.

1. 1 phút · A đặt phòng IoT 09:00–11:00, nhận 201 và mã QR. B đặt trùng,
   nhận 409 và lời mời vào hàng chờ. Nhân viên quét mã, thử quét lại.
2. 1 phút 30 giây · Bật tải thiết bị hoặc bộ mô phỏng. Kiểm phiên đo, trạng thái
   vào phòng, sai số và cách loại bản tin lặp theo deviceId và seq.
3. 1 phút 30 giây · Quét mã thiết bị, hỏi về an toàn và mở nguồn trích dẫn.
   Hỏi ngoài phạm vi để kiểm cách báo thiếu thông tin.
4. 45 giây · Thử nhận dạng ảnh, đọc độ tin cậy và chạy bộ tính điện trở.
5. 30 giây · Thử đặt dụng cụ khi thiếu chứng nhận, kiểm cả UI và API.
6. 30 giây · Tắt cổng AI, xem thông báo rồi thử lại luồng đặt phòng.`))}

<h3>${t('3. The 30-Second Plan B Protocol — How to Recover Like a Senior Engineer When Demo Breaks', '3. Giao thức Kế hoạch B trong 30 giây — Xử lý bình tĩnh như kỹ sư senior khi demo hỏng')}</h3>
<p>${t(
    'Things break in real life: projector HDMI flickers, ESP32 loses USB power, university Wi-Fi blocks your API, or your AI GPU server reboots. Examiners do NOT fail you for an environment glitch — they deduct heavy marks when you spend 4 silent, panicked minutes staring at logs and typing random commands. Follow the <strong>30-Second Switch Rule</strong> — and rehearse it in CT Work <strong>Reports › Present</strong>: the <strong>"Defence timing"</strong> card stores the slot length, minute marks and a <strong>Plan B</strong> link to your backup demo clip; during the slideshow a timer shows the marks, warns when you run over, and the <strong>Plan B</strong> button opens the clip in one click (key <code>T</code> starts/pauses the timer):',
    'Sự cố môi trường hoàn toàn có thể xảy ra: cáp HDMI chập chờn, ESP32 tuột nguồn, Wi-Fi trường chặn cổng hoặc máy GPU AI mất kết nối. Hội đồng KHÔNG đánh trượt bạn chỉ vì một trục trặc hạ tầng — họ trừ điểm nặng khi bạn im lặng hoảng loạn suốt 4 phút nhìn log và gõ lệnh sửa mò. Hãy tuân thủ <strong>Luật chuyển đổi 30 giây</strong> — và tập nó ngay trong CT Work <strong>Reports › Present</strong>: thẻ <strong>"Defence timing"</strong> lưu thời lượng slot, các mốc phút và link <strong>Plan B</strong> tới clip demo dự phòng; trong lúc trình chiếu, đồng hồ hiện các mốc, cảnh báo khi quá giờ, và nút <strong>Plan B</strong> mở clip bằng một cú bấm (phím <code>T</code> để chạy/tạm dừng đồng hồ):')}</p>

<pre><code>${t(`  DEMO INCIDENT DECISION TREE (Max 30 Seconds Before Plan B!)
  ============================================================================
  [Live Demo Step Fails / Freezes]
        |
        +--&gt; 00-10s: State calmly out loud WHAT happened (no silent panic!)
        |            e.g. "The hall network is blocking port 8883 to the broker."
        |
        +--&gt; 10-25s: Try EXACTLY ONE pre-tested local fallback:
        |            - IoT hardware glitch?  -&gt; Run local Simulator script (1 click)
        |            - Hall Wi-Fi blocked?   -&gt; Already on personal 4G/5G hotspot
        |            - AI gateway down?      -&gt; Turn it into live Step 6 Fallback demo!
        |
        +--&gt; 25-30s: Still blocked? SWITCH IMMEDIATELY TO OFFLINE PLAN-B VIDEO!
                     - Pre-loaded in VLC/QuickTime with chapter timestamps (Step 1..6)
                     - Stored BOTH on local SSD AND on a physical USB drive
                     - ALWAYS announce explicitly that it is pre-recorded (NEVER pass video off as live!):
                       "This is a pre-recorded backup video captured on &lt;date&gt; from the same tag vX;
                        I will switch back to the live app for the next step."
                     - Narrate live over the exact failed step, then return to live app
                       for unaffected steps (never apologize endlessly; keep moving!).`, `  Khi demo gặp lỗi
  0–10 giây  Nói rõ hiện tượng. Ví dụ mạng chặn kết nối qua cổng 8883.
  10–25 giây Thử 1 cách dự phòng đã kiểm, như bộ mô phỏng hoặc mạng riêng.
  25–30 giây Nếu vẫn kẹt, mở đoạn video đúng bước lỗi từ SSD hoặc USB.
             Nói rõ video quay trước vào ngày nào, trên tag nào.
             Thuyết minh trực tiếp rồi quay lại ứng dụng ở bước kế tiếp.`)}</code></pre>
${cl('warn', `<p><strong>${t('Integrity rule when playing Plan-B video:', 'Luật trung thực khi mở video Plan B:')}</strong> ${t('NEVER play a recorded video while pretending the app is running live — that is deception and fails the academic integrity gate. State clearly in one calm sentence: <em>"This is our pre-recorded backup video recorded on &lt;date&gt; from the exact same submitted tag vX; I will return to the live app for the next step."</em>', 'TUYỆT ĐỐI KHÔNG chiếu video quay sẵn rồi làm như ứng dụng đang chạy sống — đó là hành vi che giấu và phạm lỗi liêm chính. Hãy nói rõ gọn trong một câu bình tĩnh: <em>"Đây là video dự phòng quay ngày &lt;ngày&gt; từ đúng tag vX đã nộp; em xin chuyển về demo sống ở bước tiếp theo."</em>')}</p>`)}

<h3>🕵️ ${t('The security &amp; risk angle: 5 Live-Demo Disasters (and how to neutralize every single one)', 'Góc bảo mật &amp; phòng rủi ro: 5 thảm hoạ ngày demo (và cách triệt tiêu từ D−1)')}</h3>
<ul>
<li>${t('<strong>Disaster 1 — Live pop-up leaks secrets or private chats:</strong> A Slack/Zalo notification pops up on the projector showing private messages, or you accidentally show <code>.env</code> in VS Code while opening a file. <em>Defense:</em> Turn on <strong>Do Not Disturb</strong>, close all personal apps, use dedicated demo browser profiles, and keep <code>.env</code> out of open editor tabs.', '<strong>Thảm hoạ 1 — Thông báo bật lên làm lộ tin nhắn hoặc lộ file <code>.env</code>:</strong> Tin nhắn Zalo/chat bật ngay trên máy chiếu, hoặc lỡ bấm nhầm tab <code>.env</code> trong VS Code. <em>Cách chặn:</em> Bật chế độ <strong>Không làm phiền (Do Not Disturb)</strong>, tắt sạch app cá nhân, dùng profile trình duyệt demo riêng và đóng sạch tab chứa bí mật.')}</li>
<li>${t('<strong>Disaster 2 — Demoing from a dirty local branch or hand-edited DB:</strong> Examiners ask <code>git status</code> or <code>git log -1</code> and see uncommitted hacks that aren\'t in your submitted tag. <em>Defense:</em> Demo STRICTLY from a clean checkout of your final submitted tag with DB restored by one script.', '<strong>Thảm hoạ 2 — Demo từ nhánh nháp hoặc sửa tay DB giữa chừng:</strong> Hội đồng bảo mở <code>git status</code> / <code>git log -1</code> thấy code khác bản đã nộp. <em>Cách chặn:</em> Demo TUYỆT ĐỐI từ bản checkout sạch của tag cuối, khôi phục DB bằng đúng 1 lệnh script.')}</li>
<li>${t('<strong>Disaster 3 — Campus Wi-Fi kills MQTT / QR HTTPS:</strong> Hall Wi-Fi blocks IoT ports or breaks phone-to-laptop LAN. <em>Defense:</em> Bring your own tested 4G/5G phone hotspot (already paired with laptop + ESP32 + demo phone on D−1) AND local simulator.', '<strong>Thảm hoạ 3 — Wi-Fi hội trường bóp chết MQTT / QR HTTPS:</strong> Wi-Fi trường chặn cổng IoT hoặc cô lập thiết bị trong LAN. <em>Cách chặn:</em> Tự phát hotspot 4G/5G riêng (đã test ghép đôi laptop + ESP32 + điện thoại từ ngày D−1) kèm simulator chạy cục bộ.')}</li>
<li>${t('<strong>Disaster 4 — Over-promising unverified AI on live stage:</strong> Asking an uncontrolled LLM an untested prompt live and watching it hallucinate in front of the committee. <em>Defense:</em> Demo verified prompts matching your eval dataset AND explicitly demo the no-answer refusal + fallback path.', '<strong>Thảm hoạ 4 — Để AI không kiểm soát bịa chuyện trên sân khấu:</strong> Hỏi bừa một câu chưa kiểm chứng và để LLM bịa trước mặt hội đồng. <em>Cách chặn:</em> Demo bộ câu hỏi đã kiểm chứng khớp eval set VÀ chủ động demo ca từ chối no-answer + cơ chế fallback.')}</li>
<li>${t('<strong>Disaster 5 — Unplugged laptop / dead ESP32 battery / wrong HDMI adapter:</strong> Hardware fails at minute 7. <em>Defense:</em> Pack laptop charger, USB-C→HDMI adapter, ESP32 power bank + spare USB cable, and arrive 30 minutes early to test projector resolution.', '<strong>Thảm hoạ 5 — Hết pin laptop/ESP32 hoặc thiếu đầu chuyển HDMI:</strong> Thiết bị sập ở phút thứ 7. <em>Cách chặn:</em> Đủ sạc laptop, cáp chuyển HDMI, pin dự phòng + dây cáp sơ cua cho ESP32, đến sớm 30 phút cắm thử máy chiếu.')}</li>
</ul>

${phongVan([
  [t('"How do you prepare for a high-stakes live demo so network or environment glitches cannot derail the presentation?"', '"Bạn chuẩn bị cho một buổi demo trực tiếp quan trọng như thế nào để sự cố mạng hay môi trường không làm hỏng buổi trình bày?"'), t('I never rely on a single fragile path. I freeze and tag the exact demo build, script a 1-command clean DB reset with realistic synthetic data, script both happy and failure paths (like concurrency conflicts and fallback mode), prepare isolated browser profiles per role, bring an offline backup video timestamped by chapter (announcing clearly it is pre-recorded if I ever need to switch within 30 seconds), and rehearse under real network conditions the day before.', 'Em không bao giờ đặt cược vào một đường chạy mong manh duy nhất. Em chốt tag bản build demo, viết script 1 lệnh reset DB sạch kèm dữ liệu giả, kịch bản hoá cả luồng đúng lẫn luồng lỗi (như xung đột đồng thời và chế độ fallback), dựng profile trình duyệt tách theo vai, luôn mang theo video dự phòng offline chia chương (nói rõ là bản quay sẵn nếu phải chuyển trong 30 giây khi hạ tầng gặp sự cố), và tổng duyệt trên đúng mạng/máy thật từ hôm trước.')]
], en)}

${apDung([
  [t('Different topic — Multi-vendor E-commerce Marketplace', 'Đề tài khác — Sàn thương mại điện tử nhiều người bán'), t('Use Assertion–Evidence headlines like <em>"Atomic stock lock prevents overselling when 2 buyers checkout the last item"</em>. Demo 4 crisp minutes: Buyer adds last item → Tab 2 fails with <code>409 Out of Stock</code> (failure path) → Sandbox payment webhook marks order Paid → Seller ships → Buyer confirms &amp; reviews; keep a 30-second offline backup video in case the sandbox payment gateway times out.', 'Dùng tiêu đề Khẳng định – Bằng chứng như <em>"Khoá tồn kho nguyên tử chặn bán âm khi 2 người mua cùng thanh toán món cuối"</em>. Demo 4 phút gọn: Người mua đặt món cuối → Tab 2 báo <code>409 Hết hàng</code> (đường lỗi) → Webhook sandbox chuyển Đã thanh toán → Shop giao hàng → Người mua xác nhận &amp; đánh giá; luôn thủ sẵn video dự phòng 30 giây phòng cổng thanh toán sandbox bị timeout.')],
  [t('Real 5-person team (SEP490 Capstone)', 'Đồ án nhóm thật 5 người (SEP490)'), t('Split the 15-minute run-sheet so EVERY member speaks and demos their own vertical-slice screens seamlessly on ONE shared demo laptop (zero plugging/unplugging 5 laptops on stage!), with one member acting as timekeeper signaling at 2 minutes left and triggering the 30-second Plan-B video if needed.', 'Chia bảng bấm giờ 15 phút để MỌI thành viên đều nói và demo đúng màn hình miền dọc của mình mượt mà trên CÙNG MỘT laptop demo (cấm rút ra cắm lại 5 cái laptop trên sân khấu!), giao một bạn bấm giờ ra hiệu khi còn 2 phút và bật video Plan B trong 30 giây nếu gặp sự cố.')],
  [t('Large enterprise / outsourcing company (FPT Software, 20–100 people)', 'Công ty lớn / dự án outsourcing (FPT Software, 20–100 người)'), t('Sprint Reviews, Quarterly Business Reviews (QBRs), and Enterprise Sales PoC demos follow this exact playbook: staging environment frozen 24 hours ahead, scripted user journeys with edge cases, dedicated Demo Engineer running pre-flight checks, and recorded fallback clips so a VPN drop never wastes a VP\'s or Japanese client\'s 30-minute meeting.', 'Buổi Sprint Review, QBR hay demo PoC cho khách doanh nghiệp chạy y hệt kịch bản này: môi trường staging khoá trước 24 giờ, kịch bản hành trình người dùng kèm ca biên, có người kiểm pre-flight và luôn có clip dự phòng để cú rớt VPN không bao giờ làm lãng phí 30 phút họp của sếp hay khách hàng Nhật.')]
], en)}

${viecLabflow([
  [t('Under hats <strong>C1 + C2</strong>, build your LabFlow slide deck (12–13 slides for 15 min, following official template if required) with <strong>Assertion–Evidence headlines</strong>, redrawn high-contrast diagrams, exact Report 7 metrics + dataset/commit footers, and export both <code>Presentation.pptx</code> and <code>Presentation.pdf</code>.', 'Dưới mũ <strong>C1 + C2</strong>, dựng bộ slide LabFlow (12–13 trang cho bản 15 phút, giữ khung mẫu bộ môn nếu có) với <strong>tiêu đề Khẳng định – Bằng chứng</strong>, sơ đồ vẽ sắc nét, số liệu khớp 100% Report 7 kèm nguồn ở chân slide, và xuất cả <code>Presentation.pptx</code> lẫn <code>Presentation.pdf</code>.'), t('Every slide font ≥ 18 pt, zero claims without a verifiable source, opens cleanly on another machine, and fits your timed script under 5:15 before Live Demo starts.', 'Mọi chữ slide ≥ 18 pt, không có tuyên bố nào thiếu nguồn kiểm chứng, mở đẹp trên máy khác và phần slide kết thúc trước phút 5:15 để vào Demo.')],
  [t('Under hats <strong>C4 + C5</strong>, write your scripted 6-step LabFlow demo (with ≥ 1 live failure path per workflow), verify your 1-command DB reset script, and record an offline <strong>Plan-B backup video</strong> with chapter timestamps saved on BOTH laptop SSD and a USB drive, and paste its link as the Plan B link of the "Defence timing" card in Reports › Present.', 'Dưới mũ <strong>C4 + C5</strong>, viết kịch bản demo 6 bước cho LabFlow (mỗi luồng ≥ 1 đường lỗi sống), kiểm chạy script 1 lệnh reset DB và quay <strong>video dự phòng Plan B</strong> mở offline có đánh dấu mốc chương lưu trên CẢ ổ cứng laptop lẫn USB, rồi dán link của nó làm link Plan B ở thẻ "Defence timing" trong Reports › Present.'), t('You can run the full live demo on the tagged build without typing long inputs AND switch cleanly to the exact Plan-B video chapter in under 30 seconds.', 'Chạy trọn buổi demo sống trên bản tag không cần gõ form dài VÀ chuyển sang đúng chương của video Plan B trong chưa tới 30 giây.')]
], en)}

${thuatNgu([
  ['Assertion–Evidence Slide', t('Slide design method (Michael Alley, 2013) pairing a 1-sentence claim headline with visual evidence and a data-source footer instead of bullet lists.', 'Phương pháp thiết kế slide (Michael Alley, 2013) ghép tiêu đề dạng một câu khẳng định trọn vẹn với bằng chứng trực quan và nguồn số liệu ở chân slide thay vì rừng gạch đầu dòng.')],
  [t('Failure Path', 'Failure Path (Đường lỗi sống)'), t('Deliberately triggering a rejection or fault during a live demo (409 conflict, 403 unauthorized curl, no-answer refusal, AI fallback) to prove real backend enforcement.', 'Chủ động kích hoạt một ca từ chối hoặc lỗi ngay trong buổi demo sống (409 trùng lịch, curl 403 trái phép, từ chối no-answer, fallback khi tắt AI) để chứng minh hệ thống xử lý thật.')],
  ['30-Second Plan B', t('Pre-rehearsed recovery rule: spend at most 30 seconds diagnosing a live demo glitch before switching seamlessly to a timestamped offline backup video.', 'Quy tắc cứu nguy định sẵn: dành tối đa 30 giây xử lý trục trặc demo trực tiếp trước khi chuyển mượt sang video dự phòng offline đã chia chương.')],
  [t('Run-Sheet', 'Run-Sheet (Bảng phân giờ kịch bản)'), t('Minute-by-minute schedule mapping each slide, transition sentence, and demo step to exact timestamps so you never run out of time before the live demo.', 'Bảng phân bổ thời gian theo từng phút gắn mỗi slide, câu chuyển và bước demo vào mốc giờ cụ thể để không bao giờ hết giờ trước khi kịp demo.')]
], en)}

${tomTat([
  t('Apply Assertion–Evidence inside your template: 1-sentence claim headline + redrawn visual evidence + source/sample-size footer; start Live Demo by minute 5:15.', 'Áp dụng Khẳng định – Bằng chứng ngay trong khung mẫu: tiêu đề một câu khẳng định + bằng chứng trực quan vẽ sắc nét + chân slide ghi nguồn/cỡ mẫu; vào Demo chậm nhất ở phút 5:15.'),
  t('Always script at least ONE live failure path per workflow (409 double-booking, QR replay, 403 curl bypass, RAG no-answer, AI gateway fallback) on a clean tagged build.', 'Luôn đưa ít nhất MỘT đường lỗi sống vào mỗi luồng demo (409 đặt trùng, quét lại QR, curl 403 vượt UI, RAG no-answer, fallback khi tắt AI) trên bản build đã tag sạch.'),
  t('Live demos fail even for Microsoft and Apple — bring a tested personal hotspot, 1-command DB reset, local IoT simulator, and an offline Plan-B video you can switch to within 30 seconds.', 'Demo trực tiếp vẫn hỏng ngay cả với Microsoft hay Apple — luôn chuẩn bị sẵn hotspot cá nhân đã test, lệnh 1 bước reset DB, simulator cục bộ và video Plan B offline chuyển trong 30 giây.'),
  t('Protect stage hygiene: Do Not Disturb ON, dedicated demo browser profiles, zero <code>.env</code> tabs open, and both PPTX + PDF verified on a second machine.', 'Giữ vệ sinh sân khấu: bật Không làm phiền, profile trình duyệt demo riêng, đóng sạch tab <code>.env</code> và kiểm cả bản PPTX lẫn PDF trên máy khác.')
], en)}
<p>${t('Cross-references: ', 'Đọc thêm: ')}${ac('software-development-project', 'swp391-7-2-report-presentation', t('SWP391 7.2 — Final Presentation, slide by slide', 'SWP391 7.2 — Hướng dẫn từng slide Final Presentation'))} · ${ac('software-development-project', 'swp391-7-3-presentation-template-demo-qa', t('SWP391 7.3 — Filling Template7 & the 15-minute script', 'SWP391 7.3 — Điền Template7 & kịch bản 15 phút'))} · ${cs('tieng-anh-ky-thuat-di-lam', 'tak-6-2-demo', t('Technical English 6.2 — Demo script & narration', 'Technical English 6.2 — Kịch bản & lời dẫn demo'))} · ${lf(t('LabFlow AI defense preparation', 'Chuẩn bị bảo vệ — LabFlow AI'))}. ${t('Next: ', 'Bài tiếp: ')}${dm('dm5-11-3-hoi-dong-5-vai', t('11.3 — Panel Questions by Hat: One Person Answering All Five Roles', '11.3 — Hội đồng hỏi theo từng vai — một người trả lời cả năm vai'))}.</p>
`);
};

export default {
  title: '11.2 — Defense Slides & Live Demo Script (with a 30-Second Plan B)|||11.2 — Slide & kịch bản demo (kế hoạch B khi demo hỏng)',
  slug: 'dm5-11-2-slide-demo-plan-b',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Thiết kế slide theo nguyên lý Khẳng định – Bằng chứng (Assertion–Evidence, Michael Alley 2013), bảng bấm giờ 15 phút cho một người, kịch bản demo có đường lỗi sống (409, QR dùng lại, 403 curl, RAG no-answer, AI fallback) và giao thức Kế hoạch B 30 giây từ bài học COMDEX 1998 & WWDC 2010.',
  content: L112(true) + L112(false),
};
