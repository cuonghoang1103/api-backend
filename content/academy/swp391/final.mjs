/**
 * SWP391 · Final Exam section (title kept EXACT: 'Final Exam|||Thi cuối kỳ' — the seeder
 * matches this section by title, so do not rename it).
 * Truth from the Subject Guides p.4/p.7 and Student Guides p.4/p.7: SWP391 has NO written
 * PE or FE exam. The final 40% is the Final Presentation, evaluated by 2 teachers other
 * than the class teacher; the other 60% are the three iteration grades.
 * On this site:
 *   swp391-final-exam-pe (article) — the "practical" part = Final Presentation + product demo
 *   swp391-final-exam-fe (article + quiz) — a self-check over the whole course
 * Privacy: no person from the G5 sample or the capstone report is named.
 */
import { slide, bi, books } from './_slides.mjs';

/* ─────────────────────── PE page ─────────────────────── */
const PPE = [];

PPE.push(bi(`<span class="eyebrow">Final Exam · PE · what it really is in SWP391</span>
<h2>There is no practical exam — the "final" is your Final Presentation (40%)</h2>
<p class="lead">Most FPT subjects end with a PE and an FE. <strong>SWP391 does not.</strong> The Subject Guides and the Student Guides list only four graded milestones: three iterations and a Final Presentation judged by two teachers who are not your class teacher. On this site, the "PE" page is therefore the practical side of that presentation: showing a working product and defending it.</p>
<div class="callout"><strong>What this page gives you.</strong>
<ul>
<li>The real grading of SWP391, from the guide slides, with worked OG and LOC calculations.</li>
<li>How the two evaluators score the presentation (20 / 40 / 20 / 20) and what they look for in each part.</li>
<li>A preparation plan from the start of iteration 3 to the day, a demo script and a Q&amp;A question bank.</li>
<li>The mistakes that sink teams on the day.</li>
</ul></div>
<h3>How SWP391 is really graded</h3>
<table>
<thead><tr><th>#</th><th>Milestone</th><th>Duration (slots 135' / 90')</th><th>Weight</th><th>Evaluated by</th></tr></thead>
<tbody>
<tr><td>1</td><td>Iteration 1</td><td>6 / 9</td><td>15%</td><td>Class (guiding) teacher</td></tr>
<tr><td>2</td><td>Iteration 2</td><td>6 / 9</td><td>20%</td><td>Class teacher</td></tr>
<tr><td>3</td><td>Iteration 3 — final package</td><td>6 / 9</td><td>25%</td><td>Class teacher</td></tr>
<tr><td>4</td><td><strong>Final Presentation</strong></td><td>2 / 3</td><td><strong>40%</strong></td><td>2 other teachers</td></tr>
</tbody>
</table>
<p class="ghi-chu">No written test, no computer-graded multiple choice, no exam room. If a "PE" or "FE" appears in your schedule, it is the presentation slot — confirm with your teacher on EduNext/CMS.</p>`,
`<span class="eyebrow">Thi cuối kỳ · PE · thực chất trong SWP391</span>
<h2>Không có thi thực hành — "cuối kỳ" chính là buổi Final Presentation (40%)</h2>
<p class="lead">Phần lớn các môn ở FPT kết thúc bằng PE và FE. <strong>SWP391 thì không.</strong> Subject Guides và Student Guides chỉ liệt kê bốn mốc có điểm: ba iteration và một buổi Final Presentation do hai giảng viên không phải giảng viên lớp bạn chấm. Vì vậy trên trang này, "PE" là phần thực hành của buổi thuyết trình đó: trình diễn một sản phẩm chạy được và bảo vệ nó.</p>
<div class="callout"><strong>Trang này cho bạn gì.</strong>
<ul>
<li>Cách chấm thật của SWP391, lấy từ slide guide, kèm tính mẫu OG và LOC.</li>
<li>Hai giảng viên chấm buổi thuyết trình thế nào (20 / 40 / 20 / 20) và mỗi phần họ tìm gì.</li>
<li>Kế hoạch chuẩn bị từ đầu iteration 3 tới hôm thuyết trình, kịch bản demo và ngân hàng câu hỏi Q&amp;A.</li>
<li>Những lỗi làm nhóm trượt ngay trong buổi.</li>
</ul></div>
<h3>SWP391 thực sự được chấm thế nào</h3>
<table>
<thead><tr><th>#</th><th>Mốc</th><th>Thời lượng (slot 135' / 90')</th><th>Trọng số</th><th>Người chấm</th></tr></thead>
<tbody>
<tr><td>1</td><td>Iteration 1</td><td>6 / 9</td><td>15%</td><td>Giảng viên lớp (hướng dẫn)</td></tr>
<tr><td>2</td><td>Iteration 2</td><td>6 / 9</td><td>20%</td><td>Giảng viên lớp</td></tr>
<tr><td>3</td><td>Iteration 3 — bộ nộp cuối</td><td>6 / 9</td><td>25%</td><td>Giảng viên lớp</td></tr>
<tr><td>4</td><td><strong>Final Presentation</strong></td><td>2 / 3</td><td><strong>40%</strong></td><td>2 giảng viên khác</td></tr>
</tbody>
</table>
<p class="ghi-chu">Không có bài thi viết, không trắc nghiệm máy chấm, không phòng thi. Nếu lịch của bạn có "PE" hay "FE", đó là slot thuyết trình — xác nhận lại với giảng viên trên EduNext/CMS.</p>`));

PPE.push(bi(`<h2>📑 The two guide slides that define your final grade</h2>`,
`<h2>📑 Hai slide trong guide quyết định điểm cuối kỳ của bạn</h2>`));

PPE.push(slide('g-subject', 4, 'Milestones & Evaluations — pass conditions',
`<p class="y-chinh">🎯 You pass only if ALL four conditions hold — a strong presentation cannot rescue weak iterations, and strong iterations cannot rescue a weak presentation.</p>
<p class="nhan">The four conditions</p>
<ol>
<li><strong>Attendance ≥ 80%</strong> of the slots.</li>
<li><strong>OG ≥ 5</strong>, where OG = (iter1·15% + iter2·20% + iter3·25%) / 60%.</li>
<li><strong>Final Presentation ≥ 5</strong> — it "evaluates the iter3 results".</li>
<li><strong>No cheating found</strong>.</li>
</ol>
<p class="nhan">Worked example — the gates, computed</p>
<table>
<thead><tr><th>Iter 1</th><th>Iter 2</th><th>Iter 3</th><th>OG</th><th>Final Pres.</th><th>Weighted total</th><th>Result</th></tr></thead>
<tbody>
<tr><td>6</td><td>7</td><td>5</td><td>5.92</td><td>6</td><td>5.95</td><td>Pass</td></tr>
<tr><td>3</td><td>4</td><td>6</td><td><strong>4.58</strong></td><td>9</td><td>6.35</td><td><strong>Fail</strong> — OG &lt; 5</td></tr>
<tr><td>8</td><td>7</td><td>7.5</td><td>7.46</td><td><strong>4.5</strong></td><td>6.28</td><td><strong>Fail</strong> — presentation &lt; 5</td></tr>
</tbody>
</table>
<p class="ghi-chu">Weighted total = iter1·15% + iter2·20% + iter3·25% + presentation·40%. Rows 2 and 3 show a total above 5 that still fails: the gates are checked separately.</p>`,
`<p class="y-chinh">🎯 Bạn chỉ qua môn khi thoả CẢ bốn điều kiện — thuyết trình hay không cứu được iteration yếu, và iteration tốt không cứu được buổi thuyết trình yếu.</p>
<p class="nhan">Bốn điều kiện</p>
<ol>
<li><strong>Chuyên cần ≥ 80%</strong> số slot.</li>
<li><strong>OG ≥ 5</strong>, với OG = (iter1·15% + iter2·20% + iter3·25%) / 60%.</li>
<li><strong>Final Presentation ≥ 5</strong> — buổi này "đánh giá kết quả iter3".</li>
<li><strong>Không phát hiện gian lận</strong>.</li>
</ol>
<p class="nhan">Ví dụ có lời giải — tính các cổng</p>
<table>
<thead><tr><th>Iter 1</th><th>Iter 2</th><th>Iter 3</th><th>OG</th><th>Thuyết trình</th><th>Tổng có trọng số</th><th>Kết quả</th></tr></thead>
<tbody>
<tr><td>6</td><td>7</td><td>5</td><td>5.92</td><td>6</td><td>5.95</td><td>Qua</td></tr>
<tr><td>3</td><td>4</td><td>6</td><td><strong>4.58</strong></td><td>9</td><td>6.35</td><td><strong>Trượt</strong> — OG &lt; 5</td></tr>
<tr><td>8</td><td>7</td><td>7.5</td><td>7.46</td><td><strong>4.5</strong></td><td>6.28</td><td><strong>Trượt</strong> — thuyết trình &lt; 5</td></tr>
</tbody>
</table>
<p class="ghi-chu">Tổng có trọng số = iter1·15% + iter2·20% + iter3·25% + thuyết trình·40%. Dòng 2 và 3 có tổng trên 5 mà vẫn trượt: các cổng được xét riêng.</p>`));

PPE.push(slide('g-subject', 7, 'Evaluation Criteria — LOC, package, final presentation',
`<p class="y-chinh">🎯 Iterations are graded on LOC (per person) and the submitted package; the Final Presentation is scored by two outside teachers on four weighted criteria.</p>
<p class="nhan">Iteration grade</p>
<ul>
<li><strong>Converted-LOC = C × Q</strong> — C: Complex 240 · Medium 120 · Simple 60; Q: High 100% · Medium 75% · Low 50%.</li>
<li><strong>LOC Grade</strong> = Converted-LOC × 10 / MaxLOC — this deck 180 / 240 / 660; Student Guides 240 / 240 / 720, with LOC 70% + package 30%. Follow your teacher's current guide.</li>
</ul>
<p class="nhan">Worked example — one member's iteration 3</p>
<ol>
<li>Complex screen, High quality → 240 × 100% = 240</li>
<li>Medium screen, Medium quality → 120 × 75% = 90</li>
<li>Simple screen, High quality → 60 × 100% = 60</li>
<li>Converted-LOC = 390 → 390 × 10 / 660 = <strong>5.91</strong> (Subject Guides) or 390 × 10 / 720 = <strong>5.42</strong> (Student Guides)</li>
</ol>
<p class="nhan">Final Presentation — the four criteria</p>
<ul>
<li><strong>Team working (presentation, Q&amp;A…) — 20%</strong></li>
<li><strong>Software product / implementation — 40%</strong></li>
<li><strong>Requirement analyzing — 20%</strong></li>
<li><strong>Software designing — 20%</strong></li>
</ul>`,
`<p class="y-chinh">🎯 Iteration được chấm theo LOC (từng người) và bộ nộp; Final Presentation do hai giảng viên ngoài chấm theo bốn tiêu chí có trọng số.</p>
<p class="nhan">Điểm iteration</p>
<ul>
<li><strong>Converted-LOC = C × Q</strong> — C: Complex 240 · Medium 120 · Simple 60; Q: High 100% · Medium 75% · Low 50%.</li>
<li><strong>LOC Grade</strong> = Converted-LOC × 10 / MaxLOC — slide này 180 / 240 / 660; Student Guides 240 / 240 / 720, với LOC 70% + bộ nộp 30%. Theo guide hiện hành của giảng viên bạn.</li>
</ul>
<p class="nhan">Ví dụ có lời giải — iteration 3 của một thành viên</p>
<ol>
<li>Màn hình Complex, chất lượng High → 240 × 100% = 240</li>
<li>Màn hình Medium, chất lượng Medium → 120 × 75% = 90</li>
<li>Màn hình Simple, chất lượng High → 60 × 100% = 60</li>
<li>Converted-LOC = 390 → 390 × 10 / 660 = <strong>5.91</strong> (Subject Guides) hoặc 390 × 10 / 720 = <strong>5.42</strong> (Student Guides)</li>
</ol>
<p class="nhan">Final Presentation — bốn tiêu chí</p>
<ul>
<li><strong>Làm việc nhóm (trình bày, Q&amp;A…) — 20%</strong></li>
<li><strong>Sản phẩm / hiện thực — 40%</strong></li>
<li><strong>Phân tích yêu cầu — 20%</strong></li>
<li><strong>Thiết kế phần mềm — 20%</strong></li>
</ul>`));

PPE.push(bi(`<h2>🎯 What the evaluators look for — criterion by criterion</h2>
<p>The presentation template (Template7 / Slide6) has eight slides. Each serves one criterion; build them from what your team already submitted.</p>
<table>
<thead><tr><th>Criterion (weight)</th><th>Template slides that carry it</th><th>What convinces the evaluators</th></tr></thead>
<tbody>
<tr><td>Product / implementation (40%)</td><td>Product functionalities (screen flow, non-UI functions) · Main screens · Demonstration</td><td>A live demo of the main workflows end to end, on clean demo data, without crashes</td></tr>
<tr><td>Requirement analysis (20%)</td><td>Use-case diagrams (one per actor preferred)</td><td>Only the UCs you completed; each one traceable to screens you can show</td></tr>
<tr><td>Design (20%)</td><td>Database design · Package diagram</td><td>A schema and packages that match the code; you can explain one design choice</td></tr>
<tr><td>Team working (20%)</td><td>Project overview (management, communication, issue tracking)</td><td>GitLab issues, labels and milestones as evidence; every member presents and answers</td></tr>
</tbody>
</table>
<h2>🗓️ Preparation plan — from iteration 3 to the day</h2>
<ol>
<li><strong>Start of iteration 3</strong> — freeze the scope with the teacher; list the 2–3 main workflows you will demo.</li>
<li><strong>Middle of iteration 3</strong> — draft the 8 slides from the RDS: UC diagram, screen flow, DB schema, package diagram, swimlane per workflow.</li>
<li><strong>End of iteration 3</strong> — tag the final package; build a demo-data script with realistic but fake records; record a backup video of every workflow.</li>
<li><strong>Rehearsal 1</strong> — full run with a timer; each member presents the part they built.</li>
<li><strong>Rehearsal 2</strong> — a teammate plays the evaluator and asks the questions below; fix weak answers.</li>
<li><strong>Day before</strong> — reset the database, test on the laptop you will use, charge it, keep the video offline.</li>
</ol>`,
`<h2>🎯 Người chấm tìm gì — theo từng tiêu chí</h2>
<p>Template thuyết trình (Template7 / Slide6) có tám slide. Mỗi slide phục vụ một tiêu chí; dựng chúng từ những gì nhóm đã nộp.</p>
<table>
<thead><tr><th>Tiêu chí (trọng số)</th><th>Slide template gánh tiêu chí</th><th>Điều thuyết phục người chấm</th></tr></thead>
<tbody>
<tr><td>Sản phẩm / hiện thực (40%)</td><td>Product functionalities (screen flow, chức năng không UI) · Main screens · Demonstration</td><td>Demo trực tiếp các luồng chính từ đầu tới cuối, trên dữ liệu demo sạch, không lỗi</td></tr>
<tr><td>Phân tích yêu cầu (20%)</td><td>Use-case diagram (nên mỗi actor một sơ đồ)</td><td>Chỉ các UC đã hoàn thành; UC nào cũng truy tới màn hình bạn đưa ra được</td></tr>
<tr><td>Thiết kế (20%)</td><td>Database design · Package diagram</td><td>Schema và package khớp với code; giải thích được một quyết định thiết kế</td></tr>
<tr><td>Làm việc nhóm (20%)</td><td>Project overview (quản lý, giao tiếp, theo dõi issue)</td><td>Issue, label, milestone trên GitLab làm bằng chứng; thành viên nào cũng trình bày và trả lời</td></tr>
</tbody>
</table>
<h2>🗓️ Kế hoạch chuẩn bị — từ iteration 3 tới hôm thuyết trình</h2>
<ol>
<li><strong>Đầu iteration 3</strong> — chốt phạm vi với giảng viên; liệt kê 2–3 luồng chính sẽ demo.</li>
<li><strong>Giữa iteration 3</strong> — phác 8 slide từ RDS: UC diagram, screen flow, schema CSDL, package diagram, swimlane cho mỗi luồng.</li>
<li><strong>Cuối iteration 3</strong> — gắn tag bộ nộp cuối; làm script dữ liệu demo giống thật nhưng là dữ liệu giả; quay video dự phòng cho mọi luồng.</li>
<li><strong>Tổng duyệt 1</strong> — chạy trọn có bấm giờ; mỗi thành viên trình bày phần mình làm.</li>
<li><strong>Tổng duyệt 2</strong> — một bạn đóng vai người chấm và hỏi các câu bên dưới; sửa những câu trả lời yếu.</li>
<li><strong>Hôm trước</strong> — reset CSDL, chạy thử trên đúng laptop sẽ dùng, sạc pin, để video ở chế độ offline.</li>
</ol>`));

PPE.push(bi(`<h2>❓ Q&amp;A question bank — rehearse these</h2>
<p class="nhan">Requirement analysis</p>
<ol>
<li>Which actor uses this screen, and which use case does it implement?</li>
<li>What happens in the alternative flow — for example when the job is already closed?</li>
<li>Which requirement changed during the project, and who confirmed the change?</li>
</ol>
<p class="nhan">Design</p>
<ol>
<li>Why is this relationship 1–n and not n–n? Show the foreign key.</li>
<li>Which package holds the SQL, and why is it not in the servlet/JSP?</li>
<li>How does the system decide what a role may see (filter, session, menu)?</li>
</ol>
<p class="nhan">Implementation (asked to each member about his/her own screens)</p>
<ol>
<li>Open the code of your screen. Where is the input validated?</li>
<li>Why is this query safe against SQL injection?</li>
<li>Change a rule live — page size, a validation message, a sort order.</li>
</ol>
<p class="nhan">Team working</p>
<ol>
<li>Show the GitLab board: how were Req, Task, Defect and Leakage issues used?</li>
<li>How were merge conflicts handled? Who merged into <code>main</code>?</li>
<li>Where did AI help, and how did the team check its output? (Chapter 8)</li>
</ol>
<h2>✅ Day-of checklist</h2>
<ul>
<li><strong>Before</strong> — database reset to demo data; the tagged build running; slides and backup video on the laptop; charger.</li>
<li><strong>During</strong> — follow the swimlane of each workflow; say which member built each screen; keep to time.</li>
<li><strong>If the demo breaks</strong> — say what failed, switch to the backup video, keep going. Evaluators score how you handle it.</li>
</ul>
<div class="pitfall co-tieu-de"><strong>Mistakes that sink teams.</strong>
<ul>
<li>Slides show use cases that were never built — the requirement score drops and the demo exposes it.</li>
<li>One member presents everything; the others cannot answer about their own code.</li>
<li>Demo data typed live, or real personal data in the database.</li>
<li>The DB schema on the slide no longer matches the code.</li>
</ul></div>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <strong>Demo like a sprint review.</strong> In Scrum, the sprint review shows only <em>done</em> increments to stakeholders and collects feedback. Present the same way: say which iteration each screen shipped in, show the Product sheet status, and end with what you would build next. It proves the three iterations were real, not a last-week sprint.</div>`,
`<h2>❓ Ngân hàng câu hỏi Q&amp;A — tập trả lời trước</h2>
<p class="nhan">Phân tích yêu cầu</p>
<ol>
<li>Actor nào dùng màn hình này, và nó hiện thực use case nào?</li>
<li>Luồng thay thế xảy ra thế nào — ví dụ khi job đã đóng?</li>
<li>Yêu cầu nào đã thay đổi trong dự án, và ai xác nhận thay đổi đó?</li>
</ol>
<p class="nhan">Thiết kế</p>
<ol>
<li>Vì sao quan hệ này là 1–n chứ không phải n–n? Chỉ ra khoá ngoại.</li>
<li>Package nào chứa SQL, và vì sao nó không nằm trong servlet/JSP?</li>
<li>Hệ thống quyết định mỗi role được thấy gì bằng cách nào (filter, session, menu)?</li>
</ol>
<p class="nhan">Hiện thực (hỏi từng thành viên về màn hình của chính mình)</p>
<ol>
<li>Mở code màn hình của em. Input được validate ở đâu?</li>
<li>Vì sao câu truy vấn này an toàn trước SQL injection?</li>
<li>Sửa một quy tắc ngay tại chỗ — page size, thông báo validate, thứ tự sắp xếp.</li>
</ol>
<p class="nhan">Làm việc nhóm</p>
<ol>
<li>Cho xem board GitLab: issue Req, Task, Defect và Leakage được dùng thế nào?</li>
<li>Xung đột merge được xử lý ra sao? Ai merge vào <code>main</code>?</li>
<li>AI giúp ở đâu, và nhóm kiểm đầu ra của nó thế nào? (Chương 8)</li>
</ol>
<h2>✅ Checklist ngày thuyết trình</h2>
<ul>
<li><strong>Trước</strong> — CSDL đã reset về dữ liệu demo; bản build từ tag đang chạy; slide và video dự phòng có trên laptop; sạc.</li>
<li><strong>Trong</strong> — đi theo swimlane của từng luồng; nói rõ thành viên nào làm màn hình nào; giữ đúng giờ.</li>
<li><strong>Nếu demo hỏng</strong> — nói rõ lỗi gì, chuyển sang video dự phòng, tiếp tục. Người chấm cho điểm cả cách bạn xử lý.</li>
</ul>
<div class="pitfall co-tieu-de"><strong>Những lỗi làm nhóm trượt.</strong>
<ul>
<li>Slide có use case chưa từng làm — điểm yêu cầu giảm và buổi demo lộ ra ngay.</li>
<li>Một thành viên trình bày hết; những người khác không trả lời được về code của chính mình.</li>
<li>Gõ dữ liệu demo tại chỗ, hoặc CSDL chứa dữ liệu cá nhân thật.</li>
<li>Schema CSDL trên slide không còn khớp với code.</li>
</ul></div>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <strong>Demo như một buổi sprint review.</strong> Trong Scrum, sprint review chỉ trình bày các phần đã <em>hoàn thành</em> cho stakeholder và thu phản hồi. Hãy trình bày theo cách đó: nói màn hình nào ra đời ở iteration nào, cho xem trạng thái trong sheet Product, và kết bằng việc sẽ làm tiếp. Nó chứng minh ba iteration là thật, không phải dồn hết vào tuần cuối.</div>`));

PPE.push(books([
  ['sommerville', 'ch. 22 Project management · ch. 8 Software testing (§8.3 Release testing)', 'chương 22 Quản lý dự án · chương 8 Kiểm thử phần mềm (§8.3 Kiểm thử bản phát hành)'],
  ['wiegers', 'ch. 17 Validating the requirements (reviews, acceptance)', 'chương 17 Thẩm định yêu cầu (review, nghiệm thu)'],
]));

const LPE = {
  title: 'PE — The practical part: Final Presentation & product demo (no written PE)|||PE — Phần thực hành: Final Presentation & demo sản phẩm (không có thi PE)',
  slug: 'swp391-final-exam-pe',
  type: 'article',
  description: 'SWP391 không có bài thi PE/FE: 60% là ba iteration, 40% là Final Presentation do 2 giảng viên khác chấm (20/40/20/20). Cách tính OG và LOC có ví dụ, kế hoạch chuẩn bị, ngân hàng câu hỏi Q&A và checklist ngày thuyết trình.',
  content: PPE.join('\n'),
};

/* ─────────────────────── FE page ─────────────────────── */
const FE_CONTENT = bi(`<span class="eyebrow">Final Exam · FE · course self-check</span>
<h2>There is no written final exam — use this as a whole-course self-check</h2>
<p class="lead">SWP391 has <strong>no FE</strong>: no multiple-choice test, no written paper. Your grade is three iterations (60%) plus the Final Presentation (40%). The quiz below is a <strong>self-check</strong> built from the teacher's guides, templates and the lessons of this course. It does not count toward your grade — it tells you what you still cannot explain before the evaluators ask.</p>
<div class="callout"><strong>How to use it.</strong>
<ul>
<li>Take it once at the start of iteration 3 and once in the week before the presentation.</li>
<li>For every wrong answer, reread the explanation and the chapter in the map below.</li>
<li>Questions on grading and GitLab labels come straight from the guides — know them by heart; the evaluators assume you do.</li>
</ul></div>
<h3>Topic map — where each question group comes from</h3>
<table>
<thead><tr><th>Questions</th><th>Topic</th><th>Source</th></tr></thead>
<tbody>
<tr><td>1–8</td><td>Subject guides &amp; grading</td><td>Subject / Student Guides — milestones, pass conditions, LOC</td></tr>
<tr><td>9–12</td><td>Iteration package &amp; tracking</td><td>Submit items, Project Tracking, GitLab labels</td></tr>
<tr><td>13–16</td><td>Requirements</td><td>Software Requirement deck, SRS template</td></tr>
<tr><td>17–20</td><td>System &amp; database design</td><td>System Design and Database Design decks, SDS template</td></tr>
<tr><td>21–23</td><td>Git &amp; GitLab</td><td>GitLab Guides</td></tr>
<tr><td>24–25</td><td>Testing &amp; AI use</td><td>Template3 System Test, Template5 AI Usage Report (Chapter 8)</td></tr>
<tr><td>26–28</td><td>Final presentation</td><td>Presentation guide / Template7</td></tr>
</tbody>
</table>
<p class="ghi-chu">Where the two guide decks differ (MaxLOC 180/240/660 vs 240/240/720), the question says so. Always follow the version your teacher publishes on EduNext/CMS.</p>`,
`<span class="eyebrow">Thi cuối kỳ · FE · tự kiểm tra toàn môn</span>
<h2>Không có thi viết cuối kỳ — dùng trang này để tự kiểm tra toàn môn</h2>
<p class="lead">SWP391 <strong>không có FE</strong>: không trắc nghiệm, không bài viết. Điểm của bạn là ba iteration (60%) cộng Final Presentation (40%). Bộ câu hỏi dưới đây là bài <strong>tự kiểm tra</strong> dựng từ guide, template của giảng viên và các bài trong khoá này. Nó không tính vào điểm — nó cho bạn biết điều gì mình còn chưa giải thích được trước khi người chấm hỏi.</p>
<div class="callout"><strong>Cách dùng.</strong>
<ul>
<li>Làm một lần đầu iteration 3 và một lần trong tuần trước buổi thuyết trình.</li>
<li>Câu nào sai thì đọc lại phần giải thích và chương tương ứng trong bảng bên dưới.</li>
<li>Câu về cách chấm và label GitLab lấy thẳng từ guide — hãy thuộc lòng; người chấm mặc định là bạn đã biết.</li>
</ul></div>
<h3>Bản đồ chủ đề — mỗi nhóm câu hỏi lấy từ đâu</h3>
<table>
<thead><tr><th>Câu</th><th>Chủ đề</th><th>Nguồn</th></tr></thead>
<tbody>
<tr><td>1–8</td><td>Guide môn học &amp; cách chấm</td><td>Subject / Student Guides — các mốc, điều kiện qua môn, LOC</td></tr>
<tr><td>9–12</td><td>Bộ nộp iteration &amp; theo dõi</td><td>Mục cần nộp, Project Tracking, label GitLab</td></tr>
<tr><td>13–16</td><td>Yêu cầu</td><td>Slide Software Requirement, template SRS</td></tr>
<tr><td>17–20</td><td>Thiết kế hệ thống &amp; CSDL</td><td>Slide System Design và Database Design, template SDS</td></tr>
<tr><td>21–23</td><td>Git &amp; GitLab</td><td>GitLab Guides</td></tr>
<tr><td>24–25</td><td>Kiểm thử &amp; dùng AI</td><td>Template3 System Test, Template5 AI Usage Report (Chương 8)</td></tr>
<tr><td>26–28</td><td>Thuyết trình cuối kỳ</td><td>Hướng dẫn thuyết trình / Template7</td></tr>
</tbody>
</table>
<p class="ghi-chu">Chỗ nào hai bộ guide khác nhau (MaxLOC 180/240/660 và 240/240/720), câu hỏi nói rõ. Luôn theo phiên bản giảng viên đăng trên EduNext/CMS.</p>`);

// Correct answers are written first-hand in any slot; this spreads them over A–D so the key is not guessable.
// Numeric option lists (percentages, team sizes…) keep their natural order.
let qn = 0;
const q = (question, options, correctIndex, explanation) => {
  const target = [2, 0, 3, 1][qn++ % 4];
  if (options.every((o) => /^[0-9]/.test(o))) return { question, options, correctIndex, explanation, points: 1 };
  const opts = options.slice();
  const [right] = opts.splice(correctIndex, 1);
  opts.splice(target, 0, right);
  return { question, options: opts, correctIndex: target, explanation, points: 1 };
};
const FE_QUESTIONS = [
  // 1–8 guides & grading
  q('How many students does a SWP391 team normally have?|||Một nhóm SWP391 thường có bao nhiêu sinh viên?', ['2-3|||2-3', '4-5|||4-5', '6-8|||6-8', 'Any number|||Bao nhiêu cũng được'], 1, 'Subject Guides p.2: 4-5 students per team, assigned or arranged by the teacher.|||Subject Guides trang 2: 4-5 sinh viên mỗi nhóm, do giảng viên phân hoặc sắp xếp.'),
  q('According to the Student Guides, how is the SWP391 project organised in time?|||Theo Student Guides, dự án SWP391 được tổ chức theo thời gian thế nào?', ['Three phases, the whole team finishing all requirements, then design, then code|||Ba pha, cả nhóm làm xong toàn bộ yêu cầu, rồi đến thiết kế, cuối cùng là code', 'Three iterations, each member doing requirements, design and code for own screens|||Ba iteration, mỗi thành viên làm yêu cầu, thiết kế và code cho màn hình của mình', 'Three iterations, the first for requirements, the second for design, the third for code|||Ba iteration, đợt đầu làm yêu cầu, đợt tiếp theo làm thiết kế, đợt cuối cùng làm code', 'Three iterations, each member handling one activity for all screens, such as design|||Ba iteration, mỗi thành viên nhận một loại việc cho tất cả màn hình, ví dụ thiết kế'], 1, 'The project runs in three iterations of 6 slots of 135 minutes each (9 slots of 90). Every iteration covers the full cycle for its planned screens, and each member does that work for their own screens. Three sequential phases describe a waterfall approach. Giving each iteration a single activity is also waterfall under another name. Splitting members by activity means nobody takes a screen through the whole cycle. The FLM syllabus of September 2026 grades milestone 1 on requirements and design, milestone 2 on two workflows, and milestone 3 on the full system and testing. Ask your teacher which plan your class follows.|||Dự án chạy qua ba iteration, mỗi iteration dài 6 slot 135 phút (9 slot 90 phút). Iteration nào cũng đi trọn chu trình cho các màn hình đã lên kế hoạch, và mỗi thành viên làm việc đó cho màn hình của mình. Ba pha nối tiếp là cách làm waterfall. Dành mỗi iteration cho một loại việc cũng là waterfall dưới tên khác. Chia người theo loại việc thì không ai đưa được một màn hình đi hết chu trình. Đề cương FLM tháng 9/2026 chấm mốc 1 theo yêu cầu và thiết kế, mốc 2 theo hai workflow, mốc 3 theo cả hệ thống và kiểm thử. Hãy hỏi giảng viên lớp bạn theo kế hoạch nào.'),
  q('What are the weights of Iteration 1, 2, 3 and the Final Presentation?|||Trọng số của Iteration 1, 2, 3 và Final Presentation là bao nhiêu?', ['25 / 25 / 25 / 25|||25 / 25 / 25 / 25', '15 / 20 / 25 / 40|||15 / 20 / 25 / 40', '10 / 20 / 30 / 40|||10 / 20 / 30 / 40', '20 / 20 / 20 / 40|||20 / 20 / 20 / 40'], 1, 'Per the Subject Guides (slide 4), Iteration 1 is 15%, Iteration 2 is 20%, Iteration 3 is 25% and the Final Presentation is 40%. The three iterations add up to 60%, which is why OG is divided by 60%. An equal 25 / 25 / 25 / 25 split misses that the presentation weighs more. 10 / 20 / 30 / 40 gets the 40% right but spaces the iterations too widely. 20 / 20 / 20 / 40 treats the three iterations as equal, although later ones count more.|||Theo Subject Guides (slide 4), Iteration 1 chiếm 15%, Iteration 2 chiếm 20%, Iteration 3 chiếm 25% và Final Presentation chiếm 40%. Ba iteration cộng lại là 60%, nên công thức OG chia cho 60%. Cách chia đều 25 / 25 / 25 / 25 bỏ qua việc buổi thuyết trình nặng hơn. Bộ 10 / 20 / 30 / 40 đúng mức 40% nhưng giãn cách các iteration quá rộng. Bộ 20 / 20 / 20 / 40 coi ba iteration ngang nhau, trong khi iteration sau có trọng số cao hơn.'),
  q('Iteration grades are 3, 4 and 6 and the Final Presentation is 9. Does the student pass?|||Điểm iteration là 3, 4 và 6, Final Presentation là 9. Sinh viên có qua môn không?', ['Yes, because the weighted total of all marks is 6.35, above 5|||Có, vì tổng có trọng số của cả bốn điểm là 6.35, trên 5', 'No, because the iteration average OG is 4.58, under 5|||Không, vì OG tính từ ba iteration là 4.58, dưới 5', 'Yes, because a Final Presentation of 9 lifts OG above 5|||Có, vì điểm Final Presentation 9 kéo OG lên trên 5', 'No, because iteration 1 and iteration 2 are both below 5|||Không, vì điểm iteration 1 và iteration 2 đều dưới 5'], 1, 'OG = (3×15% + 4×20% + 6×25%) / 60% = 4.58, which is below the required 5. OG and the Final Presentation are separate gates, each needing at least 5. The weighted total of 6.35 does not override a failed gate. The presentation mark is not part of OG, so a 9 cannot raise it. There is no rule that each iteration must reach 5, since OG is what gets checked.|||OG = (3×15% + 4×20% + 6×25%) / 60% = 4.58, thấp hơn mức tối thiểu 5. OG và Final Presentation là hai cổng riêng, mỗi cổng đều cần từ 5 trở lên. Tổng có trọng số 6.35 không bù được cho một cổng bị trượt. Điểm thuyết trình không nằm trong công thức OG nên điểm 9 không kéo OG lên được. Cũng không có luật bắt từng iteration phải đạt 5, vì thứ được xét là OG.'),
  q('What is the minimum attendance to pass?|||Chuyên cần tối thiểu để qua môn là bao nhiêu?', ['50%|||50%', '70%|||70%', '80%|||80%', '100%|||100%'], 2, 'Present at 80% or more of the training slots.|||Có mặt từ 80% số slot trở lên.'),
  q('Who evaluates the Final Presentation?|||Ai chấm Final Presentation?', ['The class teacher, who has followed all three iterations|||Giảng viên lớp, người đã theo sát nhóm qua ba iteration', 'Two teachers other than the teacher of your class|||Hai giảng viên không phải giảng viên của lớp bạn', 'The class teacher and one other invited teacher|||Giảng viên lớp và một giảng viên khác được mời', 'Two other teams in the class through peer review|||Hai nhóm khác trong lớp qua hình thức chấm chéo'], 1, 'The Final Presentation is marked by two teachers who are not your class teacher (Subject Guides p.4 and p.7). The class teacher grades the three iterations, but not this milestone, so they neither mark it alone nor sit with an invited colleague. Other teams have no part in the grade, because the guides list no peer review for it.|||Final Presentation do hai giảng viên không phải giảng viên lớp bạn chấm (Subject Guides trang 4 và 7). Giảng viên lớp chấm ba iteration nhưng không chấm mốc này, nên họ không chấm một mình và cũng không chấm cùng một giảng viên được mời. Các nhóm khác không tham gia cho điểm, vì guide không có phần chấm chéo cho buổi này.'),
  q('A screen has 16 fields and 8 transactions and is judged Medium quality. What is its Converted-LOC?|||Một màn hình có 16 field và 8 transaction, chất lượng Medium. Converted-LOC là bao nhiêu?', ['120|||120', '180|||180', '240|||240', '90|||90'], 1, 'Complex (at least 15 fields and 7 transactions) = 240; Medium quality = 75%; 240 x 75% = 180.|||Complex (từ 15 field và 7 transaction trở lên) = 240; chất lượng Medium = 75%; 240 x 75% = 180.'),
  q('The two guide decks give different MaxLOC values (180/240/660 vs 240/240/720). What should you do?|||Hai bộ guide ghi MaxLOC khác nhau (180/240/660 và 240/240/720). Nên làm gì?', ['Use the smaller set, taken from whichever guide raises your LOC grade more|||Dùng bộ số nhỏ hơn, lấy từ guide nào cho điểm LOC của bạn cao hơn', 'Use the larger set, taken from whichever guide is the harder target|||Dùng bộ số lớn hơn, lấy từ guide nào đặt mục tiêu khó hơn', 'Follow your class version, the one your teacher posts on EduNext or CMS|||Theo bản của lớp bạn, do giảng viên đăng trên EduNext hoặc CMS', 'Average the two sets, and give both guides an equal share in each|||Lấy trung bình hai bộ số, chia đều tỷ trọng cho cả hai guide'], 2, 'Subject Guides give 180/240/660 while Student Guides give 240/240/720, so the current guide your teacher publishes for your class decides. Picking the smaller set because it raises your grade does not change how you will actually be marked. Planning for the larger set may be cautious, but it is not the official rule. An average produces numbers that appear in neither guide.|||Subject Guides ghi 180/240/660 còn Student Guides ghi 240/240/720, nên guide hiện hành mà giảng viên đăng cho lớp bạn là căn cứ quyết định. Chọn bộ nhỏ vì điểm cao hơn không làm thay đổi cách bạn thực sự được chấm. Lấy bộ lớn làm mục tiêu có thể là cẩn thận, nhưng đó không phải quy định chính thức. Lấy trung bình thì ra những con số không có trong guide nào.'),
  // 9–12 package & tracking
  q('Which item is NOT part of an iteration submission?|||Mục nào KHÔNG thuộc bộ nộp của một iteration?', ['The team\'s Project Tracking document|||Tài liệu Project Tracking của nhóm', 'The RDS document with specs and design|||Tài liệu RDS gồm đặc tả và thiết kế', 'Links to demo videos and tagged source code|||Link video demo và source code đã gắn tag', 'A written exam paper taken by each member|||Một bài thi viết của từng thành viên'], 3, 'SWP391 has no written exam, so no exam paper belongs to an iteration package. The package holds the Project Tracking document, the RDS and links to the demo videos and the GitLab tag with DB scripts. Project Tracking is submitted to show planning and progress. The RDS carries the requirement and design specs. The links let the teacher see the product running and check the exact code version.|||SWP391 không có thi viết nên bộ nộp của iteration không có bài thi nào. Bộ nộp gồm tài liệu Project Tracking, RDS và các link tới video demo cùng tag GitLab kèm DB script. Project Tracking được nộp để thể hiện kế hoạch và tiến độ. RDS chứa đặc tả yêu cầu và thiết kế. Các link giúp giảng viên xem sản phẩm chạy và kiểm đúng phiên bản code.'),
  q('What does RDS stand for?|||RDS là viết tắt của gì?', ['Relational Database Specification', 'Requirement and Design Specification', 'Release Deployment Specification', 'Requirement Definition Statement'], 1, 'RDS means Requirement and Design Specification. It holds the requirement and design specs of each iteration, plus updates to earlier ones. It is not a relational database document, although database design can be one part of it. It is not about releasing or deploying the software. A statement of requirements alone would leave out the design half.|||RDS là Requirement and Design Specification. Tài liệu này chứa đặc tả yêu cầu và thiết kế của mỗi iteration, cùng phần cập nhật cho các iteration trước. Nó không phải tài liệu về cơ sở dữ liệu quan hệ, dù thiết kế CSDL có thể là một phần trong đó. Nó cũng không nói về phát hành hay triển khai phần mềm. Còn một bản chỉ định nghĩa yêu cầu thì thiếu mất nửa thiết kế.'),
  q('A bug found by the teacher after the iteration was submitted gets which GitLab label?|||Lỗi do giảng viên phát hiện sau khi nộp iteration được gắn label GitLab nào?', ['Defect|||Defect', 'Leakage|||Leakage', 'Q&A|||Q&A', 'Task|||Task'], 1, 'Defect = found by the team; Leakage = found by the teacher/customer after submission.|||Defect = nhóm tự tìm; Leakage = giảng viên/khách hàng tìm sau khi nộp.'),
  q('What does the Req label represent?|||Label Req đại diện cho gì?', ['A requirement question that the team raises to the teacher|||Một câu hỏi về yêu cầu mà nhóm gửi lên cho giảng viên', 'A screen or function that one member owns end to end|||Một màn hình hay chức năng do một người làm trọn', 'A whole business workflow that the team builds together|||Một luồng nghiệp vụ lớn mà cả nhóm cùng nhau xây dựng', 'A change request that the teacher asks the team to apply|||Một yêu cầu thay đổi mà giảng viên giao cho nhóm sửa'], 1, 'A Req is one screen or function that can be assigned to a single owner (notes on Subject Guides p.9), which lets work and LOC be counted per person. A question to the teacher is not a unit of product work. A whole business workflow is too big for one owner and usually spans several screens. A change request may affect a Req, but it is not what the label stands for.|||Req là một màn hình hoặc chức năng giao được cho đúng một người (ghi chú Subject Guides trang 9), nhờ đó công việc và LOC tính được theo từng người. Câu hỏi gửi giảng viên không phải là một đơn vị công việc của sản phẩm. Cả một luồng nghiệp vụ thì quá lớn cho một người và thường gồm nhiều màn hình. Yêu cầu thay đổi có thể tác động tới một Req, nhưng đó không phải ý nghĩa của label này.'),
  // 13–16 requirements
  q('Which is a NON-functional requirement?|||Đâu là yêu cầu KHÔNG chức năng?', ['A recruiter can post a job and set it to close after 30 days|||Recruiter đăng được job và đặt cho job tự đóng sau 30 ngày', 'A candidate can upload up to 3 CVs and pick 1 to apply with|||Ứng viên upload được tối đa 3 CV và chọn 1 CV để ứng tuyển', 'The job list page loads in under 2 seconds for 100 users|||Trang danh sách job tải dưới 2 giây khi có 100 người dùng', 'Admin can block an account that has 3 or more reports|||Admin khoá được tài khoản bị báo cáo từ 3 lần trở lên'], 2, 'A non-functional requirement is a quality attribute or quality-of-service goal. Load time under a given number of users is a performance goal. Posting a job with a closing date, uploading and choosing CVs, and blocking reported accounts all describe what the system lets someone do, so they are functional. Containing numbers or limits does not by itself make a requirement non-functional.|||Yêu cầu không chức năng là thuộc tính chất lượng hay mục tiêu chất lượng dịch vụ. Thời gian tải với một số người dùng cho trước là mục tiêu về hiệu năng. Đăng job có hạn đóng, upload và chọn CV, khoá tài khoản bị báo cáo đều mô tả việc hệ thống cho người dùng làm được, nên là yêu cầu chức năng. Có con số hay giới hạn chưa đủ để biến một yêu cầu thành phi chức năng.'),
  q('In use-case modelling, an actor is…|||Trong mô hình use case, actor là…', ['a specific person who uses the system, identified by name and account|||người cụ thể đang dùng hệ thống, được nhận diện bằng tên và tài khoản', 'a role played by a type of user, or by an external system, device or timer|||vai trò của một loại người dùng, hoặc của hệ thống ngoài, thiết bị hay timer', 'an internal module of the system that carries out a user\'s request|||module bên trong hệ thống, chịu trách nhiệm xử lý yêu cầu của người dùng', 'an entity class in the database design that stores each user\'s data|||lớp thực thể trong thiết kế CSDL, dùng để lưu dữ liệu của từng người dùng'], 1, 'An actor is a role outside the system that interacts with it. It can be a group of users of the same type, an external system, a device or a timer. A specific person is a user, and one person may play several roles. An internal module is part of the system, so it cannot be an actor. An entity class belongs to design and stores data, while an actor belongs to use-case modelling.|||Actor là vai trò nằm ngoài hệ thống và tương tác với hệ thống. Đó có thể là nhóm người dùng cùng loại, hệ thống ngoài, thiết bị hay bộ định thời (timer). Một người cụ thể là user, và một người có thể đóng nhiều vai trò. Module bên trong là một phần của hệ thống nên không thể là actor. Lớp thực thể thuộc về thiết kế và dùng để lưu dữ liệu, còn actor thuộc mô hình use case.'),
  q('Which actor starts a use case?|||Actor nào khởi đầu một use case?', ['The secondary actor|||Actor phụ', 'The primary actor|||Actor chính', 'The database|||CSDL', 'The teacher|||Giảng viên'], 1, 'A primary actor initiates the use case; secondary actors may participate.|||Actor chính khởi đầu use case; actor phụ có thể tham gia.'),
  q('A team lists "Click Save", "Validate e-mail field" and "Show toast" as three separate use cases. What is wrong?|||Một nhóm liệt kê "Bấm Lưu", "Validate ô e-mail" và "Hiện toast" thành ba use case riêng. Sai ở đâu?', ['Nothing, because each user action on a screen counts as one use case|||Không sai, vì mỗi thao tác trên màn hình được tính là một use case', 'They are small steps, not goals that give the actor a useful result|||Đó là các bước nhỏ, chưa mang lại kết quả hữu ích cho actor', 'They need include links to one another before they count as use cases|||Cần nối chúng bằng quan hệ include thì mới được tính là use case', 'They belong to a system actor, since the software performs these steps|||Chúng thuộc actor hệ thống, vì phần mềm là bên thực hiện các bước'], 1, 'A use case should be a sequence of interactions that gives the actor a useful result. Clicking a button, validating a field and showing a message are steps inside such a sequence, and splitting them out is functional decomposition. Counting every screen action as a use case is that same mistake. Adding include links does not turn a tiny step into a goal. The software performing a step does not make it a system actor.|||Một use case phải là một chuỗi tương tác mang lại kết quả hữu ích cho actor. Bấm nút, validate một ô và hiện thông báo là các bước nằm trong chuỗi đó, và tách riêng chúng ra là phân rã chức năng. Coi mỗi thao tác trên màn hình là một use case chính là lỗi này. Thêm quan hệ include không biến một bước nhỏ thành một mục tiêu. Phần mềm thực hiện một bước cũng không làm nó thành việc của actor hệ thống.'),
  // 17–20 design & DB
  q('The System and Database Design decks follow which method?|||Slide System Design và Database Design đi theo phương pháp nào?', ['Waterfall, a sequential process that puts design right after analysis|||Waterfall, quy trình tuần tự đặt bước thiết kế ngay sau bước phân tích', 'COMET by Gomaa, an object-oriented analysis and design method using UML|||COMET của Gomaa, phương pháp phân tích và thiết kế hướng đối tượng bằng UML', 'Structured design, a function-oriented method built around data flows|||Structured design, phương pháp hướng chức năng dựa trên luồng dữ liệu', 'RUP, an iterative process driven by use cases and modelled in UML|||RUP, quy trình lặp do use case dẫn dắt và được mô hình hoá bằng UML'], 1, 'The decks follow COMET/UML by Gomaa: use case modelling, then static and dynamic modelling, and finally entity classes are mapped to relational tables. Waterfall is a lifecycle model and does not say how to model a design. Structured design decomposes a system by functions and data flows, not by objects. RUP also uses UML and use cases, but it is a different process from the one these decks teach.|||Các slide đi theo COMET/UML của Gomaa: mô hình use case, rồi mô hình tĩnh và động, cuối cùng ánh xạ entity class thành bảng quan hệ. Waterfall là mô hình vòng đời, không chỉ ra cách mô hình hoá thiết kế. Structured design phân rã hệ thống theo chức năng và luồng dữ liệu, không theo đối tượng. RUP cũng dùng UML và use case nhưng là một quy trình khác, không phải phương pháp trong các slide này.'),
  q('How is a one-to-many association (Customer 1 - n Account) mapped to tables?|||Quan hệ một-nhiều (Customer 1 - n Account) được ánh xạ thành bảng thế nào?', ['Put Account\'s primary key in Customer as foreign key|||Thêm khoá chính Account vào Customer làm khoá ngoại', 'Add Customer\'s primary key to Account as a foreign key|||Đưa khoá chính của Customer vào Account làm khoá ngoại', 'Create a junction table holding both primary keys as FKs|||Tạo bảng trung gian chứa khoá chính của cả hai bên làm FK', 'Merge into one table, repeating Customer data on each row|||Gộp thành một bảng, lặp lại dữ liệu Customer ở từng dòng'], 1, 'In a one-to-many association the foreign key goes into the table on the "many" side. Each Account belongs to one Customer, so one column in Account is enough. A key placed in Customer could point to just one Account, while a customer may have several. A junction table is what a many-to-many association needs. Merging the tables repeats customer data and causes update anomalies.|||Với quan hệ một-nhiều, khoá ngoại đặt ở bảng phía "nhiều". Mỗi Account thuộc về một Customer nên một cột trong Account là đủ. Nếu đặt khoá trong Customer thì một dòng chỉ trỏ được tới một Account, trong khi khách có thể có nhiều tài khoản. Bảng trung gian là thứ quan hệ nhiều-nhiều mới cần. Gộp hai bảng làm lặp dữ liệu khách hàng và gây lỗi khi cập nhật.'),
  q('How is a many-to-many association (Candidate n - n Job) implemented?|||Quan hệ nhiều-nhiều (Candidate n - n Job) được hiện thực thế nào?', ['A jobId foreign key in Candidate and a candidateId one in Job|||FK jobId trong bảng Candidate, FK candidateId trong Job', 'An Application table holding foreign keys to Candidate and Job|||Bảng Application chứa khoá ngoại trỏ tới Candidate và Job', 'A text column in Candidate listing the applied job IDs with commas|||Một cột ở Candidate ghi danh sách job ID, ngăn bằng dấu phẩy', 'A Candidate table repeating one row for every job applied to|||Bảng Candidate lặp lại một dòng cho từng job ứng tuyển'], 1, 'A many-to-many association is implemented with an association table, here Application, where each row links one candidate to one job. It can also carry its own attributes such as status and applied date. One foreign key on each side lets each candidate and each job point to just one partner. A comma-separated column cannot be enforced by foreign keys and is hard to query. Repeating candidate rows duplicates personal data and breaks the candidate\'s key.|||Quan hệ nhiều-nhiều được hiện thực bằng bảng liên kết, ở đây là Application, mỗi dòng nối một ứng viên với một job. Bảng này còn có thể mang thuộc tính riêng như trạng thái và ngày nộp. Đặt một FK ở mỗi bên thì mỗi ứng viên và mỗi job chỉ trỏ được tới một đối tác. Cột danh sách dấu phẩy không ràng buộc được bằng khoá ngoại và khó truy vấn. Lặp dòng ứng viên làm trùng dữ liệu cá nhân và phá khoá chính.'),
  q('In a JSP/Servlet MVC web app, where should SQL queries live?|||Trong web app MVC JSP/Servlet, câu SQL nên nằm ở đâu?', ['In JSP pages, run by scriptlets where the data is displayed|||Trong trang JSP, chạy bằng scriptlet ở nơi in dữ liệu ra', 'In DAO classes of the data-access layer, called by controllers|||Trong lớp DAO của tầng truy cập dữ liệu, do controller gọi', 'In controller servlets, inside the methods that handle each request|||Trong servlet điều khiển, ngay trong phương thức xử lý request', 'In JavaBean model classes, run by their getters and setters|||Trong lớp model JavaBean, do các getter và setter chạy'], 1, 'SQL belongs in the DAO or data-access layer, which the controller calls. MVC and layered architecture separate view, control and data access so each can change independently. SQL in JSP scriptlets mixes data access into the view. SQL in servlets mixes it into the control logic and makes it hard to reuse. JavaBean getters and setters are meant to hold and expose data, not to query the database.|||SQL thuộc về tầng DAO hay truy cập dữ liệu, được controller gọi. MVC và kiến trúc phân tầng tách view, điều khiển và truy cập dữ liệu để mỗi phần thay đổi độc lập. Viết SQL bằng scriptlet trong JSP là trộn truy cập dữ liệu vào view. Viết trong servlet là trộn vào logic điều khiển và khó tái sử dụng. Getter và setter của JavaBean dùng để giữ và đưa ra dữ liệu, không phải để truy vấn CSDL.'),
  // 21–23 Git & GitLab
  q('Your push fails because a teammate pushed changes to the same file. What is the guide\'s sequence?|||Push của bạn thất bại vì đồng đội đã push thay đổi cùng file. Guide hướng dẫn trình tự nào?', ['git commit the file again, then git push --force to overwrite the remote|||git commit lại file, rồi git push --force để ghi đè lên bản trên remote', 'git pull origin main, fix the conflicts by hand, git add, git commit, git push|||git pull origin main, sửa xung đột bằng tay, git add, git commit, git push', 'git reset --hard origin/main, then git add, git commit and git push again|||git reset --hard origin/main, rồi git add, git commit và git push lại', 'git pull origin main, keep your whole file, git add, git commit, git push|||git pull origin main, giữ nguyên file mình, git add, git commit, git push'], 1, 'The guide says to pull first, resolve the merge conflicts by hand, then add, commit and push. This keeps both your work and your teammate\'s. A forced push overwrites the commits your teammate already pushed. reset --hard moves your branch to the remote version and throws away your own changes. Keeping your whole file after pulling silently removes your teammate\'s edits in that file.|||Guide hướng dẫn pull trước, sửa xung đột bằng tay, rồi add, commit và push. Cách này giữ được cả phần của bạn lẫn của đồng đội. Push ép buộc sẽ ghi đè các commit đồng đội đã đẩy lên. reset --hard đưa nhánh của bạn về bản trên remote và vứt bỏ thay đổi của chính bạn. Giữ nguyên file của mình sau khi pull sẽ âm thầm xoá mất phần đồng đội sửa trong file đó.'),
  q('With the protected-branch setting from the GitLab guide, who can merge into main?|||Với thiết lập protected branch trong guide GitLab, ai được merge vào main?', ['Every developer|||Mọi developer', 'Only Maintainers|||Chỉ Maintainer', 'Nobody|||Không ai', 'Only the teacher|||Chỉ giảng viên'], 1, 'Developers and Maintainers may push; only Maintainers may merge.|||Developer và Maintainer được push; chỉ Maintainer được merge.'),
  q('What is a Git tag used for in SWP391?|||Git tag dùng để làm gì trong SWP391?', ['Starting a separate line of development that keeps getting commits|||Mở một nhánh phát triển riêng, nơi các commit mới tiếp tục được thêm', 'Marking a fixed release point, such as the source of an iteration|||Đánh dấu một điểm phát hành cố định, như mã nguồn của một iteration', 'Setting uncommitted changes aside so they can be restored later|||Tạm cất các thay đổi chưa commit để sau này khôi phục lại khi cần', 'Labelling issues to show which iteration and member they belong to|||Gắn nhãn cho issue để biết nó thuộc iteration nào và của thành viên nào'], 1, 'A tag marks a fixed point in history. It is like a branch that does not move, so in SWP391 you submit the tag URL of each iteration and the graders see exactly that source. A line of development that keeps receiving commits is a branch. Setting uncommitted changes aside is what git stash does. Sorting issues by iteration or member is done with GitLab labels, milestones and assignees.|||Tag đánh dấu một điểm cố định trong lịch sử. Nó giống một nhánh đứng yên, nên trong SWP391 bạn nộp URL tag của mỗi iteration và người chấm thấy đúng mã nguồn đó. Hướng phát triển liên tục nhận commit là branch. Cất tạm thay đổi chưa commit là việc của git stash. Phân loại issue theo iteration hay thành viên thì dùng label, milestone và assignee trên GitLab.'),
  // 24–25 testing & AI
  q('Where should the expected result of a system test case come from?|||Kết quả mong đợi của một system test case nên lấy từ đâu?', ['From the running build: run each test case and record what it shows|||Từ bản đang chạy: chạy từng test case rồi ghi lại những gì hiện ra', 'From the specification: use cases, UI spec and business rules|||Từ tài liệu đặc tả: use case, UI spec và quy tắc nghiệp vụ', 'From an AI tool: ask it to predict how each screen should behave|||Từ công cụ AI: nhờ nó đoán xem mỗi màn hình nên phản hồi ra sao', 'From the developer: ask how the screen is meant to work|||Từ người viết code: hỏi họ muốn màn hình chạy ra sao'], 1, 'The expected result states what the system should do, so it comes from the specification: use cases, UI spec and business rules. Recording what the running build shows only confirms current behaviour, bugs included. An AI tool is guessing, and its prediction is not the agreed requirement. The developer\'s intention may itself be a misreading of the requirement.|||Kết quả mong đợi cho biết hệ thống phải làm gì, nên lấy từ đặc tả: use case, UI spec và quy tắc nghiệp vụ. Ghi lại những gì bản đang chạy hiển thị chỉ xác nhận hành vi hiện có, kể cả bug. Công cụ AI chỉ đang đoán, và dự đoán đó không phải yêu cầu đã chốt. Ý định của người viết code có thể chính là chỗ họ hiểu sai yêu cầu.'),
  q('In the AI Usage Report, each evidence file must be named… and show…|||Trong AI Usage Report, mỗi file bằng chứng phải đặt tên… và thể hiện…', ['StudentID_SessionY_Activity, showing the prompt, AI response and final code|||StudentID_SessionY_Activity, gồm prompt, câu trả lời của AI và đoạn code cuối cùng', 'GroupX_SessionY_Activity, showing the prompt, AI response and student follow-up|||GroupX_SessionY_Activity, gồm prompt, câu trả lời AI và phần sinh viên xử lý tiếp', 'GroupX_IterationY_Screen, showing the AI response and the final source code|||GroupX_IterationY_Screen, gồm nguyên văn câu trả lời của AI và mã nguồn cuối cùng', 'Date_Time_ToolName, showing the prompt, AI response and teacher approval|||Date_Time_ToolName, gồm prompt, câu trả lời của AI và xác nhận của giảng viên'], 1, 'The Instruction sheet of Template5 asks for the name GroupX_SessionY_Activity, with evidence showing the prompt, the AI response and what the student did next. The follow-up shows that the output was checked and not just copied. A student ID name with final code does not match the group naming and hides that follow-up. An iteration and screen name with no prompt cannot show what was asked. A date and tool name with teacher approval is not what the template requires.|||Sheet Instruction của Template5 yêu cầu đặt tên GroupX_SessionY_Activity, bằng chứng gồm prompt, câu trả lời của AI và việc sinh viên làm tiếp. Phần xử lý tiếp cho thấy kết quả đã được kiểm tra chứ không chép nguyên. Đặt tên theo mã sinh viên kèm code cuối không đúng quy cách theo nhóm và thiếu phần xử lý đó. Tên theo iteration và màn hình mà thiếu prompt thì không biết đã hỏi gì. Tên theo ngày và công cụ kèm xác nhận của giảng viên không phải yêu cầu của template.'),
  // 26–28 presentation
  q('According to the Subject Guides, which criterion has the largest weight in the Final Presentation?|||Theo Subject Guides, tiêu chí nào có trọng số lớn nhất trong Final Presentation?', ['Team working: presentation, Q&A and how the members cooperate|||Làm việc nhóm: trình bày, Q&A và cách các thành viên phối hợp', 'Software product: the implemented functions and how well they run|||Sản phẩm phần mềm: các chức năng đã hiện thực và chúng chạy ra sao', 'Requirement analysis: the actors, use cases and their coverage|||Phân tích yêu cầu: các actor, use case và phạm vi của chúng', 'Software design: the database schema and the package structure|||Thiết kế phần mềm: schema cơ sở dữ liệu và cấu trúc package'], 1, 'Software product and implementation carries 40% of the Final Presentation, so a live demo of the main flows on clean data matters most. Team working, requirement analysis and software design each carry 20%. All three still count, but each is worth half as much as the product. The FLM syllabus of September 2026 lists AI usage and professionalism (20%) instead of team working; the product is still 40%.|||Sản phẩm và hiện thực chiếm 40% điểm Final Presentation, nên demo trực tiếp các luồng chính trên dữ liệu sạch là quan trọng nhất. Làm việc nhóm, phân tích yêu cầu và thiết kế phần mềm mỗi tiêu chí chiếm 20%. Cả ba vẫn được tính điểm, nhưng mỗi cái chỉ bằng một nửa trọng số của sản phẩm. Đề cương FLM tháng 9/2026 ghi tiêu chí dùng AI và tính chuyên nghiệp (20%) thay cho làm việc nhóm; phần sản phẩm vẫn là 40%.'),
  q('According to the presentation template, how should the Demonstration slide present each main workflow?|||Theo template thuyết trình, slide Demonstration nên trình bày mỗi luồng chính thế nào?', ['As a use case diagram that shows actors and the goals they reach|||Bằng use case diagram thể hiện các actor và mục tiêu của họ', 'As a swimlane diagram that shows the screens and the actors or roles|||Bằng sơ đồ swimlane thể hiện các màn hình và actor hoặc role', 'As a sequence diagram that shows objects and the messages between them|||Bằng sequence diagram thể hiện đối tượng và thông điệp giữa chúng', 'As a screen flow diagram that shows screens and the moves between them|||Bằng screen flow thể hiện các màn hình và đường chuyển giữa chúng'], 1, 'Template7 / Slide6 presents each main workflow as a swimlane diagram with screens and actors or roles, so viewers see who does which step on which screen. A use case diagram shows actors\' goals but not the order of steps. A sequence diagram details messages between objects at design level. A screen flow shows navigation between screens without dividing the work into actor lanes.|||Template7 / Slide6 trình bày mỗi luồng chính bằng sơ đồ swimlane có màn hình và actor hoặc role, nhờ đó người xem thấy ai làm bước nào trên màn hình nào. Use case diagram cho thấy mục tiêu của actor nhưng không thể hiện thứ tự các bước. Sequence diagram mô tả thông điệp giữa các đối tượng ở mức thiết kế. Screen flow cho thấy cách chuyển màn hình nhưng không chia việc theo làn của từng actor.'),
  q('The use-case diagram slide of the final presentation should show…|||Slide use-case diagram của buổi thuyết trình cuối kỳ nên thể hiện…', ['The UCs planned in the RDS, preferably in one overall diagram|||Các UC đã lên kế hoạch trong RDS, nên gộp vào một sơ đồ tổng', 'The UCs you have completed, preferably one diagram per actor|||Các UC nhóm đã hoàn thành, nên mỗi actor một sơ đồ', 'The UCs in the live demo flows, preferably one diagram per flow|||Các UC thuộc những luồng sẽ demo, nên mỗi luồng một sơ đồ', 'The UCs built in iteration 3, preferably one diagram per member|||Các UC làm trong iteration 3, nên mỗi thành viên một sơ đồ'], 1, 'Template7 asks for diagrams of the use cases you have completed, and one diagram per actor makes it easy to see who does what. Each UC shown should trace to a screen you can demonstrate. Planned UCs from the RDS may include unbuilt ones, which costs requirement marks. The demo flows cover just part of the finished work. Limiting the slide to iteration 3 drops UCs completed in earlier iterations, and splitting by member does not show how actors use the system.|||Template7 yêu cầu đưa sơ đồ cho các use case đã hoàn thành, và mỗi actor một sơ đồ giúp dễ thấy ai làm được gì. UC nào trên slide cũng nên truy được tới một màn hình bạn demo được. UC lên kế hoạch trong RDS có thể gồm cả phần chưa làm, khiến nhóm mất điểm phân tích yêu cầu. Các luồng demo mới là một phần công việc đã xong. Chỉ lấy iteration 3 sẽ bỏ sót UC làm ở các iteration trước, còn chia theo thành viên không cho thấy actor dùng hệ thống ra sao.'),
];

const LFE = {
  title: 'FE — Whole-course self-check (SWP391 has no written final exam)|||FE — Tự kiểm tra toàn môn (SWP391 không có thi viết cuối kỳ)',
  slug: 'swp391-final-exam-fe',
  type: 'article',
  description: 'SWP391 không có FE. Trang này là bài tự kiểm tra 28 câu phủ toàn môn: guide và cách chấm, bộ nộp và label GitLab, yêu cầu, thiết kế, CSDL, Git, kiểm thử, AI và thuyết trình cuối kỳ.',
  content: FE_CONTENT,
  quiz: { timeLimitSeconds: 2400, questions: FE_QUESTIONS },
};

export default {
  title: 'Final Exam|||Thi cuối kỳ',
  description: 'SWP391 không có bài thi PE/FE: điểm là 3 iteration (60%) + Final Presentation (40%). Hai trang giải thích thật cách chấm, cách chuẩn bị thuyết trình, và bài tự kiểm tra toàn môn.',
  lessons: [LPE, LFE],
};
