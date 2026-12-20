/**
 * SSG104 — Communication and In-Group Working Skills (Kỹ năng giao tiếp và cộng tác).
 * Kỳ 2. Bám syllabus FPTU (12 CLO) + tài liệu Business Communication / Working in Groups
 * + chương nâng cao. Song ngữ EN/VN realtime (khối .ml-en / .ml-vi, tiêu đề EN|||VI).
 * Sơ đồ .lz-map/.lz-flow/.lz-stack. Công cụ cộng tác → Exp Hub.
 * Seed: node scripts/academy-seed-course.mjs --file ./content/academy/SSG104.mjs --apply
 */
import { b1l1 } from './ssg104/b1-l1.mjs';
import { b1l2 } from './ssg104/b1-l2.mjs';
import { b1l3 } from './ssg104/b1-l3.mjs';
import { b1l4 } from './ssg104/b1-l4.mjs';
import { b2l56 } from './ssg104/b2-l5-6.mjs';
import { b2l7 } from './ssg104/b2-l7.mjs';
import { b2l7c } from './ssg104/b2-l7-cont.mjs';
import { b2l8 } from './ssg104/b2-l8.mjs';
import { b3l9 } from './ssg104/b3-l9.mjs';
import { b3l1011 } from './ssg104/b3-l10-11.mjs';
import { b3l12 } from './ssg104/b3-l12.mjs';
import { b3l13 } from './ssg104/b3-l13.mjs';
import { b4l14 } from './ssg104/b4-l14.mjs';
import { b4l15 } from './ssg104/b4-l15.mjs';
import { b4l16 } from './ssg104/b4-l16.mjs';
import { b4l17 } from './ssg104/b4-l17.mjs';
import { b4l18 } from './ssg104/b4-l18.mjs';
import { b4l19 } from './ssg104/b4-l19.mjs';
import { b5l20 } from './ssg104/b5-l20.mjs';
import { b5l2122 } from './ssg104/b5-l21-22.mjs';
import { b5l23 } from './ssg104/b5-l23.mjs';

export default {
  semester: { code: 'KY2', name: 'Kỳ 2', ordinal: 2 },
  course: {
    syncOrder: true,
    courseCode: 'SSG104',
    thumbnailUrl: 'https://media.cuongthai.com/images/academy-covers/v3-2012/SSG104.webp',
    slug: 'communication-and-in-group-working-skills',
    title: 'Communication and In-Group Working Skills',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    shortDescription: 'The people skills that make or break a career: teamwork & group psychology, verbal & nonverbal communication, leadership, conflict management, persuasive presentations and business writing.|||Kỹ năng con người quyết định sự nghiệp: làm việc nhóm & tâm lý nhóm, giao tiếp lời & phi lời, lãnh đạo, quản lý xung đột, thuyết trình thuyết phục và viết văn bản công việc.',
    description: 'Môn kỹ năng mềm nền tảng về giao tiếp và làm việc nhóm. Học lý thuyết nhóm & tâm lý nhóm, giao tiếp hiệu quả, lãnh đạo, quản lý xung đột, thuyết trình thuyết phục và viết văn bản công việc. Nhiều bài tập nhóm và một dự án nhóm.',
    whatYouLearn: 'Phân biệt nhóm & đội, tâm lý nhóm & các giai đoạn phát triển; giao tiếp lời & phi lời, lắng nghe; lý thuyết lãnh đạo & quyền lực trong nhóm; nhận diện & quản lý xung đột; thuyết trình thuyết phục; viết email/thư/đề xuất/báo cáo; tổ chức cuộc họp; tư duy phản biện & sáng tạo; kỹ năng nghề nghiệp.',
    requirements: 'Không có môn tiên quyết. Sẵn sàng làm việc nhóm và thuyết trình — phần lớn điểm là hoạt động nhóm và dự án nhóm.',
    documentsNote: 'Sáu học liệu syllabus liệt kê: Problem Solving in Teams and Groups (Cameron W. Piercy, University of Kansas Libraries, 2019) · College Success (Lumen Learning) · Business Communication for Success (University of Minnesota, 2015, bản 2) · Working in Groups (bản 7, Pearson 2017) · Business Communication (bản 7, Thomson South-Western 2008) · slide PowerPoint của lớp. Công cụ: Internet. Kèm file syllabus gốc SSG104.pdf.',
  },
  sections: [
    /* ══════════════════ MỤC 0 — GIỚI THIỆU & HƯỚNG DẪN HỌC ══════════════════ */
    {
      title: 'Section 0 — Introduction & Study Guide|||Mục 0 — Giới thiệu môn học & Hướng dẫn học',
      description: 'Đọc trước tiên: môn học là gì, học ra sao, điều kiện qua môn và lộ trình.',
      lessons: [
        {
          title: '0.1 — About SSG104 & the course map|||0.1 — Giới thiệu SSG104 & bản đồ môn học',
          slug: 'ssg104-gioi-thieu',
          type: 'VIDEO',
          isFreePreview: true,
          description: 'Vì sao kỹ năng mềm quan trọng, và bản đồ toàn bộ môn học.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1</span>
<h2>About SSG104 — Communication and In-Group Working Skills</h2>
<p class="lead">Technical skill gets you the job; <strong>people skills</strong> get you the career. SSG104 teaches the two abilities that every workplace demands and that separate good engineers from great ones: <strong>communicating clearly</strong> and <strong>working well in a team</strong>.</p>
<p>Software is built by teams, not lone geniuses. You will spend your career in group projects, meetings, presentations and written reports. This course gives you the theory and practice to thrive in all of them — from understanding group psychology to giving a persuasive presentation and managing conflict when it arises.</p>
<h3>Course map</h3>
<div class="lz-map">
  <div class="lz-stage">Working together</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">Groups &amp; Teams</div><div class="lz-nsub">Group vs team · group psychology · stages</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Communication Skills</div><div class="lz-nsub">Verbal &amp; nonverbal · listening</div></div></div>
  <div class="lz-stage">Leading &amp; resolving</div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Leadership</div><div class="lz-nsub">Theories · power in teams</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">Conflict Management</div><div class="lz-nsub">Why conflict happens · resolving it</div></div></div>
  <div class="lz-stage">Communicating professionally</div>
  <div class="lz-node"><div class="lz-badge">5</div><div class="lz-nbody"><div class="lz-ntitle">Persuasive Presentations</div><div class="lz-nsub">Present with impact</div></div></div>
  <div class="lz-node"><div class="lz-badge">6</div><div class="lz-nbody"><div class="lz-ntitle">Business Writing &amp; Meetings</div><div class="lz-nsub">Email · report · running meetings</div></div></div>
  <div class="lz-stage">Core syllabus · Session V + the 30% Group Project</div>
  <div class="lz-node"><div class="lz-badge">★</div><div class="lz-nbody"><div class="lz-ntitle">Career exploration &amp; the group project</div><div class="lz-nsub">Sessions 45–51 (career, CLO11) and 15–21, 43–44, 54–60 (Group Project, 30%)</div></div></div>
</div>
<p>SSG104 complements <span class="badge">SSL101c</span> (study skills) and prepares you for every group project ahead — <span class="badge">PRJ301</span>, <span class="badge">SWP391</span> and beyond. These skills matter in interviews, internships and your whole professional life.</p>
<div class="callout ok">Do not underestimate a "soft" subject. Technical brilliance is wasted if you cannot explain your idea, work with your team, or present your work convincingly. These skills often decide who gets promoted — and they are learned by practicing, not just reading.</div>
<a class="link-card exphub" href="/exp-hub/ssg104-cong-cu-hoc-tap?ref=%2Fcourses%2Fcommunication-and-in-group-working-skills%2Flearn&reflabel=SSG104%20%E2%80%94%20Communication%20and%20In-Group%20Working%20Skills" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Tools for SSG104 — teamwork, slides &amp; writing</span><span class="lc-sub">Free tools for group work, presentations and reports — on Exp Hub.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1</span>
<h2>Giới thiệu SSG104 — Kỹ năng giao tiếp và cộng tác</h2>
<p class="lead">Kỹ năng kỹ thuật giúp bạn có việc; <strong>kỹ năng con người</strong> giúp bạn có sự nghiệp. SSG104 dạy hai khả năng mà mọi nơi làm việc đòi hỏi và phân biệt kỹ sư giỏi với kỹ sư xuất sắc: <strong>giao tiếp rõ ràng</strong> và <strong>làm việc nhóm tốt</strong>.</p>
<p>Phần mềm được xây bởi các đội, không phải thiên tài đơn độc. Bạn sẽ dành cả sự nghiệp trong các dự án nhóm, cuộc họp, thuyết trình và báo cáo. Môn này cho bạn lý thuyết và thực hành để phát triển trong tất cả — từ hiểu tâm lý nhóm tới thuyết trình thuyết phục và quản lý xung đột khi nó phát sinh.</p>
<h3>Bản đồ môn học</h3>
<div class="lz-map">
  <div class="lz-stage">Làm việc cùng nhau</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">Nhóm &amp; Đội</div><div class="lz-nsub">Nhóm vs đội · tâm lý nhóm · giai đoạn</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Kỹ năng giao tiếp</div><div class="lz-nsub">Lời &amp; phi lời · lắng nghe</div></div></div>
  <div class="lz-stage">Lãnh đạo &amp; giải quyết</div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Lãnh đạo</div><div class="lz-nsub">Lý thuyết · quyền lực trong nhóm</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">Quản lý xung đột</div><div class="lz-nsub">Vì sao có xung đột · giải quyết</div></div></div>
  <div class="lz-stage">Giao tiếp chuyên nghiệp</div>
  <div class="lz-node"><div class="lz-badge">5</div><div class="lz-nbody"><div class="lz-ntitle">Thuyết trình thuyết phục</div><div class="lz-nsub">Trình bày có sức nặng</div></div></div>
  <div class="lz-node"><div class="lz-badge">6</div><div class="lz-nbody"><div class="lz-ntitle">Viết công việc &amp; Họp</div><div class="lz-nsub">Email · báo cáo · điều hành họp</div></div></div>
  <div class="lz-stage">Cốt lõi syllabus · Session V + Dự án nhóm 30%</div>
  <div class="lz-node"><div class="lz-badge">★</div><div class="lz-nbody"><div class="lz-ntitle">Khám phá nghề nghiệp &amp; dự án nhóm</div><div class="lz-nsub">Session 45–51 (nghề nghiệp, CLO11) và 15–21, 43–44, 54–60 (Dự án nhóm, 30%)</div></div></div>
</div>
<p>SSG104 bổ trợ <span class="badge">SSL101c</span> (kỹ năng học) và chuẩn bị cho mọi dự án nhóm phía trước — <span class="badge">PRJ301</span>, <span class="badge">SWP391</span> và xa hơn. Các kỹ năng này quan trọng trong phỏng vấn, thực tập và cả đời làm nghề.</p>
<div class="callout ok">Đừng đánh giá thấp một môn "mềm". Tài năng kỹ thuật vô ích nếu bạn không giải thích được ý tưởng, không làm việc được với đội, hay không trình bày công việc một cách thuyết phục. Các kỹ năng này thường quyết định ai được thăng tiến — và học bằng thực hành, không chỉ đọc.</div>
<a class="link-card exphub" href="/exp-hub/ssg104-cong-cu-hoc-tap?ref=%2Fcourses%2Fcommunication-and-in-group-working-skills%2Flearn&reflabel=SSG104%20%E2%80%94%20Communication%20and%20In-Group%20Working%20Skills" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Công cụ cho SSG104 — cộng tác, slide &amp; viết</span><span class="lc-sub">Công cụ miễn phí cho làm nhóm, thuyết trình và báo cáo — trên Exp Hub.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
</div>
`,
        },
        {
          title: '0.2 — How the course is graded|||0.2 — Cách tính điểm & qua môn',
          slug: 'ssg104-dieu-kien-qua-mon',
          type: 'VIDEO',
          isFreePreview: true,
          description: 'Hoạt động, bài tập nhóm, dự án nhóm và điều kiện qua môn.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2</span>
<h2>How SSG104 is graded</h2>
<p class="lead">From the official SSG104 syllabus. This is an almost entirely <strong>on-going</strong> course — 80% is activities, group work and a project done through the term. Participation is everything.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Credits</span><span class="v">3</span></div>
  <div class="kv"><span class="k">Total hours</span><span class="v">150h <small>45h class + exam + 104.5h self-study</small></span></div>
  <div class="kv"><span class="k">Prerequisite</span><span class="v">None</span></div>
  <div class="kv"><span class="k">Grading scale</span><span class="v">10 <small>pass when average ≥ 5.0</small></span></div>
  <div class="kv"><span class="k">Exam eligibility</span><span class="v">Attend ≥ 80% of slots</span></div>
</div>
<h3>Grade structure — the six components, exactly as the syllabus lists them</h3>
<table>
  <thead><tr><th>Component</th><th>Type</th><th>Parts</th><th>Weight</th><th>Completion</th><th>Duration</th><th>CLO</th></tr></thead>
  <tbody>
    <tr><td>Activity</td><td>on-going</td><td>3</td><td>15% <small>(5% each)</small></td><td>&gt; 0</td><td>40&ndash;60&#39; each</td><td>CLO1, 2, 3, 5, 6, 7&hellip;</td></tr>
    <tr><td>Group assignment</td><td>on-going</td><td>2</td><td>20% <small>(10% each)</small></td><td>&gt; 0</td><td>60&ndash;90&#39; each</td><td>CLO8&ndash;CLO12</td></tr>
    <tr><td>Group Project</td><td>on-going</td><td>3</td><td>30% <small>(10% each)</small></td><td>&gt; 0</td><td>Week 1 &ndash; Week 10</td><td>CLO3, 4, 5, 7, 8, 9&hellip;</td></tr>
    <tr><td>Participation</td><td>on-going</td><td>1</td><td>10%</td><td>&gt; 0</td><td>&mdash;</td><td>CLO12</td></tr>
    <tr><td>Quiz</td><td>on-going</td><td>1</td><td>5%</td><td>&gt; 0</td><td>30&#39;</td><td>CLO1, 2, 3, 6, 7</td></tr>
    <tr><td>Final exam</td><td>final exam</td><td>1</td><td>20%</td><td>&ge; 4</td><td><strong>30&#39;</strong></td><td><strong>All LOs</strong></td></tr>
  </tbody>
</table>
<p>The three Group-Project parts are the proposal, the product and the presentation/report. <strong>The syllabus publishes no question count and no question type</strong> for the Quiz or the Final Exam &mdash; only the 30-minute duration of each, and that the final covers <em>all</em> twelve learning outcomes.</p>
<div class="callout warn">Three gates, not two. (1) Attend ≥ 80% of slots to be allowed to sit the final. (2) <strong>Every one of the five on-going components has completion criterion &gt; 0</strong> &mdash; a zero on the Activities, a Group Assignment, any Group-Project part, Participation or the Quiz fails the subject by itself. (3) The syllabus's own pass line: <em>&ldquo;Final exam ≥ 4, Grade Average ≥ 5/10&rdquo;</em>. With 80% on-going and most of it group-based, <strong>showing up and contributing to your team is the grade.</strong> Do your share of every group task &mdash; your teammates and your marks depend on it.</div>
<div class="callout">Note the shape of the final: <strong>30 minutes, covering all 12 CLOs</strong>. That is a fast, broad paper &mdash; it rewards knowing every chapter's vocabulary, not deep knowledge of one.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2</span>
<h2>Cách tính điểm SSG104</h2>
<p class="lead">Từ syllabus chính thức SSG104. Đây gần như hoàn toàn là môn <strong>quá trình</strong> — 80% là hoạt động, làm nhóm và một dự án làm suốt kỳ. Tham gia là tất cả.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Số tín chỉ</span><span class="v">3</span></div>
  <div class="kv"><span class="k">Tổng giờ</span><span class="v">150h <small>45h học + thi + 104.5h tự học</small></span></div>
  <div class="kv"><span class="k">Tiên quyết</span><span class="v">Không</span></div>
  <div class="kv"><span class="k">Thang điểm</span><span class="v">10 <small>qua môn khi trung bình ≥ 5.0</small></span></div>
  <div class="kv"><span class="k">Điều kiện dự thi</span><span class="v">Dự ≥ 80% số buổi</span></div>
</div>
<h3>Cấu trúc điểm — sáu thành phần, đúng như syllabus liệt kê</h3>
<table>
  <thead><tr><th>Thành phần</th><th>Loại</th><th>Số phần</th><th>Trọng số</th><th>Điều kiện hoàn thành</th><th>Thời lượng</th><th>CLO</th></tr></thead>
  <tbody>
    <tr><td>Hoạt động (Activity)</td><td>on-going</td><td>3</td><td>15% <small>(5% mỗi cái)</small></td><td>&gt; 0</td><td>40&ndash;60&#39; mỗi hoạt động</td><td>CLO1, 2, 3, 5, 6, 7&hellip;</td></tr>
    <tr><td>Bài tập nhóm (Group asm)</td><td>on-going</td><td>2</td><td>20% <small>(10% mỗi bài)</small></td><td>&gt; 0</td><td>60&ndash;90&#39; mỗi bài</td><td>CLO8&ndash;CLO12</td></tr>
    <tr><td>Dự án nhóm</td><td>on-going</td><td>3</td><td>30% <small>(10% mỗi phần)</small></td><td>&gt; 0</td><td>Tuần 1 &ndash; Tuần 10</td><td>CLO3, 4, 5, 7, 8, 9&hellip;</td></tr>
    <tr><td>Tham gia (Participation)</td><td>on-going</td><td>1</td><td>10%</td><td>&gt; 0</td><td>&mdash;</td><td>CLO12</td></tr>
    <tr><td>Quiz</td><td>on-going</td><td>1</td><td>5%</td><td>&gt; 0</td><td>30&#39;</td><td>CLO1, 2, 3, 6, 7</td></tr>
    <tr><td>Thi cuối kỳ</td><td>final exam</td><td>1</td><td>20%</td><td>&ge; 4</td><td><strong>30&#39;</strong></td><td><strong>Toàn bộ LO</strong></td></tr>
  </tbody>
</table>
<p>Ba phần của Dự án nhóm là đề xuất, sản phẩm và thuyết trình/báo cáo. <strong>Syllabus KHÔNG công bố số câu và dạng câu hỏi</strong> cho Quiz hay bài thi cuối — chỉ có thời lượng 30 phút mỗi bài, và việc bài thi cuối phủ <em>toàn bộ</em> mười hai chuẩn đầu ra.</p>
<div class="callout warn">Ba cửa, không phải hai. (1) Dự ≥ 80% số slot mới được thi cuối kỳ. (2) <strong>Cả năm thành phần quá trình đều có điều kiện hoàn thành &gt; 0</strong> — một điểm 0 ở Hoạt động, một Bài tập nhóm, một phần của Dự án nhóm, Tham gia hay Quiz là tự nó đánh trượt môn. (3) Dòng điều kiện qua môn của chính syllabus: <em>&ldquo;Final exam ≥ 4, Grade Average ≥ 5/10&rdquo;</em>. Với 80% là quá trình và phần lớn dựa vào nhóm, <strong>đi học và đóng góp cho đội chính là điểm.</strong> Làm phần của mình trong mọi việc nhóm — bạn cùng nhóm và điểm của bạn phụ thuộc vào đó.</div>
<div class="callout">Để ý hình dạng bài thi cuối: <strong>30 phút, phủ cả 12 CLO</strong>. Đó là một đề nhanh và rộng — nó thưởng cho việc nắm thuật ngữ của MỌI chương, chứ không phải hiểu sâu một chương.</div>
</div>
`,
        },
        {
          title: '0.3 — Learning outcomes (CLOs)|||0.3 — Chuẩn đầu ra (CLO)',
          slug: 'ssg104-chuan-dau-ra',
          type: 'VIDEO',
          description: 'Các kỹ năng nhà trường cam kết bạn phát triển được.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3</span>
<h2>The Course Learning Outcomes (CLOs)</h2>
<p class="lead">Each CLO is a people skill you develop and demonstrate — mostly through group work and presentations. They map onto the chapters.</p>
<table>
  <thead><tr><th>#</th><th>You will be able to…</th><th>Covered in</th></tr></thead>
  <tbody>
    <tr><td>CLO1–2</td><td>Understand teamwork, communication &amp; group psychology</td><td>Chapter 1</td></tr>
    <tr><td>CLO8</td><td>Apply verbal &amp; nonverbal communication in teams</td><td>Chapter 2</td></tr>
    <tr><td>CLO5–6</td><td>Analyse effective leaders &amp; leadership theories</td><td>Chapter 3</td></tr>
    <tr><td>CLO7</td><td>Understand &amp; manage conflict in groups</td><td>Chapter 4</td></tr>
    <tr><td>CLO9</td><td>Present a persuasive message professionally</td><td>Chapter 5</td></tr>
    <tr><td>CLO4, CLO10</td><td>Apply business writing; organize a meeting</td><td>Chapter 6</td></tr>
    <tr><td>CLO3, CLO11–12</td><td>Critical/creative thinking (sessions 10–17); career skills (sessions 45–51); apply it all (Group Project)</td><td>Session V lesson + Project</td></tr>
  </tbody>
</table>
<div class="note-ct">Almost every CLO is "apply" or "demonstrate" — you prove them by doing, in the group project and presentations. Read the concepts here, then practice them with your team.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3</span>
<h2>Chuẩn đầu ra môn học (CLO)</h2>
<p class="lead">Mỗi CLO là một kỹ năng con người bạn phát triển và thể hiện — chủ yếu qua làm nhóm và thuyết trình. Chúng khớp với các chương.</p>
<table>
  <thead><tr><th>#</th><th>Bạn sẽ làm được…</th><th>Học ở</th></tr></thead>
  <tbody>
    <tr><td>CLO1–2</td><td>Hiểu làm việc nhóm, giao tiếp &amp; tâm lý nhóm</td><td>Chương 1</td></tr>
    <tr><td>CLO8</td><td>Áp dụng giao tiếp lời &amp; phi lời trong nhóm</td><td>Chương 2</td></tr>
    <tr><td>CLO5–6</td><td>Phân tích lãnh đạo hiệu quả &amp; lý thuyết lãnh đạo</td><td>Chương 3</td></tr>
    <tr><td>CLO7</td><td>Hiểu &amp; quản lý xung đột trong nhóm</td><td>Chương 4</td></tr>
    <tr><td>CLO9</td><td>Trình bày một thông điệp thuyết phục chuyên nghiệp</td><td>Chương 5</td></tr>
    <tr><td>CLO4, CLO10</td><td>Áp dụng viết công việc; tổ chức một cuộc họp</td><td>Chương 6</td></tr>
    <tr><td>CLO3, CLO11–12</td><td>Tư duy phản biện/sáng tạo (session 10–17); kỹ năng nghề (session 45–51); áp dụng tất cả (Dự án nhóm)</td><td>Bài Phần V + Dự án</td></tr>
  </tbody>
</table>
<div class="note-ct">Gần như mọi CLO là "áp dụng" hoặc "thể hiện" — bạn chứng minh chúng bằng cách làm, trong dự án nhóm và thuyết trình. Đọc khái niệm ở đây, rồi thực hành với đội.</div>
</div>
`,
        },
        {
          title: '0.4 — Materials & how to study|||0.4 — Tài liệu & cách học',
          slug: 'ssg104-tai-lieu',
          type: 'VIDEO',
          description: 'Tài liệu, công cụ cộng tác và cách tận dụng làm việc nhóm.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.4</span>
<h2>Materials &amp; how to study</h2>
<h3>Materials</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Problem Solving in Teams and Groups — Cameron W. Piercy (University of Kansas Libraries, 2019)</div><div class="lz-ld">Open textbook on how groups work and solve problems together — cooperation, group psychology, social comparison (sessions 4–8).</div></div>
  <div class="lz-layer"><div class="lz-lt">College Success — Lumen Learning</div><div class="lz-ld">Open textbook; the source for the career-exploration sessions (45–51): career development, résumé, cover letter, interviews.</div></div>
  <div class="lz-layer"><div class="lz-lt">Business Communication for Success — University of Minnesota (2015, 2nd ed.)</div><div class="lz-ld">Practical guide to professional writing and speaking — proposals, reports, letters, meetings.</div></div>
  <div class="lz-layer"><div class="lz-lt">Working in Groups — 7th ed., Pearson 2017</div><div class="lz-ld">The theory of teams, leadership and conflict.</div></div>
  <div class="lz-layer"><div class="lz-lt">Business Communication — 7th ed., Thomson South-Western 2008</div><div class="lz-ld">A second business-writing reference listed by the syllabus.</div></div>
  <div class="lz-layer"><div class="lz-lt">PowerPoint slides</div><div class="lz-ld">The class slide deck, listed as a material in its own right.</div></div>
</div>
<h3>Tools that help teamwork</h3>
<ul>
  <li><strong>Trello / a shared task board</strong> — divide group work and track who does what.</li>
  <li><strong>Google Slides / Canva</strong> — build presentations together, in real time.</li>
  <li><strong>Grammarly</strong> — polish business emails and reports.</li>
</ul>
<h3>How to get the most from this course</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Learn</div><div class="lz-t">the concept</div><div class="lz-d">read the chapter</div></div>
  <div class="lz-step"><div class="lz-k">Practice</div><div class="lz-t">in your group</div><div class="lz-d">the real learning</div></div>
  <div class="lz-step"><div class="lz-k">Reflect</div><div class="lz-t">what worked?</div><div class="lz-d">improve next time</div></div>
</div>
<div class="callout ok">This is the rare course where the "homework" is genuinely fun and useful: you learn by collaborating, presenting and giving feedback. Lean into the group work — the skills you build here you will use in every job, forever.</div>
<a class="link-card exphub" href="/exp-hub/ssg104-cong-cu-hoc-tap?ref=%2Fcourses%2Fcommunication-and-in-group-working-skills%2Flearn&reflabel=SSG104%20%E2%80%94%20Communication%20and%20In-Group%20Working%20Skills" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Trello, Canva &amp; collaboration tools</span><span class="lc-sub">Free tools for group projects, slides and reports.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.4</span>
<h2>Tài liệu &amp; cách học</h2>
<h3>Tài liệu</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Problem Solving in Teams and Groups — Cameron W. Piercy (University of Kansas Libraries, 2019)</div><div class="lz-ld">Giáo trình mở về cách nhóm hoạt động và giải quyết vấn đề cùng nhau — hợp tác, tâm lý nhóm, so sánh xã hội (session 4–8).</div></div>
  <div class="lz-layer"><div class="lz-lt">College Success — Lumen Learning</div><div class="lz-ld">Giáo trình mở; nguồn cho phần khám phá nghề nghiệp (session 45–51): phát triển nghề, CV, thư xin việc, phỏng vấn.</div></div>
  <div class="lz-layer"><div class="lz-lt">Business Communication for Success — University of Minnesota (2015, bản 2)</div><div class="lz-ld">Hướng dẫn thực hành viết và nói chuyên nghiệp — đề xuất, báo cáo, thư, họp.</div></div>
  <div class="lz-layer"><div class="lz-lt">Working in Groups — bản 7, Pearson 2017</div><div class="lz-ld">Lý thuyết về đội, lãnh đạo và xung đột.</div></div>
  <div class="lz-layer"><div class="lz-lt">Business Communication — bản 7, Thomson South-Western 2008</div><div class="lz-ld">Tài liệu viết công việc thứ hai mà syllabus liệt kê.</div></div>
  <div class="lz-layer"><div class="lz-lt">Slide PowerPoint</div><div class="lz-ld">Bộ slide của lớp, được liệt kê là một học liệu riêng.</div></div>
</div>
<h3>Công cụ hỗ trợ làm nhóm</h3>
<ul>
  <li><strong>Trello / bảng công việc chung</strong> — chia việc nhóm và theo dõi ai làm gì.</li>
  <li><strong>Google Slides / Canva</strong> — dựng thuyết trình cùng nhau, thời gian thực.</li>
  <li><strong>Grammarly</strong> — trau chuốt email và báo cáo công việc.</li>
</ul>
<h3>Cách tận dụng tối đa môn này</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Học</div><div class="lz-t">khái niệm</div><div class="lz-d">đọc chương</div></div>
  <div class="lz-step"><div class="lz-k">Thực hành</div><div class="lz-t">trong nhóm</div><div class="lz-d">nơi học thật sự</div></div>
  <div class="lz-step"><div class="lz-k">Ngẫm</div><div class="lz-t">cái gì hiệu quả?</div><div class="lz-d">cải thiện lần sau</div></div>
</div>
<div class="callout ok">Đây là môn hiếm hoi mà "bài tập" thật sự vui và hữu ích: bạn học bằng cộng tác, thuyết trình và góp ý. Hãy dấn thân vào việc nhóm — các kỹ năng xây ở đây bạn dùng trong mọi công việc, mãi mãi.</div>
<a class="link-card exphub" href="/exp-hub/ssg104-cong-cu-hoc-tap?ref=%2Fcourses%2Fcommunication-and-in-group-working-skills%2Flearn&reflabel=SSG104%20%E2%80%94%20Communication%20and%20In-Group%20Working%20Skills" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Trello, Canva &amp; công cụ cộng tác</span><span class="lc-sub">Công cụ miễn phí cho dự án nhóm, slide và báo cáo.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
</div>
`,
        },
      ],
    },
    /* ══════════════════ Buổi 1 — Tổng quan nhóm & đội (học theo từng slide) ══════════════════ */
    {
      title: 'Session I — Group & Team Overview (slide by slide)|||Buổi 1 — Tổng quan nhóm & đội (học theo từng slide)',
      description: 'Bốn bài đầu của giáo trình, đi hết 103 slide gốc của lớp: định nghĩa nhóm/đội, hợp tác, tâm lý học nhóm, so sánh xã hội.',
      lessons: [
        {
          title: 'S1.1 — Defining Teams and Groups (41 slides)|||B1.1 — Định nghĩa nhóm và đội (41 slide)',
          slug: 'ssg104-b1-l1-nhom-doi',
          type: 'VIDEO',
          description: 'Bài 1 của buổi 1, đi hết 41 slide của thầy cô: nhóm vs đội, 7 đặc điểm, 5 mô hình đội, 4 activity trên lớp.',
          content: b1l1,
        },
        {
          title: 'S1.2 — Cooperation (12 slides)|||B1.2 — Hợp tác (12 slide)',
          slug: 'ssg104-b1-l2-hop-tac',
          type: 'VIDEO',
          description: 'Thế lưỡng nan của người tù, ba định hướng giá trị xã hội, năm yếu tố tình huống ảnh hưởng tới hợp tác.',
          content: b1l2,
        },
        {
          title: 'S1.3 — The Psychology of Groups (22 slides)|||B1.3 — Tâm lý học nhóm (22 slide)',
          slug: 'ssg104-b1-l3-tam-ly-nhom',
          type: 'VIDEO',
          description: 'Nhu cầu thuộc về, Tuckman 5 giai đoạn, social loafing, phân cực nhóm, hiệu ứng tri thức chung, groupthink.',
          content: b1l3,
        },
        {
          title: 'S1.4 — Social Comparison (28 slides)|||B1.4 — So sánh xã hội (28 slide)',
          slug: 'ssg104-b1-l4-so-sanh-xa-hoi',
          type: 'VIDEO',
          description: 'So sánh lên/xuống, mô hình SEM của Tesser, bốn yếu tố tình huống, hiệu ứng ao làng và Dunning-Kruger.',
          content: b1l4,
        },
      ],
    },
    /* ══════════════════ Buổi 2 — Tư duy & phân tích (học theo từng slide) ══════════════════ */
    {
      title: 'Session II — Thinking & Analysis (slide by slide)|||Buổi 2 — Tư duy & phân tích (học theo từng slide)',
      description: 'Thang Bloom, tư duy sáng tạo, đề xuất kinh doanh (hai phần) và tư duy phản biện — 98 slide.',
      lessons: [
        {
          title: 'S2.1 — Patterns of Thought & Creative Thinking (36 slides)|||B2.1 — Lối tư duy & tư duy sáng tạo (36 slide)',
          slug: 'ssg104-b2-l5-6-tu-duy',
          type: 'VIDEO',
          description: 'Thang Bloom sáu bậc, sáng tạo như một kỹ năng, bốn ngộ nhận, và vòng brainstorming sáu bước.',
          content: b2l56,
        },
        {
          title: 'S2.2 — Business Proposal, part 1 (20 slides)|||B2.2 — Đề xuất kinh doanh, phần 1 (20 slide)',
          slug: 'ssg104-b2-l7-de-xuat',
          type: 'VIDEO',
          description: 'Mười mục truyền thống của một đề xuất, executive summary, ethos/pathos/logos. Đây là hướng dẫn cho Dự án nhóm phần 1.',
          content: b2l7,
        },
        {
          title: 'S2.3 — Business Proposal, part 2 (18 slides)|||B2.3 — Đề xuất kinh doanh, phần 2 (18 slide)',
          slug: 'ssg104-b2-l7-de-xuat-2',
          type: 'VIDEO',
          description: 'Tiến độ có mốc ngày, kế hoạch marketing, hai bảng tài chính mẫu, đề xuất được mời vs tự gửi.',
          content: b2l7c,
        },
        {
          title: 'S2.4 — Critical Thinking Skills (24 slides)|||B2.4 — Kỹ năng tư duy phản biện (24 slide)',
          slug: 'ssg104-b2-l8-phan-bien',
          type: 'VIDEO',
          description: 'Bảng LÀ / KHÔNG PHẢI, sáu câu hỏi logic, bảng kiểm giải quyết vấn đề, bốn chiến lược đánh giá thông tin.',
          content: b2l8,
        },
      ],
    },
    /* ══════════════════ Buổi 3 — Lý thuyết nhóm & đội (học theo từng slide) ══════════════════ */
    {
      title: 'Session III — Group & Team Theory (slide by slide)|||Buổi 3 — Lý thuyết nhóm & đội (học theo từng slide)',
      description: 'Quyền lực, lãnh đạo và đội đa văn hoá, xung đột và thương lượng, xử lý căng thẳng — 113 slide.',
      lessons: [
        {
          title: 'S3.1 — Power in Teams and Groups (31 slides)|||B3.1 — Quyền lực trong nhóm và đội (31 slide)',
          slug: 'ssg104-b3-l9-quyen-luc',
          type: 'VIDEO',
          description: 'Ba dạng quyền lực của Starhawk, năm nền tảng quyền lực, ai dễ bị tác động, và cách dùng quyền lực có đạo đức.',
          content: b3l9,
        },
        {
          title: 'S3.2 — Leadership & Working in Diverse Teams (36 slides)|||B3.2 — Lãnh đạo & làm việc trong đội đa dạng (36 slide)',
          slug: 'ssg104-b3-l10-11-lanh-dao',
          type: 'VIDEO',
          description: 'Lãnh đạo vs quản lý, lãnh đạo được chỉ định vs nổi lên, và sáu chiều văn hoá Hofstede.',
          content: b3l1011,
        },
        {
          title: 'S3.3 — Conflict and Cohesion in Groups (24 slides)|||B3.3 — Xung đột và gắn kết trong nhóm (24 slide)',
          slug: 'ssg104-b3-l12-xung-dot',
          type: 'VIDEO',
          description: 'Ba điều kiện của xung đột, năm loại, mô hình bốn giai đoạn, bốn chiến lược phòng ngừa và chín chiến lược giảm thiểu.',
          content: b3l12,
        },
        {
          title: 'S3.4 — Handling stress in groups (22 slides)|||B3.4 — Xử lý căng thẳng trong nhóm (22 slide)',
          slug: 'ssg104-b3-l13-cang-thang',
          type: 'VIDEO',
          description: 'Stress tích cực và tiêu cực, triệu chứng, stress mạn tính, sáu hướng tự chăm sóc và khi nào cần tìm trợ giúp.',
          content: b3l13,
        },
      ],
    },
    /* ══════════════════ Buổi 4 — Nhóm & đội trong hành động (học theo từng slide) ══════════════════ */
    {
      title: 'Session IV — Groups & Teams in Action (slide by slide)|||Buổi 4 — Nhóm & đội trong hành động (học theo từng slide)',
      description: 'Phi ngôn ngữ, thuyết trình thuyết phục, cuộc họp, viết chuyên nghiệp, email/thư, báo cáo — 124 slide.',
      lessons: [
        {
          title: 'S4.1 — Nonverbal delivery (23 slides)|||B4.1 — Trình bày phi ngôn ngữ (23 slide)',
          slug: 'ssg104-b4-l14-phi-ngon-ngu',
          type: 'VIDEO',
          description: 'Tám loại giao tiếp phi ngôn ngữ, tam giác sân khấu, cử chỉ ba bước, bốn tiêu chí cho công cụ trực quan.',
          content: b4l14,
        },
        {
          title: 'S4.2 — Persuasive presentation (20 slides)|||B4.2 — Thuyết trình thuyết phục (20 slide)',
          slug: 'ssg104-b4-l15-thuyet-phuc',
          type: 'VIDEO',
          description: 'Thuyết phục vs tạo động lực, mười một điều cấm về đạo đức, và cấu trúc elevator speech.',
          content: b4l15,
        },
        {
          title: 'S4.3 — Groups and meetings (21 slides)|||B4.3 — Nhóm và cuộc họp (21 slide)',
          slug: 'ssg104-b4-l16-cuoc-hop',
          type: 'VIDEO',
          description: 'Sáu thành phần chương trình họp, bảng kiểm cho người dự, tám kiểu điều hành hỏng, mười lăm nguyên tắc điều hành.',
          content: b4l16,
        },
        {
          title: 'S4.4 — Professional writing (23 slides)|||B4.4 — Viết chuyên nghiệp (23 slide)',
          slug: 'ssg104-b4-l17-viet-chuyen-nghiep',
          type: 'VIDEO',
          description: 'Ba thiên kiến, mười hai điểm chuẩn bị, bốn nhóm rà tổng quát, sáu mục kiểm cụ thể, mười hai điểm rà văn phong.',
          content: b4l17,
        },
        {
          title: 'S4.5 — Business email & letter (21 slides)|||B4.5 — Email & thư công việc (21 slide)',
          slug: 'ssg104-b4-l18-email-thu',
          type: 'VIDEO',
          description: 'Mười ba quy tắc viết email, memo (nội bộ) khác thư (đối ngoại), mười lăm phần của một bức thư chuẩn.',
          content: b4l18,
        },
        {
          title: 'S4.6 — Writing a report (16 slides)|||B4.6 — Viết báo cáo (16 slide)',
          slug: 'ssg104-b4-l19-bao-cao',
          type: 'VIDEO',
          description: 'Mười tám loại báo cáo, mười thành phần chung, và bảng kiểm chất lượng mười bốn điểm cho báo cáo nhóm.',
          content: b4l19,
        },
      ],
    },
    /* ══════════════════ Buổi 5 — Khám phá nghề nghiệp (học theo từng slide) ══════════════════ */
    {
      title: 'Session V — Career Exploration (slide by slide)|||Buổi 5 — Khám phá nghề nghiệp (học theo từng slide)',
      description: 'Phát triển nghề nghiệp, CV và thư xin việc, chuẩn bị phỏng vấn — 66 slide. Nuôi cho Group Assignment 2.',
      lessons: [
        {
          title: 'S5.1 — Career development & career skills (16 slides)|||B5.1 — Phát triển nghề nghiệp & kỹ năng nghề (16 slide)',
          slug: 'ssg104-b5-l20-nghe-nghiep',
          type: 'VIDEO',
          description: 'Năm giai đoạn phát triển nghề nghiệp, bản đồ bốn bước, PDCA, và bảy nguồn tìm việc.',
          content: b5l20,
        },
        {
          title: 'S5.2 — Résumé & Cover Letter (31 slides)|||B5.2 — CV & thư xin việc (31 slide)',
          slug: 'ssg104-b5-l21-22-cv',
          type: 'VIDEO',
          description: 'Bốn định dạng CV, chín điều tuyệt đối không đưa vào hồ sơ, công thức AIDA và khung ba đoạn của thư xin việc.',
          content: b5l2122,
        },
        {
          title: 'S5.3 — Job Interview Preparation (19 slides)|||B5.3 — Chuẩn bị phỏng vấn xin việc (19 slide)',
          slug: 'ssg104-b5-l23-phong-van',
          type: 'VIDEO',
          description: 'Bảy kiểu phỏng vấn, câu hỏi truyền thống và theo hành vi, bốn câu hỏi KHÔNG được phép hỏi, và chín câu bạn sẽ gặp.',
          content: b5l23,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 1 — NHÓM & ĐỘI ══════════════════ */
    {
      title: 'Chapter 1 — Groups & Teams|||Chương 1 — Nhóm & Đội',
      description: 'Phân biệt nhóm và đội, tâm lý nhóm và các giai đoạn phát triển.',
      lessons: [
        {
          title: '1.1 — Group vs team & how teams form|||1.1 — Nhóm vs đội & cách đội hình thành',
          slug: 'ssg104-1-1-nhom-doi',
          type: 'VIDEO',
          description: 'Khác biệt nhóm/đội và bốn giai đoạn phát triển của một đội.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1</span>
<h2>A group is not a team</h2>
<p class="lead">People often use "group" and "team" interchangeably, but they differ (CLO1). A <strong>group</strong> is people who happen to be together; a <strong>team</strong> is people working toward a <em>shared goal</em>, with complementary roles and mutual accountability. Turning a group into a team is the heart of this course.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Group</div><div class="lz-ld">Individuals sharing a space or category. Each works on their own; success is individual.</div></div>
  <div class="lz-layer"><div class="lz-lt">Team</div><div class="lz-ld">Members with a common goal, interdependent roles, and shared responsibility for the result.</div></div>
</div>
<h3>How teams develop — Tuckman&#39;s stages</h3>
<p>Teams do not become effective instantly (CLO2). They typically pass through predictable stages:</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Forming</div><div class="lz-t">polite, uncertain</div><div class="lz-d">getting to know each other</div></div>
  <div class="lz-step"><div class="lz-k">Storming</div><div class="lz-t">conflict emerges</div><div class="lz-d">differing ideas &amp; roles clash</div></div>
  <div class="lz-step"><div class="lz-k">Norming</div><div class="lz-t">agree on norms</div><div class="lz-d">roles settle, trust grows</div></div>
  <div class="lz-step"><div class="lz-k">Performing</div><div class="lz-t">high productivity</div><div class="lz-d">the team clicks</div></div>
</div>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>Psychological safety beats talent.</b> Google&#39;s Project Aristotle studied 180+ teams and found the top predictor of a high-performing team was not who was on it, but <em>psychological safety</em> — members feeling safe to speak up, ask questions and admit mistakes without being punished. A team of average people who feel safe will outperform a team of stars who do not. <em>The syllabus lists Tuckman&#39;s stages but not what actually makes the &quot;performing&quot; stage possible.</em></div>
<div class="callout ok">Knowing these stages is powerful: when your group project hits the "storming" phase and everyone disagrees, that is normal — not failure. Push through it (with the conflict skills of Chapter 4) and you reach "performing." Every strong team went through storming first.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1</span>
<h2>Nhóm không phải là đội</h2>
<p class="lead">Người ta thường dùng "nhóm" và "đội" như nhau, nhưng chúng khác (CLO1). Một <strong>nhóm (group)</strong> là những người tình cờ ở cùng nhau; một <strong>đội (team)</strong> là những người làm việc hướng tới một <em>mục tiêu chung</em>, với vai trò bổ trợ và trách nhiệm chung. Biến một nhóm thành một đội là trái tim của môn này.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Nhóm</div><div class="lz-ld">Các cá nhân chia sẻ một không gian hay phân loại. Mỗi người làm việc riêng; thành công là cá nhân.</div></div>
  <div class="lz-layer"><div class="lz-lt">Đội</div><div class="lz-ld">Thành viên có mục tiêu chung, vai trò phụ thuộc lẫn nhau, và trách nhiệm chung cho kết quả.</div></div>
</div>
<h3>Đội phát triển thế nào — các giai đoạn Tuckman</h3>
<p>Đội không trở nên hiệu quả ngay (CLO2). Chúng thường đi qua các giai đoạn dự đoán được:</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Hình thành</div><div class="lz-t">lịch sự, chưa chắc</div><div class="lz-d">làm quen nhau</div></div>
  <div class="lz-step"><div class="lz-k">Bão tố</div><div class="lz-t">xung đột nổi lên</div><div class="lz-d">ý tưởng &amp; vai trò va nhau</div></div>
  <div class="lz-step"><div class="lz-k">Chuẩn hoá</div><div class="lz-t">thống nhất quy tắc</div><div class="lz-d">vai trò ổn định, tin tưởng lớn lên</div></div>
  <div class="lz-step"><div class="lz-k">Hoạt động</div><div class="lz-t">năng suất cao</div><div class="lz-d">đội ăn ý</div></div>
</div>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>An toàn tâm lý thắng tài năng.</b> Dự án Aristotle của Google nghiên cứu hơn 180 đội và phát hiện yếu tố dự báo hàng đầu của một đội hiệu suất cao không phải là ai trong đội, mà là <em>an toàn tâm lý</em> — thành viên cảm thấy an toàn để lên tiếng, đặt câu hỏi và thừa nhận sai lầm mà không bị trừng phạt. Một đội người bình thường thấy an toàn sẽ thắng một đội ngôi sao không dám nói. <em>Syllabus liệt kê các giai đoạn Tuckman nhưng không nói điều gì thực sự làm cho giai đoạn &quot;hoạt động&quot; khả thi.</em></div>
<div class="callout ok">Biết các giai đoạn này rất hữu ích: khi dự án nhóm của bạn tới pha "bão tố" và ai cũng bất đồng, đó là bình thường — không phải thất bại. Vượt qua nó (với kỹ năng xung đột ở Chương 4) và bạn tới "hoạt động". Mọi đội mạnh đều đi qua bão tố trước.</div>
</div>
`,
        },
        {
          title: 'Chapter 1 Quiz|||Quiz chương 1',
          slug: 'ssg104-quiz-ch1',
          type: 'QUIZ',
          description: 'Kiểm tra nhanh: nhóm vs đội, các giai đoạn Tuckman.',
          quiz: {
            timeLimitSeconds: 240,
            questions: [
              { question: 'The key difference between a group and a team is…|||Khác biệt then chốt giữa nhóm và đội là…', options: ['size|||kích thước', 'a team shares a common goal with interdependent roles|||đội có mục tiêu chung với vai trò phụ thuộc lẫn nhau', 'a group is bigger|||nhóm lớn hơn', 'there is no difference|||không có khác biệt'], correctIndex: 1, points: 1 },
              { question: 'The correct order of Tuckman\'s stages is…|||Thứ tự đúng các giai đoạn Tuckman là…', options: ['Storming → Forming → Norming → Performing', 'Forming → Storming → Norming → Performing', 'Norming → Forming → Storming → Performing', 'Performing → Forming → Storming → Norming'], correctIndex: 1, points: 1 },
              { question: 'In which stage does conflict typically emerge?|||Xung đột thường nổi lên ở giai đoạn nào?', options: ['Forming|||Hình thành', 'Storming|||Bão tố', 'Norming|||Chuẩn hoá', 'Performing|||Hoạt động'], correctIndex: 1, points: 1 },
              { question: 'When your team hits the storming stage, you should…|||Khi đội bạn tới giai đoạn bão tố, bạn nên…', options: ['give up — it failed|||bỏ cuộc — đội hỏng', 'recognize it as normal and work through it|||nhận ra đó là bình thường và vượt qua', 'remove all members|||loại mọi thành viên', 'skip to performing|||nhảy tới hoạt động'], correctIndex: 1, points: 1 },
            ],
          },
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 2 — KỸ NĂNG GIAO TIẾP ══════════════════ */
    {
      title: 'Chapter 2 — Communication Skills|||Chương 2 — Kỹ năng giao tiếp',
      description: 'Giao tiếp lời & phi lời và nghệ thuật lắng nghe chủ động.',
      lessons: [
        {
          title: '2.1 — Verbal, nonverbal & listening|||2.1 — Lời, phi lời & lắng nghe',
          slug: 'ssg104-2-1-giao-tiep',
          type: 'VIDEO',
          description: 'Thông điệp không chỉ là lời nói; và lắng nghe chủ động là kỹ năng.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1</span>
<h2>Communication is more than words</h2>
<p class="lead">Effective communication (CLO8) has two channels: <strong>verbal</strong> (the words) and <strong>nonverbal</strong> (tone, body language, facial expression). Famously, much of a message&#39;s impact comes from <em>how</em> you say it, not just what you say.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Verbal</div><div class="lz-ld">The actual words. Be clear, concise, and appropriate to your audience (as in SSL101c).</div></div>
  <div class="lz-layer"><div class="lz-lt">Nonverbal</div><div class="lz-ld">Tone of voice, eye contact, posture, gestures, facial expression. Often speaks louder than words — and reveals confidence or nervousness.</div></div>
</div>
<h3>Active listening — the underrated half</h3>
<p>Communication is two-way. <strong>Active listening</strong> means fully focusing on the speaker, not just waiting to talk. It builds trust and prevents misunderstandings — a superpower in teamwork.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Focus</div><div class="lz-t">give full attention</div><div class="lz-d">phone down, eyes up</div></div>
  <div class="lz-step"><div class="lz-k">Reflect</div><div class="lz-t">paraphrase back</div><div class="lz-d">"so you mean…?"</div></div>
  <div class="lz-step"><div class="lz-k">Clarify</div><div class="lz-t">ask questions</div><div class="lz-d">confirm understanding</div></div>
</div>
<div class="pitfall">Communication barriers derail teams: assuming instead of asking, distractions, jargon the other person does not know, or letting emotions hijack the message. Naming a barrier is the first step to removing it.</div>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>The &quot;7-38-55 rule&quot; is real — but misused.</b> Albert Mehrabian&#39;s famous figures (7% words, 38% tone, 55% body language) apply <em>only</em> to communicating feelings and attitudes when the words contradict the tone — not to messages in general. Concluding &quot;words barely matter&quot; is wrong. The real lesson: when your verbal and nonverbal signals clash, people believe the nonverbal one. <em>Textbooks quote the numbers as a universal law; knowing their narrow scope stops you misapplying them.</em></div>
<div class="note-ct">In a team, most problems are really <em>communication</em> problems. Saying clearly what you mean, and truly listening to teammates, prevents the misunderstandings that cause missed deadlines and conflict (Chapter 4).</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1</span>
<h2>Giao tiếp không chỉ là lời nói</h2>
<p class="lead">Giao tiếp hiệu quả (CLO8) có hai kênh: <strong>lời (verbal)</strong> (từ ngữ) và <strong>phi lời (nonverbal)</strong> (giọng điệu, ngôn ngữ cơ thể, nét mặt). Nổi tiếng là phần lớn tác động của một thông điệp đến từ <em>cách</em> bạn nói, không chỉ điều bạn nói.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Lời (verbal)</div><div class="lz-ld">Từ ngữ thực tế. Rõ ràng, súc tích, và phù hợp người nghe (như SSL101c).</div></div>
  <div class="lz-layer"><div class="lz-lt">Phi lời (nonverbal)</div><div class="lz-ld">Giọng điệu, giao tiếp mắt, tư thế, cử chỉ, nét mặt. Thường nói to hơn lời — và tiết lộ sự tự tin hay lo lắng.</div></div>
</div>
<h3>Lắng nghe chủ động — nửa bị đánh giá thấp</h3>
<p>Giao tiếp là hai chiều. <strong>Lắng nghe chủ động (active listening)</strong> nghĩa là tập trung hoàn toàn vào người nói, không chỉ chờ tới lượt nói. Nó xây dựng tin tưởng và ngăn hiểu lầm — một siêu năng lực trong làm việc nhóm.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Tập trung</div><div class="lz-t">dồn hết chú ý</div><div class="lz-d">cất điện thoại, ngước mắt lên</div></div>
  <div class="lz-step"><div class="lz-k">Phản hồi</div><div class="lz-t">diễn giải lại</div><div class="lz-d">"vậy ý bạn là…?"</div></div>
  <div class="lz-step"><div class="lz-k">Làm rõ</div><div class="lz-t">đặt câu hỏi</div><div class="lz-d">xác nhận đã hiểu</div></div>
</div>
<div class="pitfall">Rào cản giao tiếp làm hỏng đội: giả định thay vì hỏi, xao nhãng, thuật ngữ người kia không biết, hoặc để cảm xúc chiếm lấy thông điệp. Gọi tên một rào cản là bước đầu để gỡ nó.</div>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>&quot;Quy tắc 7-38-55&quot; có thật — nhưng bị dùng sai.</b> Các con số nổi tiếng của Albert Mehrabian (7% từ ngữ, 38% giọng điệu, 55% ngôn ngữ cơ thể) chỉ áp dụng khi truyền đạt cảm xúc và thái độ mà lời nói mâu thuẫn với giọng điệu — không phải cho mọi thông điệp. Kết luận &quot;từ ngữ gần như vô nghĩa&quot; là sai. Bài học thật: khi tín hiệu lời và phi lời của bạn xung khắc, người ta tin cái phi lời. <em>Giáo trình trích các con số như một định luật phổ quát; hiểu phạm vi hẹp của chúng giúp bạn không áp dụng sai.</em></div>
<div class="note-ct">Trong một đội, phần lớn vấn đề thực ra là vấn đề <em>giao tiếp</em>. Nói rõ điều bạn muốn, và thực sự lắng nghe đồng đội, ngăn các hiểu lầm gây trễ hạn và xung đột (Chương 4).</div>
</div>
`,
        },
        {
          title: 'Chapter 2 Quiz|||Quiz chương 2',
          slug: 'ssg104-quiz-ch2',
          type: 'QUIZ',
          description: 'Kiểm tra nhanh: lời vs phi lời, lắng nghe chủ động, rào cản.',
          quiz: {
            timeLimitSeconds: 240,
            questions: [
              { question: 'Nonverbal communication includes…|||Giao tiếp phi lời gồm…', options: ['the exact words|||từ ngữ chính xác', 'tone, body language, facial expression|||giọng điệu, ngôn ngữ cơ thể, nét mặt', 'email text|||văn bản email', 'a written report|||một báo cáo viết'], correctIndex: 1, points: 1 },
              { question: 'Active listening means…|||Lắng nghe chủ động nghĩa là…', options: ['waiting for your turn to talk|||chờ tới lượt nói', 'fully focusing on the speaker and reflecting back|||tập trung hoàn toàn vào người nói và phản hồi lại', 'interrupting to correct them|||ngắt lời để sửa họ', 'multitasking|||làm nhiều việc cùng lúc'], correctIndex: 1, points: 1 },
              { question: 'A common communication barrier is…|||Một rào cản giao tiếp phổ biến là…', options: ['listening carefully|||lắng nghe cẩn thận', 'assuming instead of asking|||giả định thay vì hỏi', 'clear wording|||dùng từ rõ ràng', 'eye contact|||giao tiếp mắt'], correctIndex: 1, points: 1 },
              { question: 'Most team problems are actually…|||Phần lớn vấn đề của đội thực ra là…', options: ['communication problems|||vấn đề giao tiếp', 'technical bugs|||lỗi kỹ thuật', 'budget issues|||vấn đề ngân sách', 'hardware failures|||hỏng phần cứng'], correctIndex: 0, points: 1 },
            ],
          },
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 3 — LÃNH ĐẠO ══════════════════ */
    {
      title: 'Chapter 3 — Leadership|||Chương 3 — Lãnh đạo',
      description: 'Lý thuyết lãnh đạo, phong cách và quyền lực trong nhóm.',
      lessons: [
        {
          title: '3.1 — Leadership styles & power in teams|||3.1 — Phong cách lãnh đạo & quyền lực trong nhóm',
          slug: 'ssg104-3-1-lanh-dao',
          type: 'VIDEO',
          description: 'Các phong cách lãnh đạo và các loại quyền lực trong một đội.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1</span>
<h2>What makes an effective leader?</h2>
<p class="lead">Leadership (CLO5, CLO6) is not a title — it is the ability to guide a team toward a goal. There is no single "best" style; effective leaders adapt to the situation and the people.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Autocratic</div><div class="lz-ld">The leader decides alone. Fast, useful in a crisis — but demotivating if overused.</div></div>
  <div class="lz-layer"><div class="lz-lt">Democratic</div><div class="lz-ld">The leader involves the team in decisions. Builds buy-in and better ideas — but slower.</div></div>
  <div class="lz-layer"><div class="lz-lt">Laissez-faire</div><div class="lz-ld">The leader gives freedom, minimal direction. Great for skilled, self-driven teams; risky for beginners.</div></div>
</div>
<h3>Power in teams</h3>
<p>Leaders (and members) have different <strong>sources of power</strong>. Recognizing them helps you understand team dynamics:</p>
<table>
  <thead><tr><th>Type of power</th><th>Comes from</th></tr></thead>
  <tbody>
    <tr><td>Legitimate</td><td>An official position/role</td></tr>
    <tr><td>Expert</td><td>Knowledge &amp; skill others need</td></tr>
    <tr><td>Referent</td><td>Being respected &amp; liked (charisma)</td></tr>
    <tr><td>Reward / Coercive</td><td>Ability to give rewards or penalties</td></tr>
  </tbody>
</table>
<div class="callout"><span class="badge">Syllabus CLO6 · sessions 23–24</span> <b>Match your style to the person, not your preference.</b> Hersey and Blanchard&#39;s <em>Situational Leadership</em> model says the best style depends on a follower&#39;s competence and commitment for a given task: direct a nervous beginner, coach a learner, support a capable-but-unsure member, and delegate to an expert. Great leaders switch styles within one team, sometimes within one hour. <em>This is core material, not an extra: CLO6 is &ldquo;understand leadership theories and the model of leadership effectiveness&rdquo;, and Situational Leadership is one of those models. The autocratic / democratic / laissez-faire trio above is a common textbook classification, not a list the syllabus itself prescribes &mdash; so learn the theories (trait, behavioural, contingency, transformational) alongside it.</em></div>
<div class="callout ok">The most respected leaders rely on <strong>expert</strong> and <strong>referent</strong> power — earned through competence and trust — rather than just position or coercion. In a student group project, the real leader is often whoever the team trusts, not whoever was assigned the role.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1</span>
<h2>Điều gì làm nên một lãnh đạo hiệu quả?</h2>
<p class="lead">Lãnh đạo (CLO5, CLO6) không phải một chức danh — mà là khả năng dẫn dắt một đội tới mục tiêu. Không có phong cách "tốt nhất" duy nhất; lãnh đạo hiệu quả thích nghi với tình huống và con người.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Độc đoán (autocratic)</div><div class="lz-ld">Lãnh đạo tự quyết một mình. Nhanh, hữu ích khi khủng hoảng — nhưng làm mất động lực nếu lạm dụng.</div></div>
  <div class="lz-layer"><div class="lz-lt">Dân chủ (democratic)</div><div class="lz-ld">Lãnh đạo lôi kéo đội vào quyết định. Xây sự đồng thuận và ý tưởng tốt hơn — nhưng chậm hơn.</div></div>
  <div class="lz-layer"><div class="lz-lt">Thả lỏng (laissez-faire)</div><div class="lz-ld">Lãnh đạo cho tự do, ít chỉ đạo. Tuyệt cho đội giỏi, tự thân vận động; rủi ro với người mới.</div></div>
</div>
<h3>Quyền lực trong nhóm</h3>
<p>Lãnh đạo (và thành viên) có các <strong>nguồn quyền lực</strong> khác nhau. Nhận ra chúng giúp bạn hiểu động lực nhóm:</p>
<table>
  <thead><tr><th>Loại quyền lực</th><th>Đến từ</th></tr></thead>
  <tbody>
    <tr><td>Chính danh</td><td>Một vị trí/vai trò chính thức</td></tr>
    <tr><td>Chuyên môn</td><td>Kiến thức &amp; kỹ năng người khác cần</td></tr>
    <tr><td>Tham chiếu</td><td>Được tôn trọng &amp; yêu mến (sức hút)</td></tr>
    <tr><td>Thưởng / Cưỡng chế</td><td>Khả năng cho thưởng hoặc phạt</td></tr>
  </tbody>
</table>
<div class="callout"><span class="badge">Syllabus CLO6 · session 23–24</span> <b>Chọn phong cách theo người, không theo sở thích của bạn.</b> Mô hình <em>Lãnh đạo tình huống</em> của Hersey và Blanchard nói phong cách tốt nhất tuỳ vào năng lực và cam kết của người theo với một nhiệm vụ cụ thể: chỉ dẫn người mới đang lo lắng, kèm cặp người đang học, hỗ trợ người có khả năng nhưng chưa chắc, và uỷ quyền cho chuyên gia. Lãnh đạo giỏi đổi phong cách trong cùng một đội, đôi khi trong cùng một giờ. <em>Đây là nội dung cốt lõi, không phải phần thêm: CLO6 là &ldquo;hiểu các lý thuyết lãnh đạo và mô hình hiệu quả lãnh đạo&rdquo;, và Lãnh đạo tình huống chính là một trong các mô hình đó. Bộ ba độc đoán / dân chủ / thả lỏng ở trên là cách phân loại phổ biến trong sách giáo khoa, KHÔNG phải danh sách syllabus quy định &mdash; nên hãy học kèm cả các lý thuyết (đặc điểm, hành vi, ngẫu nhiên, chuyển hoá).</em></div>
<div class="callout ok">Các lãnh đạo được tôn trọng nhất dựa vào quyền lực <strong>chuyên môn</strong> và <strong>tham chiếu</strong> — giành được qua năng lực và tin tưởng — hơn là chỉ vị trí hay cưỡng chế. Trong một dự án nhóm sinh viên, lãnh đạo thật thường là người đội tin tưởng, không phải người được giao vai trò.</div>
</div>
`,
        },
        {
          title: 'Chapter 3 Quiz|||Quiz chương 3',
          slug: 'ssg104-quiz-ch3',
          type: 'QUIZ',
          description: 'Kiểm tra nhanh: phong cách lãnh đạo, các nguồn quyền lực.',
          quiz: {
            timeLimitSeconds: 240,
            questions: [
              { question: 'Which leadership style involves the team in decisions?|||Phong cách lãnh đạo nào lôi kéo đội vào quyết định?', options: ['Autocratic|||Độc đoán', 'Democratic|||Dân chủ', 'Laissez-faire|||Thả lỏng', 'None|||Không cái nào'], correctIndex: 1, points: 1 },
              { question: 'There is… single best leadership style.|||Có… một phong cách lãnh đạo tốt nhất duy nhất.', options: ['one|||một', 'no (leaders adapt to the situation)|||không (lãnh đạo thích nghi tình huống)', 'always autocratic|||luôn là độc đoán', 'always laissez-faire|||luôn là thả lỏng'], correctIndex: 1, points: 1 },
              { question: 'Power that comes from knowledge and skill is…|||Quyền lực đến từ kiến thức và kỹ năng là…', options: ['legitimate power|||quyền lực chính danh', 'expert power|||quyền lực chuyên môn', 'coercive power|||quyền lực cưỡng chế', 'reward power|||quyền lực thưởng'], correctIndex: 1, points: 1 },
              { question: 'The most respected leaders tend to rely on…|||Các lãnh đạo được tôn trọng nhất thường dựa vào…', options: ['coercion and position only|||chỉ cưỡng chế và vị trí', 'expert and referent power|||quyền lực chuyên môn và tham chiếu', 'punishments|||hình phạt', 'their title alone|||chỉ chức danh'], correctIndex: 1, points: 1 },
            ],
          },
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 4 — QUẢN LÝ XUNG ĐỘT ══════════════════ */
    {
      title: 'Chapter 4 — Conflict Management|||Chương 4 — Quản lý xung đột',
      description: 'Xung đột phát sinh ra sao và các phong cách giải quyết.',
      lessons: [
        {
          title: '4.1 — Understanding & resolving conflict|||4.1 — Hiểu & giải quyết xung đột',
          slug: 'ssg104-4-1-xung-dot',
          type: 'VIDEO',
          description: 'Nguồn gốc xung đột và năm phong cách xử lý (Thomas-Kilmann).',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1</span>
<h2>Conflict is normal — and can be useful</h2>
<p class="lead">Whenever people work together, conflict happens (CLO7). It is not automatically bad: <em>task conflict</em> (disagreeing about ideas) can produce better decisions. The danger is <em>relationship conflict</em> (personal friction). The skill is managing conflict so it strengthens the team rather than breaking it.</p>
<h3>Common sources of conflict</h3>
<ul>
  <li>Unclear goals or roles (who does what?).</li>
  <li>Different working styles or values.</li>
  <li>Scarce resources or unequal workload.</li>
  <li>Poor communication (Chapter 2!) and misunderstandings.</li>
</ul>
<h3>Five ways to handle conflict (Thomas-Kilmann)</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Competing</div><div class="lz-ld">Pursue your own goal at others&#39; expense. Fast, but damages relationships.</div></div>
  <div class="lz-layer"><div class="lz-lt">Avoiding</div><div class="lz-ld">Sidestep the issue. Sometimes buys time, but unresolved conflict festers.</div></div>
  <div class="lz-layer"><div class="lz-lt">Accommodating</div><div class="lz-ld">Give in to keep harmony. Good for minor issues, bad if you always yield.</div></div>
  <div class="lz-layer"><div class="lz-lt">Compromising</div><div class="lz-ld">Both sides give a little. A quick, fair-enough middle ground.</div></div>
  <div class="lz-layer"><div class="lz-lt">Collaborating</div><div class="lz-ld">Work together for a win-win that satisfies everyone. The ideal — but takes time &amp; trust.</div></div>
</div>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>Even &quot;good&quot; conflict has a ceiling.</b> A large meta-analysis by De Dreu and Weingart found that <em>both</em> relationship and task conflict tend to hurt team performance and satisfaction — the hoped-for benefit of task conflict is smaller and more fragile than people assume. A little debate about ideas helps; too much of any conflict, or conflict that turns personal, drags a team down. <em>The lead paragraph above &mdash; this course&#39;s own wording, not a line from the syllabus &mdash; says task conflict &ldquo;can produce better decisions&rdquo;. The research adds the crucial caveat: the effect is weak and easily tips negative.</em></div>
<div class="callout ok">There is no single right style — but <strong>collaborating</strong> (win-win) is usually best for a team you will keep working with. When your group project hits a disagreement, focus on the shared goal, listen actively (Chapter 2), and look for a solution everyone can support.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1</span>
<h2>Xung đột là bình thường — và có thể hữu ích</h2>
<p class="lead">Bất cứ khi nào người ta làm việc cùng nhau, xung đột xảy ra (CLO7). Nó không tự động xấu: <em>xung đột công việc</em> (bất đồng về ý tưởng) có thể tạo quyết định tốt hơn. Nguy hiểm là <em>xung đột quan hệ</em> (mâu thuẫn cá nhân). Kỹ năng là quản lý xung đột để nó làm mạnh đội thay vì phá vỡ.</p>
<h3>Các nguồn xung đột phổ biến</h3>
<ul>
  <li>Mục tiêu hay vai trò không rõ (ai làm gì?).</li>
  <li>Phong cách làm việc hay giá trị khác nhau.</li>
  <li>Tài nguyên khan hiếm hoặc khối lượng việc không đều.</li>
  <li>Giao tiếp kém (Chương 2!) và hiểu lầm.</li>
</ul>
<h3>Năm cách xử lý xung đột (Thomas-Kilmann)</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Cạnh tranh (competing)</div><div class="lz-ld">Theo đuổi mục tiêu của mình bất chấp người khác. Nhanh, nhưng làm hỏng quan hệ.</div></div>
  <div class="lz-layer"><div class="lz-lt">Né tránh (avoiding)</div><div class="lz-ld">Lảng tránh vấn đề. Đôi khi mua thời gian, nhưng xung đột chưa giải quyết sẽ âm ỉ.</div></div>
  <div class="lz-layer"><div class="lz-lt">Nhượng bộ (accommodating)</div><div class="lz-ld">Nhường để giữ hoà khí. Tốt cho việc nhỏ, xấu nếu luôn nhường.</div></div>
  <div class="lz-layer"><div class="lz-lt">Thoả hiệp (compromising)</div><div class="lz-ld">Cả hai bên nhường một chút. Một điểm giữa nhanh, đủ công bằng.</div></div>
  <div class="lz-layer"><div class="lz-lt">Hợp tác (collaborating)</div><div class="lz-ld">Làm việc cùng nhau cho một win-win thoả mãn tất cả. Lý tưởng — nhưng cần thời gian &amp; tin tưởng.</div></div>
</div>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>Ngay cả xung đột &quot;tốt&quot; cũng có trần.</b> Một phân tích tổng hợp lớn của De Dreu và Weingart phát hiện <em>cả</em> xung đột quan hệ lẫn xung đột công việc đều có xu hướng làm hại hiệu suất và sự hài lòng của đội — lợi ích kỳ vọng của xung đột công việc nhỏ và mong manh hơn ta tưởng. Một chút tranh luận về ý tưởng thì tốt; quá nhiều xung đột bất kỳ loại nào, hay xung đột hoá cá nhân, đều kéo đội xuống. <em>Đoạn mở đầu ở trên &mdash; câu chữ của chính khóa học này, không phải một dòng trong syllabus &mdash; nói xung đột công việc &ldquo;có thể tạo quyết định tốt hơn&rdquo;. Nghiên cứu bổ sung cảnh báo quan trọng: hiệu ứng đó yếu và dễ trượt sang tiêu cực.</em></div>
<div class="callout ok">Không có phong cách đúng duy nhất — nhưng <strong>hợp tác</strong> (win-win) thường tốt nhất cho một đội bạn sẽ tiếp tục làm cùng. Khi dự án nhóm gặp bất đồng, tập trung vào mục tiêu chung, lắng nghe chủ động (Chương 2), và tìm một giải pháp mọi người ủng hộ được.</div>
</div>
`,
        },
        {
          title: 'Chapter 4 Quiz|||Quiz chương 4',
          slug: 'ssg104-quiz-ch4',
          type: 'QUIZ',
          description: 'Kiểm tra nhanh: task vs relationship conflict, 5 phong cách.',
          quiz: {
            timeLimitSeconds: 240,
            questions: [
              { question: 'Which type of conflict can actually improve decisions?|||Loại xung đột nào thực ra có thể cải thiện quyết định?', options: ['relationship conflict|||xung đột quan hệ', 'task conflict (about ideas)|||xung đột công việc (về ý tưởng)', 'no conflict ever helps|||không xung đột nào giúp ích', 'personal conflict|||xung đột cá nhân'], correctIndex: 1, points: 1 },
              { question: 'The "collaborating" conflict style aims for…|||Phong cách xung đột "hợp tác" nhắm tới…', options: ['a win for one side|||thắng cho một bên', 'a win-win that satisfies everyone|||win-win thoả mãn tất cả', 'avoiding the issue|||né vấn đề', 'giving in|||nhường'], correctIndex: 1, points: 1 },
              { question: 'Always avoiding conflict tends to…|||Luôn né tránh xung đột thường…', options: ['solve it permanently|||giải quyết vĩnh viễn', 'let it fester unresolved|||để nó âm ỉ chưa giải quyết', 'build trust|||xây tin tưởng', 'improve decisions|||cải thiện quyết định'], correctIndex: 1, points: 1 },
              { question: 'A common source of team conflict is…|||Một nguồn xung đột nhóm phổ biến là…', options: ['clear roles|||vai trò rõ ràng', 'unclear goals/roles &amp; poor communication|||mục tiêu/vai trò không rõ &amp; giao tiếp kém', 'active listening|||lắng nghe chủ động', 'a shared goal|||một mục tiêu chung'], correctIndex: 1, points: 1 },
            ],
          },
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 5 — THUYẾT TRÌNH THUYẾT PHỤC ══════════════════ */
    {
      title: 'Chapter 5 — Persuasive Presentations|||Chương 5 — Thuyết trình thuyết phục',
      description: 'Cấu trúc, trình bày và ngôn ngữ cơ thể của một bài thuyết trình hiệu quả.',
      lessons: [
        {
          title: '5.1 — Presenting with impact|||5.1 — Trình bày có sức nặng',
          slug: 'ssg104-5-1-thuyet-trinh',
          type: 'VIDEO',
          description: 'Cấu trúc bài thuyết trình, trình bày tự tin và làm chủ nỗi lo.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1</span>
<h2>Delivering a persuasive presentation</h2>
<p class="lead">Presenting (CLO9) is a make-or-break professional skill — pitching an idea, defending a project, interviewing. A great presentation has a clear <strong>structure</strong>, confident <strong>delivery</strong>, and knows its <strong>audience</strong>.</p>
<h3>The classic structure</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Open</div><div class="lz-t">hook + roadmap</div><div class="lz-d">grab attention, say what&#39;s coming</div></div>
  <div class="lz-step"><div class="lz-k">Body</div><div class="lz-t">2–3 key points</div><div class="lz-d">each with evidence</div></div>
  <div class="lz-step"><div class="lz-k">Close</div><div class="lz-t">summary + call to action</div><div class="lz-d">what should they do/think?</div></div>
</div>
<p>"Tell them what you&#39;ll say, say it, then tell them what you said." Simple structure helps the audience follow — same principle as the essay structure in SSL101c.</p>
<h3>Delivery &amp; nonverbal</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Body language (Ch 2)</div><div class="lz-ld">Stand tall, make eye contact, use natural gestures. Confidence is shown, not just told.</div></div>
  <div class="lz-layer"><div class="lz-lt">Voice</div><div class="lz-ld">Speak clearly, vary your pace, pause for emphasis. Avoid a monotone.</div></div>
  <div class="lz-layer"><div class="lz-lt">Slides</div><div class="lz-ld">Visual aids, not a script. Few words, clear images — you are the presentation, not the slides.</div></div>
</div>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>Reading your slides aloud makes people understand less.</b> Cognitive-load research (Richard Mayer&#39;s <em>redundancy principle</em>) shows that when a slide is full of text and you read the same words, the audience&#39;s brain must process the same message twice through competing channels — comprehension drops. Put a few words or one image on the slide, then <em>speak</em> the detail. <em>&ldquo;Few words, clear images&rdquo; is the usual presentation advice &mdash; it is not a line in the syllabus. The science above explains why text-heavy slides actively sabotage your message.</em></div>
<div class="callout ok">Handling nerves: everyone feels them. The cure is <strong>preparation and practice</strong> — rehearse out loud, know your opening cold, and remember the audience wants you to succeed. Persuasion comes from clarity and genuine belief, not tricks.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1</span>
<h2>Trình bày một bài thuyết trình thuyết phục</h2>
<p class="lead">Thuyết trình (CLO9) là một kỹ năng nghề nghiệp then chốt — chào một ý tưởng, bảo vệ một dự án, phỏng vấn. Một bài thuyết trình xuất sắc có <strong>cấu trúc</strong> rõ, <strong>trình bày</strong> tự tin, và hiểu <strong>người nghe</strong>.</p>
<h3>Cấu trúc kinh điển</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Mở</div><div class="lz-t">móc câu + lộ trình</div><div class="lz-d">thu hút, nói sắp trình bày gì</div></div>
  <div class="lz-step"><div class="lz-k">Thân</div><div class="lz-t">2–3 ý chính</div><div class="lz-d">mỗi ý có bằng chứng</div></div>
  <div class="lz-step"><div class="lz-k">Kết</div><div class="lz-t">tóm tắt + kêu gọi hành động</div><div class="lz-d">họ nên làm/nghĩ gì?</div></div>
</div>
<p>"Nói họ nghe bạn sẽ nói gì, nói điều đó, rồi nói lại điều bạn đã nói." Cấu trúc đơn giản giúp người nghe theo được — cùng nguyên tắc cấu trúc bài luận ở SSL101c.</p>
<h3>Trình bày &amp; phi lời</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Ngôn ngữ cơ thể (Ch 2)</div><div class="lz-ld">Đứng thẳng, giao tiếp mắt, dùng cử chỉ tự nhiên. Sự tự tin được cho thấy, không chỉ nói.</div></div>
  <div class="lz-layer"><div class="lz-lt">Giọng nói</div><div class="lz-ld">Nói rõ, thay đổi nhịp độ, ngừng để nhấn mạnh. Tránh giọng đều đều.</div></div>
  <div class="lz-layer"><div class="lz-lt">Slide</div><div class="lz-ld">Hỗ trợ hình ảnh, không phải kịch bản. Ít chữ, hình rõ — bạn là bài thuyết trình, không phải slide.</div></div>
</div>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>Đọc slide thành tiếng khiến người ta hiểu ít hơn.</b> Nghiên cứu tải nhận thức (<em>nguyên tắc dư thừa</em> của Richard Mayer) cho thấy khi một slide đầy chữ và bạn đọc đúng những chữ đó, não người nghe phải xử lý cùng một thông điệp hai lần qua các kênh cạnh tranh — khả năng hiểu giảm. Hãy đặt vài chữ hoặc một hình lên slide, rồi <em>nói</em> phần chi tiết. <em>&ldquo;Ít chữ, hình rõ&rdquo; là lời khuyên thuyết trình thông thường &mdash; nó KHÔNG phải một dòng trong syllabus. Phần khoa học ở trên giải thích vì sao slide dày chữ chủ động phá hoại thông điệp của bạn.</em></div>
<div class="callout ok">Làm chủ nỗi lo: ai cũng có. Cách chữa là <strong>chuẩn bị và luyện tập</strong> — tập nói thành tiếng, thuộc lòng phần mở, và nhớ người nghe muốn bạn thành công. Thuyết phục đến từ sự rõ ràng và niềm tin thật, không phải mánh khoé.</div>
</div>
`,
        },
        {
          title: 'Chapter 5 Quiz|||Quiz chương 5',
          slug: 'ssg104-quiz-ch5',
          type: 'QUIZ',
          description: 'Kiểm tra nhanh: cấu trúc, trình bày, slide, làm chủ nỗi lo.',
          quiz: {
            timeLimitSeconds: 240,
            questions: [
              { question: 'A classic presentation structure is…|||Một cấu trúc thuyết trình kinh điển là…', options: ['random points|||các ý ngẫu nhiên', 'opening (hook) → body (key points) → close (call to action)|||mở (móc câu) → thân (ý chính) → kết (kêu gọi)', 'only slides|||chỉ slide', 'read a script|||đọc kịch bản'], correctIndex: 1, points: 1 },
              { question: 'Good presentation slides should…|||Slide thuyết trình tốt nên…', options: ['contain the full script|||chứa toàn bộ kịch bản', 'be few words &amp; clear visuals (a visual aid)|||ít chữ &amp; hình rõ (hỗ trợ hình ảnh)', 'be read word for word|||đọc từng chữ', 'have no images|||không có hình'], correctIndex: 1, points: 1 },
              { question: 'The best cure for presentation nerves is…|||Cách chữa nỗi lo thuyết trình tốt nhất là…', options: ['avoiding eye contact|||tránh giao tiếp mắt', 'preparation and practice|||chuẩn bị và luyện tập', 'speaking as fast as possible|||nói nhanh nhất có thể', 'reading from slides|||đọc từ slide'], correctIndex: 1, points: 1 },
              { question: 'Confidence in a presentation is mostly shown through…|||Sự tự tin trong thuyết trình chủ yếu thể hiện qua…', options: ['long words|||từ dài', 'body language, eye contact and voice|||ngôn ngữ cơ thể, giao tiếp mắt và giọng nói', 'the number of slides|||số lượng slide', 'reading fast|||đọc nhanh'], correctIndex: 1, points: 1 },
            ],
          },
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 6 — VIẾT CÔNG VIỆC & HỌP ══════════════════ */
    {
      title: 'Chapter 6 — Business Writing & Meetings|||Chương 6 — Viết công việc & Họp',
      description: 'Viết email/thư/báo cáo chuyên nghiệp và điều hành cuộc họp hiệu quả.',
      lessons: [
        {
          title: '6.1 — Business writing & running meetings|||6.1 — Viết công việc & điều hành họp',
          slug: 'ssg104-6-1-viet-hop',
          type: 'VIDEO',
          description: 'Cấu trúc email/báo cáo chuyên nghiệp và cách họp không lãng phí.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1</span>
<h2>Writing that gets results</h2>
<p class="lead">In the workplace you communicate constantly in writing (CLO4): emails, proposals, reports. Good business writing is <strong>clear, concise and professional</strong> — it respects the reader&#39;s time.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Email</div><div class="lz-ld">A clear subject line, a polite greeting, the point up front, a specific ask, and a sign-off. Short and to the point.</div></div>
  <div class="lz-layer"><div class="lz-lt">Report</div><div class="lz-ld">Structured: title, summary, findings, conclusion, recommendations. The summary lets a busy reader grasp it fast.</div></div>
  <div class="lz-layer"><div class="lz-lt">Proposal</div><div class="lz-ld">States a problem, a proposed solution, and its benefits &amp; cost — to persuade a decision-maker.</div></div>
</div>
<h3>Running an effective meeting</h3>
<p>Meetings (CLO10) waste enormous time when run badly. A few habits fix that:</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Before</div><div class="lz-t">agenda + purpose</div><div class="lz-d">why are we meeting?</div></div>
  <div class="lz-step"><div class="lz-k">During</div><div class="lz-t">stay on agenda</div><div class="lz-d">everyone contributes, on time</div></div>
  <div class="lz-step"><div class="lz-k">After</div><div class="lz-t">minutes + actions</div><div class="lz-d">who does what by when</div></div>
</div>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>Amazon banned slides in favour of six-page memos.</b> At Amazon, meetings begin with everyone silently reading a narrative memo — no bullet-point decks — because prose forces clearer thinking than fragmented slides. Many organisations pair this with <em>BLUF</em> (Bottom Line Up Front): state your conclusion and the decision you need in the first line, then the detail. <em>The syllabus teaches email and report structure; these real corporate practices show how the highest-performing companies actually write and meet.</em></div>
<div class="note-ct">The golden rule of meetings: every meeting should end with clear <strong>action items</strong> — who does what, by when. A meeting with no decisions and no next steps was probably an email. Writing clear minutes is a skill you will use constantly.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1</span>
<h2>Viết mang lại kết quả</h2>
<p class="lead">Ở nơi làm việc bạn giao tiếp liên tục bằng chữ viết (CLO4): email, đề xuất, báo cáo. Viết công việc tốt là <strong>rõ ràng, súc tích và chuyên nghiệp</strong> — nó tôn trọng thời gian người đọc.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Email</div><div class="lz-ld">Dòng tiêu đề rõ, lời chào lịch sự, đặt điểm chính lên đầu, một yêu cầu cụ thể, và lời kết. Ngắn và đúng trọng tâm.</div></div>
  <div class="lz-layer"><div class="lz-lt">Báo cáo</div><div class="lz-ld">Có cấu trúc: tiêu đề, tóm tắt, phát hiện, kết luận, khuyến nghị. Phần tóm tắt cho người đọc bận nắm nhanh.</div></div>
  <div class="lz-layer"><div class="lz-lt">Đề xuất</div><div class="lz-ld">Nêu một vấn đề, một giải pháp đề xuất, và lợi ích &amp; chi phí — để thuyết phục người ra quyết định.</div></div>
</div>
<h3>Điều hành một cuộc họp hiệu quả</h3>
<p>Họp (CLO10) lãng phí rất nhiều thời gian khi điều hành tệ. Vài thói quen khắc phục điều đó:</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Trước</div><div class="lz-t">chương trình + mục đích</div><div class="lz-d">vì sao ta họp?</div></div>
  <div class="lz-step"><div class="lz-k">Trong</div><div class="lz-t">bám chương trình</div><div class="lz-d">mọi người đóng góp, đúng giờ</div></div>
  <div class="lz-step"><div class="lz-k">Sau</div><div class="lz-t">biên bản + hành động</div><div class="lz-d">ai làm gì tới khi nào</div></div>
</div>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>Amazon cấm slide, thay bằng bản ghi nhớ sáu trang.</b> Ở Amazon, cuộc họp bắt đầu bằng việc mọi người im lặng đọc một bản ghi nhớ dạng văn xuôi — không có bộ slide gạch đầu dòng — vì văn xuôi buộc tư duy rõ ràng hơn slide rời rạc. Nhiều tổ chức kết hợp điều này với <em>BLUF</em> (Bottom Line Up Front — Kết luận lên đầu): nêu kết luận và quyết định bạn cần ngay dòng đầu, rồi mới tới chi tiết. <em>Syllabus dạy cấu trúc email và báo cáo; các thực hành doanh nghiệp thật này cho thấy các công ty hiệu suất cao nhất thực sự viết và họp thế nào.</em></div>
<div class="note-ct">Quy tắc vàng của họp: mọi cuộc họp nên kết thúc với các <strong>hạng mục hành động (action item)</strong> rõ — ai làm gì, tới khi nào. Một cuộc họp không quyết định và không bước tiếp theo có lẽ chỉ nên là một email. Viết biên bản rõ ràng là kỹ năng bạn dùng liên tục.</div>
</div>
`,
        },
        {
          title: 'Chapter 6 Quiz|||Quiz chương 6',
          slug: 'ssg104-quiz-ch6',
          type: 'QUIZ',
          description: 'Kiểm tra nhanh: email/báo cáo, cấu trúc, họp hiệu quả, action items.',
          quiz: {
            timeLimitSeconds: 240,
            questions: [
              { question: 'Good business writing is…|||Viết công việc tốt là…', options: ['long and formal|||dài và trang trọng', 'clear, concise and professional|||rõ ràng, súc tích và chuyên nghiệp', 'full of jargon|||đầy thuật ngữ', 'as vague as possible|||mơ hồ nhất có thể'], correctIndex: 1, points: 1 },
              { question: 'A report&#39;s summary is important because it…|||Phần tóm tắt của báo cáo quan trọng vì nó…', options: ['makes the report longer|||làm báo cáo dài hơn', 'lets a busy reader grasp the key points fast|||cho người đọc bận nắm nhanh các ý chính', 'replaces the whole report|||thay cả báo cáo', 'is decorative|||chỉ để trang trí'], correctIndex: 1, points: 1 },
              { question: 'An effective meeting should start with a…|||Một cuộc họp hiệu quả nên bắt đầu với một…', options: ['random chat|||nói chuyện phiếm', 'clear agenda and purpose|||chương trình và mục đích rõ ràng', 'no plan|||không kế hoạch', 'long presentation|||một bài thuyết trình dài'], correctIndex: 1, points: 1 },
              { question: 'Every meeting should end with…|||Mọi cuộc họp nên kết thúc với…', options: ['clear action items (who does what by when)|||các hạng mục hành động rõ (ai làm gì tới khi nào)', 'no decisions|||không quyết định', 'a new meeting only|||chỉ một cuộc họp mới', 'silence|||sự im lặng'], correctIndex: 0, points: 1 },
            ],
          },
        },
      ],
    },
    /* ══════════════════ NÂNG CAO 1 — GHÉP LẠI & NGHỀ NGHIỆP (CAPSTONE) ══════════════════ */
    {
      title: 'Session V — Career exploration & the group project|||Phần V — Khám phá nghề nghiệp & dự án nhóm',
      description: 'CỐT LÕI của syllabus, không phải phần nâng cao: Khám phá nghề nghiệp là Session V (session 45–51, CLO11) và Dự án nhóm chiếm 30% điểm (session 15–21, 43–44, 54–60). Bài tổng kết dùng mọi kỹ năng đã học vào hai phần đó.',
      lessons: [
        {
          title: 'N1.1 — The group project & your career|||N1.1 — Dự án nhóm & sự nghiệp của bạn',
          slug: 'ssg104-n1-1-nghe-nghiep',
          type: 'VIDEO',
          description: 'Áp dụng tất cả kỹ năng vào dự án nhóm, và vì sao chúng theo bạn cả đời.',
          content: `
<div class="ml-en">
<span class="eyebrow">Session V · Lesson N1.1</span>
<h2>Every skill, applied at once</h2>
<p class="lead">The group project (CLO12) is where everything in SSG104 comes together. It is <strong>30% of your grade</strong> in three graded parts — proposal, product, presentation/report — running from week 1 to week 10, and it is not busywork: it is a rehearsal for your entire career, because professional software is built exactly this way: teams, roles, meetings, conflict, presentations and reports. Career exploration (CLO11) is equally core &mdash; the syllabus gives it seven whole sessions, 45&ndash;51: career development, résumés, cover letters, and job-interview preparation, examined through Group Assignment 2 (a mock interview).</p>
<div class="lz-map">
  <div class="lz-stage">Running a group project well</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">Form the team (Ch 1)</div><div class="lz-nsub">Set a shared goal, assign roles, expect a storming phase</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Communicate (Ch 2)</div><div class="lz-nsub">Clear updates, active listening, a shared task board</div></div></div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Lead &amp; resolve (Ch 3–4)</div><div class="lz-nsub">Someone coordinates; handle disagreements by collaborating</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">Present &amp; write (Ch 5–6)</div><div class="lz-nsub">A persuasive final presentation + a clear report</div></div></div>
</div>
<h3>Critical &amp; creative thinking in teams</h3>
<p>Great teams combine <strong>creative thinking</strong> (generating many ideas together, like MAD101/SSL101c) with <strong>critical thinking</strong> (evaluating them honestly). Diverse perspectives, well managed, beat any single person — that is the whole point of working in a group (CLO3).</p>
<h3>These skills are your career (CLO11)</h3>
<div class="callout ok">In every job interview you will be asked about teamwork and communication. In every workplace, the people who get ahead are not just technically skilled — they collaborate, communicate, lead and present well. SSG104 is a direct investment in your future earning power and professional reputation.</div>
<div class="note-ct">Congratulations on completing SSG104 — and Semester 2. You can now work effectively in a team, communicate clearly in speech and writing, lead and resolve conflict, and present persuasively. Combined with your technical courses, these people skills are what turn a good student into a valued professional. Use them in every project from here on.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Phần V · Bài N1.1</span>
<h2>Mọi kỹ năng, áp dụng cùng lúc</h2>
<p class="lead">Dự án nhóm (CLO12) là nơi mọi thứ trong SSG104 ghép lại. Nó chiếm <strong>30% điểm môn</strong>, gồm ba phần được chấm — đề xuất, sản phẩm, thuyết trình/báo cáo — kéo dài từ tuần 1 tới tuần 10, và nó không phải việc cho có: đây là buổi diễn tập cho cả sự nghiệp của bạn, vì phần mềm chuyên nghiệp được xây đúng theo cách này: đội, vai trò, họp, xung đột, thuyết trình và báo cáo. Khám phá nghề nghiệp (CLO11) cũng là cốt lõi &mdash; syllabus dành hẳn bảy session, 45&ndash;51: phát triển nghề nghiệp, CV, thư xin việc và chuẩn bị phỏng vấn, kiểm qua Bài tập nhóm 2 (phỏng vấn mô phỏng).</p>
<div class="lz-map">
  <div class="lz-stage">Chạy một dự án nhóm tốt</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">Lập đội (Ch 1)</div><div class="lz-nsub">Đặt mục tiêu chung, chia vai trò, lường trước pha bão tố</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Giao tiếp (Ch 2)</div><div class="lz-nsub">Cập nhật rõ, lắng nghe chủ động, một bảng công việc chung</div></div></div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Lãnh đạo &amp; giải quyết (Ch 3–4)</div><div class="lz-nsub">Ai đó điều phối; xử bất đồng bằng hợp tác</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">Trình bày &amp; viết (Ch 5–6)</div><div class="lz-nsub">Một bài thuyết trình cuối thuyết phục + một báo cáo rõ</div></div></div>
</div>
<h3>Tư duy phản biện &amp; sáng tạo trong nhóm</h3>
<p>Đội tuyệt vời kết hợp <strong>tư duy sáng tạo</strong> (tạo nhiều ý tưởng cùng nhau, như MAD101/SSL101c) với <strong>tư duy phản biện</strong> (đánh giá chúng trung thực). Góc nhìn đa dạng, được quản lý tốt, thắng bất kỳ cá nhân nào — đó là toàn bộ mục đích của làm việc nhóm (CLO3).</p>
<h3>Các kỹ năng này chính là sự nghiệp của bạn (CLO11)</h3>
<div class="callout ok">Trong mọi buổi phỏng vấn bạn sẽ bị hỏi về làm việc nhóm và giao tiếp. Ở mọi nơi làm việc, người tiến lên không chỉ giỏi kỹ thuật — họ cộng tác, giao tiếp, lãnh đạo và thuyết trình tốt. SSG104 là một khoản đầu tư trực tiếp vào khả năng kiếm tiền tương lai và uy tín nghề nghiệp của bạn.</div>
<div class="note-ct">Chúc mừng bạn hoàn thành SSG104 — và Kỳ 2. Giờ bạn có thể làm việc hiệu quả trong đội, giao tiếp rõ ràng bằng nói và viết, lãnh đạo và giải quyết xung đột, và thuyết trình thuyết phục. Kết hợp với các môn kỹ thuật, các kỹ năng con người này biến một sinh viên giỏi thành một người làm nghề có giá trị. Hãy dùng chúng trong mọi dự án từ đây.</div>
</div>
`,
        },
      ],
    },
    {
      "title": "Final Exam|||Thi cuối kỳ",
      "description": "Thi cuối kỳ FE: 30 phút, 20% điểm môn, phải đạt ≥4/10, phủ TOÀN BỘ 12 CLO. Syllabus không nêu dạng câu hỏi hay số câu — bài dưới nói rõ cái gì chính thức, cái gì không.",
      "lessons": [
        {
          "title": "FE — Final Exam (30 min, 20%, all 12 CLOs)|||FE — Thi cuối kỳ (30 phút, 20%, cả 12 CLO)",
          "slug": "ssg104-final-exam-fe",
          "type": "article",
          "description": "Syllabus cho gì (30 phút, 20%, ≥4, toàn bộ LO) và KHÔNG cho gì (format, số câu). Lộ trình quét 12 CLO + câu mẫu.",
          "content": "\n<div class=\"ml-en\">\n<span class=\"eyebrow\">Assessment · FE</span>\n<h2>FE — Final Exam (30 minutes, 20%, all 12 CLOs, gate 4/10)</h2>\n<p class=\"lead\">What the SSG104 syllabus states about the final &mdash; and what it deliberately leaves open:</p>\n<table>\n<thead><tr><th>Field</th><th>Value (syllabus ID 11845)</th></tr></thead>\n<tbody>\n<tr><td>Category / type</td><td>Final exam</td></tr>\n<tr><td>Parts</td><td>1</td></tr>\n<tr><td>Weight</td><td><strong>20%</strong> &mdash; the other 80% is on-going work</td></tr>\n<tr><td>Duration</td><td><strong>30 minutes</strong></td></tr>\n<tr><td>Completion criterion</td><td><strong>&ge; 4</strong>/10 (the syllabus's pass line is &ldquo;Final exam ≥ 4, Grade Average ≥ 5/10&rdquo;)</td></tr>\n<tr><td>Learning outcomes examined</td><td><strong>All LOs</strong> &mdash; every one of CLO1&ndash;CLO12</td></tr>\n<tr><td>Question type</td><td><strong>Not stated in the syllabus</strong></td></tr>\n<tr><td>Number of questions</td><td><strong>Not stated in the syllabus</strong></td></tr>\n</tbody>\n</table>\n<div class=\"callout warn\"><span class=\"badge\">Correction</span> This page used to say the FE is &ldquo;a computer-graded multiple-choice test&rdquo; and to send you to Lesson 0.2 for a question count. Neither is in the syllabus &mdash; the assessment table gives only the five values above. Confirm the format with your lecturer or on the FLM; use the sample below to practise the <em>content</em>, not to predict the paper.</div>\n<h3>Thirty minutes, twelve outcomes &mdash; what that means for revision</h3>\n<p>This is the broadest, shortest paper you will sit. It cannot go deep, so it rewards knowing the key term and the key distinction from <em>every</em> part of the subject. Sweep the whole map:</p>\n<ul>\n<li><b>CLO1&ndash;CLO2 &mdash; groups &amp; their psychology.</b> Group vs team, Tuckman's stages, cooperation, groupthink, social comparison. Sessions 3&ndash;8; lesson 1.1.</li>\n<li><b>CLO3 &mdash; critical &amp; creative thinking.</b> Patterns of thought, Bloom's taxonomy, brainstorming rules, critical-thinking steps. Sessions 10&ndash;17.</li>\n<li><b>CLO4 &mdash; business writing.</b> Email, letter, memo, proposal (with its executive summary), report types. Sessions 13&ndash;14, 39&ndash;42; lesson 6.1.</li>\n<li><b>CLO5&ndash;CLO6 &mdash; leaders &amp; leadership theories.</b> Power in teams, the effectiveness models, choosing a style per person. Sessions 22&ndash;24; lesson 3.1.</li>\n<li><b>CLO7 &mdash; conflict.</b> Sources, the Thomas&ndash;Kilmann modes, negotiation, stress. Sessions 26&ndash;28; lesson 4.1.</li>\n<li><b>CLO8&ndash;CLO9 &mdash; verbal/nonverbal and persuasive presenting.</b> Listening, nonverbal channels, structure and delivery. Sessions 31&ndash;34; lessons 2.1, 5.1.</li>\n<li><b>CLO10 &mdash; meetings.</b> Before / during / after, the chair's role, disruptive behaviours. Sessions 37&ndash;38; lesson 6.1.</li>\n<li><b>CLO11&ndash;CLO12 &mdash; career skills and applying teamwork.</b> Career development, résumé, cover letter, interview types. Sessions 45&ndash;51; lesson N1.1.</li>\n</ul>\n<h3>In the room</h3>\n<ul>\n<li>Thirty minutes is tight: answer in one pass, flag at most two items, come back only if time remains.</li>\n<li>For &ldquo;which is best / what should you do&rdquo; items, answer by the model the subject teaches (Tuckman, Thomas&ndash;Kilmann, the meeting cycle), not by instinct.</li>\n<li>Never leave a gated paper blank &mdash; 4/10 is a hard floor, and an educated guess beats an empty answer.</li>\n</ul>\n<div class=\"callout\"><span class=\"badge\">Sample</span> The questions below are <strong>sample questions</strong> drawn from this course, for content practice. Real past papers are added in the exam room.</div>\n</div>\n<div class=\"ml-vi\">\n<span class=\"eyebrow\">Đánh giá · FE</span>\n<h2>FE — Thi cuối kỳ (30 phút, 20%, cả 12 CLO, cổng 4/10)</h2>\n<p class=\"lead\">Syllabus SSG104 nói gì về bài thi cuối &mdash; và nó cố tình để ngỏ điều gì:</p>\n<table>\n<thead><tr><th>Mục</th><th>Giá trị (syllabus ID 11845)</th></tr></thead>\n<tbody>\n<tr><td>Loại</td><td>Final exam</td></tr>\n<tr><td>Số phần</td><td>1</td></tr>\n<tr><td>Trọng số</td><td><strong>20%</strong> &mdash; 80% còn lại là điểm quá trình</td></tr>\n<tr><td>Thời lượng</td><td><strong>30 phút</strong></td></tr>\n<tr><td>Điều kiện hoàn thành</td><td><strong>&ge; 4</strong>/10 (dòng điều kiện qua môn của syllabus: &ldquo;Final exam ≥ 4, Grade Average ≥ 5/10&rdquo;)</td></tr>\n<tr><td>Chuẩn đầu ra được thi</td><td><strong>Toàn bộ LO</strong> &mdash; cả CLO1&ndash;CLO12</td></tr>\n<tr><td>Dạng câu hỏi</td><td><strong>Syllabus không nêu</strong></td></tr>\n<tr><td>Số câu</td><td><strong>Syllabus không nêu</strong></td></tr>\n</tbody>\n</table>\n<div class=\"callout warn\"><span class=\"badge\">Đính chính</span> Trang này trước đây nói FE là &ldquo;bài trắc nghiệm máy chấm&rdquo; và bảo bạn xem Bài 0.2 để biết số câu. Cả hai đều không có trong syllabus &mdash; bảng đánh giá chỉ cho năm giá trị ở trên. Hãy xác nhận format với giảng viên hoặc trên FLM; dùng phần câu mẫu bên dưới để luyện <em>nội dung</em>, không phải để đoán đề.</div>\n<h3>Ba mươi phút, mười hai chuẩn đầu ra — nghĩa là ôn thế nào</h3>\n<p>Đây là đề rộng nhất và ngắn nhất bạn sẽ làm. Nó không thể đào sâu, nên nó thưởng cho việc nắm đúng thuật ngữ và đúng sự phân biệt cốt lõi ở <em>mọi</em> phần của môn. Hãy quét cả bản đồ:</p>\n<ul>\n<li><b>CLO1&ndash;CLO2 &mdash; nhóm &amp; tâm lý nhóm.</b> Nhóm vs đội, các giai đoạn Tuckman, hợp tác, tư duy bầy đàn, so sánh xã hội. Session 3&ndash;8; bài 1.1.</li>\n<li><b>CLO3 &mdash; tư duy phản biện &amp; sáng tạo.</b> Các kiểu tư duy, thang Bloom, luật brainstorming, các bước tư duy phản biện. Session 10&ndash;17.</li>\n<li><b>CLO4 &mdash; viết công việc.</b> Email, thư, memo, đề xuất (kèm tóm tắt điều hành), các loại báo cáo. Session 13&ndash;14, 39&ndash;42; bài 6.1.</li>\n<li><b>CLO5&ndash;CLO6 &mdash; nhà lãnh đạo &amp; lý thuyết lãnh đạo.</b> Quyền lực trong nhóm, các mô hình hiệu quả, chọn phong cách theo từng người. Session 22&ndash;24; bài 3.1.</li>\n<li><b>CLO7 &mdash; xung đột.</b> Nguồn gốc, năm chế độ Thomas&ndash;Kilmann, đàm phán, căng thẳng. Session 26&ndash;28; bài 4.1.</li>\n<li><b>CLO8&ndash;CLO9 &mdash; lời/phi lời và thuyết trình thuyết phục.</b> Lắng nghe, các kênh phi lời, cấu trúc và cách trình bày. Session 31&ndash;34; bài 2.1, 5.1.</li>\n<li><b>CLO10 &mdash; họp.</b> Trước / trong / sau, vai trò người chủ trì, hành vi gây rối. Session 37&ndash;38; bài 6.1.</li>\n<li><b>CLO11&ndash;CLO12 &mdash; kỹ năng nghề nghiệp và áp dụng làm nhóm.</b> Phát triển nghề, CV, thư xin việc, các dạng phỏng vấn. Session 45&ndash;51; bài N1.1.</li>\n</ul>\n<h3>Trong phòng thi</h3>\n<ul>\n<li>Ba mươi phút là rất chặt: làm một lượt dứt điểm, đánh dấu nhiều nhất hai câu, còn giờ mới quay lại.</li>\n<li>Câu &ldquo;cái nào tốt nhất / nên làm gì&rdquo; hãy trả lời theo mô hình môn dạy (Tuckman, Thomas&ndash;Kilmann, vòng đời cuộc họp), không theo bản năng.</li>\n<li>Đừng bao giờ bỏ trống bài có cổng điểm &mdash; 4/10 là sàn cứng, và đoán có suy luận vẫn hơn để trống.</li>\n</ul>\n<div class=\"callout\"><span class=\"badge\">Câu mẫu</span> Các câu dưới đây là <strong>câu mẫu</strong> lấy từ chính khóa học, để luyện nội dung. Đề thi thật được thêm ở trang phòng thi.</div>\n</div>",
          "quiz": {
            "timeLimitSeconds": 360,
            "questions": [
              {
                "id": "q1",
                "points": 1,
                "question": "The key difference between a group and a team is…|||Khác biệt then chốt giữa nhóm và đội là…",
                "options": [
                  "size|||kích thước",
                  "a team shares a common goal with interdependent roles|||đội có mục tiêu chung với vai trò phụ thuộc lẫn nhau",
                  "a group is bigger|||nhóm lớn hơn",
                  "there is no difference|||không có khác biệt"
                ],
                "correctIndex": 1
              },
              {
                "id": "q2",
                "points": 1,
                "question": "The correct order of Tuckman's stages is…|||Thứ tự đúng các giai đoạn Tuckman là…",
                "options": [
                  "Storming → Forming → Norming → Performing",
                  "Forming → Storming → Norming → Performing",
                  "Norming → Forming → Storming → Performing",
                  "Performing → Forming → Storming → Norming"
                ],
                "correctIndex": 1
              },
              {
                "id": "q3",
                "points": 1,
                "question": "In which stage does conflict typically emerge?|||Xung đột thường nổi lên ở giai đoạn nào?",
                "options": [
                  "Forming|||Hình thành",
                  "Storming|||Bão tố",
                  "Norming|||Chuẩn hoá",
                  "Performing|||Hoạt động"
                ],
                "correctIndex": 1
              },
              {
                "id": "q4",
                "points": 1,
                "question": "When your team hits the storming stage, you should…|||Khi đội bạn tới giai đoạn bão tố, bạn nên…",
                "options": [
                  "give up — it failed|||bỏ cuộc — đội hỏng",
                  "recognize it as normal and work through it|||nhận ra đó là bình thường và vượt qua",
                  "remove all members|||loại mọi thành viên",
                  "skip to performing|||nhảy tới hoạt động"
                ],
                "correctIndex": 1
              },
              {
                "id": "q5",
                "points": 1,
                "question": "Nonverbal communication includes…|||Giao tiếp phi lời gồm…",
                "options": [
                  "the exact words|||từ ngữ chính xác",
                  "tone, body language, facial expression|||giọng điệu, ngôn ngữ cơ thể, nét mặt",
                  "email text|||văn bản email",
                  "a written report|||một báo cáo viết"
                ],
                "correctIndex": 1
              },
              {
                "id": "q6",
                "points": 1,
                "question": "Active listening means…|||Lắng nghe chủ động nghĩa là…",
                "options": [
                  "waiting for your turn to talk|||chờ tới lượt nói",
                  "fully focusing on the speaker and reflecting back|||tập trung hoàn toàn vào người nói và phản hồi lại",
                  "interrupting to correct them|||ngắt lời để sửa họ",
                  "multitasking|||làm nhiều việc cùng lúc"
                ],
                "correctIndex": 1
              }
            ]
          }
        }
      ]
    },
  ],
};
