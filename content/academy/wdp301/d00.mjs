/**
 * WDP301 — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WDP301) 2026-12-06T16:09.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 0,
  lessons: [
    {
      title: "0.7 — Start here: what WDP301 is, how it is graded & how your team works|||0.7 — Bắt đầu tại đây: đồ án web là gì, WDP301 chấm thế nào & cách nhóm làm việc",
      slug: "wdp301-d0-7-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Mở đầu toàn diện cho môn đồ án MERN WDP301: lịch sử Agile/Scrum & MERN, bản đồ 60 buổi 4 iteration, luật điểm & LOC 180/720, phân vai nhóm/tự học và chọn đề tài xuyên suốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Section 0 · Lesson 0.7 · Start here (FLM Sessions 1–2 · CLO1–CLO5)</span>
<h2>Before you write one line of code, see the whole WDP301 game: how a real web project runs, how it is graded, and how your team survives</h2>
<p class="lead">Welcome to <strong>WDP301 — Web Development Project</strong>. Until now, most of your programming courses probably felt like solo sprints: download a lab, make it run on your laptop, zip it, submit, and move on. WDP301 is a different game entirely. Over 60 sessions and 4 iterations, a team of 4 to 6 students plans, designs, builds, tests, integrates, documents, and defends one full-stack <strong>MERN</strong> web system (plus an optional React Native mobile client) using real engineering habits: GitLab branches, Merge Requests, code reviews, issue boards, and live panel Q&amp;A. Spend 25 minutes here to understand the whole map before touching a single line of code.</p>

<div class="callout ok"><strong>Where this lesson fits in the WDP301 syllabus (FLM):</strong> This opening guide maps to <strong>Sessions 1–2 (INITIATION phase — course introduction, team setup, and topic selection)</strong> of FPT University syllabus <strong>sylID 12037</strong> (Decision 1286/QD-DHFPT dated 22/11/2024). It orients you across all five outcomes (<strong>CLO1–CLO5</strong>) and prepares you for early constructive questions <strong>CQ1.1–CQ1.3</strong>. Existing short guides in Section 0 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-gioi-thieu">0.1 Overview</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-chong-truot-diem-cao">0.6 How to pass &amp; score high</a>) give you quick snapshots; this lesson goes much deeper into the history, exact grading mechanics, LOC rules, team/solo role playbooks, real-world stack usage, and capstone registration.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d0-7-bat-dau-tai-day-a1.webp" alt="Five software engineers collaborating across roles to build one shared web and mobile system"></p>

<h3>1. What a software team project is — and the history behind Agile, Scrum, and MERN</h3>
<p>Think of cooking instant noodles alone in your dorm versus running a five-person restaurant kitchen on a Friday evening. When you cook alone, the recipe lives in your head, you taste as you go, and if you spill salt only you eat it. In a five-person kitchen, chaos breaks out within ten minutes unless everyone agrees on <strong>order tickets</strong> (requirements and issues), <strong>kitchen stations</strong> (code architecture and modules), <strong>recipe cards</strong> (design specs), <strong>a tasting pass before food leaves</strong> (code review and testing), and <strong>timed courses</strong> (iterations). A <strong>software team project</strong> is that kitchen: turning fuzzy human needs into a working, tested, maintainable product together without stepping on each other&#39;s toes.</p>
<p>The workflow and technology stack you use in WDP301 did not appear by accident. They grew out of five decades of painful lessons across the software industry:</p>
<ul>
  <li><strong>1970 — Origins of the Waterfall model:</strong> In his 1970 paper <em>Managing the Development of Large Software Systems</em>, Winston W. Royce sketched a 7-step sequential flow: <em>System Requirements &rarr; Software Requirements &rarr; Analysis &rarr; Program Design &rarr; Coding &rarr; Testing &rarr; Operations</em> (and the paper itself never used the word "Waterfall"). Later textbooks popularized the name <strong>Waterfall model</strong> and commonly condensed the diagram into 5 phases: Requirements &rarr; Design &rarr; Implementation &rarr; Verification &rarr; Maintenance. Ironically, Royce himself warned that doing it in one rigid, non-repeating pass was risky and needed feedback loops — yet for decades many teams treated it as a one-way chute: spend months writing specs, code in silence, integrate at the end, and discover too late that users wanted something else.</li>
  <li><strong>February 2001 — The Agile Manifesto:</strong> Seventeen software practitioners met in Snowbird, Utah and published the <a href="https://agilemanifesto.org/" target="_blank" rel="noopener">Agile Manifesto</a>. Its four core values prioritize: (1) individuals and interactions over processes and tools; (2) working software over comprehensive documentation; (3) customer collaboration over contract negotiation; and (4) responding to change over following a plan. <strong>Read that carefully:</strong> "over" does <em>not</em> mean "zero documentation" — the Manifesto explicitly states there is value in the items on the right. In WDP301, working software and clear SRS/SDS documents go hand in hand.</li>
  <li><strong>Scrum Guide (current edition November 2020):</strong> Created by Ken Schwaber and Jeff Sutherland (<a href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">scrumguides.org</a>), Scrum turns Agile values into concrete short cycles called <strong>Sprints</strong>, each ending with a potentially shippable increment and a review. FPTU&#39;s WDP301 FLM syllabus calls these cycles <strong>Iterations</strong> — different word, exact same heartbeat.</li>
  <li><strong>April 2005 — Git:</strong> Linus Torvalds created Git so thousands of Linux kernel developers could work in parallel on branches and merge cleanly without overwriting each other. In WDP301, <strong>GitLab</strong> hosts your Git repository plus issues and milestones.</li>
  <li><strong>2009–2013 — The MERN stack comes together:</strong> Four open-source JavaScript-friendly pieces aligned to let one team speak a single language from browser to database:
    <ul>
      <li><strong>M — MongoDB (first released 2009):</strong> A NoSQL document database storing JSON-like (BSON) documents instead of rigid SQL tables.</li>
      <li><strong>E — Express (first released 2010 by TJ Holowaychuk; Express 5 released officially in 2024):</strong> A minimal, unopinionated HTTP web framework for Node.js that powers REST APIs cleanly.</li>
      <li><strong>R — React (open-sourced by Facebook in May 2013):</strong> A component-based library for building interactive Single-Page Applications (SPAs) — and the foundation for React Native mobile apps.</li>
      <li><strong>N — Node.js (introduced by Ryan Dahl in 2009):</strong> A runtime that brought JavaScript out of the browser onto the server, built for non-blocking I/O.</li>
    </ul>
  </li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1970</span><div class="lz-nbody"><div class="lz-ntitle">Origins of Waterfall</div><div class="lz-nsub">Royce (1970) drew a 7-step flow, later condensed in textbooks to 5 Waterfall phases; late integration hides mismatches until the deadline.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2001</span><div class="lz-nbody"><div class="lz-ntitle">Agile Manifesto &amp; Scrum</div><div class="lz-nsub">Short feedback loops (Sprints / Iterations), working increments early, frequent review with stakeholders.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2005</span><div class="lz-nbody"><div class="lz-ntitle">Git version control</div><div class="lz-nsub">Parallel feature branches, safe history, and structured Merge Request reviews for teams.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2009–13</span><div class="lz-nbody"><div class="lz-ntitle">MERN stack emerges</div><div class="lz-nsub">MongoDB (2009), Node.js (2009), Express (2010; v5 in 2024), React (May 2013) — one JS/JSON mental model across the whole stack.</div></div></div>
</div>

<h3>2. How WDP301 differs from SWP391 and from solo lab assignments</h3>
<p>Many students enter WDP301 thinking, "I already built a React app in FER202 and an Express API in SDN302, and I survived SWP391 — WDP301 is just a bigger lab." That mindset is the fastest way to lose marks in Iteration 1. Look closely at how the three formats differ:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Solo Lab (FER202 / SDN302)</th><th>SWP391 (<a href="/academy/courses/software-development-project">Software Dev Project</a>)</th><th>WDP301 (Web Dev Project)</th></tr>
</thead>
<tbody>
<tr><td><strong>Primary goal</strong></td><td>Master one library or technique in isolation</td><td>First full team software lifecycle (typically Semester 5)</td><td>Capstone of the Node.js specialization track (Semester 8), stepping stone to SEP490 &amp; Junior roles</td></tr>
<tr><td><strong>Tech stack</strong></td><td>Either React alone or Express/MongoDB alone</td><td>Usually Java ecosystem (Servlet/JSP or Spring Boot + SQL DB)</td><td>Full-stack <strong>MERN</strong> (React, Node.js, Express, MongoDB) + optional React Native</td></tr>
<tr><td><strong>Team &amp; tools</strong></td><td>1 person, local folder, submit zip/repo</td><td>Team of 4–5, SRS/SDS, iterative reviews</td><td>Team of <strong>4–6</strong> (you + 3–5 assigned teammates), <strong>GitLab</strong> (<code>@fpt.edu.vn</code>) + <strong>OneDrive</strong></td></tr>
<tr><td><strong>Assessment</strong></td><td>Lab checks, PE/FE exams</td><td>Iterative reviews + final defense</td><td><strong>3 On-going Assessments (20% each) + Final Presentation (40%)</strong>; no written FE/PE; tracked by <strong>rated LOC (180 / 720)</strong></td></tr>
<tr><td><strong>What breaks beginners</strong></td><td>Syntax errors or missing edge cases</td><td>First time writing SRS/SDS and splitting work</td><td>Unintegrated FE/BE, messy GitLab history, uneven individual LOC, weak Q&amp;A defense</td></tr>
</tbody>
</table>

<div class="callout warn"><strong>A known wording quirk in the official FLM syllabus (worth knowing upfront):</strong> As noted in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-clo">Lesson 0.3 (CLOs)</a>, the approved FLM syllabus (sylID 12037) still contains legacy text in <strong>CLO3</strong> saying "based on the Java/DotNet programming language". Every other section of the exact same syllabus — course description, prerequisites (<code>FER201m</code>, <code>SDN301m</code>), and official textbooks (<em>Pro MERN Stack</em>, <em>React Native for Mobile Development</em>, <em>Mastering React Native</em>) — specifies React, React Native, Node.js, Express, and MongoDB. In class, you build and defend on the MERN stack.</div>

<p><strong>What-if scenario:</strong> Suppose your five-person team divides the project like five solo labs: Student A builds all screens in React with hardcoded arrays, Student B writes Express routes using completely different JSON field names, and nobody merges until two nights before On-going Assessment 1. At 11 PM, CORS (<em>Cross-Origin Resource Sharing</em> — the browser security mechanism that blocks a web page from calling an API on a different origin or port unless the server explicitly permits it) blocks every call, date formats do not match, and half the buttons crash. Nobody has time to write tests or update the SDS. That is why WDP301 grades your <em>engineering process</em> (GitLab issues, Merge Requests, documentation, incremental integration) just as seriously as your final UI.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating WDP301 like five solo labs stitched together before the deadline.</strong> A solo lab rewards fast hacking; a team project punishes it. Without a shared API contract, protected <code>main</code> branch, and small weekly merges, integration pain grows exponentially as the codebase expands. Ship a thin working vertical slice in Iteration 1 instead of five disconnected halves.</p></div>

<h3>3. Prerequisites and the learning map across Academy and Courses</h3>
<p>WDP301 is a synthesis course — it assumes you already know the basic syntax of the building blocks so class time can focus on architecture, teamwork, and delivery. Here is exactly what you need before Week 1, where to refresh it if you feel rusty, and where to go deeper as you prepare for SEP490, an internship (OJT), or your first engineering job:</p>

<table>
<thead>
<tr><th>Area</th><th>Minimum baseline for WDP301</th><th>FPT Academy subject</th><th>Deep-dive course on cuongthai.com</th></tr>
</thead>
<tbody>
<tr><td><strong>Frontend Web</strong></td><td>Components, props, state, hooks, routing, calling APIs</td><td><a href="/academy/courses/front-end-web-development-with-react">FER202</a> (old code <code>FER201m</code>)</td><td><a href="/courses/react/learn?lessonSlug=rx-0-8-bat-dau-tai-day">React (Start here)</a></td></tr>
<tr><td><strong>Backend &amp; DB</strong></td><td>Node.js, Express routes/middleware, MongoDB/Mongoose CRUD, JWT</td><td><a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> (old code <code>SDN301m</code>)</td><td><a href="/courses/nodejs/learn?lessonSlug=nodejs-0-0-start-here-1">Node.js</a> · <a href="/courses/mongodb/learn?lessonSlug=mgo-0-8-bat-dau-tai-day">MongoDB</a> · <a href="/courses/authentication/learn?lessonSlug=auth-0-8-bat-dau-tai-day">Authentication</a></td></tr>
<tr><td><strong>Mobile (optional)</strong></td><td>React Native screens, navigation, calling the same REST API</td><td><a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a></td><td><a href="/courses/react-native/learn?lessonSlug=rn-0-8-bat-dau-tai-day">React Native &amp; Expo</a> (connected in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>)</td></tr>
<tr><td><strong>Git &amp; Teamwork</strong></td><td><code>clone</code>, <code>branch</code>, <code>commit</code>, <code>push</code>, resolving conflicts, Merge Requests</td><td>Practiced across WDP301 Ch. 1 &amp; 6</td><td><a href="/courses/git/learn?lessonSlug=git-0-5-bat-dau-tai-day">Git &amp; GitHub</a> (<a href="/courses/git/learn?lessonSlug=git-kd-1-kiem-tra-cai-dat">Team Quickstart</a>) · <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-8-bat-dau-tai-day">Agile Teamwork</a></td></tr>
<tr><td><strong>Testing &amp; Shipping</strong></td><td>API/unit tests, env config, deploying a live demo</td><td>WDP301 Ch. 5 &amp; 7</td><td><a href="/courses/testing/learn?lessonSlug=tst-0-8-bat-dau-tai-day">Testing</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-0-5-bat-dau-tai-day">Deploy VPS</a> · <a href="/courses/docker/learn?lessonSlug=dk-0-5-bat-dau-tai-day">Docker</a> · <a href="/courses/github-actions/learn?lessonSlug=ga-0-5-bat-dau-tai-day">GitHub Actions</a></td></tr>
</tbody>
</table>

<p><strong>What comes after WDP301?</strong> On FPTU&#39;s official SE curriculum roadmap, WDP301 (Semester 8) bridges straight into your graduation thesis <a href="/academy/courses/sep490-se-capstone-project">SEP490 (SE Capstone Project, Semester 9)</a> and Fresher/Junior software engineering roles; meanwhile, students who self-study WDP301 early on the web before Semester 6 can put these exact habits to work immediately as a launchpad for their internship <a href="/academy/courses/ojt202-on-the-job-training">OJT202 (On-the-Job Training, Semester 6)</a>. If you are studying alone right now before the semester starts, pair this course with <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project (5 roles)</a> and peek at how a real production site is engineered in <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>. Also make sure you have set up Node.js, VS Code, MongoDB, Postman, and Git using <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-cong-cu">Lesson 0.4 (Tools &amp; Setup)</a>.</p>

<h3>4. What you can do after WDP301 — and real large-scale systems running this stack</h3>
<p>Students often ask, "Is MERN just a school stack, or do real companies actually pay for this?" When you finish WDP301 properly — meaning you owned a real vertical slice, wrote clean APIs and docs, reviewed teammates&#39; Merge Requests, and defended under questioning — you walk away with three tangible career assets:</p>
<ol>
  <li><strong>Junior Full-Stack / Backend / Frontend capability:</strong> You can read a feature spec, design a schema and REST contract, build both Express endpoints and React views, write automated checks, and trace a bug from browser DevTools down to database queries.</li>
  <li><strong>OJT readiness (e.g., at FPT Software or product startups):</strong> Your first week at an internship will not shock you. You already know how to pick up an assigned ticket, branch from <code>main</code>, open a clean Merge Request with test evidence, respond professionally to code review comments, and report blockers early in a daily stand-up.</li>
  <li><strong>A defensible portfolio project for your CV:</strong> Instead of writing a generic bullet like "Built a web app with React and Node", you can explain architectural trade-offs, a concrete business-logic "jewel" feature, how you prevented bugs like double-booking or IDOR (<em>Insecure Direct Object Reference</em> — changing an ID in a request to view or modify another user&#39;s data without authorization), and how your team resolved merge conflicts.</li>
</ol>
<p><strong>Real large-scale systems built on React, Node.js, Express, and MongoDB:</strong> In industry, large engineering organizations rarely stay locked to one rigid acronym — they mix the exact pieces that fit each layer, and every piece of MERN runs at massive production scale worldwide:</p>
<ul>
  <li><strong>React</strong> was created by Meta and powers major consumer web interfaces including Facebook, Instagram Web, and WhatsApp Web, alongside thousands of enterprise SaaS dashboards (<a href="https://react.dev/" target="_blank" rel="noopener">react.dev</a>).</li>
  <li><strong>Node.js</strong> is widely used in production for high-concurrency web servers, API gateways, and Backend-for-Frontend (BFF) layers — publicly documented in engineering write-ups and ecosystem case studies from companies such as PayPal (migrating web applications onto Node.js so web and server teams shared JavaScript), Netflix (UI/API rendering layers), and LinkedIn (mobile backend services).</li>
  <li><strong>Express</strong> (<a href="https://expressjs.com/" target="_blank" rel="noopener">expressjs.com</a>) remains one of the most widely deployed HTTP frameworks in the Node.js ecosystem and also serves as the default HTTP layer underneath enterprise frameworks like NestJS.</li>
  <li><strong>MongoDB</strong> (<a href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">mongodb.com/docs</a>) powers high-volume product catalogs, content platforms, real-time analytics, and operational data stores across retail, finance, media, and gaming organizations globally.</li>
</ul>

<div class="note-ct"><strong>Proof right in front of you — cuongthai.com:</strong> The very platform you are reading right now runs a <strong>Next.js (React)</strong> frontend talking to a <strong>Node.js + Express + TypeScript</strong> backend (with PostgreSQL via Prisma, Cloudflare R2 for files, packaged in Docker on a VPS behind nginx, managed with Git and explicit deploy scripts). It even has its own built-in Jira-style project board called <strong>CT Work</strong> (boards, sprints, issues, reviews). The exact React + Express + Git teamwork skills you practice in WDP301 transfer straight to shipping live products.</div>

<h3>5. The 60-session FLM map: 4 phases, 4 iterations, and how WDP301 is graded</h3>
<p>FPTU&#39;s WDP301 syllabus (<strong>3 credits, 150 total hours = 45 hours in class across 60 offline sessions + 105 hours self-study</strong>) uses <em>Inquiry-based Teaching</em> (your lecturer quizzes your team with Constructive Questions, <strong>CQ</strong>) and <em>Project Based Training</em>. The 60 sessions are structured across three major phase blocks — <strong>INITIATION</strong> (Sessions 1–6), <strong>CONSTRUCTION</strong> (Sessions 7–42, covering Iterations 1, 2, and 3), and <strong>CLOSING</strong> (Sessions 43–60, covering the Final Iteration and defense) — spanning <strong>4 iterations</strong> in total:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sessions 1–6 · INITIATION</span><span class="lz-t">Team, GitLab, OneDrive &amp; Plan Iter 1</span><span class="lz-d">Form 4–6 person team, elect leader, set up GitLab &amp; OneDrive (<code>@fpt.edu.vn</code>), clarify requirements, plan Iteration 1 (Ch. 0–1 · CLO1, CLO4 · CQ1.1–2.3).</span></div>
  <div class="lz-step"><span class="lz-k">Sessions 7–18 · CONSTRUCTION (Iter 1)</span><span class="lz-t">SRS, SDS, First Vertical Slice &amp; OA1</span><span class="lz-d">First leg of the <strong>CONSTRUCTION</strong> phase: clarify SRS &amp; SDS/MVC (B7–10), design &rarr; code &rarr; self-test &rarr; integrate (B11–16), <strong>On-going Assessment 1 (20%)</strong> + plan Iter 2 (B17–18 · Ch. 1–4).</span></div>
  <div class="lz-step"><span class="lz-k">Sessions 19–42 · CONSTRUCTION (Iter 2 &amp; 3)</span><span class="lz-t">Auth, Core "Jewel", Integration &amp; OA2/OA3</span><span class="lz-d">Remainder of <strong>CONSTRUCTION</strong>: Iteration 2 (B19–30, <strong>OA2 20%</strong>) and Iteration 3 (B31–42, <strong>OA3 20%</strong>) repeat design–code–test–integrate for JWT security, shared UI, jewel feature, bug log, and optional RN client (Ch. 3–6).</span></div>
  <div class="lz-step"><span class="lz-k">Sessions 43–60 · CLOSING (Final Iter)</span><span class="lz-t">Final Iteration, Release &amp; Defense (40%)</span><span class="lz-d"><strong>Final Iteration</strong> (B43–52: finalize features, optimize, deploy, Release Doc + SRS/SDS/Logs), rehearse slides &amp; Q&amp;A (B53–54), review (B55–60), defend 45 min/team before &ge; 2 lecturers (Ch. 7 · CLO4–5).</span></div>
</div>

<p><strong>Exact grading structure (verified against FLM sylID 12037):</strong> Remember that WDP301 has <strong>no multiple-choice Final Exam (FE) and no Practical Exam (PE)</strong>. Every point comes from four graded milestones:</p>

<table>
<thead>
<tr><th>Assessment</th><th>Weight</th><th>Hard condition</th><th>Duration</th><th>What is graded</th><th>Target rated LOC / student</th></tr>
</thead>
<tbody>
<tr><td><strong>On-going Assessment 1</strong></td><td><strong>20%</strong></td><td><code>&gt; 0</code></td><td>45 min / team*</td><td>SRS, SDS, source code, Tasks/Issues Log, working Iter 1 increment + rated LOC</td><td><strong>180 rated LOC</strong> for max LOC score</td></tr>
<tr><td><strong>On-going Assessment 2</strong></td><td><strong>20%</strong></td><td><code>&gt; 0</code></td><td>45 min / team*</td><td>Updated SRS, SDS, source code, Tasks/Issues Log, Iter 2 increment + rated LOC</td><td><strong>180 rated LOC</strong> for max LOC score</td></tr>
<tr><td><strong>On-going Assessment 3</strong></td><td><strong>20%</strong></td><td><code>&gt; 0</code></td><td>45 min / team*</td><td>Updated SRS, SDS, source code, Tasks/Issues Log, Iter 3 increment + rated LOC</td><td><strong>180 rated LOC</strong> for max LOC score</td></tr>
<tr><td><strong>Final Project Presentation</strong> <em>(Final Exam)</em></td><td><strong>40%</strong></td><td><strong>&ge; 5 / 10</strong></td><td><strong>45 min / team</strong> (&ge; 2 lecturers)</td><td>Whole project: Release Document, SRS, SDS, source code, Tasks/Issues Log + rated LOC (complexity, quality, practicality) + individual Q&amp;A</td><td><strong>720 rated LOC</strong> cumulative for max LOC score</td></tr>
</tbody>
</table>

<p><em>*Note on timing and options:</em> For On-going Assessments, Option 1 in FLM is a 45-minute team review presentation (Option 2 for Constructivism classes follows the lecturer&#39;s proposed format). For Final Project Presentation, the FLM grading instructions explicitly specify <strong>45 minutes per team</strong> before a panel of at least two lecturers (note: the older <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-thang-diem">Lesson 0.2</a> table wrote "45&#39;/person" due to the shorthand "45&#39;/each" column — always plan for <strong>45 minutes per team</strong>).</p>

<div class="callout danger"><strong>Three non-negotiable gates to enter the Final Presentation (fail any one = disqualified from defense):</strong>
<ol>
  <li><strong>Attendance &ge; 80%</strong> of scheduled class sessions.</li>
  <li><strong>Average of the 3 On-going Assessments &ge; 5.0 / 10</strong>.</li>
  <li><strong>Zero cheating</strong> throughout the semester (no plagiarized repos, no ghost-coding by outsiders, no faked contributions).</li>
</ol>
<p>And to <strong>pass WDP301</strong> on the 10-point scale, you must meet <strong>ALL</strong> FLM completion conditions simultaneously: every individual On-going Assessment <strong>&gt; 0</strong> (for example, scores of <code>[0, 8, 8]</code> average 5.33 &ge; 5.0 so you may still enter Final, yet you fail the course because OA1 = 0), Final Project Presentation <strong>&ge; 5.0</strong>, AND weighted total score <strong>&ge; 5.0</strong>.</p>
</div>

<p><strong>What "180 / 720 rated LOC" really means:</strong> Do <em>not</em> imagine a script running <code>wc -l</code> to count raw lines in your files. In FLM, <strong>rated LOC</strong> (converted lines of code) is awarded by your lecturer based on the <strong>complexity</strong>, <strong>quality</strong>, and (at Final Presentation) <strong>practicality</strong> of the screens and features you genuinely built and can explain. Pasting 500 lines of unused CSS or auto-generated comments earns zero rated LOC. Why is the final target <strong>720 rated LOC</strong> instead of <code>3 &times; 180 = 540</code>? Because the three Construction iterations (OA1–OA3) accumulate <code>3 &times; 180 = 540</code> rated LOC, and the <strong>Final Iteration</strong> during the CLOSING phase (Sessions 43–52) adds a fourth chunk of features, integration, and hardening (another 180 rated LOC) — reaching <code>4 &times; 180 = 720</code> cumulative rated LOC. Because exact conversion tables (how many rated LOC a simple/medium/complex screen or function is worth) are distributed inside FU&#39;s internal <em>Guides &amp; Templates</em> pack, <strong>ask your lecturer for your class&#39;s LOC conversion guide in Session 1 or 2</strong> (we cover planning tasks around LOC in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>).</p>

<p>Let us run a real Node.js script (<code>01-kiem-tra-dieu-kien-wdp301.mjs</code>) that encodes those exact FLM rules and tests five realistic student scenarios so you can see both the Final-entry gates and the pass-completion gates with your own eyes:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-kiem-tra-dieu-kien-wdp301.mjs</span>
<span class="tok-comment">// Simulates WDP301 grading &amp; pass gates from FLM (sylID 12037)</span>
<span class="tok-comment">// Note: illustrative tool to understand the 3 x 20% On-going + 40% Final rules.</span>

function evaluateWdp301(student) {
  const { name, attendancePct, ongoing, finalScore, ratedLoc, noCheating } = student;
  const gateReasons = [];

  <span class="tok-comment">// 1. Check the 3 FLM gates to enter Final Project Presentation</span>
  const avgOngoing = ongoing.reduce((sum, s) =&gt; sum + s, 0) / ongoing.length;

  if (attendancePct &lt; 80) gateReasons.push(&#96;Điểm danh &#36;{attendancePct}% &lt; 80%&#96;);
  if (avgOngoing &lt; 5) gateReasons.push(&#96;TB On-going &#36;{avgOngoing.toFixed(2)} &lt; 5.0&#96;);
  if (!noCheating) gateReasons.push('Vi phạm quy chế gian lận');

  const eligibleForFinal = gateReasons.length === 0;

  <span class="tok-comment">// 2. Compute weighted 10-point total &amp; check pass completion rules</span>
  const allOngoingPositive = ongoing.every((s) =&gt; s &gt; 0);
  const weightedOngoing = ongoing.reduce((sum, s) =&gt; sum + s * 0.2, 0);
  const total = eligibleForFinal ? weightedOngoing + finalScore * 0.4 : weightedOngoing;

  const reasons = [...gateReasons];
  if (!allOngoingPositive) reasons.push('Có On-going Assessment bằng 0');
  if (eligibleForFinal &amp;&amp; finalScore &lt; 5) {
    reasons.push(&#96;Final Presentation &#36;{finalScore.toFixed(1)} &lt; 5.0&#96;);
  }
  if (eligibleForFinal &amp;&amp; total &lt; 5) {
    reasons.push(&#96;Tổng điểm &#36;{total.toFixed(2)} &lt; 5.0&#96;);
  }

  const passed = eligibleForFinal &amp;&amp; allOngoingPositive &amp;&amp; finalScore &gt;= 5 &amp;&amp; total &gt;= 5;
  const locStatus = ratedLoc &gt;= 720 ? 'Đạt mốc LOC tối đa (720)' : &#96;LOC quy đổi &#36;{ratedLoc}/720&#96;;

  return {
    name,
    avgOngoing: avgOngoing.toFixed(2),
    eligibleForFinal,
    total: total.toFixed(2),
    passed,
    locStatus,
    note: reasons.length ? reasons.join('; ') : 'Đủ điều kiện qua môn',
  };
}

const cases = [
  { name: 'An (đều đặn)', attendancePct: 92, ongoing: [8.0, 8.5, 8.5], finalScore: 8.0, ratedLoc: 720, noCheating: true },
  { name: 'Bình (vắng nhiều)', attendancePct: 78, ongoing: [8.0, 8.0, 8.0], finalScore: 8.0, ratedLoc: 720, noCheating: true },
  { name: 'Chi (TB On-going thấp)', attendancePct: 90, ongoing: [4.5, 5.0, 5.0], finalScore: 7.5, ratedLoc: 540, noCheating: true },
  { name: 'Dũng (rớt thuyết trình cuối)', attendancePct: 85, ongoing: [8.5, 8.5, 8.5], finalScore: 4.5, ratedLoc: 600, noCheating: true },
  { name: 'Em (bỏ 1 lần On-going)', attendancePct: 90, ongoing: [0, 8.0, 8.0], finalScore: 7.5, ratedLoc: 540, noCheating: true },
];

for (const c of cases) {
  const r = evaluateWdp301(c);
  console.log(
    &#96;&#36;{r.name} =&gt; TB On-going: &#36;{r.avgOngoing} | Vào Final: &#36;{r.eligibleForFinal ? 'CÓ' : 'KHÔNG'} | Tổng: &#36;{r.total} | Kết quả: &#36;{r.passed ? 'QUA MÔN' : 'TRƯỢT'} | &#36;{r.locStatus} | &#36;{r.note}&#96;
  );
}</code></pre>
<div class="out">An (đều đặn) =&gt; TB On-going: 8.33 | Vào Final: CÓ | Tổng: 8.20 | Kết quả: QUA MÔN | Đạt mốc LOC tối đa (720) | Đủ điều kiện qua môn
Bình (vắng nhiều) =&gt; TB On-going: 8.00 | Vào Final: KHÔNG | Tổng: 4.80 | Kết quả: TRƯỢT | Đạt mốc LOC tối đa (720) | Điểm danh 78% &lt; 80%
Chi (TB On-going thấp) =&gt; TB On-going: 4.83 | Vào Final: KHÔNG | Tổng: 2.90 | Kết quả: TRƯỢT | LOC quy đổi 540/720 | TB On-going 4.83 &lt; 5.0
Dũng (rớt thuyết trình cuối) =&gt; TB On-going: 8.50 | Vào Final: CÓ | Tổng: 6.90 | Kết quả: TRƯỢT | LOC quy đổi 600/720 | Final Presentation 4.5 &lt; 5.0
Em (bỏ 1 lần On-going) =&gt; TB On-going: 5.33 | Vào Final: CÓ | Tổng: 6.20 | Kết quả: TRƯỢT | LOC quy đổi 540/720 | Có On-going Assessment bằng 0</div>

<p>Look closely at the last two lines: Student #4 has an 8.50 On-going average and a <strong>6.90</strong> weighted total yet still gets <strong>FAIL (TRƯỢT)</strong> because Final Presentation was <code>4.5 &lt; 5.0</code>; Student #5 (<code>Em</code>) scored <code>[0, 8.0, 8.0]</code> (On-going average 5.33 &ge; 5.0 and total <strong>6.20</strong>) so they entered Final, yet still failed because OA1 was <code>0</code>! And on line 2, 8.0 across all three iterations still fails because attendance slipped to 78%. Numbers make the rules unforgettable.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming high On-going scores let you coast through the Final Presentation, or padding raw line count to chase 720 LOC.</strong> Final Presentation has an independent <strong>&ge; 5.0</strong> floor AND tests your individual understanding of your own code. Meanwhile, bloated copy-pasted code hurts quality marks instead of raising rated LOC. Build clean, well-structured features that you can explain line by line.</p></div>

<h3>6. See a thin vertical slice and healthy team Git history on Day 0</h3>
<p>Before diving into Chapter 1, let us make two abstract ideas completely concrete by running real code right now: (1) a <strong>thin vertical slice</strong> with a real "jewel" business rule, and (2) what <strong>healthy team Git history</strong> looks like.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Client (React / RN)</span><span class="lz-v">One screen (e.g., Book Appointment form) sending JSON to <code>/api/v1/appointments</code> and rendering both success and <code>409</code> errors.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · Express 5 API</span><span class="lz-v">Route + validation + business rule ("jewel": block double-booking the same doctor &amp; time slot).</span></div>
  <div class="lz-layer"><span class="lz-k">3 · Data layer (MongoDB / Map)</span><span class="lz-v">Persists the entity and enforces uniqueness; in Iteration 1 you can even prototype against an in-memory Map before plugging in Mongoose.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Self-test &amp; GitLab MR</span><span class="lz-v">Automated check covering happy path (<code>201</code>) and sad path (<code>409</code>), merged via a reviewed feature branch.</span></div>
</div>

<p>Here is the minimal Express 5 backend slice (<code>app.mjs</code>) for our running course sample project, <strong>Clinic Appointment Booking</strong> (Topic #1 from Lesson 0.5). Notice how we export <code>createApp()</code> separately from <code>app.listen()</code> — that lets our platform test the entire HTTP contract in-process without opening a port. On your own laptop, initialize a folder with <code>npm init -y &amp;&amp; npm i express</code>, add a small <code>server.mjs</code> calling <code>createApp().listen(3000)</code> (using port <code>3000</code> avoids colliding with macOS AirPlay Receiver on port <code>5000</code>), and test with Postman or <code>curl</code> for identical JSON responses:</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.mjs — First thin vertical slice for the sample "Clinic Appointment Booking" project (Express 5)</span>
<span class="tok-comment">// Uses an in-memory Map so you can run it immediately without starting a MongoDB server.</span>
import express from 'express';

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  const appointments = new Map();
  let nextId = 1;

  app.get('/api/v1/health', (_req, res) =&gt; {
    res.json({ success: true, data: { service: 'clinic-api', status: 'ok' } });
  });

  app.get('/api/v1/appointments', (_req, res) =&gt; {
    res.json({ success: true, data: [...appointments.values()] });
  });

  app.post('/api/v1/appointments', (req, res) =&gt; {
    const { patientName, doctorId, slotId } = req.body ?? {};
    if (!patientName || !doctorId || !slotId) {
      return res.status(422).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Thiếu patientName, doctorId hoặc slotId' },
      });
    }

    <span class="tok-comment">// "Jewel" business rule: one doctor cannot have two active bookings in the same time slot</span>
    const conflict = [...appointments.values()].find(
      (a) =&gt; a.doctorId === doctorId &amp;&amp; a.slotId === slotId &amp;&amp; a.status !== 'CANCELLED'
    );
    if (conflict) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'SLOT_ALREADY_BOOKED',
          message: 'Khung giờ này của bác sĩ đã có bệnh nhân đặt trước',
        },
      });
    }

    const item = {
      id: &#96;apt-&#36;{nextId++}&#96;,
      patientName,
      doctorId,
      slotId,
      status: 'PENDING',
    };
    appointments.set(item.id, item);
    return res.status(201).json({ success: true, data: item });
  });

  return app;
}</code></pre>

<p>Now we exercise both the happy path (first booking &rarr; <code>201 Created</code>) and the sad path (second patient booking the same doctor and slot &rarr; <code>409 Conflict</code>) using our course platform&#39;s internal in-process test helper (<code>../../cong-cu/goi-app.mjs</code>). Note that <code>cong-cu/goi-app.mjs</code> exists only inside the course verification harness so demos run without binding a TCP port; when trying this on your own machine, skip <code>02-lat-cat-doc-mern.mjs</code>, run <code>npm init -y &amp;&amp; npm i express</code>, start <code>createApp().listen(3000)</code>, and hit the same routes with <code>curl</code> or Postman:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-lat-cat-doc-mern.mjs — Invokes the Express 5 vertical slice in-process (no open port)</span>
import { goi } from '../../cong-cu/goi-app.mjs';
import { createApp } from './app.mjs';

const app = createApp();

<span class="tok-comment">// 1. Health check</span>
const health = await goi(app, { method: 'GET', url: '/api/v1/health' });
console.log('1) GET /api/v1/health =&gt;', health.status, JSON.stringify(health.body));

<span class="tok-comment">// 2. Valid booking (happy path)</span>
const first = await goi(app, {
  method: 'POST',
  url: '/api/v1/appointments',
  body: { patientName: 'Nguyen Van An', doctorId: 'doc-12', slotId: '2026-12-10T09:00' },
});
console.log('2) POST booking #1 =&gt;', first.status, JSON.stringify(first.body));

<span class="tok-comment">// 3. Duplicate slot booking (sad path — "jewel" rule must reject with 409)</span>
const dup = await goi(app, {
  method: 'POST',
  url: '/api/v1/appointments',
  body: { patientName: 'Tran Thi Binh', doctorId: 'doc-12', slotId: '2026-12-10T09:00' },
});
console.log('3) POST duplicate slot =&gt;', dup.status, JSON.stringify(dup.body));

<span class="tok-comment">// 4. Read back stored appointments</span>
const list = await goi(app, { method: 'GET', url: '/api/v1/appointments' });
console.log('4) GET /api/v1/appointments =&gt;', list.status, 'count=' + list.body.data.length);</code></pre>
<div class="out">1) GET /api/v1/health =&gt; 200 {"success":true,"data":{"service":"clinic-api","status":"ok"}}
2) POST booking #1 =&gt; 201 {"success":true,"data":{"id":"apt-1","patientName":"Nguyen Van An","doctorId":"doc-12","slotId":"2026-12-10T09:00","status":"PENDING"}}
3) POST duplicate slot =&gt; 409 {"success":false,"error":{"code":"SLOT_ALREADY_BOOKED","message":"Khung giờ này của bác sĩ đã có bệnh nhân đặt trước"}}
4) GET /api/v1/appointments =&gt; 200 count=1</div>

<p>Now look at the second half of surviving WDP301: <strong>clean team Git history</strong>. Below is a real Git workflow script (<code>03-khoi-tao-repo-nhom.sh</code>) run in a scratch repository where three teammates (<code>Dev A</code>, <code>Dev B</code>, <code>Dev C</code>) initialize the monorepo with <code>.gitignore</code>, split parallel issue branches (<code>feat/1-booking-api</code> and <code>feat/2-booking-ui</code>), and merge them cleanly into <code>main</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 03-khoi-tao-repo-nhom.sh — Key commands simulating a clean WDP301 team repo</span>
mkdir repo-demo &amp;&amp; cd repo-demo
git -c init.defaultBranch=main init -q
printf "# Clinic Booking WDP301&#92;n" &gt; README.md
printf "node_modules/&#92;n.env&#92;n" &gt; .gitignore
git add README.md .gitignore
git -c user.name="Dev A" -c user.email=dev.a@example.com commit -q -m "chore: init monorepo with README and .gitignore"

<span class="tok-comment"># Dev B works on issue #1 (backend API) on a feature branch</span>
git checkout -q -b feat/1-booking-api
mkdir -p server &amp;&amp; printf "// POST /api/v1/appointments&#92;n" &gt; server/appointments.mjs
git add server/appointments.mjs
git -c user.name="Dev B" -c user.email=dev.b@example.com commit -q -m "feat(api): add appointment booking route (#1)"

<span class="tok-comment"># Dev C works in parallel on issue #2 (frontend UI) from main</span>
git checkout -q main &amp;&amp; git checkout -q -b feat/2-booking-ui
mkdir -p client &amp;&amp; printf "// BookingForm component&#92;n" &gt; client/BookingForm.jsx
git add client/BookingForm.jsx
git -c user.name="Dev C" -c user.email=dev.c@example.com commit -q -m "feat(ui): add appointment booking form (#2)"

<span class="tok-comment"># Merge reviewed feature branches into main (--no-ff keeps merge history clear)</span>
git checkout -q main
git -c user.name="Dev A" -c user.email=dev.a@example.com merge -q --no-ff feat/1-booking-api -m "Merge branch 'feat/1-booking-api' into 'main'"
git -c user.name="Dev A" -c user.email=dev.a@example.com merge -q --no-ff feat/2-booking-ui -m "Merge branch 'feat/2-booking-ui' into 'main'"

git log --graph --oneline --decorate
git shortlog -sn --no-merges</code></pre>
<div class="out">=== Lich su nhanh cua nhom (git log --graph) ===
*   e970e6c (HEAD -&gt; main) Merge branch 'feat/2-booking-ui' into 'main'
|&#92;  
| * b067d67 (feat/2-booking-ui) feat(ui): add appointment booking form (#2)
* |   c237410 Merge branch 'feat/1-booking-api' into 'main'
|&#92; &#92;  
| |/  
|/|   
| * 5aaf596 (feat/1-booking-api) feat(api): add appointment booking route (#1)
|/  
* 652d9d9 chore: init monorepo with README and .gitignore

=== Dong gop theo thanh vien (git shortlog -sn --no-merges) ===
     1	Dev A
     1	Dev B
     1	Dev C</div>

<p>When a lecturer inspects a repository like that in Iteration 1, two things stand out immediately: every commit ties back to a numbered GitLab issue, and every teammate has visible, authentic work instead of one giant <code>final_v3_fix</code> commit pushed by one student at 3 AM. Notice the flags on <code>git shortlog -sn --no-merges</code>: <code>-s</code> prints only each author&#39;s commit count, <code>-n</code> sorts from highest to lowest, and <code>--no-merges</code> excludes merge commits so you see each teammate&#39;s substantive commits without double-counting branch merges.</p>

<p><strong>Security &amp; integrity risks on Day 1 (the attacker&#39;s view):</strong> Even on a student project, two mistakes cause real damage right at kickoff:</p>
<ul>
  <li><strong>Committing <code>.env</code> secrets to GitLab:</strong> Automated bots continuously scan public repositories for leaked <code>MONGODB_URI</code> strings, <code>JWT_SECRET</code> keys, and SMTP passwords. Once a secret lands in a pushed commit, simply deleting <code>.env</code> in the next commit does <em>not</em> erase it — it remains readable in Git history forever. <strong>Defense:</strong> add <code>.env</code> to <code>.gitignore</code> in the very first commit, commit only a placeholder <code>.env.example</code>, and if a secret ever leaks, rotate (revoke and replace) the credential immediately and scrub history (see <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git Course Lesson 8.3</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">WDP301 Lesson 3.2</a>).</li>
  <li><strong>The "ghost teammate" and academic cheating trap:</strong> Letting one teammate carry the entire codebase — or copying a GitHub repo from a previous semester — looks tempting when deadlines tighten, until lecturers run <code>git shortlog</code> and ask each member to modify a line of their own code live during Q&amp;A. Violating the "no cheating" rule disqualifies entry to the Final Presentation outright.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — pushing <code>.env</code> and <code>node_modules/</code> on commit #1, or letting everyone push directly to <code>main</code>.</strong> Pushing <code>node_modules/</code> bloats the repo with tens of thousands of files and breaks cross-OS native binaries; pushing <code>.env</code> exposes your MongoDB Atlas password; pushing directly to <code>main</code> lets one broken commit block all five teammates. Set up <code>.gitignore</code> and protect <code>main</code> in Session 3–4 (step-by-step in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>).</p></div>

<h3>7. Roles in a 4–6 person team — and how to run WDP301 solo</h3>
<p>In a company, six separate specialists may hold the six roles below. In a 4–6 person WDP301 group, teammates wear hats flexibly — <strong>with one golden rule:</strong> <em>process roles never replace coding</em>. Even the Team Leader, BA, or Doc Lead must own a real vertical slice of code so every student meets the 180/720 rated LOC target and survives individual Q&amp;A.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Team Leader (PM)</div><div class="lz-nsub">Plans iterations, maintains GitLab milestones &amp; board, runs stand-ups, escalates blockers early.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Business Analyst (BA)</div><div class="lz-nsub">Interviews the lecturer ("client"), writes user stories, use cases, business rules (BR-xx), and leads SRS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Backend &amp; Frontend / Mobile Devs</div><div class="lz-nsub">Own shared architecture + individual vertical slices (schema &rarr; Express API &rarr; React / RN screen).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tester (QA) &amp; Doc/Release Lead</div><div class="lz-nsub">Executes test cases &amp; sad paths, logs reproducible GitLab bugs, keeps OneDrive SDS/Release docs synchronized.</div></div></div>
</div>

<table>
<thead>
<tr><th>Role</th><th>Core responsibilities</th><th>Graded artifacts owned</th><th>Minimum coding obligation</th></tr>
</thead>
<tbody>
<tr><td><strong>Team Leader (PM)</strong></td><td>Set up GitLab/OneDrive, break down issues, run 10-min stand-ups, track risks &amp; deadlines</td><td>Iteration plans, GitLab Milestone &amp; Issue Board, meeting minutes</td><td>Must own &ge; 1 vertical slice (e.g., Auth + User Management)</td></tr>
<tr><td><strong>Business Analyst (BA)</strong></td><td>Prepare clarifying questions for lecturer, define actors, screen flow, acceptance criteria</td><td>SRS (Use Cases, BR-xx rules, traceability matrix)</td><td>Must own &ge; 1 vertical slice (often the core "jewel" flow)</td></tr>
<tr><td><strong>Backend Dev (BE)</strong></td><td>Design MongoDB collections, freeze REST API contract, build middleware &amp; services</td><td>SDS (DB schema + API contract), <code>/server</code> modules</td><td>Owns core API + DB slice and reviews peers&#39; backend MRs</td></tr>
<tr><td><strong>Frontend / Mobile Dev (FE)</strong></td><td>Set up React theme (React-Bootstrap), shared UI kit, routing, API client &amp; state</td><td>UI screens, shared components, optional React Native client</td><td>Owns core UI slices + connects API with loading/error states</td></tr>
<tr><td><strong>Tester (QA)</strong></td><td>Write test cases from SRS, test edge cases &amp; error paths, file reproducible bug issues</td><td>Test case sheet, GitLab Bug Log, automated API/unit tests</td><td>Owns &ge; 1 feature slice + automated test suite</td></tr>
<tr><td><strong>Doc &amp; Release Lead</strong></td><td>Enforce OneDrive folder/version naming, compile SDS updates, build Release Document &amp; demo seed</td><td>OneDrive archive, Release Document, final slide/demo checklist</td><td>Owns &ge; 1 vertical slice (e.g., Admin dashboard / reports)</td></tr>
</tbody>
</table>

<p><strong>What if you are self-studying WDP301 alone right now?</strong> Many learners study this course before their semester begins or want to practice the full team lifecycle solo. Never skip the team habits just because nobody else is in the room — instead, <strong>switch hats by day of the week</strong> so every habit becomes muscle memory (you can also pair this with <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: 5 Roles</a>):</p>

<table>
<thead>
<tr><th>Day (Solo Mode)</th><th>Hat you wear</th><th>Concrete action on your solo WDP301 repo</th></tr>
</thead>
<tbody>
<tr><td><strong>Monday</strong></td><td>PM + BA</td><td>Pick 2–3 small user stories for the week, open numbered GitLab issues with acceptance criteria, assign to current Milestone.</td></tr>
<tr><td><strong>Tuesday – Wednesday</strong></td><td>Backend + Frontend Dev</td><td>Create <code>feat/&lt;issue&gt;-...</code> branch, build one thin vertical slice (Express endpoint + Mongoose model + React screen), push commits referencing <code>#issue</code>.</td></tr>
<tr><td><strong>Thursday</strong></td><td>Code Reviewer</td><td>Open a real Merge Request on GitLab, wait at least 2 hours, then review your own diff line by line (check validation, auth, naming, zero <code>console.log</code>/secrets) before merging.</td></tr>
<tr><td><strong>Friday</strong></td><td>Tester (QA)</td><td>Try to break your own app (empty fields, wrong role, duplicate booking, bad IDs); log at least 2 real bug issues and fix them on <code>fix/...</code> branches.</td></tr>
<tr><td><strong>Saturday</strong></td><td>Doc &amp; Release Lead</td><td>Update SRS/SDS/README to match the code you actually shipped, tag the iteration, and record a 3-minute screen demo explaining your design out loud.</td></tr>
</tbody>
</table>

<h3>8. Your capstone project across the whole course: 6 curated topics + custom option</h3>
<p>Reading about SRS, SDS, REST contracts, JWT, GitLab MRs, and Release Documents without applying them to one concrete system fades within a week. That is why every chapter from Chapter 1 to Chapter 7 ends with a <strong>Lab + &#128736; Project Milestone</strong> where you produce real graded deliverables for <strong>ONE capstone project</strong> you pick right now.</p>
<p>Building on the 12-topic bank in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-ngan-hang-de-tai">Lesson 0.5</a>, here are <strong>6 deeply scoped, defense-ready MERN capstone topics</strong> (plus a custom-topic option). Topic #1 — <strong>Clinic Appointment Booking</strong> — is the running sample used in our code demos throughout Chapters 1–7, so choosing any of #2–#6 gives you a fresh challenge while still letting you mirror every pattern:</p>

<table>
<thead>
<tr><th>#</th><th>Capstone topic</th><th>Actors (roles)</th><th>"Jewel" core logic (not plain CRUD)</th><th>Core MongoDB collections</th><th>Optional React Native angle</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Clinic Appointment Booking</strong> <em>(Course running example)</em></td><td>Guest, Patient, Doctor, Admin</td><td>Zero double-booking per doctor/slot (partial unique index on active statuses <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code>) + safe status transitions</td><td><code>users</code>, <code>doctors</code>, <code>schedules</code>, <code>appointments</code></td><td>Patient mobile app to book &amp; track upcoming visits</td></tr>
<tr><td><strong>2</strong></td><td><strong>Event Ticketing System</strong></td><td>Guest, Attendee, Organizer, Admin</td><td>Temporary seat/ticket hold + atomic inventory decrement so tickets are never oversold</td><td><code>users</code>, <code>events</code>, <code>ticketTypes</code>, <code>orders</code></td><td>Organizer QR check-in scanner app at the venue door</td></tr>
<tr><td><strong>3</strong></td><td><strong>Homestay Booking</strong></td><td>Guest, Traveler, Host, Admin</td><td>Date-range overlap detection (<code>checkIn &lt; existing.checkOut &amp;&amp; checkOut &gt; existing.checkIn</code>) + weekend pricing</td><td><code>users</code>, <code>listings</code>, <code>bookings</code>, <code>reviews</code></td><td>Host mobile app to approve requests &amp; check today&#39;s arrivals</td></tr>
<tr><td><strong>4</strong></td><td><strong>IT Helpdesk / Ticketing</strong></td><td>Requester, Support Agent, Team Lead, Admin</td><td>Strict ticket state machine (<code>NEW &rarr; ASSIGNED &rarr; IN_PROGRESS &rarr; RESOLVED &rarr; CLOSED</code>) + SLA (<em>Service Level Agreement</em> — committed max response/resolution time) breach tracking &amp; audit trail</td><td><code>users</code>, <code>tickets</code>, <code>comments</code>, <code>slaPolicies</code></td><td>Agent mobile alert &amp; quick reply for urgent incidents</td></tr>
<tr><td><strong>5</strong></td><td><strong>Mini E-commerce Store</strong></td><td>Guest, Customer, Staff, Admin</td><td>Cart &rarr; checkout &rarr; atomic stock deduction (never negative inventory) + cancel-order stock restoration</td><td><code>users</code>, <code>products</code>, <code>carts</code>, <code>orders</code></td><td>Customer mobile shopping &amp; order status tracking</td></tr>
<tr><td><strong>6</strong></td><td><strong>Mini E-learning &amp; Quiz Platform</strong></td><td>Guest, Student, Instructor, Admin</td><td>Server-side quiz grading, server-enforced attempt limits &amp; timer (client cannot tamper with score)</td><td><code>users</code>, <code>courses</code>, <code>quizzes</code>, <code>submissions</code></td><td>Student mobile flash-quiz &amp; progress viewer</td></tr>
</tbody>
</table>

<p><strong>Option 7 — Custom Topic (self-proposed, lecturer/AI approved):</strong> Want to build your own idea (for example, a Gym Class Booking app, Campus Equipment Lending system, or Shared Team Expense Tracker)? Make sure it passes all <strong>6 filter tests</strong> from Lesson 0.5 before locking it in: (1) 2–4 distinct actors with different permissions; (2) at least one real "jewel" business rule beyond CRUD; (3) fits cleanly in 3–5 main MongoDB collections; (4) realistic to ship in 3 construction iterations + 1 closing iteration; (5) splittable into vertical slices so every member can defend their own code; (6) demoable end-to-end (happy path + sad path) in 10 minutes.</p>

<p><strong>Ready-to-submit deliverable template (copy into OneDrive <code>00-Initiation/project-charter.md</code> or GitLab <code>README.md</code>):</strong> Below is the complete Markdown charter pre-filled for our Clinic Appointment Booking sample team — copy it straight into your repository and replace the details with your own project:</p>
<pre><code class="language-text"># Project Charter &amp; Role Registration — WDP301 (Iteration 0)

&gt; Copy this template into OneDrive (&#96;00-Initiation/project-charter.md&#96;) or your GitLab &#96;README.md&#96;, fill in your team&#39;s details, and have your lecturer review it in Sessions 1–4.

## 1. General Information
- **Class / Group:** SE18xx — Group 03 (or: Solo Mode)
- **Project Title:** Clinic Appointment Booking System
- **GitLab Repo (&#96;@fpt.edu.vn&#96;):** &#96;https://gitlab.com/wdp301-g03/clinic-booking&#96;
- **OneDrive Folder:** &#96;WDP301_G03_Documents/&#96;
- **Stack:** MongoDB (Mongoose) · Express 5 · React (Vite + React-Bootstrap) · Node.js 22 LTS (+ optional React Native in Iteration 3)

## 2. Actors &amp; Core Value
- **Guest:** Browse specialties, doctors, and open time slots.
- **Patient:** Register/sign in, book appointments, cancel before the cutoff window, view visit history.
- **Doctor:** View daily schedule, confirm or mark visits completed, record visit notes.
- **Admin:** Manage doctors, shifts, accounts, and daily clinic summaries.

## 3. Core "Jewel" Feature
- **Core Business Rule:** One doctor can never hold two active bookings (&#96;PENDING&#96;/&#96;CONFIRMED&#96;) in the same slot; once a booking is &#96;CANCELLED&#96;, the slot reopens for another patient.
- **Technical Enforcement:** Server-side validation + MongoDB partial unique index on &#96;(doctorId, slotId)&#96; with positive filter &#96;status: { $in: ['PENDING', 'CONFIRMED'] }&#96; + map duplicate-key error to HTTP &#96;409 Conflict&#96; + automated happy-path and sad-path tests.

## 4. Team Roles &amp; Vertical Slice Ownership
| Member | Process Role | Owned Vertical Slice (FE + BE + Model + Test) | Rated LOC Target |
|---|---|---|---|
| Dev A | Team Leader / PM | Auth (JWT, change password) + Doctor Management | 180 / iter · 720 total |
| Dev B | BA / SRS Lead | Appointment Booking + Anti-double-booking ("jewel") | 180 / iter · 720 total |
| Dev C | BE Lead | Doctor Schedules + Search / Filter / Pagination | 180 / iter · 720 total |
| Dev D | FE Lead / QA | Patient Portal + Automated API Test Suite &amp; Bug Log | 180 / iter · 720 total |
| Dev E | Doc / Release Lead | Admin Dashboard + Release Document &amp; Deployment | 180 / iter · 720 total |

&gt; **Solo Mode note:** Keep the same topic narrowed to 3 core entities (&#96;User&#96;, &#96;Doctor&#96;, &#96;Appointment&#96;) and rotate hats across the 6-day Monday–Saturday schedule (Mon: PM/BA -&gt; Tue–Wed: BE/FE -&gt; Thu: Code Reviewer -&gt; Fri: Tester -&gt; Sat: Doc Lead).

## 5. Topic Lock-in Checklist (6 Filter Tests)
- [x] 2–4 distinct actors with clearly different permissions?
- [x] At least 1 "jewel" business rule with real logic (beyond plain CRUD)?
- [x] Fits cleanly in 3–5 main collections, realistic for 3 Construction iterations + Final Iteration?
- [x] Splittable into vertical slices so every member owns code to defend in Q&amp;A?
- [x] End-to-end happy path + sad path demoable in 10 minutes?
- [x] Asked lecturer for the class LOC conversion table and official FU SRS/SDS templates?</code></pre>

<div class="callout ok"><strong>What the lecturer checks at Initiation (Sessions 1–6):</strong> (1) Is scope realistic for 4–6 students in one semester (neither trivial CRUD nor an impossible clone of Shopee)? (2) Is the core "jewel" feature clearly identified? (3) Are GitLab and OneDrive set up under <code>@fpt.edu.vn</code> with all members added? (4) Does every single member own a clear vertical slice so nobody is left with "I only wrote slides"?<br><br><strong>Your action right now:</strong> Pick one of the 6 topics above (or draft your own Option 7) and <strong>register your capstone project topic</strong> today. Starting in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Lesson 7.3</a>, every Project Milestone will build directly on the topic you register!</div>

<h3>🎯 What the lecturer asks</h3>
<p>In WDP301&#39;s Inquiry-based sessions (Sessions 1–6) and On-going reviews, lecturers probe whether your team genuinely understands the product and process — not whether you memorized slides. Practice these four frequent questions (directly aligned with FLM <strong>CQ1.1, CQ1.2, CQ1.3</strong> and grading mechanics):</p>
<ol>
  <li><strong>CQ1.1 — "Who are the actors in your system, and what distinct actions can each actor perform?"</strong><br>
    <em>Good answer:</em> "We have four actors: Guest views specialties and open slots; Patient books or cancels their own appointment; Doctor updates visit status for their own schedule; Admin manages doctors and shifts. Permissions are enforced on the Express server by role and resource ownership."<br>
    <em>Weak answer:</em> "We have Admin and User; User uses the app and Admin manages everything."<br>
    <em>Why:</em> Vague roles lead directly to missing authorization checks (IDOR) and unbalanced feature splits across teammates.</li>
  <li><strong>CQ1.2 — "How is your web application different from existing products on the market?"</strong><br>
    <em>Good answer:</em> "Unlike large hospital portals that require multi-step insurance forms, our Clinic Booking system targets small neighborhood clinics with 5–15 doctors: patients see real-time open slots in two clicks, double-booking is blocked atomically with <code>409</code>, and doctors manage walk-in vs. online slots on one compact screen."<br>
    <em>Weak answer:</em> "Ours has a nicer UI and is easier to use."<br>
    <em>Why:</em> "Nicer UI" is unmeasurable. Naming a specific target user, workflow simplification, or concrete business constraint proves you actually analyzed the domain.</li>
  <li><strong>CQ1.3 — "How does your team assign, track, and verify tasks across an iteration?"</strong><br>
    <em>Good answer:</em> "Every user story is broken into 0.5–1 day issues on GitLab with an assignee, priority label, and Iteration milestone. Each issue is coded on a feature branch named <code>feat/&lt;id&gt;-...</code>, linked to a Merge Request with test evidence, and reviewed by one teammate before merging into protected <code>main</code>."<br>
    <em>Weak answer:</em> "We talk on Zalo and split verbally; whoever finishes pushes to <code>main</code>."<br>
    <em>Why:</em> Verbal task tracking leaves zero Tasks/Issues Log evidence — which is an explicit graded artifact in every On-going Assessment and Final Presentation!</li>
  <li><strong>"You are the Team Leader / BA — why do you still have feature commits in GitLab?"</strong><br>
    <em>Good answer:</em> "In WDP301 every member must hit the individual rated LOC requirement (180 per On-going, 720 final) and defend their own code in Q&amp;A. Besides coordinating GitLab milestones, I own the Auth and Doctor Management vertical slice end-to-end."<br>
    <em>Weak answer:</em> "I managed the group and wrote the SRS, so my teammates handled the coding."<br>
    <em>Why:</em> Pure management without code fails individual LOC and Q&amp;A evaluation.</li>
</ol>

<div class="callout warn"><strong>Quick scenario self-check:</strong> Your team completes Iterations 1–3 with 90% attendance and an On-going average of 7.8 across OA1–OA3. At Final Project Presentation, your live demo crashes on the main booking screen and you cannot explain the middleware in your own pull request, so the panel scores you <code>4.5 / 10</code>. What is your course result?<br>
<strong>A.</strong> Pass, because your weighted total is <code>0.6 &times; 7.8 + 0.4 &times; 4.5 = 6.48 &ge; 5.0</code>.<br>
<strong>B.</strong> Fail, because Final Project Presentation has an independent hard floor of <code>&ge; 5.0</code>.<br>
<strong>C.</strong> Pass automatically if your rated LOC reaches 720.<br>
<strong>Correct answer: B.</strong> Under FLM sylID 12037, Final Project Presentation carries a completion condition of <strong>&ge; 5.0</strong> regardless of how high your On-going scores or LOC are.</div>

<h3>How software companies do it</h3>
<p>Everything in WDP301 is a slightly lighter mirror of how engineering teams work at companies like FPT Software and product startups:</p>
<ul>
  <li><strong>Short, predictable sprints (1–2 weeks):</strong> Work lives on a visible board (Jira, GitLab Boards, or <strong>CT Work</strong> on <code>cuongthai.com</code>). Nothing is coded without a ticket, and nothing is marked "Done" until it meets the team&#39;s <strong>Definition of Done</strong> (code merged via MR/PR, CI green, tested, docs updated).</li>
  <li><strong>Protected main branch &amp; code review:</strong> Even senior engineers cannot push straight to <code>main</code>. Every change passes peer review and automated tests first — protecting both code quality and team knowledge sharing.</li>
  <li><strong>Early blocker reporting (Hourensou — <em>Hō-Ren-Sō</em>: Report, Inform, Consult — in outsourcing teams):</strong> At FPT Software (especially with Japanese or enterprise clients), hiding a blocker until the deadline is far worse than raising a red flag on Day 2. Practicing honest weekly updates in WDP301 builds the exact habit managers look for during internships and Junior roles.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>When you interview for an OJT slot or Junior Full-Stack role, your WDP301 project will likely be the centerpiece of the conversation. Prepare concise answers using the <strong>STAR</strong> method (<em>Situation &rarr; Task &rarr; Action &rarr; Result</em>):</p>
<ol>
  <li><strong>"Walk me through your team web project — what did <em>you</em> specifically build versus your teammates?"</strong><br>
    <em>How to answer:</em> Spend 15 seconds on the system overview and stack, then zoom immediately into <em>your</em> vertical slice: exact endpoints, Mongoose schema choices, React state/error handling, and one hard bug you solved. Never say "we did everything together".</li>
  <li><strong>"Tell me about a time your team hit a merge conflict, requirement change, or inactive teammate."</strong><br>
    <em>How to answer (STAR):</em> Describe the concrete incident (e.g., FE and BE field names drifted in Iteration 1), your action (introduced a shared <code>api-contract.md</code>, feature branches, and a Merge Request checklist), and the measurable result (smooth Iteration 2–3 merges and a clean live demo).</li>
  <li><strong>"Why did your team choose MERN (MongoDB + Express + React + Node.js) instead of Java + SQL?"</strong><br>
    <em>How to answer:</em> Give an engineering trade-off rather than "because the syllabus said so": one JavaScript/JSON language across React, React Native, and Express sped up cross-role collaboration, while MongoDB&#39;s document model suited evolving schemas — and acknowledge where relational SQL shines (complex multi-table financial joins/transactions) to show maturity.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Open your terminal and verify your local baseline tools: run <code>node -v</code> (aim for Node 22 LTS), <code>npm -v</code>, and <code>git --version</code>. If anything is missing, follow <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-cong-cu">Lesson 0.4</a> before Chapter 1.</li>
  <li>Copy <code>01-kiem-tra-dieu-kien-wdp301.mjs</code> to your machine, add one more object representing <strong>your own semester goal</strong> (target attendance %, OA1–OA3 scores, Final score, and 720 rated LOC), and run <code>node 01-kiem-tra-dieu-kien-wdp301.mjs</code>. Try changing attendance to 79%, setting OA1 to 0, or setting Final to 4.8 to verify each hard gate triggers.</li>
  <li>Sign in to <code>gitlab.com</code> (with your <code>@fpt.edu.vn</code> email if enrolled) and OneDrive to confirm both accounts work cleanly before Session 3–4.</li>
  <li>Choose ONE capstone topic from Section 8 (or draft your custom Option 7), copy the complete Markdown Project Charter template right from Section 8, and fill in your Actors, "Jewel" business rule, Role table (or the 6-day Monday–Saturday Solo Mode hat-rotation schedule from Section 7), and the 6-test checklist.</li>
  <li>Write down <strong>3 clarifying questions</strong> you will ask your lecturer in Session 1–2 (for example: exact LOC conversion table, official FU SRS/SDS template link, and whether React Native is required or optional for your class).</li>
</ol>
<p><strong>Done when:</strong> <code>node -v</code> and <code>git --version</code> print valid versions, your customized grading script runs with exit code 0, you have a saved <code>project-charter.md</code> registering your chosen capstone topic and roles, and you have 3 concrete questions ready for Session 1.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Iteration / Sprint</span><span class="v">A fixed-length work cycle (Scrum calls it Sprint; WDP301 FLM calls it Iteration) ending with working, reviewed software.</span></div>
  <div class="kv"><span class="k">MERN Stack</span><span class="v">Full-stack JavaScript toolkit combining MongoDB (2009), Express (2010), React (2013), and Node.js (2009).</span></div>
  <div class="kv"><span class="k">SRS (Software Requirements Specification)</span><span class="v">Graded document defining actors, use cases, screens, business rules, and non-functional requirements.</span></div>
  <div class="kv"><span class="k">SDS (Software Design Specification)</span><span class="v">Graded technical blueprint covering architecture, MVC modules, database schema, and API contracts.</span></div>
  <div class="kv"><span class="k">Rated LOC</span><span class="v">FLM complexity-and-quality-weighted code credit (180 per On-going, 720 cumulative at Final) — not raw physical line count.</span></div>
  <div class="kv"><span class="k">Vertical Slice</span><span class="v">One thin end-to-end feature cutting across UI, API, database, and tests so integration is proven early.</span></div>
  <div class="kv"><span class="k">Merge Request (MR)</span><span class="v">GitLab&#39;s formal proposal to merge a feature branch into <code>main</code> after peer code review and checks (called Pull Request on GitHub).</span></div>
  <div class="kv"><span class="k">Definition of Done (DoD)</span><span class="v">Shared team checklist a task must pass (coded, tested, reviewed, merged, documented) before it counts as complete.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>WDP301 is a team software engineering project (4–6 students, 60 sessions, 4 iterations on GitLab and OneDrive) — not a bigger solo coding lab.</li>
  <li>Its workflow rests on Agile (2001), Scrum (2020 Guide), Git (2005), and the MERN stack (MongoDB 2009, Node.js 2009, Express 2010/v5 2024, React 2013) — the same foundation used by major production web systems and <code>cuongthai.com</code>.</li>
  <li>Grading has no written FE/PE: <strong>3 On-going Assessments &times; 20% + Final Project Presentation 40%</strong> (45 min/team, panel &ge; 2 lecturers), with Final-entry gates of &ge; 80% attendance, On-going average &ge; 5, and zero cheating — plus pass conditions of every On-going &gt; 0, Final &ge; 5, total &ge; 5, and 180/720 rated LOC targets.</li>
  <li>Every teammate wears a process hat (Leader, BA, BE, FE, QA, Doc) AND owns at least one coded vertical slice; solo learners practice the exact same rhythm by rotating hats across the week.</li>
  <li>Ship a thin vertical slice with one real "jewel" business rule early, keep <code>.env</code> out of Git from commit #1, and maintain honest issue-linked GitLab history.</li>
  <li>Pick and register one capstone topic today — every upcoming chapter&#39;s Project Milestone turns theory directly into graded deliverables for your chosen system.</li>
</ul>

<h3>📚 Full reading list</h3>
<p><strong>Official FLM syllabus textbooks &amp; course materials:</strong></p>
<ul>
  <li><em>Guides &amp; Templates (for Students &amp; Teachers)</em> — FPT University internal soft-copy pack (official SRS/SDS templates &amp; class LOC rules; obtain directly from your lecturer in Week 1).</li>
  <li>Vasan Subramanian, <em>Pro MERN Stack: Full Stack Web App Development with Mongo, Express, React, and Node</em>, 2nd Edition, Apress, 2019 (ISBN <code>978-1484243909</code>).</li>
  <li>Akshat Paul &amp; Abhishek Nalwaya, <em>React Native for Mobile Development</em>, 2nd Edition, Apress; Sufyan bin Uzayr, <em>Mastering React Native</em>, CRC Press, 2023; and the Coursera <em>React Native</em> course (for teams adding a mobile client in Lesson 5.3).</li>
</ul>

<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Manifesto for Agile Software Development (2001)</span><span class="lc-sub">The original four values and twelve principles — read the exact wording so you never confuse Agile with "zero documentation".</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Ken Schwaber &amp; Jeff Sutherland, 2020)</span><span class="lc-sub">Short, official guide to Sprints, Backlogs, Daily Scrums, Reviews, and Retrospectives — maps directly to WDP301 iterations.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express.js Official Documentation</span><span class="lc-sub">Routing, middleware, error handling, and Express 5 migration guide for building your team&#39;s REST API.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Mongoose ODM Documentation</span><span class="lc-sub">Schemas, validation, indexes, populate, and queries for modeling MongoDB collections cleanly in Node.js.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation</span><span class="lc-sub">Document data modeling, partial unique indexes, CRUD operations, and MongoDB Atlas cloud setup.</span></span>
</a>
<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">React Official Documentation (react.dev)</span><span class="lc-sub">Modern React mental model: components, state, hooks, and thinking in React for your frontend SPA.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Built-in modules including <code>node:test</code>, <code>node:assert</code>, <code>fetch</code>, and ES Modules used throughout WDP301.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (2nd Edition — Free Official Reference)</span><span class="lc-sub">The definitive free reference for Git branching, merging, rebasing, and resolving team conflicts safely.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">How to configure Groups, Issues, Milestones, Protected Branches, Merge Requests, and CI pipelines on the exact platform WDP301 requires.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Mục 0 · Bài 0.7 · Bắt đầu tại đây (Buổi 1–2 FLM · CLO1–CLO5)</span>
<h2>Trước khi viết dòng code đầu tiên, hãy nhìn trọn bức tranh WDP301: một đồ án web chạy ra sao, chấm thế nào và nhóm bạn làm việc kiểu gì</h2>
<p class="lead">Chào mừng bạn đến với <strong>WDP301 — Web Development Project (Dự án phát triển Web)</strong>. Trước môn này, phần lớn các môn lập trình của bạn có lẽ giống những chặng chạy một mình: tải đề lab, code chạy trên laptop, nén file nộp rồi xong. WDP301 là một cuộc chơi hoàn toàn khác. Suốt 60 buổi học và 4 <strong>iteration (vòng lặp phát triển)</strong>, một nhóm 4–6 sinh viên cùng lên kế hoạch, thiết kế, lập trình, kiểm thử, tích hợp, viết tài liệu và bảo vệ một hệ thống web full-stack <strong>MERN</strong> hoàn chỉnh (có thể kèm app di động React Native) theo đúng nhịp công ty: nhánh GitLab, Merge Request (yêu cầu hợp nhất mã), code review (duyệt mã), bảng issue (danh sách việc/lỗi) và hỏi đáp trực tiếp trước hội đồng. Hãy dành 25 phút đọc kỹ bài mở đầu này để nắm trọn luật chơi trước khi gõ dòng code đầu tiên.</p>

<div class="callout ok"><strong>Bài này nằm ở đâu trong giáo trình FLM của WDP301?</strong> Bài mở đầu này ứng với <strong>Buổi 1–2 (Pha INITIATION — giới thiệu môn học, lập nhóm và chọn đề tài)</strong> theo syllabus FLM mã <strong>sylID 12037</strong> (Quyết định 1286/QĐ-ĐHFPT ngày 22/11/2024). Bài định hướng cho cả 5 chuẩn đầu ra <strong>CLO1–CLO5</strong> và chuẩn bị cho các câu hỏi kiến tạo đầu tiên <strong>CQ1.1–CQ1.3</strong>. Các bài ngắn đã có ở Mục 0 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-gioi-thieu">Bài 0.1 Tổng quan</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-chong-truot-diem-cao">Bài 0.6 Chống trượt &amp; điểm cao</a>) cho bạn cái nhìn nhanh; bài 0.7 này đi sâu hơn hẳn vào lịch sử quy trình, cơ chế chấm điểm &amp; LOC thật, bảng phân vai cho cả nhóm lẫn người tự học một mình, hệ thống thực tế ngoài đời và bước đăng ký đề tài xuyên suốt khoá.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d0-7-bat-dau-tai-day-a1.webp" alt="Năm kỹ sư phần mềm phối hợp nhiều vai trò để cùng xây một hệ thống web và di động chung"></p>

<h3>1. Đồ án phần mềm nhóm là gì — và lịch sử đằng sau Agile, Scrum và MERN</h3>
<p>Hãy hình dung sự khác nhau giữa việc tự nấu một bát mì ở phòng trọ với việc vận hành một căn bếp nhà hàng 5 người vào tối thứ Sáu. Nấu một mình thì công thức nằm trong đầu, bạn tự nêm nếm, mặn nhạt một mình ăn. Nhưng trong căn bếp 5 người, chỉ 10 phút là loạn ngay nếu không có <strong>phiếu gọi món</strong> (yêu cầu &amp; issue), <strong>phân khu bếp rõ ràng</strong> (kiến trúc &amp; module mã), <strong>công thức chung</strong> (tài liệu thiết kế), <strong>khâu nếm thử trước khi bưng ra bàn</strong> (code review &amp; kiểm thử) và <strong>nhịp ra món từng đợt</strong> (iteration). Một <strong>đồ án phần mềm nhóm</strong> chính là căn bếp đó: biến nhu cầu mơ hồ của người dùng thành một sản phẩm chạy được, kiểm được, dễ bảo trì mà 5 người làm song song không giẫm chân nhau.</p>
<p>Quy trình và bộ công nghệ bạn dùng trong WDP301 không tự nhiên mà có — chúng đúc kết từ hơn năm thập kỷ bài học xương máu của cả ngành phần mềm:</p>
<ul>
  <li><strong>Năm 1970 — Nguồn gốc mô hình thác nước (Waterfall model):</strong> Trong bài báo năm 1970 <em>Managing the Development of Large Software Systems</em>, Winston W. Royce vẽ sơ đồ gốc gồm 7 bước nối tiếp: <em>System Requirements (Yêu cầu hệ thống) &rarr; Software Requirements (Yêu cầu phần mềm) &rarr; Analysis (Phân tích) &rarr; Program Design (Thiết kế chương trình) &rarr; Coding (Lập trình) &rarr; Testing (Kiểm thử) &rarr; Operations (Vận hành)</em> — bản thân bài báo chưa dùng tên "Waterfall". Sách giáo khoa về sau mới đặt tên là <strong>mô hình thác nước (Waterfall)</strong> và thường tóm gọn thành 5 bước: Yêu cầu &rarr; Thiết kế &rarr; Cài đặt (Code) &rarr; Kiểm thử &rarr; Bảo trì. Điều trớ trêu là chính Royce đã cảnh báo rằng làm một mạch không quay lại rất rủi ro và cần vòng phản hồi — nhưng suốt nhiều thập kỷ, nhiều đội vẫn làm kiểu "thác đổ một chiều": mất nhiều tháng viết tài liệu, đóng cửa code, tới sát hạn mới ghép lại và phát hiện sản phẩm không đúng ý khách hàng.</li>
  <li><strong>Tháng 2/2001 — Tuyên ngôn Agile (<a href="https://agilemanifesto.org/" target="_blank" rel="noopener">Agile Manifesto</a>):</strong> Mười bảy chuyên gia phần mềm họp tại Snowbird (Utah, Mỹ) và công bố 4 giá trị cốt lõi: (1) cá nhân và sự tương tác hơn quy trình và công cụ; (2) phần mềm chạy được hơn tài liệu đồ sộ; (3) cộng tác với khách hàng hơn đàm phán hợp đồng; (4) phản hồi với thay đổi hơn bám cứng kế hoạch. <strong>Đọc cho thật kỹ:</strong> "hơn" <em>không có nghĩa là</em> "bỏ sạch tài liệu" — chính Tuyên ngôn ghi rõ vế bên phải vẫn có giá trị. Trong WDP301, phần mềm chạy được và bộ tài liệu SRS/SDS rõ ràng đi song song với nhau.</li>
  <li><strong>Hướng dẫn Scrum (<a href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">Scrum Guide</a>, bản hiện hành tháng 11/2020):</strong> Do Ken Schwaber và Jeff Sutherland xây dựng, Scrum biến tinh thần Agile thành các chu kỳ ngắn cố định gọi là <strong>Sprint (chặng nước rút)</strong> — cuối mỗi Sprint luôn có một bản phần mềm chạy được để review (đánh giá) và điều chỉnh. Giáo trình FLM của WDP301 gọi chu kỳ này là <strong>Iteration (vòng lặp)</strong> — khác tên gọi, cùng một nhịp thở.</li>
  <li><strong>Tháng 4/2005 — Git:</strong> Linus Torvalds tạo ra Git để hàng nghìn lập trình viên nhân Linux có thể làm song song trên nhiều nhánh mà không ghi đè mã của nhau. Trong WDP301, <strong>GitLab</strong> là nơi lưu kho Git kèm quản lý issue và milestone (cột mốc).</li>
  <li><strong>2009–2013 — Bộ công nghệ MERN (MERN stack) định hình:</strong> Bốn mảnh ghép mã nguồn mở xoay quanh JavaScript khớp vào nhau để cả nhóm nói chung một ngôn ngữ từ trình duyệt tới cơ sở dữ liệu:
    <ul>
      <li><strong>M — MongoDB (phát hành năm 2009):</strong> Cơ sở dữ liệu NoSQL hướng tài liệu, lưu dữ liệu dạng gần giống JSON (BSON) thay vì bảng cứng nhắc.</li>
      <li><strong>E — Express (ra mắt năm 2010 bởi TJ Holowaychuk; bản Express 5 phát hành chính thức năm 2024):</strong> Framework web tối giản trên Node.js để dựng REST API gọn gàng.</li>
      <li><strong>R — React (Facebook mở mã nguồn tháng 5/2013):</strong> Thư viện dựng giao diện web theo thành phần (component) cho Single-Page Application (SPA — ứng dụng trang đơn), đồng thời là nền cho app di động React Native.</li>
      <li><strong>N — Node.js (Ryan Dahl giới thiệu năm 2009):</strong> Môi trường chạy (runtime) đưa JavaScript ra khỏi trình duyệt lên máy chủ, nổi bật với cơ chế I/O bất đồng bộ không chặn (non-blocking I/O).</li>
    </ul>
  </li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1970</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn gốc mô hình Waterfall</div><div class="lz-nsub">Sơ đồ gốc 7 bước của Royce (1970), về sau sách giáo khoa thường tóm gọn thành 5 bước Waterfall; ghép muộn dễ vỡ sát hạn nộp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2001</span><div class="lz-nbody"><div class="lz-ntitle">Agile Manifesto &amp; Scrum</div><div class="lz-nsub">Chia nhỏ thành Sprint / Iteration ngắn, ra phần mềm chạy sớm, review liên tục với người chấm/khách hàng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2005</span><div class="lz-nbody"><div class="lz-ntitle">Hệ quản lý phiên bản Git</div><div class="lz-nsub">Làm song song trên nhánh tính năng (feature branch), lịch sử an toàn và duyệt mã qua Merge Request.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2009–13</span><div class="lz-nbody"><div class="lz-ntitle">Hệ sinh thái MERN</div><div class="lz-nsub">MongoDB (2009), Node.js (2009), Express (2010; bản 5 năm 2024), React (5/2013) — một tư duy JS/JSON xuyên suốt.</div></div></div>
</div>

<h3>2. WDP301 khác gì SWP391 và khác gì làm bài lab cá nhân?</h3>
<p>Nhiều bạn bước vào WDP301 với suy nghĩ: "Mình đã làm web React ở FER202, viết Express API ở SDN302, lại từng qua SWP391 rồi — WDP301 chắc chỉ là bài lab to hơn thôi." Suy nghĩ đó là con đường nhanh nhất làm tụt điểm ngay Iteration 1. Hãy đặt ba hình thức cạnh nhau để thấy khác biệt:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Bài lab cá nhân (FER202 / SDN302)</th><th>SWP391 (<a href="/academy/courses/software-development-project">Dự án phát triển PM</a>)</th><th>WDP301 (Dự án phát triển Web)</th></tr>
</thead>
<tbody>
<tr><td><strong>Mục tiêu chính</strong></td><td>Nắm lẻ từng thư viện hoặc kỹ thuật</td><td>Đồ án nhóm đầu tay toàn vòng đời (thường kỳ 5)</td><td>Chốt chuyên ngành hẹp Node.js (kỳ 8), bước đệm sát SEP490 &amp; đi làm Junior</td></tr>
<tr><td><strong>Stack công nghệ</strong></td><td>Chỉ React hoặc chỉ Express + MongoDB</td><td>Thường hệ sinh thái Java (Servlet/JSP hoặc Spring Boot + SQL)</td><td>Full-stack <strong>MERN</strong> (React, Node.js, Express, MongoDB) + tuỳ chọn React Native</td></tr>
<tr><td><strong>Nhóm &amp; công cụ</strong></td><td>1 người, thư mục máy cá nhân, nén file nộp</td><td>Nhóm 4–5 người, SRS/SDS, review theo chặng</td><td>Nhóm <strong>4–6 người</strong> (bạn + 3–5 thành viên giảng viên xếp), <strong>GitLab</strong> (<code>@fpt.edu.vn</code>) + <strong>OneDrive</strong></td></tr>
<tr><td><strong>Cách chấm điểm</strong></td><td>Chấm bài lab, thi PE/FE</td><td>Đánh giá quá trình + bảo vệ cuối kỳ</td><td><strong>3 On-going Assessment (mỗi lần 20%) + Final Presentation (40%)</strong>; không có FE/PE; đo bằng <strong>LOC quy đổi (180 / 720)</strong></td></tr>
<tr><td><strong>Chỗ hay vấp nhất</strong></td><td>Lỗi cú pháp hoặc thiếu ca biên</td><td>Lần đầu viết SRS/SDS và chia việc</td><td>FE–BE không tích hợp, lịch sử GitLab rối, LOC cá nhân lệch, Q&amp;A cá nhân trả lời ấp úng</td></tr>
</tbody>
</table>

<div class="callout warn"><strong>Lưu ý minh bạch về lỗi câu chữ trong syllabus FLM chính thức:</strong> Như đã chỉ ra ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-clo">Bài 0.3 (Chuẩn đầu ra CLO)</a>, bản FLM sylID 12037 vẫn còn sót câu chữ cũ ở <strong>CLO3</strong> là "dựa trên ngôn ngữ Java/DotNet". Tuy nhiên, toàn bộ phần còn lại của chính syllabus đó — mô tả môn, môn tiên quyết (<code>FER201m</code>, <code>SDN301m</code>) và giáo trình chính thức (<em>Pro MERN Stack</em>, <em>React Native for Mobile Development</em>, <em>Mastering React Native</em>) — đều là React, React Native, Node.js, Express và MongoDB. Thực tế trên lớp bạn xây và bảo vệ bằng stack MERN.</div>

<p><strong>Tình huống "nếu… thì sao":</strong> Giả sử nhóm 5 người chia đồ án giống hệt 5 bài lab cá nhân: bạn A tự vẽ toàn bộ màn hình React bằng mảng dữ liệu giả, bạn B tự viết các route Express với tên trường JSON hoàn toàn khác, và chẳng ai ghép thử cho tới hai đêm trước buổi On-going Assessment 1. Lúc 11 giờ đêm, trình duyệt báo lỗi CORS (cơ chế trình duyệt chặn web gọi API khác nguồn/cổng khi server chưa cấp phép) đỏ rực, định dạng ngày giờ lệch nhau, nửa số nút bấm văng lỗi. Không còn thời gian tự kiểm hay cập nhật SDS. Đó là lý do WDP301 chấm cả <em>quy trình làm việc</em> (GitLab issue, Merge Request, tài liệu, tích hợp từng bước) ngang hàng với giao diện chạy được.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi WDP301 như năm bài lab cá nhân rồi đêm cuối mới ghép lại.</strong> Bài lab một người thưởng cho kiểu code nhanh tự do; đồ án nhóm trừng phạt kiểu làm đó ngay lập tức. Không có hợp đồng API chung, không khoá nhánh <code>main</code> và không hợp nhất đều mỗi tuần, chi phí sửa lỗi tích hợp sẽ phình to theo cấp số nhân. Hãy cho chạy một lát cắt dọc mỏng ngay Iteration 1 thay vì năm mảnh rời rạc.</p></div>

<h3>3. Kiến thức nền cần trước — và bản đồ liên kết Academy &harr; Courses</h3>
<p>WDP301 là môn tổng hợp: môn giả định bạn đã nắm cú pháp nền của từng mảnh ghép để thời gian trên lớp tập trung vào kiến trúc, quy trình nhóm và giao sản phẩm. Bảng dưới cho biết bạn cần biết gì trước Tuần 1, ôn lại ở đâu nếu còn lơ mơ, và học sâu ở khoá nào trên web khi chuẩn bị cho SEP490, đi thực tập OJT hay phỏng vấn đi làm:</p>

<table>
<thead>
<tr><th>Mảng kiến thức</th><th>Mức tối thiểu cần cho WDP301</th><th>Môn Academy FPTU</th><th>Khoá chuyên sâu trên cuongthai.com</th></tr>
</thead>
<tbody>
<tr><td><strong>Frontend Web</strong></td><td>Component, props, state, hook, định tuyến, gọi API</td><td><a href="/academy/courses/front-end-web-development-with-react">FER202</a> (mã cũ <code>FER201m</code>)</td><td><a href="/courses/react/learn?lessonSlug=rx-0-8-bat-dau-tai-day">React (Bắt đầu tại đây)</a></td></tr>
<tr><td><strong>Backend &amp; CSDL</strong></td><td>Node.js, Express route/middleware, MongoDB/Mongoose CRUD, JWT</td><td><a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> (mã cũ <code>SDN301m</code>)</td><td><a href="/courses/nodejs/learn?lessonSlug=nodejs-0-0-start-here-1">Node.js</a> · <a href="/courses/mongodb/learn?lessonSlug=mgo-0-8-bat-dau-tai-day">MongoDB</a> · <a href="/courses/authentication/learn?lessonSlug=auth-0-8-bat-dau-tai-day">Authentication</a></td></tr>
<tr><td><strong>Di động (tuỳ chọn)</strong></td><td>Màn hình React Native, điều hướng, gọi chung REST API</td><td><a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a></td><td><a href="/courses/react-native/learn?lessonSlug=rn-0-8-bat-dau-tai-day">React Native &amp; Expo</a> (nối ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>)</td></tr>
<tr><td><strong>Git &amp; Làm nhóm</strong></td><td><code>clone</code>, <code>branch</code>, <code>commit</code>, <code>push</code>, giải xung đột, Merge Request</td><td>Thực hành ở WDP301 Ch. 1 &amp; 6</td><td><a href="/courses/git/learn?lessonSlug=git-0-5-bat-dau-tai-day">Git &amp; GitHub</a> (<a href="/courses/git/learn?lessonSlug=git-kd-1-kiem-tra-cai-dat">Khởi động nhóm</a>) · <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-8-bat-dau-tai-day">Agile Teamwork</a></td></tr>
<tr><td><strong>Kiểm thử &amp; Deploy</strong></td><td>Test API/unit, cấu hình biến môi trường, đưa demo lên mạng</td><td>WDP301 Ch. 5 &amp; 7</td><td><a href="/courses/testing/learn?lessonSlug=tst-0-8-bat-dau-tai-day">Testing</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-0-5-bat-dau-tai-day">Deploy VPS</a> · <a href="/courses/docker/learn?lessonSlug=dk-0-5-bat-dau-tai-day">Docker</a> · <a href="/courses/github-actions/learn?lessonSlug=ga-0-5-bat-dau-tai-day">GitHub Actions</a></td></tr>
</tbody>
</table>

<p><strong>Sau WDP301 là bước nào?</strong> Theo lộ trình chính thức ngành SE của Đại học FPT, WDP301 (kỳ 8) nối thẳng sang Đồ án tốt nghiệp <a href="/academy/courses/sep490-se-capstone-project">SEP490 (SE Capstone Project, kỳ 9)</a> và các vị trí kỹ sư Fresher/Junior; còn các bạn sinh viên tự học sớm WDP301 trên web trước kỳ 6 sẽ dùng ngay kiến thức và quy trình này làm bước đệm đi thực tập <a href="/academy/courses/ojt202-on-the-job-training">OJT202 (On-the-Job Training, kỳ 6)</a>. Nếu bạn đang tự học một mình trước khi vào kỳ, hãy kết hợp thêm khoá <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a> và mở xem cách một hệ thống thật vận hành ngoài đời trong <a href="/courses/inside-cuongthai">Bên trong cuongthai.com</a>. Đừng quên cài đủ Node.js, VS Code, MongoDB, Postman và Git theo <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-cong-cu">Bài 0.4 (Công cụ &amp; cài đặt)</a>.</p>

<h3>4. Học xong làm được gì — và những hệ thống lớn thật đang chạy stack này</h3>
<p>Nhiều bạn thắc mắc: "MERN chỉ để làm đồ án ở trường hay ra công ty thật người ta cũng trả lương cho kỹ năng này?" Nếu bạn làm WDP301 tử tế — tự tay sở hữu một lát cắt dọc, viết API và tài liệu sạch, review Merge Request cho bạn cùng nhóm và tự tin trả lời Q&amp;A — bạn thu về ba tài sản nghề nghiệp rất thật:</p>
<ol>
  <li><strong>Năng lực Fullstack Junior (hoặc FE/BE Junior hiểu đầu-cuối):</strong> Đọc được đặc tả yêu cầu, thiết kế schema và hợp đồng API, code được cả Express lẫn React, viết test tự động và truy vết lỗi từ trình duyệt tới tận câu truy vấn CSDL.</li>
  <li><strong>Sẵn sàng vào OJT (như ở FPT Software hay công ty product):</strong> Tuần đầu đi thực tập bạn sẽ không bị "sốc văn hoá kỹ thuật". Bạn đã quen nhận ticket (thẻ việc), tách nhánh từ <code>main</code>, mở Merge Request kèm bằng chứng test, đón nhận góp ý code review không tự ái và báo cáo vướng mắc sớm trong họp đứng hằng ngày (daily stand-up).</li>
  <li><strong>Hồ sơ dự án (portfolio) đáng tiền cho CV:</strong> Thay vì ghi một dòng mờ nhạt "Làm web bằng React + Node", bạn kể được rõ ràng quyết định kiến trúc, tính năng lõi "viên ngọc", cách chặn lỗi nghiệp vụ như đặt trùng lịch hay IDOR (<em>Insecure Direct Object Reference</em> — lỗi đổi ID trên request để xem/sửa trái phép dữ liệu người khác), và cách nhóm vượt qua xung đột Git.</li>
</ol>
<p><strong>Hệ thống lớn thật ngoài đời dùng React, Node.js, Express và MongoDB:</strong> Ở quy mô doanh nghiệp, ít công ty đóng khung cứng nhắc trong một chữ viết tắt duy nhất — họ ghép đúng công nghệ cho từng tầng, và cả bốn mảnh của MERN đều đang chạy ở quy mô toàn cầu:</p>
<ul>
  <li><strong>React</strong> do Meta tạo ra và dùng trực tiếp trên các giao diện web quy mô cực lớn như Facebook, Instagram Web và WhatsApp Web, cùng hàng loạt hệ thống quản trị SaaS (<a href="https://react.dev/" target="_blank" rel="noopener">react.dev</a>).</li>
  <li><strong>Node.js</strong> được dùng rộng rãi cho web server, API gateway và tầng BFF (Backend for Frontend — backend phục vụ riêng từng giao diện) ở nhiều tập đoàn công nghệ — nổi tiếng qua các bài chia sẻ kỹ thuật công khai từ PayPal (chuyển nhiều ứng dụng web sang Node.js để đội FE và BE dùng chung JavaScript), Netflix (tầng giao diện/API) và LinkedIn (dịch vụ backend cho ứng dụng di động).</li>
  <li><strong>Express</strong> (<a href="https://expressjs.com/" target="_blank" rel="noopener">expressjs.com</a>) là một trong những HTTP framework phổ biến nhất hệ sinh thái Node.js, đồng thời làm lớp nền HTTP mặc định bên dưới nhiều framework doanh nghiệp như NestJS.</li>
  <li><strong>MongoDB</strong> (<a href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">mongodb.com/docs</a>) được nhiều doanh nghiệp bán lẻ, tài chính, truyền thông và game dùng cho danh mục sản phẩm, quản lý nội dung và kho dữ liệu vận hành linh hoạt.</li>
</ul>

<div class="note-ct"><strong>Bằng chứng ngay trước mắt bạn — chính trang web cuongthai.com:</strong> Hệ thống bạn đang đọc bài lúc này chạy frontend <strong>Next.js (React)</strong> nối với backend <strong>Node.js + Express + TypeScript</strong> (kèm PostgreSQL qua Prisma, lưu tệp trên Cloudflare R2, đóng gói Docker chạy trên VPS sau nginx, quản lý bằng Git và script deploy chủ động). Chính web còn có công cụ quản lý dự án kiểu Jira tự làm tên <strong>CT Work</strong> (board, sprint, issue, review). Toàn bộ kỹ năng React + Express + quy trình Git bạn luyện trong WDP301 đi thẳng vào sản phẩm thật.</div>

<h3>5. Bản đồ 60 buổi FLM: 4 pha, 4 iteration và cách tính điểm WDP301</h3>
<p>Giáo trình FLM của WDP301 (<strong>3 tín chỉ, tổng 150 giờ = 45 giờ trên lớp qua 60 buổi offline + 105 giờ tự học</strong>) áp dụng phương pháp <em>Inquiry-based Teaching</em> (giảng viên đặt câu hỏi kiến tạo <strong>CQ</strong> để nhóm tự tìm lời giải) và <em>Project Based Training</em> (học qua làm dự án thật). Toàn bộ 60 buổi chia thành các pha lớn — <strong>INITIATION</strong> (Buổi 1–6), <strong>CONSTRUCTION</strong> (Buổi 7–42, gồm Iteration 1, 2, 3) và <strong>CLOSING</strong> (Buổi 43–60, gồm Final Iteration và bảo vệ) — trải qua tổng cộng <strong>4 iteration</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Buổi 1–6 · INITIATION</span><span class="lz-t">Lập nhóm, GitLab, OneDrive &amp; Kế hoạch Iter 1</span><span class="lz-d">Lập nhóm 4–6 người, bầu trưởng nhóm, dựng GitLab &amp; OneDrive (<code>@fpt.edu.vn</code>), làm rõ yêu cầu, lập kế hoạch Iteration 1 (Mục 0–Ch. 1 · CLO1, CLO4 · CQ1.1–2.3).</span></div>
  <div class="lz-step"><span class="lz-k">Buổi 7–18 · CONSTRUCTION (Iter 1)</span><span class="lz-t">SRS, SDS, Lát cắt dọc đầu &amp; OA1</span><span class="lz-d">Chặng đầu pha <strong>CONSTRUCTION</strong>: làm rõ SRS &amp; thiết kế SDS/MVC (B7–10), thiết kế &rarr; code &rarr; tự kiểm &rarr; tích hợp (B11–16), <strong>On-going Assessment 1 (20%)</strong> + lập kế hoạch Iter 2 (B17–18 · Ch. 1–4).</span></div>
  <div class="lz-step"><span class="lz-k">Buổi 19–42 · CONSTRUCTION (Iter 2 &amp; 3)</span><span class="lz-t">Auth, "Viên ngọc", Tích hợp &amp; OA2/OA3</span><span class="lz-d">Phần tiếp theo của pha <strong>CONSTRUCTION</strong>: Iteration 2 (B19–30, <strong>OA2 20%</strong>) và Iteration 3 (B31–42, <strong>OA3 20%</strong>) lặp nhịp xây–test–tích hợp cho bảo mật JWT, UI chung, tính năng lõi, nhật ký lỗi, tuỳ chọn app RN (Ch. 3–6).</span></div>
  <div class="lz-step"><span class="lz-k">Buổi 43–60 · CLOSING (Final Iter)</span><span class="lz-t">Final Iteration, Release &amp; Bảo vệ (40%)</span><span class="lz-d"><strong>Final Iteration</strong> (B43–52: hoàn thiện, tối ưu, triển khai, Release Document + SRS/SDS/Log), chuẩn bị thuyết trình (B53–54), ôn/review (B55–60), bảo vệ 45 phút/nhóm trước hội đồng &ge; 2 giảng viên (Ch. 7 · CLO4–5).</span></div>
</div>

<p><strong>Cơ cấu điểm chính xác (đối chiếu trực tiếp FLM sylID 12037):</strong> Nhớ rằng WDP301 <strong>KHÔNG có thi trắc nghiệm FE và KHÔNG có thi thực hành PE</strong> (nên không có Phòng thi). Mọi điểm số đến từ bốn cột điểm sau:</p>

<table>
<thead>
<tr><th>Thành phần đánh giá</th><th>Trọng số</th><th>Điều kiện cứng</th><th>Thời lượng</th><th>Giảng viên chấm những gì</th><th>Mốc LOC quy đổi / SV</th></tr>
</thead>
<tbody>
<tr><td><strong>On-going Assessment 1</strong></td><td><strong>20%</strong></td><td><code>&gt; 0</code></td><td>45 phút / nhóm*</td><td>SRS, SDS, mã nguồn, nhật ký Task/Issue, bản chạy Iter 1 + LOC quy đổi</td><td><strong>180 rated LOC</strong> để đạt tối đa phần LOC</td></tr>
<tr><td><strong>On-going Assessment 2</strong></td><td><strong>20%</strong></td><td><code>&gt; 0</code></td><td>45 phút / nhóm*</td><td>SRS, SDS cập nhật, mã nguồn, nhật ký Task/Issue, bản chạy Iter 2 + LOC</td><td><strong>180 rated LOC</strong> để đạt tối đa phần LOC</td></tr>
<tr><td><strong>On-going Assessment 3</strong></td><td><strong>20%</strong></td><td><code>&gt; 0</code></td><td>45 phút / nhóm*</td><td>SRS, SDS cập nhật, mã nguồn, nhật ký Task/Issue, bản chạy Iter 3 + LOC</td><td><strong>180 rated LOC</strong> để đạt tối đa phần LOC</td></tr>
<tr><td><strong>Final Project Presentation</strong> <em>(Thi cuối kỳ)</em></td><td><strong>40%</strong></td><td><strong>&ge; 5 / 10</strong></td><td><strong>45 phút / nhóm</strong> (&ge; 2 GV)</td><td>Toàn dự án: Release Document, SRS, SDS, mã nguồn, nhật ký Task/Issue + LOC (độ phức tạp, chất lượng, tính thực tế) + Q&amp;A cá nhân</td><td><strong>720 rated LOC</strong> tích luỹ để đạt tối đa phần LOC</td></tr>
</tbody>
</table>

<p><em>*Ghi chú thời lượng &amp; phương án:</em> Với On-going Assessment, Phương án 1 trong FLM là 45 phút/nhóm thuyết trình đánh giá (Phương án 2 chỉ áp dụng cho lớp Constructivism theo đề xuất của giảng viên). Với Final Project Presentation, hướng dẫn chấm FLM ghi rõ <strong>mỗi nhóm có 45 phút thuyết trình</strong> trước hội đồng tối thiểu 2 giảng viên (đính chính nhẹ: <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-thang-diem">Bài 0.2</a> cũ từng ghi "45&#39;/người" do cột tắt "45&#39;/each" — bạn hãy luôn chuẩn bị kịch bản cho <strong>45 phút mỗi nhóm</strong>).</p>

<div class="callout danger"><strong>Ba điều kiện BẮT BUỘC để được vào Thuyết trình cuối kỳ (vi phạm 1 điều kiện = không được bảo vệ):</strong>
<ol>
  <li><strong>Điểm danh &ge; 80%</strong> số buổi học.</li>
  <li><strong>Trung bình 3 lần On-going Assessment &ge; 5,0 / 10</strong>.</li>
  <li><strong>Không gian lận</strong> trong suốt quá trình làm đồ án (không chép kho mã cũ, không nhờ người ngoài code hộ, không khai khống đóng góp).</li>
</ol>
<p>Và để <strong>qua môn WDP301</strong> trên thang 10, bạn phải đạt <strong>ĐỒNG THỜI</strong> tất cả điều kiện hoàn thành theo FLM: mỗi lần On-going Assessment đều <strong>&gt; 0</strong> (ví dụ điểm <code>[0, 8, 8]</code> có TB 5,33 &ge; 5 vẫn được vào Final nhưng vẫn trượt môn do OA1 = 0), Final Project Presentation <strong>&ge; 5,0</strong> VÀ điểm tổng kết <strong>&ge; 5,0</strong>.</p>
</div>

<p><strong>Sự thật về mốc 180 / 720 LOC quy đổi (rated LOC):</strong> Đừng bao giờ hiểu nhầm là giảng viên chạy lệnh đếm số dòng thô (<code>wc -l</code>) rồi bạn đi nhân bản file hay viết mấy trăm dòng CSS thừa cho đủ 720 dòng! Theo FLM, <strong>LOC quy đổi</strong> được giảng viên đánh giá dựa trên <strong>độ phức tạp (complexity)</strong>, <strong>chất lượng (quality)</strong> và (ở buổi cuối) <strong>tính thực tế (practicality)</strong> của các màn hình/chức năng bạn thật sự làm và giải thích được. Vì sao mốc cuối kỳ là <strong>720 rated LOC</strong> chứ không phải <code>3 &times; 180 = 540</code>? Bởi ba vòng ở pha <code>CONSTRUCTION</code> (OA1–OA3) cộng lại là <code>3 &times; 180 = 540</code> LOC, còn <strong>Final Iteration</strong> ở pha <code>CLOSING</code> (Buổi 43–52) tiếp tục phát triển, tích hợp và hoàn thiện thêm khối lượng thứ tư (180 LOC nữa), đưa tổng tích luỹ cả kỳ lên <code>4 &times; 180 = 720</code> rated LOC. Vì bảng hệ số quy đổi cụ thể (màn đơn giản/trung bình/phức tạp ứng với bao nhiêu LOC) nằm trong bộ <em>Guides &amp; Templates</em> nội bộ của FU, <strong>hãy hỏi giảng viên bảng quy đổi LOC của lớp ngay Buổi 1–2</strong> (cách lập kế hoạch task quanh mốc LOC học chi tiết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>).</p>

<p>Hãy chạy thật một chương trình Node.js (<code>01-kiem-tra-dieu-kien-wdp301.mjs</code>) mô phỏng đúng luật chấm điểm &amp; cổng chặn của FLM trên 5 tình huống sinh viên để phân biệt rõ cổng vào Final và điều kiện hoàn thành qua môn:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-kiem-tra-dieu-kien-wdp301.mjs</span>
<span class="tok-comment">// Mô phỏng luật tính điểm &amp; điều kiện qua môn WDP301 theo FLM (sylID 12037)</span>
<span class="tok-comment">// Lưu ý: chỉ dùng cho mục đích hiểu quy tắc FLM (3 On-going x 20% + Final 40%).</span>

function evaluateWdp301(student) {
  const { name, attendancePct, ongoing, finalScore, ratedLoc, noCheating } = student;
  const gateReasons = [];

  <span class="tok-comment">// 1. Kiểm tra 3 điều kiện được vào Final Project Presentation theo FLM</span>
  const avgOngoing = ongoing.reduce((sum, s) =&gt; sum + s, 0) / ongoing.length;

  if (attendancePct &lt; 80) gateReasons.push(&#96;Điểm danh &#36;{attendancePct}% &lt; 80%&#96;);
  if (avgOngoing &lt; 5) gateReasons.push(&#96;TB On-going &#36;{avgOngoing.toFixed(2)} &lt; 5.0&#96;);
  if (!noCheating) gateReasons.push('Vi phạm quy chế gian lận');

  const eligibleForFinal = gateReasons.length === 0;

  <span class="tok-comment">// 2. Tính điểm tổng kết thang 10 &amp; kiểm tra điều kiện hoàn thành (qua môn)</span>
  const allOngoingPositive = ongoing.every((s) =&gt; s &gt; 0);
  const weightedOngoing = ongoing.reduce((sum, s) =&gt; sum + s * 0.2, 0);
  const total = eligibleForFinal ? weightedOngoing + finalScore * 0.4 : weightedOngoing;

  const reasons = [...gateReasons];
  if (!allOngoingPositive) reasons.push('Có On-going Assessment bằng 0');
  if (eligibleForFinal &amp;&amp; finalScore &lt; 5) {
    reasons.push(&#96;Final Presentation &#36;{finalScore.toFixed(1)} &lt; 5.0&#96;);
  }
  if (eligibleForFinal &amp;&amp; total &lt; 5) {
    reasons.push(&#96;Tổng điểm &#36;{total.toFixed(2)} &lt; 5.0&#96;);
  }

  const passed = eligibleForFinal &amp;&amp; allOngoingPositive &amp;&amp; finalScore &gt;= 5 &amp;&amp; total &gt;= 5;
  const locStatus = ratedLoc &gt;= 720 ? 'Đạt mốc LOC tối đa (720)' : &#96;LOC quy đổi &#36;{ratedLoc}/720&#96;;

  return {
    name,
    avgOngoing: avgOngoing.toFixed(2),
    eligibleForFinal,
    total: total.toFixed(2),
    passed,
    locStatus,
    note: reasons.length ? reasons.join('; ') : 'Đủ điều kiện qua môn',
  };
}

const cases = [
  { name: 'An (đều đặn)', attendancePct: 92, ongoing: [8.0, 8.5, 8.5], finalScore: 8.0, ratedLoc: 720, noCheating: true },
  { name: 'Bình (vắng nhiều)', attendancePct: 78, ongoing: [8.0, 8.0, 8.0], finalScore: 8.0, ratedLoc: 720, noCheating: true },
  { name: 'Chi (TB On-going thấp)', attendancePct: 90, ongoing: [4.5, 5.0, 5.0], finalScore: 7.5, ratedLoc: 540, noCheating: true },
  { name: 'Dũng (rớt thuyết trình cuối)', attendancePct: 85, ongoing: [8.5, 8.5, 8.5], finalScore: 4.5, ratedLoc: 600, noCheating: true },
  { name: 'Em (bỏ 1 lần On-going)', attendancePct: 90, ongoing: [0, 8.0, 8.0], finalScore: 7.5, ratedLoc: 540, noCheating: true },
];

for (const c of cases) {
  const r = evaluateWdp301(c);
  console.log(
    &#96;&#36;{r.name} =&gt; TB On-going: &#36;{r.avgOngoing} | Vào Final: &#36;{r.eligibleForFinal ? 'CÓ' : 'KHÔNG'} | Tổng: &#36;{r.total} | Kết quả: &#36;{r.passed ? 'QUA MÔN' : 'TRƯỢT'} | &#36;{r.locStatus} | &#36;{r.note}&#96;
  );
}</code></pre>
<div class="out">An (đều đặn) =&gt; TB On-going: 8.33 | Vào Final: CÓ | Tổng: 8.20 | Kết quả: QUA MÔN | Đạt mốc LOC tối đa (720) | Đủ điều kiện qua môn
Bình (vắng nhiều) =&gt; TB On-going: 8.00 | Vào Final: KHÔNG | Tổng: 4.80 | Kết quả: TRƯỢT | Đạt mốc LOC tối đa (720) | Điểm danh 78% &lt; 80%
Chi (TB On-going thấp) =&gt; TB On-going: 4.83 | Vào Final: KHÔNG | Tổng: 2.90 | Kết quả: TRƯỢT | LOC quy đổi 540/720 | TB On-going 4.83 &lt; 5.0
Dũng (rớt thuyết trình cuối) =&gt; TB On-going: 8.50 | Vào Final: CÓ | Tổng: 6.90 | Kết quả: TRƯỢT | LOC quy đổi 600/720 | Final Presentation 4.5 &lt; 5.0
Em (bỏ 1 lần On-going) =&gt; TB On-going: 5.33 | Vào Final: CÓ | Tổng: 6.20 | Kết quả: TRƯỢT | LOC quy đổi 540/720 | Có On-going Assessment bằng 0</div>

<p>Hãy nhìn kỹ hai dòng cuối: <code>Dũng</code> có điểm trung bình On-going tới 8,50 và điểm tổng cộng tận <strong>6,90</strong> nhưng kết quả vẫn là <strong>TRƯỢT</strong> vì Final Presentation bị <code>4,5 &lt; 5,0</code>; còn <code>Em</code> có điểm <code>[0, 8.0, 8.0]</code> (TB On-going 5,33 &ge; 5 và điểm tổng <strong>6,20</strong>) nên vẫn vào được Final, nhưng cuối cùng vẫn <strong>TRƯỢT</strong> vì dính đầu điểm On-going 1 bằng <code>0</code>! Và ở dòng hai (<code>Bình</code>), cả ba lần On-going đều 8,0 nhưng vẫn trượt vì điểm danh tụt xuống 78%. Nhìn con số chạy ra như vậy sẽ giúp bạn nhớ mãi không quên.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng điểm On-going cao là "gánh" được buổi thuyết trình cuối, hoặc độn dòng code thô để đuổi mốc 720 LOC.</strong> Final Presentation có ngưỡng liệt độc lập <strong>&ge; 5,0</strong> và hỏi xoáy trực tiếp vào phần code cá nhân. Trong khi đó, code rườm rà sao chép chỉ làm giảm điểm chất lượng chứ không tăng LOC quy đổi. Hãy xây ít nhưng sắc, sạch kiến trúc và hiểu từng dòng mình viết.</p></div>

<h3>6. Thấy tận mắt một lát cắt dọc MERN và lịch sử Git nhóm sạch ngay từ Ngày 0</h3>
<p>Trước khi bước vào Chương 1, ta hãy biến hai khái niệm hay bị nói trừu tượng thành thứ chạy ra kết quả thật ngay lập tức: (1) một <strong>lát cắt dọc mỏng (vertical slice)</strong> có tính năng lõi "viên ngọc", và (2) một <strong>lịch sử Git nhóm sạch</strong> trông ra sao.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Client (React / RN)</span><span class="lz-v">Một màn hình (vd form Đặt lịch khám) gửi JSON lên <code>/api/v1/appointments</code> và hiển thị rõ cả thành công lẫn lỗi <code>409</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · Express 5 API</span><span class="lz-v">Route + kiểm tra đầu vào + luật nghiệp vụ "viên ngọc" (chặn đặt trùng cùng bác sĩ và cùng khung giờ).</span></div>
  <div class="lz-layer"><span class="lz-k">3 · Tầng dữ liệu (MongoDB / Map)</span><span class="lz-v">Lưu thực thể và giữ tính duy nhất; ở bước khởi đầu có thể dựng bằng <code>Map</code> bộ nhớ trước khi lắp Mongoose thật.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Tự kiểm &amp; GitLab MR</span><span class="lz-v">Test tự động phủ cả đường đẹp (<code>201</code>) lẫn đường buồn (<code>409</code>), hợp nhất qua nhánh tính năng đã được review.</span></div>
</div>

<p>Dưới đây là lát cắt backend Express 5 tối giản (<code>app.mjs</code>) cho đề tài mẫu xuyên suốt các bài ví dụ của khoá: <strong>Đặt lịch khám phòng khám (Clinic Appointment Booking)</strong> — Đề tài số 1 trong Bài 0.5. Hãy chú ý cách tách <code>createApp()</code> khỏi <code>app.listen()</code>: nhờ đó nền tảng gọi thử toàn bộ API ngay trong tiến trình mà không cần mở cổng. Còn khi chép về máy cá nhân, bạn chỉ cần chạy <code>npm init -y &amp;&amp; npm i express</code>, thêm tệp <code>server.mjs</code> gọi <code>createApp().listen(3000)</code> (chọn cổng <code>3000</code> thay vì <code>5000</code> để tránh đụng AirPlay Receiver trên macOS) rồi gửi thử bằng Postman hoặc <code>curl</code> là nhận về kết quả JSON giống hệt:</p>
<pre><code class="language-javascript"><span class="tok-comment">// app.mjs — Lát cắt dọc đầu tiên của đề tài mẫu "Đặt lịch khám phòng khám" (Express 5)</span>
<span class="tok-comment">// Dữ liệu lưu trên Map bộ nhớ để chạy thử ngay mà không cần máy chủ MongoDB.</span>
import express from 'express';

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  const appointments = new Map();
  let nextId = 1;

  app.get('/api/v1/health', (_req, res) =&gt; {
    res.json({ success: true, data: { service: 'clinic-api', status: 'ok' } });
  });

  app.get('/api/v1/appointments', (_req, res) =&gt; {
    res.json({ success: true, data: [...appointments.values()] });
  });

  app.post('/api/v1/appointments', (req, res) =&gt; {
    const { patientName, doctorId, slotId } = req.body ?? {};
    if (!patientName || !doctorId || !slotId) {
      return res.status(422).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Thiếu patientName, doctorId hoặc slotId' },
      });
    }

    <span class="tok-comment">// Luật "viên ngọc": một bác sĩ không thể có 2 lịch đang hoạt động ở cùng khung giờ</span>
    const conflict = [...appointments.values()].find(
      (a) =&gt; a.doctorId === doctorId &amp;&amp; a.slotId === slotId &amp;&amp; a.status !== 'CANCELLED'
    );
    if (conflict) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'SLOT_ALREADY_BOOKED',
          message: 'Khung giờ này của bác sĩ đã có bệnh nhân đặt trước',
        },
      });
    }

    const item = {
      id: &#96;apt-&#36;{nextId++}&#96;,
      patientName,
      doctorId,
      slotId,
      status: 'PENDING',
    };
    appointments.set(item.id, item);
    return res.status(201).json({ success: true, data: item });
  });

  return app;
}</code></pre>

<p>Giờ ta chạy thử cả đường đẹp (đặt lịch lần đầu &rarr; <code>201 Created</code>) và đường buồn (bệnh nhân thứ hai đặt trùng bác sĩ &amp; khung giờ &rarr; <code>409 Conflict</code>) bằng hàm gọi thử nội bộ của nền tảng khoá học (<code>../../cong-cu/goi-app.mjs</code>). Lưu ý rằng <code>cong-cu/goi-app.mjs</code> là tiện ích chỉ có trong môi trường kiểm bài để chạy Express mà không mở cổng mạng; trên máy cá nhân bạn không import tệp này, hãy chạy <code>npm init -y &amp;&amp; npm i express</code>, thêm <code>createApp().listen(3000)</code> rồi gọi lại đúng các route dưới đây bằng <code>curl</code> hoặc Postman:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-lat-cat-doc-mern.mjs — Gọi thử lát cắt dọc Express 5 trong tiến trình (không mở cổng)</span>
import { goi } from '../../cong-cu/goi-app.mjs';
import { createApp } from './app.mjs';

const app = createApp();

<span class="tok-comment">// 1. Kiểm tra dịch vụ sống</span>
const health = await goi(app, { method: 'GET', url: '/api/v1/health' });
console.log('1) GET /api/v1/health =&gt;', health.status, JSON.stringify(health.body));

<span class="tok-comment">// 2. Đặt lịch hợp lệ (happy path)</span>
const first = await goi(app, {
  method: 'POST',
  url: '/api/v1/appointments',
  body: { patientName: 'Nguyen Van An', doctorId: 'doc-12', slotId: '2026-12-10T09:00' },
});
console.log('2) POST booking #1 =&gt;', first.status, JSON.stringify(first.body));

<span class="tok-comment">// 3. Đặt trùng đúng khung giờ (sad path — luật "viên ngọc" phải chặn 409)</span>
const dup = await goi(app, {
  method: 'POST',
  url: '/api/v1/appointments',
  body: { patientName: 'Tran Thi Binh', doctorId: 'doc-12', slotId: '2026-12-10T09:00' },
});
console.log('3) POST duplicate slot =&gt;', dup.status, JSON.stringify(dup.body));

<span class="tok-comment">// 4. Đọc lại danh sách lịch hiện có</span>
const list = await goi(app, { method: 'GET', url: '/api/v1/appointments' });
console.log('4) GET /api/v1/appointments =&gt;', list.status, 'count=' + list.body.data.length);</code></pre>
<div class="out">1) GET /api/v1/health =&gt; 200 {"success":true,"data":{"service":"clinic-api","status":"ok"}}
2) POST booking #1 =&gt; 201 {"success":true,"data":{"id":"apt-1","patientName":"Nguyen Van An","doctorId":"doc-12","slotId":"2026-12-10T09:00","status":"PENDING"}}
3) POST duplicate slot =&gt; 409 {"success":false,"error":{"code":"SLOT_ALREADY_BOOKED","message":"Khung giờ này của bác sĩ đã có bệnh nhân đặt trước"}}
4) GET /api/v1/appointments =&gt; 200 count=1</div>

<p>Còn đây là nửa còn lại giúp nhóm bạn ghi điểm mạnh: <strong>lịch sử Git nhóm sạch sẽ</strong>. Script <code>03-khoi-tao-repo-nhom.sh</code> dưới đây chạy lệnh Git thật trong một kho tạm, nơi ba thành viên (<code>Dev A</code>, <code>Dev B</code>, <code>Dev C</code>) khởi tạo repo với <code>.gitignore</code>, tách nhánh tính năng song song theo mã issue (<code>feat/1-booking-api</code> và <code>feat/2-booking-ui</code>), rồi hợp nhất gọn gàng vào <code>main</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 03-khoi-tao-repo-nhom.sh — Các lệnh chính mô phỏng kho Git sạch của nhóm WDP301</span>
mkdir repo-demo &amp;&amp; cd repo-demo
git -c init.defaultBranch=main init -q
printf "# Clinic Booking WDP301&#92;n" &gt; README.md
printf "node_modules/&#92;n.env&#92;n" &gt; .gitignore
git add README.md .gitignore
git -c user.name="Dev A" -c user.email=dev.a@example.com commit -q -m "chore: init monorepo with README and .gitignore"

<span class="tok-comment"># Dev B làm issue #1 (backend API) trên nhánh tính năng riêng</span>
git checkout -q -b feat/1-booking-api
mkdir -p server &amp;&amp; printf "// POST /api/v1/appointments&#92;n" &gt; server/appointments.mjs
git add server/appointments.mjs
git -c user.name="Dev B" -c user.email=dev.b@example.com commit -q -m "feat(api): add appointment booking route (#1)"

<span class="tok-comment"># Dev C làm song song issue #2 (frontend UI) tách từ main</span>
git checkout -q main &amp;&amp; git checkout -q -b feat/2-booking-ui
mkdir -p client &amp;&amp; printf "// BookingForm component&#92;n" &gt; client/BookingForm.jsx
git add client/BookingForm.jsx
git -c user.name="Dev C" -c user.email=dev.c@example.com commit -q -m "feat(ui): add appointment booking form (#2)"

<span class="tok-comment"># Hợp nhất từng nhánh đã review vào main (--no-ff giữ rõ dấu vết Merge Request)</span>
git checkout -q main
git -c user.name="Dev A" -c user.email=dev.a@example.com merge -q --no-ff feat/1-booking-api -m "Merge branch 'feat/1-booking-api' into 'main'"
git -c user.name="Dev A" -c user.email=dev.a@example.com merge -q --no-ff feat/2-booking-ui -m "Merge branch 'feat/2-booking-ui' into 'main'"

git log --graph --oneline --decorate
git shortlog -sn --no-merges</code></pre>
<div class="out">=== Lich su nhanh cua nhom (git log --graph) ===
*   e970e6c (HEAD -&gt; main) Merge branch 'feat/2-booking-ui' into 'main'
|&#92;  
| * b067d67 (feat/2-booking-ui) feat(ui): add appointment booking form (#2)
* |   c237410 Merge branch 'feat/1-booking-api' into 'main'
|&#92; &#92;  
| |/  
|/|   
| * 5aaf596 (feat/1-booking-api) feat(api): add appointment booking route (#1)
|/  
* 652d9d9 chore: init monorepo with README and .gitignore

=== Dong gop theo thanh vien (git shortlog -sn --no-merges) ===
     1	Dev A
     1	Dev B
     1	Dev C</div>

<p>Khi giảng viên mở kho GitLab thấy đồ thị nhánh như trên ở Iteration 1, hai điều đập vào mắt ngay lập tức: mỗi commit đều gắn rõ mã issue, và mọi thành viên đều có đóng góp thật chứ không phải một cú <code>final_v3_fix</code> khổng lồ do một người đẩy lên lúc 3 giờ sáng. Lưu ý các cờ trong lệnh <code>git shortlog -sn --no-merges</code>: <code>-s</code> chỉ in tổng số commit của mỗi người, <code>-n</code> xếp giảm dần từ nhiều đến ít, còn <code>--no-merges</code> bỏ qua các commit gộp nhánh để đếm đúng số commit thực chất của từng thành viên mà không đếm trùng các lần merge.</p>

<p><strong>Góc kẻ xấu &amp; rủi ro chết người ngay từ Ngày 1:</strong> Dù là đồ án sinh viên, hai sai lầm ngay tuần đầu gây hậu quả rất thật:</p>
<ul>
  <li><strong>Lỡ commit tệp <code>.env</code> chứa bí mật lên GitLab:</strong> Các bot quét tự động rà kho công khai liên tục để nhặt chuỗi <code>MONGODB_URI</code>, <code>JWT_SECRET</code> hay mật khẩu email. Một khi bí mật đã lọt vào commit và bị đẩy lên remote, việc xoá tệp <code>.env</code> ở commit kế tiếp <em>không hề xoá được nó</em> — nó vẫn nằm nguyên trong lịch sử Git. <strong>Cách phòng:</strong> đưa <code>.env</code> vào <code>.gitignore</code> ngay commit đầu tiên, chỉ commit tệp mẫu <code>.env.example</code> không chứa mật khẩu thật; nếu lỡ lộ thì phải đổi (rotate) toàn bộ khoá ngay lập tức và dọn lịch sử (xem <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Khoá Git Bài 8.3</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">WDP301 Bài 3.2</a>).</li>
  <li><strong>Cái bẫy "thành viên biến mất" và gian lận học thuật:</strong> Để một người gánh hết code — hoặc kéo repo kỳ trước trên mạng về đổi tên — tưởng là cách chữa cháy khi sát hạn, nhưng sẽ vỡ trận ngay khi giảng viên kiểm tra <code>git shortlog</code> và yêu cầu từng người sửa trực tiếp một dòng code của mình trong buổi Q&amp;A. Vi phạm điều kiện "không gian lận" đồng nghĩa mất quyền vào thuyết trình cuối.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đẩy cả <code>.env</code> và <code>node_modules/</code> ngay commit đầu tiên, hoặc cho cả 5 người push thẳng lên <code>main</code>.</strong> Đẩy <code>node_modules/</code> nhồi hàng chục nghìn tệp rác vào kho và làm hỏng thư viện biên dịch khác hệ điều hành; đẩy <code>.env</code> làm lộ mật khẩu MongoDB Atlas; push thẳng lên <code>main</code> khiến một commit lỗi làm cả nhóm dừng việc. Hãy thiết lập <code>.gitignore</code> và khoá bảo vệ nhánh <code>main</code> ngay Buổi 3–4 (hướng dẫn từng bước ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>).</p></div>

<h3>7. Vai trò trong nhóm 4–6 người — và bảng phân vai khi tự học một mình</h3>
<p>Ở công ty lớn, sáu vai trò dưới đây có thể do sáu người chuyên trách. Trong một nhóm WDP301 từ 4–6 sinh viên, các bạn kiêm nhiệm linh hoạt — <strong>nhưng phải giữ một nguyên tắc vàng:</strong> <em>vai trò quản lý/tài liệu KHÔNG bao giờ thay thế phần lập trình</em>. Dù là Trưởng nhóm, BA hay người lo tài liệu, mỗi bạn vẫn phải sở hữu một lát cắt dọc code thật để đủ mốc 180/720 LOC quy đổi và bảo vệ được phần Q&amp;A cá nhân.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trưởng nhóm (Team Leader / PM)</div><div class="lz-nsub">Lập kế hoạch iteration, giữ GitLab Milestone &amp; Board sạch, điều phối họp đứng, báo giảng viên sớm khi có rủi ro.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phân tích nghiệp vụ (BA)</div><div class="lz-nsub">Đặt câu hỏi làm rõ với giảng viên ("khách hàng"), viết user story, use case, luật nghiệp vụ (BR-xx) và chủ trì SRS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dev Backend &amp; Frontend / Mobile</div><div class="lz-nsub">Dựng khung kiến trúc chung + sở hữu từng lát cắt dọc (schema &rarr; Express API &rarr; màn hình React / RN).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tester (QA) &amp; Người lo tài liệu/phát hành</div><div class="lz-nsub">Chạy test case &amp; đường buồn, mở bug issue rõ bước tái hiện, giữ OneDrive SDS &amp; Release Document khớp code.</div></div></div>
</div>

<table>
<thead>
<tr><th>Vai trò</th><th>Trách nhiệm cốt lõi</th><th>Hồ sơ chấm điểm phụ trách</th><th>Nghĩa vụ code cá nhân bắt buộc</th></tr>
</thead>
<tbody>
<tr><td><strong>Trưởng nhóm (PM)</strong></td><td>Dựng GitLab/OneDrive, chia issue, điều phối họp đứng 10 phút, theo dõi tiến độ &amp; rủi ro</td><td>Kế hoạch Iteration, GitLab Milestone &amp; Board, biên bản họp</td><td>Sở hữu &ge; 1 lát cắt dọc (vd Auth + Quản lý bác sĩ)</td></tr>
<tr><td><strong>Phân tích nghiệp vụ (BA)</strong></td><td>Chuẩn bị câu hỏi làm rõ yêu cầu, chốt actor, luồng màn hình, tiêu chí chấp nhận</td><td>SRS (Use Case, luật BR-xx, ma trận truy vết)</td><td>Sở hữu &ge; 1 lát cắt dọc (thường gắn tính năng "viên ngọc")</td></tr>
<tr><td><strong>Lập trình viên BE</strong></td><td>Thiết kế collection MongoDB, chốt hợp đồng REST API, middleware &amp; service</td><td>SDS (thiết kế CSDL + hợp đồng API), thư mục <code>/server</code></td><td>Sở hữu lát cắt API/DB chính và review MR backend của nhóm</td></tr>
<tr><td><strong>Lập trình viên FE / Mobile</strong></td><td>Dựng theme React (React-Bootstrap), component dùng chung, routing, API client &amp; state</td><td>Các màn hình UI, component chung, app React Native (nếu có)</td><td>Sở hữu lát cắt màn hình chính + nối API đủ loading/error</td></tr>
<tr><td><strong>Kiểm thử viên (Tester / QA)</strong></td><td>Viết test case từ SRS, bấm thử ca biên &amp; đường buồn, mở bug issue trên GitLab</td><td>Bảng test case, GitLab Bug Log, bộ test API/unit tự động</td><td>Sở hữu &ge; 1 lát cắt chức năng + bộ test tự động</td></tr>
<tr><td><strong>Người lo tài liệu &amp; phát hành</strong></td><td>Giữ cây thư mục &amp; phiên bản trên OneDrive, tổng hợp SDS, viết Release Document &amp; dữ liệu mẫu demo</td><td>Thư mục OneDrive, Release Document, checklist trước demo</td><td>Sở hữu &ge; 1 lát cắt dọc (vd trang Admin / thống kê)</td></tr>
</tbody>
</table>

<p><strong>Còn nếu bạn đang TỰ HỌC MỘT MÌNH ngay lúc này thì sao?</strong> Đừng bỏ qua quy trình nhóm chỉ vì quanh bạn chưa có đồng đội — thay vào đó, hãy <strong>đổi mũ theo từng ngày trong tuần</strong> để cả 5–6 thói quen đi làm ăn sâu thành phản xạ (bạn có thể kết hợp thêm khoá <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>):</p>

<table>
<thead>
<tr><th>Ngày (Chế độ tự học)</th><th>Chiếc mũ bạn đội</th><th>Việc cụ thể làm trên repo WDP301 của riêng bạn</th></tr>
</thead>
<tbody>
<tr><td><strong>Thứ Hai</strong></td><td>PM + BA</td><td>Chọn 2–3 user story nhỏ cho tuần, mở GitLab issue đánh số có tiêu chí chấp nhận, gắn vào Milestone hiện tại.</td></tr>
<tr><td><strong>Thứ Ba – Thứ Tư</strong></td><td>Dev BE + FE</td><td>Tách nhánh <code>feat/&lt;so-issue&gt;-...</code>, làm trọn 1 lát cắt dọc (Express endpoint + Mongoose model + màn hình React), commit gắn mã <code>#issue</code>.</td></tr>
<tr><td><strong>Thứ Năm</strong></td><td>Code Reviewer</td><td>Mở Merge Request thật trên GitLab, nghỉ ít nhất 2 tiếng rồi tự đọc lại từng dòng diff (soát validate, bảo mật, đặt tên, không sót <code>console.log</code> hay bí mật) rồi mới bấm merge.</td></tr>
<tr><td><strong>Thứ Sáu</strong></td><td>Tester (QA)</td><td>Tự đóng vai người dùng khó tính để làm vỡ app (để trống ô, sai vai trò, đặt trùng lịch, gửi ID sai); mở ít nhất 2 bug issue thật rồi sửa trên nhánh <code>fix/...</code>.</td></tr>
<tr><td><strong>Thứ Bảy</strong></td><td>Doc &amp; Release Lead</td><td>Cập nhật SRS/SDS/README khớp với phần đã code, gắn tag kết thúc chặng, và tự quay video màn hình 3 phút thuyết trình giải thích kiến trúc thành tiếng.</td></tr>
</tbody>
</table>

<h3>8. Dự án xuyên suốt khoá học: 6 đề tài gợi ý + ô tự chọn</h3>
<p>Đọc về SRS, SDS, hợp đồng API, JWT, GitLab MR hay Release Document mà không áp vào một hệ thống cụ thể thì chỉ một tuần là quên sạch. Vì vậy, cuối mỗi chương từ Chương 1 đến Chương 7 đều có bài <strong>Lab + &#128736; Mốc dự án</strong> để bạn tạo ra đúng sản phẩm nộp được cho <strong>MỘT đề tài xuyên suốt</strong> bạn chọn ngay hôm nay.</p>
<p>Dựa trên ngân hàng 12 đề tài ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-ngan-hang-de-tai">Bài 0.5</a>, dưới đây là <strong>6 đề tài MERN đã được phân tích sâu, vừa sức 1 kỳ và giàu đất bảo vệ</strong> (kèm ô tự chọn thứ 7). Đề tài số 1 — <strong>Đặt lịch khám phòng khám</strong> — là đề tài mẫu chạy xuyên suốt các ví dụ mã trong Chương 1–7, nên bạn có thể chọn đề tài #2–#6 để tự luyện mà vẫn đối chiếu được từng mẫu thiết kế:</p>

<table>
<thead>
<tr><th>#</th><th>Đề tài xuyên suốt</th><th>Actors (vai trò)</th><th>"Viên ngọc" — logic lõi (không chỉ CRUD)</th><th>Collection MongoDB chính</th><th>Góc mở rộng React Native</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Đặt lịch khám phòng khám</strong> <em>(Đề tài mẫu của khoá)</em></td><td>Khách, Bệnh nhân, Bác sĩ, Admin</td><td>Không bao giờ đặt trùng khung giờ bác sĩ (partial unique index theo trạng thái hiệu lực <code>status: { $in: ['PENDING', 'CONFIRMED'] }</code>) + chuyển trạng thái an toàn</td><td><code>users</code>, <code>doctors</code>, <code>schedules</code>, <code>appointments</code></td><td>App bệnh nhân đặt lịch &amp; xem nhắc lịch khám</td></tr>
<tr><td><strong>2</strong></td><td><strong>Hệ thống bán vé sự kiện</strong></td><td>Khách, Người mua vé, Ban tổ chức, Admin</td><td>Giữ ghế/vé tạm thời + trừ tồn vé nguyên tử, tuyệt đối không bán vượt số chỗ</td><td><code>users</code>, <code>events</code>, <code>ticketTypes</code>, <code>orders</code></td><td>App Ban tổ chức quét mã QR check-in tại cổng</td></tr>
<tr><td><strong>3</strong></td><td><strong>Đặt phòng homestay</strong></td><td>Khách, Người thuê, Chủ nhà, Admin</td><td>Chống đặt chồng khoảng ngày (<code>checkIn &lt; existing.checkOut &amp;&amp; checkOut &gt; existing.checkIn</code>) + giá cuối tuần</td><td><code>users</code>, <code>listings</code>, <code>bookings</code>, <code>reviews</code></td><td>App chủ nhà duyệt yêu cầu &amp; xem khách nhận phòng hôm nay</td></tr>
<tr><td><strong>4</strong></td><td><strong>Helpdesk / Ticketing nội bộ</strong></td><td>Người báo lỗi, Nhân viên hỗ trợ, Trưởng ca, Admin</td><td>Máy trạng thái chặt (<code>NEW &rarr; ASSIGNED &rarr; IN_PROGRESS &rarr; RESOLVED &rarr; CLOSED</code>) + theo dõi hạn xử lý SLA (<em>Service Level Agreement</em> — cam kết thời gian phản hồi/xử lý tối đa) &amp; lịch sử chuyển</td><td><code>users</code>, <code>tickets</code>, <code>comments</code>, <code>slaPolicies</code></td><td>App nhận thông báo ticket khẩn &amp; phản hồi nhanh</td></tr>
<tr><td><strong>5</strong></td><td><strong>Cửa hàng TMĐT quy mô nhỏ</strong></td><td>Khách, Người mua, Nhân viên kho, Admin</td><td>Giỏ hàng &rarr; chốt đơn &rarr; trừ tồn kho nguyên tử (không để kho âm) + huỷ đơn tự hoàn kho</td><td><code>users</code>, <code>products</code>, <code>carts</code>, <code>orders</code></td><td>App mua hàng &amp; theo dõi trạng thái giao đơn</td></tr>
<tr><td><strong>6</strong></td><td><strong>Nền tảng e-learning &amp; thi nhỏ</strong></td><td>Khách, Học viên, Giảng viên, Admin</td><td>Chấm quiz hoàn toàn phía server, giới hạn số lần làm &amp; đếm giờ phía server (client không sửa được điểm)</td><td><code>users</code>, <code>courses</code>, <code>quizzes</code>, <code>submissions</code></td><td>App ôn luyện nhanh &amp; xem tiến độ bài học</td></tr>
</tbody>
</table>

<p><strong>Lựa chọn thứ 7 — Ô tự chọn (tự đề xuất, gửi giảng viên / AI duyệt):</strong> Bạn muốn làm ý tưởng riêng (ví dụ: Đặt lớp phòng gym, Mượn thiết bị phòng lab trường, Quản lý quỹ nhóm)? Hãy cho ý tưởng qua đủ <strong>6 phép thử</strong> ở Bài 0.5 trước khi chốt: (1) có 2–4 actor phân quyền khác nhau rõ ràng; (2) có ít nhất một luật "viên ngọc" thật ngoài CRUD; (3) gọn trong 3–5 collection MongoDB chính; (4) vừa sức ship trong 3 iteration xây dựng + 1 iteration đóng; (5) chia được thành các lát cắt dọc để ai cũng có code bảo vệ Q&amp;A cá nhân; (6) demo trọn đường đẹp + đường buồn trong 10 phút.</p>

<p><strong>Mẫu phiếu đăng ký nộp được ngay (chép sang OneDrive <code>00-Initiation/project-charter.md</code> hoặc <code>README.md</code> GitLab):</strong> Dưới đây là trọn bộ mẫu Markdown điền sẵn cho nhóm mẫu Đặt lịch khám — bạn chỉ cần sao chép trực tiếp rồi thay bằng thông tin đề tài của nhóm mình:</p>
<pre><code class="language-text"># Phiếu Đăng Ký Đề Tài &amp; Phân Vai — WDP301 (Iteration 0)

&gt; Chép mẫu này sang OneDrive (&#96;00-Initiation/project-charter.md&#96;) hoặc &#96;README.md&#96; trên GitLab nhóm, điền thông tin và nhờ giảng viên duyệt trong Buổi 1–4.

## 1. Thông tin chung
- **Lớp / Nhóm:** SE18xx — Nhóm 03 (hoặc: Tự học cá nhân — Solo Mode)
- **Tên đề tài:** Hệ thống Đặt lịch khám Phòng khám Đa khoa (Clinic Appointment Booking)
- **Kho mã nguồn (GitLab &#96;@fpt.edu.vn&#96;):** &#96;https://gitlab.com/wdp301-g03/clinic-booking&#96;
- **Thư mục tài liệu (OneDrive):** &#96;WDP301_G03_Documents/&#96;
- **Stack công nghệ:** MongoDB (Mongoose) · Express 5 · React (Vite + React-Bootstrap) · Node.js 22 LTS (+ tuỳ chọn React Native ở Iteration 3)

## 2. Actors (Tác nhân) &amp; Giá trị cốt lõi
- **Guest (Khách vãng lai):** Xem danh sách chuyên khoa, bác sĩ, khung giờ trống.
- **Patient (Bệnh nhân):** Đăng ký/đăng nhập, đặt lịch khám, huỷ lịch trước giờ quy định, xem lịch sử khám.
- **Doctor (Bác sĩ):** Xem lịch hẹn theo ngày, xác nhận hoặc đánh dấu đã khám, ghi chú kết quả.
- **Admin (Quản trị phòng khám):** Quản lý bác sĩ, ca trực, tài khoản và xem thống kê theo ngày.

## 3. Tính năng "viên ngọc" (Core Jewel Feature)
- **Luật nghiệp vụ lõi:** Một bác sĩ không bao giờ bị đặt trùng khung giờ còn hiệu lực (&#96;PENDING&#96;/&#96;CONFIRMED&#96;); nếu lịch cũ đã &#96;CANCELLED&#96; thì khung giờ mở lại cho bệnh nhân khác.
- **Cách bảo vệ kỹ thuật:** Validate dữ liệu phía server + partial unique index MongoDB trên &#96;(doctorId, slotId)&#96; với điều kiện lọc dương &#96;status: { $in: ['PENDING', 'CONFIRMED'] }&#96; + ánh xạ lỗi trùng sang HTTP &#96;409 Conflict&#96; + bộ test tự động kiểm cả happy path và sad path.

## 4. Phân vai &amp; Sở hữu lát cắt dọc (Vertical Slice)
| Thành viên | Vai trò quy trình | Lát cắt dọc sở hữu (FE + BE + Model + Test) | Mục tiêu LOC quy đổi |
|---|---|---|---|
| Dev A | Trưởng nhóm (PM) | Auth (JWT, đổi mật khẩu) + Quản lý bác sĩ | 180 / iter · 720 tổng |
| Dev B | BA / SRS Lead | Đặt lịch khám &amp; chống trùng khung giờ ("viên ngọc") | 180 / iter · 720 tổng |
| Dev C | BE Lead | Lịch trực bác sĩ + Lọc/tìm kiếm/phân trang | 180 / iter · 720 tổng |
| Dev D | FE Lead / QA | Cổng bệnh nhân + Bộ test API &amp; nhật ký lỗi | 180 / iter · 720 tổng |
| Dev E | Doc / Release Lead | Bảng điều khiển Admin + Release Document &amp; deploy | 180 / iter · 720 tổng |

&gt; **Nếu bạn tự học một mình (Solo Mode):** Giữ nguyên đề tài trên nhưng thu gọn còn 3 thực thể cốt lõi (&#96;User&#96;, &#96;Doctor&#96;, &#96;Appointment&#96;), và tự luân phiên đổi mũ 6 ngày Thứ Hai–Thứ Bảy (T2: PM/BA -&gt; T3–T4: BE/FE -&gt; T5: Code Reviewer -&gt; T6: Tester -&gt; T7: Doc Lead).

## 5. Checklist kiểm duyệt trước khi khoá đề tài (6 phép thử)
- [x] Có 2–4 actor với quyền khác nhau rõ ràng?
- [x] Có ít nhất 1 tính năng "viên ngọc" chứa logic thật (không chỉ CRUD)?
- [x] Gọn trong 3–5 collection chính, đủ hoàn thành trong 3 Iteration + Final Iteration?
- [x] Chia được lát cắt dọc để mỗi thành viên có code riêng bảo vệ Q&amp;A cá nhân?
- [x] Có kịch bản demo happy path + sad path trọn vẹn trong 10 phút?
- [x] Đã hỏi giảng viên về bảng quy đổi LOC và mẫu SRS/SDS chính thức của lớp?</code></pre>

<div class="callout ok"><strong>Checklist giảng viên chấm ở pha Khởi tạo (Buổi 1–6):</strong> (1) Phạm vi có vừa sức 4–6 người trong một kỳ không (không quá sơ sài toàn CRUD, cũng không ôm đồm làm lại Shopee)? (2) Tính năng "viên ngọc" đã chỉ ra rõ ràng chưa? (3) GitLab và OneDrive bằng tài khoản <code>@fpt.edu.vn</code> đã tạo và mời đủ thành viên chưa? (4) Mọi thành viên đều đã có lát cắt dọc code rõ ràng (không có ai chỉ "làm slide")?<br><br><strong>Lời mời dành cho bạn ngay lúc này:</strong> Hãy chọn một trong 6 đề tài gợi ý trên (hoặc tự điền Ô tự chọn số 7) và <strong>đăng ký đề tài dự án cuối khoá của bạn</strong> ngay hôm nay! Từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a> cho tới <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Bài 7.3</a>, mỗi bài Mốc dự án sẽ biến kiến thức từng chương thành một phần hồ sơ nộp thật cho chính đề tài bạn vừa đăng ký.</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong các buổi học kiến tạo (Buổi 1–6) và các buổi review On-going, giảng viên kiểm tra xem nhóm bạn có thật sự hiểu sản phẩm và quy trình hay chỉ nói cho có. Hãy tập trước 4 câu hỏi kinh điển gắn trực tiếp với <strong>CQ1.1, CQ1.2, CQ1.3</strong> của FLM:</p>
<ol>
  <li><strong>CQ1.1 — "Hệ thống của nhóm có những actor nào, mỗi actor làm được chức năng gì khác nhau?"</strong><br>
    <em>Trả lời tốt:</em> "Nhóm em có 4 actor: Khách xem chuyên khoa và khung giờ trống; Bệnh nhân đặt và tự huỷ lịch của chính mình; Bác sĩ xem lịch trực và cập nhật trạng thái ca khám của mình; Admin quản lý danh sách bác sĩ và ca trực. Toàn bộ quyền đều được chặn ở server Express theo role và quyền sở hữu bản ghi."<br>
    <em>Trả lời kém hay gặp:</em> "Dạ có Admin và User ạ, User vào dùng web còn Admin quản lý hết."<br>
    <em>Vì sao:</em> Actor mơ hồ sẽ dẫn thẳng tới thiếu phân quyền (lỗi IDOR) và chia việc không đều giữa các thành viên.</li>
  <li><strong>CQ1.2 — "Sản phẩm của nhóm khác gì các sản phẩm tương tự đang có trên thị trường?"</strong><br>
    <em>Trả lời tốt:</em> "Khác với cổng bệnh viện lớn yêu cầu khai báo bảo hiểm nhiều bước, hệ thống của nhóm tập trung vào phòng khám tư 5–15 bác sĩ: bệnh nhân thấy khung giờ trống theo thời gian thực chỉ trong 2 lần bấm, hệ thống chặn tuyệt đối đặt trùng bằng <code>409</code>, và bác sĩ quản lý lịch đặt trước lẫn khách vãng lai trên cùng một màn hình gọn."<br>
    <em>Trả lời kém hay gặp:</em> "Dạ web nhóm em giao diện đẹp hơn và dễ dùng hơn ạ."<br>
    <em>Vì sao:</em> "Đẹp hơn" không đo được. Chỉ ra đúng nhóm người dùng mục tiêu, quy trình tinh gọn hoặc ràng buộc nghiệp vụ cụ thể chứng tỏ nhóm thật sự phân tích bài toán.</li>
  <li><strong>CQ1.3 — "Nhóm giao việc, theo dõi tiến độ và kiểm soát chất lượng trên GitLab như thế nào?"</strong><br>
    <em>Trả lời tốt:</em> "Mỗi user story được bẻ nhỏ thành các issue 0,5–1 ngày trên GitLab có người phụ trách, nhãn độ ưu tiên và Milestone của Iteration. Mỗi issue code trên một nhánh <code>feat/&lt;id&gt;-...</code>, mở Merge Request kèm bằng chứng test, và phải có 1 bạn khác review trước khi hợp nhất vào nhánh <code>main</code> đang được bảo vệ."<br>
    <em>Trả lời kém hay gặp:</em> "Dạ nhóm nhắn Zalo chia nhau rồi ai làm xong thì push lên <code>main</code> ạ."<br>
    <em>Vì sao:</em> Chia việc bằng miệng trên chat không để lại nhật ký Task/Issue — trong khi <strong>Tasks/Issues Log</strong> là hồ sơ nộp bắt buộc bị chấm ở mọi lần On-going và Final!</li>
  <li><strong>"Em làm Trưởng nhóm / BA, sao vẫn có commit code chức năng trên GitLab?"</strong><br>
    <em>Trả lời tốt:</em> "Vì trong WDP301 mọi thành viên đều phải đạt mốc LOC quy đổi cá nhân (180 mỗi lần On-going, 720 cuối kỳ) và bảo vệ phần code của mình khi Q&amp;A. Ngoài điều phối Milestone trên GitLab, em trực tiếp làm trọn lát cắt dọc Auth và Quản lý bác sĩ."<br>
    <em>Trả lời kém hay gặp:</em> "Dạ em phụ trách quản lý nhóm và viết SRS nên để các bạn khác code ạ."<br>
    <em>Vì sao:</em> Chỉ làm quản lý mà không có code cá nhân sẽ mất điểm LOC và gãy ngay ở phần vấn đáp cá nhân.</li>
</ol>

<div class="callout warn"><strong>Câu trắc nghiệm tình huống tự kiểm:</strong> Nhóm bạn đi học đủ 90% số buổi, đạt điểm trung bình 3 lần On-going Assessment là 7,8. Tới buổi Final Project Presentation, bản demo bị lỗi ở màn hình chính và bạn không giải thích được đoạn middleware do chính mình viết nên hội đồng chấm <code>4,5 / 10</code>. Kết quả môn WDP301 của bạn là gì?<br>
<strong>A.</strong> Qua môn, vì tổng điểm có trọng số là <code>0,6 &times; 7,8 + 0,4 &times; 4,5 = 6,48 &ge; 5,0</code>.<br>
<strong>B.</strong> Trượt môn, vì Final Project Presentation có điều kiện liệt độc lập <code>&ge; 5,0</code>.<br>
<strong>C.</strong> Tự động qua môn nếu LOC quy đổi đủ 720.<br>
<strong>Đáp án đúng: B.</strong> Theo FLM sylID 12037, Final Project Presentation bắt buộc đạt tối thiểu <strong>5,0 / 10</strong> bất kể điểm On-going hay LOC của bạn cao tới đâu.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Mọi thứ bạn làm trong WDP301 thực chất là bản thu gọn rất sát cách vận hành thật của đội kỹ thuật tại FPT Software và các công ty phần mềm:</p>
<ul>
  <li><strong>Sprint ngắn đều đặn (1–2 tuần):</strong> Mọi đầu việc đều nằm trên bảng trực quan (Jira, GitLab Boards hoặc <strong>CT Work</strong> trên <code>cuongthai.com</code>). Không có ticket thì không code, và chỉ được kéo sang "Done" khi qua đủ <strong>Definition of Done (Tiêu chí hoàn thành)</strong>: đã merge qua MR/PR, CI xanh, có test, tài liệu cập nhật.</li>
  <li><strong>Khoá nhánh <code>main</code> &amp; code review bắt buộc:</strong> Kể cả kỹ sư lâu năm cũng không push thẳng lên <code>main</code>. Mọi thay đổi đều qua mắt người thứ hai và bộ kiểm tự động trước khi nhập vào nhánh chính — vừa giữ chất lượng mã, vừa giúp cả đội hiểu mã của nhau.</li>
  <li><strong>Báo rủi ro sớm (nguyên tắc Hourensou — <em>Hō-Ren-Sō</em>: Báo cáo – Liên lạc – Thảo luận — ở các dự án outsourcing):</strong> Khi đi thực tập OJT hoặc làm việc tại FPT Software (đặc biệt ở dự án khách Nhật hoặc doanh nghiệp lớn), giấu vướng mắc tới sát hạn nộp là lỗi nghiêm trọng hơn nhiều so với việc báo sớm từ Ngày 2. Luyện thói quen báo cáo trung thực trong WDP301 chính là luyện đúng tác phong công ty cần.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi đi phỏng vấn OJT hoặc vị trí Full-stack Fresher/Junior, đồ án WDP301 gần như chắc chắn là câu chuyện trung tâm. Hãy luyện trả lời gọn bằng khung <strong>STAR</strong> (<em>Situation — Bối cảnh &rarr; Task — Nhiệm vụ &rarr; Action — Hành động &rarr; Result — Kết quả</em>):</p>
<ol>
  <li><strong>"Kể cho anh/chị nghe về dự án web nhóm gần nhất — chính <em>em</em> đã làm phần nào, khác gì với các bạn còn lại?"</strong><br>
    <em>Cách trả lời:</em> Dành 15 giây giới thiệu tổng quan bài toán và stack MERN, rồi đi thẳng vào lát cắt dọc của riêng bạn: cụ thể endpoint nào, thiết kế Mongoose ra sao, React xử lý lỗi/loading thế nào và 1 lỗi khó bạn từng tự sửa. Tuyệt đối tránh câu "nhóm em cùng nhau làm hết ạ".</li>
  <li><strong>"Nhóm em từng gặp xung đột Git, đổi yêu cầu giữa chừng hay thành viên chậm tiến độ chưa? Em xử lý thế nào?"</strong><br>
    <em>Cách trả lời (theo STAR):</em> Nêu tình huống thật (vd FE–BE lệch tên trường JSON ở Iteration 1), hành động cụ thể bạn làm (chốt tệp <code>api-contract.md</code>, tách nhánh theo issue và lập checklist review MR), và kết quả đo được (Iteration 2–3 ghép mượt, demo trơn tru).</li>
  <li><strong>"Vì sao nhóm chọn MERN (MongoDB + Express + React + Node.js) thay vì Java + SQL?"</strong><br>
    <em>Cách trả lời:</em> Trả lời theo đánh đổi kỹ thuật thay vì "tại môn yêu cầu": dùng chung JavaScript/JSON cho cả React, React Native và Express giúp thành viên dễ đọc code và review chéo; mô hình tài liệu của MongoDB linh hoạt khi yêu cầu còn thay đổi — đồng thời thể hiện sự chín chắn khi nói thêm rằng với bài toán kế toán/tài chính nhiều bảng nối chặt thì SQL quan hệ vẫn có ưu thế riêng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Mở terminal trên máy bạn và kiểm tra bộ công cụ nền: chạy <code>node -v</code> (khuyên dùng Node 22 LTS), <code>npm -v</code> và <code>git --version</code>. Thiếu gì thì cài ngay theo <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-cong-cu">Bài 0.4</a> trước khi vào Chương 1.</li>
  <li>Chép đoạn mã <code>01-kiem-tra-dieu-kien-wdp301.mjs</code> về máy, thêm một đối tượng mang tên <strong>mục tiêu học kỳ của chính bạn</strong> (tỉ lệ đi học dự kiến, điểm OA1–OA3, điểm Final, mốc 720 LOC) rồi chạy <code>node 01-kiem-tra-dieu-kien-wdp301.mjs</code>. Thử đổi điểm danh xuống 79%, đặt OA1 bằng 0 hoặc hạ Final xuống 4.8 để tận mắt thấy từng điều kiện chặn hoạt động.</li>
  <li>Đăng nhập thử <code>gitlab.com</code> (bằng email <code>@fpt.edu.vn</code> nếu bạn đang học trên trường) và OneDrive để chắc chắn cả hai tài khoản hoạt động bình thường trước Buổi 3–4.</li>
  <li>Chọn MỘT đề tài xuyên suốt ở Mục 8 (hoặc tự điền Ô tự chọn số 7), sao chép trọn mẫu Phiếu đăng ký Markdown ngay ở Mục 8 và điền hoàn chỉnh phần Actors, luật "viên ngọc", bảng phân vai (hoặc lịch đổi mũ 6 ngày Thứ Hai–Thứ Bảy ở Mục 7 nếu bạn tự học một mình) cùng checklist 6 phép thử.</li>
  <li>Ghi ra giấy <strong>3 câu hỏi làm rõ</strong> bạn sẽ hỏi giảng viên ngay Buổi 1–2 (vd: bảng quy đổi LOC chi tiết của lớp, đường dẫn tải mẫu SRS/SDS chính thức của FU, và lớp có bắt buộc làm thêm React Native hay không).</li>
</ol>
<p><strong>Đạt khi:</strong> <code>node -v</code> và <code>git --version</code> in ra phiên bản hợp lệ, script mô phỏng điểm chạy thoát mã 0 với mục tiêu của bạn, bạn đã lưu xong tệp <code>project-charter.md</code> đăng ký đề tài &amp; phân vai, và có sẵn 3 câu hỏi cụ thể cho Buổi 1.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Iteration / Sprint (vòng lặp / chặng nước rút)</span><span class="v">Chu kỳ làm việc ngắn cố định (Scrum gọi là Sprint; FLM WDP301 gọi là Iteration), kết thúc bằng bản phần mềm chạy được để review.</span></div>
  <div class="kv"><span class="k">MERN Stack (bộ công nghệ MERN)</span><span class="v">Bộ công cụ web full-stack JavaScript gồm MongoDB (2009), Express (2010), React (2013) và Node.js (2009).</span></div>
  <div class="kv"><span class="k">SRS (Đặc tả yêu cầu phần mềm)</span><span class="v">Tài liệu bị chấm điểm mô tả actor, use case, màn hình, luật nghiệp vụ và yêu cầu phi chức năng của hệ thống.</span></div>
  <div class="kv"><span class="k">SDS (Đặc tả thiết kế phần mềm)</span><span class="v">Bản vẽ kỹ thuật bị chấm điểm mô tả kiến trúc, cấu trúc module MVC, thiết kế CSDL và hợp đồng API.</span></div>
  <div class="kv"><span class="k">Rated LOC (LOC quy đổi)</span><span class="v">Điểm khối lượng mã giảng viên quy đổi theo độ phức tạp &amp; chất lượng (180 mỗi On-going, 720 cuối kỳ) — không phải đếm dòng thô.</span></div>
  <div class="kv"><span class="k">Vertical Slice (lát cắt dọc)</span><span class="v">Một tính năng mỏng chạy thông từ màn hình UI &rarr; API &rarr; CSDL &rarr; test để chứng minh tích hợp sớm.</span></div>
  <div class="kv"><span class="k">Merge Request — MR (yêu cầu hợp nhất)</span><span class="v">Đề nghị trên GitLab xin gộp nhánh tính năng vào <code>main</code> sau khi đồng đội review mã và kiểm tra xanh (GitHub gọi là Pull Request).</span></div>
  <div class="kv"><span class="k">Definition of Done — DoD (tiêu chí hoàn thành)</span><span class="v">Checklist thống nhất của cả nhóm mà một task phải vượt qua (code, test, review, merge, cập nhật tài liệu) mới được tính là xong.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>WDP301 là môn đồ án kỹ thuật phần mềm theo nhóm (4–6 người, 60 buổi, 4 iteration trên GitLab và OneDrive) — hoàn toàn khác bài lab lập trình cá nhân.</li>
  <li>Nền móng của môn đến từ Agile (2001), Scrum (Scrum Guide 2020), Git (2005) và bộ công nghệ MERN (MongoDB 2009, Node.js 2009, Express 2010/v5 2024, React 2013) — đúng hệ sinh thái đang chạy trên nhiều hệ thống thực tế và chính <code>cuongthai.com</code>.</li>
  <li>Môn không có thi FE/PE: chấm qua <strong>3 On-going Assessment &times; 20% + Final Project Presentation 40%</strong> (45 phút/nhóm, hội đồng &ge; 2 giảng viên), với 3 điều kiện vào thuyết trình cuối (điểm danh &ge; 80%, TB On-going &ge; 5, không gian lận) cùng điều kiện qua môn (mọi On-going &gt; 0, Final &ge; 5, tổng điểm &ge; 5) và mốc 180/720 LOC quy đổi.</li>
  <li>Mỗi thành viên vừa giữ một vai trò quy trình (Trưởng nhóm, BA, BE, FE, QA, Doc) vừa phải sở hữu ít nhất một lát cắt dọc code thật; người tự học một mình luyện cùng nhịp bằng lịch đổi mũ theo ngày.</li>
  <li>Hãy chạy sớm một lát cắt dọc có tính năng "viên ngọc", giữ <code>.env</code> ngoài Git ngay từ commit #1 và xây lịch sử GitLab trung thực gắn mã issue.</li>
  <li>Chọn và đăng ký ngay một đề tài xuyên suốt hôm nay — mỗi bài Mốc dự án ở các chương tới sẽ biến lý thuyết thành hồ sơ nộp thật cho chính đề tài đó.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p><strong>Giáo trình &amp; học liệu chính thức trong syllabus FLM WDP301:</strong></p>
<ul>
  <li><em>Guides &amp; Templates (for Students &amp; Teachers)</em> — Bộ hướng dẫn và mẫu tài liệu SRS/SDS &amp; quy đổi LOC bản mềm do Đại học FPT biên soạn (xin trực tiếp từ giảng viên lớp ở Tuần 1).</li>
  <li>Vasan Subramanian, <em>Pro MERN Stack: Full Stack Web App Development with Mongo, Express, React, and Node</em>, bản 2, NXB Apress, 2019 (ISBN <code>978-1484243909</code>).</li>
  <li>Akshat Paul &amp; Abhishek Nalwaya, <em>React Native for Mobile Development</em>, bản 2, Apress; Sufyan bin Uzayr, <em>Mastering React Native</em>, CRC Press, 2023; và khoá Coursera <em>React Native</em> (cho nhóm làm thêm app di động ở Bài 5.3).</li>
</ul>

<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tuyên ngôn Agile (Agile Manifesto, 2001)</span><span class="lc-sub">Bản gốc 4 giá trị và 12 nguyên lý — đọc nguyên văn để không bao giờ hiểu nhầm Agile là "bỏ sạch tài liệu".</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Ken Schwaber &amp; Jeff Sutherland, 2020)</span><span class="lc-sub">Tài liệu gốc gọn súc tích về Sprint, Backlog, Daily Scrum, Review và Retrospective — ánh xạ thẳng sang các iteration của WDP301.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Express.js (expressjs.com)</span><span class="lc-sub">Tra cứu routing, middleware, xử lý lỗi tập trung và hướng dẫn Express 5 cho backend REST API của nhóm.</span></span>
</a>
<a class="link-card" href="https://mongoosejs.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Mongoose ODM (mongoosejs.com)</span><span class="lc-sub">Schema, validation, index, populate và query khi làm việc với MongoDB trong dự án Node.js.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức MongoDB (mongodb.com/docs)</span><span class="lc-sub">Mô hình dữ liệu tài liệu, partial unique index, thao tác CRUD và dựng cụm đám mây MongoDB Atlas.</span></span>
</a>
<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React (react.dev)</span><span class="lc-sub">Tư duy React hiện đại: component, state, hooks và quản lý dữ liệu cho giao diện SPA của nhóm.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (nodejs.org/api)</span><span class="lc-sub">Các module tích hợp sẵn như <code>node:test</code>, <code>node:assert</code>, <code>fetch</code> và ES Modules dùng xuyên suốt WDP301.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Sách Pro Git (bản 2 — Miễn phí chính thức)</span><span class="lc-sub">Cẩm nang chuẩn về nhánh, merge, rebase và cách giải xung đột Git an toàn khi làm việc nhóm.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab (docs.gitlab.com)</span><span class="lc-sub">Hướng dẫn dựng Group, Issue, Milestone, nhánh bảo vệ, Merge Request và CI trên đúng nền tảng WDP301 yêu cầu.</span></span>
</a>
</div>
`,
    },
  ],
};
