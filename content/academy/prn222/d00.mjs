/**
 * PRN222 — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-PRN222) 2026-12-06T15:44.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 1,
  lessons: [
    {
      title: "0.5 — Start here: what PRN222 teaches, how PE is graded, and your term project|||0.5 — Bắt đầu tại đây: PRN222 dạy gì, máy chấm PE thế nào, và dự án suốt kỳ",
      slug: "prn222-d0-5-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Định hướng trọn môn PRN222: lịch sử .NET, so sánh công nghệ, lịch 66 buổi, cách tính điểm, giải phẫu đề PE chấm máy, cài đặt Windows/Mac và 6 đề tài dự án xuyên suốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">PRN222 · Section 0 · Lesson 0.5 · Start here</span>
<h2>Before your first ASP.NET Core project: what PRN222 really teaches, how a robot grades your PE, and the project you will build all term</h2>
<p class="lead">Welcome to PRN222 (Advanced Cross-Platform Application Programming With .NET). In PRN212 you wrote C# and desktop screens; here you step into networked apps, ASP.NET Core web backends (MVC, Razor Pages, Blazor), real-time updates with SignalR, and background Worker Services on .NET 8 and SQL Server. Read this lesson once before writing code — you will leave with the full 66-session map, the exact grading rules, a blueprint of how the automated PE grader checks your exam, and a concrete term-long project topic.</p>
<p>This lesson expands deeply on the course orientation in FLM Session 1 (<em>Course Introduction</em>) and complements the quick summary already posted in <a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-0-1-overview">Lesson 0.1 (Overview)</a> and <a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-0-0-tai-lieu">Lesson 0.0 (Course Materials)</a>. Nothing here is abstract theory for memorising — every single section directly affects how you study, pass the 85-minute Practical Exam (PE), pass the 50-question Theory Exam (TE), and talk about .NET in your internship interview.</p>

<h3>1. What PRN222 really is — and the history of .NET in one clear picture</h3>
<p>Think of the difference between <strong>PRN212</strong> and <strong>PRN222</strong> like running a coffee kiosk versus running a full networked coffee shop. In PRN212, you built a single desktop program (WPF) sitting on one Windows computer: one user clicks a button, the app talks to SQL Server, and the screen updates on that same machine. In PRN222, your C# code leaves the desktop and serves many users over a network at the same time:</p>
<ul>
  <li><strong>The phone line (Chapter 1 — Networking):</strong> console and server programs talking raw bytes over TCP, UDP, and HTTP.</li>
  <li><strong>The multi-chef kitchen (Chapter 2 — Async &amp; Parallel):</strong> handling many I/O waits and CPU tasks without freezing the server.</li>
  <li><strong>The plug-and-play wiring (Chapter 3 — Dependency Injection):</strong> wiring services cleanly instead of scattering <code>new</code> everywhere.</li>
  <li><strong>Three storefronts (Chapters 4, 5, 6 — MVC, Razor Pages, Blazor):</strong> three official ways to build database-backed web apps in ASP.NET Core.</li>
  <li><strong>The live order screen (Chapter 7 — SignalR):</strong> pushing instant updates to every open browser tab when data changes.</li>
  <li><strong>The overnight restocking crew (Chapter 8 — Worker Service):</strong> background programs that run on a schedule without anyone clicking a webpage.</li>
</ul>
<div class="callout ok"><p><strong>Quick heads-up on FLM Session 1 slides:</strong> When you open <code>PRN222-Course Introduction.pptx</code> on FLM, you may notice slides 4–6 still mention "PRN211", "WPF", and "XML" left over from an older syllabus revision. Always trust the active FLM syllabus (<code>sylID 13892</code>, Decision <code>1402/QĐ-ĐHFPT</code> dated 12/12/2025) and the actual Chapter 01–08 slide decks: the prerequisite is <strong>PRN212</strong>, and PRN222 covers Networking, Async/Parallel, DI, MVC, Razor Pages, Blazor, SignalR, and Worker Service.</p></div>

<p>To avoid confusion when reading documentation or job descriptions, keep the short history of .NET straight. Microsoft did not invent .NET 8 overnight — it evolved through four distinct milestones:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Era 1</span><span class="lz-t">.NET Framework (Windows-only)</span><span class="lz-d">The original Windows-only platform powering classic WinForms, WPF, and ASP.NET MVC 5 on IIS. Still maintained inside Windows, but no longer gets new cross-platform web features.</span></div>
  <div class="lz-step"><span class="lz-k">Era 2</span><span class="lz-t">.NET Core (Open-source &amp; cross-platform)</span><span class="lz-d">Microsoft rebuilt the runtime and web stack (ASP.NET Core) from scratch as open-source software running natively on Windows, Linux, and macOS.</span></div>
  <div class="lz-step"><span class="lz-k">Era 3</span><span class="lz-t">.NET 5 (Unification)</span><span class="lz-d">Dropped the word "Core" from the platform name (jumping past 4.x to avoid confusion with .NET Framework 4.x) to unify desktop, web, cloud, and mobile under one SDK.</span></div>
  <div class="lz-step"><span class="lz-k">Era 4</span><span class="lz-t">.NET 8 LTS &amp; .NET 10 LTS</span><span class="lz-d"><strong>.NET 8 (LTS)</strong> shipped on 14/11/2023 and reached end of support on <strong>10/11/2026</strong> (.NET 9 STS shipped 12/11/2024 and also ended 10/11/2026). <strong>.NET 10 (LTS)</strong> shipped on 11/11/2025 and is supported until 14/11/2028.</span></div>
</div>

<div class="callout warn"><p><strong>Exam version vs. real-world version:</strong> According to Microsoft's official support policy, <strong>.NET 8 reached end of support on 10/11/2026</strong>. For brand-new production projects outside school, teams should target <strong>.NET 10 LTS</strong>. However, the FPTU PRN222 syllabus and recent Practical Exams strictly mandate <strong>.NET 8.0</strong> (C# 12). Every C# example in this course targets .NET 8 so your code matches the exam room 100%, and the core ASP.NET Core, EF Core, SignalR, and Worker Service APIs you learn carry straight over to .NET 10.</p></div>

<h3>2. How ASP.NET Core compares to Express/Node (SDN302), Spring Boot, and Java Servlet/JSP (PRJ301)</h3>
<p>If your main stack is Node.js and Express (from <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> or your own web projects like <code>cuongthai.com</code>), learning ASP.NET Core is much easier than starting from zero — the HTTP concepts are identical, only the packaging changes.</p>
<p>Picture renting a place to live. <strong>Express</strong> is an empty studio: lightweight and fast to move into, but you buy and wire your own bed, kitchen, and lock (ORM like Prisma, validation library, DI pattern, auth middleware, WebSocket library). <strong>ASP.NET Core</strong> and <strong>Spring Boot</strong> are furnished apartments: the landlord already built in a Dependency Injection container, configuration system, logging, model validation, anti-forgery protection, ORM (EF Core / Spring Data JPA), and real-time support. <strong>Java Servlet/JSP</strong> (from <a href="/academy/courses/java-web-application-development">PRJ301</a>) is the older bare-brick room where you wire low-level request/response objects and manual forwarding yourself.</p>

<table>
  <thead>
    <tr><th>Dimension</th><th>ASP.NET Core (.NET 8)</th><th>Express / Node.js (SDN302)</th><th>Spring Boot (Java)</th><th>Java Servlet / JSP (PRJ301)</th></tr>
  </thead>
  <tbody>
    <tr><td>Language &amp; typing</td><td>C# 12 (compiled, strongly typed)</td><td>JavaScript / TypeScript (interpreted/JIT)</td><td>Java (compiled, strongly typed)</td><td>Java (compiled, strongly typed)</td></tr>
    <tr><td>Built-in DI container</td><td>Yes, built in (<code>IServiceCollection</code>)</td><td>No (manual passing or libraries like NestJS)</td><td>Yes, built in (IoC / Beans)</td><td>No (manual <code>new</code> or factory)</td></tr>
    <tr><td>Request pipeline</td><td><code>app.Use…</code> middleware + Kestrel server</td><td><code>app.use(…)</code> middleware</td><td>Filter / Interceptor chain + embedded Tomcat</td><td><code>Filter</code> + <code>HttpServlet</code> on Tomcat</td></tr>
    <tr><td>Primary ORM</td><td>Entity Framework Core (LINQ to Entities)</td><td>Prisma / Mongoose / Sequelize (external)</td><td>Spring Data JPA / Hibernate</td><td>Raw JDBC (<code>PreparedStatement</code>)</td></tr>
    <tr><td>Real-time built in</td><td>SignalR (built into ASP.NET Core)</td><td>External (Socket.IO, <code>ws</code>)</td><td>Spring WebSocket / STOMP</td><td>JSR 356 / manual WebSocket</td></tr>
    <tr><td>Web UI styles</td><td>MVC, Razor Pages, Blazor</td><td>Usually REST JSON API + React/Next.js (or EJS)</td><td>Thymeleaf or REST API + SPA</td><td>JSP + JSTL</td></tr>
  </tbody>
</table>

<p>Inside ASP.NET Core itself, PRN222 teaches <strong>three different UI models</strong> (Chapters 4, 5, and 6), and PE Question 2 lets you choose whichever one you want. Put them side by side right now so you never confuse them:</p>

<table>
  <thead>
    <tr><th>Model</th><th>How files are organised</th><th>Where C# runs</th><th>Best fit</th><th>PE Question 2 trade-off</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>ASP.NET Core MVC</strong> (Ch4)</td><td>Separated into <code>Models/</code>, <code>Views/&lt;Name&gt;/</code>, <code>Controllers/</code></td><td>Server (renders HTML)</td><td>Classic multi-page CRUD apps, teams familiar with PRJ301 / Rails / Laravel</td><td>Very safe for PE; attribute routing gives exact URLs like <code>/Review/List</code>; slightly more files to jump between.</td></tr>
    <tr><td><strong>Razor Pages</strong> (Ch5)</td><td>Page-focused: <code>Pages/Review/List.cshtml</code> + <code>List.cshtml.cs</code> right beside each other</td><td>Server (renders HTML)</td><td>Form-and-table management websites with clean folder-to-URL mapping</td><td><strong>Fastest for PE for many students:</strong> folder path <code>Pages/Review/List.cshtml</code> automatically gives URL <code>/Review/List</code>, and HTML <code>id</code> control is direct.</td></tr>
    <tr><td><strong>Blazor</strong> (Ch6)</td><td>Component-based <code>.razor</code> files (HTML + <code>@code</code>)</td><td>Server over SignalR circuit, or browser via WebAssembly</td><td>Rich interactive dashboards for C# teams avoiding heavy JS</td><td>Riskier in PE if you forget interactive render modes or <code>IDbContextFactory</code>; still must emit every exact HTML <code>id</code>.</td></tr>
  </tbody>
</table>

<h3>3. Prerequisites, what you can build, real-world systems on .NET, and companion courses</h3>
<p><strong>What you need before starting:</strong> PRN222 assumes you already completed <a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a> (C# syntax, OOP classes/interfaces, basic LINQ, basic EF Core), <a href="/academy/courses/introduction-to-databases">DBI202</a> (SQL Server tables, primary/foreign keys, <code>JOIN</code>, <code>GROUP BY</code>), and <a href="/academy/courses/web-design">WED201c</a> (HTML tables, forms, <code>&lt;select&gt;</code>, <code>id</code> and <code>name</code> attributes). If your C# or EF Core feels rusty, do not panic: right after this lesson, the <strong>Review section (R.1–R.5)</strong> matches FLM Session 2 and walks you step by step from modern C# 12 syntax to scaffolding an EF Core <code>DbContext</code> from SQL Server.</p>

<p><strong>What you can build after PRN222 — and what jobs it opens:</strong> By Session 66, you can build a three-layer SQL Server management web application (BusinessObjects / DataAccessObjects / Repositories / Services + Web UI), a raw TCP client/server tool, a live multi-tab SignalR dashboard, and a scheduled Windows/Linux background Worker Service. In Vietnam's software market — especially at outsourcing and enterprise companies such as FPT Software, banking, logistics, and ERP teams — <strong>Fresher / Junior .NET Developer</strong> roles rely heavily on C#, ASP.NET Core, EF Core, and SQL Server. Even if your main track is Node.js, knowing .NET doubles the projects you can join during OJT and makes you far stronger at architecture.</p>

<p><strong>Real-world large systems in the .NET / ASP.NET ecosystem:</strong> .NET is not just a classroom tool. Two public, open-source references illustrate its scale across the .NET / ASP.NET ecosystem:</p>
<ul>
  <li><strong>NuGet.org:</strong> Microsoft's official package registry for the entire .NET ecosystem is open-sourced at <a href="https://github.com/NuGet/NuGetGallery" target="_blank" rel="noopener">github.com/NuGet/NuGetGallery</a>. Built on ASP.NET within the .NET ecosystem (historically ASP.NET on .NET Framework rather than ASP.NET Core), it serves package search and downloads for developers worldwide.</li>
  <li><strong>Stack Overflow &amp; Stack Exchange:</strong> The Q&amp;A platform is a long-time production user of the .NET / ASP.NET ecosystem; its engineering team open-sources core .NET libraries built for their own traffic, such as <a href="https://github.com/StackExchange/Dapper" target="_blank" rel="noopener">github.com/StackExchange/Dapper</a> (exact current runtime split across all internal services is not pinned here). For modern enterprise case studies on .NET and ASP.NET Core, see Microsoft's official <a href="https://dotnet.microsoft.com/en-us/platform/customers" target="_blank" rel="noopener">.NET Customer Showcase</a>.</li>
</ul>

<p><strong>Companion courses on this platform (before, alongside, and after):</strong> PRN222 stays self-contained for passing the course, and whenever you want deeper mastery of an underlying topic, follow this map:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Before PRN222</span><span class="v"><a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a> (C#, OOP, basic EF Core), <a href="/academy/courses/introduction-to-databases">DBI202</a> (SQL Server), <a href="/academy/courses/web-design">WED201c</a> (HTML/CSS forms).</span></div>
  <div class="kv"><span class="k">Alongside Ch1 (Networking)</span><span class="v">Want to see sockets and TCP handshakes under the hood? Pair with <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-4-cong-socket">Networking: Ports &amp; Sockets</a> and <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-1-bat-tay">TCP 3-Way Handshake</a>.</span></div>
  <div class="kv"><span class="k">Alongside Ch4–5 (Web &amp; Security)</span><span class="v">Compare with <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> / <a href="/academy/courses/java-web-application-development">PRJ301</a>, and strengthen security with <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">SQL Injection</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Secrets &amp; Config</a>.</span></div>
  <div class="kv"><span class="k">Alongside Ch7 (SignalR)</span><span class="v">Compare how Node handles real-time in <a href="/courses/socket-io/learn?lessonSlug=io-0-0-start-here-1">Socket.IO: What Realtime Really Is</a> and <a href="/courses/socket-io/learn?lessonSlug=io-0-2-long-poll">Why Long-Polling Still Exists</a>.</span></div>
  <div class="kv"><span class="k">Running SQL Server on Mac</span><span class="v">Need Docker basics for running a SQL Server container? See <a href="/courses/docker/learn?lessonSlug=dk-0-3-nam-phut">Docker in 5 Minutes</a> and <a href="/courses/docker/learn?lessonSlug=dk-3-4-da-kien-truc">Multi-Architecture Images</a>.</span></div>
  <div class="kv"><span class="k">Right after PRN222</span><span class="v">Move straight into <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net">PRN232</a> (RESTful Web API, OData, JWT authentication, gRPC on .NET) and apply your architecture skills in <a href="/academy/courses/software-architecture-and-design">SWD392</a> and <a href="/academy/courses/software-development-project">SWP391</a>.</span></div>
</div>

<h3>4. The 66-session FLM schedule, 8 chapters, and how you pass</h3>
<p>This section matches the official FLM syllabus (<code>sylID 13892</code>, 3 credits, 150 study hours = 49.5 contact hours + 145-minute final exams + 98.1 self-study hours, offline over 66 sessions). You must attend <strong>at least 80% of contact sessions</strong> — dropping below 80% bars you from sitting the final exams regardless of your coursework score.</p>

<table>
  <thead>
    <tr><th>Sessions</th><th>FLM Topic</th><th>CLO</th><th>Web Lessons &amp; Key Deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td>B1–B3</td><td>Course Intro · Review C# &amp; EF Core · Group Project Intro</td><td>CLO1</td><td>Lesson 0.5 + Review R.1–R.5 · Form group (3–5 students) &amp; pick topic</td></tr>
    <tr><td>B4–B9</td><td>Chapter 01: Networking Programming</td><td>CLO1</td><td>Lessons 1.2–1.7 (TCP/UDP/HttpClient — <strong>PE Question 1 lives here</strong>)</td></tr>
    <tr><td>B10–B13</td><td>Chapter 02: Async &amp; Parallel · Project Assistant 1</td><td>CLO1</td><td>Lessons 2.2–2.6 (TPL, PLINQ, <code>async</code>/<code>await</code>)</td></tr>
    <tr><td>B14–B18</td><td>Chapter 03: Dependency Injection</td><td>CLO1</td><td>Lessons 3.2–3.6 (SOLID, Transient/Scoped/Singleton — heavy in TE)</td></tr>
    <tr><td>B19–B27</td><td>Chapter 04: ASP.NET Core MVC · Lab 01 · Assignment 01 · <strong>PT1</strong></td><td>CLO2</td><td>Lessons 4.2–4.8 · Lab 01 (ProductManagement MVC) · Assignment 01 (FUNews)</td></tr>
    <tr><td>B28–B36</td><td>Chapter 05: Razor Pages</td><td>CLO3</td><td>Lessons 5.2–5.8 (PageModel, routing, CRUD, PE Question 2 drills)</td></tr>
    <tr><td>B37–B45</td><td>Chapter 06: Blazor · Project Assistant 2</td><td>CLO4</td><td>Lessons 6.2–6.6 (Hosting models, components, EditForm + EF Core)</td></tr>
    <tr><td>B46–B54</td><td>Chapter 07: Real-Time (SignalR) · Lab 02 · Assignment 02 · <strong>PT2</strong></td><td>CLO5</td><td>Lessons 7.2–7.6 · Lab 02 (Razor Pages) · Assignment 02 (Razor Pages + SignalR)</td></tr>
    <tr><td>B55–B60</td><td>Chapter 08: Worker Service</td><td>CLO5</td><td>Lessons 8.2–8.5 (BackgroundService, scheduled API consumer, Windows Service)</td></tr>
    <tr><td>B61–B66</td><td>Group Project Defense</td><td>All</td><td>Group Project defense (use Lessons F.1–F.4 for exam prep); <strong>PE (85′) + TE (60′) are held separately outside the 66 sessions</strong></td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Watch out for the PT1 scope quirk on FLM:</strong> The FLM assessment table lists PT1 as covering CLO1–CLO3 and PT2 as covering CLO4–CLO5, yet the 66-session timetable places PT1 at <strong>Session 27</strong> (right after Chapter 4 MVC, <em>before</em> Chapter 5 Razor Pages) and PT2 at <strong>Session 54</strong> (after SignalR). Always ask your class lecturer one week before Session 27 whether PT1 includes Razor Pages or stops at MVC.</p></div>

<p>Here is the exact weight breakdown and pass rule from FLM:</p>
<table>
  <thead>
    <tr><th>Assessment Component</th><th>Parts</th><th>Weight</th><th>Format / Duration</th><th>Minimum to Pass</th></tr>
  </thead>
  <tbody>
    <tr><td>Assignment (on-going)</td><td>2</td><td>10%</td><td>A01 (MVC), A02 (Razor Pages + SignalR)</td><td>&gt; 0</td></tr>
    <tr><td>Group Project (on-going)</td><td>1</td><td>25%</td><td>Team of 3–5, defended in B61–B66</td><td>&gt; 0</td></tr>
    <tr><td>Progress Test (on-going)</td><td>2</td><td>10%</td><td>20 MCQ / 30 min each, computer-graded</td><td>&gt; 0</td></tr>
    <tr><td><strong>Practical Exam (PE)</strong></td><td>1</td><td><strong>25%</strong></td><td><strong>85 minutes</strong>, live coding (Q1 TCP + Q2 Web)</td><td><strong>&gt; 0</strong></td></tr>
    <tr><td><strong>Theoretical Exam (TE)</strong></td><td>1</td><td><strong>30%</strong></td><td><strong>60 minutes</strong>, 50 MCQ (5–10 per CLO)</td><td><strong>≥ 4.0</strong></td></tr>
  </tbody>
</table>
<p><strong>Pass rule:</strong> Attendance ≥ 80%, all on-going components &gt; 0, <strong>PE &gt; 0</strong>, <strong>TE ≥ 4.0</strong>, and <strong>Weighted Total ≥ 5.0</strong>. What if you score great on your project and PE, then slip to 3.8 on TE — or lose PE to a submission rule mistake? Let us run a small Node.js simulation (logic simulation in Node, not C#) to see four realistic student cases:</p>

<pre><code class="language-javascript">// 02-calc-pass-score.mjs
// Full Node.js simulation of PRN222 pass/fail rules (FLM sylID 13892)
// No network or external packages; 100% deterministic output.

const WEIGHTS = {
  assignment: 0.10,
  groupProject: 0.25,
  progressTest: 0.10,
  pe: 0.25,
  te: 0.30,
};

function evaluateStudent(s) {
  const total = Number(
    (
      s.assignment * WEIGHTS.assignment +
      s.groupProject * WEIGHTS.groupProject +
      s.progressTest * WEIGHTS.progressTest +
      s.pe * WEIGHTS.pe +
      s.te * WEIGHTS.te
    ).toFixed(2)
  );

  const reasons = [];
  if (s.attendancePct &lt; 80) reasons.push(&#96;Attendance &#36;{s.attendancePct}% &lt; 80% (banned from final exam)&#96;);
  if (s.assignment &lt;= 0) reasons.push('Assignment &lt;= 0');
  if (s.groupProject &lt;= 0) reasons.push('Group Project &lt;= 0');
  if (s.progressTest &lt;= 0) reasons.push('Progress Test &lt;= 0');
  if (s.pe &lt;= 0) reasons.push('PE == 0 (requires PE &gt; 0)');
  if (s.te &lt; 4) reasons.push(&#96;TE &#36;{s.te.toFixed(1)} &lt; 4.0&#96;);
  if (total &lt; 5) reasons.push(&#96;Total &#36;{total.toFixed(2)} &lt; 5.00&#96;);

  const status = reasons.length === 0 ? 'PASS' : 'FAIL';
  console.log(&#96;&#36;{s.name} | Total: &#36;{total.toFixed(2)} | Result: &#36;{status}&#96;);
  if (reasons.length &gt; 0) {
    console.log(&#96;  Reason: &#36;{reasons.join('; ')}&#96;);
  }
}

const cases = [
  { name: 'Case 1 (Solid)', attendancePct: 92, assignment: 8.0, groupProject: 8.5, progressTest: 7.5, pe: 7.5, te: 6.8 },
  { name: 'Case 2 (TE &lt; 4 trap)', attendancePct: 88, assignment: 9.0, groupProject: 9.0, progressTest: 8.0, pe: 8.0, te: 3.8 },
  { name: 'Case 3 (PE = 0 trap)', attendancePct: 95, assignment: 8.5, groupProject: 8.5, progressTest: 8.0, pe: 0.0, te: 7.5 },
  { name: 'Case 4 (Attendance &lt; 80%)', attendancePct: 76, assignment: 8.0, groupProject: 8.0, progressTest: 8.0, pe: 7.0, te: 7.0 },
];

for (const c of cases) {
  evaluateStudent(c);
}</code></pre>
<h4>Actual output (Node.js simulation)</h4>
<div class="out">Case 1 (Solid) | Total: 7.59 | Result: PASS
Case 2 (TE &lt; 4 trap) | Total: 7.09 | Result: FAIL
  Reason: TE 3.8 &lt; 4.0
Case 3 (PE = 0 trap) | Total: 6.03 | Result: FAIL
  Reason: PE == 0 (requires PE &gt; 0)
Case 4 (Attendance &lt; 80%) | Total: 7.45 | Result: FAIL
  Reason: Attendance 76% &lt; 80% (banned from final exam)</div>
<p>Look closely at Cases 2 and 3: a <strong>7.09 average still fails</strong> if TE drops to 3.8, and a <strong>6.03 average still fails</strong> if a PE rule violation leaves you with 0 on PE. That is why understanding the PE grading machine right on Day 1 pays off massively.</p>

<h3>5. Anatomy of a real 85-minute PE exam: what the robot grader reads and 5 zero-score traps</h3>
<p>In the PRN222 Practical Exam (85 minutes), you work on a school Windows machine with Visual Studio 2022, .NET 8.0, and SQL Server. You are given a zip package containing a starter solution, a SQL script (<code>script.sql</code>), a pre-built TCP server for Question 1, and reference HTML files for Question 2. You may use offline materials on your machine and textbooks, but you cannot share data with others — and <strong>you are strictly forbidden from adding any extra NuGet packages</strong> to the given solution.</p>
<p>Below is an <strong>illustrative mental model inferred from the exam prompt (the exam panel's actual internal grading workflow may differ)</strong>. Two rules from the exam prompt are guaranteed facts: <strong>violating any instruction makes the submission invalid</strong>, and <strong>if the connection string is not stored in <code>appsettings.json</code>, Question 2 receives 0 marks</strong>. The automated checker also relies on exact URLs, exact HTML <code>id</code> attributes, and element <code>innerText</code>/<code>value</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 (Inferred)</span><span class="lz-t">Packaging &amp; rule compliance</span><span class="lz-d">Checks exam constraints: .NET 8.0 target, given starter solution used, no extra NuGet packages added, published via <code>dotnet publish -c Release -o ./Q1_&lt;account&gt;</code>, and submitted through <code>PEA_Client</code> (violating any requirement ⇒ invalid submission).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 (Inferred)</span><span class="lz-t">Question 1 (4 pts) — TCP Client console</span><span class="lz-d">Tests your console client against the given TCP server on <code>127.0.0.1:&lt;port&gt;</code> (new TCP connection per command), verifying JSON handling, exact summary lines, <code>EXIT</code>, and the offline-server error message.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 (Inferred)</span><span class="lz-t">Question 2 (6 pts) — Config &amp; Database</span><span class="lz-d">Requires your SQL Server connection string to live in <code>appsettings.json</code> (guaranteed rule: missing from <code>appsettings.json</code> ⇒ <strong>0 marks</strong>) so your MVC, Razor Pages, or Blazor app can run against the grading database.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 (Inferred)</span><span class="lz-t">Question 2 — Automated URL &amp; DOM check</span><span class="lz-d">Requests the exact required URL (e.g., <code>/Equipment/List</code>), locates elements by exact HTML <code>id</code> (<code>td_{col}_{id}</code>, <code>span_…</code>, <code>sl_…</code>, <code>opt_default</code>, <code>btn_filter</code>…), and reads their <code>innerText</code> / <code>value</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5 (Inferred)</span><span class="lz-t">Question 2 — Filter, Create &amp; Delete behavior</span><span class="lz-d">Exercises required user flows (filtering, clearing, creating with validation, <code>POST</code> delete + redirect back to List) and verifies resulting state and rendered output.</span></div>
</div>

<ul>
  <li><strong>Question 1 (4 points — .NET 8 TCP Client Console App):</strong> The exam gives you a running TCP server listening on localhost (for example <code>127.0.0.1:5300</code> or <code>5500</code>). Your console client prints an exact startup banner, loops prompting for a command until the user types <code>EXIT</code>, opens a <strong>fresh TCP connection for every single command</strong>, sends plain text (case-sensitive), reads a JSON response (either an array or a "not found" object), parses it with <code>System.Text.Json</code> (or the pre-installed JSON package), prints the <strong>exact</strong> summary string specified by the prompt, disposes <code>NetworkStream</code> and <code>TcpClient</code> cleanly via <code>using</code> or <code>try-finally</code>, and prints the exact connection-error message without crashing if the server is offline.</li>
  <li><strong>Question 2 (6 points — ASP.NET Core Web App: MVC, Razor Pages, or Blazor):</strong> You run the provided <code>script.sql</code> in SSMS, scaffold or map the database (keeping seed data consistent with the script), and build 1–2 pages at <strong>exact URLs</strong> (for example <code>/&lt;Entity&gt;/List</code> and <code>/&lt;Entity&gt;/Create</code>, or <code>POST /&lt;Entity&gt;/Delete/{id}</code>). Every table cell, counter, dropdown, option, textbox, button, and link listed in the exam's ID summary table MUST carry the exact <code>id</code> attribute — e.g., <code>td_{columnName}_{recordId}</code>, <code>span_…Count</code>, <code>sl_…</code>, <code>opt_default</code>, <code>opt_{index}</code>, <code>txt_…</code>, <code>btn_filter</code>, <code>btn_clear</code>, <code>lnk_addNew</code>, <code>btn_save</code>, <code>btn_back</code>, <code>btn_delete_{id}</code>.</li>
  <li><strong>Mandatory submission steps:</strong> For each question, publish in Release mode from the project directory, optionally delete <code>/bin</code> and <code>/obj</code> if the folder is too large, and submit the project root folder through <strong>PEA_Client</strong> (note: the command below is for your Windows/Mac terminal — not executed on this authoring machine):</li>
</ul>

<pre><code class="language-bash"># Run inside your Q1 (and separately Q2) project folder before submitting via PEA_Client
# Replace cuongnthe180000 with your real FPT student account
dotnet publish -c Release -o ./Q1_cuongnthe180000</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — 5 mistakes that give you ZERO on the PE even when your app "looks fine" in the browser.</strong>
<br />1. <strong>Leaving the connection string hardcoded in <code>DbContext.OnConfiguring</code></strong> instead of moving it to <code>appsettings.json</code>. The exam instructions state explicitly: if the connection string is not stored in <code>appsettings.json</code>, Question 2 receives <strong>0 marks</strong> (because the grading setup needs to configure its database connection cleanly via <code>appsettings.json</code>).
<br />2. <strong>Adding an extra NuGet package or using .NET 9 / .NET 10 instead of .NET 8.0.</strong> Violating any instruction marks the submission <strong>invalid</strong>.
<br />3. <strong>Wrong URL or a single-character HTML <code>id</code> typo.</strong> Writing <code>td_EquipmentName_1</code> instead of <code>td_equipmentName_1</code>, forgetting <code>opt_default</code>, or letting an ASP.NET Core Tag Helper (<code>asp-for="CategoryId"</code>) auto-generate <code>id="CategoryId"</code> instead of overriding with <code>id="sl_category"</code> makes the automated grader read <code>null</code> and award 0 for that check.
<br />4. <strong>Reusing one TCP connection across commands or misformatting stdout in Q1.</strong> The server closes the socket after each response; reusing a closed connection crashes the second command, and extra spaces or wrong casing fail exact string matching.
<br />5. <strong>Forgetting <code>dotnet publish -c Release -o ./Q1_&lt;account&gt;</code> or submitting the wrong folder to PEA_Client.</strong> Always verify the published folder exists and clean bulky <code>/bin</code> and <code>/obj</code> subfolders if needed before uploading.</p></div>

<p>Because <strong>Trap #3</strong> is the single highest-scoring skill in PE Question 2, look at how real ASP.NET Core Razor markup enforces exact HTML <code>id</code> attributes — notice how <code>id="sl_category"</code> explicitly overrides the default <code>id="CategoryId"</code> generated by <code>asp-for="CategoryId"</code>, how <code>&lt;option id="opt_default" value=""&gt;</code> carries its own required ID, and how table cells bind the record ID dynamically:</p>

<div class="callout warn"><p><strong>⚙ The C# code in this lesson was NOT compiled or run on the authoring machine</strong> (it has no .NET SDK). It follows the official .NET 8 docs linked below — type it into Visual Studio 2022 / <code>dotnet</code> on your machine and trust what YOUR compiler says.</p></div>

<pre><code class="language-html">@* DemoWeb/Pages/Equipment/List.cshtml (Razor Pages — .NET 8; NOT compiled or run on authoring machine) *@
&lt;span id="span_itemCount"&gt;@Model.Items.Count&lt;/span&gt;

&lt;select asp-for="CategoryId" id="sl_category"&gt;
    &lt;option id="opt_default" value=""&gt;All Categories&lt;/option&gt;
    @for (int i = 0; i &lt; Model.Categories.Count; i++)
    {
        &lt;option id="opt_@(i + 1)" value="@Model.Categories[i].Id"&gt;@Model.Categories[i].Name&lt;/option&gt;
    }
&lt;/select&gt;

@foreach (var item in Model.Items)
{
    &lt;tr&gt;
        &lt;td id="td_equipmentName_@item.Id"&gt;@item.Name&lt;/td&gt;
        &lt;td id="td_status_@item.Id"&gt;@item.Status&lt;/td&gt;
    &lt;/tr&gt;
}</code></pre>

<p>Now let us make Trap #3 testable right away with a complete Node.js self-checker script (logic simulation in Node, not C#) that inspects rendered HTML for the same practice page (<code>/Equipment/List</code>). You can copy this entire file to <code>01-check-pe-ids.mjs</code> and run it locally with Node ≥ 18 to reproduce the output below:</p>

<pre><code class="language-javascript">// 01-check-pe-ids.mjs
// Full Node.js simulation of how an automated PE grader audits required HTML element IDs
// No network or external packages; 100% deterministic output.

const requiredIds = [
  'span_itemCount',
  'sl_category',
  'opt_default',
  'opt_1',
  'btn_filter',
  'btn_clear',
  'lnk_addNew',
  'td_equipmentName_1',
  'td_status_1',
  'td_equipmentName_2',
  'td_status_2',
];

// Sample HTML A: 3 classic typos (missing id override on select, missing opt_default, wrong casing)
const buggyHtml = &#96;
&lt;span id="span_itemCount"&gt;2&lt;/span&gt;
&lt;select id="CategoryId" name="CategoryId"&gt;
  &lt;option value=""&gt;All Categories&lt;/option&gt;
  &lt;option id="opt_1" value="1"&gt;Sensor&lt;/option&gt;
&lt;/select&gt;
&lt;button id="btn_filter" type="submit"&gt;Filter&lt;/button&gt;
&lt;a id="btn_clear" href=&quot;/Equipment/List&quot;&gt;Clear&lt;/a&gt;
&lt;a id="lnk_addNew" href=&quot;/Equipment/Create&quot;&gt;Add New&lt;/a&gt;
&lt;table&gt;
  &lt;tr&gt;
    &lt;td id="td_EquipmentName_1"&gt;Arduino Uno R3&lt;/td&gt;
    &lt;td id="td_status_1"&gt;Available&lt;/td&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;td id="td_equipmentName_2"&gt;Raspberry Pi 5&lt;/td&gt;
    &lt;td id="td_status_2"&gt;Borrowed&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;
&#96;;

// Sample HTML B: fixed to match 100% of the required ID table
const fixedHtml = &#96;
&lt;span id="span_itemCount"&gt;2&lt;/span&gt;
&lt;select id="sl_category" name="CategoryId"&gt;
  &lt;option id="opt_default" value=""&gt;All Categories&lt;/option&gt;
  &lt;option id="opt_1" value="1"&gt;Sensor&lt;/option&gt;
&lt;/select&gt;
&lt;button id="btn_filter" type="submit"&gt;Filter&lt;/button&gt;
&lt;a id="btn_clear" href=&quot;/Equipment/List&quot;&gt;Clear&lt;/a&gt;
&lt;a id="lnk_addNew" href=&quot;/Equipment/Create&quot;&gt;Add New&lt;/a&gt;
&lt;table&gt;
  &lt;tr&gt;
    &lt;td id="td_equipmentName_1"&gt;Arduino Uno R3&lt;/td&gt;
    &lt;td id="td_status_1"&gt;Available&lt;/td&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;td id="td_equipmentName_2"&gt;Raspberry Pi 5&lt;/td&gt;
    &lt;td id="td_status_2"&gt;Borrowed&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;
&#96;;

function auditHtmlIds(label, html, spec) {
  const found = new Set([...html.matchAll(/&#92;bid="([^"]+)"/g)].map((m) =&gt; m[1]));
  const missing = spec.filter((id) =&gt; !found.has(id));
  const passed = spec.length - missing.length;

  console.log(&#96;=== &#36;{label} ===&#96;);
  console.log(&#96;Matched: &#36;{passed}/&#36;{spec.length} required IDs&#96;);
  if (missing.length === 0) {
    console.log('Status: PASS - all required HTML IDs found');
  } else {
    console.log('Status: FAIL - missing exact IDs:');
    for (const id of missing) {
      console.log(&#96;  - MISSING: #&#36;{id}&#96;);
    }
  }
}

auditHtmlIds('Attempt 1 (Buggy HTML)', buggyHtml, requiredIds);
console.log('');
auditHtmlIds('Attempt 2 (Fixed HTML)', fixedHtml, requiredIds);</code></pre>
<h4>Actual output (Node.js simulation)</h4>
<div class="out">=== Attempt 1 (Buggy HTML) ===
Matched: 8/11 required IDs
Status: FAIL - missing exact IDs:
  - MISSING: #sl_category
  - MISSING: #opt_default
  - MISSING: #td_equipmentName_1

=== Attempt 2 (Fixed HTML) ===
Matched: 11/11 required IDs
Status: PASS - all required HTML IDs found</div>
<p>In Attempt 1, the page rendered a nice table and dropdown to human eyes — yet a robot failed 3 checks instantly because <code>CategoryId</code> overwrote <code>sl_category</code>, the default option had no <code>id="opt_default"</code>, and <code>E</code> in <code>td_EquipmentName_1</code> was capitalised. Every chapter from Ch4 onward will drill this habit into muscle memory.</p>

<h3>6. Setting up your machine: exam-room Windows vs MacBook at home</h3>
<p>Many students code on a MacBook at home and take the PE on a Windows desktop at school. Know the exact difference between the two setups on Day 1 so nothing surprises you in Week 8:</p>

<table>
  <thead>
    <tr><th>Tool</th><th>Windows (Exam Room Standard)</th><th>macOS (Coding at Home)</th></tr>
  </thead>
  <tbody>
    <tr><td>SDK &amp; Runtime</td><td><strong>.NET 8.0 SDK</strong> (required by PE): install via Visual Studio 2022 Installer, <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>, or <code>winget install Microsoft.DotNet.SDK.8</code></td><td><strong>.NET 8.0 SDK</strong> for macOS (arm64 installer on Apple Silicon) from <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>, used via <code>dotnet</code> CLI</td></tr>
    <tr><td>IDE / Editor</td><td><strong>Visual Studio 2022</strong> (Community) with "ASP.NET and web development" workload</td><td><strong>VS Code + C# Dev Kit</strong> extension, or <strong>JetBrains Rider</strong> (Visual Studio for Mac was retired on 31/08/2024)</td></tr>
    <tr><td>Database</td><td><strong>Microsoft SQL Server 2019+</strong> (Express/Developer) + <strong>SSMS</strong></td><td>No native macOS SQL Server — run Docker image <code>mcr.microsoft.com/mssql/server:2022-latest</code> and connect using the <strong>MSSQL extension in VS Code</strong> (see warning &amp; command below)</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — macOS Apple Silicon + SQL Server Docker caveat.</strong> Microsoft retired Visual Studio for Mac on 31/08/2024, and SQL Server has no native macOS installer. Running <code>mcr.microsoft.com/mssql/server:2022-latest</code> in Docker on Apple Silicon (M1/M2/M3/M4) relies on <code>amd64</code> emulation (Rosetta in Docker Desktop) — <strong>smooth stability on every Apple Silicon setup is uncertain</strong>. Test it in Week 1, and make sure you practice on a Windows + Visual Studio 2022 + SSMS machine at school well before PE day so Visual Studio shortcuts, Package Manager Console, and SSMS feel completely natural.</p></div>

<p>If you are on macOS with Docker Desktop installed, start SQL Server 2022 bound strictly to localhost (<code>127.0.0.1</code>) using the command below. On Apple Silicon (M1/M2/M3/M4), include <code>--platform linux/amd64</code> and make sure the password meets SQL Server's complexity rule (≥ 8 chars, uppercase, lowercase, digit, symbol). <strong>Note:</strong> this command was <strong>not run on the authoring machine</strong> — run it on your Mac and check <code>docker ps</code> / <code>docker logs prn222-sql</code>:</p>

<pre><code class="language-bash"># macOS SQL Server 2022 container (NOT run on authoring machine)
# Keep --platform linux/amd64 on Apple Silicon Macs (M1/M2/M3/M4)
docker run --platform linux/amd64 -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrong!Passw0rd" -p 127.0.0.1:1433:1433 --name prn222-sql -d mcr.microsoft.com/mssql/server:2022-latest</code></pre>

<p>On either Windows PowerShell or macOS Terminal, these four <code>dotnet</code> CLI commands verify your .NET 8 SDK and scaffold the three project types you will use throughout PRN222 (commands shown from official .NET CLI docs — not executed on this authoring machine):</p>

<pre><code class="language-bash"># Check installed .NET SDKs (confirm an 8.0.x version is listed)
dotnet --list-sdks

# Create a .NET 8 console app (PE Question 1 template)
dotnet new console -n DemoTcpClient -f net8.0

# Create a .NET 8 ASP.NET Core MVC web app (PE Question 2 option A)
dotnet new mvc -n DemoMvc -f net8.0

# Create a .NET 8 ASP.NET Core Razor Pages web app (PE Question 2 option B)
dotnet new razor -n DemoRazor -f net8.0</code></pre>

<p>Once you open a newly created web project, two files matter immediately: <code>appsettings.json</code> (where your SQL Server connection string MUST live) and <code>Program.cs</code> (the entry point, like <code>app.js</code> / <code>server.ts</code> in Express):</p>

<pre><code class="language-json">// DemoWeb/appsettings.json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=LabLendingDB;User Id=sa;Password=YourStrong!Passw0rd;TrustServerCertificate=True;"
  }
}</code></pre>

<div class="callout warn"><p><strong>⚙ Reminder:</strong> Like the Razor snippet above, this C# <code>Program.cs</code> was <strong>NOT compiled or run</strong> on the authoring machine. Notice there is <strong>no</strong> <code>using Microsoft.EntityFrameworkCore;</code> at the top yet: a fresh <code>dotnet new mvc</code> or <code>dotnet new razor</code> project does not have EF Core installed (adding that <code>using</code> early causes compiler error <code>CS0234</code>). You will install <code>Microsoft.EntityFrameworkCore.SqlServer</code> <code>8.0.x</code> and add that <code>using</code> starting in Lesson R.2.</p></div>

<pre><code class="language-csharp">// DemoWeb/Program.cs
// Minimal .NET 8 ASP.NET Core MVC entry point reading appsettings.json
// Note: add "using Microsoft.EntityFrameworkCore;" + Microsoft.EntityFrameworkCore.SqlServer (8.0.x) in Lesson R.2.

var builder = WebApplication.CreateBuilder(args);

// 1. Register MVC services (swap for AddRazorPages() if using Razor Pages)
builder.Services.AddControllersWithViews();

// 2. Read connection string from appsettings.json (MANDATORY for PE Question 2)
var connStr = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

// DbContext registration preview — uncomment only after installing Microsoft.EntityFrameworkCore.SqlServer 8.0.x
// and adding "using Microsoft.EntityFrameworkCore;" in Lesson R.2:
// builder.Services.AddDbContext&lt;AppDbContext&gt;(options =&gt; options.UseSqlServer(connStr));

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}

app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

// 3. Default route: /{controller}/{action}/{id?}
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();</code></pre>

<div class="callout danger"><p><strong>Attacker's perspective — leaking <code>appsettings.json</code> to GitHub or exposing port 1433:</strong> Every semester, student teams push <code>appsettings.json</code> containing a real database password to a public GitHub repository during Group Project or SWP391. Automated scanners watch public commits and harvest credentials in minutes. Likewise, binding a test SQL Server or TCP service to all network interfaces with a weak password invites brute-force scans. <strong>How to defend:</strong> keep local dev servers bound to <code>127.0.0.1</code> (just like the PE TCP server), store real production or cloud passwords in <code>dotnet user-secrets</code> or environment variables instead of Git, and study <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security: Where Secrets Live</a>.</p></div>

<h3>7. How to study each chapter and your term-long project (6 suggested topics + custom choice)</h3>
<p>Watching lectures passively does not survive an 85-minute coding exam. Follow this exact 5-step rhythm for every chapter in PRN222:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Skim the FLM slide</span><span class="lz-d">See what the school covers in those sessions and note unfamiliar terms before class.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Read the web deep-dive</span><span class="lz-d">Learn the mental models, diagrams, traps, and Express/Java comparisons on this site.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Complete the Chapter Lab</span><span class="lz-d">Build the timed hands-on exercise in VS 2022 / CLI and grade yourself with the /10 rubric.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Take the 8-question Quiz</span><span class="lz-d">Drill TE/PT-style code-reading scenarios so theory questions feel automatic.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Ship the Project Milestone</span><span class="lz-d">Add that chapter's feature directly into your term-long project so nothing piles up before Week 10.</span></div>
</div>

<p>Your <strong>term-long project</strong> serves two goals at once: it becomes your <strong>Group Project (25% of your grade)</strong> and it gives you real repetition of every PE skill. Across Milestones 0 through 8, you will assemble the exact layered architecture used in FLM Lab 01/02 and Assignment 01/02:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Presentation + Real-time</span><span class="lz-v">ASP.NET Core MVC (M4), Razor Pages with strict PE-style IDs (M5), Blazor page (M6), and SignalR Hub live updates (M7)</span></div>
  <div class="lz-layer"><span class="lz-k">Services &amp; DI</span><span class="lz-v">Business rules &amp; validation interfaces registered via Dependency Injection (M3), plus Async/Parallel batch export (M2)</span></div>
  <div class="lz-layer"><span class="lz-k">Repositories &amp; DAO</span><span class="lz-v">Data access layer isolating EF Core <code>DbContext</code> from controllers (M0 — matching FLM Lab/Assignment rules)</span></div>
  <div class="lz-layer"><span class="lz-k">SQL Server + TCP + Worker</span><span class="lz-v">2–3 normalized SQL Server tables (M0), a TCP lookup console client/server (M1 — like PE Q1), and a scheduled Worker Service (M8)</span></div>
</div>

<p>Pick <strong>one</strong> of the six suggested topics below — every topic is scoped to <strong>2–3 SQL Server tables + 1 SignalR real-time feature + 1 Worker Service background job</strong> — or propose your own custom topic in row 7 of the table below:</p>

<table>
  <thead>
    <tr><th>#</th><th>Project Topic</th><th>2–3 SQL Server Tables</th><th>Real-Time Feature (SignalR)</th><th>Background Job (Worker Service)</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>FPTU Lab Equipment Lending</strong></td><td><code>Categories</code>, <code>Equipments</code>, <code>BorrowTickets</code></td><td>Live available-stock count updates across all open tabs when a student borrows/returns gear</td><td>Hourly check marking past-due borrow tickets as <code>Overdue</code></td></tr>
    <tr><td>2</td><td><strong>Student Club &amp; Event Hub</strong></td><td><code>Clubs</code>, <code>Events</code>, <code>Registrations</code></td><td>Remaining seat counter updates instantly when students sign up or cancel</td><td>Periodic job closing expired events and logging reminder summaries</td></tr>
    <tr><td>3</td><td><strong>Library Study Room Booking</strong></td><td><code>StudyRooms</code>, <code>Bookings</code>, <code>Students</code></td><td>Live room-availability grid turns green/red immediately on booking changes</td><td>Auto-cancel unconfirmed bookings after 15 minutes</td></tr>
    <tr><td>4</td><td><strong>Campus Facility Issue Desk</strong></td><td><code>Rooms</code>, <code>IssueReports</code>, <code>Technicians</code></td><td>New high-priority issue pops onto the technician dashboard without page refresh</td><td>Scheduled check escalating unresolved issues past SLA</td></tr>
    <tr><td>5</td><td><strong>Faculty Football Tournament</strong></td><td><code>Teams</code>, <code>Matches</code>, <code>MatchEvents</code></td><td>Live scoreboard and goal feed pushed to spectator pages</td><td>Background job recalculating group standings snapshot and archiving finished matches</td></tr>
    <tr><td>6</td><td><strong>SWP391 Topic &amp; Mentor Tracker</strong></td><td><code>Mentors</code>, <code>Topics</code>, <code>GroupApplications</code></td><td>Instant topic-slot status broadcast when a team reserves a mentor's topic</td><td>Weekly worker flagging teams missing progress submissions</td></tr>
    <tr><td>7</td><td><strong>Custom Topic (Your Own Choice)</strong></td><td>2–3 related tables with PK/FK &amp; seed SQL</td><td>1 live broadcast feature when rows change</td><td>1 scheduled background maintenance or API-polling task</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>Your first milestone starts today:</strong> Pick one topic from rows 1–6 or draft your own 2–3 table custom idea using row 7 of the table above, share it with your team if you are doing Group Project together, and <strong>register your final project topic below</strong> before moving to Lesson R.1!</p></div>

<h3>▶ Type it on your machine</h3>
<p>Do this quick 10-minute environment check right now so your tools are proven working before Lesson R.1:</p>
<ol>
  <li><strong>On Windows (exam-room setup):</strong> If you do not have .NET 8 SDK yet, install it via Visual Studio 2022 Installer ("ASP.NET and web development" workload), <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>, or <code>winget install Microsoft.DotNet.SDK.8</code>. Open <strong>Visual Studio 2022</strong> → Create a new project → choose <strong>ASP.NET Core Web App (Razor Pages)</strong> or <strong>ASP.NET Core Web App (Model-View-Controller)</strong> → name it <code>Prn222Hello</code> → pick Framework <strong>.NET 8.0 (Long Term Support)</strong> → click Create. Press <code>F5</code> (or Ctrl+F5) to confirm <code>https://localhost:&lt;port&gt;</code> opens, then open <strong>SSMS</strong> and connect to your local SQL Server instance.</li>
  <li><strong>On macOS (home setup):</strong> Download and install the macOS <strong>.NET 8.0 SDK</strong> from <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>. Open Terminal, run <code>dotnet --list-sdks</code> to confirm an <code>8.0.x</code> SDK appears, then run <code>dotnet new razor -n Prn222Hello -f net8.0</code>, <code>cd Prn222Hello</code>, and open the folder in VS Code (with C# Dev Kit) or Rider. Run <code>dotnet run</code> and open the printed <code>http://localhost:&lt;port&gt;</code> URL. Also test the <code>docker run</code> SQL Server 2022 command from Section 6 and connect via the VS Code <strong>MSSQL</strong> extension.</li>
  <li><strong>Inspect two files:</strong> Open <code>Program.cs</code> and <code>appsettings.json</code>. Spot where <code>AddRazorPages()</code> (or <code>AddControllersWithViews()</code>) sits, and open browser DevTools → <strong>Elements</strong> tab to practice searching for an element by <code>id</code>.</li>
  <li><strong>(Optional — requires Node.js ≥ 18) Run the two Node helper scripts:</strong> Run <code>node -v</code> to confirm Node ≥ 18 is installed. Create two local files <code>01-check-pe-ids.mjs</code> and <code>02-calc-pass-score.mjs</code> by copying the full scripts printed in Sections 4 and 5, then run <code>node 01-check-pe-ids.mjs</code> and <code>node 02-calc-pass-score.mjs</code>. Modify one HTML <code>id</code> in <code>fixedHtml</code> or change a score in <code>cases</code> to watch the output react immediately.</li>
</ol>

<h3>🎯 What the exam asks</h3>
<p>Even before writing complex C#, these four scenarios mirror the exact rules that decide whether students pass or lose points in PRN222:</p>
<ol>
  <li><strong>Pass-rule scenario (TE/Syllabus):</strong> A student attends 90% of sessions and earns Assignment 9.0, Group Project 8.5, Progress Test 8.0, PE 7.5, and TE 3.8. Their weighted average is 6.84. Do they pass PRN222?
    <br /><strong>Answer:</strong> <strong>No — FAIL.</strong> FLM requires <em>all</em> of: Attendance ≥ 80%, on-going &gt; 0, PE &gt; 0, <strong>TE ≥ 4.0</strong>, and Total ≥ 5.0. A 3.8 on TE triggers a retake regardless of the 6.84 average.</li>
  <li><strong>PE Question 2 config scenario:</strong> After running <code>Scaffold-DbContext</code>, EF Core puts the SQL Server connection string inside <code>OnConfiguring</code>. The student runs the web app locally and everything displays properly, so they publish and submit without editing <code>appsettings.json</code>. What score does Question 2 receive?
    <br /><strong>Answer:</strong> <strong>0 points.</strong> The PE instructions explicitly state: zero marks are awarded if the database connection string is not stored in <code>appsettings.json</code>.</li>
  <li><strong>PE Question 2 DOM scenario:</strong> The exam requires a dropdown with <code>id="sl_product"</code>. The student writes <code>&lt;select asp-for="SelectedProductId"&gt;</code> without an explicit <code>id</code> attribute. What happens during automated grading?
    <br /><strong>Answer:</strong> The Tag Helper generates <code>id="SelectedProductId"</code> instead of <code>id="sl_product"</code>. The grading tool looks up <code>#sl_product</code>, finds nothing, and marks the filter feature failed. <strong>Fix:</strong> explicitly write <code>id="sl_product"</code> on the <code>&lt;select&gt;</code> tag and verify in browser DevTools → Elements.</li>
  <li><strong>PE Question 1 &amp; Submission scenario:</strong> To speed up coding, a student installs <code>Newtonsoft.Json</code> via NuGet (when it was not in the starter solution) and opens one <code>TcpClient</code> outside the <code>while</code> loop to reuse across commands. Name both fatal problems.
    <br /><strong>Answer:</strong> (a) Adding any NuGet package violates the exam rules and makes the submission invalid — use the built-in <code>System.Text.Json</code> instead; (b) The given TCP server closes the connection after each response, so reusing one <code>TcpClient</code> breaks on the second command (must create a new <code>TcpClient</code> per command inside the loop).</li>
</ol>

<h3>How companies do it in practice</h3>
<p>In enterprise and outsourcing teams (for example .NET delivery units at FPT Software), the habits drilled by PRN222 map straight to daily production engineering:</p>
<ul>
  <li><strong>LTS upgrade cadence:</strong> Production teams standardise on Long-Term Support releases (.NET 8 LTS → .NET 10 LTS) and avoid deploying end-of-life runtimes to production servers.</li>
  <li><strong>Strict config separation:</strong> Local connection strings sit in <code>appsettings.Development.json</code> or <code>dotnet user-secrets</code>, while staging and production inject connection strings via environment variables or a secret manager — never hardcoded in C#.</li>
  <li><strong>Layered architecture:</strong> Separating Web Controllers/Pages → Services → Repositories → EF Core DbContext (exactly like FLM Lab 01/02 and Assignment 01/02) lets teams write unit tests against mock repositories and swap business logic without breaking controllers.</li>
  <li><strong>Release builds in CI:</strong> Deployment pipelines run <code>dotnet publish -c Release</code> to emit optimised binaries — the exact command you practice before submitting PE via PEA_Client.</li>
</ul>
<div class="note-ct"><p><strong>Connection to <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code> (Node.js/Express + TypeScript + Prisma + PostgreSQL in Docker), secrets live in environment files outside Git, Express middleware guards routes in order, and Prisma maps SQL tables to typed models. In PRN222 you will recognize every single one of those patterns — just written with <code>appsettings.json</code>, ASP.NET Core middleware, and EF Core on SQL Server.</p></div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>".NET Framework vs .NET Core vs .NET 8/10 — what is the difference, and why do teams migrate?"</strong>
    <br /><em>Short answer:</em> .NET Framework is the older Windows-only platform. .NET Core rebuilt it as open-source and cross-platform (Windows/Linux/macOS) with higher performance. Starting at .NET 5 Microsoft unified the name into .NET — today teams target LTS versions (.NET 8 / .NET 10) to deploy cheaply on Linux containers and receive active security patches.</li>
  <li><strong>"In ASP.NET Core, when would you pick MVC, Razor Pages, or Blazor?"</strong>
    <br /><em>Short answer:</em> Both MVC and Razor Pages are server-rendered HTML — MVC splits by Controllers/Views/Models (great for classic multi-action resources), while Razor Pages groups each page's markup and handler together (less boilerplate for form/CRUD pages). Blazor lets C# teams build interactive component UIs via SignalR (Server) or WebAssembly without writing a separate JS SPA framework.</li>
  <li><strong>"Why shouldn't you hardcode a SQL Server connection string inside your C# DbContext?"</strong>
    <br /><em>Short answer:</em> Hardcoding forces a code edit and rebuild every time the app moves from dev to staging/production, and leaks credentials straight into Git history. Reading from <code>IConfiguration</code> (<code>appsettings.json</code> overridden by environment variables) keeps secrets out of source code and lets ops change environments cleanly.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Verify your development environment: on Windows, confirm Visual Studio 2022 + .NET 8.0 SDK + SQL Server + SSMS open cleanly; on Mac, run <code>dotnet --list-sdks</code> and check whether an <code>8.0.x</code> SDK is installed (and note your SQL Server Docker plan).</li>
  <li>Create a throwaway .NET 8 Razor Pages or MVC project (<code>Prn222Hello</code>), launch it locally, and inspect <code>Program.cs</code> and <code>appsettings.json</code>.</li>
  <li><em>(Optional, requires Node ≥ 18)</em> Copy the full scripts from Sections 4 and 5 into local files <code>01-check-pe-ids.mjs</code> and <code>02-calc-pass-score.mjs</code> and run <code>node 01-check-pe-ids.mjs</code> and <code>node 02-calc-pass-score.mjs</code>. Break one <code>id</code> in <code>fixedHtml</code> on purpose and verify the checker catches it.</li>
  <li>Browse the <a href="/exam?course=PRN222">PRN222 Exam Room</a> for 5 minutes just to see the visual layout of a real PE paper (Q1 TCP table + Q2 HTML ID summary table) — do not try to solve it yet.</li>
  <li>Choose your term-long project topic from the 6 suggestions (or define your custom 2–3 table topic + 1 SignalR feature + 1 Worker job) and write down its 3 table names.</li>
</ol>
<p><strong>Done when:</strong> you have verified a working .NET 8 SDK on your machine, seen the exact output of both Node self-check scripts, located <code>appsettings.json</code> and <code>Program.cs</code> inside a fresh project, and locked in one term-long project topic ready for Review Milestone 0.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">.NET SDK</span><span class="v">The software development kit containing the C# compiler, <code>dotnet</code> CLI, project templates, and runtime needed to build and publish .NET apps.</span></div>
  <div class="kv"><span class="k">LTS / STS</span><span class="v">Long-Term Support (3 years of patches, even versions like .NET 8 and .NET 10) vs Standard-Term Support (shorter support window, odd versions like .NET 9).</span></div>
  <div class="kv"><span class="k">ASP.NET Core</span><span class="v">Microsoft's cross-platform, open-source web framework on .NET supporting MVC, Razor Pages, Blazor, Web API, and SignalR.</span></div>
  <div class="kv"><span class="k">EF Core (Entity Framework Core)</span><span class="v">The official .NET Object-Relational Mapper (ORM) that maps C# classes and LINQ queries to SQL Server tables and queries.</span></div>
  <div class="kv"><span class="k">Connection String</span><span class="v">The configuration text specifying database server, database name, credentials, and TLS options — mandatory inside <code>appsettings.json</code> in PRN222 PE.</span></div>
  <div class="kv"><span class="k">SignalR</span><span class="v">An ASP.NET Core library for real-time server-to-client push communication, automatically negotiating WebSockets, SSE, or Long Polling.</span></div>
  <div class="kv"><span class="k">Worker Service</span><span class="v">A long-running .NET background application (built on Generic Host and <code>BackgroundService</code>) for scheduled or continuous jobs without a web UI.</span></div>
  <div class="kv"><span class="k">dotnet publish</span><span class="v">The CLI command that compiles and packages your app and its dependencies into a deployable folder — required with <code>-c Release -o ./Q1_&lt;account&gt;</code> in the PE.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>PRN222 bridges you from single-machine desktop C# (PRN212) to networked, multi-user .NET systems: Networking, Async/Parallel, DI, MVC, Razor Pages, Blazor, SignalR, and Worker Services.</li>
  <li>.NET evolved from Windows-only .NET Framework → cross-platform .NET Core → unified .NET 5+ → .NET 8 LTS (ended 10/11/2026) → .NET 10 LTS; PRN222 PE requires <strong>.NET 8.0</strong>, and every concept transfers cleanly to .NET 10.</li>
  <li>To pass PRN222 you must meet every threshold simultaneously: Attendance ≥ 80%, all on-going &gt; 0, <strong>PE &gt; 0</strong>, <strong>TE ≥ 4.0</strong>, and Total ≥ 5.0.</li>
  <li>The 85-minute PE is graded by automation: Question 1 (4 pts) is a .NET 8 TCP client opening one new connection per command; Question 2 (6 pts) is a web app graded strictly by exact URLs, exact HTML <code>id</code>s, and a connection string in <code>appsettings.json</code>, with zero added NuGet packages.</li>
  <li>Mac users should use .NET 8 SDK + VS Code (C# Dev Kit) or Rider at home, watch out for SQL Server Docker emulation on Apple Silicon, and practice on Windows + Visual Studio 2022 + SSMS before exam day.</li>
  <li>Pick one term-long project topic today (2–3 SQL tables + 1 SignalR feature + 1 Worker job) and build it piece by piece across Chapters 0–8 so Group Project (25%) and PE prep happen together.</li>
</ul>

<h3>📚 Complete references &amp; materials</h3>
<p><strong>Official school textbooks &amp; slides (FLM <code>sylID 13892</code>):</strong> Log in to <code>flm.fpt.edu.vn</code> with your FPTU account to download the official Chapter 01–08 slides, Lab 01/02, and Assignment 01/02. Primary print references listed in the syllabus: <strong>Mark J. Price</strong>, <em>C# 12 and .NET 8 – Modern Cross-Platform Development Fundamentals</em> (Packt, 8th Edition, 2023, ISBN <code>9781837635870</code> — Chapters 12, 13, and 15 map directly to MVC, Razor Pages, and Blazor) and <strong>Joseph Albahari</strong>, <em>C# 12 in a Nutshell</em> (O'Reilly, 2024, ISBN <code>9781098147440</code>).</p>

<a class="link-card" href="/exam?course=PRN222">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">PRN222 Exam Room — Real PE &amp; FE Papers</span><span class="lc-sub">Inspect real SU26 PE and TE exam formats (TCP client spec + HTML ID tables) so you know the exact target from Day 1.</span></span>
</a>
<a class="link-card" href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-d9-1-csharp-hien-dai">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: R.1 — Modern C# 12 you will read every day in PRN222</span><span class="lc-sub">Refresh Program.cs top-level statements, nullable types, LINQ, records, using/IDisposable, and System.Text.Json before Ch1.</span></span>
</a>
<a class="link-card" href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-0-0-tai-lieu">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Lesson 0.0 — PRN222 Materials, Books &amp; YouTube Channels</span><span class="lc-sub">Quick index of extra books, official YouTube channels (.NET, Nick Chapsas, IAmTimCorey), and tooling links.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/dotnet/core/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Introduction to .NET (FLM Main Material)</span><span class="lc-sub">Official architecture overview of the cross-platform .NET runtime, SDK, and libraries.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/introduction-to-aspnet-core?view=aspnetcore-8.0" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Introduction to ASP.NET Core 8.0</span><span class="lc-sub">Official guide comparing MVC, Razor Pages, Blazor, middleware, and Kestrel on .NET 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/ef/core/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Entity Framework Core (FLM Main Material)</span><span class="lc-sub">Official documentation for DbContext, Database-First scaffolding, LINQ queries, and SQL Server provider.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction?view=aspnetcore-8.0" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Introduction to ASP.NET Core SignalR 8.0</span><span class="lc-sub">Official guide to Hubs, real-time transport negotiation, and JavaScript/.NET clients.</span></span>
</a>
<a class="link-card" href="https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Microsoft — Official .NET &amp; .NET Core Support Policy</span><span class="lc-sub">Authoritative release and end-of-support dates for .NET 8 LTS, .NET 9 STS, and .NET 10 LTS.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">PRN222 · Mục 0 · Bài 0.5 · Bắt đầu tại đây</span>
<h2>Trước khi tạo project ASP.NET Core đầu tiên: PRN222 thật sự dạy gì, máy chấm PE thế nào, và dự án bạn xây suốt kỳ</h2>
<p class="lead">Chào mừng bạn tới <strong>PRN222</strong> (Lập trình ứng dụng đa nền tảng nâng cao với .NET). Ở PRN212 bạn đã viết C# và giao diện desktop trên một máy; sang PRN222 bạn bước ra tầng <strong>mạng, ứng dụng web (MVC, Razor Pages, Blazor), giao tiếp thời gian thực (SignalR) và dịch vụ chạy nền (Worker Service)</strong> trên .NET 8 và SQL Server. Đọc kỹ bài này một lần trước khi gõ dòng code đầu tiên — bạn sẽ nắm trọn lịch 66 buổi, cách tính điểm qua môn, cách <strong>máy chấm PE tự động</strong> kiểm bài của bạn, và chọn ngay một đề tài dự án xây xuyên suốt học kỳ.</p>
<p>Bài này triển khai sâu hơn phần định hướng ở <strong>slide FLM buổi 1</strong> (<em>Course Introduction</em>) và bổ sung cho hai bài khung tóm tắt đã có sẵn là <a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-0-1-overview">Bài 0.1 (Tổng quan môn)</a> và <a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-0-0-tai-lieu">Bài 0.0 (Tài liệu tham khảo)</a>. Không có phần nào là lý thuyết suông để đọc cho vui — từng mục dưới đây quyết định trực tiếp chuyện bạn học nhàn hay mệt, qua bài thi thực hành <strong>PE 85 phút</strong>, qua bài thi lý thuyết <strong>TE 50 câu</strong>, và trả lời tự tin khi đi phỏng vấn OJT/Junior .NET.</p>

<h3>1. PRN222 là gì — và lịch sử .NET trong một bức tranh dễ nhớ</h3>
<p>Hãy hình dung sự khác nhau giữa <strong>PRN212</strong> và <strong>PRN222</strong> như chuyện mở một quầy bán cà phê tự động đặt một góc phòng so với vận hành cả một quán cà phê có kết nối mạng. Ở PRN212, bạn làm ứng dụng desktop (WPF) chạy trên đúng một máy Windows: một người bấm nút, app gọi SQL Server, màn hình trên máy đó đổi. Sang PRN222, mã C# của bạn phục vụ nhiều người cùng lúc qua mạng và tự chạy được nhiều việc phía sau:</p>
<ul>
  <li><strong>Đường dây liên lạc (Chương 1 — Networking / Lập trình mạng):</strong> chương trình gửi nhận byte trực tiếp qua TCP, UDP và gọi web server qua HTTP.</li>
  <li><strong>Căn bếp nhiều đầu bếp (Chương 2 — Async &amp; Parallel / Bất đồng bộ &amp; Song song):</strong> xử lý nhiều thao tác chờ mạng/CSDL và tính toán đa nhân mà không làm treo server.</li>
  <li><strong>Hệ thống ổ cắm tháo lắp nhanh (Chương 3 — Dependency Injection / Tiêm phụ thuộc):</strong> lắp ghép các dịch vụ qua interface thay vì rải <code>new</code> khắp nơi.</li>
  <li><strong>Ba kiểu mặt tiền cửa hàng (Chương 4, 5, 6 — MVC, Razor Pages, Blazor):</strong> ba cách chính thống của ASP.NET Core để xây ứng dụng web nối SQL Server.</li>
  <li><strong>Bảng gọi món nhảy số tức thì (Chương 7 — SignalR):</strong> đẩy dữ liệu thời gian thực (real-time) xuống mọi tab trình duyệt đang mở mà không cần bấm F5.</li>
  <li><strong>Đội kiểm kho ca đêm (Chương 8 — Worker Service / Dịch vụ chạy nền):</strong> chương trình chạy ngầm định kỳ (dọn dữ liệu, nhắc hạn, gọi API) dù chẳng ai mở trình duyệt.</li>
</ul>
<div class="callout ok"><p><strong>Lưu ý nhỏ khi mở slide buổi 1 trên FLM:</strong> Khi bạn tải tệp <code>PRN222-Course Introduction.pptx</code> trên FLM, bạn sẽ thấy slide 4–6 vẫn còn ghi "PRN211", "WPF" và "XML" — đây là vết cũ từ bản giáo trình PRN221 trước đây. Hãy bám theo <strong>syllabus FLM đang hiệu lực</strong> (<code>sylID 13892</code>, quyết định <code>1402/QĐ-ĐHFPT</code> ngày 12/12/2025) và bộ slide thật từ Chương 01 đến Chương 08: môn tiên quyết là <strong>PRN212</strong>, và nội dung thật gồm 8 chương mạng, async/parallel, DI, MVC, Razor Pages, Blazor, SignalR và Worker Service.</p></div>

<p>Để không bị rối khi đọc tài liệu Microsoft hay tin tuyển dụng (nơi người ta cứ gọi lẫn .NET Framework, .NET Core rồi .NET 8/10), hãy nhớ đúng 4 mốc lịch sử đã kiểm chứng của .NET:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mốc 1</span><span class="lz-t">.NET Framework (chỉ chạy Windows)</span><span class="lz-d">Thế hệ đời đầu chỉ chạy trên Windows (WinForms, WPF, ASP.NET MVC 5 trên IIS). Vẫn tồn tại trong Windows để giữ app cũ, nhưng không còn nhận tính năng web đa nền tảng mới.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 2</span><span class="lz-t">.NET Core (mã nguồn mở, đa nền tảng)</span><span class="lz-d">Microsoft viết lại từ đầu bộ chạy (runtime) và khung web ASP.NET Core theo hướng mã nguồn mở, chạy được trên Windows, Linux và macOS.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 3</span><span class="lz-t">.NET 5 (hợp nhất tên gọi)</span><span class="lz-d">Bỏ chữ "Core" trong tên nền tảng (nhảy thẳng lên số 5 để tránh nhầm với .NET Framework 4.x), gom web, desktop, cloud về chung một bộ SDK.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 4</span><span class="lz-t">.NET 8 LTS &amp; .NET 10 LTS</span><span class="lz-d"><strong>.NET 8 (LTS — hỗ trợ dài hạn)</strong> ra mắt 14/11/2023 và <strong>hết hỗ trợ 10/11/2026</strong> (.NET 9 STS ra 12/11/2024, cũng hết hỗ trợ 10/11/2026). <strong>.NET 10 (LTS)</strong> ra mắt 11/11/2025, hỗ trợ tới 14/11/2028.</span></div>
</div>

<div class="callout warn"><p><strong>Phiên bản đi thi vs. phiên bản làm dự án mới:</strong> Theo trang chính sách hỗ trợ chính thức của Microsoft, <strong>.NET 8 đã hết hỗ trợ từ ngày 10/11/2026</strong>; dự án mới ngoài trường nên dùng <strong>.NET 10 LTS</strong>. Tuy nhiên, syllabus PRN222 và đề thi PE thật vẫn <strong>bắt buộc .NET 8.0</strong> (C# 12). Vì vậy toàn bộ mã C# trong môn này viết chuẩn .NET 8 để khớp phòng thi 100% — và toàn bộ API cốt lõi của ASP.NET Core, EF Core, SignalR, Worker Service bạn học ở đây đều dùng lại mượt trên .NET 10.</p></div>

<h3>2. PRN222 khác gì Express/Node (SDN302), Spring Boot và Java Servlet/JSP (PRJ301)?</h3>
<p>Nếu bạn học chuyên ngành hẹp Node.js/Express (từ <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> hoặc đã từng đụng <code>cuongthai.com</code>), bạn đang có lợi thế rất lớn: mọi khái niệm HTTP (request, response, route, middleware, cookie, session) hoàn toàn giống nhau, chỉ khác "đồ nghề có sẵn" của nền tảng.</p>
<p>Hãy liên tưởng chuyện thuê phòng trọ. <strong>Express</strong> giống một căn phòng trống: nhẹ, vào ở ngay được, nhưng bạn tự mua từng món đồ — tự chọn ORM (Prisma/Mongoose), tự gắn thư viện validate, tự chọn Socket.IO nếu cần real-time, tự truyền phụ thuộc bằng tay. <strong>ASP.NET Core</strong> và <strong>Spring Boot</strong> giống căn hộ đầy đủ nội thất: chủ nhà đã lắp sẵn DI container (bộ chứa tiêm phụ thuộc), hệ thống đọc cấu hình (configuration), ghi log, kiểm tra dữ liệu đầu vào (validation), chống giả mạo form (anti-forgery), ORM chính chủ (EF Core / Spring Data JPA) và thư viện real-time. Còn <strong>Java Servlet/JSP</strong> (môn <a href="/academy/courses/java-web-application-development">PRJ301</a>) giống căn phòng thô đời cũ: bạn phải tự bắt <code>HttpServletRequest</code>, tự chuyển trang và tự viết JDBC ở tầng thấp hơn.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>ASP.NET Core (.NET 8)</th><th>Express / Node.js (SDN302)</th><th>Spring Boot (Java)</th><th>Java Servlet / JSP (PRJ301)</th></tr>
  </thead>
  <tbody>
    <tr><td>Ngôn ngữ &amp; kiểu dữ liệu</td><td>C# 12 (biên dịch, kiểu tĩnh chặt)</td><td>JavaScript / TypeScript (thông dịch/JIT)</td><td>Java (biên dịch, kiểu tĩnh chặt)</td><td>Java (biên dịch, kiểu tĩnh chặt)</td></tr>
    <tr><td>DI Container có sẵn</td><td>Có sẵn (<code>IServiceCollection</code>)</td><td>Không có sẵn (truyền tay hoặc dùng NestJS)</td><td>Có sẵn (IoC / Bean)</td><td>Không có sẵn (tự <code>new</code> hoặc factory)</td></tr>
    <tr><td>Đường ống request</td><td>Middleware <code>app.Use…</code> + web server Kestrel</td><td>Middleware <code>app.use(…)</code></td><td>Filter / Interceptor + Tomcat nhúng</td><td><code>Filter</code> + <code>HttpServlet</code> trên Tomcat</td></tr>
    <tr><td>ORM chính</td><td>Entity Framework Core (LINQ to Entities)</td><td>Gói ngoài (Prisma, Mongoose, Sequelize)</td><td>Spring Data JPA / Hibernate</td><td>JDBC thuần (<code>PreparedStatement</code>)</td></tr>
    <tr><td>Real-time tích hợp</td><td>SignalR (có sẵn trong ASP.NET Core)</td><td>Gói ngoài (Socket.IO, <code>ws</code>)</td><td>Spring WebSocket / STOMP</td><td>WebSocket API thuần / tự nối</td></tr>
    <tr><td>Cách làm giao diện web</td><td>MVC, Razor Pages, Blazor</td><td>Thường làm JSON API + React/Next.js (hoặc EJS)</td><td>Thymeleaf hoặc REST API + SPA</td><td>JSP + JSTL</td></tr>
  </tbody>
</table>

<p>Ngay bên trong ASP.NET Core, PRN222 dạy <strong>ba mô hình làm giao diện web</strong> (Chương 4, 5 và 6), và đề PE Câu 2 cho bạn tự chọn một trong ba. Nhìn bảng này một lần để chọn đúng vũ khí:</p>

<table>
  <thead>
    <tr><th>Mô hình</th><th>Tổ chức tệp</th><th>Mã C# chạy ở đâu</th><th>Hợp với bài toán nào</th><th>Ưu/nhược khi đi thi PE Câu 2</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>ASP.NET Core MVC</strong> (Ch4)</td><td>Tách 3 thư mục <code>Models/</code>, <code>Views/&lt;Tên&gt;/</code>, <code>Controllers/</code></td><td>Trên server (sinh HTML)</td><td>Web quản lý nhiều màn hình; quen tay nếu đã học PRJ301 / Laravel</td><td>Rất chắc chắn; dùng attribute routing ra đúng URL <code>/Review/List</code>; hơi nhiều tệp để nhảy qua lại.</td></tr>
    <tr><td><strong>Razor Pages</strong> (Ch5)</td><td>Gom theo từng trang: <code>Pages/Review/List.cshtml</code> đi kèm <code>List.cshtml.cs</code></td><td>Trên server (sinh HTML)</td><td>Web quản lý bảng + form, đường dẫn thư mục khớp thẳng URL</td><td><strong>Nhanh nhất cho PE với nhiều sinh viên:</strong> tạo tệp <code>Pages/Review/List.cshtml</code> là tự có URL <code>/Review/List</code>, gắn <code>id</code> HTML rất gọn.</td></tr>
    <tr><td><strong>Blazor</strong> (Ch6)</td><td>Component (thành phần) <code>.razor</code> gộp HTML + <code>@code</code></td><td>Trên server qua mạch SignalR, hoặc trên trình duyệt bằng WebAssembly</td><td>Dashboard tương tác mạnh cho đội C# không muốn viết nhiều JS</td><td>Dễ vướng lỗi hơn trong 85 phút PE nếu quên render mode tương tác hoặc quên <code>IDbContextFactory</code>; vẫn bắt buộc xuất đúng từng <code>id</code> HTML.</td></tr>
  </tbody>
</table>

<h3>3. Cần nền gì trước — học xong làm được gì — ai dùng thật — và học kèm khoá nào?</h3>
<p><strong>Kiến thức nền cần trước:</strong> PRN222 đứng trên ba nền tảng: <a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a> (C#, hướng đối tượng OOP, LINQ cơ bản, EF Core cơ bản), <a href="/academy/courses/introduction-to-databases">DBI202</a> (SQL Server: bảng, khoá chính/khoá ngoại, <code>JOIN</code>, <code>GROUP BY</code>), và <a href="/academy/courses/web-design">WED201c</a> (HTML bảng, form, thẻ <code>&lt;select&gt;</code>, thuộc tính <code>id</code> và <code>name</code>). Nếu bạn hơi quên C# hay EF Core từ kỳ trước thì đừng lo: ngay sau bài này có trọn cụm <strong>Ôn nền R.1–R.5</strong> (khớp buổi 2 FLM) nhắc lại từ đầu C# 12 và cách scaffold EF Core từ script SQL Server.</p>

<p><strong>Học xong làm được gì &amp; vị trí việc làm:</strong> Hết 66 buổi, bạn tự tay dựng được ứng dụng web quản lý nối SQL Server theo kiến trúc 3 lớp (BusinessObjects / DataAccessObjects / Repositories / Services + Web), viết chương trình TCP client/server, thêm cập nhật real-time bằng SignalR và viết Worker Service chạy nền trên Windows/Linux. Ở thị trường phần mềm Việt Nam — đặc biệt tại các công ty outsource lớn như FPT Software, hoặc mảng ngân hàng, ERP, kho vận — vị trí <strong>Fresher / Junior .NET Developer</strong> tuyển quanh năm với đúng bộ kỹ năng C# + ASP.NET Core + EF Core + SQL Server. Dù chuyên ngành hẹp của bạn là Node.js, nắm chắc thêm .NET giúp bạn mở rộng gấp đôi cơ hội vào dự án OJT thật và tự tin hơn hẳn về kiến trúc phần mềm.</p>

<p><strong>Hệ thống lớn thật trong hệ sinh thái .NET / ASP.NET:</strong> .NET không phải công nghệ chỉ dùng để thi trên lớp. Hai nguồn mã nguồn mở công khai cho thấy quy mô thật của hệ sinh thái .NET / ASP.NET:</p>
<ul>
  <li><strong>NuGet.org:</strong> Kho thư viện chính thức của toàn hệ sinh thái .NET do Microsoft vận hành, mã nguồn mở tại <a href="https://github.com/NuGet/NuGetGallery" target="_blank" rel="noopener">github.com/NuGet/NuGetGallery</a>. Dự án này được xây dựng trong hệ sinh thái ASP.NET / .NET (lâu nay là ASP.NET trên .NET Framework, không phải ASP.NET Core), phục vụ tìm kiếm và tải gói thư viện cho lập trình viên toàn cầu.</li>
  <li><strong>Stack Overflow &amp; Stack Exchange:</strong> Nền tảng hỏi đáp lập trình lâu năm chạy trong hệ sinh thái .NET / ASP.NET; đội kỹ thuật của họ công khai mã nguồn các thư viện .NET lõi dùng trực tiếp cho hạ tầng của mình như <a href="https://github.com/StackExchange/Dapper" target="_blank" rel="noopener">github.com/StackExchange/Dapper</a> (tỉ lệ cụ thể từng dịch vụ nội bộ đang chạy phiên bản nào hiện không chốt tại đây). Để xem thêm các trường hợp doanh nghiệp dùng .NET / ASP.NET Core hiện đại, xem trang chính thức <a href="https://dotnet.microsoft.com/en-us/platform/customers" target="_blank" rel="noopener">.NET Customer Showcase</a> của Microsoft.</li>
</ul>

<p><strong>Bản đồ học kèm (trước — song song — sau) trên web:</strong> PRN222 tự đủ để bạn học từ gốc tới qua thi; chỗ nào bạn muốn hiểu sâu thêm phần nền hoặc so sánh với thế giới Node.js/bảo mật, hãy đi theo bản đồ này:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Học trước PRN222</span><span class="v"><a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a> (C#, OOP, EF Core nền), <a href="/academy/courses/introduction-to-databases">DBI202</a> (SQL Server), <a href="/academy/courses/web-design">WED201c</a> (HTML/CSS form).</span></div>
  <div class="kv"><span class="k">Học kèm Chương 1 (Mạng)</span><span class="v">Muốn hiểu sâu cổng, socket và bắt tay TCP? Xem <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-1-4-cong-socket">Mạng cho Dev: Cổng &amp; Socket</a> và <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-1-bat-tay">Bắt tay ba bước TCP</a>.</span></div>
  <div class="kv"><span class="k">Học kèm Chương 4–5 (Web &amp; Bảo mật)</span><span class="v">Đối chiếu với <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> / <a href="/academy/courses/java-web-application-development">PRJ301</a>, và nắm phòng thủ ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">SQL Injection</a>, <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF</a>, <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bí mật &amp; Cấu hình</a>.</span></div>
  <div class="kv"><span class="k">Học kèm Chương 7 (SignalR)</span><span class="v">So sánh real-time phía Node tại <a href="/courses/socket-io/learn?lessonSlug=io-0-0-start-here-1">Socket.IO: Realtime là gì</a> và <a href="/courses/socket-io/learn?lessonSlug=io-0-2-long-poll">Vì sao Long-Polling vẫn tồn tại</a>.</span></div>
  <div class="kv"><span class="k">Chạy SQL Server trên Mac</span><span class="v">Cần nền Docker để chạy container SQL Server? Đọc <a href="/courses/docker/learn?lessonSlug=dk-0-3-nam-phut">Docker 5 phút đầu tiên</a> và <a href="/courses/docker/learn?lessonSlug=dk-3-4-da-kien-truc">Ảnh đa kiến trúc</a>.</span></div>
  <div class="kv"><span class="k">Học tiếp sau PRN222</span><span class="v">Nối thẳng lên <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net">PRN232</a> (Web API, OData, JWT, gRPC trên .NET) và áp vào <a href="/academy/courses/software-architecture-and-design">SWD392</a>, đồ án nhóm <a href="/academy/courses/software-development-project">SWP391</a>.</span></div>
</div>

<h3>4. Lịch học 66 buổi FLM, 8 chương và cách tính điểm qua môn</h3>
<p>Phần này ứng trực tiếp với <strong>slide FLM Course Introduction (buổi 1)</strong> và syllabus chính thức <code>sylID 13892</code> (3 tín chỉ, 150 giờ học = 49,5 giờ trên lớp + 145 phút thi cuối kỳ + 98,1 giờ tự học, học offline 66 buổi). Bạn bắt buộc đi học <strong>từ 80% số buổi trở lên</strong> — nghỉ quá 20% là bị cấm thi cuối kỳ dù điểm quá trình có cao tới đâu.</p>

<table>
  <thead>
    <tr><th>Buổi</th><th>Nội dung trên FLM</th><th>CLO</th><th>Bài trên web &amp; Mốc cần nộp</th></tr>
  </thead>
  <tbody>
    <tr><td>B1–B3</td><td>Giới thiệu môn · Ôn C# &amp; EF Core · Giới thiệu Group Project</td><td>CLO1</td><td>Bài 0.5 + Ôn nền R.1–R.5 · Lập nhóm 3–5 SV &amp; chọn đề tài</td></tr>
    <tr><td>B4–B9</td><td>Chương 01: Lập trình mạng (Networking)</td><td>CLO1</td><td>Bài 1.2–1.7 (TCP/UDP/HttpClient — <strong>PE Câu 1 nằm trọn ở đây</strong>)</td></tr>
    <tr><td>B10–B13</td><td>Chương 02: Async &amp; Parallel · Project Assistant 1</td><td>CLO1</td><td>Bài 2.2–2.6 (TPL, PLINQ, <code>async</code>/<code>await</code>)</td></tr>
    <tr><td>B14–B18</td><td>Chương 03: Dependency Injection</td><td>CLO1</td><td>Bài 3.2–3.6 (SOLID, Transient/Scoped/Singleton — rất nhiều câu TE)</td></tr>
    <tr><td>B19–B27</td><td>Chương 04: ASP.NET Core MVC · Lab 01 · Assignment 01 · <strong>PT1</strong></td><td>CLO2</td><td>Bài 4.2–4.8 · Lab 01 (ProductManagement MVC) · Assignment 01 (FUNews)</td></tr>
    <tr><td>B28–B36</td><td>Chương 05: Razor Pages</td><td>CLO3</td><td>Bài 5.2–5.8 (PageModel, routing, CRUD, luyện PE Câu 2)</td></tr>
    <tr><td>B37–B45</td><td>Chương 06: Blazor · Project Assistant 2</td><td>CLO4</td><td>Bài 6.2–6.6 (Hosting model, component, EditForm + EF Core)</td></tr>
    <tr><td>B46–B54</td><td>Chương 07: SignalR (Real-time) · Lab 02 · Assignment 02 · <strong>PT2</strong></td><td>CLO5</td><td>Bài 7.2–7.6 · Lab 02 (Razor Pages) · Assignment 02 (Razor Pages + SignalR)</td></tr>
    <tr><td>B55–B60</td><td>Chương 08: Worker Service</td><td>CLO5</td><td>Bài 8.2–8.5 (BackgroundService, gọi API theo lịch, Windows Service)</td></tr>
    <tr><td>B61–B66</td><td>Bảo vệ Group Project</td><td>Tất cả</td><td>Bảo vệ dự án nhóm (ôn thi ở Bài F.1–F.4); <strong>PE (85′) + TE (60′) thi riêng ngoài lịch 66 buổi</strong></td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Cẩn thận điểm lệch phạm vi PT1 trên FLM:</strong> Bảng đánh giá trong syllabus ghi PT1 phủ CLO1–CLO3 và PT2 phủ CLO4–CLO5, nhưng lịch buổi lại đặt PT1 ở <strong>buổi 27</strong> (ngay sau Chương 4 MVC, <em>trước khi</em> học Chương 5 Razor Pages) và PT2 ở <strong>buổi 54</strong> (sau SignalR). Trước buổi 27 một tuần, hãy hỏi thẳng giảng viên lớp bạn xem PT1 có hỏi Razor Pages hay dừng ở MVC.</p></div>

<p>Bảng tỉ trọng điểm và điều kiện qua môn chuẩn theo syllabus FLM:</p>
<table>
  <thead>
    <tr><th>Thành phần điểm</th><th>Số bài</th><th>Tỉ trọng</th><th>Hình thức / Thời lượng</th><th>Điều kiện đạt</th></tr>
  </thead>
  <tbody>
    <tr><td>Assignment (bài tập lớn cá nhân)</td><td>2</td><td>10%</td><td>A01 (MVC), A02 (Razor Pages + SignalR)</td><td>&gt; 0</td></tr>
    <tr><td>Group Project (dự án nhóm)</td><td>1</td><td>25%</td><td>Nhóm 3–5 SV, bảo vệ buổi B61–B66</td><td>&gt; 0</td></tr>
    <tr><td>Progress Test (kiểm tra tiến độ)</td><td>2</td><td>10%</td><td>20 câu trắc nghiệm / 30 phút mỗi bài, chấm máy</td><td>&gt; 0</td></tr>
    <tr><td><strong>Thi thực hành (PE)</strong></td><td>1</td><td><strong>25%</strong></td><td><strong>85 phút</strong>, lập trình thật (Câu 1 TCP + Câu 2 Web)</td><td><strong>&gt; 0</strong></td></tr>
    <tr><td><strong>Thi lý thuyết (TE)</strong></td><td>1</td><td><strong>30%</strong></td><td><strong>60 phút</strong>, 50 câu trắc nghiệm (mỗi CLO 5–10 câu)</td><td><strong>≥ 4,0</strong></td></tr>
  </tbody>
</table>
<p><strong>Điều kiện qua môn:</strong> Điểm danh ≥ 80%, mọi thành phần quá trình &gt; 0, <strong>PE &gt; 0</strong>, <strong>TE ≥ 4,0</strong> và <strong>điểm tổng ≥ 5,0</strong>. Nếu dự án nhóm và PE đều cao ngất ngưởng mà TE lỡ tụt xuống 3,8 — hoặc PE bị 0 điểm vì nộp sai quy cách — chuyện gì xảy ra? Hãy xem đoạn mô phỏng chạy thật bằng Node.js (mô phỏng bằng Node — cùng logic, không phải C#) cho 4 trường hợp sinh viên:</p>

<pre><code class="language-javascript">// 02-calc-pass-score.mjs
// Mo phong day du bang Node.js cong thuc xet qua mon PRN222 (FLM sylID 13892)
// Khong dung mang, khong cai goi ngoai, ket qua tat dinh 100%.

const WEIGHTS = {
  assignment: 0.10,
  groupProject: 0.25,
  progressTest: 0.10,
  pe: 0.25,
  te: 0.30,
};

function evaluateStudent(s) {
  const total = Number(
    (
      s.assignment * WEIGHTS.assignment +
      s.groupProject * WEIGHTS.groupProject +
      s.progressTest * WEIGHTS.progressTest +
      s.pe * WEIGHTS.pe +
      s.te * WEIGHTS.te
    ).toFixed(2)
  );

  const reasons = [];
  if (s.attendancePct &lt; 80) reasons.push(&#96;Attendance &#36;{s.attendancePct}% &lt; 80% (banned from final exam)&#96;);
  if (s.assignment &lt;= 0) reasons.push('Assignment &lt;= 0');
  if (s.groupProject &lt;= 0) reasons.push('Group Project &lt;= 0');
  if (s.progressTest &lt;= 0) reasons.push('Progress Test &lt;= 0');
  if (s.pe &lt;= 0) reasons.push('PE == 0 (requires PE &gt; 0)');
  if (s.te &lt; 4) reasons.push(&#96;TE &#36;{s.te.toFixed(1)} &lt; 4.0&#96;);
  if (total &lt; 5) reasons.push(&#96;Total &#36;{total.toFixed(2)} &lt; 5.00&#96;);

  const status = reasons.length === 0 ? 'PASS' : 'FAIL';
  console.log(&#96;&#36;{s.name} | Total: &#36;{total.toFixed(2)} | Result: &#36;{status}&#96;);
  if (reasons.length &gt; 0) {
    console.log(&#96;  Reason: &#36;{reasons.join('; ')}&#96;);
  }
}

const cases = [
  { name: 'Case 1 (Solid)', attendancePct: 92, assignment: 8.0, groupProject: 8.5, progressTest: 7.5, pe: 7.5, te: 6.8 },
  { name: 'Case 2 (TE &lt; 4 trap)', attendancePct: 88, assignment: 9.0, groupProject: 9.0, progressTest: 8.0, pe: 8.0, te: 3.8 },
  { name: 'Case 3 (PE = 0 trap)', attendancePct: 95, assignment: 8.5, groupProject: 8.5, progressTest: 8.0, pe: 0.0, te: 7.5 },
  { name: 'Case 4 (Attendance &lt; 80%)', attendancePct: 76, assignment: 8.0, groupProject: 8.0, progressTest: 8.0, pe: 7.0, te: 7.0 },
];

for (const c of cases) {
  evaluateStudent(c);
}</code></pre>
<h4>Output chạy thật (mô phỏng bằng Node.js)</h4>
<div class="out">Case 1 (Solid) | Total: 7.59 | Result: PASS
Case 2 (TE &lt; 4 trap) | Total: 7.09 | Result: FAIL
  Reason: TE 3.8 &lt; 4.0
Case 3 (PE = 0 trap) | Total: 6.03 | Result: FAIL
  Reason: PE == 0 (requires PE &gt; 0)
Case 4 (Attendance &lt; 80%) | Total: 7.45 | Result: FAIL
  Reason: Attendance 76% &lt; 80% (banned from final exam)</div>
<p>Nhìn Case 2 và Case 3 là thấy rõ cái bẫy: <strong>tổng 7,09 vẫn trượt</strong> nếu TE dưới 4,0, và <strong>tổng 6,03 vẫn trượt</strong> nếu dính lỗi nộp bài khiến PE bằng 0. Chính vì vậy, hiểu rõ cách máy chấm PE hoạt động ngay từ ngày đầu sẽ cứu bạn khỏi những cú mất điểm oan uổng nhất.</p>

<h3>5. Giải phẫu đề thi PE thật (85 phút): máy chấm đọc gì và 5 lỗi mất trắng điểm</h3>
<p>Trong phòng thi PE PRN222 (85 phút), bạn làm trên máy Windows của trường cài sẵn Visual Studio 2022, .NET 8.0 và SQL Server. Đề thi phát một gói nén gồm solution mẫu, tệp <code>script.sql</code>, một TCP server biên dịch sẵn cho Câu 1 và vài tệp HTML mẫu minh hoạ giao diện Câu 2. Bạn được mở tài liệu có sẵn trong máy và sách giáo trình, KHÔNG được chia sẻ dữ liệu với người khác — và <strong>TUYỆT ĐỐI KHÔNG được cài thêm bất kỳ gói NuGet nào</strong> vào solution đề cho.</p>
<p>Dưới đây là <strong>sơ đồ minh hoạ suy luận từ yêu cầu đề thi (quy trình chấm thật bên trong của hội đồng có thể khác)</strong>. Hai điều chắc chắn được đề ghi rõ: <strong>vi phạm một yêu cầu ⇒ bài không hợp lệ</strong>, và <strong>connection string không ở <code>appsettings.json</code> ⇒ 0 điểm</strong>. Ngoài ra, máy chấm tự động kiểm tra theo đúng URL, đúng thuộc tính <code>id</code> HTML và giá trị <code>innerText</code>/<code>value</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 (Minh hoạ)</span><span class="lz-t">Điều kiện hợp lệ &amp; đóng gói</span><span class="lz-d">Đối chiếu các ràng buộc đề ghi: đúng .NET 8.0, dùng solution đề cho, không thêm gói NuGet, xuất bản bằng <code>dotnet publish -c Release -o ./Q1_&lt;account&gt;</code> và nộp qua <code>PEA_Client</code> (vi phạm một yêu cầu ⇒ bài không hợp lệ).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 (Minh hoạ)</span><span class="lz-t">Câu 1 (4 điểm) — TCP Client console</span><span class="lz-d">Chạy thử console client của bạn với TCP server mẫu ở <code>127.0.0.1:&lt;cổng&gt;</code> (mỗi lệnh mở một kết nối mới), kiểm tra đọc JSON, dòng tóm tắt đúng mẫu, lệnh <code>EXIT</code> và thông báo lỗi khi server tắt.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 (Minh hoạ)</span><span class="lz-t">Câu 2 (6 điểm) — Cấu hình &amp; CSDL</span><span class="lz-d">Đòi hỏi chuỗi kết nối SQL Server nằm trong <code>appsettings.json</code> (quy tắc chắc chắn: không ở <code>appsettings.json</code> ⇒ <strong>0 điểm</strong>) để ứng dụng MVC, Razor Pages hoặc Blazor kết nối được tới CSDL chấm bài.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 (Minh hoạ)</span><span class="lz-t">Câu 2 — Đọc URL &amp; id HTML tự động</span><span class="lz-d">Mở đúng URL đề yêu cầu (vd <code>/Equipment/List</code>), tìm phần tử theo đúng thuộc tính <code>id</code> HTML (<code>td_{tênCột}_{id}</code>, <code>span_…</code>, <code>sl_…</code>, <code>opt_default</code>, <code>btn_filter</code>…) rồi đối chiếu <code>innerText</code> / <code>value</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5 (Minh hoạ)</span><span class="lz-t">Câu 2 — Luồng lọc, thêm mới &amp; xoá</span><span class="lz-d">Kiểm tra các chức năng tương tác đề giao (lọc, xoá lọc, thêm mới có validate, xoá qua <code>POST</code> rồi redirect về danh sách) và đối chiếu kết quả hiển thị lẫn dữ liệu.</span></div>
</div>

<ul>
  <li><strong>Câu 1 (4 điểm — Ứng dụng console .NET 8 làm TCP client):</strong> Đề cấp sẵn một TCP server lắng nghe ở <code>127.0.0.1:&lt;cổng&gt;</code> (ví dụ cổng 5300 hoặc 5500). Client của bạn phải in đúng dòng chào mở đầu, lặp lại câu nhắc nhập lệnh tới khi người dùng gõ <code>EXIT</code>, <strong>mở một kết nối TCP MỚI cho mỗi lệnh</strong>, gửi chuỗi văn bản thuần (phân biệt hoa/thường đúng như đề), nhận chuỗi JSON (mảng kết quả hoặc object "not found"), phân tích JSON bằng <code>System.Text.Json</code> (hoặc thư viện JSON có sẵn), in <strong>đúng từng ký tự</strong> dòng tóm tắt đề quy định, đóng gọn <code>NetworkStream</code> và <code>TcpClient</code> bằng <code>using</code> hoặc <code>try-finally</code>, và bắt lỗi <code>SocketException</code> in đúng thông báo không bị crash khi server tắt.</li>
  <li><strong>Câu 2 (6 điểm — Ứng dụng web: tự chọn MVC, Razor Pages hoặc Blazor):</strong> Bạn chạy <code>script.sql</code> trong SSMS để tạo CSDL và dữ liệu mẫu, rồi xây 1–2 trang tại <strong>URL chính xác</strong> (ví dụ <code>/&lt;ThựcThể&gt;/List</code>, <code>/&lt;ThựcThể&gt;/Create</code>, hoặc <code>POST /&lt;ThựcThể&gt;/Delete/{id}</code>). Mọi ô bảng, bộ đếm, dropdown, option, ô nhập, nút bấm, đường link trong bảng tóm tắt ID của đề PHẢI mang đúng thuộc tính <code>id</code> — chẳng hạn <code>td_{columnName}_{recordId}</code>, <code>span_…Count</code>, <code>sl_…</code>, <code>opt_default</code>, <code>opt_{index}</code>, <code>txt_…</code>, <code>btn_filter</code>, <code>btn_clear</code>, <code>lnk_addNew</code>, <code>btn_save</code>, <code>btn_back</code>, <code>btn_delete_{id}</code>. Dữ liệu danh sách sắp tăng dần theo khoá chính; số trung bình (nếu có) định dạng đúng 2 chữ số thập phân.</li>
  <li><strong>Quy cách nộp bài bắt buộc:</strong> Nộp riêng từng câu. Với mỗi câu, chạy lệnh publish chế độ Release tại thư mục project, có thể xoá hai thư mục con <code>/bin</code> và <code>/obj</code> nếu dung lượng quá lớn, rồi nộp thư mục gốc của project vào phần mềm <strong>PEA_Client</strong> (lệnh dưới đây gõ trên máy bạn, chưa chạy trên máy soạn):</li>
</ul>

<pre><code class="language-bash"># Chay trong thu muc project Cau 1 (va lam tuong tu cho Cau 2) truoc khi nop vao PEA_Client
# Thay cuongnthe180000 bang tai khoan sinh vien FPT cua ban
dotnet publish -c Release -o ./Q1_cuongnthe180000</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — 5 lỗi mất trắng điểm PE dù nhìn bằng mắt trên trình duyệt thấy "chạy đẹp".</strong>
<br />1. <strong>Để chuỗi kết nối cứng trong <code>DbContext.OnConfiguring</code></strong> mà quên chuyển sang <code>appsettings.json</code>. Đề PE quy định rõ: nếu chuỗi kết nối không nằm trong <code>appsettings.json</code> ⇒ <strong>0 điểm trọn Câu 2</strong> (để môi trường chấm có thể cấu hình kết nối CSDL mà không cần sửa mã nguồn).
<br />2. <strong>Cài thêm gói NuGet ngoài hoặc chọn sai phiên bản .NET (dùng .NET 9/10 thay vì .NET 8.0).</strong> Vi phạm một yêu cầu ⇒ bài bị tính <strong>không hợp lệ</strong>.
<br />3. <strong>Sai URL hoặc sai đúng 1 ký tự trong <code>id</code> HTML.</strong> Gõ nhầm <code>td_EquipmentName_1</code> thay vì <code>td_equipmentName_1</code>, quên <code>opt_default</code>, hay dùng Tag Helper <code>&lt;select asp-for="CategoryId"&gt;</code> mà quên ghi đè <code>id="sl_category"</code> khiến trình duyệt sinh ra <code>id="CategoryId"</code> ⇒ máy chấm tự động đọc ra <code>null</code> và cho 0 điểm tiêu chí đó.
<br />4. <strong>Dùng chung một kết nối <code>TcpClient</code> cho nhiều lệnh hoặc in sai một dấu cách ở Câu 1.</strong> Server đóng kết nối ngay sau mỗi câu trả lời nên lệnh thứ hai sẽ vỡ ngay; còn dư/thiếu dấu cách làm lệch chuỗi so khớp tự động.
<br />5. <strong>Quên chạy <code>dotnet publish -c Release -o ./Q1_&lt;account&gt;</code>, sai tên thư mục publish hoặc nộp nhầm cấp thư mục vào PEA_Client.</strong> Luôn kiểm tra có đủ thư mục publish và xoá bớt <code>/bin</code>, <code>/obj</code> nếu nặng trước khi bấm nộp.</p></div>

<p>Vì <strong>Bẫy số 3</strong> là kỹ năng ăn điểm nhất ở PE Câu 2, hãy nhìn trực tiếp đoạn Razor thật (<code>.cshtml</code>) bên dưới: chú ý cách <code>id="sl_category"</code> ghi đè tường minh <code>id="CategoryId"</code> mà Tag Helper <code>asp-for="CategoryId"</code> tự sinh, thẻ <code>&lt;option id="opt_default" value=""&gt;</code> mang <code>id</code> riêng cho mục mặc định, và từng ô <code>&lt;td&gt;</code> ghép động <code>@item.Id</code>:</p>

<div class="callout warn"><p><strong>⚙ Mã C# trong bài CHƯA được biên dịch/chạy trên máy soạn</strong> (máy soạn không có .NET SDK). Mã viết theo tài liệu chính thức .NET 8 (link ở cuối bài) — bạn gõ lại trong Visual Studio 2022 / <code>dotnet</code> trên máy mình và tin vào điều trình biên dịch CỦA BẠN báo.</p></div>

<pre><code class="language-html">@* DemoWeb/Pages/Equipment/List.cshtml (Razor Pages — .NET 8; CHUA duoc bien dich/chay tren may soan) *@
&lt;span id="span_itemCount"&gt;@Model.Items.Count&lt;/span&gt;

&lt;select asp-for="CategoryId" id="sl_category"&gt;
    &lt;option id="opt_default" value=""&gt;All Categories&lt;/option&gt;
    @for (int i = 0; i &lt; Model.Categories.Count; i++)
    {
        &lt;option id="opt_@(i + 1)" value="@Model.Categories[i].Id"&gt;@Model.Categories[i].Name&lt;/option&gt;
    }
&lt;/select&gt;

@foreach (var item in Model.Items)
{
    &lt;tr&gt;
        &lt;td id="td_equipmentName_@item.Id"&gt;@item.Name&lt;/td&gt;
        &lt;td id="td_status_@item.Id"&gt;@item.Status&lt;/td&gt;
    &lt;/tr&gt;
}</code></pre>

<p>Để bạn <strong>nhìn tận mắt</strong> Bẫy số 3 nguy hiểm thế nào, dưới đây là trọn bộ script tự kiểm <code>id</code> HTML viết bằng Node.js (mô phỏng bằng Node — cùng logic máy chấm, không phải C#) cho đúng trang luyện tập <code>/Equipment/List</code>. Bạn có thể chép nguyên tệp này lưu thành <code>01-check-pe-ids.mjs</code> rồi chạy bằng Node ≥ 18 trên máy mình để ra đúng output bên dưới:</p>

<pre><code class="language-javascript">// 01-check-pe-ids.mjs
// Mo phong day du (bang Node.js) cach may cham PE kiem tra thuoc tinh id trong HTML
// Khong dung mang, khong cai goi ngoai, ket qua tat dinh 100%.

const requiredIds = [
  'span_itemCount',
  'sl_category',
  'opt_default',
  'opt_1',
  'btn_filter',
  'btn_clear',
  'lnk_addNew',
  'td_equipmentName_1',
  'td_status_1',
  'td_equipmentName_2',
  'td_status_2',
];

// Mau HTML A: sinh vien mac 3 loi kinh dien (sai hoa/thuong, thieu opt_default, quen ghi de id)
const buggyHtml = &#96;
&lt;span id="span_itemCount"&gt;2&lt;/span&gt;
&lt;select id="CategoryId" name="CategoryId"&gt;
  &lt;option value=""&gt;All Categories&lt;/option&gt;
  &lt;option id="opt_1" value="1"&gt;Sensor&lt;/option&gt;
&lt;/select&gt;
&lt;button id="btn_filter" type="submit"&gt;Filter&lt;/button&gt;
&lt;a id="btn_clear" href=&quot;/Equipment/List&quot;&gt;Clear&lt;/a&gt;
&lt;a id="lnk_addNew" href=&quot;/Equipment/Create&quot;&gt;Add New&lt;/a&gt;
&lt;table&gt;
  &lt;tr&gt;
    &lt;td id="td_EquipmentName_1"&gt;Arduino Uno R3&lt;/td&gt;
    &lt;td id="td_status_1"&gt;Available&lt;/td&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;td id="td_equipmentName_2"&gt;Raspberry Pi 5&lt;/td&gt;
    &lt;td id="td_status_2"&gt;Borrowed&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;
&#96;;

// Mau HTML B: da sua dung 100% bang id quy dinh
const fixedHtml = &#96;
&lt;span id="span_itemCount"&gt;2&lt;/span&gt;
&lt;select id="sl_category" name="CategoryId"&gt;
  &lt;option id="opt_default" value=""&gt;All Categories&lt;/option&gt;
  &lt;option id="opt_1" value="1"&gt;Sensor&lt;/option&gt;
&lt;/select&gt;
&lt;button id="btn_filter" type="submit"&gt;Filter&lt;/button&gt;
&lt;a id="btn_clear" href=&quot;/Equipment/List&quot;&gt;Clear&lt;/a&gt;
&lt;a id="lnk_addNew" href=&quot;/Equipment/Create&quot;&gt;Add New&lt;/a&gt;
&lt;table&gt;
  &lt;tr&gt;
    &lt;td id="td_equipmentName_1"&gt;Arduino Uno R3&lt;/td&gt;
    &lt;td id="td_status_1"&gt;Available&lt;/td&gt;
  &lt;/tr&gt;
  &lt;tr&gt;
    &lt;td id="td_equipmentName_2"&gt;Raspberry Pi 5&lt;/td&gt;
    &lt;td id="td_status_2"&gt;Borrowed&lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;
&#96;;

function auditHtmlIds(label, html, spec) {
  const found = new Set([...html.matchAll(/&#92;bid="([^"]+)"/g)].map((m) =&gt; m[1]));
  const missing = spec.filter((id) =&gt; !found.has(id));
  const passed = spec.length - missing.length;

  console.log(&#96;=== &#36;{label} ===&#96;);
  console.log(&#96;Matched: &#36;{passed}/&#36;{spec.length} required IDs&#96;);
  if (missing.length === 0) {
    console.log('Status: PASS - all required HTML IDs found');
  } else {
    console.log('Status: FAIL - missing exact IDs:');
    for (const id of missing) {
      console.log(&#96;  - MISSING: #&#36;{id}&#96;);
    }
  }
}

auditHtmlIds('Attempt 1 (Buggy HTML)', buggyHtml, requiredIds);
console.log('');
auditHtmlIds('Attempt 2 (Fixed HTML)', fixedHtml, requiredIds);</code></pre>
<h4>Output chạy thật (mô phỏng bằng Node.js)</h4>
<div class="out">=== Attempt 1 (Buggy HTML) ===
Matched: 8/11 required IDs
Status: FAIL - missing exact IDs:
  - MISSING: #sl_category
  - MISSING: #opt_default
  - MISSING: #td_equipmentName_1

=== Attempt 2 (Fixed HTML) ===
Matched: 11/11 required IDs
Status: PASS - all required HTML IDs found</div>
<p>Ở Attempt 1, mở bằng trình duyệt nhìn vẫn có đủ dropdown, đủ bảng hai dòng đẹp mắt — nhưng robot báo trượt ngay 3 mục vì <code>CategoryId</code> đè mất <code>sl_category</code>, thẻ option đầu thiếu <code>id="opt_default"</code> và chữ <code>E</code> trong <code>td_EquipmentName_1</code> viết hoa sai mẫu. Từ Chương 4 trở đi, bạn sẽ luyện thói quen mở DevTools soát từng <code>id</code> như phản xạ.</p>

<h3>6. Cài đặt môi trường: Windows phòng thi vs MacBook ở nhà</h3>
<p>Rất nhiều bạn lập trình trên MacBook ở nhà nhưng đi thi PE trên máy Windows ở trường. Nắm rõ khác biệt hai môi trường ngay hôm nay để không bỡ ngỡ lúc nước rút:</p>

<table>
  <thead>
    <tr><th>Công cụ</th><th>Windows (chuẩn phòng thi PE)</th><th>macOS (luyện ở nhà)</th></tr>
  </thead>
  <tbody>
    <tr><td>SDK &amp; Runtime</td><td><strong>.NET 8.0 SDK</strong> (bắt buộc cho PE): cài qua Visual Studio 2022 Installer, tải tại <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>, hoặc chạy <code>winget install Microsoft.DotNet.SDK.8</code></td><td><strong>.NET 8.0 SDK</strong> bản macOS (bộ cài arm64 cho chip Apple) tải tại <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>, dùng qua lệnh <code>dotnet</code></td></tr>
    <tr><td>IDE / Trình soạn</td><td><strong>Visual Studio 2022</strong> (Community), tick mục "ASP.NET and web development"</td><td><strong>VS Code + C# Dev Kit</strong>, hoặc <strong>JetBrains Rider</strong> (Visual Studio for Mac đã bị Microsoft ngừng từ 31/08/2024)</td></tr>
    <tr><td>Cơ sở dữ liệu</td><td><strong>Microsoft SQL Server 2019+</strong> (Express/Developer) + <strong>SSMS</strong></td><td>Không có bản cài gốc cho macOS — chạy bằng Docker image <code>mcr.microsoft.com/mssql/server:2022-latest</code> và kết nối qua <strong>extension MSSQL trong VS Code</strong> (xem cảnh báo và lệnh bên dưới)</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — MacBook chip Apple + SQL Server trên Docker.</strong> Microsoft đã khai tử Visual Studio for Mac từ 31/08/2024, và SQL Server không có bộ cài gốc cho macOS. Chạy container <code>mcr.microsoft.com/mssql/server:2022-latest</code> trên chip Apple (M1/M2/M3/M4) phải qua lớp giả lập <code>amd64</code> (Rosetta trong Docker Desktop) — <strong>chưa chắc chạy mượt trên mọi máy Mac chip Apple</strong>. Hãy thử dựng sớm ngay tuần đầu, và nhất định dành ít nhất vài buổi luyện trên máy Windows + Visual Studio 2022 + SSMS ở trường trước ngày thi PE để không lúng túng giao diện phòng thi.</p></div>

<p>Nếu bạn dùng macOS và đã cài Docker Desktop, bạn có thể dựng nhanh container SQL Server 2022 chỉ nghe trên máy cục bộ (<code>127.0.0.1</code>) bằng lệnh sau. Trên máy chip Apple (M1/M2/M3/M4), nhớ giữ cờ <code>--platform linux/amd64</code> và đặt mật khẩu đủ độ mạnh theo quy định SQL Server (≥ 8 ký tự, có chữ hoa, chữ thường, số, ký tự đặc biệt). <strong>Lưu ý:</strong> lệnh này <strong>chưa chạy trên máy soạn</strong> — bạn chạy trên máy Mac của mình rồi kiểm tra bằng <code>docker ps</code> / <code>docker logs prn222-sql</code>:</p>

<pre><code class="language-bash"># Khoi tao container SQL Server 2022 tren macOS (CHUA chay tren may soan)
# Giu co --platform linux/amd64 tren may Mac chip Apple (M1/M2/M3/M4)
docker run --platform linux/amd64 -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrong!Passw0rd" -p 127.0.0.1:1433:1433 --name prn222-sql -d mcr.microsoft.com/mssql/server:2022-latest</code></pre>

<p>Dù bạn dùng PowerShell trên Windows hay Terminal trên Mac, bốn lệnh <code>dotnet</code> CLI (giao diện dòng lệnh) sau kiểm tra bản SDK và khởi tạo nhanh ba mẫu project dùng suốt môn (mã lệnh theo tài liệu chính thức .NET 8 — chưa chạy trên máy soạn):</p>

<pre><code class="language-bash"># Kiem tra cac phien ban .NET SDK da cai (can co 8.0.x cho phong thi PE)
dotnet --list-sdks

# Tao project console .NET 8 (mau cho PE Cau 1 - TCP Client)
dotnet new console -n DemoTcpClient -f net8.0

# Tao project ASP.NET Core MVC .NET 8 (lua chon A cho PE Cau 2)
dotnet new mvc -n DemoMvc -f net8.0

# Tao project ASP.NET Core Razor Pages .NET 8 (lua chon B cho PE Cau 2)
dotnet new razor -n DemoRazor -f net8.0</code></pre>

<p>Mở project web vừa tạo ra, có hai tệp bạn sẽ đụng gần như mỗi ngày: <code>appsettings.json</code> (nơi BẮT BUỘC đặt chuỗi kết nối SQL Server) và <code>Program.cs</code> (điểm khởi chạy ứng dụng, tương đương <code>app.js</code> / <code>server.ts</code> bên Express):</p>

<pre><code class="language-json">// DemoWeb/appsettings.json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=LabLendingDB;User Id=sa;Password=YourStrong!Passw0rd;TrustServerCertificate=True;"
  }
}</code></pre>

<div class="callout warn"><p><strong>⚙ Nhắc lại:</strong> Giống đoạn Razor ở mục 5, tệp <code>Program.cs</code> này <strong>CHƯA được biên dịch/chạy</strong> trên máy soạn. Lưu ý ở đầu tệp <strong>không</strong> viết <code>using Microsoft.EntityFrameworkCore;</code> vì project mới tạo từ <code>dotnet new mvc</code> hoặc <code>dotnet new razor</code> chưa cài gói EF Core (thêm dòng <code>using</code> đó sớm sẽ báo lỗi biên dịch <code>CS0234</code>). Bạn sẽ cài gói <code>Microsoft.EntityFrameworkCore.SqlServer</code> bản <code>8.0.x</code> và thêm <code>using</code> ở bài R.2.</p></div>

<pre><code class="language-csharp">// DemoWeb/Program.cs
// Cau truc Program.cs toi gian cua ASP.NET Core MVC (.NET 8) doc appsettings.json
// Luu y: chi them "using Microsoft.EntityFrameworkCore;" va goi Microsoft.EntityFrameworkCore.SqlServer (8.0.x) o bai R.2.

var builder = WebApplication.CreateBuilder(args);

// 1. Dang ky dich vu MVC (doi thanh AddRazorPages() neu dung Razor Pages)
builder.Services.AddControllersWithViews();

// 2. Doc chuoi ket noi tu appsettings.json (BAT BUOC trong PE Cau 2)
var connStr = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

// Vi du dang ky DbContext — chi bo chu thich sau khi cai Microsoft.EntityFrameworkCore.SqlServer 8.0.x
// va them "using Microsoft.EntityFrameworkCore;" o bai R.2:
// builder.Services.AddDbContext&lt;AppDbContext&gt;(options =&gt; options.UseSqlServer(connStr));

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}

app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

// 3. Dinh tuyen mac dinh: /{controller}/{action}/{id?}
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();</code></pre>

<div class="callout danger"><p><strong>Góc kẻ xấu — đẩy nhầm <code>appsettings.json</code> lên GitHub công khai hoặc mở cổng 1433 ra mạng ngoài:</strong> Học kỳ nào cũng có nhóm sinh viên commit thẳng <code>appsettings.json</code> chứa mật khẩu <code>sa</code> SQL Server lên kho GitHub public khi làm Group Project hoặc SWP391. Các bot quét tự động thu thập bí mật trên GitHub chỉ trong vài phút. Tương tự, mở cổng SQL Server (1433) hay TCP server ra mọi card mạng với mật khẩu yếu sẽ bị dò mật khẩu tự động. <strong>Cách phòng:</strong> khi dev luôn lắng nghe trên <code>127.0.0.1</code> (đúng như TCP server của đề PE), tách mật khẩu thật sang <code>dotnet user-secrets</code> hoặc biến môi trường thay vì đưa lên Git, và đọc thêm bài <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security: Bí mật sống ở đâu</a>.</p></div>

<h3>7. Cách học từng chương và Dự án xuyên suốt kỳ (6 đề tài gợi ý + ô tự chọn)</h3>
<p>Ngồi nghe giảng rồi để tới tuần cuối mới ôn sẽ không kịp phản xạ trong phòng thi 85 phút. Hãy giữ đúng nhịp học 5 bước lặp lại cho mỗi chương:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc lướt slide FLM</span><span class="lz-d">Biết trường dạy những mục nào trong tuần đó và khoanh tròn thuật ngữ chưa hiểu trước khi lên lớp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đọc bài sâu trên web</span><span class="lz-d">Hiểu bản chất, sơ đồ đường đi, các bẫy hay chết điểm và đối chiếu với Express/Java bạn đã biết.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tự tay code bài Lab</span><span class="lz-d">Gõ thật trên Visual Studio 2022 / CLI rồi tự chấm theo rubric thang 10 ở cuối bài lab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Làm Quiz 8 câu</span><span class="lz-d">Luyện phản xạ đọc mã C#/Razor kiểu đề PT và TE để tránh bẫy lý thuyết.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Gắn vào Mốc dự án</span><span class="lz-d">Áp ngay kiến thức chương vào đề tài xuyên suốt của bạn để tới buổi 61 không phải "cày đêm" gộp code.</span></div>
</div>

<p><strong>Dự án xuyên suốt</strong> vừa là bài chuẩn bị cho <strong>Group Project (25% điểm môn)</strong>, vừa là sân tập thực tế cho PE. Qua các Mốc 0 đến Mốc 8, bạn sẽ dựng trọn bộ kiến trúc nhiều lớp y hệt chuẩn Lab 01/02 và Assignment 01/02 của trường:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Giao diện Web + Real-time</span><span class="lz-v">ASP.NET Core MVC (Mốc 4), Razor Pages gắn <code>id</code> chuẩn PE (Mốc 5), trang Blazor (Mốc 6) và SignalR Hub cập nhật tức thì (Mốc 7)</span></div>
  <div class="lz-layer"><span class="lz-k">Services &amp; DI</span><span class="lz-v">Tầng nghiệp vụ đăng ký qua Dependency Injection đủ 3 vòng đời (Mốc 3) + xuất báo cáo Async/Parallel (Mốc 2)</span></div>
  <div class="lz-layer"><span class="lz-k">Repositories &amp; DAO</span><span class="lz-v">Tầng truy cập dữ liệu bọc EF Core <code>DbContext</code> — controller không bao giờ gọi thẳng DB (Mốc 0)</span></div>
  <div class="lz-layer"><span class="lz-k">SQL Server + TCP + Worker</span><span class="lz-v">2–3 bảng SQL Server (Mốc 0), ứng dụng TCP tra cứu kiểu PE Câu 1 (Mốc 1) và Worker Service chạy nền (Mốc 8)</span></div>
</div>

<p>Hãy chọn <strong>một</strong> trong 6 đề tài gợi ý dưới đây — mỗi đề tài đều có sẵn <strong>2–3 bảng SQL Server + 1 tính năng real-time SignalR + 1 việc chạy nền Worker Service</strong> — hoặc tự đề xuất đề tài riêng ở ô số 7 của bảng dưới đây:</p>

<table>
  <thead>
    <tr><th>STT</th><th>Đề tài dự án xuyên suốt</th><th>2–3 bảng SQL Server</th><th>Tính năng real-time (SignalR)</th><th>Việc chạy nền (Worker Service)</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>Quản lý mượn thiết bị phòng lab FPTU</strong></td><td><code>Categories</code>, <code>Equipments</code>, <code>BorrowTickets</code></td><td>Số lượng thiết bị còn sẵn nhảy trực tiếp trên mọi tab đang mở khi có người mượn/trả</td><td>Mỗi giờ tự quét và đánh dấu phiếu quá hạn thành <code>Overdue</code></td></tr>
    <tr><td>2</td><td><strong>Quản lý CLB &amp; sự kiện sinh viên</strong></td><td><code>Clubs</code>, <code>Events</code>, <code>Registrations</code></td><td>Số chỗ trống sự kiện cập nhật tức thì khi sinh viên đăng ký hoặc huỷ</td><td>Định kỳ đóng các sự kiện đã qua giờ và ghi log tổng hợp nhắc lịch</td></tr>
    <tr><td>3</td><td><strong>Đặt phòng tự học thư viện</strong></td><td><code>StudyRooms</code>, <code>Bookings</code>, <code>Students</code></td><td>Bảng trạng thái phòng trống/đã đặt đổi màu trực tiếp không cần tải lại trang</td><td>Tự huỷ lịch đặt chưa xác nhận sau 15 phút</td></tr>
    <tr><td>4</td><td><strong>Báo hỏng cơ sở vật chất ký túc xá / phòng học</strong></td><td><code>Rooms</code>, <code>IssueReports</code>, <code>Technicians</code></td><td>Phiếu báo hỏng mới bật ngay trên bảng điều khiển kỹ thuật viên</td><td>Quét định kỳ đẩy mức ưu tiên với các phiếu quá hạn chưa xử lý</td></tr>
    <tr><td>5</td><td><strong>Quản lý giải bóng đá khoa</strong></td><td><code>Teams</code>, <code>Matches</code>, <code>MatchEvents</code></td><td>Bảng tỉ số và diễn biến bàn thắng đẩy live tới trang khán giả</td><td>Chạy nền tính lại bảng xếp hạng và lưu trữ trận đã kết thúc</td></tr>
    <tr><td>6</td><td><strong>Quản lý đề tài &amp; mentor SWP391</strong></td><td><code>Mentors</code>, <code>Topics</code>, <code>GroupApplications</code></td><td>Trạng thái slot đề tài cập nhật ngay khi một nhóm chốt chọn mentor</td><td>Hàng tuần tự đánh dấu các nhóm chưa nộp báo cáo tiến độ</td></tr>
    <tr><td>7</td><td><strong>Ô tự chọn (Đề tài riêng của bạn)</strong></td><td>2–3 bảng có khoá chính/ngoại + script mẫu</td><td>1 tính năng đẩy dữ liệu live khi bảng thay đổi</td><td>1 tác vụ chạy định kỳ dọn dữ liệu hoặc gọi API</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>Mốc đầu tiên bắt đầu ngay hôm nay:</strong> Chọn một đề tài từ dòng 1–6 hoặc tự đặt ý tưởng riêng theo ô số 7 của bảng trên, thống nhất với nhóm làm Group Project nếu học chung, rồi <strong>hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới</strong> trước khi sang Bài R.1!</p></div>

<h3>▶ Gõ lại trên máy bạn</h3>
<p>Thực hiện chuỗi kiểm tra 10 phút dưới đây ngay bây giờ để chắc chắn máy của bạn sẵn sàng trước khi vào phần Ôn nền R.1:</p>
<ol>
  <li><strong>Trên Windows (giống phòng thi):</strong> Nếu chưa có .NET 8 SDK, cài qua Visual Studio 2022 Installer (mục "ASP.NET and web development"), tải tại <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>, hoặc chạy <code>winget install Microsoft.DotNet.SDK.8</code>. Mở <strong>Visual Studio 2022</strong> → Create a new project → chọn <strong>ASP.NET Core Web App (Razor Pages)</strong> hoặc <strong>ASP.NET Core Web App (Model-View-Controller)</strong> → đặt tên <code>Prn222Hello</code> → chọn Framework <strong>.NET 8.0 (Long Term Support)</strong> → bấm Create. Nhấn <code>F5</code> (hoặc Ctrl+F5) để mở trình duyệt tại <code>https://localhost:&lt;cổng&gt;</code>, rồi mở <strong>SSMS</strong> đăng nhập thử vào SQL Server cục bộ.</li>
  <li><strong>Trên macOS (máy ở nhà):</strong> Tải và cài bộ cài macOS <strong>.NET 8.0 SDK</strong> tại <a href="https://dotnet.microsoft.com/en-us/download/dotnet/8.0" target="_blank" rel="noopener">dotnet.microsoft.com/en-us/download/dotnet/8.0</a>. Mở Terminal, gõ <code>dotnet --list-sdks</code> xem đã có dòng <code>8.0.x</code> chưa; sau đó gõ <code>dotnet new razor -n Prn222Hello -f net8.0</code>, <code>cd Prn222Hello</code> rồi mở thư mục bằng VS Code (đã cài C# Dev Kit) hoặc Rider. Chạy <code>dotnet run</code> và mở đường dẫn <code>http://localhost:&lt;cổng&gt;</code> in trên terminal. Đồng thời thử chạy lệnh <code>docker run</code> dựng SQL Server 2022 ở mục 6 và kết nối bằng extension <strong>MSSQL</strong> trong VS Code.</li>
  <li><strong>Đọc hai tệp lõi:</strong> Mở <code>Program.cs</code> và <code>appsettings.json</code>. Tìm đúng dòng <code>AddRazorPages()</code> (hoặc <code>AddControllersWithViews()</code>), rồi mở DevTools trình duyệt → tab <strong>Elements</strong> để tập bấm tìm một thẻ theo thuộc tính <code>id</code>.</li>
  <li><strong>(Tuỳ chọn — cần Node.js ≥ 18) Chạy hai script tự kiểm bằng Node:</strong> Gõ <code>node -v</code> kiểm tra đã có Node ≥ 18. Tạo hai tệp cục bộ <code>01-check-pe-ids.mjs</code> và <code>02-calc-pass-score.mjs</code> bằng cách chép trọn vẹn mã đầy đủ đã in ở mục 4 và mục 5, rồi chạy <code>node 01-check-pe-ids.mjs</code> và <code>node 02-calc-pass-score.mjs</code>. Thử sửa cố ý một chữ hoa trong <code>fixedHtml</code> hoặc hạ điểm <code>te</code> xuống <code>3.9</code> trong mảng <code>cases</code> để thấy kết quả đổi ngay trước mắt.</li>
</ol>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Ngay cả trước khi viết code phức tạp, bốn tình huống sau là đúng kiểu quy tắc quyết định đậu/trượt trong PRN222:</p>
<ol>
  <li><strong>Tình huống quy chế qua môn (TE/Syllabus):</strong> Một sinh viên đi học 90% số buổi, đạt Assignment 9,0 · Group Project 8,5 · Progress Test 8,0 · PE 7,5 · TE 3,8. Điểm trung bình có trọng số là 6,84. Sinh viên này có qua môn PRN222 không?
    <br /><strong>Đáp án:</strong> <strong>Không — TRƯỢT.</strong> Syllabus FLM bắt buộc đạt <em>đồng thời</em>: chuyên cần ≥ 80%, điểm quá trình &gt; 0, PE &gt; 0, <strong>TE ≥ 4,0</strong> và Tổng ≥ 5,0. Chỉ riêng TE = 3,8 đã buộc thi lại dù tổng 6,84.</li>
  <li><strong>Tình huống PE Câu 2 (cấu hình):</strong> Sau khi chạy <code>Scaffold-DbContext</code>, EF Core sinh chuỗi kết nối nằm sẵn trong hàm <code>OnConfiguring</code>. Sinh viên chạy thử trên máy thấy lên bảng đẹp nên publish nộp luôn mà không chuyển sang <code>appsettings.json</code>. Câu 2 được mấy điểm?
    <br /><strong>Đáp án:</strong> <strong>0 điểm.</strong> Đề PE ghi rõ ràng: sẽ cho 0 điểm nếu chuỗi kết nối CSDL không nằm trong tệp <code>appsettings.json</code>.</li>
  <li><strong>Tình huống PE Câu 2 (HTML id):</strong> Đề yêu cầu dropdown sản phẩm có <code>id="sl_product"</code>. Sinh viên viết <code>&lt;select asp-for="SelectedProductId"&gt;</code> mà không thêm thuộc tính <code>id</code>. Chuyện gì xảy ra khi máy chấm chạy?
    <br /><strong>Đáp án:</strong> Tag Helper tự sinh <code>id="SelectedProductId"</code> thay vì <code>id="sl_product"</code>. Robot chấm tìm <code>#sl_product</code> không thấy ⇒ tính trượt phần lọc. <strong>Cách sửa:</strong> luôn ghi tường minh <code>id="sl_product"</code> lên thẻ <code>&lt;select&gt;</code> và kiểm lại trong DevTools tab Elements.</li>
  <li><strong>Tình huống PE Câu 1 &amp; nộp bài:</strong> Một bạn cài thêm <code>Newtonsoft.Json</code> bằng NuGet (dù solution đề không có) và mở một biến <code>TcpClient</code> ở ngoài vòng lặp <code>while</code> để dùng chung cho mọi lệnh. Chỉ ra hai lỗi nghiêm trọng.
    <br /><strong>Đáp án:</strong> (a) Cài thêm thư viện NuGet vi phạm nội quy đề ⇒ bài bị coi là không hợp lệ (hãy dùng <code>System.Text.Json</code> có sẵn trong .NET 8); (b) Server mẫu đóng kết nối ngay sau mỗi câu trả lời nên dùng chung một <code>TcpClient</code> sẽ hỏng ngay ở lệnh thứ hai (phải tạo mới <code>TcpClient</code> bên trong vòng lặp cho từng lệnh).</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các công ty phần mềm và công ty outsource ở Việt Nam (ví dụ các đơn vị dự án .NET ở FPT Software), những quy tắc bạn bị "ép" làm trong PRN222 thực ra khớp sát thực tế đi làm:</p>
<ul>
  <li><strong>Bám chu kỳ LTS:</strong> Các dự án doanh nghiệp luôn chọn bản hỗ trợ dài hạn (.NET 8 LTS → .NET 10 LTS) và lên kế hoạch nâng cấp trước khi bản cũ hết hỗ trợ bảo mật.</li>
  <li><strong>Tách sạch cấu hình theo môi trường:</strong> Chuỗi kết nối máy cá nhân nằm ở <code>appsettings.Development.json</code> hoặc <code>dotnet user-secrets</code>, còn lên môi trường thử nghiệm/chạy thật sẽ ghi đè bằng biến môi trường hoặc kho bí mật (secret vault) — tuyệt đối không cứng trong mã C#.</li>
  <li><strong>Chia lớp rõ ràng:</strong> Tách Web (Controller/Page) → Service → Repository → EF Core DbContext (giống đúng Lab 01/02 và Assignment 01/02 FLM) giúp viết unit test bằng dữ liệu giả và nhiều người cùng code không dẫm chân nhau.</li>
  <li><strong>Đóng gói bản Release trong CI:</strong> Quy trình deploy tự động luôn chạy <code>dotnet publish -c Release</code> để xuất bản tối ưu — đúng lệnh bạn phải chạy trước khi nộp PE qua PEA_Client.</li>
</ul>
<div class="note-ct"><p><strong>Liên hệ với <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code> (Node.js/Express + TypeScript + Prisma + PostgreSQL chạy trong Docker), bí mật nằm ở biến môi trường ngoài Git, middleware Express chạy tuần tự kiểm quyền, và Prisma ánh xạ bảng SQL thành kiểu dữ liệu. Học PRN222 bạn sẽ thấy lại đúng những mảnh ghép đó — chỉ đổi tên thành <code>appsettings.json</code>, middleware ASP.NET Core và EF Core trên SQL Server.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>".NET Framework khác gì .NET Core và .NET 8/10? Vì sao công ty chuyển lên .NET mới?"</strong>
    <br /><em>Gợi ý trả lời ngắn:</em> .NET Framework là bản đời cũ chỉ chạy trên Windows. .NET Core viết lại thành mã nguồn mở, đa nền tảng (Windows/Linux/macOS) và nhanh hơn rõ rệt. Từ .NET 5 Microsoft hợp nhất tên gọi chung là .NET; hiện nay dự án mới ưu tiên các bản LTS (.NET 8 / .NET 10) để chạy được trên container Linux tiết kiệm chi phí và có bản vá bảo mật dài hạn.</li>
  <li><strong>"Trong ASP.NET Core, khi nào chọn MVC, khi nào chọn Razor Pages, khi nào chọn Blazor?"</strong>
    <br /><em>Gợi ý trả lời ngắn:</em> MVC và Razor Pages đều sinh HTML trên server — MVC tách theo Controller/View/Model (phù hợp hệ thống lớn nhiều action theo tài nguyên), còn Razor Pages gom giao diện và xử lý theo từng trang (gọn hơn cho web CRUD/form). Blazor phù hợp khi đội chỉ mạnh C# muốn xây giao diện tương tác theo component (qua mạch SignalR trên server hoặc WebAssembly trên trình duyệt) mà không phải dựng thêm một dự án JavaScript SPA riêng.</li>
  <li><strong>"Tại sao không được viết cứng chuỗi kết nối SQL Server trong mã C# DbContext?"</strong>
    <br /><em>Gợi ý trả lời ngắn:</em> Viết cứng buộc phải sửa code và biên dịch lại mỗi lần đổi máy từ dev sang staging/production, đồng thời làm lộ mật khẩu CSDL thẳng vào lịch sử Git. Đọc qua <code>IConfiguration</code> (<code>appsettings.json</code> và ghi đè bằng biến môi trường) giúp tách cấu hình khỏi mã nguồn và giữ an toàn thông tin đăng nhập.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Kiểm tra môi trường của bạn: trên Windows, mở thử Visual Studio 2022 + kiểm tra .NET 8.0 SDK + kết nối SQL Server bằng SSMS; trên Mac, chạy <code>dotnet --list-sdks</code> xem đã có <code>8.0.x</code> chưa (và lên kế hoạch thử Docker SQL Server hoặc đặt lịch tập trên máy Windows trường).</li>
  <li>Tạo một project thử .NET 8 bằng Razor Pages hoặc MVC (<code>Prn222Hello</code>), chạy lên trình duyệt và mở đọc hai tệp <code>Program.cs</code>, <code>appsettings.json</code>.</li>
  <li><em>(Tuỳ chọn, cần Node ≥ 18)</em> Tạo hai tệp cục bộ <code>01-check-pe-ids.mjs</code> và <code>02-calc-pass-score.mjs</code> từ mã đầy đủ ở mục 4 và 5, rồi chạy <code>node 01-check-pe-ids.mjs</code> và <code>node 02-calc-pass-score.mjs</code>. Cố tình sửa sai một <code>id</code> trong <code>fixedHtml</code> rồi chạy lại để thấy bộ kiểm bắt lỗi ngay.</li>
  <li>Ghé <a href="/exam?course=PRN222">Phòng thi PRN222</a> xem lướt 5 phút ảnh đề PE thật (nhìn cấu trúc bảng lệnh TCP Câu 1 và bảng tóm tắt ID HTML Câu 2) — chưa cần giải vội, chỉ để hình dung đích đến.</li>
  <li>Chốt một đề tài dự án xuyên suốt từ 6 gợi ý (hoặc tự đặt đề tài 2–3 bảng + 1 tính năng SignalR + 1 việc Worker Service) và ghi ra giấy tên 3 bảng SQL của bạn.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã xác nhận có .NET 8 SDK hoạt động trên máy, thấy output thật của cả hai script Node tự kiểm, mở đúng được <code>appsettings.json</code> và <code>Program.cs</code> trong một project vừa tạo, và chốt xong một đề tài dự án xuyên suốt sẵn sàng cho Mốc 0.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">.NET SDK (Bộ công cụ phát triển .NET)</span><span class="v">Gói cài đặt gồm trình biên dịch C#, lệnh <code>dotnet</code> CLI, mẫu project và runtime để xây dựng và xuất bản ứng dụng .NET.</span></div>
  <div class="kv"><span class="k">LTS / STS (Hỗ trợ dài hạn / tiêu chuẩn)</span><span class="v">Bản LTS (số chẵn như .NET 8, .NET 10) được vá lỗi dài hạn 3 năm; bản STS (số lẻ như .NET 9) có vòng đời hỗ trợ ngắn hơn.</span></div>
  <div class="kv"><span class="k">ASP.NET Core (Khung làm web của .NET)</span><span class="v">Framework web mã nguồn mở, đa nền tảng của Microsoft hỗ trợ MVC, Razor Pages, Blazor, Web API và SignalR.</span></div>
  <div class="kv"><span class="k">EF Core — Entity Framework Core (ORM của .NET)</span><span class="v">Thư viện ánh xạ đối tượng–quan hệ giúp chuyển lớp C# và truy vấn LINQ thành bảng và câu lệnh SQL trên SQL Server.</span></div>
  <div class="kv"><span class="k">Connection String (Chuỗi kết nối CSDL)</span><span class="v">Chuỗi cấu hình ghi địa chỉ máy chủ, tên database, tài khoản và tuỳ chọn TLS — bắt buộc nằm trong <code>appsettings.json</code> khi thi PE.</span></div>
  <div class="kv"><span class="k">SignalR (Thư viện giao tiếp thời gian thực)</span><span class="v">Thư viện trong ASP.NET Core giúp server chủ động đẩy dữ liệu tức thì tới trình duyệt, tự thương lượng WebSocket, SSE hoặc Long Polling.</span></div>
  <div class="kv"><span class="k">Worker Service (Dịch vụ chạy nền)</span><span class="v">Ứng dụng .NET chạy lâu dài ở phía sau (dựa trên Generic Host và <code>BackgroundService</code>) để làm việc định kỳ không cần giao diện web.</span></div>
  <div class="kv"><span class="k">dotnet publish (Lệnh đóng gói phát hành)</span><span class="v">Lệnh CLI biên dịch và gom toàn bộ tệp chạy vào một thư mục — bắt buộc dùng dạng <code>-c Release -o ./Q1_&lt;account&gt;</code> khi nộp bài PE.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>PRN222 đưa bạn từ C# desktop một máy (PRN212) sang hệ thống nhiều người dùng trên mạng: Networking, Async/Parallel, DI, MVC, Razor Pages, Blazor, SignalR và Worker Service.</li>
  <li>.NET đi từ .NET Framework (chỉ Windows) → .NET Core (mã nguồn mở đa nền tảng) → .NET 5+ hợp nhất → .NET 8 LTS (hết hỗ trợ 10/11/2026) → .NET 10 LTS; phòng thi PE bắt buộc <strong>.NET 8.0</strong>, và mọi kỹ năng lõi đều dùng tiếp được trên .NET 10.</li>
  <li>Qua môn PRN222 đòi hỏi đạt đồng thời: chuyên cần ≥ 80%, mọi điểm quá trình &gt; 0, <strong>PE &gt; 0</strong>, <strong>TE ≥ 4,0</strong> và tổng ≥ 5,0.</li>
  <li>Đề PE 85 phút chấm tự động rất gắt: Câu 1 (4đ) là TCP client .NET 8 mở kết nối mới mỗi lệnh; Câu 2 (6đ) là web app kiểm đúng URL, đúng từng <code>id</code> HTML, bắt buộc chuỗi kết nối ở <code>appsettings.json</code>, cấm cài thêm NuGet.</li>
  <li>Người dùng Mac học ở nhà bằng .NET 8 SDK + VS Code (C# Dev Kit) hoặc Rider, cẩn thận độ mượt khi chạy SQL Server qua Docker trên chip Apple và nhớ luyện trước trên Windows + Visual Studio 2022 + SSMS trước ngày thi PE.</li>
  <li>Chọn một đề tài dự án xuyên suốt ngay từ hôm nay (2–3 bảng SQL + 1 tính năng SignalR + 1 việc Worker Service) để vừa hoàn thành Group Project (25%) vừa luyện PE đều tay qua từng chương.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p><strong>Slide &amp; giáo trình chính thức của trường (FLM <code>sylID 13892</code>):</strong> Đăng nhập <code>flm.fpt.edu.vn</code> bằng tài khoản FPTU để tải trọn bộ slide Chương 01–08, Lab 01/02 và Assignment 01/02. Hai cuốn sách tham khảo ghi trong syllabus: <strong>Mark J. Price</strong>, <em>C# 12 and .NET 8 – Modern Cross-Platform Development Fundamentals</em> (Packt, bản 8, 2023, ISBN <code>9781837635870</code> — Chương 12, 13 và 15 tương ứng MVC, Razor Pages và Blazor) và <strong>Joseph Albahari</strong>, <em>C# 12 in a Nutshell</em> (O'Reilly, 2024, ISBN <code>9781098147440</code>).</p>

<a class="link-card" href="/exam?course=PRN222">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi PRN222 — Ảnh đề PE &amp; FE thật</span><span class="lc-sub">Xem cấu trúc đề PE và TE kỳ SU26 (đặc tả TCP client + bảng tóm tắt id HTML) để học đúng đích ngay từ ngày đầu.</span></span>
</a>
<a class="link-card" href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-d9-1-csharp-hien-dai">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài kế tiếp: R.1 — C# 12 hiện đại bạn sẽ đọc mỗi ngày ở PRN222</span><span class="lc-sub">Ôn gọn Program.cs, kiểu nullable, LINQ, record, using/IDisposable và System.Text.Json trước khi vào Chương 1.</span></span>
</a>
<a class="link-card" href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-/learn?lessonSlug=prn222-0-0-tai-lieu">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Bài 0.0 — Tài liệu tham khảo, sách &amp; kênh YouTube PRN222</span><span class="lc-sub">Danh sách sách mở rộng, kênh YouTube hay (.NET, Nick Chapsas, IAmTimCorey) và link tải công cụ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/dotnet/core/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Giới thiệu nền tảng .NET (Tài liệu chính FLM)</span><span class="lc-sub">Tài liệu gốc giải thích tổng quan kiến trúc runtime, SDK và thư viện đa nền tảng của .NET.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/introduction-to-aspnet-core?view=aspnetcore-8.0" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tổng quan ASP.NET Core 8.0</span><span class="lc-sub">Tài liệu chính thức so sánh MVC, Razor Pages, Blazor, middleware và máy chủ Kestrel trên .NET 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/ef/core/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Entity Framework Core (Tài liệu chính FLM)</span><span class="lc-sub">Tài liệu gốc cho DbContext, Database-First scaffold, truy vấn LINQ và kết nối SQL Server.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction?view=aspnetcore-8.0" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Giới thiệu ASP.NET Core SignalR 8.0</span><span class="lc-sub">Tài liệu chính thức về Hub, cơ chế thương lượng transport real-time và client JavaScript/.NET.</span></span>
</a>
<a class="link-card" href="https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Microsoft — Chính sách vòng đời hỗ trợ .NET chính thức</span><span class="lc-sub">Kiểm chứng ngày phát hành và ngày hết hỗ trợ của .NET 8 LTS, .NET 9 STS và .NET 10 LTS.</span></span>
</a>
</div>
`,
    },
  ],
};
