/**
 * WED201c — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WED201c) 2026-11-29T18:46.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 0,
  lessons: [
    {
      title: "0.4 — Start here — what web design is, how WED201c works, and your study plan|||0.4 — Bắt đầu tại đây — thiết kế web là gì, WED201c học thế nào, và lộ trình của bạn",
      slug: "wed201c-d0-4-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bức tranh toàn cảnh WED201c: HTML/CSS/JS và lịch sử web, quan hệ với framework và backend, cách học 5 MOOC Coursera + 12 buổi FLM, cách tính điểm TE/PE/Bonus và chọn đề tài dự án xuyên suốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Section 0 · Lesson 0.4 · Start here</span>
<h2>Start here: what web design really is, how WED201c works, and your study plan from zero to exam-ready</h2>
<p class="lead">Welcome to <strong>WED201c (Web Design)</strong>. Before you write your first HTML tag or open your first Coursera video, spend twenty minutes here to see the whole picture: what web design actually means in software engineering, how HTML, CSS and JavaScript fit next to React and your backend, how the 5 Coursera MOOCs (Massive Open Online Courses) and the TE/PE exam rules work, and which website you will build across the entire course.</p>
<p>This lesson expands on the three short orientation videos already in Section 0 — <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-gioi-thieu">0.1 Course overview</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-dieu-kien-qua-mon">0.2 Grading &amp; MOOC rules</a>, and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">0.3 Tool setup</a>. It prepares you right before <strong>Session 1 (MOOC 1 – Module 1)</strong> so you never study blindly, never miss a Coursera deadline, and understand how every topic connects to real front-end work.</p>

<h3>What web design really is — and the three languages behind every web page</h3>
<p>Many first-year students hear the words "Web Design" and picture someone dragging shapes around in Photoshop or Figma (a popular UI design tool for drawing screen mockups). In WED201c — and in modern software engineering — <strong>web design means designing and coding real, accessible, responsive web interfaces using open web standards</strong>. Visual layout matters, but your deliverable is working code that runs in any browser on a phone, a tablet or a laptop.</p>
<p>Think of building a house. You cannot paint a wall that has not been built yet, and you cannot install light switches without walls and wiring. Every web page you have ever opened — from a simple personal profile to a banking portal — rests on the same three layers working together:</p>
<p><img src="https://media.cuongthai.com/images/academy/WED201c/wed201c-d0-4-bat-dau-tai-day-a1.webp" alt="Three cutaway views of a house representing HTML structure, CSS visual styling, and JavaScript interactivity"></p>
<div class="kv-grid">
  <div class="kv"><span class="k">HTML5 — The concrete frame &amp; rooms</span><span class="v">Defines <strong>structure and meaning</strong>: what is a heading, a navigation bar, a paragraph, an image, a table or a form. Without HTML, the page has no content.</span></div>
  <div class="kv"><span class="k">CSS3 — Paint, furniture &amp; layout</span><span class="v">Defines <strong>appearance and responsive layout</strong>: colours, fonts, spacing, multi-column grids, animations and how the page adapts from a desktop screen to a phone.</span></div>
  <div class="kv"><span class="k">JavaScript — Wiring, switches &amp; doors</span><span class="v">Defines <strong>behaviour and interactivity</strong>: reacting to clicks, toggling menus, validating form input before submission, updating parts of the page without reloading.</span></div>
</div>
<div class="callout ok"><strong>One sentence to keep:</strong> No matter which library or server language a company uses, the web browser on a user's device only understands three core languages directly — <strong>HTML</strong> (structure), <strong>CSS</strong> (presentation), and <strong>JavaScript</strong> (behaviour).</div>

<h3>How the web evolved: from CERN in 1989 to the HTML Living Standard</h3>
<p>Knowing the short history of the web is not trivia — it explains <em>why</em> the three languages are separate, why older tutorials contain outdated habits (like using HTML tables for page layout), and why Coursera's MOOC 1 starts with web history in Session 1.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1989–1991</span><span class="lz-t">Tim Berners-Lee &amp; WWW</span><span class="lz-d">Tim Berners-Lee proposes the World Wide Web at CERN in 1989 and publishes the first website, browser and web server in 1990–1991 so researchers can link documents with HTML.</span></div>
  <div class="lz-step"><span class="lz-k">1994</span><span class="lz-t">W3C is founded</span><span class="lz-d">Tim Berners-Lee founds the World Wide Web Consortium (W3C) to keep web standards open and prevent any single browser vendor from locking down the web.</span></div>
  <div class="lz-step"><span class="lz-k">1995</span><span class="lz-t">JavaScript arrives</span><span class="lz-d">Brendan Eich creates JavaScript at Netscape in 1995 so web pages can validate forms and react to users right inside the browser.</span></div>
  <div class="lz-step"><span class="lz-k">Dec 1996</span><span class="lz-t">CSS Level 1</span><span class="lz-d">CSS Level 1 becomes a W3C Recommendation (W3C's highest official web standard status) in December 1996, separating visual styling from HTML content so one stylesheet can restyle an entire site.</span></div>
  <div class="lz-step"><span class="lz-k">28 Oct 2014</span><span class="lz-t">HTML5 Recommendation</span><span class="lz-d">HTML5 reaches W3C Recommendation status, introducing semantic elements (<code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;footer&gt;</code>) and native audio/video.</span></div>
  <div class="lz-step"><span class="lz-k">2019–present</span><span class="lz-t">WHATWG Living Standard</span><span class="lz-d">Since 2019, W3C and WHATWG agree on one continuously updated specification — the <strong>HTML Living Standard</strong> (<code>html.spec.whatwg.org</code>). There is no "HTML6".</span></div>
  <div class="lz-step"><span class="lz-k">Oct 2023</span><span class="lz-t">WCAG 2.2 Recommendation</span><span class="lz-d">W3C publishes WCAG 2.2, updating global accessibility criteria for touch targets, keyboard focus visibility and readable interfaces.</span></div>
</div>
<p>In <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">Lesson 1.5 — How the web works</a>, you will follow a real HTTP request from your browser to a server and watch the browser parse HTML into a page step by step.</p>

<h3>Where HTML, CSS and JavaScript sit next to Bootstrap, Tailwind, React and the backend</h3>
<p>If you plan to specialise in <strong>Node.js</strong> or <strong>Java Spring Boot</strong> — and soon take React in FER202 — you might wonder: <em>"Why spend a whole semester on plain HTML, CSS and JavaScript when companies use React, Tailwind or Bootstrap?"</em> Look at the stack below from top (what the user sees) to bottom (where data lives):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Browser &amp; Core Web</span><span class="lz-v">Chrome, Edge, Safari, Firefox only render <strong>HTML + CSS + JavaScript</strong>. Every framework above or below eventually outputs these three to the browser.</span></div>
  <div class="lz-layer"><span class="lz-k">2. CSS Frameworks</span><span class="lz-v"><strong>Bootstrap 5</strong> (covered in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Lesson 4.4</a>) and <a href="/courses/tailwind-css">Tailwind CSS</a> give you ready-made CSS classes to build faster — underneath, every class is still plain CSS (Flexbox, Grid, padding, media queries).</span></div>
  <div class="lz-layer"><span class="lz-k">3. UI Frameworks</span><span class="lz-v"><a href="/courses/react">React</a> / Next.js (and FPTU's <a href="/academy/courses/front-end-web-development-with-react">FER202</a>) split big interfaces into reusable components and manage state — JSX is compiled into plain JavaScript calls, React runs that JS to create and update DOM elements, and the browser paints them with CSS.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Backend &amp; Database</span><span class="lz-v"><a href="/courses/nodejs">Node.js</a>, <a href="/courses/spring-boot">Spring Boot</a>, or <a href="/academy/courses/java-web-application-development">PRJ301</a> handle business rules, authentication and database queries, then send HTML or JSON over HTTP to the front end.</span></div>
</div>
<p><strong>What if you skip the fundamentals and jump straight into React or Bootstrap?</strong> That happens all the time in SWP391 team projects. A student copies a Bootstrap card or a React template, and the layout breaks on mobile or a button refuses to align. Because they never mastered CSS box model, specificity, Flexbox, or DOM events, they spend hours randomly changing classes instead of fixing the root cause in two minutes. Master WED201c once, and every front-end framework you learn later will click twice as fast (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">Lesson A.5 — From WED201c to FER202</a>).</p>

<h3>What you need beforehand — and what you can build after finishing</h3>
<p>Officially, the FPTU FLM (FPT Learning Management — FPTU's syllabus and learning portal) syllabus (Decision 932/QĐ-ĐHFPT, 22/08/2025, sylID 13172) sets <strong>Prerequisites: None</strong>. You can start from zero. All you need on your Mac or Windows laptop is <strong>VS Code</strong> and a modern web browser (review <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">Lesson 0.3 — Tool setup</a>).</p>
<p>If you have never used a code editor, terminal or Git before, spend one evening browsing Section 0 and Chapter 1 of the <a href="/courses/web-foundations">Web Foundations</a> course — specifically <a href="/courses/web-foundations/learn?lessonSlug=wf-0-2-web-hoat-dong">0.2 How the web works</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-0-3-cai-dat-may">0.3 Machine setup</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-1-2-vscode">1.2 VS Code</a>, and <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">1.3 Git</a>. That makes your first week much smoother.</p>
<p>When you finish WED201c thoroughly, you will meet all five <strong>CLOs (Course Learning Outcomes)</strong> from the official syllabus:</p>
<table>
  <thead>
    <tr><th>CLO</th><th>Official syllabus outcome</th><th>What you can build in real life</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>CLO1</strong></td><td>Transform a site from raw content into valid HTML5</td><td>Structure multi-page sites with semantic HTML5, proper headings, accessible images, tables, forms and W3C validation.</td></tr>
    <tr><td><strong>CLO2</strong></td><td>Style web pages using CSS3</td><td>Control typography, colour, box model, positioning, transitions, Flexbox and CSS Grid without copy-paste guesswork.</td></tr>
    <tr><td><strong>CLO3</strong></td><td>Add interactivity using JavaScript</td><td>Read and update the DOM, handle clicks and keyboard/form events, and validate user input cleanly.</td></tr>
    <tr><td><strong>CLO4</strong></td><td>Design responsive pages for multiple devices</td><td>Build mobile-first layouts with media queries, fluid images and Bootstrap 5 that work cleanly on phones and desktops.</td></tr>
    <tr><td><strong>CLO5</strong></td><td>Apply all skills together to build a complete website</td><td>Plan a sitemap (a diagram listing all pages and how they link) and wireframe (a rough black-and-white layout sketch), code, validate, audit accessibility, publish online and present your finished capstone site.</td></tr>
  </tbody>
</table>
<p><strong>How this pays off for your degree and career:</strong></p>
<ul>
  <li><strong>At FPTU:</strong> WED201c is the direct foundation for <a href="/academy/courses/front-end-web-development-with-react">FER202 (React)</a>, <a href="/academy/courses/java-web-application-development">PRJ301 (Java Web)</a>, and especially your 5th-semester team capstone <a href="/academy/courses/software-development-project">SWP391</a> — where teams lose points fast if their UI is broken or unreadable on a projector or phone.</li>
  <li><strong>For OJT and junior roles:</strong> Opens paths to <strong>Front-end Developer</strong>, <strong>UI Developer</strong>, and <strong>Full-stack Developer</strong> (pairing your HTML/CSS/JS fluency with Node.js or Spring Boot during OJT at FPT Software and beyond).</li>
</ul>

<h3>Major real-world websites built on open web standards</h3>
<p>Open web standards are not academic exercises — some of the most heavily visited and mission-critical sites on earth rely on clean HTML, CSS, JavaScript and accessibility rules every day:</p>
<ul>
  <li><strong>GOV.UK (UK Government Digital Service):</strong> Widely cited across the industry for its open <a href="https://design-system.service.gov.uk/" target="_blank" rel="noopener">GOV.UK Design System</a>, built on semantic HTML5, strict WCAG accessibility compliance, and <em>progressive enhancement</em> (building a core page that works in plain HTML first, then layering CSS and JavaScript on top so citizens can still complete essential public services even on slow connections or older devices).</li>
  <li><strong>Wikipedia (Wikimedia Foundation):</strong> Runs on the open-source MediaWiki software maintained by Wikimedia (<a href="https://www.wikipedia.org/" target="_blank" rel="noopener">wikipedia.org</a>); open any article and inspect it in DevTools to see standard HTML, CSS and JavaScript serving readers worldwide across devices.</li>
  <li><strong>MDN Web Docs (Mozilla):</strong> The primary reference site used daily by professional web developers worldwide, published openly on <a href="https://github.com/mdn/content" target="_blank" rel="noopener">GitHub (mdn/content)</a> and engineered around standard HTML, CSS and JavaScript.</li>
  <li><strong>GitHub:</strong> Used daily by software engineers globally; its interface builds on standard HTML and CSS backed by its public <a href="https://github.com/primer/css" target="_blank" rel="noopener">Primer design system</a>.</li>
  <li><strong>This very site (<code>cuongthai.com</code>):</strong> Press <code>F12</code> (or <code>Cmd + Option + I</code> on macOS) right now in your browser and inspect this paragraph — whatever runs behind the scenes on the server or build pipeline, what your browser actually receives and paints is pure HTML elements, CSS rules and JavaScript.</li>
  <li><strong>Sites you open every day (FPTU's FAP/FLM portal, Shopee, Tiki…):</strong> Next time you check your class schedule on FAP, read a syllabus on FLM, or browse products on Shopee or Tiki, press <code>F12</code> to open DevTools — you will see the exact same three layers: HTML elements for structure, CSS rules for layout and styling, and JavaScript for interactive controls.</li>
</ul>
<p>Standards also carry real legal and business stakes. In the notable US accessibility case <em>Robles v. Domino's Pizza</em> (2019), the US Ninth Circuit Court of Appeals held that the Americans with Disabilities Act (ADA) applied to Domino's website and mobile app because they connected customers to its physical pizza restaurants, and sent the case back to the lower court for further proceedings. Accessibility is a real legal and professional requirement in the industry, which is why Coursera's MOOC 1 teaches Accessibility right inside Module 3 instead of treating it as an optional extra.</p>

<h3>Your learning map: web-foundations ↔ WED201c → FER202 / React</h3>
<p>You do not need to guess how WED201c connects to other courses on this platform. Here is the exact map so you neither repeat material unnecessarily nor miss deeper skills:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parallel foundation: <a href="/courses/web-foundations">Web Foundations</a></div><div class="lz-nsub">Covers the same core web pillars from zero with a deeper engineering lens — see <a href="/courses/web-foundations/learn?lessonSlug=wf-2-1-html-basics">2.1 HTML</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-3-1-css-basics">3.1 CSS</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-4-1-variables-types">4.1 JS</a>, and later <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">15.1 Browser rendering pipeline</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Right now: WED201c (Chapters 1–5 + Exam Prep + Advanced)</div><div class="lz-nsub">Follows all 5 University of Michigan Coursera MOOCs and 12 FLM sessions, plus hands-on chapter labs, course-long project milestones, and dedicated TE/PE exam preparation.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Next at FPTU: <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, <a href="/academy/courses/java-web-application-development">PRJ301</a> &amp; <a href="/academy/courses/software-development-project">SWP391</a></div><div class="lz-nsub">Apply your HTML/CSS/JS foundation directly to React components, Java Web views and full team projects.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Job-ready specialization (/courses)</div><div class="lz-nsub">Go deep with <a href="/courses/react/learn?lessonSlug=rx-0-8-bat-dau-tai-day">React (Start here)</a>, <a href="/courses/tailwind-css">Tailwind CSS</a>, <a href="/courses/ux-ui-for-developers">UX/UI for Developers</a>, <a href="/courses/seo-analytics">SEO &amp; Analytics</a>, and <a href="/courses/web-security">Web Security</a> alongside <a href="/courses/nodejs">Node.js</a> or <a href="/courses/spring-boot">Spring Boot</a>.</div></div></div>
</div>

<h3>How Coursera's 5 MOOCs, the 12 FLM sessions, and the grading gates work</h3>
<p>You saw the summary formula in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-dieu-kien-qua-mon">Lesson 0.2</a>. Now let us turn that syllabus into a concrete plan you can execute every week without panicking before finals.</p>
<p>WED201c is a <strong>3-credit Online + Blended course</strong> based on the University of Michigan specialization <strong>"Web Design for Everybody: Basics of Web Development &amp; Coding"</strong> (taught by Colleen van Lent). Its <strong>150 official FLM hours</strong> split into <strong>50h online + 3h offline + 1h TE (Theoretical Exam) + 2h PE (Practical Exam) + 94h self-study</strong>, mapped across <strong>12 FLM sessions</strong>:</p>
<table>
  <thead>
    <tr><th>Coursera MOOC</th><th>FLM Sessions</th><th>Course Chapter</th><th>CLO</th><th>Core focus</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>MOOC 1:</strong> Introduction to HTML5</td><td>Sessions 1–3</td><td>Chapter 1</td><td>CLO1</td><td>Web history, DOM, semantic HTML5, links/images/tables, accessibility, validation &amp; publishing</td></tr>
    <tr><td><strong>MOOC 2:</strong> Introduction to CSS3</td><td>Sessions 4–5</td><td>Chapter 2</td><td>CLO2</td><td>Selectors, specificity, box model, units, colours, positioning, pseudo-classes, transitions, Flexbox/Grid</td></tr>
    <tr><td><strong>MOOC 3:</strong> Interactivity with JavaScript</td><td>Sessions 6–7</td><td>Chapter 3</td><td>CLO3</td><td>Variables, functions, arrays, loops, DOM API, events, HTML5 + JS form validation</td></tr>
    <tr><td><strong>MOOC 4:</strong> Advanced Styling with Responsive Design</td><td>Sessions 8–9</td><td>Chapter 4</td><td>CLO4</td><td>Viewport, media queries, mobile-first, fluid media, Bootstrap 5, cross-device audits</td></tr>
    <tr><td><strong>MOOC 5:</strong> Web Design for Everybody Capstone</td><td>Sessions 10–12 + Offline review</td><td>Chapter 5</td><td>CLO5</td><td>Design phase (sitemap/wireframe), coding phase, validation, peer review (assignments graded by fellow learners using a rubric) &amp; final submission</td></tr>
  </tbody>
</table>
<p>Here is a small optional Node.js script to verify the exact 150-hour FLM breakdown and required weekly pace (remember the syllabus requires studying <strong>at least 5 hours/week</strong> on Coursera and complying with the <strong>Coursera Code of Conduct</strong> — never copy another learner's work in peer-graded assignments, as violations may be handled by Coursera under their policies):</p>
<pre><code class="language-javascript">const syllabusHours = {
  onlineMoocs: 50,
  offlineReview: 3,
  teExam: 1,
  peExam: 2,
  selfStudy: 94
};

const totalHours = Object.values(syllabusHours).reduce((sum, h) =&gt; sum + h, 0);
const moocs = [
  { mooc: 'MOOC 1', name: 'Introduction to HTML5', sessions: 'Buổi 1-3', clo: 'CLO1' },
  { mooc: 'MOOC 2', name: 'Introduction to CSS3', sessions: 'Buổi 4-5', clo: 'CLO2' },
  { mooc: 'MOOC 3', name: 'Interactivity with JavaScript', sessions: 'Buổi 6-7', clo: 'CLO3' },
  { mooc: 'MOOC 4', name: 'Advanced Styling with Responsive Design', sessions: 'Buổi 8-9', clo: 'CLO4' },
  { mooc: 'MOOC 5', name: 'Web Design for Everybody Capstone', sessions: 'Buổi 10-12', clo: 'CLO5' }
];

console.log('Tổng thời lượng FLM (sylID 13172): ' + totalHours + ' giờ');
console.log('Phân bổ: ' + syllabusHours.onlineMoocs + 'h online + ' + syllabusHours.offlineReview + 'h offline + ' + syllabusHours.teExam + 'h TE + ' + syllabusHours.peExam + 'h PE + ' + syllabusHours.selfStudy + 'h tự học');
console.log('--- Lộ trình 5 MOOC Coursera ---');
for (const item of moocs) {
  console.log(item.mooc + ' | ' + item.sessions + ' | ' + item.clo + ' | ' + item.name);
}
const minHoursPerWeek = 5;
console.log('Nhịp học tối thiểu theo syllabus FLM: &gt;= ' + minHoursPerWeek + ' giờ/tuần');</code></pre>
<div class="out">Tổng thời lượng FLM (sylID 13172): 150 giờ
Phân bổ: 50h online + 3h offline + 1h TE + 2h PE + 94h tự học
--- Lộ trình 5 MOOC Coursera ---
MOOC 1 | Buổi 1-3 | CLO1 | Introduction to HTML5
MOOC 2 | Buổi 4-5 | CLO2 | Introduction to CSS3
MOOC 3 | Buổi 6-7 | CLO3 | Interactivity with JavaScript
MOOC 4 | Buổi 8-9 | CLO4 | Advanced Styling with Responsive Design
MOOC 5 | Buổi 10-12 | CLO5 | Web Design for Everybody Capstone
Nhịp học tối thiểu theo syllabus FLM: &gt;= 5 giờ/tuần</div>

<p><strong>How to study English Coursera videos if English is hard for you:</strong></p>
<ol>
  <li><strong>Read the matching Vietnamese lesson on this site first</strong> so you understand every concept and Vietnamese explanation before pressing play.</li>
  <li><strong>Turn on the English interactive transcript</strong> underneath every Coursera video (do not rely on auto-translated subtitles, which often mangle HTML/CSS terms).</li>
  <li><strong>Keep a running mini glossary</strong> of key English terms (such as <em>padding</em>, <em>margin</em>, <em>specificity</em>, <em>viewport</em>, <em>event listener</em>) because TE questions regularly use original English HTML/CSS/JS terminology.</li>
  <li><strong>Code along in VS Code</strong> after every short video — watching five videos in a row without typing creates an illusion of understanding.</li>
</ol>

<p>Now look at the <strong>four strict grading gates</strong> in WED201c:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">All 5 MOOC certificates</span><span class="lz-d">Mandatory to sit the campus Final Exam. Missing even MOOC 5's certificate blocks you from taking TE and PE.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">On-time Bonus (+1)</span><span class="lz-d">Finish all 5 MOOCs before the school's deadline to earn <strong>Bonus = 1</strong> (otherwise 0).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">TE ≥ 4 AND PE ≥ 4</span><span class="lz-d">TE (60 MCQs / 60 min) = 50% and PE (1 practical / 120 min) = 50%. Either paper below 4 fails the course.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">FR ≥ 5 (out of 10)</span><span class="lz-d"><strong>FE</strong> = Final Exam score (<code>FE = (TE + PE) / 2</code>) and <strong>FR</strong> = Final Result (<code>FR = min(10, FE + Bonus)</code>). You must clear Gate 3 AND Gate 4 together.</span></div>
</div>

<p>To make these rules impossible to misread, check the output of this Node.js simulator on five realistic student scenarios (optional: if you want to run it yourself, see the short Node.js &amp; Terminal guide in the next section):</p>
<pre><code class="language-javascript">function evaluateWed201c(student) {
  if (!student.allMoocsCertified) {
    return {
      name: student.name,
      status: 'KHONG DU DIEU KIEN THI',
      detail: 'Chưa đủ chứng chỉ cả 5 MOOC Coursera'
    };
  }

  const fe = (student.te + student.pe) / 2;
  const bonus = student.moocsOnTime ? 1 : 0;
  const fr = Math.min(10, fe + bonus);
  const passed = student.te &gt;= 4 &amp;&amp; student.pe &gt;= 4 &amp;&amp; fr &gt;= 5;

  return {
    name: student.name,
    fe: Number(fe.toFixed(2)),
    bonus,
    fr: Number(fr.toFixed(2)),
    status: passed ? 'QUA MON' : 'ROT MON',
    detail: passed
      ? 'Đạt đủ TE &gt;= 4, PE &gt;= 4 và FR &gt;= 5'
      : 'Không đạt đủ điều kiện sàn (TE &gt;= 4, PE &gt;= 4, FR &gt;= 5)'
  };
}

const cases = [
  { name: 'SV A (Đủ MOOC sớm, thi đều)', allMoocsCertified: true, moocsOnTime: true, te: 6.5, pe: 7.0 },
  { name: 'SV B (Cứu bằng Bonus +1)', allMoocsCertified: true, moocsOnTime: true, te: 4.5, pe: 4.5 },
  { name: 'SV C (Trễ hạn Bonus = 0)', allMoocsCertified: true, moocsOnTime: false, te: 4.5, pe: 4.5 },
  { name: 'SV D (Lệch điểm, PE &lt; 4)', allMoocsCertified: true, moocsOnTime: true, te: 8.5, pe: 3.5 },
  { name: 'SV E (Thiếu chứng chỉ MOOC 5)', allMoocsCertified: false, moocsOnTime: false, te: 0, pe: 0 }
];

for (const c of cases) {
  const r = evaluateWed201c(c);
  if (r.fe === undefined) {
    console.log(r.name + ' =&gt; ' + r.status + ' (' + r.detail + ')');
  } else {
    console.log(
      r.name + ' =&gt; FE=' + r.fe + ', Bonus=' + r.bonus + ', FR=' + r.fr + ' =&gt; ' + r.status
    );
  }
}</code></pre>
<div class="out">SV A (Đủ MOOC sớm, thi đều) =&gt; FE=6.75, Bonus=1, FR=7.75 =&gt; QUA MON
SV B (Cứu bằng Bonus +1) =&gt; FE=4.5, Bonus=1, FR=5.5 =&gt; QUA MON
SV C (Trễ hạn Bonus = 0) =&gt; FE=4.5, Bonus=0, FR=4.5 =&gt; ROT MON
SV D (Lệch điểm, PE &lt; 4) =&gt; FE=6, Bonus=1, FR=7 =&gt; ROT MON
SV E (Thiếu chứng chỉ MOOC 5) =&gt; KHONG DU DIEU KIEN THI (Chưa đủ chứng chỉ cả 5 MOOC Coursera)</div>

<p>Look closely at <strong>SV B vs SV C</strong> and <strong>SV D</strong>. Finishing your MOOCs early turns a 4.5/4.5 exam into a pass (FR = 5.5), whereas missing the bonus deadline fails at 4.5. Meanwhile, SV D got an impressive 8.5 on TE and even had the Bonus (FR = 7.0), yet still <strong>failed</strong> because PE was 3.5 (&lt; 4). You must train for <em>both</em> TE and PE.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaving Coursera peer-graded assignments until the final week.</strong> Several MOOCs (especially MOOC 4 and MOOC 5 Capstone) use peer review: after you submit your website, other learners around the world must grade it before Coursera issues your certificate. Submitting two days before the school deadline often leaves you stuck waiting for reviews — costing you your +1 Bonus or even blocking your exam eligibility. Submit every peer assignment at least 5–7 days ahead of the deadline.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — clicking through Coursera videos at 2x speed without writing code.</strong> Because Coursera certificates only unlock the exam room, rushing through videos to collect certificates leaves you completely unprepared for the 120-minute Practical Exam (PE) and code-reading questions in TE. Treat every chapter lab on this site as mandatory practice.</p></div>

<h3>See it with your own eyes: run your first real web page</h3>
<p>Before moving to Chapter 1, let us build and inspect a complete, working HTML5 page right now so you can <em>see</em> HTML, CSS and JavaScript working together on your own computer. Normally you will separate CSS and JS into their own files (starting in Chapters 2 and 3); here we keep all three in one file (<code>01-trang-dau-tien.html</code>) so you can run it in 60 seconds.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
  &lt;title&gt;Trang đầu tiên — WED201c&lt;/title&gt;
  &lt;style&gt;
    body {
      font-family: system-ui, sans-serif;
      max-width: 680px;
      margin: 40px auto;
      padding: 0 16px;
      line-height: 1.6;
      background: #f8fafc;
      color: #0f172a;
    }
    .card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 20px;
    }
    .dark {
      background: #0f172a;
      color: #f8fafc;
    }
    .dark .card {
      background: #1e293b;
      border-color: #334155;
    }
    button {
      padding: 10px 16px;
      border: none;
      border-radius: 8px;
      background: #2563eb;
      color: #ffffff;
      cursor: pointer;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;h1&gt;Xin chào từ WED201c&lt;/h1&gt;
    &lt;p&gt;Một trang web thật luôn gồm 3 lớp: HTML, CSS và JavaScript.&lt;/p&gt;
  &lt;/header&gt;

  &lt;main&gt;
    &lt;section class="card"&gt;
      &lt;h2&gt;Hồ sơ học tập&lt;/h2&gt;
      &lt;p&gt;Mục tiêu học kỳ này: hoàn thành 5 MOOC Coursera và tự dựng website responsive.&lt;/p&gt;
      &lt;p id="status"&gt;Trạng thái: Chế độ sáng (Light mode)&lt;/p&gt;
      &lt;button id="toggleBtn" type="button"&gt;Đổi nền Sáng / Tối&lt;/button&gt;
    &lt;/section&gt;
  &lt;/main&gt;

  &lt;script&gt;
    const btn = document.getElementById('toggleBtn');
    const statusText = document.getElementById('status');

    btn.addEventListener('click', function () {
      const isDark = document.body.classList.toggle('dark');
      statusText.textContent = isDark
        ? 'Trạng thái: Chế độ tối (Dark mode)'
        : 'Trạng thái: Chế độ sáng (Light mode)';
      console.log('Đã chuyển giao diện:', isDark ? 'dark' : 'light');
    });
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong>How each part of the code above works</strong> (do not worry about memorising the syntax yet — Chapters 1, 2 and 3 will teach every detail; right now just notice the flow: click button → JS adds/removes class <code>dark</code> on <code>&lt;body&gt;</code> → CSS <code>.dark</code> switches colours):</p>
<table>
  <thead>
    <tr><th>Code snippet</th><th>Layer</th><th>What it does</th></tr>
  </thead>
  <tbody>
    <tr><td><code>&lt;header&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;section class="card"&gt;</code>, <code>&lt;button id="toggleBtn"&gt;</code></td><td><strong>HTML</strong> (Structure)</td><td>Builds the page skeleton: heading, info card, status line (<code>id="status"</code>), and clickable button (<code>id="toggleBtn"</code>).</td></tr>
    <tr><td><code>body { ... }</code>, <code>.card { ... }</code></td><td><strong>CSS</strong> (Default look)</td><td>Centres the content (<code>max-width</code>, <code>margin</code>), sets fonts, light background, and rounded card corners.</td></tr>
    <tr><td><code>.dark { ... }</code> &amp; <code>.dark .card { ... }</code></td><td><strong>CSS</strong> (Dark theme)</td><td>Switches background and text to dark colours — only active when <code>&lt;body&gt;</code> has <code>class="dark"</code> (<code>.dark .card</code> targets a <code>.card</code> inside a <code>.dark</code> element).</td></tr>
    <tr><td><code>btn.addEventListener('click', ...)</code> &amp; <code>classList.toggle('dark')</code></td><td><strong>JavaScript</strong> (Click &amp; toggle)</td><td>Listens for every button click; <code>classList.toggle('dark')</code> adds class <code>dark</code> to <code>&lt;body&gt;</code> if missing, or removes it if already there (returning <code>true</code>/<code>false</code>).</td></tr>
    <tr><td><code>isDark ? '...Dark...' : '...Light...'</code></td><td><strong>JavaScript</strong> (Ternary <code>?:</code>)</td><td>A compact <code>if/else</code>: if <code>isDark</code> is true, update the status text to Dark mode, otherwise Light mode, then log to Console.</td></tr>
  </tbody>
</table>
<p><strong>Step-by-step on Mac or Windows:</strong></p>
<ol>
  <li>Create a folder named <code>wed201c-demo</code>, open it in VS Code, and save the code above as <code>01-trang-dau-tien.html</code>.</li>
  <li>Double-click the file directly to open it in Chrome, Edge or Firefox (fastest way, no extra setup needed). If you want the page to auto-reload whenever you save in VS Code, install the <strong>Live Server</strong> extension in VS Code first, then right-click → <em>Open with Live Server</em>. You will see a clean white card with a blue button; clicking the button switches the entire page between light and dark themes.</li>
  <li>Open <strong>DevTools</strong> (press <code>F12</code> on Windows/Linux, or <code>Cmd + Option + I</code> on macOS) and inspect four tabs:
    <ul>
      <li><strong>Elements:</strong> Watch the <code>&lt;body&gt;</code> tag gain and lose <code>class="dark"</code> live each time you click the button.</li>
      <li><strong>Styles:</strong> Click <code>&lt;section class="card"&gt;</code> and uncheck <code>border-radius: 12px</code> — the rounded corners turn sharp immediately without editing your file.</li>
      <li><strong>Console:</strong> Every click prints a fresh log message from your JavaScript.</li>
      <li><strong>Toggle Device Toolbar</strong> (the phone/tablet icon at the top-left of DevTools): switch to a mobile phone width and see how <code>meta name="viewport"</code> and <code>max-width</code> keep the text readable.</li>
    </ul>
  </li>
</ol>
<div class="callout ok"><strong>Optional — how to run the Node.js scripts in this lesson:</strong> <strong>Node.js</strong> is a runtime that runs JavaScript files directly on your computer (outside a browser). To try the <code>.mjs</code> scripts below: (1) install the LTS version of Node.js from <code>nodejs.org</code> (see <a href="/courses/web-foundations/learn?lessonSlug=wf-1-5-node-npm">1.5 Node &amp; npm</a>), (2) save the <code>.mjs</code> file inside the same <code>wed201c-demo</code> folder next to <code>01-trang-dau-tien.html</code>, (3) in VS Code open <strong>Terminal → New Terminal</strong> (see <a href="/courses/web-foundations/learn?lessonSlug=wf-1-1-terminal">1.1 Terminal</a>), and type <code>node 02-kiem-html.mjs</code>. If you have not installed Node.js yet, you can simply read the outputs below and try running them later.</div>
<p>Here is a small automated script (<code>02-kiem-html.mjs</code>) that reads <code>./01-trang-dau-tien.html</code> by default (or any file path you pass after the command, such as <code>node 02-kiem-html.mjs page.html</code>) and checks core HTML5 requirements — a miniature preview of how tools like the W3C Validator inspect your code:</p>
<pre><code class="language-javascript">import fs from 'node:fs';

const filePath = process.argv[2] ?? './01-trang-dau-tien.html';
const html = fs.readFileSync(filePath, 'utf8');

const checks = [
  ['Có khai báo &lt;!DOCTYPE html&gt;', /&lt;!DOCTYPE html&gt;/i.test(html)],
  ['Có thuộc tính lang trên &lt;html&gt;', /&lt;html[^&gt;]+lang="/i.test(html)],
  ['Có thẻ &lt;meta charset="UTF-8"&gt;', /&lt;meta[^&gt;]+charset="UTF-8"/i.test(html)],
  ['Có thẻ &lt;meta name="viewport"&gt;', /&lt;meta[^&gt;]+name="viewport"/i.test(html)],
  ['Có thẻ ngữ nghĩa &lt;header&gt; và &lt;main&gt;', /&lt;header&gt;/.test(html) &amp;&amp; /&lt;main&gt;/.test(html)],
  ['Có lớp trình bày &lt;style&gt; (CSS)', /&lt;style&gt;/.test(html)],
  ['Có lớp tương tác &lt;script&gt; (JS)', /&lt;script&gt;/.test(html)]
];

console.log('=== KIỂM TRA CẤU TRÚC TỆP HTML ===');
for (const [label, passed] of checks) {
  console.log((passed ? '[DAT] ' : '[LOI] ') + label);
}

const imgs = html.match(/&lt;img&#92;b[^&gt;]*&gt;/gi) || [];
const missingAlt = imgs.filter((tag) =&gt; !/&#92;balt=/i.test(tag));
console.log('Số thẻ &lt;img&gt;: ' + imgs.length + ' | Thiếu alt: ' + missingAlt.length);</code></pre>
<div class="out">=== KIỂM TRA CẤU TRÚC TỆP HTML ===
[DAT] Có khai báo &lt;!DOCTYPE html&gt;
[DAT] Có thuộc tính lang trên &lt;html&gt;
[DAT] Có thẻ &lt;meta charset="UTF-8"&gt;
[DAT] Có thẻ &lt;meta name="viewport"&gt;
[DAT] Có thẻ ngữ nghĩa &lt;header&gt; và &lt;main&gt;
[DAT] Có lớp trình bày &lt;style&gt; (CSS)
[DAT] Có lớp tương tác &lt;script&gt; (JS)
Số thẻ &lt;img&gt;: 0 | Thiếu alt: 0</div>

<h3>The attacker's view and real-world incidents: what to know from day one</h3>
<p>Understanding how browsers work immediately protects you from two common real-world mistakes:</p>
<ul>
  <li><strong>Phishing / UI cloning (Visual spoofing):</strong> Because the browser downloads HTML and CSS to render a page, <em>any</em> attacker can save a bank's or university's login page and host an identical-looking copy on a lookalike domain. <strong>Lesson:</strong> Never trust a website because its buttons and logo look authentic — always verify the exact domain name in the address bar and HTTPS.</li>
  <li><strong>Bypassing client-side validation via DevTools:</strong> Many students build an e-commerce form in SWP391 and put <code>min="1"</code> in HTML or check the price in JavaScript, believing the backend is now safe. Any attacker can press <code>F12</code>, edit the HTML attribute to <code>min="-100"</code>, or send a direct HTTP request that skips JavaScript completely. <strong>Lesson:</strong> Client-side validation (Chapter 3, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">Lesson 3.9</a>) improves user experience, while real security enforcement must <em>always</em> happen on the server (covered deeply in <a href="/courses/web-security">Web Security</a>).</li>
</ul>

<h3>Your course-long project: pick one topic and grow it across 5 milestones</h3>
<p>Reading HTML and CSS tags without building something real fades within a week. Across WED201c, you will pick <strong>one real multi-page website topic</strong> right now and evolve it chapter by chapter through five project milestones — which also prepares you directly for MOOC 5 (Capstone) and your CV:</p>
<ul>
  <li><strong>Milestone 1 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">Lab 1.9</a>):</strong> Build the multi-page semantic HTML5 skeleton, navigation, images with proper <code>alt</code> text, tables/forms, and zero W3C validation errors.</li>
  <li><strong>Milestone 2 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">Lab 2.12</a>):</strong> Design the visual identity, typography, colour palette, Flexbox and CSS Grid layouts.</li>
  <li><strong>Milestone 3 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">Lab 3.10</a>):</strong> Add real JavaScript interactivity (interactive gallery/filter, dynamic list, and full form validation).</li>
  <li><strong>Milestone 4 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">Lab 4.6</a>):</strong> Make every page responsive across mobile, tablet and desktop using media queries and/or Bootstrap 5.</li>
  <li><strong>Milestone 5 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-5-lab">Lab 5.5</a>):</strong> Run accessibility, Lighthouse (Chrome's built-in audit tool for performance, accessibility and SEO) and W3C audits, publish online, and complete a capstone self-defence review.</li>
</ul>
<p><strong>Choose one of the six suggested topics below — or propose your own:</strong></p>
<table>
  <thead>
    <tr><th>#</th><th>Suggested project topic</th><th>Recommended pages &amp; features</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Personal Portfolio (for your OJT CV)</strong></td><td>Home / About, Projects showcase with filterable cards, Skills &amp; timeline table, Contact form — directly attachable to your FPT Software OJT application.</td></tr>
    <tr><td><strong>2</strong></td><td><strong>FPTU Student Club Website</strong></td><td>Club introduction, Weekly activity schedule (table), Event photo gallery with JS lightbox, Member registration form.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Local Café / Milk Tea Shop (Hoa Lac)</strong></td><td>Brand story, Categorised drinks menu &amp; price table, Store gallery, Table booking / feedback form.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Tech Product Landing Page</strong></td><td>Hero showcase (e.g., study app, mechanical keyboard or headphones), Feature comparison table, Interactive FAQ &amp; pre-order form.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Local Travel &amp; Food Blog</strong></td><td>Destination articles with semantic headings, Photo stories with category filter in JS, Travel cost table &amp; newsletter signup.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Student Tech Event / Workshop Microsite</strong></td><td>Event overview, Speaker lineup cards, Full session timetable, Attendee registration form with validation.</td></tr>
    <tr><td><strong>Custom</strong></td><td><strong>Your own topic (Custom choice)</strong></td><td>Propose any real idea you care about (a family shop, a study-note hub, a hobby site) as long as it has <strong>at least 3 linked pages</strong>, a <strong>table or photo gallery</strong>, and <strong>at least 1 validated form</strong>.</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Action before Chapter 1:</strong> Please <strong>register your course-long capstone project topic below</strong> (choose from 1–6 or enter your custom topic) so every chapter milestone builds toward one polished website you are proud to publish.</div>

<h3>How companies work in practice</h3>
<p>In a real software company (including projects you will see during OJT at FPT Software), a designer delivers screen mockups in Figma (a collaborative UI design tool), and front-end / full-stack engineers translate them into accessible, responsive code — either in plain HTML/CSS/JS or inside component libraries like React with Tailwind or Bootstrap. Before merging a pull request (reviewing and combining a teammate's code changes into the shared project repository on GitHub/GitLab), teams check three things you learn right here in WED201c: Does the layout break on narrow phone screens? Can a keyboard-only user navigate it? Does Chrome DevTools show any console errors or broken asset paths? Even senior React engineers spend half their debugging day inspecting raw DOM elements and computed CSS rules in DevTools.</p>

<h3>What interviewers ask</h3>
<ul>
  <li><strong>Q1: What are the distinct roles of HTML, CSS and JavaScript, and why keep them separated?</strong><br><em>Short answer:</em> HTML defines semantic structure, CSS controls visual presentation and responsive layout, and JavaScript handles behaviour and interactivity. Separating them makes code easier to maintain, lets one stylesheet restyle many pages, and keeps content accessible to search engines and screen readers.</li>
  <li><strong>Q2: If a project uses React or Bootstrap, does the browser run React directly?</strong><br><em>Short answer:</em> No. The browser only parses and renders standard HTML/DOM, CSS and JavaScript. Frameworks compile or execute down to those three web standards.</li>
  <li><strong>Q3: If you validate a form using HTML5 attributes and JavaScript, can the backend skip validation?</strong><br><em>Short answer:</em> Never. Anything in the browser can be edited via DevTools or bypassed by sending a raw HTTP request. Front-end validation helps real users immediately; backend validation protects data integrity and security.</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>WED201c has two campus final exams weighing 50% each:</p>
<ul>
  <li><strong>TE (Theoretical Exam — 60 MCQs in 60 minutes):</strong> Tests concrete details from all 5 MOOCs — HTML tags/attributes, CSS selectors/units/box model/positioning, JavaScript syntax/DOM/events, responsive design and Bootstrap. Practice directly in the <a href="/exam?course=WED201c">WED201c Exam Room</a> and review <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">Lesson T.1 — TE exam map</a>.</li>
  <li><strong>PE (Practical Exam — 1 practical task in 120 minutes):</strong> Common formats to prepare for include coding a responsive page layout from a visual spec, adding semantic HTML sections/forms/tables, styling with CSS, and writing basic JavaScript interactivity (note: exact question wording varies by term — see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">Lesson T.2 — PE guide</a> for a timed workflow).</li>
</ul>
<p><strong>Three quick TE-style warm-up questions:</strong></p>
<ol>
  <li><strong>A developer wants to change the colour and spacing of every heading across ten HTML pages without editing each page's content. Which technology is designed for this job?</strong><br>A. HTML5 · B. CSS3 · C. SQL · D. HTTP<br><em>Answer:</em> <strong>B (CSS3)</strong> — CSS separates presentation from HTML structure so one external stylesheet controls styling across multiple pages.</li>
  <li><strong>Which statement about the current HTML specification is accurate?</strong><br>A. HTML5 was replaced by HTML6 in 2020 · B. HTML is maintained today as the WHATWG HTML Living Standard · C. HTML handles database storage directly · D. HTML is only supported on Chrome<br><em>Answer:</em> <strong>B</strong> — Since 2019, W3C and WHATWG unified around the continuously updated HTML Living Standard at <code>html.spec.whatwg.org</code>.</li>
  <li><strong>A WED201c student finishes all 5 Coursera MOOCs before the deadline (Bonus = 1), scores TE = 8.0 and PE = 3.5. What is the official result?</strong><br>A. Pass because FR = 6.75 &gt;= 5 · B. Pass because FE = 5.75 &gt;= 5 · C. Fail because PE &lt; 4 · D. Not allowed to sit the exam<br><em>Answer:</em> <strong>C (Fail)</strong> — Passing requires <em>all three</em> conditions simultaneously: TE ≥ 4, PE ≥ 4, and FR ≥ 5.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Create <code>01-trang-dau-tien.html</code> inside a folder named <code>wed201c-demo</code> in VS Code using the code above, and double-click it to open in Chrome, Edge or Firefox. Click the button to toggle Light/Dark mode.</li>
  <li>Press <code>F12</code> (or <code>Cmd + Option + I</code> on Mac) and check <strong>Elements</strong> (watch <code>class="dark"</code> toggle on <code>&lt;body&gt;</code>), <strong>Styles</strong> (disable <code>border-radius</code> temporarily), <strong>Console</strong> (read the log output), and <strong>Toggle Device Toolbar</strong> (preview a mobile width).</li>
  <li>Open DevTools on <em>this very page</em> on <code>cuongthai.com</code> (and optionally on FPTU's FAP/FLM portal) and locate the <code>&lt;h2&gt;</code> heading inside the Elements tree — proving with your own eyes that real production websites render as HTML + CSS + JS in your browser.</li>
  <li><strong>Optional (if Node.js is installed):</strong> Save <code>02-kiem-html.mjs</code> and <code>03-tinh-diem-wed201c.mjs</code> inside the same <code>wed201c-demo</code> folder, open VS Code's Terminal (<strong>Terminal → New Terminal</strong>), and run <code>node 02-kiem-html.mjs</code> and <code>node 03-tinh-diem-wed201c.mjs</code> (add a 6th test case with your own target TE/PE scores). If you have not used Terminal or Node.js before, see <a href="/courses/web-foundations/learn?lessonSlug=wf-1-1-terminal">1.1 Terminal</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-1-5-node-npm">1.5 Node &amp; npm</a>.</li>
  <li>Pick your course-long project topic from the table above (or write down your custom idea with its 3 pages) and register it before starting Chapter 1.</li>
</ol>
<p><strong>Done when:</strong> <code>01-trang-dau-tien.html</code> toggles Dark mode in your browser with logs appearing in the Console, you have inspected a real DOM element with DevTools, and you have chosen your course-long project topic.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HTML5 (HyperText Markup Language)</span><span class="v">The standard markup language that defines the structure and semantic meaning of web page content.</span></div>
  <div class="kv"><span class="k">CSS3 (Cascading Style Sheets)</span><span class="v">The stylesheet language that controls colours, fonts, spacing, layout and responsive rules.</span></div>
  <div class="kv"><span class="k">JavaScript</span><span class="v">The browser's programming language for reacting to user actions, updating the DOM and validating input.</span></div>
  <div class="kv"><span class="k">DOM (Document Object Model)</span><span class="v">The live tree of objects the browser builds from HTML so CSS and JavaScript can style and modify the page.</span></div>
  <div class="kv"><span class="k">Responsive Design</span><span class="v">Designing pages so layouts, images and typography adapt cleanly to any screen size.</span></div>
  <div class="kv"><span class="k">Accessibility (a11y / WCAG 2.2)</span><span class="v">Building websites usable by everyone, including keyboard-only and screen-reader users, guided by W3C WCAG 2.2.</span></div>
  <div class="kv"><span class="k">HTML Living Standard</span><span class="v">The single continuously updated official HTML specification maintained by WHATWG (agreed with W3C in 2019).</span></div>
  <div class="kv"><span class="k">Peer Review &amp; Capstone</span><span class="v">Coursera assignments graded by fellow learners (submit early!) culminating in MOOC 5's full website project.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Every website in the browser rests on three core standards: <strong>HTML</strong> (structure), <strong>CSS</strong> (style &amp; layout), and <strong>JavaScript</strong> (interactivity).</li>
  <li>The web grew from Tim Berners-Lee's 1989–1991 work at CERN, W3C (1994), JavaScript (1995), CSS (1996), and HTML5 (2014) to today's WHATWG HTML Living Standard and WCAG 2.2 (2023).</li>
  <li>Bootstrap, Tailwind and React sit <em>on top of</em> HTML/CSS/JS — mastering WED201c first makes FER202, SWP391 and OJT dramatically easier.</li>
  <li>To pass WED201c, earn all <strong>5 Coursera MOOC certificates</strong> first (aim early for the +1 Bonus and peer-review wait time), then clear <strong>TE ≥ 4, PE ≥ 4, and FR ≥ 5</strong>.</li>
  <li>Client-side HTML/CSS/JS is visible and editable in DevTools — never judge a site's authenticity by appearance alone, and always enforce real validation on the backend.</li>
  <li>Pick one course-long project topic today and grow it across all five chapter milestones into a portfolio-ready website.</li>
</ul>

<h3>📚 Full resources</h3>
<a class="link-card" href="https://www.coursera.org/specializations/web-design" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Web Design for Everybody Specialization (University of Michigan)</span><span class="lc-sub">The official 5-MOOC specialization mapped to WED201c (Sessions 1–12).</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">1️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 1 — Introduction to HTML5</span><span class="lc-sub">Sessions 1–3 (CLO1): web basics, semantic HTML5, accessibility, validation and hosting.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/introcss" target="_blank" rel="noopener">
  <span class="lc-ico">2️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 2 — Introduction to CSS3</span><span class="lc-sub">Sessions 4–5 (CLO2): selectors, box model, styling, positioning and transitions.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/javascript" target="_blank" rel="noopener">
  <span class="lc-ico">3️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 3 — Interactivity with JavaScript</span><span class="lc-sub">Sessions 6–7 (CLO3): JavaScript basics, DOM events, arrays, loops and form validation.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">4️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 4 — Advanced Styling with Responsive Design</span><span class="lc-sub">Sessions 8–9 (CLO4): fluid layouts, media queries, mobile-first design and Bootstrap.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">5️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 5 — Web Design for Everybody Capstone</span><span class="lc-sub">Sessions 10–12 (CLO5): plan, build, validate and submit your complete responsive portfolio site.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTML Reference</span><span class="lc-sub">The trusted daily reference for every HTML5 element, attribute and semantic rule.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — CSS Reference</span><span class="lc-sub">Complete guide to selectors, box model, Flexbox, Grid, units and media queries.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript Reference</span><span class="lc-sub">Authoritative documentation for browser JavaScript, DOM APIs and events.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn Web Development (Google)</span><span class="lc-sub">Structured, modern guides on HTML, CSS, responsive design, accessibility and performance.</span></span>
</a>
<a class="link-card" href="https://github.com/validator/validator" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">W3C Nu HTML Checker (validator.w3.org)</span><span class="lc-sub">Official W3C HTML Validator project (run online at validator.w3.org) to catch syntax and nesting errors before MOOC submissions or PE practice.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">WHATWG — HTML Living Standard</span><span class="lc-sub">The authoritative, continuously maintained HTML specification used by all modern browsers.</span></span>
</a>
<a class="link-card" href="https://github.com/w3c/wcag" target="_blank" rel="noopener">
  <span class="lc-ico">♿</span>
  <span class="lc-body"><span class="lc-title">W3C — Web Content Accessibility Guidelines (WCAG 2.2)</span><span class="lc-sub">Official W3C WCAG repository and standard (WCAG 2.2 Recommendation, October 2023) defining how to make web content accessible to everyone.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WED201c · Mục 0 · Bài 0.4 · Bắt đầu tại đây</span>
<h2>Bắt đầu tại đây: thiết kế web thật ra là gì, WED201c học thế nào, và lộ trình của bạn từ số 0 tới qua thi</h2>
<p class="lead">Chào mừng bạn tới môn <strong>WED201c (Web Design — Thiết kế web)</strong>. Trước khi gõ thẻ HTML đầu tiên hay mở video Coursera đầu tiên, hãy dành khoảng hai mươi phút đọc bài này để thấy trọn bức tranh: thiết kế web trong ngành Kỹ thuật phần mềm thật sự là gì, HTML–CSS–JS nằm ở đâu cạnh React và backend của bạn, cách học 5 <strong>MOOC</strong> (Massive Open Online Course — khoá học trực tuyến mở đại trà) trên Coursera cùng luật tính điểm TE/PE, và chọn đề tài website bạn sẽ tự tay dựng xuyên suốt cả khoá.</p>
<p>Bài này nối tiếp và đi sâu hơn hẳn ba video giới thiệu ngắn đã có ở Mục 0 — <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-gioi-thieu">0.1 Giới thiệu môn học</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-dieu-kien-qua-mon">0.2 Cách chấm &amp; vai trò của MOOC</a>, và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">0.3 Cài công cụ</a>. Đây là điểm xuất phát ngay trước <strong>Buổi 1 (MOOC 1 – Module 1)</strong> để bạn học đúng hướng, không bỏ lỡ hạn chứng chỉ Coursera, và hiểu mọi kiến thức gắn với công việc thật ra sao.</p>

<h3>Thiết kế web là gì — và 3 ngôn ngữ làm nên mọi trang web</h3>
<p>Nhiều sinh viên năm nhất nghe hai chữ “Thiết kế web” (Web Design) liền nghĩ tới việc ngồi kéo thả hình ảnh trong Photoshop hay Figma (công cụ thiết kế bản vẽ giao diện phổ biến của designer). Trong WED201c — và khi đi làm phần mềm — <strong>thiết kế web là vừa thiết kế bố cục vừa trực tiếp viết mã giao diện chạy thật trên trình duyệt (browser) theo đúng chuẩn web mở</strong>, hiển thị đẹp trên cả điện thoại lẫn máy tính và mọi người đều dùng được.</p>
<p>Hãy liên tưởng tới việc xây một ngôi nhà. Bạn không thể sơn màu khi chưa đổ cột xây tường, và không thể lắp công tắc điện khi chưa có phòng ốc. Mọi trang web bạn từng mở — từ một trang giới thiệu cá nhân tới cổng dịch vụ ngân hàng — đều đứng trên đúng 3 lớp này làm việc cùng nhau:</p>
<p><img src="https://media.cuongthai.com/images/academy/WED201c/wed201c-d0-4-bat-dau-tai-day-a1.webp" alt="Ba mặt cắt ngôi nhà minh hoạ cấu trúc HTML, trang trí CSS và tương tác JavaScript"></p>
<div class="kv-grid">
  <div class="kv"><span class="k">HTML5 — Bộ khung bê tông &amp; vách phòng</span><span class="v">Quyết định <strong>cấu trúc và ý nghĩa nội dung</strong> (markup language — ngôn ngữ đánh dấu): đâu là tiêu đề, thanh điều hướng, đoạn văn, ảnh, bảng hay biểu mẫu. Không có HTML thì trang trắng trơn.</span></div>
  <div class="kv"><span class="k">CSS3 — Sơn tường, nội thất &amp; bố cục</span><span class="v">Quyết định <strong>kiểu dáng và khả năng đáp ứng màn hình</strong> (responsive design): màu sắc, phông chữ, khoảng cách, chia cột và cách trang tự co giãn từ màn hình máy tính xuống điện thoại.</span></div>
  <div class="kv"><span class="k">JavaScript — Hệ thống điện, công tắc &amp; cửa tự động</span><span class="v">Quyết định <strong>hành vi và tương tác</strong> (interactivity): phản hồi khi người dùng bấm nút, mở đóng menu, kiểm tra dữ liệu nhập vào biểu mẫu, cập nhật một phần trang mà không cần tải lại cả trang.</span></div>
</div>
<div class="callout ok"><strong>Một câu chốt để nhớ mãi:</strong> Dù công ty phía sau viết bằng framework hay ngôn ngữ máy chủ gì đi nữa, trình duyệt trên máy người dùng cuối cùng chỉ hiểu trực tiếp đúng 3 thứ — <strong>HTML</strong> (cấu trúc), <strong>CSS</strong> (kiểu dáng), và <strong>JavaScript</strong> (hành vi).</div>

<h3>Lịch sử hình thành web: từ 1989 tại CERN tới HTML Living Standard</h3>
<p>Biết lịch sử ngắn của web không phải để học thuộc cho vui — nó giải thích <em>vì sao</em> 3 ngôn ngữ lại tách rời nhau, vì sao nhiều bài hướng dẫn cũ dùng bảng HTML để dàn trang (cách làm lỗi thời cần tránh), và chính là nội dung mở màn của MOOC 1 – Module 1 (Buổi 1 trên <strong>FLM</strong> — FPT Learning Management, hệ thống học tập và đề cương môn học của FPTU).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1989–1991</span><span class="lz-t">Tim Berners-Lee &amp; WWW</span><span class="lz-d">Tim Berners-Lee đề xuất World Wide Web (WWW) tại phòng thí nghiệm CERN năm 1989, rồi tạo ra trang web, trình duyệt và máy chủ web đầu tiên giai đoạn 1990–1991 để các nhà khoa học nối tài liệu bằng HTML.</span></div>
  <div class="lz-step"><span class="lz-k">1994</span><span class="lz-t">Thành lập W3C</span><span class="lz-d">Tim Berners-Lee thành lập World Wide Web Consortium (W3C — Tổ chức Chuẩn mực Web Toàn cầu) nhằm giữ web là chuẩn mở, không bị một hãng trình duyệt nào độc quyền.</span></div>
  <div class="lz-step"><span class="lz-k">1995</span><span class="lz-t">JavaScript ra đời</span><span class="lz-d">Brendan Eich tạo ra JavaScript tại hãng Netscape năm 1995 để trang web có thể kiểm tra biểu mẫu và phản hồi người dùng ngay trên trình duyệt.</span></div>
  <div class="lz-step"><span class="lz-k">12/1996</span><span class="lz-t">CSS Level 1</span><span class="lz-d">CSS Level 1 (Cascading Style Sheets — Bảng kiểu xếp tầng) đạt mức W3C Recommendation (mức chuẩn chính thức cao nhất của W3C) tháng 12/1996, tách phần trang trí khỏi nội dung HTML để một tệp CSS đổi được giao diện cả trăm trang.</span></div>
  <div class="lz-step"><span class="lz-k">28/10/2014</span><span class="lz-t">HTML5 thành chuẩn W3C</span><span class="lz-d">HTML5 chính thức đạt mức W3C Recommendation, mang lại thẻ ngữ nghĩa (semantic tags như <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;footer&gt;</code>) cùng âm thanh/video gốc không cần cài Flash.</span></div>
  <div class="lz-step"><span class="lz-k">2019–nay</span><span class="lz-t">WHATWG Living Standard</span><span class="lz-d">Từ năm 2019, W3C và tổ chức WHATWG thống nhất chỉ dùng một bản chuẩn cập nhật liên tục duy nhất — <strong>HTML Living Standard</strong> (<code>html.spec.whatwg.org</code>). Sẽ không có “HTML6”.</span></div>
  <div class="lz-step"><span class="lz-k">10/2023</span><span class="lz-t">WCAG 2.2 thành chuẩn W3C</span><span class="lz-d">W3C ban hành WCAG 2.2 (Hướng dẫn Khả năng Tiếp cận Nội dung Web), bổ sung tiêu chí về vùng bấm cảm ứng, tiêu điểm bàn phím và giao diện dễ dùng cho mọi đối tượng.</span></div>
</div>
<p>Sang <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">Bài 1.5 — Web chạy thế nào</a>, bạn sẽ theo dấu một yêu cầu HTTP thật từ trình duyệt tới máy chủ và xem trình duyệt biến HTML thành giao diện từng bước một.</p>

<h3>HTML–CSS–JS nằm ở đâu so với Bootstrap, Tailwind, React và Backend?</h3>
<p>Nếu bạn định đi theo <strong>Node.js</strong>, học thêm <strong>Java Spring Boot</strong> và sắp học React ở môn FER202, hẳn bạn từng thắc mắc: <em>“Đi làm công ty dùng React, Tailwind hay Bootstrap rồi, sao vẫn phải học kỹ HTML, CSS, JavaScript thuần?”</em> Hãy nhìn sơ đồ 4 tầng dưới đây, từ trên xuống dưới (từ màn hình người dùng tới cơ sở dữ liệu):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Trình duyệt &amp; Chuẩn gốc</span><span class="lz-v">Chrome, Edge, Safari, Firefox chỉ vẽ trực tiếp <strong>HTML + CSS + JavaScript</strong>. Mọi thư viện bên trên hay máy chủ bên dưới cuối cùng đều đổ ra đúng 3 thứ này cho trình duyệt đọc.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Framework CSS</span><span class="lz-v"><strong>Bootstrap 5</strong> (dạy ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-4-bootstrap">Bài 4.4</a>) và <a href="/courses/tailwind-css">Tailwind CSS</a> cung cấp sẵn các lớp CSS để dựng giao diện nhanh — nhưng bên dưới mỗi tên lớp vẫn là CSS thuần (Flexbox, Grid, padding, media query).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Thư viện / Framework UI</span><span class="lz-v"><a href="/courses/react">React</a> / Next.js (và môn <a href="/academy/courses/front-end-web-development-with-react">FER202</a> ở FPTU) chia giao diện lớn thành các thành phần (component) dùng lại được — JSX được biên dịch thành các lời gọi hàm JavaScript thường; React chạy đoạn JS đó để tạo và cập nhật phần tử DOM, rồi trình duyệt vẽ giao diện bằng CSS.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Backend &amp; Cơ sở dữ liệu</span><span class="lz-v"><a href="/courses/nodejs">Node.js</a>, <a href="/courses/spring-boot">Spring Boot</a> hay môn <a href="/academy/courses/java-web-application-development">PRJ301</a> xử lý nghiệp vụ, đăng nhập và truy vấn dữ liệu, rồi gửi HTML hoặc JSON qua HTTP lên giao diện.</span></div>
</div>
<p><strong>Tình huống “nếu… thì sao”:</strong> Nếu bỏ qua nền HTML/CSS/JS mà nhảy thẳng sang chép mẫu React hoặc Bootstrap thì sao? Cảnh này gặp liên tục ở đồ án nhóm SWP391: giao diện chạy trên màn hình laptop thì ổn, mang lên máy chiếu hội đồng hoặc mở trên điện thoại liền tràn ngang, nút bấm lệch hàng. Vì không hiểu mô hình hộp (box model), độ ưu tiên CSS (specificity), Flexbox hay sự kiện DOM, bạn sẽ loay hoay sửa mù cả buổi cho một lỗi chỉ cần 2 phút. Nắm chắc WED201c một lần, sau này học <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-5-sang-react">Bài A.5 — Từ WED201c sang FER202</a> và React sẽ nhẹ tênh.</p>

<h3>Cần nền gì trước — và học xong bạn làm được gì?</h3>
<p>Theo syllabus chính thức trên FLM (Quyết định 932/QĐ-ĐHFPT ngày 22/08/2025, sylID 13172), môn WED201c có <strong>Tiên quyết: Không (None)</strong> — bạn hoàn toàn học được từ con số 0. Thứ duy nhất bạn cần trên máy Mac hay Windows là trình soạn thảo <strong>VS Code</strong> và một trình duyệt hiện đại (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">Bài 0.3 — Cài công cụ</a>).</p>
<p>Nếu đây là lần đầu bạn chạm vào trình soạn mã hay Git, mình khuyên xem lướt Mục 0 và Chương 1 của khoá <a href="/courses/web-foundations">Nền tảng Lập trình Web (web-foundations)</a> — cụ thể là bài <a href="/courses/web-foundations/learn?lessonSlug=wf-0-2-web-hoat-dong">0.2 Web hoạt động thế nào</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-0-3-cai-dat-may">0.3 Cài đặt máy</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-1-2-vscode">1.2 VS Code</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">1.3 Git</a>. Chỉ mất một buổi tối nhưng giúp tuần đầu học WED201c trơn tru hơn rất nhiều.</p>
<p>Học nghiêm túc xong môn này, bạn sẽ đạt trọn 5 <strong>CLO (Course Learning Outcomes — Chuẩn đầu ra môn học)</strong> của trường:</p>
<table>
  <thead>
    <tr><th>CLO</th><th>Chuẩn đầu ra theo syllabus FLM</th><th>Bạn thật sự làm được gì ngoài đời</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>CLO1</strong></td><td>Đưa một trang web từ bản gốc lên chuẩn HTML5</td><td>Dựng cấu trúc nhiều trang bằng HTML5 ngữ nghĩa, tiêu đề phân cấp rõ, ảnh có mô tả <code>alt</code>, bảng, biểu mẫu và kiểm lỗi sạch bằng W3C Validator.</td></tr>
    <tr><td><strong>CLO2</strong></td><td>Dùng CSS3 tạo kiểu dáng</td><td>Làm chủ chữ, màu, mô hình hộp, định vị, hiệu ứng chuyển cảnh, Flexbox và CSS Grid mà không phải copy-paste mù quáng.</td></tr>
    <tr><td><strong>CLO3</strong></td><td>Thêm tương tác bằng JavaScript</td><td>Đọc và thay đổi cây DOM, bắt sự kiện chuột/bàn phím/biểu mẫu và kiểm tra dữ liệu người dùng nhập.</td></tr>
    <tr><td><strong>CLO4</strong></td><td>Thiết kế responsive cho nhiều thiết bị</td><td>Dựng giao diện ưu tiên di động (mobile-first) với media query, ảnh linh hoạt và Bootstrap 5 chạy đẹp từ điện thoại tới màn hình lớn.</td></tr>
    <tr><td><strong>CLO5</strong></td><td>Vận dụng cả 4 kỹ năng xây một website hoàn chỉnh</td><td>Tự lập sơ đồ trang (sitemap — bản đồ liệt kê các trang và cách nối giữa chúng), phác thảo khung (wireframe — bản vẽ phác bố cục đen trắng trước khi viết mã), viết mã, kiểm chuẩn trợ năng, đưa lên mạng và bảo vệ dự án capstone.</td></tr>
  </tbody>
</table>
<p><strong>Lợi ích thiết thực cho việc học ở FPTU và đi làm:</strong></p>
<ul>
  <li><strong>Trong trường FPTU:</strong> Là bệ phóng trực tiếp cho <a href="/academy/courses/front-end-web-development-with-react">FER202 (React)</a>, <a href="/academy/courses/java-web-application-development">PRJ301 (Java Web)</a>, và đặc biệt là đồ án nhóm Kỳ 5 <a href="/academy/courses/software-development-project">SWP391</a> — nơi nhóm nào có giao diện sạch, responsive và dễ dùng luôn ghi điểm rất cao khi bảo vệ.</li>
  <li><strong>Khi đi OJT (On-the-Job Training — kỳ thực tập doanh nghiệp) và xin việc:</strong> Mở đường vào các vị trí <strong>Front-end Developer</strong> (lập trình viên giao diện), <strong>UI Developer</strong> (chuyên viên xây dựng giao diện), và <strong>Full-stack Developer</strong> (kết hợp cùng Node.js hoặc Spring Boot khi đi thực tập tại FPT Software và các công ty phần mềm).</li>
</ul>

<h3>Những website lớn ngoài đời thật dùng chuẩn web ra sao</h3>
<p>Chuẩn web mở không phải lý thuyết trong sách — nhiều hệ thống quy mô toàn cầu và phục vụ hàng triệu người dùng mỗi ngày đặt nền móng trực tiếp trên HTML ngữ nghĩa, CSS chuẩn, JavaScript và trợ năng:</p>
<ul>
  <li><strong>GOV.UK (Cổng dịch vụ công Chính phủ Anh — UK Government Digital Service):</strong> Hình mẫu nổi tiếng toàn thế giới với bộ <a href="https://design-system.service.gov.uk/" target="_blank" rel="noopener">GOV.UK Design System</a> mã nguồn mở, bám sát HTML5 ngữ nghĩa, tiêu chuẩn trợ năng WCAG và nguyên lý <em>progressive enhancement</em> (nâng cao dần — làm trang chạy được trước bằng HTML cơ bản rồi mới thêm CSS và JavaScript lên trên, để người dân vẫn làm được thủ tục hành chính kể cả khi mạng yếu hoặc thiết bị cũ).</li>
  <li><strong>Wikipedia (Wikimedia Foundation):</strong> Vận hành trên phần mềm mã nguồn mở MediaWiki do Wikimedia phát triển (<a href="https://www.wikipedia.org/" target="_blank" rel="noopener">wikipedia.org</a>); bạn có thể mở bất kỳ bài viết nào rồi bật DevTools để xem trực tiếp HTML, CSS và JavaScript chuẩn phục vụ người đọc trên khắp thế giới.</li>
  <li><strong>MDN Web Docs (Mozilla):</strong> Bộ tài liệu tra cứu số một của cộng đồng lập trình web toàn cầu, công khai mã nguồn nội dung trên <a href="https://github.com/mdn/content" target="_blank" rel="noopener">GitHub (mdn/content)</a>, xây dựng trực tiếp bằng các chuẩn web mở.</li>
  <li><strong>GitHub:</strong> Công cụ làm việc hằng ngày của kỹ sư phần mềm toàn cầu, phát triển giao diện dựa trên HTML/CSS chuẩn và hệ thống thiết kế mở <a href="https://github.com/primer/css" target="_blank" rel="noopener">Primer</a>.</li>
  <li><strong>Chính trang <code>cuongthai.com</code> bạn đang đọc:</strong> Bạn cứ nhấn <code>F12</code> (hoặc <code>Cmd + Option + I</code> trên macOS) ngay bây giờ mà xem — dù phía sau dùng công cụ hay máy chủ gì đi nữa, thứ trình duyệt trên máy bạn nhận về và vẽ thành từng dòng chữ này vẫn là các thẻ HTML, quy tắc CSS và JavaScript.</li>
  <li><strong>Những trang bạn mở hằng ngày (cổng FAP/FLM của trường FPTU, Shopee, Tiki…):</strong> Lần tới khi xem lịch học trên FAP, đọc đề cương trên FLM hay lướt mua hàng trên Shopee, Tiki, bạn chỉ cần nhấn <code>F12</code> mở DevTools — bạn sẽ thấy đúng 3 lớp quen thuộc: thẻ HTML cho cấu trúc, quy tắc CSS cho bố cục/màu sắc và JavaScript cho tương tác.</li>
</ul>
<p>Chuẩn web còn gắn với trách nhiệm pháp lý thật sự của doanh nghiệp. Trong vụ kiện đáng chú ý tại Mỹ <em>Robles v. Domino's Pizza</em> (2019), Toà phúc thẩm liên bang Khu vực 9 (US Ninth Circuit) phán quyết Đạo luật Người khuyết tật Hoa Kỳ (ADA) áp dụng cho website và ứng dụng di động của Domino's vì chúng gắn liền với các cửa hàng pizza thật, rồi trả vụ việc về toà cấp dưới xử lại. Khả năng tiếp cận (Accessibility — trợ năng) là yêu cầu pháp lý và nghề nghiệp có thật trong ngành, nên MOOC 1 đưa nội dung này vào dạy ngay ở Module 3 chứ không coi là phần phụ.</p>

<h3>Bản đồ liên thông: web-foundations ↔ WED201c → FER202 / React</h3>
<p>Để bạn không học chồng chéo mà biết rõ chỗ nào đã có nền, chỗ nào nên học sâu thêm cho đi làm, đây là bản đồ nối các khoá trên nền tảng:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Học song song / bổ trợ nền: <a href="/courses/web-foundations">Nền tảng Lập trình Web (web-foundations)</a></div><div class="lz-nsub">Phần nền HTML/CSS/JS cũng có ở khoá này theo góc nhìn kỹ sư đi làm — xem <a href="/courses/web-foundations/learn?lessonSlug=wf-2-1-html-basics">2.1 HTML</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-3-1-css-basics">3.1 CSS</a>, <a href="/courses/web-foundations/learn?lessonSlug=wf-4-1-variables-types">4.1 JS</a>, và muốn hiểu sâu cách trình duyệt vẽ trang xem <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">15.1 Từ HTML tới điểm ảnh</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đang học: WED201c (Chương 1–5 + Ôn thi TE/PE + Nâng cao)</div><div class="lz-nsub">Bám sát 5 MOOC Coursera Đại học Michigan và 12 buổi FLM, cộng thêm lab từng chương, mốc dự án xuyên suốt và khu ôn thi TE/PE chuyên sâu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Học tiếp ở FPTU: <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, <a href="/academy/courses/java-web-application-development">PRJ301</a> &amp; <a href="/academy/courses/software-development-project">SWP391</a></div><div class="lz-nsub">Mang nền HTML/CSS/JS sang dựng component React, giao diện Java Web và đồ án nhóm Kỳ 5.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyên sâu đi làm &amp; OJT (/courses)</div><div class="lz-nsub">Đào sâu với <a href="/courses/react/learn?lessonSlug=rx-0-8-bat-dau-tai-day">React (Bắt đầu tại đây)</a>, <a href="/courses/tailwind-css">Tailwind CSS</a>, <a href="/courses/ux-ui-for-developers">UX/UI cho lập trình viên</a>, <a href="/courses/seo-analytics">SEO &amp; Analytics</a>, và <a href="/courses/web-security">Bảo mật Web</a> ghép cùng <a href="/courses/nodejs">Node.js</a> hoặc <a href="/courses/spring-boot">Spring Boot</a>.</div></div></div>
</div>

<h3>Cách học Coursera 5 MOOC + 12 buổi FLM, cách tính điểm và điều kiện thi</h3>
<p>Bảng tóm tắt điều kiện qua môn bạn đã xem qua ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-dieu-kien-qua-mon">Bài 0.2</a>. Dưới đây là chiến lược học thật từng tuần để vừa lấy trọn điểm Bonus, vừa chắc tay vào phòng thi.</p>
<p>WED201c là môn <strong>3 tín chỉ, hình thức Online + Blended</strong> học theo bộ chuyên đề Coursera <strong>“Web Design for Everybody: Basics of Web Development &amp; Coding”</strong> (Đại học Michigan, giảng viên Colleen van Lent). Tổng <strong>150 giờ theo syllabus FLM</strong> gồm <strong>50 giờ online + 3 giờ offline + 1 giờ thi TE (Theoretical Exam — thi lý thuyết trắc nghiệm) + 2 giờ thi PE (Practical Exam — thi thực hành) + 94 giờ tự học</strong>, chia vào <strong>12 buổi FLM</strong>:</p>
<table>
  <thead>
    <tr><th>MOOC Coursera</th><th>Buổi FLM</th><th>Chương trên web</th><th>CLO</th><th>Trọng tâm kiến thức</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>MOOC 1:</strong> Introduction to HTML5</td><td>Buổi 1–3</td><td>Chương 1</td><td>CLO1</td><td>Lịch sử web, DOM, HTML5 ngữ nghĩa, ảnh/liên kết/bảng, trợ năng, kiểm chuẩn &amp; đưa lên mạng</td></tr>
    <tr><td><strong>MOOC 2:</strong> Introduction to CSS3</td><td>Buổi 4–5</td><td>Chương 2</td><td>CLO2</td><td>Bộ chọn (selector), độ ưu tiên (specificity), box model, đơn vị, màu, định vị, pseudo-class, transition, Flexbox/Grid</td></tr>
    <tr><td><strong>MOOC 3:</strong> Interactivity with JavaScript</td><td>Buổi 6–7</td><td>Chương 3</td><td>CLO3</td><td>Biến, hàm, mảng, vòng lặp, DOM API, sự kiện, kiểm tra dữ liệu biểu mẫu bằng HTML5 + JS</td></tr>
    <tr><td><strong>MOOC 4:</strong> Advanced Styling with Responsive Design</td><td>Buổi 8–9</td><td>Chương 4</td><td>CLO4</td><td>Viewport, media query, mobile-first, ảnh/chữ linh hoạt, Bootstrap 5, kiểm thử trên nhiều thiết bị</td></tr>
    <tr><td><strong>MOOC 5:</strong> Web Design for Everybody Capstone</td><td>Buổi 10–12 + Offline ôn tập</td><td>Chương 5</td><td>CLO5</td><td>Pha thiết kế (sitemap/wireframe), pha viết mã, kiểm chuẩn, chấm chéo (Peer Review — hình thức học viên nộp bài rồi các học viên khác trên Coursera chấm theo bảng tiêu chí có sẵn) &amp; nộp capstone</td></tr>
  </tbody>
</table>
<p>Dưới đây là một đoạn script Node.js nhỏ (tuỳ chọn chạy thử) kiểm tra đúng tổng 150 giờ FLM và nhịp học tối thiểu (lưu ý syllabus yêu cầu học <strong>tối thiểu 5 giờ/tuần</strong> trên Coursera và tuân thủ nghiêm <strong>Coursera Code of Conduct</strong> — Quy tắc ứng xử của Coursera; tuyệt đối không chép bài người khác nộp chấm chéo vì vi phạm Code of Conduct có thể bị Coursera xử lý theo quy định của họ):</p>
<pre><code class="language-javascript">const syllabusHours = {
  onlineMoocs: 50,
  offlineReview: 3,
  teExam: 1,
  peExam: 2,
  selfStudy: 94
};

const totalHours = Object.values(syllabusHours).reduce((sum, h) =&gt; sum + h, 0);
const moocs = [
  { mooc: 'MOOC 1', name: 'Introduction to HTML5', sessions: 'Buổi 1-3', clo: 'CLO1' },
  { mooc: 'MOOC 2', name: 'Introduction to CSS3', sessions: 'Buổi 4-5', clo: 'CLO2' },
  { mooc: 'MOOC 3', name: 'Interactivity with JavaScript', sessions: 'Buổi 6-7', clo: 'CLO3' },
  { mooc: 'MOOC 4', name: 'Advanced Styling with Responsive Design', sessions: 'Buổi 8-9', clo: 'CLO4' },
  { mooc: 'MOOC 5', name: 'Web Design for Everybody Capstone', sessions: 'Buổi 10-12', clo: 'CLO5' }
];

console.log('Tổng thời lượng FLM (sylID 13172): ' + totalHours + ' giờ');
console.log('Phân bổ: ' + syllabusHours.onlineMoocs + 'h online + ' + syllabusHours.offlineReview + 'h offline + ' + syllabusHours.teExam + 'h TE + ' + syllabusHours.peExam + 'h PE + ' + syllabusHours.selfStudy + 'h tự học');
console.log('--- Lộ trình 5 MOOC Coursera ---');
for (const item of moocs) {
  console.log(item.mooc + ' | ' + item.sessions + ' | ' + item.clo + ' | ' + item.name);
}
const minHoursPerWeek = 5;
console.log('Nhịp học tối thiểu theo syllabus FLM: &gt;= ' + minHoursPerWeek + ' giờ/tuần');</code></pre>
<div class="out">Tổng thời lượng FLM (sylID 13172): 150 giờ
Phân bổ: 50h online + 3h offline + 1h TE + 2h PE + 94h tự học
--- Lộ trình 5 MOOC Coursera ---
MOOC 1 | Buổi 1-3 | CLO1 | Introduction to HTML5
MOOC 2 | Buổi 4-5 | CLO2 | Introduction to CSS3
MOOC 3 | Buổi 6-7 | CLO3 | Interactivity with JavaScript
MOOC 4 | Buổi 8-9 | CLO4 | Advanced Styling with Responsive Design
MOOC 5 | Buổi 10-12 | CLO5 | Web Design for Everybody Capstone
Nhịp học tối thiểu theo syllabus FLM: &gt;= 5 giờ/tuần</div>

<p><strong>Mẹo học Coursera tiếng Anh hiệu quả khi bạn còn yếu tiếng Anh:</strong></p>
<ol>
  <li><strong>Đọc bài tiếng Việt tương ứng trên trang này trước</strong> để hiểu tường tận bản chất bằng tiếng mẹ đẻ rồi mới bấm xem video Coursera.</li>
  <li><strong>Bật phần lời thoại tiếng Anh (interactive transcript)</strong> ngay dưới video Coursera thay vì dịch máy sang tiếng Việt (dịch máy hay làm sai nghĩa thuật ngữ HTML/CSS).</li>
  <li><strong>Ghi riêng một bảng thuật ngữ Anh–Việt ngắn</strong> (ví dụ <em>padding</em>, <em>margin</em>, <em>specificity</em>, <em>viewport</em>, <em>event listener</em>) vì đề TE thường dùng thuật ngữ gốc tiếng Anh (HTML/CSS/JS) — ghi sẵn sẽ giúp bạn đọc câu hỏi nhanh và chính xác hơn.</li>
  <li><strong>Xem xong mỗi video ngắn là mở VS Code tự gõ lại ngay</strong> — xem liên tục 5 video mà không gõ chỉ tạo cảm giác “tưởng mình đã hiểu”.</li>
</ol>

<p>Bây giờ nhìn rõ <strong>4 cửa ải bắt buộc</strong> để qua môn WED201c (thang điểm 10):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Đủ chứng chỉ 5 MOOC</span><span class="lz-d">Điều kiện bắt buộc để được vào phòng thi cuối kỳ tại trường. Thiếu dù chỉ chứng chỉ MOOC 5 là không được dự thi.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Điểm thưởng Bonus (+1)</span><span class="lz-d">Hoàn thành đủ mọi MOOC trước hạn của trường nhận <strong>Bonus = 1 điểm</strong>; trễ hạn thì Bonus = 0.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">TE ≥ 4 VÀ PE ≥ 4</span><span class="lz-d">TE (60 câu trắc nghiệm / 60 phút) = 50% và PE (01 bài thực hành / 120 phút) = 50%. Một trong hai bài dưới 4 là rớt môn.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4</span><span class="lz-t">FR ≥ 5 (thang 10)</span><span class="lz-d"><strong>FE</strong> = Final Exam score (điểm thi cuối kỳ trung bình: <code>FE = (TE + PE) / 2</code>) và <strong>FR</strong> = Final Result (điểm tổng kết môn: <code>FR = min(10, FE + Bonus)</code>). Phải qua đồng thời cả Cửa 3 và Cửa 4.</span></div>
</div>

<p>Để nhìn tận mắt các kịch bản đậu/rớt dễ gây chủ quan nhất, hãy xem kết quả chạy thật của chương trình mô phỏng bằng Node.js dưới đây trên 5 trường hợp sinh viên (tuỳ chọn: bạn có thể tự chạy trên máy theo hướng dẫn ngắn về Node.js &amp; Terminal ở ngay mục kế tiếp):</p>
<pre><code class="language-javascript">function evaluateWed201c(student) {
  if (!student.allMoocsCertified) {
    return {
      name: student.name,
      status: 'KHONG DU DIEU KIEN THI',
      detail: 'Chưa đủ chứng chỉ cả 5 MOOC Coursera'
    };
  }

  const fe = (student.te + student.pe) / 2;
  const bonus = student.moocsOnTime ? 1 : 0;
  const fr = Math.min(10, fe + bonus);
  const passed = student.te &gt;= 4 &amp;&amp; student.pe &gt;= 4 &amp;&amp; fr &gt;= 5;

  return {
    name: student.name,
    fe: Number(fe.toFixed(2)),
    bonus,
    fr: Number(fr.toFixed(2)),
    status: passed ? 'QUA MON' : 'ROT MON',
    detail: passed
      ? 'Đạt đủ TE &gt;= 4, PE &gt;= 4 và FR &gt;= 5'
      : 'Không đạt đủ điều kiện sàn (TE &gt;= 4, PE &gt;= 4, FR &gt;= 5)'
  };
}

const cases = [
  { name: 'SV A (Đủ MOOC sớm, thi đều)', allMoocsCertified: true, moocsOnTime: true, te: 6.5, pe: 7.0 },
  { name: 'SV B (Cứu bằng Bonus +1)', allMoocsCertified: true, moocsOnTime: true, te: 4.5, pe: 4.5 },
  { name: 'SV C (Trễ hạn Bonus = 0)', allMoocsCertified: true, moocsOnTime: false, te: 4.5, pe: 4.5 },
  { name: 'SV D (Lệch điểm, PE &lt; 4)', allMoocsCertified: true, moocsOnTime: true, te: 8.5, pe: 3.5 },
  { name: 'SV E (Thiếu chứng chỉ MOOC 5)', allMoocsCertified: false, moocsOnTime: false, te: 0, pe: 0 }
];

for (const c of cases) {
  const r = evaluateWed201c(c);
  if (r.fe === undefined) {
    console.log(r.name + ' =&gt; ' + r.status + ' (' + r.detail + ')');
  } else {
    console.log(
      r.name + ' =&gt; FE=' + r.fe + ', Bonus=' + r.bonus + ', FR=' + r.fr + ' =&gt; ' + r.status
    );
  }
}</code></pre>
<div class="out">SV A (Đủ MOOC sớm, thi đều) =&gt; FE=6.75, Bonus=1, FR=7.75 =&gt; QUA MON
SV B (Cứu bằng Bonus +1) =&gt; FE=4.5, Bonus=1, FR=5.5 =&gt; QUA MON
SV C (Trễ hạn Bonus = 0) =&gt; FE=4.5, Bonus=0, FR=4.5 =&gt; ROT MON
SV D (Lệch điểm, PE &lt; 4) =&gt; FE=6, Bonus=1, FR=7 =&gt; ROT MON
SV E (Thiếu chứng chỉ MOOC 5) =&gt; KHONG DU DIEU KIEN THI (Chưa đủ chứng chỉ cả 5 MOOC Coursera)</div>

<p>Nhìn kỹ <strong>SV B với SV C</strong> và <strong>SV D</strong>. Xong MOOC sớm lấy được Bonus +1 đã cứu SV B từ 4.5 lên FR = 5.5 (qua môn), trong khi SV C thi bằng điểm nhưng trễ hạn Bonus nên rớt ở 4.5. Còn SV D thi TE rất cao (8.5) và có cả Bonus (FR = 7.0), nhưng vẫn <strong>RỚT MÔN</strong> vì PE chỉ đạt 3.5 (&lt; 4). Kết luận rõ ràng: tuyệt đối không học lệch một trong hai bài thi.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — để bài chấm chéo (peer review) Coursera tới tuần cuối mới nộp.</strong> Nhiều MOOC (đặc biệt MOOC 4 và MOOC 5 Capstone) yêu cầu bạn nộp website rồi chờ các học viên khác trên Coursera chấm điểm mới cấp chứng chỉ. Nếu sát hạn 1–2 ngày mới nộp, bài bị treo chờ chấm sẽ làm bạn mất Bonus +1 hoặc tệ hơn là không kịp có chứng chỉ trước ngày chốt danh sách thi. Cách tránh: luôn nộp bài chấm chéo sớm trước hạn ít nhất 5–7 ngày.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tua nhanh video Coursera lấy chứng chỉ cho xong mà không tự gõ mã.</strong> Chứng chỉ Coursera chỉ là tấm vé vào cửa phòng thi; nó không gánh nổi 120 phút thi thực hành PE hay 60 câu đọc mã CSS/JS ở bài TE. Đừng bỏ qua các bài Lab cuối mỗi chương trên trang này — đó mới là thứ giúp tay bạn quen việc khi vào phòng thi.</p></div>

<h3>Thấy ngay bằng mắt: tự tay chạy trang web đầu tiên của bạn</h3>
<p>Trước khi bước vào Chương 1, hãy tự tay tạo và chạy một trang HTML5 hoàn chỉnh ngay trên máy mình để <em>nhìn thấy tận mắt</em> 3 lớp HTML, CSS và JavaScript phối hợp thế nào. Từ Chương 2 và 3 trở đi bạn sẽ tách CSS và JS ra tệp riêng cho gọn; ở bài mở đầu này ta đặt chung vào một tệp (<code>01-trang-dau-tien.html</code>) để bạn chạy thử trong 1 phút:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
  &lt;title&gt;Trang đầu tiên — WED201c&lt;/title&gt;
  &lt;style&gt;
    body {
      font-family: system-ui, sans-serif;
      max-width: 680px;
      margin: 40px auto;
      padding: 0 16px;
      line-height: 1.6;
      background: #f8fafc;
      color: #0f172a;
    }
    .card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 20px;
    }
    .dark {
      background: #0f172a;
      color: #f8fafc;
    }
    .dark .card {
      background: #1e293b;
      border-color: #334155;
    }
    button {
      padding: 10px 16px;
      border: none;
      border-radius: 8px;
      background: #2563eb;
      color: #ffffff;
      cursor: pointer;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;h1&gt;Xin chào từ WED201c&lt;/h1&gt;
    &lt;p&gt;Một trang web thật luôn gồm 3 lớp: HTML, CSS và JavaScript.&lt;/p&gt;
  &lt;/header&gt;

  &lt;main&gt;
    &lt;section class="card"&gt;
      &lt;h2&gt;Hồ sơ học tập&lt;/h2&gt;
      &lt;p&gt;Mục tiêu học kỳ này: hoàn thành 5 MOOC Coursera và tự dựng website responsive.&lt;/p&gt;
      &lt;p id="status"&gt;Trạng thái: Chế độ sáng (Light mode)&lt;/p&gt;
      &lt;button id="toggleBtn" type="button"&gt;Đổi nền Sáng / Tối&lt;/button&gt;
    &lt;/section&gt;
  &lt;/main&gt;

  &lt;script&gt;
    const btn = document.getElementById('toggleBtn');
    const statusText = document.getElementById('status');

    btn.addEventListener('click', function () {
      const isDark = document.body.classList.toggle('dark');
      statusText.textContent = isDark
        ? 'Trạng thái: Chế độ tối (Dark mode)'
        : 'Trạng thái: Chế độ sáng (Light mode)';
      console.log('Đã chuyển giao diện:', isDark ? 'dark' : 'light');
    });
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><strong>Đọc nhanh từng phần trong đoạn mã trên làm gì</strong> (bạn <em>chưa cần</em> hiểu hết cú pháp ngay lúc này — Chương 1, 2 và 3 sẽ dạy kỹ từng dòng; lúc này chỉ cần thấy mạch chạy: bấm nút → JS thêm/gỡ class <code>dark</code> trên <code>&lt;body&gt;</code> → CSS <code>.dark</code> tự đổi màu):</p>
<table>
  <thead>
    <tr><th>Đoạn mã</th><th>Lớp vai trò</th><th>Nó làm gì</th></tr>
  </thead>
  <tbody>
    <tr><td><code>&lt;header&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;section class="card"&gt;</code>, <code>&lt;button id="toggleBtn"&gt;</code></td><td><strong>HTML</strong> (Cấu trúc)</td><td>Dựng khung nội dung: tiêu đề, thẻ thông tin, dòng trạng thái (<code>id="status"</code>) và nút bấm (<code>id="toggleBtn"</code>).</td></tr>
    <tr><td><code>body { ... }</code>, <code>.card { ... }</code></td><td><strong>CSS</strong> (Giao diện mặc định)</td><td>Căn giữa trang (<code>max-width</code>, <code>margin</code>), đặt phông chữ, màu nền sáng và bo góc khung thẻ trắng.</td></tr>
    <tr><td><code>.dark { ... }</code> và <code>.dark .card { ... }</code></td><td><strong>CSS</strong> (Giao diện nền tối)</td><td>Đổi màu nền/chữ sang tông tối — chỉ có tác dụng khi <code>&lt;body&gt;</code> có <code>class="dark"</code> (<code>.dark .card</code> là chọn thẻ <code>.card</code> nằm bên trong phần tử có lớp <code>.dark</code>).</td></tr>
    <tr><td><code>btn.addEventListener('click', ...)</code> &amp; <code>classList.toggle('dark')</code></td><td><strong>JavaScript</strong> (Bắt sự kiện &amp; bật/tắt lớp)</td><td>Chờ mỗi lần bạn bấm nút; <code>classList.toggle('dark')</code> tự thêm lớp <code>dark</code> vào <code>&lt;body&gt;</code> nếu chưa có, hoặc gỡ đi nếu đã có (và trả về <code>true</code>/<code>false</code>).</td></tr>
    <tr><td><code>isDark ? '…tối…' : '…sáng…'</code></td><td><strong>JavaScript</strong> (Toán tử điều kiện <code>?:</code>)</td><td>Cách viết gọn của <code>if/else</code>: nếu <code>isDark</code> đúng thì đổi chữ sang Chế độ tối, ngược lại đổi về Chế độ sáng, rồi in nhật ký ra Console.</td></tr>
  </tbody>
</table>
<p><strong>Chạy thử từng bước trên Mac hoặc Windows:</strong></p>
<ol>
  <li>Tạo thư mục tên <code>wed201c-demo</code>, mở bằng VS Code rồi lưu đoạn mã trên thành tệp <code>01-trang-dau-tien.html</code>.</li>
  <li>Nhấp đúp trực tiếp vào tệp để mở trên Chrome, Edge hoặc Firefox (cách nhanh nhất, không cần cài thêm gì). Nếu muốn trang tự tải lại mỗi khi bạn lưu mã trong VS Code, hãy cài thêm tiện ích mở rộng (extension) <strong>Live Server</strong> trong VS Code rồi bấm chuột phải → <em>Open with Live Server</em>. Bạn sẽ thấy một khung thẻ nền trắng sạch sẽ kèm nút màu xanh; bấm nút là toàn trang đổi qua lại giữa chế độ Sáng và Tối.</li>
  <li>Mở công cụ kiểm tra <strong>DevTools</strong> (nhấn <code>F12</code> trên Windows/Linux, hoặc <code>Cmd + Option + I</code> trên macOS) và xem lần lượt 4 thẻ sau:
    <ul>
      <li><strong>Elements (Phần tử):</strong> Quan sát thẻ <code>&lt;body&gt;</code> tự thêm và gỡ <code>class="dark"</code> ngay lúc bạn bấm nút.</li>
      <li><strong>Styles (Kiểu dáng):</strong> Chọn thẻ <code>&lt;section class="card"&gt;</code> rồi bỏ dấu tích dòng <code>border-radius: 12px</code> — góc bo tròn biến thành góc vuông ngay lập tức mà chưa cần sửa tệp gốc.</li>
      <li><strong>Console (Bảng điều khiển):</strong> Mỗi lần bấm nút sẽ in thêm một dòng nhật ký từ JavaScript.</li>
      <li><strong>Toggle Device Toolbar</strong> (biểu tượng điện thoại/máy tính bảng ở góc trên bên trái DevTools): chuyển sang màn hình điện thoại để thấy <code>meta name="viewport"</code> và <code>max-width</code> giữ chữ luôn gọn gàng, không bị thu bé xíu.</li>
    </ul>
  </li>
</ol>
<div class="callout ok"><strong>Tuỳ chọn — cách chạy các script Node.js trong bài này:</strong> <strong>Node.js</strong> là môi trường cho phép chạy tệp JavaScript trực tiếp trên máy tính (ngoài trình duyệt). Nếu muốn tự chạy các tệp <code>.mjs</code> dưới đây: (1) tải và cài Node.js bản LTS tại <code>nodejs.org</code> (xem hướng dẫn chi tiết ở <a href="/courses/web-foundations/learn?lessonSlug=wf-1-5-node-npm">1.5 Node &amp; npm</a>), (2) lưu tệp <code>.mjs</code> vào đúng thư mục <code>wed201c-demo</code> nằm cạnh tệp <code>01-trang-dau-tien.html</code>, (3) trong VS Code chọn menu <strong>Terminal → New Terminal</strong> (xem <a href="/courses/web-foundations/learn?lessonSlug=wf-1-1-terminal">1.1 Terminal</a>), rồi gõ <code>node 02-kiem-html.mjs</code> và nhấn Enter. Nếu máy bạn chưa cài Node.js, bạn chỉ cần đọc kết quả chạy mẫu bên dưới và quay lại chạy sau cũng được.</div>
<p>Dưới đây là đoạn script nhỏ (<code>02-kiem-html.mjs</code>) mặc định đọc tệp <code>./01-trang-dau-tien.html</code> nằm cùng thư mục (hoặc đọc bất kỳ đường dẫn nào bạn truyền vào sau lệnh, ví dụ <code>node 02-kiem-html.mjs trang-khac.html</code>) để kiểm tra các thành phần chuẩn HTML5 tối thiểu — phiên bản thu nhỏ của cách W3C Validator chấm bài HTML của bạn:</p>
<pre><code class="language-javascript">import fs from 'node:fs';

const filePath = process.argv[2] ?? './01-trang-dau-tien.html';
const html = fs.readFileSync(filePath, 'utf8');

const checks = [
  ['Có khai báo &lt;!DOCTYPE html&gt;', /&lt;!DOCTYPE html&gt;/i.test(html)],
  ['Có thuộc tính lang trên &lt;html&gt;', /&lt;html[^&gt;]+lang="/i.test(html)],
  ['Có thẻ &lt;meta charset="UTF-8"&gt;', /&lt;meta[^&gt;]+charset="UTF-8"/i.test(html)],
  ['Có thẻ &lt;meta name="viewport"&gt;', /&lt;meta[^&gt;]+name="viewport"/i.test(html)],
  ['Có thẻ ngữ nghĩa &lt;header&gt; và &lt;main&gt;', /&lt;header&gt;/.test(html) &amp;&amp; /&lt;main&gt;/.test(html)],
  ['Có lớp trình bày &lt;style&gt; (CSS)', /&lt;style&gt;/.test(html)],
  ['Có lớp tương tác &lt;script&gt; (JS)', /&lt;script&gt;/.test(html)]
];

console.log('=== KIỂM TRA CẤU TRÚC TỆP HTML ===');
for (const [label, passed] of checks) {
  console.log((passed ? '[DAT] ' : '[LOI] ') + label);
}

const imgs = html.match(/&lt;img&#92;b[^&gt;]*&gt;/gi) || [];
const missingAlt = imgs.filter((tag) =&gt; !/&#92;balt=/i.test(tag));
console.log('Số thẻ &lt;img&gt;: ' + imgs.length + ' | Thiếu alt: ' + missingAlt.length);</code></pre>
<div class="out">=== KIỂM TRA CẤU TRÚC TỆP HTML ===
[DAT] Có khai báo &lt;!DOCTYPE html&gt;
[DAT] Có thuộc tính lang trên &lt;html&gt;
[DAT] Có thẻ &lt;meta charset="UTF-8"&gt;
[DAT] Có thẻ &lt;meta name="viewport"&gt;
[DAT] Có thẻ ngữ nghĩa &lt;header&gt; và &lt;main&gt;
[DAT] Có lớp trình bày &lt;style&gt; (CSS)
[DAT] Có lớp tương tác &lt;script&gt; (JS)
Số thẻ &lt;img&gt;: 0 | Thiếu alt: 0</div>

<h3>Góc kẻ xấu &amp; sự cố thật: những điều cần biết ngay từ buổi đầu</h3>
<p>Hiểu rõ HTML/CSS/JS chạy ngay trên trình duyệt người dùng giúp bạn tránh sớm hai rủi ro rất hay gặp ngoài đời và trong đồ án:</p>
<ul>
  <li><strong>Giả mạo giao diện lừa đảo (Phishing / UI spoofing):</strong> Vì trình duyệt tải về toàn bộ HTML và CSS để vẽ trang, <em>bất kỳ</em> kẻ xấu nào cũng có thể bấm lưu trang hoặc Inspect để dựng lại một trang đăng nhập ngân hàng hay cổng trường giống y hệt trên một tên miền giả. <strong>Cách phòng:</strong> Không bao giờ tin một website chỉ vì giao diện và logo trông “xịn” — luôn nhìn kỹ tên miền chính xác trên thanh địa chỉ và kết nối HTTPS.</li>
  <li><strong>Vượt rào kiểm tra phía trình duyệt (Client-side validation bypass):</strong> Nhiều sinh viên làm đồ án SWP391 gắn <code>min="1"</code> vào ô số lượng hoặc viết JS chặn giá âm rồi yên tâm rằng dữ liệu đã an toàn. Kẻ xấu chỉ cần nhấn <code>F12</code> sửa <code>min="-100"</code> trong DevTools, hoặc gửi thẳng yêu cầu HTTP bỏ qua hoàn toàn trình duyệt. <strong>Cách phòng:</strong> Kiểm tra biểu mẫu phía trình duyệt (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">Bài 3.9</a>) là để phản hồi nhanh cho người dùng thật; chốt chặn bảo mật bắt buộc phải viết thêm ở phía máy chủ (backend — xem chuyên sâu ở khoá <a href="/courses/web-security">Web Security</a>).</li>
</ul>

<h3>Dự án xuyên suốt khoá học: chọn 1 đề tài, xây lớn dần qua 5 mốc</h3>
<p>Học từng bài rời rạc rất nhanh quên. Xuyên suốt WED201c, bạn sẽ chọn <strong>một đề tài website nhiều trang</strong> ngay hôm nay rồi nâng cấp dần qua 5 mốc dự án cuối mỗi chương — vừa làm thật để nhớ lâu, vừa khớp thẳng với MOOC 5 Capstone và dùng đưa vào CV xin thực tập:</p>
<ul>
  <li><strong>Mốc 1 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">Lab 1.9</a>):</strong> Dựng khung HTML5 ngữ nghĩa nhiều trang, thanh điều hướng, ảnh có <code>alt</code> đầy đủ, bảng/biểu mẫu và kiểm sạch lỗi trên W3C Validator.</li>
  <li><strong>Mốc 2 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-12-lab">Lab 2.12</a>):</strong> Hoàn thiện bảng màu, phông chữ, bố cục Flexbox và CSS Grid cho toàn site.</li>
  <li><strong>Mốc 3 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-10-lab">Lab 3.10</a>):</strong> Thêm tương tác JavaScript thật (thư viện ảnh/lọc danh sách, cập nhật DOM động và kiểm tra dữ liệu biểu mẫu).</li>
  <li><strong>Mốc 4 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-6-lab">Lab 4.6</a>):</strong> Làm responsive chạy đẹp trên điện thoại, máy tính bảng và máy tính bằng media query và/hoặc Bootstrap 5.</li>
  <li><strong>Mốc 5 (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-5-lab">Lab 5.5</a>):</strong> Kiểm chuẩn W3C, trợ năng, Lighthouse (công cụ đo tự động tích hợp sẵn trong Chrome DevTools để chấm điểm hiệu năng, trợ năng và SEO), đưa site lên mạng và tự bảo vệ dự án capstone.</li>
</ul>
<p><strong>Chọn 1 trong 6 đề tài gợi ý dưới đây — hoặc điền đề tài tự chọn của riêng bạn:</strong></p>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài gợi ý</th><th>Các trang &amp; tính năng nên có</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Portfolio cá nhân (dùng gắn vào CV OJT)</strong></td><td>Trang giới thiệu bản thân, Danh mục dự án lọc được theo nhóm, Bảng kỹ năng &amp; tiến độ học, Biểu mẫu liên hệ — gắn thẳng vào CV ứng tuyển FPT Software.</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Trang giới thiệu Câu lạc bộ sinh viên FPTU</strong></td><td>Giới thiệu CLB, Bảng lịch sinh hoạt hằng tuần, Thư viện ảnh sự kiện có đổi ảnh bằng JS, Biểu mẫu đăng ký thành viên mới.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Website Quán cà phê / Trà sữa khu Hoà Lạc</strong></td><td>Câu chuyện quán, Thực đơn phân nhóm &amp; bảng giá, Góc ảnh không gian, Biểu mẫu đặt bàn hoặc góp ý.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Landing page giới thiệu sản phẩm công nghệ</strong></td><td>Trang nổi bật (vd ứng dụng ghi chú học tập, bàn phím cơ hoặc tai nghe), Bảng so sánh phiên bản, Hỏi đáp tương tác &amp; biểu mẫu đặt trước.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Blog du lịch &amp; ẩm thực địa phương</strong></td><td>Bài viết chia bố cục ngữ nghĩa rõ ràng, Thư viện ảnh chuyến đi có bộ lọc theo điểm đến bằng JS, Bảng dự trù chi phí &amp; đăng ký nhận tin.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Cổng thông tin sự kiện / Hội thảo công nghệ sinh viên</strong></td><td>Tổng quan sự kiện, Thẻ giới thiệu diễn giả, Bảng lịch trình khung giờ, Biểu mẫu đăng ký tham dự có kiểm tra dữ liệu.</td></tr>
    <tr><td><strong>Tự chọn</strong></td><td><strong>Đề tài của riêng bạn (Ô tự chọn)</strong></td><td>Bạn được tự đề xuất đề tài bất kỳ (tiệm đồ handmade của gia đình, góc tổng hợp tài liệu môn học, trang sở thích cá nhân…) miễn đạt tối thiểu <strong>3 trang liên kết nhau</strong>, có <strong>bảng hoặc thư viện ảnh</strong>, và <strong>ít nhất 1 biểu mẫu có kiểm tra dữ liệu</strong>.</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Việc làm ngay trước khi sang Chương 1:</strong> Hãy <strong>đăng ký đề tài dự án cuối khoá của bạn ở bên dưới</strong> (chọn từ 1–6 hoặc nhập đề tài tự chọn) để mỗi mốc dự án đều dồn sức xây thành một website hoàn chỉnh của chính bạn.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần mềm thật (kể cả các dự án bạn sẽ gặp khi đi OJT tại FPT Software), đội thiết kế (UI/UX Designer) bàn giao bản vẽ màn hình trên Figma (công cụ thiết kế giao diện trực tuyến), còn lập trình viên Front-end / Full-stack biến bản vẽ đó thành mã giao diện chạy chuẩn — dù bằng HTML/CSS/JS thuần hay bên trong React, Tailwind, Bootstrap. Trước khi gộp mã (merge pull request — bước duyệt và đưa đoạn mã mới của lập trình viên vào kho mã chung của cả nhóm trên GitHub/GitLab), cả nhóm luôn kiểm đúng những thứ WED201c rèn cho bạn: co màn hình về cỡ điện thoại có bị tràn ngang không? Bấm phím <code>Tab</code> có đi hết nút được không? DevTools Console có báo lỗi đỏ hay đường dẫn ảnh bị gãy không? Kể cả lập trình viên React nhiều năm kinh nghiệm vẫn mở Chrome DevTools soi thẻ HTML và dòng CSS thật mỗi ngày.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Câu 1: HTML, CSS và JavaScript mỗi thứ đảm nhiệm vai trò gì, vì sao nên tách riêng?</strong><br><em>Gợi ý trả lời ngắn:</em> HTML định nghĩa cấu trúc và ngữ nghĩa nội dung, CSS lo phần hiển thị và bố cục responsive, còn JavaScript xử lý tương tác và hành vi. Tách riêng giúp dễ bảo trì, một tệp CSS dùng chung được cho nhiều trang, và giữ nội dung sạch để máy tìm kiếm lẫn trình đọc màn hình hiểu đúng.</li>
  <li><strong>Câu 2: Dự án dùng React hay Bootstrap rồi thì trình duyệt có chạy thẳng mã React không?</strong><br><em>Gợi ý trả lời ngắn:</em> Không. Trình duyệt chỉ phân tích và vẽ HTML/DOM, CSS và JavaScript chuẩn. Mọi framework cuối cùng đều biên dịch hoặc tạo ra 3 lớp chuẩn web đó.</li>
  <li><strong>Câu 3: Đã kiểm tra dữ liệu form bằng HTML5 và JavaScript trên trình duyệt thì backend có cần kiểm lại nữa không?</strong><br><em>Gợi ý trả lời ngắn:</em> Bắt buộc vẫn phải kiểm ở backend. Mọi thứ trên trình duyệt đều sửa được bằng DevTools hoặc bị bỏ qua khi gửi request HTTP trực tiếp; kiểm ở front-end chỉ phục vụ trải nghiệm người dùng, còn bảo mật phải chốt ở server.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Kỳ thi cuối kỳ WED201c tại trường gồm 2 bài, mỗi bài chiếm 50%:</p>
<ul>
  <li><strong>TE (Theoretical Exam — 60 câu trắc nghiệm / 60 phút):</strong> Hỏi rất sát chi tiết 5 MOOC — thẻ/thuộc tính HTML, bộ chọn và đơn vị CSS, box model, định vị, cú pháp JS, DOM, sự kiện, responsive và Bootstrap. Bạn có thể luyện thẳng tại <a href="/exam?course=WED201c">Phòng thi WED201c</a> và xem lộ trình ôn ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-1-on-te">Bài T.1 — Bản đồ đề TE</a>.</li>
  <li><strong>PE (Practical Exam — 01 bài thực hành / 120 phút):</strong> Dạng thường gặp cần chuẩn bị là dựng giao diện trang web theo ảnh/mô tả gồm bố cục responsive, thẻ HTML ngữ nghĩa, bảng/biểu mẫu, CSS tạo kiểu và phần tương tác JavaScript cơ bản (lưu ý cấu trúc đề cụ thể thay đổi theo kỳ — xem chiến thuật chia giờ ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">Bài T.2 — Thi PE</a>).</li>
</ul>
<p><strong>Ba câu trắc nghiệm khởi động theo phong cách TE:</strong></p>
<ol>
  <li><strong>Một lập trình viên muốn đổi màu chữ và khoảng cách của toàn bộ tiêu đề trên 10 trang HTML mà không sửa từng tệp nội dung. Công nghệ nào sinh ra cho việc này?</strong><br>A. HTML5 · B. CSS3 · C. SQL · D. HTTP<br><em>Đáp án:</em> <strong>B (CSS3)</strong> — CSS tách phần trình bày khỏi cấu trúc HTML nên chỉ cần sửa một tệp stylesheet dùng chung là cả 10 trang tự cập nhật.</li>
  <li><strong>Phát biểu nào sau đây đúng về bản chuẩn HTML hiện hành?</strong><br>A. HTML5 đã bị thay thế bởi HTML6 từ năm 2020 · B. HTML hiện được duy trì liên tục dưới tên WHATWG HTML Living Standard · C. HTML dùng để lưu trực tiếp cơ sở dữ liệu · D. HTML chỉ chạy được trên trình duyệt Chrome<br><em>Đáp án:</em> <strong>B</strong> — Từ năm 2019, W3C và WHATWG thống nhất duy trì bản chuẩn duy nhất HTML Living Standard tại <code>html.spec.whatwg.org</code>.</li>
  <li><strong>Một sinh viên WED201c hoàn thành đủ 5 MOOC Coursera trước hạn (Bonus = 1), thi TE = 8.0 và PE = 3.5. Kết quả chính thức là gì?</strong><br>A. Qua môn vì FR = 6.75 &gt;= 5 · B. Qua môn vì FE = 5.75 &gt;= 5 · C. Rớt môn vì PE &lt; 4 · D. Không đủ điều kiện dự thi<br><em>Đáp án:</em> <strong>C (Rớt môn)</strong> — Điều kiện qua môn đòi hỏi đạt <em>đồng thời</em> cả 3 chốt: TE ≥ 4, PE ≥ 4 và FR ≥ 5.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Tạo thư mục <code>wed201c-demo</code>, lưu tệp <code>01-trang-dau-tien.html</code> trong VS Code bằng đoạn mã ở trên rồi nhấp đúp mở bằng Chrome, Edge hoặc Firefox. Bấm nút để đổi qua lại chế độ Sáng/Tối.</li>
  <li>Nhấn <code>F12</code> (hoặc <code>Cmd + Option + I</code> trên Mac) và tự kiểm 4 chỗ trong DevTools: <strong>Elements</strong> (xem <code>class="dark"</code> bật/tắt trên <code>&lt;body&gt;</code>), <strong>Styles</strong> (bỏ tích thử <code>border-radius</code>), <strong>Console</strong> (đọc dòng log in ra), và <strong>Toggle Device Toolbar</strong> (xem thử kích thước điện thoại).</li>
  <li>Mở DevTools ngay trên <em>chính bài học này</em> của <code>cuongthai.com</code> (và thử thêm trên cổng FAP hoặc FLM của trường) rồi tìm thẻ <code>&lt;h2&gt;</code> trong cây Elements — tự mắt kiểm chứng rằng các website thật ngoài đời cuối cùng vẫn vẽ thành HTML + CSS + JS.</li>
  <li><strong>Tuỳ chọn (nếu máy đã cài Node.js):</strong> Lưu <code>02-kiem-html.mjs</code> và <code>03-tinh-diem-wed201c.mjs</code> vào đúng thư mục <code>wed201c-demo</code>, mở Terminal trong VS Code (<strong>Terminal → New Terminal</strong>), rồi gõ <code>node 02-kiem-html.mjs</code> và <code>node 03-tinh-diem-wed201c.mjs</code> (thử thêm một dòng kịch bản thứ 6 với mục tiêu điểm TE/PE của riêng bạn). Nếu chưa quen Terminal hay Node.js, xem <a href="/courses/web-foundations/learn?lessonSlug=wf-1-1-terminal">1.1 Terminal</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-1-5-node-npm">1.5 Node &amp; npm</a>.</li>
  <li>Chọn đề tài dự án xuyên suốt trong bảng 6 gợi ý trên (hoặc ghi ra đề tài tự chọn kèm tên 3 trang chính) rồi đăng ký ngay trước khi sang Chương 1.</li>
</ol>
<p><strong>Đạt khi:</strong> Tệp <code>01-trang-dau-tien.html</code> đổi được nền Sáng/Tối kèm dòng log hiện trong Console, bạn đã soi được thẻ <code>&lt;h2&gt;</code> của trang này bằng DevTools, và đã chốt xong đề tài dự án xuyên suốt của mình.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HTML5 (Ngôn ngữ đánh dấu siêu văn bản)</span><span class="v">Ngôn ngữ chuẩn dùng để mô tả cấu trúc và ý nghĩa nội dung trên trang web.</span></div>
  <div class="kv"><span class="k">CSS3 (Bảng kiểu xếp tầng)</span><span class="v">Ngôn ngữ quy định màu sắc, phông chữ, khoảng cách, bố cục và thiết kế đáp ứng màn hình.</span></div>
  <div class="kv"><span class="k">JavaScript (Ngôn ngữ lập trình phía trình duyệt)</span><span class="v">Ngôn ngữ tạo tương tác, xử lý sự kiện người dùng, thay đổi DOM và kiểm tra biểu mẫu.</span></div>
  <div class="kv"><span class="k">DOM — Document Object Model (Mô hình Đối tượng Tài liệu)</span><span class="v">Cây đối tượng sống mà trình duyệt dựng từ HTML để CSS định dạng và JavaScript chỉnh sửa trang.</span></div>
  <div class="kv"><span class="k">Responsive Design (Thiết kế đáp ứng)</span><span class="v">Cách thiết kế để bố cục, ảnh và chữ tự thích nghi mượt mà từ điện thoại tới màn hình máy tính.</span></div>
  <div class="kv"><span class="k">Accessibility / WCAG 2.2 (Khả năng tiếp cận / Trợ năng)</span><span class="v">Xây dựng website để ai cũng dùng được (kể cả người dùng bàn phím hoặc trình đọc màn hình) theo chuẩn W3C WCAG 2.2.</span></div>
  <div class="kv"><span class="k">HTML Living Standard (Chuẩn sống HTML)</span><span class="v">Bản đặc tả HTML duy nhất được WHATWG cập nhật liên tục (thống nhất với W3C từ năm 2019).</span></div>
  <div class="kv"><span class="k">Peer Review &amp; Capstone (Chấm chéo &amp; Đồ án cuối môn)</span><span class="v">Bài tập trên Coursera do bạn học chấm chéo (phải nộp sớm!) và dự án website tổng hợp ở MOOC 5.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mọi trang web trên trình duyệt đều đứng trên đúng 3 chuẩn gốc: <strong>HTML</strong> (cấu trúc), <strong>CSS</strong> (kiểu dáng &amp; bố cục), và <strong>JavaScript</strong> (tương tác).</li>
  <li>Web phát triển từ đề xuất của Tim Berners-Lee tại CERN (1989–1991), W3C (1994), JavaScript (1995), CSS (1996), HTML5 (2014) tới bản chuẩn WHATWG HTML Living Standard và WCAG 2.2 (2023) ngày nay.</li>
  <li>Bootstrap, Tailwind và React đều đứng <em>trên vai</em> HTML/CSS/JS — học chắc WED201c giúp bạn học FER202, làm đồ án SWP391 và đi OJT nhàn hơn gấp nhiều lần.</li>
  <li>Để qua WED201c: lấy đủ <strong>5 chứng chỉ MOOC Coursera</strong> trước (nộp sớm để kịp chấm chéo và lấy Bonus +1), rồi vượt đồng thời <strong>TE ≥ 4, PE ≥ 4 và FR ≥ 5</strong>.</li>
  <li>Mã HTML/CSS/JS trên trình duyệt ai cũng soi và sửa được bằng DevTools — đừng tin trang web chỉ qua vẻ ngoài, và luôn kiểm tra bảo mật ở phía máy chủ.</li>
  <li>Chọn ngay 1 đề tài dự án xuyên suốt hôm nay để bồi đắp qua 5 mốc chương thành một website hoàn chỉnh mang đi giới thiệu.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://www.coursera.org/specializations/web-design" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Chuyên đề Web Design for Everybody (Đại học Michigan)</span><span class="lc-sub">Bộ 5 MOOC chính thức theo syllabus FLM của môn WED201c (Buổi 1–12).</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">1️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 1 — Introduction to HTML5</span><span class="lc-sub">Buổi 1–3 (CLO1): nhập môn web, HTML5 ngữ nghĩa, trợ năng, kiểm chuẩn và xuất bản.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/introcss" target="_blank" rel="noopener">
  <span class="lc-ico">2️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 2 — Introduction to CSS3</span><span class="lc-sub">Buổi 4–5 (CLO2): bộ chọn, box model, tạo kiểu, định vị và hiệu ứng chuyển cảnh.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/javascript" target="_blank" rel="noopener">
  <span class="lc-ico">3️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 3 — Interactivity with JavaScript</span><span class="lc-sub">Buổi 6–7 (CLO3): JavaScript nền tảng, DOM, sự kiện, mảng, vòng lặp và kiểm tra biểu mẫu.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/responsivedesign" target="_blank" rel="noopener">
  <span class="lc-ico">4️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 4 — Advanced Styling with Responsive Design</span><span class="lc-sub">Buổi 8–9 (CLO4): bố cục linh hoạt, media query, thiết kế mobile-first và Bootstrap.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/web-design-project" target="_blank" rel="noopener">
  <span class="lc-ico">5️⃣</span>
  <span class="lc-body"><span class="lc-title">MOOC 5 — Web Design for Everybody Capstone</span><span class="lc-sub">Buổi 10–12 (CLO5): thiết kế, lập trình, kiểm chuẩn và nộp website hoàn chỉnh cuối môn.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu tra cứu HTML</span><span class="lc-sub">Từ điển chuẩn mực hằng ngày cho mọi thẻ HTML5, thuộc tính và quy tắc ngữ nghĩa.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/CSS" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu tra cứu CSS</span><span class="lc-sub">Hướng dẫn đầy đủ về bộ chọn, box model, Flexbox, Grid, đơn vị và media query.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu tra cứu JavaScript</span><span class="lc-sub">Tài liệu chính thống về JavaScript trên trình duyệt, DOM API và sự kiện.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">web.dev — Học phát triển Web (Google)</span><span class="lc-sub">Lộ trình học hiện đại về HTML, CSS, responsive, trợ năng và hiệu năng web.</span></span>
</a>
<a class="link-card" href="https://github.com/validator/validator" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">W3C Nu HTML Checker (validator.w3.org)</span><span class="lc-sub">Dự án chính thức của công cụ kiểm chuẩn HTML W3C (mở trực tiếp tại validator.w3.org) — nên chạy trước mọi lần nộp bài MOOC và luyện PE.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">WHATWG — HTML Living Standard</span><span class="lc-sub">Bản đặc tả HTML chuẩn sống chính thức mà mọi trình duyệt hiện đại tuân theo.</span></span>
</a>
<a class="link-card" href="https://github.com/w3c/wcag" target="_blank" rel="noopener">
  <span class="lc-ico">♿</span>
  <span class="lc-body"><span class="lc-title">W3C — Tiêu chuẩn Khả năng Tiếp cận Web (WCAG 2.2)</span><span class="lc-sub">Kho tiêu chuẩn WCAG chính thức của W3C (WCAG 2.2 Recommendation, 10/2023) hướng dẫn thiết kế web dễ tiếp cận cho mọi người dùng.</span></span>
</a>
</div>
`,
    },
  ],
};
