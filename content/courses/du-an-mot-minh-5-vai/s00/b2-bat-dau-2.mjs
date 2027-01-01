/**
 * 0.2 — Bắt đầu tại đây (2/2): Cách học, lịch 10+10 tuần, "đội mũ", luật trung thực, luật tự code tay & AI làm mentor (dm5-0-2-bat-dau-2).
 * Nguồn đã kiểm: Perry et al. (Stanford University, 2022 / ACM CCS 2023) "Do Users Write More Insecure Code with AI Assistants?";
 * Daniel Kahneman (2011) "Thinking, Fast and Slow" (thiên kiến sở hữu / endowment effect); quy định liêm chính học thuật SWP391.
 */
import { bang, cl, note, phongVan, thuatNgu, tomTat, giai, ac, cs, ng, vo, dm, lf, mu, viecLabflow, apDung } from '../_chung.mjs';

const L02 = (en) => {
  const t = (a, b) => (en ? a : b);
  return vo(en, 'Section 0 · Lesson 0.2', 'Mục 0 · Bài 0.2', `
<h2>${t('0.2 — Start here (2/2): How to study, wearing 5 hats, honesty rules &amp; AI as mentor', '0.2 — Bắt đầu tại đây (2/2): Cách học, "đội mũ", luật trung thực &amp; AI làm mentor')}</h2>
<p class="lead">${t(
    'Knowing <em>what</em> a 5-role project looks like is only half the battle. The harder half is surviving 10 weeks of SWP391 (and 10 more weeks of SEP490) without burning out, without lying to yourself about quality, and without letting AI turn you into a copy-paste operator who freezes in front of the defense panel. This lesson gives you the exact operating rules: your 10+10 week study rhythm, the mechanics of wearing hats, the academic honesty rule, the 100% hand-coded rule, and how to turn AI into a strict mentor instead of a crutch.',
    'Biết một dự án 5 vai trông thế nào mới chỉ là nửa chặng đường. Nửa khó hơn là đi trọn 10 tuần SWP391 (rồi 10 tuần SEP490 tiếp theo) mà không kiệt sức, không tự lừa mình về chất lượng, và không để AI biến bạn thành thợ copy-paste đứng hình trước hội đồng bảo vệ. Bài này đưa ra bộ luật vận hành cụ thể: nhịp học 10+10 tuần, cơ chế "đội mũ", luật trung thực học thuật, luật tự code tay 100%, và cách biến AI thành mentor khó tính thay vì chiếc nạng.')}</p>

<h3>${t('Everyday picture: why a chef should not grade their own dish while still sweating over the stove', 'Liên tưởng đời thường: vì sao đầu bếp không nên tự chấm điểm món ăn khi đang đứng cạnh bếp lửa')}</h3>
<p>${t(
    'When you spend two hours cooking a pot of soup, you become emotionally attached to the work you put in and stop noticing flaws in your own creation — a classic case of <strong>author / ownership bias</strong> (related to the endowment effect discussed in Daniel Kahneman\'s <em>Thinking, Fast and Slow</em>, 2011). If you taste it straight off the stove, you easily forgive the extra salt. A restaurant solves this by letting a second person taste it cold at the pass. When you build LabFlow alone, there is no second human at the pass — so you must manufacture separation deliberately through <strong>hat-switching</strong>, cooling-off intervals, objective checklists, and an adversarial AI reviewer.',
    'Khi bạn đứng ninh một nồi súp suốt hai tiếng, bạn dễ nảy sinh cảm giác gắn bó với công sức mình vừa bỏ ra và không còn nhận ra lỗi của chính món mình nấu — đó là <strong>thiên kiến của tác giả với sản phẩm mình làm (author/ownership bias)</strong> (liên quan tới hiệu ứng sở hữu được nhắc trong sách <em>Thinking, Fast and Slow</em> của Daniel Kahneman, 2011). Nếu nếm ngay lúc vừa tắt bếp, bạn rất dễ bỏ qua việc nó hơi mặn. Nhà hàng giải quyết bằng cách để người thứ hai đứng ở quầy kiểm nếm lại lúc nguội. Khi bạn làm LabFlow một mình, không có người thứ hai ở quầy kiểm — nên bạn buộc phải chủ động tạo ra sự tách biệt bằng cơ chế <strong>đội mũ</strong>, khoảng nghỉ trước khi soát, checklist khách quan và một AI đóng vai phản biện.')}</p>
<div class="callout info">
<h4>${t('Syllabus in use', 'Đề cương đang dùng')}</h4>
<p>${t('We checked the 8 November 2026 snapshot of SWP391 on 2 January 2027. Join the team assigned by your lecturer and get approval for the topic and stack before implementation. Practising all five roles alone helps you understand the handoffs. In class, report who actually did each task.', 'Ngày 02/01/2027, khoá học đối chiếu bản chụp đề cương SWP391 ngày 08/11/2026, sylID 14177, theo Quyết định 377/QĐ-ĐHFPT ngày 04/09/2026. Bạn vào nhóm theo phân công của giảng viên và xin duyệt đề tài, công nghệ trước khi triển khai. Khi tự luyện, bạn có thể lần lượt đóng đủ 5 vai để hiểu cách bàn giao. Trong bài nộp của nhóm, hãy ghi đúng người thực hiện từng việc.')}</p>
${bang(
  [t('Assessment', 'Lần chấm'), t('Weight', 'Tỷ trọng'), t('Time per team', 'Thời gian mỗi nhóm'), t('What to show', 'Nội dung cần trình bày')],
  [
    [t('Milestone 1 · Week 3', 'Mốc 1 · Tuần 3'), '15 %', t('20 min', '20 phút'), t('SRS of at least 15 pages with at least 12 user stories, validated with AI and an expert (30 %). ERD with at least 8 entities, valid state diagram, clear architecture and consistent UI (50 %). At least 6 AI logs and 4 weekly reports with evidence (20 %).', 'SRS ít nhất 15 trang, ít nhất 12 user story, có kiểm chứng với AI và chuyên gia (30 %). ERD ít nhất 8 thực thể, sơ đồ trạng thái hợp lệ, kiến trúc rõ ràng và giao diện nhất quán (50 %). Ít nhất 6 nhật ký AI và 4 báo cáo tuần có minh chứng (20 %).')],
    [t('Milestone 2 · Week 8', 'Mốc 2 · Tuần 8'), '20 %', t('20 min', '20 phút'), t('Working workflows 0, 1 and 2 with the main path and at least 2 exception paths (50 %). Multiple layers, full CRUD classes, at least 10 normalized tables with primary and foreign keys (30 %). At least 8 commits per member and 6 AI debugging logs (20 %).', 'Workflow 0, 1 và 2 chạy được, có luồng chính và ít nhất 2 nhánh lỗi (50 %). Mã chia nhiều tầng, đủ lớp CRUD, CSDL chuẩn hoá có ít nhất 10 bảng với đầy đủ khoá chính và khoá ngoại (30 %). Ít nhất 8 commit mỗi thành viên và 6 nhật ký AI gỡ lỗi (20 %).')],
    [t('Milestone 3 · Week 10', 'Mốc 3 · Tuần 10'), '25 %', t('20 min', '20 phút'), t('For the top level, integrate data setup, the main flow with at least 2 exceptions and the dashboard (50 %). Cover the system with at least 25 AI-assisted and manual test cases, at least 80 % passing (30 %). Bring 3 milestone reports, slides and 10 AI logs, with every member present (20 %).', 'Để đạt mức cao nhất, demo liền mạch 3 luồng tạo dữ liệu, nghiệp vụ chính có ít nhất 2 nhánh lỗi và bảng điều khiển (50 %). Kiểm thử bao phủ hệ thống với ít nhất 25 ca do người và AI cùng hỗ trợ thiết kế, từ 80 % đạt (30 %). Có 3 báo cáo mốc, slide, đủ 10 nhật ký AI và đủ thành viên (20 %).')],
    [t('Final presentation', 'Bảo vệ'), '40 %', t('60 min', '60 phút'), t('At least 2 lecturers grade independently. The board averages their scores. Minimum 4/10. Requirements 20 %, design 20 %, implementation 40 %, AI use and professionalism 20 %.', 'Ít nhất 2 giảng viên chấm độc lập, lấy điểm trung bình. Điểm sàn 4/10. Phân tích yêu cầu 20 %, thiết kế 20 %, triển khai 40 %, sử dụng AI và tác phong chuyên nghiệp 20 %.')]
  ]
)}
<p>${t('To qualify for the final, reach an ongoing average of at least 5/10 and complete data setup and the core functions. Use AI responsibly. Each member needs an active contribution score of at least 80 % based on peer review, task tracking and code contributions. Cheating means failure without a resit.', 'Để đủ điều kiện dự bảo vệ, bạn cần đạt điểm trung bình quá trình từ 5/10 và hoàn thành 2 luồng chính là khởi tạo dữ liệu và các chức năng cốt lõi. Hãy dùng AI có trách nhiệm. Mỗi thành viên cần đạt ít nhất 80 % điểm đóng góp tích cực dựa trên đánh giá đồng đẳng, theo dõi công việc và đóng góp mã. Gian lận dẫn đến trượt môn và mất quyền thi lại.')}</p>
<p>${t('The syllabus says “Assessment 1 (Week3)Milestone 1: Requirement Analysis &amp; Design” and “Process (20%): ≥6 AI logs and 4 weekly reports with evidence.” Ask your lecturer how to submit the 4 weekly reports in Week 3.', 'Ở mốc 1, đề cương ghi nguyên văn “Assessment 1 (Week3)Milestone 1: Requirement Analysis &amp; Design” và “Process (20%): ≥6 AI logs and 4 weekly reports with evidence.” Bạn hãy hỏi giảng viên cách nộp 4 báo cáo tuần ở mốc tuần 3.')}</p>
<p>${t('At the first meeting, ask which syllabus your class follows, whether it still uses LOC and what AI log format to use. For an older rubric, see the optional section in ', 'Buổi đầu, hãy hỏi lớp mình chấm theo bản nào, có dùng LOC không và mẫu nhật ký AI ra sao. Nếu lớp dùng bản cũ, bạn có thể mở phần thu gọn ở ')}${dm('dm5-2-1-charter-pham-vi', t('Lesson 2.1', 'Bài 2.1'))}.</p>
</div>

<h3>${t('1. The 10+10 week rhythm: study this course IN PARALLEL with building LabFlow', '1. Nhịp 10+10 tuần: học khoá này SONG SONG với lúc làm LabFlow')}</h3>
<p>${t('Use Weeks 1–10 for SWP391 and enter your class dates. Ask your lecturer for the presentation date. Dates in sample records are examples.', 'Với SWP391, bạn lập kế hoạch từ Tuần 1 đến Tuần 10 rồi điền ngày của lớp bạn. Hãy hỏi giảng viên ngày bảo vệ. Ngày trong các hồ sơ mẫu chỉ là ngày ví dụ.')}</p>
<p>${t(
    'Do <strong>not</strong> binge-read all 12 chapters before opening your IDE, and do <strong>not</strong> skip straight to coding without reading the chapter for the current phase. The LabFlow timeline (see ',
    'Đừng đọc ngấu nghiến hết cả 12 chương rồi mới mở IDE, và cũng đừng nhảy thẳng vào code mà bỏ qua chương của giai đoạn hiện tại. Lộ trình LabFlow (xem ')}${lf(t('20-week roadmap', 'Lộ trình 20 tuần'))}${t(
    ') runs in two main blocks: <strong>Weeks 1–10 followed by the scheduled defense = SWP391 (LabFlow Core v1)</strong> and <strong>Weeks 11–20 = SEP490 (LabFlow v2: IoT + RAG + full Report 1–7)</strong>. Each week follows a sustainable <strong>6 + 1 rhythm</strong>: 6 working days + Day 7 (Sunday) strictly reserved for review, Weekly Report, and rest — never compensate for delays by pulling two all-nighters in a row.',
    ') chạy theo hai khối chính: <strong>Tuần 1–10 rồi bảo vệ theo lịch lớp = SWP391 (LabFlow Core v1)</strong> và <strong>Tuần 11–20 = SEP490 (LabFlow v2: IoT + RAG + trọn bộ Report 1–7)</strong>. Mỗi tuần đi theo nhịp bền vững <strong>6 + 1</strong>: 6 ngày làm + Ngày 7 (Chủ nhật) dành riêng cho review, Weekly Report và nghỉ ngơi — tuyệt đối không bù tiến độ bằng cách thức trắng hai đêm liên tiếp.')}</p>

${bang(
  [t('Phase &amp; Weeks', 'Giai đoạn &amp; Tuần'), t('Study these chapters', 'Học các chương này'), t('What you ship on LabFlow', 'Thứ bạn bàn giao trên LabFlow'), t('Gate / Check', 'Cổng kiểm')],
  [
    [t('<strong>Prep / Weeks 1–2</strong> (Foundation)', '<strong>Chuẩn bị / Tuần 1–2</strong> (Nền tảng)'), t('Section 0 + Ch 1 + Ch 2 + Ch 5 (5.1–5.2)', 'Mục 0 + Ch 1 + Ch 2 + Ch 5 (5.1–5.2)'), t('W1: CT Work LF #2 setup, 5 hats RACI, Project Charter, RAID, PT26 Tracking, topic and stack approval. W2: domain model, SRS v0.1, ERD v0.1, state diagram and UI (plus practice drafts of SEP490 Report 1–2)', 'T1: Dựng CT Work LF #2, RACI 5 mũ, Điều lệ dự án, RAID, PT26 Tracking, xin duyệt đề tài và công nghệ. T2: domain model, SRS v0.1, ERD v0.1, sơ đồ trạng thái và UI (kèm nháp luyện khung Report 1–2 SEP490)'), t('<strong>G0 Design</strong> (W2: review the design)', '<strong>G0 Design</strong> (T2: rà thiết kế)')],
    [t('<strong>Week 3</strong> (Iteration 1)', '<strong>Tuần 3</strong> (Iteration 1)'), t('Ch 3 + Ch 4 + Ch 5', 'Ch 3 + Ch 4 + Ch 5'), t('SRS and design, 6 or more AI logs and weekly reports with evidence. Walk through the prototype with your lecturer.', 'Chốt SRS, thiết kế, ít nhất 6 nhật ký AI và báo cáo tuần có minh chứng. Trình bày bản mẫu với giảng viên.'), t('<strong>SWP-M1 (15%)</strong> (W3) · Git tag <code>iter1</code>', '<strong>SWP-M1 (15%)</strong> (T3) · Git tag <code>iter1</code>')],
    [t('<strong>Weeks 4–8</strong> (Iteration 2)', '<strong>Tuần 4–8</strong> (Iteration 2)'), t('Ch 6 + Ch 7 + Ch 8 + Ch 9 (9.1–9.5)', 'Ch 6 + Ch 7 + Ch 8 + Ch 9 (9.1–9.5)'), t('WF0 authentication + WF1 master data + WF2 core transactions (booking, waitlist, QR, loan, maintenance), System Test Round 1 (Template3), Unit &amp; Integration tests, 2 or more exception paths, at least 10 tables, 8 or more commits per member and at least 6 AI debugging logs', 'WF0 xác thực + WF1 danh mục + WF2 giao dịch lõi (đặt lab, waitlist, QR, mượn/trả, bảo trì), System Test vòng 1 (Template3), Unit &amp; Integration test, ít nhất 2 nhánh lỗi, 10 bảng trở lên, ít nhất 8 commit mỗi người và 6 nhật ký AI gỡ lỗi trở lên'), t('<strong>G1 Booking core</strong> (W5) · <strong>SWP-M2 (20%)</strong> (W8) · tag <code>iter2</code>', '<strong>G1 Booking core</strong> (T5) · <strong>SWP-M2 (20%)</strong> (T8) · tag <code>iter2</code>')],
    [t('<strong>Weeks 9–10</strong> (Iteration 3 &amp; SWP Defense)', '<strong>Tuần 9–10</strong> (Iteration 3 &amp; Bảo vệ SWP)'), t('Ch 9 (9.6) + Ch 10 + Ch 11 + Ch 12', 'Ch 9 (9.6) + Ch 10 + Ch 11 + Ch 12'), t('Integrate WF3 with WF1 and WF2 before freezing the code, OWASP check, System Test 3 rounds (Template3), UAT, Final Release Document (<code>FRD22</code>) + Package, Slides (Template7), 3 rehearsals, 25 or more cases with at least 80 % passing and 10 AI logs', 'Nối WF3 với WF1 và WF2 trước khi khoá mã, soát OWASP, System Test 3 vòng (Template3), UAT, Final Release Document (<code>FRD22</code>) + Package, Slide (Template7), 3 lần tổng duyệt, ít nhất 25 ca kiểm thử với từ 80 % đạt và 10 nhật ký AI'), t('<strong>SWP-M3 (25%)</strong> (W10) · <strong>SWP-Final (40%)</strong> (class schedule)', '<strong>SWP-M3 (25%)</strong> (T10) · <strong>SWP-Final (40%)</strong> (lịch lớp)')],
    [t('<strong>Weeks 11–20</strong> (SEP490 v2)', '<strong>Tuần 11–20</strong> (SEP490 v2)'), t('Re-run Ch 3, 4, 5, 9, 10, 11 on v2 cycles A/B/C', 'Chạy lại Ch 3, 4, 5, 9, 10, 11 theo 3 vòng A/B/C'), t('IoT metering, RAG + safety gating, full formal SEP490 <strong>Report 1–7</strong> (Report 6 in W19, Report 7 in W20) + RTM + Packages v1/v2/v3/Final', 'Đo điện IoT, RAG + cổng an toàn, trọn bộ hồ sơ chính thức SEP490 <strong>Report 1–7</strong> (Report 6 ở T19, Report 7 ở T20) + RTM + Package v1/v2/v3/Final'), t('<strong>SEP-M4 → M5 → M6</strong> · tag <code>v2.0-sep490-reference</code>', '<strong>SEP-M4 → M5 → M6</strong> · tag <code>v2.0-sep490-reference</code>')]
  ]
)}
${note(t(
    "Use the templates your lecturer supplies. The sample files PT26, Template1–7 and FRD22 illustrate how to organise a project. The Report 1–7 sequence and the following 10 weeks of SEP490 are a separate practice plan.",
    "Bạn dùng mẫu giảng viên phát cho lớp. Các tệp PT26, Template1–7 và FRD22 minh hoạ cách sắp xếp hồ sơ. Bộ Report 1–7 và lịch 10 tuần SEP490 tiếp theo là kế hoạch luyện tập riêng."))}

<h3>${t('2. How "wearing hats" works in practice (without feeling silly)', '2. Cơ chế "đội mũ" ngoài đời thật (làm sao để không cảm thấy gượng)')}</h3>
<p>${t(
    'Wearing a hat is not role-playing theatre where you talk to yourself in five voices. It is a <strong>cognitive mode switch</strong> enforced by time, browser profile, and checklist. Whenever you sit down for a 90-minute block, you declare <em>which single hat</em> is on your head:',
    'Đội mũ không phải diễn kịch tự nói chuyện với mình bằng năm giọng khác nhau. Nó là <strong>công tắc chuyển chế độ tư duy</strong> được giữ chặt bằng khung giờ, hồ sơ trình duyệt và checklist. Mỗi khi ngồi vào một phiên 90 phút, bạn chốt rõ <em>duy nhất một chiếc mũ</em> đang đội trên đầu:')}</p>
<ul>
<li>${mu('C1', en)} ${t('<strong>Mode:</strong> Guard the schedule, scope, RAID risks, DoD, and Weekly Report. Ask: <em>"Are we on track for the next gate? What must be cut if we are behind?"</em>', '<strong>Chế độ:</strong> Canh tiến độ, phạm vi, rủi ro RAID, DoD và Weekly Report. Hỏi: <em>"Có kịp cổng tiếp theo không? Trễ thì cắt gì?"</em>')}</li>
<li>${mu('C2', en)} ${t('<strong>Mode:</strong> Guard user needs and clarity. Ask: <em>"Is every edge case written as a Business Rule (BR-xx)? Are there vague words like fast or easy?"</em>', '<strong>Chế độ:</strong> Canh nhu cầu người dùng và sự rõ ràng. Hỏi: <em>"Mọi trường hợp biên đã thành Business Rule (BR-xx) chưa? Có từ mơ hồ như nhanh hay dễ dùng không?"</em>')}</li>
<li>${mu('C3', en)} ${t('<strong>Mode:</strong> Guard data integrity, API contract, security, and concurrency. Ask: <em>"What happens if two users hit this endpoint at the same millisecond?"</em>', '<strong>Chế độ:</strong> Canh toàn vẹn dữ liệu, hợp đồng API, bảo mật và đồng thời. Hỏi: <em>"Hai người bấm cùng một mili-giây thì DB có chặn nổi không?"</em>')}</li>
<li>${mu('C4', en)} ${t('<strong>Mode:</strong> Guard usability, validation, loading/empty/error states, and contract match. Ask: <em>"What does the student see when the backend returns 409 Conflict?"</em>', '<strong>Chế độ:</strong> Canh trải nghiệm, validate, trạng thái đang tải/rỗng/lỗi và khớp hợp đồng. Hỏi: <em>"Backend trả 409 Conflict thì sinh viên thấy gì trên màn hình?"</em>')}</li>
<li>${mu('C5', en)} ${t('<strong>Mode:</strong> Try to <strong>break</strong> what C3 and C4 just built. Ask: <em>"Can I bypass this button via curl? What if I submit spaces, 500 chars, or a stale QR?"</em>', '<strong>Chế độ:</strong> Cố tình <strong>phá</strong> thứ C3 và C4 vừa làm. Hỏi: <em>"Gọi thẳng API bằng curl có vượt quyền được không? Nhập toàn dấu cách, 500 ký tự, hay mã QR đã dùng thì sao?"</em>')}</li>
</ul>
<p>${t(
    '<strong>The golden cooling-off rule:</strong> Never switch directly from writing code (C3/C4) to signing off QA (C5) in the same minute. Leave at least a 1-hour gap for small edits or wait overnight for risky work (sleep on it, or switch to another task) before reviewing your own PR or running your own test cases. Chapter 1 (',
    '<strong>Luật vàng khoảng nghỉ:</strong> Đừng bao giờ vừa gõ xong code (C3/C4) là giây sau tự bấm duyệt QA (C5). Hãy cách ra ít nhất 1 giờ cho việc nhỏ, qua đêm cho việc rủi ro (để qua đêm, hoặc chuyển sang việc khác) rồi mới tự review PR hay chạy test case. Chương 1 (')}${dm('dm5-1-5-doi-mu', t('Lesson 1.5 — Hat-switching &amp; separation of duties', 'Bài 1.5 — Luật đổi mũ &amp; tách quyền'))}${t(') drills this technique in full.', ') sẽ rèn kỹ kỹ thuật này.')}</p>

<h3>${t('3. The academic honesty rule: transparent "1 person, 5 roles"', '3. Luật trung thực học thuật: công khai "1 người đóng 5 vai"')}</h3>
<p>${t(
    'Read SWP391\'s ethics rules in ',
    'Hãy đọc kỹ quy định liêm chính của SWP391 tại ')}${ac('software-development-project', 'swp391-7-1-teamwork-ethics', t('SWP391 7.1 — Teamwork, ethics &amp; AI', 'SWP391 7.1 — Làm việc nhóm, liêm chính &amp; AI'))}${t(
    '. When you practice solo on CT Work you play five roles from ONE account (role mode: pick C1–C5 in the project header, every change records the role). Four non-negotiable honesty rules protect your reputation and your grade:',
    '. Khi bạn tự luyện một mình trên CT Work, bạn đóng năm vai bằng MỘT tài khoản (chế độ đóng vai: chọn C1–C5 trên thanh tiêu đề dự án, mọi thay đổi ghi lại vai). Bốn luật trung thực bất di bất dịch sau bảo vệ uy tín và điểm số của bạn:')}</p>
<ol>
<li>${t('<strong>Declare solo status everywhere:</strong> The CT Work project banner and description, your Weekly Report cover, and your presentation intro all state clearly: <em>"Solo project practicing 5 enterprise roles (C1–C5)."</em> Never imply that five different students wrote the code — CT Work exports already write <em>"Your name (role C3 · BE)"</em>, never five names.', '<strong>Công khai trạng thái làm một mình ở mọi nơi:</strong> Dải thông báo và mô tả dự án CT Work, trang bìa Weekly Report và slide mở đầu đều ghi rõ: <em>"Dự án cá nhân luyện đủ 5 vai doanh nghiệp (C1–C5)."</em> Không bao giờ để người đọc hiểu nhầm có năm sinh viên khác nhau code — bản xuất của CT Work đã tự ghi <em>"Tên bạn (vai C3 · BE)"</em>, không bao giờ thành năm cái tên.')}</li>
<li>${t('<strong>One real Git identity:</strong> On GitHub, commit under <em>your own real Git identity</em>. Never forge four fake Git emails to fake a team contribution chart. Distinguish roles via branch/commit tags and CT Work cards, not fake people.', '<strong>Một danh tính Git thật duy nhất:</strong> Trên GitHub, commit bằng <em>chính danh tính Git thật của bạn</em>. Không bao giờ tạo bốn email Git giả để làm đẹp biểu đồ đóng góp nhóm. Phân biệt vai bằng tên nhánh/nhãn thẻ trên CT Work, không dùng người giả.')}</li>
<li>${t('<strong>Zero copy-paste from sample teams:</strong> When reading SEP490 reference templates (from past teams), copy ONLY the <em>document structure</em> (headings, columns, conventions). Never leave another team\'s project name, screenshots, or fake numbers inside your files — and disclose any inherited prototype cleanly when moving into a real SEP490 team.', '<strong>Tuyệt đối không chép bài nhóm mẫu:</strong> Khi đọc bộ mẫu tham khảo SEP490 của nhóm khác, CHỈ học <em>khung cấu trúc</em> (đề mục, tên cột, quy ước). Không bao giờ để sót tên dự án, ảnh chụp hay số liệu của họ trong file của mình — và khai báo minh bạch phần nào kế thừa từ bản thử nghiệm cá nhân khi vào nhóm SEP490 thật.')}</li>
<li>${t('<strong>Honest worklog conservation (no multiplying hours × 5):</strong> Because every work log carries the role you act in (C1–C5), remember those hours are only a <em>partition</em> of your real working time (e.g., 3 real hours = 0.5h C2 + 2.0h C3 + 0.5h C5 — NEVER 3h logged on each hat). The sum of logged hours across all 5 hats must always be <strong>≤ your actual hours worked</strong>, and your Weekly Report / Project Tracking must report effort transparently as <strong>one person</strong>.', '<strong>Luật bảo toàn giờ làm (tuyệt đối không nhân giờ lên 5 lần):</strong> Mỗi lần ghi giờ (log work) mang vai bạn đang đóng (C1–C5), nên giờ của từng mũ chỉ là <em>phần chia</em> từ quỹ giờ thật của bạn (vd 3 giờ làm thật = 0,5 giờ C2 + 2 giờ C3 + 0,5 giờ C5 — KHÔNG bao giờ log mỗi mũ 3 giờ). Tổng giờ log của 5 mũ luôn phải <strong>≤ số giờ làm thật</strong>, và Weekly Report / Project Tracking phải ghi rõ công sức của <strong>một người</strong>.')}</li>
</ol>

<h3>${t('4. The LabFlow practice rule for hand-written code &amp; using AI as a strict mentor (not a ghostwriter)', '4. Quy ước tự viết mã khi luyện LabFlow &amp; dùng AI làm mentor khó tính (không làm hộ)')}</h3>
<p>${t(
    'This is the hardest rule to keep when deadlines press — and the single rule that decides whether you become an engineer who gets hired or someone replaced by an autocomplete tool. Every line of LabFlow production code is <strong>typed by your own hands</strong>. You must be able to explain every annotation, SQL constraint, and React hook — and modify any screen live during a practice session.',
    'Đây là luật khó giữ nhất khi sát hạn nộp — và là luật duy nhất quyết định bạn trở thành kỹ sư được tuyển dụng hay người bị công cụ gợi ý code thay thế. Mọi dòng code thật của LabFlow đều do <strong>chính tay bạn gõ</strong>. Bạn phải giải thích được từng annotation, từng ràng buộc SQL, từng React hook — và tự sửa nhỏ trực tiếp một màn hình trong buổi tập bảo vệ.')}</p>

${bang(
  [t('Situation', 'Tình huống'), t('✅ AI as Mentor / Devil\'s Advocate (ALLOWED)', '✅ AI làm Mentor / Phản biện (ĐƯỢC PHÉP)'), t('⛔ AI as Ghostwriter (FORBIDDEN)', '⛔ AI làm hộ (BỊ CẤM)')],
  [
    [t('Stuck on a Spring / React concept', 'Bí một khái niệm Spring / React'), t('Ask AI to explain the mechanism with a 10-line analogy on a <em>different</em> domain (e.g. library books), then write LabFlow code yourself.', 'Nhờ AI giải thích cơ chế kèm ví dụ 10 dòng trên miền <em>khác</em> (vd thư viện sách), rồi tự gõ code LabFlow.'), t('"Write ReservationService.java and ReservationController.java for my LabFlow project."', '"Viết giúp tôi ReservationService.java và ReservationController.java cho LabFlow."')],
    [t('Writing SRS / SDS / Reports', 'Viết SRS / SDS / Báo cáo'), t('Draft in your own words first; ask AI to review against the checklist, find ambiguities, and polish academic English without inventing facts.', 'Tự viết nháp bằng lời mình trước; nhờ AI soát theo checklist, bắt chỗ mơ hồ và sửa ngữ pháp tiếng Anh học thuật mà không bịa thêm số liệu.'), t('"Generate the full Report 3 SRS for LabFlow from scratch."', '"Sinh trọn bộ Report 3 SRS cho LabFlow từ đầu."')],
    [t('Debugging an error', 'Gỡ một lỗi đang chạy'), t('Paste the stack trace + your hypothesis ("I think X causes Y because…"); ask AI to guide you to the root cause.', 'Dán stack trace + giả thuyết của bạn ("mình đoán X gây ra Y vì…"); nhờ AI dẫn tới nguyên nhân gốc.'), t('Paste a broken file and say "Fix it and return the full file."', 'Dán cả file lỗi rồi bảo "Sửa xong trả lại toàn bộ file."')],
    [t('Reviewing a PR / Test cases', 'Review PR / Test case'), t('Put on the QA hat and ask AI: "Attack this diff like a harsh senior — list 5 edge cases or security flaws I missed."', 'Đội mũ QA và hỏi AI: "Phản biện diff này như senior khó tính — chỉ ra 5 ca biên hoặc lỗ hổng bảo mật tôi bỏ sót."'), t('Accepting AI\'s green thumbs-up without testing the edge cases yourself.', 'Tin lời khen "code ổn rồi" của AI mà không tự chạy test các ca biên.')]
  ]
)}

<p>${t("Record each AI exchange when you check the answer. On SWP391, AI can support analysis, design, coding, debugging and testing. Follow the class policy and document what you actually used.", "Ghi từng lần trao đổi với AI ngay khi kiểm tra câu trả lời. Trong SWP391, bạn có thể dùng AI để hỗ trợ phân tích, thiết kế, lập trình, gỡ lỗi và kiểm thử. Hãy theo hướng dẫn của lớp và ghi đúng những gì bạn đã dùng.")}</p>
<p>${dm("dm5-3-2-nhip-tuan-weekly-report", t("Lesson 3.2 — AI log example", "Bài 3.2 — Mẫu nhật ký AI"))}</p>

<h3>🕵️ ${t('The attacker\'s / empirical angle: the "confident insecure code" trap', 'Góc bảo mật &amp; nghiên cứu thật: cái bẫy "code kém an toàn nhưng lại quá tự tin"')}</h3>
<p>${t(
    'Why is copying AI-generated code dangerous even if the feature seems to work? A landmark study by researchers at Stanford University (Perry et al., <em>"Do Users Write More Insecure Code with AI Assistants?"</em>, ACM CCS 2023) tested developers on security-sensitive programming tasks with and without an AI assistant. Participants with AI access wrote <strong>significantly less secure code</strong> — yet were <strong>more likely to believe their code was secure</strong> than those coding without AI. In LabFlow, an AI snippet might happily write <code>if (!repo.existsOverlap(...)) repo.save(...)</code> (vulnerable to double-booking race conditions) or forget ownership checks on <code>POST /reservations/{id}/cancel</code> (IDOR vulnerability allowing Student A to cancel Student B\'s booking). Only when you write the logic yourself and test it under the C5 QA hat do you actually own the security of your app.',
    'Vì sao chép code AI nguy hiểm ngay cả khi tính năng nhìn có vẻ chạy được? Một nghiên cứu nổi tiếng của nhóm nhà khoa học Đại học Stanford (Perry et al., <em>"Do Users Write More Insecure Code with AI Assistants?"</em>, hội nghị ACM CCS 2023) thử nghiệm lập trình viên trên các bài toán nhạy cảm bảo mật khi có và không có trợ lý AI. Nhóm dùng AI tạo ra <strong>mã kém an toàn hơn đáng kể</strong> — nhưng lại <strong>tin chắc mã mình an toàn hơn</strong> so với nhóm tự viết. Trong LabFlow, một đoạn AI sinh sẵn rất dễ viết <code>if (!repo.existsOverlap(...)) repo.save(...)</code> (dính lỗi tranh chấp đặt trùng) hoặc quên kiểm quyền sở hữu ở <code>POST /reservations/{id}/cancel</code> (lỗ hổng IDOR để Sinh viên A huỷ lịch của Sinh viên B). Chỉ khi bạn tự gõ logic và tự tấn công nó dưới mũ QA C5, bạn mới thật sự làm chủ an ninh của ứng dụng.')}</p>

<h3>📋 ${t('Fillable Kit: 4 Mentor Prompt Templates + Weekly Study Block', 'Bộ mẫu điền được: 4 câu lệnh hỏi AI Mentor + Khung giờ tuần')}</h3>
<p>${t('Copy these four prompts into your CT Work notes and fill in the brackets every time you talk to your AI mentor:', 'Chép bốn mẫu câu lệnh sau vào ghi chú CT Work và điền vào phần trong ngoặc vuông mỗi khi hỏi AI mentor:')}</p>
<pre><code>${t(`1. [EXPLAIN, DO NOT CODE]
   "I am working on [LF-xx] wearing hat [C3 Dev BE]. Explain how [concept] works
    using a short example on a DIFFERENT domain (not lab booking). Do NOT write
    my LabFlow code."

2. [DEVIL'S ADVOCATE — BA/SPEC REVIEW]
   "Read my draft Use Case / Business Rules for [Sxx] below. Act as a strict
    SWP391 examiner + QA lead. List every ambiguity, missing unhappy case, or
    contradiction. Ask me 3 hard questions instead of rewriting it for me."

3. [ADVERSARIAL CODE REVIEW]
   "Review this git diff for [LF-xx]. Check ONLY: (a) backend auth/IDOR,
    (b) input validation, (c) concurrency/transaction boundary, (d) error format.
    Point out line numbers and risks; do NOT paste replacement code."

4. [DEFENSE REHEARSAL]
   "Act as an SWP391 defense examiner. Ask me ONE hard question about [topic]
    at a time. Wait for my answer, grade it on clarity + technical accuracy,
    and ask a follow-up probe."`, `1. [GIẢI THÍCH, KHÔNG VIẾT MÃ]
   "Tôi đang làm thẻ [LF-xx] ở vai [C3 Dev BE]. Hãy giải thích [khái niệm] bằng
    ví dụ ngắn ở lĩnh vực khác. Đừng viết mã LabFlow."

2. [PHẢN BIỆN ĐẶC TẢ]
   "Đọc bản nháp ca sử dụng và luật nghiệp vụ của [Sxx]. Với góc nhìn giảng viên
    SWP391 và trưởng nhóm kiểm thử, hãy chỉ ra chỗ mơ hồ, ca lỗi còn thiếu và
    mâu thuẫn. Hỏi tôi 3 câu khó để tôi tự sửa."

3. [RÀ MÃ]
   "Xem phần thay đổi của [LF-xx]. Chỉ kiểm quyền truy cập, dữ liệu nhập,
    xử lý đồng thời, ranh giới giao dịch và dạng lỗi. Chỉ rõ dòng và rủi ro."

4. [TẬP BẢO VỆ]
   "Hãy hỏi từng câu khó về [chủ đề]. Đợi tôi trả lời, nhận xét độ rõ và
    độ chính xác kỹ thuật rồi hỏi sâu hơn."`)}</code></pre>

${bang(
  [t('Day', 'Ngày'), t('Suggested study &amp; build block (aim 4–5h/day for full scope)', 'Khung học &amp; làm gợi ý (nhắm 4–5 giờ/ngày nếu làm trọn phạm vi)'), t('Primary hat', 'Mũ chính')],
  [
    [t('Monday', 'Thứ Hai'), t('Sprint planning / refine Req spec + Business Rules + Q&amp;A check', 'Lập kế hoạch tuần / rà đặc tả Req + Business Rule + kiểm Q&amp;A'), `${mu('C1', en)} ${mu('C2', en)}`],
    [t('Tue – Thu', 'Thứ Ba – Năm'), t('Hand-code vertical slice (DB Flyway → BE API → FE UI), daily 5-min log, open a small PR at end of session and leave it open overnight; do cooling-off self-review the <strong>next morning</strong> before C1 merges into <code>main</code> (never merge unreviewed code)', 'Tự code tay lát cắt dọc (Flyway → API BE → UI FE), daily log 5 phút, mở PR nhỏ cuối buổi và để mở qua đêm nghỉ; <strong>sáng hôm sau</strong> tự review sau khoảng nghỉ rồi C1 mới merge vào <code>main</code> (không merge code chưa review)'), `${mu('C3', en)} ${mu('C4', en)}`],
    [t('Friday', 'Thứ Sáu'), t('Dedicated QA day on merged build: execute test cases (1 happy + ≥ 3 unhappy per screen), attack auth/validation, log Defects', 'Ngày chuyên cho QA trên bản đã merge: chạy test case (1 happy + ≥ 3 unhappy mỗi màn), thử phá phân quyền/validate, ghi Defect'), `${mu('C5', en)}`],
    [t('Saturday', 'Thứ Bảy'), t('Fix Defects (open fix PR → review → merge), update SRS/SDS/RTM to match code, verify Docker clean run', 'Sửa Defect (mở PR sửa → review → merge), cập nhật SRS/SDS/RTM khớp code, kiểm Docker chạy sạch'), `${mu('C3', en)} ${mu('C5', en)}`],
    [t('Sunday', 'Chủ Nhật'), t('Weekly Review &amp; Retro (<strong>45 min total</strong>: ~30 min Weekly Report + Tracking + AI log review, ~15 min solo retro) → REST', 'Review tuần &amp; Retro (<strong>tổng 45 phút</strong>: ~30 phút Weekly Report + Tracking + đối chiếu nhật ký AI, ~15 phút retro cá nhân) → NGHỈ NGƠI'), `${mu('C1', en)}`]
  ]
)}

<h4>${t('Reality-check capacity planner: Real hours/week × Estimated hours/screen (S/M/C)', 'Bảng tính năng lực thật: Giờ thật/tuần × Giờ ước tính/màn (S/M/C)')}</h4>
<p>${t(
    'Be brutally honest before Week 1: coding 2–3 hours/day (~15h/week) is <strong>not enough</strong> for one beginner to hand-code 46 Spring Boot + React screens, tests, and documentation in 7 build weeks. For the full solo 46-screen scope, plan a realistic minimum of <strong>25–35 hours/week</strong>. If your real schedule only allows <strong>15–20 hours/week</strong>, you must <strong>cut P2 screens right in Week 1</strong> (and confirm core P0/P1 scope with your lecturer) instead of discovering the shortfall in Week 7. Fill the table below with your real numbers (the hours/screen figures shown are illustrative starting estimates — recalibrate after Week 2):',
    'Hãy thành thật tuyệt đối ngay trước Tuần 1: mỗi ngày 2–3 giờ (~15 giờ/tuần) <strong>không đủ</strong> để một người mới tự code tay 46 màn hình Spring Boot + React kèm test và hồ sơ trong 7 tuần triển khai. Để đi trọn 46 màn một mình, mức tối thiểu thực tế là <strong>25–35 giờ/tuần</strong>. Nếu quỹ giờ thật của bạn chỉ có <strong>15–20 giờ/tuần</strong>, bạn buộc phải <strong>cắt các màn P2 ngay từ Tuần 1</strong> (và chốt phạm vi lõi P0/P1 với giảng viên) thay vì tới Tuần 7 mới vỡ kế hoạch. Điền bảng dưới đây theo số thật của bạn (số giờ/màn chỉ là ví dụ ước tính ban đầu — đo lại thực tế sau Tuần 2 để chỉnh):')}</p>

${bang(
  [t('Screen complexity (example estimate)', 'Độ phức tạp màn (ước tính ví dụ)'), t('Est. hours / screen (spec + BE + FE + test + docs)', 'Giờ ước tính / màn (spec + BE + FE + test + tài liệu)'), t('Your planned count (weeks 4–10)', 'Số màn bạn dự định làm (tuần 4–10)'), t('Estimated hours needed', 'Tổng giờ cần')],
  [
    [t('<strong>Simple (S)</strong>', '<strong>Simple (S)</strong>'), t('~3–4 h (illustrative)', '~3–4 giờ (ví dụ)'), '___', '___ h'],
    [t('<strong>Medium (M)</strong>', '<strong>Medium (M)</strong>'), t('~6–8 h (illustrative)', '~6–8 giờ (ví dụ)'), '___', '___ h'],
    [t('<strong>Complex (C)</strong>', '<strong>Complex (C)</strong>'), t('~10–14 h (illustrative)', '~10–14 giờ (ví dụ)'), '___', '___ h'],
    [t('<strong>Docs, Weekly, QA cycles &amp; buffer (~20%)</strong>', '<strong>Hồ sơ, Weekly, vòng QA &amp; dự phòng (~20%)</strong>'), t('~4–6 h / week', '~4–6 giờ / tuần'), t('10 weeks', '10 tuần'), '___ h'],
    [t('<strong>Your real capacity</strong> (real h/week × 7 build weeks)', '<strong>Quỹ giờ thật của bạn</strong> (giờ thật/tuần × 7 tuần triển khai)'), t('Real h/week: ___ h/wk', 'Giờ thật/tuần: ___ giờ/tuần'), t('Gap = Capacity − Needed', 'Chênh lệch = Quỹ giờ − Cần'), t('<strong>If &lt; 0 → Cut P2 in Week 1!</strong>', '<strong>Nếu &lt; 0 → Cắt P2 ngay Tuần 1!</strong>')]
  ]
)}

${cl('ok', `<p><strong>${t('Rule against burnout', 'Luật chống kiệt sức')}</strong> — ${t('Keep at most <strong>2 tickets In Progress</strong> at any time. If your baseline weekly budget is below 25h/week, cut P2 scope right in Week 1; if a later exam week drops you under 15–20h, cut remaining P2 items explicitly in CT Work and log the reason — never cut sleep, Sunday rest, or testing.', 'Chỉ mở tối đa <strong>2 thẻ ở trạng thái In Progress</strong> cùng lúc. Nếu quỹ giờ nền dưới 25 giờ/tuần, cắt bớt P2 ngay từ Tuần 1; nếu tuần thi nào tụt xuống dưới 15–20 giờ, chủ động cắt tiếp hạng mục P2 trên CT Work kèm lý do rõ ràng — tuyệt đối không cắt giấc ngủ, ngày nghỉ Chủ nhật hay bước test.')}</p>`)}

${viecLabflow([
  [
    t('Add a section <code>My Solo Operating Rules</code> to your CT Work doc <code>00-Solo-Charter-Notes</code> pasting your customised Weekly Study Block, your filled <strong>Reality-check capacity planner</strong> (real hours/week + P2 cut decision if needed), and your commitment to the 4 honesty rules + 100% hand-coded rule.', 'Thêm mục <code>My Solo Operating Rules</code> vào trang <code>00-Solo-Charter-Notes</code> trên CT Work, điền khung giờ rảnh thật từng ngày trong tuần, <strong>Bảng tính năng lực thật</strong> (giờ thật/tuần + quyết định cắt P2 nếu thiếu giờ) kèm cam kết 4 luật trung thực + luật tự code tay 100%.'),
    t('Every day Mon–Sun has a concrete time window and assigned hat; total weekly capacity is compared against estimated hours; Sunday includes a rest block.', 'Mọi ngày T2–CN đều có khung giờ cụ thể và mũ tương ứng; có đối chiếu quỹ giờ thật với giờ ước tính; Chủ nhật có khoảng nghỉ rõ ràng.')
  ],
  [
    t('Save the 4 Mentor Prompt Templates into CT Work <code>kb</code> (or pinned doc) and test Prompt #4 once with Ask AI (CuongMini) on any topic from LabFlow.', 'Lưu 4 mẫu Mentor Prompt vào mục <code>kb</code> (hoặc trang ghim trong <code>docs</code>) trên CT Work và chạy thử Prompt #4 một lần với Ask AI (CuongMini) trên một chủ đề bất kỳ của LabFlow.'),
    t('You get at least one tough follow-up question from AI and write a 3-sentence answer in your own words.', 'Bạn nhận được ít nhất một câu hỏi vặn từ AI và tự viết câu trả lời 3 câu bằng lời của mình.')
  ]
], en)}

${apDung([
  [t('Multi-vendor E-commerce Marketplace (topic switch)', 'Sàn thương mại điện tử nhiều người bán (đổi đề tài)'), t('Apply the exact capacity table and 6+1 rhythm: if weekly hours are tight, cut P2 features (Seller Flash Sale, Loyalty Points) in Week 1 to protect P0 Buyer Cart → Order → Inventory deduction → Payment; use Prompt #3 (Adversarial Code Review) to catch overselling race conditions on stock decrement and IDOR when Seller A tries to edit Seller B\'s orders.', 'Áp đúng bảng tính quỹ giờ và nhịp 6+1: nếu thiếu giờ, cắt P2 (Flash Sale, Điểm thưởng) ngay Tuần 1 để bảo vệ luồng lõi Giỏ hàng → Đơn hàng → Trừ tồn kho → Thanh toán; dùng Prompt #3 (Review phản biện) để bắt lỗi tranh chấp trừ tồn kho (overselling) và IDOR khi Người bán A sửa đơn của Người bán B.')],
  [t('Real 5-person SEP490 team', 'Đồ án nhóm thật 5 người (SEP490)'), t('Replace the solo cooling-off gap with true peer review (Dev A never approves Dev A\'s PR), keep honest per-member worklogs (never inflate hours), maintain the weekly AI disclosure log (Template5), and protect Sunday for the 45-min Weekly Report + Retro.', 'Thay khoảng nghỉ tự review bằng peer review thật (Dev A không tự duyệt PR của mình), giữ log work trung thực theo từng thành viên (không thổi phồng giờ), duy trì sổ khai báo AI (Template5) và giữ Chủ nhật cho phiên 45 phút Weekly Report + Retro.')],
  [t('Enterprise company (FPT Software, 20–100 person outsourcing project)', 'Công ty lớn (FPT Software, dự án outsourcing 20–100 người)'), t('PO, Scrum Master, DevOps, Security, and QA Lead enforce capacity planning, mandatory peer PR review before merge, strict LLM confidentiality policies (never paste client code into public LLMs), and CMMI/ISO timesheet audits — practicing honest time-logging and AI-as-mentor habits now keeps you compliant on day one.', 'PO, Scrum Master, DevOps, Bảo mật và QA Lead áp chuẩn lập năng lực theo sprint, bắt buộc peer review trước khi merge, quy định bảo mật AI nghiêm ngặt (cấm dán mã khách hàng lên LLM công khai) và kiểm toán timesheet theo CMMI/ISO — rèn thói quen ghi giờ thật và dùng AI làm mentor từ giờ giúp bạn hoà nhập ngay ngày đầu.')]
], en)}

${thuatNgu([
  [t('author / ownership bias', 'author / ownership bias (thiên kiến của tác giả với sản phẩm mình làm)'), t('The tendency to overvalue and overlook flaws in code or documents you just created yourself — why a developer rarely spots their own edge-case bugs immediately.', 'Xu hướng đánh giá cao quá mức và dễ bỏ qua lỗi trong đoạn code hay tài liệu mình vừa tự làm — lý do lập trình viên hiếm khi tự thấy lỗi ca biên ngay sau khi vừa code.')],
  [t('cooling-off interval', 'cooling-off interval (khoảng nghỉ trước review)'), t('Waiting 1 hour for small edits or overnight for risky work between writing code/spec and reviewing it under a different hat so you read it with fresh eyes.', 'Chờ 1 giờ cho việc nhỏ hoặc qua đêm cho việc rủi ro giữa lúc viết code/spec và lúc soát lại dưới mũ khác để đọc bằng đôi mắt mới.')],
  [t('IDOR (Insecure Direct Object Reference)', 'IDOR (truy cập trực tiếp đối tượng trái phép)'), t('A bug where changing an ID in a URL lets a user read or cancel another user\'s record because backend ownership was not checked.', 'Lỗi cho phép đổi ID trên URL để xem hoặc huỷ dữ liệu của người khác vì backend quên kiểm quyền sở hữu.')],
  [t('WIP limit', 'WIP limit (giới hạn việc dở dang)'), t('A cap on how many cards may be In Progress at once (for solo work: max 2) to stop context-switching.', 'Trần số thẻ được phép mở In Progress cùng lúc (làm một mình: tối đa 2) để chặn tình trạng nhảy qua lại làm dở mọi thứ.')],
  ['AI Usage Report (Template5)', t('Weekly log recording what AI tools were used, for what purpose, and how the student verified the output.', 'Nhật ký hằng tuần ghi lại đã dùng công cụ AI nào, vào việc gì và sinh viên đã tự kiểm chứng kết quả ra sao.')]
], en)}

${tomTat([
  t('Run this course in parallel with LabFlow\'s roadmap (SWP391 W1–10 and the scheduled defense, then SEP490 W11–20 with formal Report 1–7) on a 6+1 weekly rhythm.', 'Học khoá này song song với lộ trình LabFlow (SWP391 T1–10 rồi bảo vệ theo lịch lớp, rồi SEP490 T11–20 nộp trọn bộ Report 1–7) theo nhịp 6+1.'),
  t('Plan with real hours/week from Week 1 (25–35h/wk for full solo scope; cut P2 early if lower), leave PRs open overnight for cooling-off review before merging, and dedicate Friday to C5 QA testing.', 'Tính năng lực bằng giờ thật/tuần ngay từ Tuần 1 (25–35 giờ/tuần nếu làm trọn; thiếu giờ thì cắt P2 sớm), để PR mở qua đêm review sau khoảng nghỉ rồi mới merge, và dành Thứ Sáu cho C5 chạy test.'),
  t('Hat-switching uses time-boxing, role checklists, and a cooling-off gap to counter author/ownership bias when working alone.', 'Đội mũ dùng khung giờ, checklist theo vai và khoảng nghỉ để vượt qua thiên kiến của tác giả khi làm một mình.'),
  t('Academic honesty is absolute: declare "1 person, 5 roles" openly, use one real Git identity, never multiply worklogs across the 5 hats (sum ≤ real hours), and hand-code 100% of LabFlow using AI strictly as a mentor (Stanford/ACM CCS 2023).', 'Trung thực học thuật là tuyệt đối: công khai "1 người 5 vai", dùng một danh tính Git thật, không nhân giờ log trên 5 mũ (tổng ≤ giờ thật), và tự code tay 100% LabFlow chỉ dùng AI làm mentor (Stanford/ACM CCS 2023).')
], en)}
<p>${t('Next: ', 'Bài tiếp: ')}${dm('dm5-0-3-ban-do-labflow', t('0.3 — Map of LabFlow AI in 20 minutes: reading the project page & LF #2 in order', '0.3 — Bản đồ LabFlow AI trong 20 phút: đọc trang dự án & LF #2 đúng thứ tự'))}.</p>
`);
};

export default {
  title: '0.2 — Start here (2/2): How to study, wearing 5 hats, honesty rules & AI as mentor|||0.2 — Bắt đầu tại đây (2/2): Cách học, "đội mũ", luật trung thực & AI làm mentor',
  slug: 'dm5-0-2-bat-dau-2',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Lịch học song song 10 tuần SWP391 (bảo vệ theo lịch lớp) + 10 tuần SEP490 (Report 1–7), bảng tính giờ thật/tuần × giờ/màn (S/M/C), cơ chế đội mũ chống thiên kiến tác giả, 4 luật trung thực học thuật (gồm bảo toàn giờ log), luật tự code tay 100%, nghiên cứu Stanford (ACM CCS 2023) và 4 mẫu prompt AI mentor.',
  content: L02(true) + L02(false),
};
