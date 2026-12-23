/**
 * SWP391 · đề cương FLM 04/09/2026 (sylID 14177) đặt cạnh bộ slide giảng viên 2024–2025. Soạn 23/12/2026.
 * Mọi con số lấy từ content/academy/_syllabus-flm/SWP391.json (mục danhGia, buoi, chung); phần slide lấy từ bài 0.2, 0.4 và 7.2.
 * bangSoSanh dùng chung cho bài 0.1 và 0.9; bangMoc1 cho bài checklist Iteration 1; nhac() là câu nhắc ngắn ở các bài khác.
 */
import { bi } from './_slides.mjs';

const link = (slug, chu) => `<a href="/courses/software-development-project/learn?lessonSlug=${slug}">${chu}</a>`;
const bang = (dau, hang) => `<table>
<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
<tbody>
${hang.map((h) => `<tr>${h.map((x, i) => (i ? `<td>${x}</td>` : `<td><strong>${x}</strong></td>`)).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const DAU_EN = ['', "Lecturer's slides, 2024–2025", 'Syllabus of 04/09/2026 (sylID 14177)'];
const DAU_VI = ['', 'Slide giảng viên 2024–2025', 'Đề cương 04/09/2026 (sylID 14177)'];

export const bangSoSanh = {
  en: bang(DAU_EN, [
    ['Milestone 1 (15%)', 'Iteration 1: requirements, design and code for each member\'s first 3–4 screens', 'Week 3, requirement analysis and design: SRS 30%, design artifacts 50%, process 20%'],
    ['Milestone 2 (20%)', 'Iteration 2: the next 3–4 screens, same full cycle, plus fixes', 'Week 8, workflows 1 and 2: working workflows 50%, codebase and database 30%, process 20%'],
    ['Milestone 3 (25%)', 'Iteration 3: the last 3–4 screens and the final package', 'Week 10, full system and testing: product 50%, testing and QA 30%, process 20%'],
    ['How a milestone is graded', 'Each member\'s LOC 70%, submitted package 30%', 'A rubric for each milestone; LOC is not mentioned'],
    ['Final presentation (40%)', 'Product 40%, requirements 20%, design 20%, <strong>team working 20%</strong>', 'Implementation 40%, requirements 20%, design 20%, <strong>AI usage and professionalism 20%</strong>'],
    ['Minimum final grade', '5/10', '4/10'],
    ['Other conditions', 'Attendance from 80%, OG from 5, no cheating', 'Attendance from 80%, ongoing average from 5, the two main workflows finished (data initiation and core functions), active contribution from 80%, no cheating (no resit)'],
  ]),
  vi: bang(DAU_VI, [
    ['Mốc 1 (15%)', 'Iteration 1: yêu cầu, thiết kế và code cho 3–4 màn hình đầu của mỗi người', 'Tuần 3, phân tích yêu cầu và thiết kế: SRS 30%, bản thiết kế 50%, quá trình 20%'],
    ['Mốc 2 (20%)', 'Iteration 2: 3–4 màn hình tiếp theo, đủ cả chu trình, kèm sửa lỗi', 'Tuần 8, workflow 1 và 2: workflow chạy được 50%, code và cơ sở dữ liệu 30%, quá trình 20%'],
    ['Mốc 3 (25%)', 'Iteration 3: 3–4 màn hình cuối và gói nộp cuối', 'Tuần 10, cả hệ thống và kiểm thử: sản phẩm 50%, kiểm thử và QA 30%, quá trình 20%'],
    ['Cách chấm một mốc', 'LOC của từng người 70%, gói nộp 30%', 'Rubric riêng cho từng mốc, không nhắc tới LOC'],
    ['Thuyết trình cuối (40%)', 'Sản phẩm 40%, yêu cầu 20%, thiết kế 20%, <strong>làm việc nhóm 20%</strong>', 'Hiện thực 40%, yêu cầu 20%, thiết kế 20%, <strong>dùng AI và tính chuyên nghiệp 20%</strong>'],
    ['Điểm sàn phần cuối', '5/10', '4/10'],
    ['Điều kiện khác', 'Đi học từ 80%, OG từ 5, không gian lận', 'Đi học từ 80%, trung bình quá trình từ 5, xong hai workflow chính (nhập dữ liệu nền và chức năng lõi), mức đóng góp từ 80%, không gian lận (không được thi lại)'],
  ]),
};

export const bangMoc1 = {
  en: bang(DAU_EN, [
    ['What it is', 'Iteration 1, a full mini-project', 'Milestone 1, requirement analysis and design'],
    ['When', '6 slots of 135 minutes', 'Week 3; the session list puts the review in sessions 19–21'],
    ['What you show', 'Each member\'s first 3–4 screens, running', 'SRS, ERD, state diagram, architecture and a consistent UI; 20 minutes per team'],
    ['How it is graded', 'LOC 70%, package 30%', 'SRS 30%, design artifacts 50%, process 20%'],
    ['Checklist on this page', 'A', 'B'],
  ]),
  vi: bang(DAU_VI, [
    ['Là gì', 'Iteration 1, một dự án nhỏ trọn vẹn', 'Mốc 1, phân tích yêu cầu và thiết kế'],
    ['Khi nào', '6 slot, mỗi slot 135 phút', 'Tuần 3; danh sách buổi học xếp phần chấm ở buổi 19–21'],
    ['Đem gì ra trình bày', '3–4 màn hình đầu của mỗi người, chạy được', 'SRS, ERD, sơ đồ trạng thái, kiến trúc và giao diện nhất quán; 20 phút mỗi nhóm'],
    ['Chấm thế nào', 'LOC 70%, gói nộp 30%', 'SRS 30%, bản thiết kế 50%, quá trình 20%'],
    ['Checklist trong trang này', 'A', 'B'],
  ]),
};

const S = {
  srs: 'swp391-2-4-srs-template', uc: 'swp391-2-2-use-case-backlog', hoi: 'swp391-2-1-elicitation-srs', ba: 'swp391-2-ai-ba-prompts',
  proto: 'swp391-2-3-business-rules-prototyping', erd: 'swp391-3-1-erd-schema', kt: 'swp391-3-2-mvc-api', sds: 'swp391-3-sds-document', g5: 'swp391-sample-g5-rds-screens-recruiter-admin',
  map: 'swp391-3-1b-association-mapping', ai7: 'swp391-3-1e-ai-mysql-schema', log: 'swp391-8-2-ai-usage-log', tuan: 'swp391-4-weekly-ai-usage-report', code: 'swp391-4-code-one-screen-mvc',
  theme: 'swp391-4-ui-themes-tds', git: 'swp391-1-4-git-client-commit-push', gop: 'swp391-4-2-code-review-integration', tpl3: 'swp391-5-2-system-test-template3', p9: 'swp391-5-4-ai-test-cases-prompt9',
  deploy: 'swp391-6-3-deploy-java-web-mailtrap', cuoi: 'swp391-7-2-report-presentation', chay: 'swp391-7-3-presentation-template-demo-qa', qa: 'swp391-p-6-cau-hoi-hoi-dong',
  nhom: 'swp391-7-1-teamwork-ethics', track: 'swp391-4-project-tracking-workbook', ck1: 'swp391-milestone-1-checklist', detai: 'swp391-0-5-ngan-hang-de-tai', moi: 'swp391-0-9-de-cuong-moi', tt: 'swp391-3-11-so-do-trang-thai',
};
const L = (k, chu) => link(S[k], chu);

export const checklistMoi = {
  en: `<h3>☐ SRS document (30%)</h3>
<ul>
<li>☐ At least <strong>15 pages</strong>: ${L('srs', '2.4 (the SRS template)')}.</li>
<li>☐ At least <strong>12 user stories</strong>: ${L('uc', '2.2 (section "Writing user stories")')}.</li>
<li>☐ Complete, and validated with AI <em>and</em> an expert: ${L('ba', '2.5 (AI as your BA)')}, ${L('hoi', '2.1 (eliciting requirements)')}.</li>
</ul>
<h3>☐ Design artifacts (50%)</h3>
<ul>
<li>☐ An ERD with at least <strong>8 entities</strong>: ${L('erd', '3.6 (ERD and normalisation)')}.</li>
<li>☐ A valid state diagram: ${L('tt', '3.11 (drawing a state diagram from zero)')}, and what the sample team left out, ${L('g5', 'S.5')}.</li>
<li>☐ A clear architecture: ${L('kt', '3.3 (MVC and layers)')}, written up in ${L('sds', '3.5 (the SDS)')}.</li>
<li>☐ A consistent UI: ${L('proto', '2.3 (prototyping)')}, ${L('theme', '4.5 (UI themes)')}.</li>
</ul>
<h3>☐ Process (20%)</h3>
<ul>
<li>☐ At least <strong>6 AI logs</strong>: ${L('log', '8.2 (a worked AI usage log)')}.</li>
<li>☐ <strong>4 weekly reports</strong> with evidence: ${L('tuan', '4.7 (the weekly report)')}. The milestone is in week 3, so ask your teacher which four reports count and on which day you present: the session list puts the review in sessions 19–21.</li>
</ul>`,
  vi: `<h3>☐ Tài liệu SRS (30%)</h3>
<ul>
<li>☐ Từ <strong>15 trang</strong>: ${L('srs', '2.4 (mẫu SRS)')}.</li>
<li>☐ Từ <strong>12 user story</strong>: ${L('uc', '2.2 (mục "Viết user story")')}.</li>
<li>☐ Đủ mục, đã kiểm lại bằng AI <em>và</em> người am hiểu nghiệp vụ: ${L('ba', '2.5 (AI làm BA)')}, ${L('hoi', '2.1 (thu thập yêu cầu)')}.</li>
</ul>
<h3>☐ Bản thiết kế (50%)</h3>
<ul>
<li>☐ ERD từ <strong>8 thực thể</strong>: ${L('erd', '3.6 (ERD và chuẩn hoá)')}.</li>
<li>☐ Sơ đồ trạng thái đúng: ${L('tt', '3.11 (vẽ sơ đồ trạng thái từ số 0)')}, và chỗ nhóm mẫu bỏ sót, ${L('g5', 'S.5')}.</li>
<li>☐ Kiến trúc rõ ràng: ${L('kt', '3.3 (MVC và phân tầng)')}, viết thành tài liệu ở ${L('sds', '3.5 (SDS)')}.</li>
<li>☐ Giao diện nhất quán: ${L('proto', '2.3 (prototype)')}, ${L('theme', '4.5 (UI theme)')}.</li>
</ul>
<h3>☐ Quá trình (20%)</h3>
<ul>
<li>☐ Từ <strong>6 nhật ký dùng AI</strong>: ${L('log', '8.2 (nhật ký AI mẫu)')}.</li>
<li>☐ <strong>4 báo cáo tuần</strong> kèm bằng chứng: ${L('tuan', '4.7 (báo cáo tuần)')}. Mốc này ở tuần 3, nên hãy hỏi giảng viên tính bốn báo cáo nào và chấm đúng ngày nào: danh sách buổi học xếp phần chấm ở buổi 19–21.</li>
</ul>`,
};

/** Hộp đính chính ở đầu bài có video nói theo slide như thể đó là bản duy nhất. `muc` = [[mốc giờ, video nói, đúng là], …]. */
export const dinhChinh = {
  en: (muc) => `<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul>${muc.map(([t, a, b]) => `<li><strong>At ${t}</strong>, the video says: ${a}<br><strong>Correct:</strong> ${b}</li>`).join('')}</ul></div>`,
  vi: (muc) => `<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul>${muc.map(([t, a, b]) => `<li><strong>Phút ${t}</strong>, video nói: ${a}<br><strong>Đúng là:</strong> ${b}</li>`).join('')}</ul></div>`,
};

/** Câu nhắc ngắn cho các bài viết theo slide giảng viên. */
export const nhac = {
  en: (y) => `<div class="callout"><strong>Two plans are in use.</strong> This lesson follows the lecturer's slides. ${y} Ask your class teacher which plan applies; ${L('moi', 'lesson 0.9')} compares the two.</div>`,
  vi: (y) => `<div class="callout"><strong>Đang có hai cách tổ chức môn.</strong> Bài này viết theo slide của giảng viên. ${y} Hãy hỏi giảng viên lớp bạn theo bản nào; ${L('moi', 'bài 0.9')} so sánh hai bản.</div>`,
};

export const L09 = {
  title: '0.9 — Starting SWP391 under the new syllabus|||0.9 — Bắt đầu SWP391 theo đề cương mới',
  slug: S.moi,
  type: 'DOCUMENT',
  isFreePreview: true,
  description: 'Bài đọc ngắn: đề cương FLM 04/09/2026 (sylID 14177) đòi gì ở tuần 3, tuần 8, tuần 10 và buổi thuyết trình cuối, mỗi việc dẫn tới bài học tương ứng.',
  content: bi(`<span class="eyebrow">Section 0 · Lesson 0.9 · FLM syllabus of 04/09/2026</span>
<h2>Starting SWP391 under the new syllabus</h2>
<p class="lead">First, ask your class teacher whether the class follows the lecturer's slides or the FLM syllabus of 04/09/2026 (sylID 14177). If it is the syllabus, the lists below show what each milestone asks for. If it is the slides, stay with lessons 0.1 to 0.8.</p>
<p>The syllabus refers to a separate Rubrics Document for every milestone. Ask your teacher for it in week 1.</p>
<h3>The two plans side by side</h3>
${bangSoSanh.en}
<h2>By week 3: milestone 1, requirements and design (15%)</h2>
<p>At each of the three milestones, a team has 20 minutes to present, demo and answer questions.</p>
${checklistMoi.en}
<p class="nhan">A workable order</p>
<ol>
<li><strong>Week 1:</strong> fix the topic with ${L('detai', 'lesson 0.7')}, list the actors and use cases, write the first user stories. Start the AI log on day one.</li>
<li><strong>Week 2:</strong> finish the 12 user stories and the business rules, draw the ERD, sketch the main screens.</li>
<li><strong>Week 3:</strong> add the state diagram and the architecture, have the SRS checked, rehearse the 20 minutes.</li>
</ol>
<p>This order is a suggestion of this course; the syllabus only sets the numbers above.</p>
<h2>By week 8: milestone 2, two workflows running (20%)</h2>
<ul>
<li><strong>Workflows (50%)</strong> — workflow 0 (register, log in, log out, forgot password), workflow 1 (create, read, update and delete the master data) and workflow 2 (the core transaction), with the main flow and at least <strong>2 exception paths</strong>: ${L('code', '4.4 (coding one screen)')}, ${L('deploy', '6.3 (e-mail with MailTrap)')}.</li>
<li><strong>Codebase and database (30%)</strong> — a layered design such as MVC, complete CRUD classes, at least <strong>10 tables</strong>, normalised, with every primary and foreign key: ${L('map', '3.7 (mapping associations)')}, ${L('ai7', '3.10 (checking an AI-made schema)')}.</li>
<li><strong>Process (20%)</strong> — at least <strong>8 commits per member</strong> and at least <strong>6 AI debugging logs</strong>: ${L('git', '1.4 (the daily Git cycle)')}, ${L('log', '8.2')}.</li>
</ul>
<h2>By week 10: milestone 3, the whole system and testing (25%)</h2>
<p>The syllabus gives the numbers below as the "Excellent" level. With less, the milestone still counts but scores lower. Higher marks in every criterion also require strong, documented AI use.</p>
<ul>
<li><strong>Product (50%)</strong> — three workflows joined together: data setup, the main flow with at least 2 exceptions, and the dashboard. The demo has to run smoothly: ${L('gop', '4.6 (integrating every day)')}, ${L('theme', '4.5 (themes with charts)')}.</li>
<li><strong>Testing and QA (30%)</strong> — at least <strong>25 test cases</strong>, some from AI and some by hand, at least <strong>80% passed</strong>, covering everything: ${L('tpl3', '5.2 (the test template)')}, ${L('p9', '5.4 (AI-generated tests)')}.</li>
<li><strong>Process (20%)</strong> — 3 milestone reports, the slides, 10 AI logs, and every member present: ${L('tuan', '4.7')}, ${L('log', '8.2')}.</li>
</ul>
<h2>After week 10: the final presentation (40%)</h2>
<p>Plan for week 11. The syllabus does not name a week, so check the schedule of the Exam Board. Each team has <strong>60 minutes</strong> for the talk and questions, at least two lecturers grade on their own, and the two scores are averaged.</p>
<p class="nhan">Before you may present</p>
<ul>
<li>Attendance of at least 80% of the contact slots.</li>
<li>An average of at least 5/10 over the three milestones.</li>
<li>The two main workflows finished: data initiation and core functions.</li>
<li>An active contribution score of at least 80% for each member, from peer review, task tracking and code records: ${L('track', '4.2 (Project Tracking)')}, ${L('nhom', '7.1 (teamwork)')}.</li>
</ul>
<p>The presentation itself needs at least <strong>4/10</strong>, and the course grade at least 5. If cheating is found you fail, with no resit. To prepare: ${L('cuoi', '7.2 (the final presentation)')}, ${L('chay', '7.3 (slides and demo script)')}, ${L('qa', 'P.6 (questions from the panel)')}.</p>
<div class="pitfall co-tieu-de"><strong>Do not drop the code in the first three weeks.</strong> Milestone 1 is graded on documents and design, but only five weeks separate it from two running workflows. One screen that saves to the database by week 4 shows the tools work.</div>`,
  `<span class="eyebrow">Mục 0 · Bài 0.9 · Đề cương FLM 04/09/2026</span>
<h2>Bắt đầu SWP391 theo đề cương mới</h2>
<p class="lead">Trước hết hãy hỏi giảng viên: lớp bạn theo slide của giảng viên hay theo đề cương FLM ngày 04/09/2026 (sylID 14177). Theo đề cương thì các danh sách dưới đây cho biết từng mốc đòi những gì. Theo slide thì cứ học bài 0.1 tới 0.8.</p>
<p>Ở mốc nào đề cương cũng dẫn tới một tài liệu rubric riêng (Rubrics Document). Hãy xin giảng viên ngay tuần 1.</p>
<h3>Hai cách tổ chức đặt cạnh nhau</h3>
${bangSoSanh.vi}
<h2>Tới tuần 3: mốc 1, yêu cầu và thiết kế (15%)</h2>
<p>Ở cả ba mốc, mỗi nhóm đều có 20 phút để trình bày, demo và trả lời câu hỏi.</p>
${checklistMoi.vi}
<p class="nhan">Một thứ tự làm được</p>
<ol>
<li><strong>Tuần 1:</strong> chốt đề tài theo ${L('detai', 'bài 0.7')}, liệt kê actor và use case, viết những user story đầu tiên. Ghi nhật ký AI ngay từ ngày đầu.</li>
<li><strong>Tuần 2:</strong> viết đủ 12 user story và business rule, vẽ ERD, phác các màn hình chính.</li>
<li><strong>Tuần 3:</strong> thêm sơ đồ trạng thái và kiến trúc, nhờ người kiểm SRS, tập nói trong 20 phút.</li>
</ol>
<p>Thứ tự này là gợi ý của khoá học; đề cương chỉ quy định các con số ở trên.</p>
<h2>Tới tuần 8: mốc 2, hai workflow chạy được (20%)</h2>
<ul>
<li><strong>Workflow (50%)</strong> — workflow 0 (đăng ký, đăng nhập, đăng xuất, quên mật khẩu), workflow 1 (thêm, xem, sửa, xoá dữ liệu nền) và workflow 2 (giao dịch cốt lõi), có luồng chính và từ <strong>2 luồng ngoại lệ</strong>: ${L('code', '4.4 (code trọn một màn hình)')}, ${L('deploy', '6.3 (gửi email bằng MailTrap)')}.</li>
<li><strong>Code và cơ sở dữ liệu (30%)</strong> — thiết kế phân tầng như MVC, lớp CRUD đầy đủ, từ <strong>10 bảng</strong>, đã chuẩn hoá, đủ khoá chính và khoá ngoại: ${L('map', '3.7 (ánh xạ quan hệ)')}, ${L('ai7', '3.10 (kiểm schema do AI sinh)')}.</li>
<li><strong>Quá trình (20%)</strong> — từ <strong>8 commit mỗi người</strong> và từ <strong>6 nhật ký gỡ lỗi bằng AI</strong>: ${L('git', '1.4 (vòng Git hằng ngày)')}, ${L('log', '8.2')}.</li>
</ul>
<h2>Tới tuần 10: mốc 3, cả hệ thống và kiểm thử (25%)</h2>
<p>Đề cương ghi các con số dưới đây cho mức "Excellent" (xuất sắc). Làm ít hơn thì mốc vẫn được tính, nhưng điểm thấp hơn. Muốn điểm cao ở mọi tiêu chí còn phải dùng AI rõ rệt và có ghi lại.</p>
<ul>
<li><strong>Sản phẩm (50%)</strong> — ba workflow nối liền nhau: nhập dữ liệu nền, luồng chính có từ 2 ngoại lệ, và dashboard. Demo phải chạy trơn tru: ${L('gop', '4.6 (tích hợp hằng ngày)')}, ${L('theme', '4.5 (theme có biểu đồ)')}.</li>
<li><strong>Kiểm thử và QA (30%)</strong> — từ <strong>25 test case</strong>, vừa do AI vừa viết tay, đạt từ <strong>80%</strong>, phủ hết chức năng: ${L('tpl3', '5.2 (mẫu test)')}, ${L('p9', '5.4 (test do AI sinh)')}.</li>
<li><strong>Quá trình (20%)</strong> — 3 báo cáo mốc, slide, 10 nhật ký AI, và có mặt đủ thành viên: ${L('tuan', '4.7')}, ${L('log', '8.2')}.</li>
</ul>
<h2>Sau tuần 10: thuyết trình cuối (40%)</h2>
<p>Hãy chuẩn bị cho tuần 11. Đề cương không ghi tuần nào, nên phải xem lịch của hội đồng thi. Mỗi nhóm có <strong>60 phút</strong> để trình bày và trả lời, ít nhất hai giảng viên chấm độc lập rồi lấy trung bình.</p>
<p class="nhan">Muốn được thuyết trình thì phải có</p>
<ul>
<li>Đi học từ 80% số slot trên lớp.</li>
<li>Trung bình ba mốc từ 5/10.</li>
<li>Xong hai workflow chính: nhập dữ liệu nền và chức năng lõi.</li>
<li>Mức đóng góp của từng người từ 80%, tính từ đánh giá chéo, theo dõi công việc và lịch sử code: ${L('track', '4.2 (Project Tracking)')}, ${L('nhom', '7.1 (làm việc nhóm)')}.</li>
</ul>
<p>Riêng buổi thuyết trình cần từ <strong>4/10</strong>, còn điểm cả môn từ 5. Bị phát hiện gian lận là trượt, không được thi lại. Để chuẩn bị: ${L('cuoi', '7.2 (thuyết trình cuối kỳ)')}, ${L('chay', '7.3 (slide và kịch bản demo)')}, ${L('qa', 'P.6 (câu hội đồng hay hỏi)')}.</p>
<div class="pitfall co-tieu-de"><strong>Đừng bỏ code trong ba tuần đầu.</strong> Mốc 1 chấm tài liệu và thiết kế, nhưng từ đó tới lúc phải có hai workflow chạy được chỉ còn năm tuần. Tuần 4 mà đã có một màn hình lưu được vào cơ sở dữ liệu thì biết chắc bộ công cụ chạy ổn.</div>`),
};
