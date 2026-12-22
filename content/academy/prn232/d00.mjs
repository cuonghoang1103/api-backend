/**
 * PRN232 — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-PRN232) 2026-12-06T15:29.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 1,
  lessons: [
    {
      title: "0.5 — Start here: .NET back-end, PRN232 PE & term project|||0.5 — Bắt đầu tại đây: back-end .NET, PE PRN232 & dự án suốt kỳ",
      slug: "prn232-d0-5-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bản đồ toàn môn PRN232: Web API là gì, so sánh công nghệ, lịch 66 buổi, cách tính điểm, giải phẫu đề PE 85 phút, cài đặt Windows/Mac và chọn đề tài dự án suốt kỳ.",
      content: `
<div class="ml-en">
<span class="eyebrow">PRN232 · Section 0 · Lesson 0.5 · Start here</span>
<h2>Before your first Web API controller, see the full map: what a .NET back-end developer builds, how the PRN232 PE grades your API, and your term project</h2>
<p class="lead">Welcome to <strong>PRN232 — Building Cross-Platform Back-End Application With .NET</strong>. You already know C# and EF Core from PRN212, ASP.NET Core from PRN222, and perhaps Express from SDN302. This opening lesson gives you the whole map in one place: what a .NET Web API actually does, how it compares with MVC, Express, Spring Boot, OData, gRPC and WCF, how your 66 sessions and grades work, how the 85-minute Practical Exam (PE) grades your endpoints, how to set up Windows and Mac, and how to pick the term project you will build from Chapter 1 to the final defense.</p>
<p>This introduction aligns with <strong>FLM slide Chapter 00 (Session 1)</strong> and expands it with verified syllabus rules and real PE exam structure. If you only want a quick summary card or raw material list, you can also revisit the short overview lessons <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-0-1-overview">0.1 — Course overview</a> and <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-0-0-tai-lieu">0.0 — Course materials</a>. Read this lesson carefully once — it will save you dozens of hours of guessing during the semester.</p>

<h3>1. What a back-end and Web API are, where PRN232 sits, and how the stack evolved</h3>
<p>Picture a busy restaurant kitchen with a printed menu. Customers sitting at tables (a React web app), people ordering by phone (a mobile app), and delivery partners (another server) never walk into the kitchen to touch the stove or open the fridge. Instead, they send an order in a standard format ("give me 2 bowls of pho, no onions") and receive a clear response ("order accepted, here is your dish" or "400 — invalid item"). A <strong>Web API</strong> is that ordering counter for software: your back-end sits in front of the database, checks rules and permissions, runs queries, and returns structured data (usually JSON or XML) over HTTP so <em>any</em> client can consume it.</p>
<p>Think about a real product such as <strong>cuongthai.com</strong> or a team project in <a href="/academy/courses/software-development-project">SWP391</a>. The browser must never hold your SQL Server password or write raw SQL queries — anyone opening DevTools would read the password in seconds and delete the entire database. Separating the back-end API solves three problems at once: one source of truth for business rules, security enforced on the server, and one API serving web, mobile, and desktop clients simultaneously.</p>
<p>Inside the FPT University .NET track, PRN232 is the third and final step:</p>
<ul>
  <li><strong><a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a></strong> — C# fundamentals, OOP, LINQ, EF Core, and desktop apps (WPF). You learned how to talk to a database from C#.</li>
  <li><strong><a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-">PRN222</a></strong> — ASP.NET Core foundations (request pipeline, middleware, Dependency Injection, <code>async/await</code>) and server-rendered web apps (MVC, Razor Pages, SignalR).</li>
  <li><strong>PRN232 (this course)</strong> — Cross-platform back-end services with .NET: RESTful Web APIs, DTOs and EF Core statistics, content negotiation, validation and routing, OData, JWT security, JavaScript/React clients, plus WCF, gRPC, and microservices architecture.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Clients (any device)</span><span class="lz-v">React/Next.js web app, mobile app, desktop app, Swagger UI, <code>.http</code> file, or another microservice sending HTTP/HTTPS (or HTTP/2 gRPC) requests.</span></div>
  <div class="lz-layer"><span class="lz-k">2. ASP.NET Core Web API</span><span class="lz-v">Kestrel web server + middleware pipeline (HTTPS, CORS, Authentication, Authorization, Routing) + Controllers / OData / gRPC services + DTO mapping and validation.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Data Access (EF Core)</span><span class="lz-v"><code>DbContext</code> injected via DI, translating C# LINQ queries (<code>Where</code>, <code>Count</code>, <code>Sum</code>, <code>OrderByDescending</code>) into parameterized SQL.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Database (SQL Server)</span><span class="lz-v">Tables with primary/foreign keys (<code>Packages</code>, <code>Members</code>, <code>Bookings</code>…) configured through <code>ConnectionStrings:MyCnn</code> in <code>appsettings.json</code>.</span></div>
</div>

<p><strong>Verified history — how these technologies came to be:</strong></p>
<ul>
  <li><strong>2000 — REST:</strong> Roy Fielding defined the <strong>REST</strong> (Representational State Transfer) architectural style in his PhD dissertation at the University of California, Irvine (<em>Architectural Styles and the Design of Network-based Software Architectures</em>). REST is not a library; it is a set of constraints for using HTTP cleanly.</li>
  <li><strong>From WCF and ASP.NET Web API to ASP.NET Core:</strong> On older Windows-only .NET Framework, Microsoft offered <strong>WCF</strong> (Windows Communication Foundation) for multi-protocol enterprise services and later <strong>ASP.NET Web API</strong> for HTTP/JSON APIs. With <strong>ASP.NET Core</strong> (open source and cross-platform on Linux, macOS, and Windows), Microsoft unified MVC and Web API onto one fast pipeline.</li>
  <li><strong>OData and gRPC:</strong> <strong>OData</strong> (Open Data Protocol) was standardized by <strong>OASIS</strong> (OData 4.0) so clients can filter, sort, and expand datasets through standard URL conventions. <strong>gRPC</strong> was open-sourced by <strong>Google in 2015</strong>, combining HTTP/2 and binary Protocol Buffers for fast service-to-service communication.</li>
  <li><strong>.NET release timeline (verified on official Microsoft .NET support policy):</strong>
    <ul>
      <li><strong>.NET 8 (LTS):</strong> released 14 November 2023, end of support <strong>10 November 2026</strong>.</li>
      <li><strong>.NET 9 (STS):</strong> released 12 November 2024, end of support <strong>10 November 2026</strong>.</li>
      <li><strong>.NET 10 (LTS):</strong> released 11 November 2025, supported until <strong>14 November 2028</strong>.</li>
    </ul>
  </li>
</ul>
<div class="callout warn"><p><strong>Important version note (.NET 8 vs .NET 10):</strong> Official support for .NET 8 ended on 10 November 2026, so for brand-new personal or production projects outside university you should choose <strong>.NET 10 LTS</strong>. However, the PRN232 PE exam (including recent exam papers) and the course textbooks strictly require <strong>.NET 8.0</strong> and C# 12. All code in this course targets .NET 8 so it matches your exam room exactly — and the core ASP.NET Core Web API, EF Core, JWT, and gRPC APIs you learn carry straight over to .NET 10.</p></div>

<h3>2. How PRN232 compares with nearby technologies</h3>
<p>If you already took PRN222 and <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302 (Node.js/Express)</a> or explored <a href="/courses/spring-boot">Spring Boot</a>, you are not starting from zero — you are translating concepts you already know into .NET.</p>
<p><strong>Web API vs MVC / Razor Pages (PRN222):</strong> In PRN222 MVC/Razor Pages, the server combines data with <code>.cshtml</code> templates and returns finished HTML pages. In PRN232 Web API, the controller inherits from <code>ControllerBase</code> (no Views) and returns pure data (JSON/XML) plus precise HTTP status codes (<code>200</code>, <code>201</code>, <code>400</code>, <code>404</code>). The front end (React, mobile, or Postman) decides how to display that data.</p>

<table>
  <thead>
    <tr>
      <th>Concept</th>
      <th>ASP.NET Core Web API (PRN232)</th>
      <th>Node.js + Express (SDN302)</th>
      <th>Spring Boot (Java)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Route &amp; handler</strong></td>
      <td><code>[ApiController]</code> + <code>[HttpGet]</code> / <code>[HttpPost]</code> action in a Controller</td>
      <td><code>router.get('/...', handler)</code> in Express</td>
      <td><code>@RestController</code> + <code>@GetMapping</code> / <code>@PostMapping</code></td>
    </tr>
    <tr>
      <td><strong>Request pipeline</strong></td>
      <td>Middleware (<code>app.UseAuthentication()</code>, <code>app.UseCors()</code>…)</td>
      <td>Express middleware (<code>app.use((req, res, next) =&gt; ...)</code>)</td>
      <td>Servlet Filters &amp; Spring Security filter chain</td>
    </tr>
    <tr>
      <td><strong>Database ORM</strong></td>
      <td>EF Core (<code>DbContext</code> + LINQ)</td>
      <td>Prisma / Mongoose / Sequelize</td>
      <td>Spring Data JPA / Hibernate</td>
    </tr>
    <tr>
      <td><strong>Validation</strong></td>
      <td>Data Annotations + automatic <code>400</code> via <code>[ApiController]</code></td>
      <td>Manual checks or Zod / Joi / express-validator</td>
      <td>Bean Validation (<code>@Valid</code>, <code>@NotNull</code>)</td>
    </tr>
    <tr>
      <td><strong>Style</strong></td>
      <td>Batteries-included framework (built-in DI, config, OpenAPI, auth)</td>
      <td>Minimalist core; you assemble packages yourself</td>
      <td>Batteries-included framework (DI, Security, JPA)</td>
    </tr>
  </tbody>
</table>

<p><strong>Four service styles inside PRN232 — when to use which:</strong></p>
<table>
  <thead>
    <tr>
      <th>Style</th>
      <th>Transport &amp; payload</th>
      <th>Contract</th>
      <th>Best fit</th>
      <th>Course chapter</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>REST (Web API)</strong></td>
      <td>HTTP/1.1 or HTTP/2 · JSON (or XML/CSV)</td>
      <td>OpenAPI / Swagger</td>
      <td>Public APIs, web SPAs, mobile apps, and the PRN232 PE exam</td>
      <td>Chapters 1–6</td>
    </tr>
    <tr>
      <td><strong>OData</strong></td>
      <td>HTTP · JSON (with <code>@odata.*</code> metadata)</td>
      <td>EDM / <code>$metadata</code> XML (OASIS standard)</td>
      <td>Data-heavy tables/dashboards needing ad-hoc <code>$filter</code>, <code>$orderby</code>, <code>$expand</code> without writing custom endpoints</td>
      <td>Chapter 4b</td>
    </tr>
    <tr>
      <td><strong>gRPC</strong></td>
      <td>HTTP/2 · binary Protocol Buffers</td>
      <td>Strict <code>.proto</code> schema file</td>
      <td>High-throughput, low-latency calls and streaming between internal microservices</td>
      <td>Chapter 7 (7.3–7.4)</td>
    </tr>
    <tr>
      <td><strong>WCF / CoreWCF</strong></td>
      <td>Multiple transports (HTTP, TCP, named pipes, MSMQ…) · SOAP XML or REST</td>
      <td><code>[ServiceContract]</code> / WSDL</td>
      <td>Maintaining or migrating legacy enterprise .NET Framework services</td>
      <td>Chapter 7 (7.2)</td>
    </tr>
  </tbody>
</table>

<h3>3. Prerequisites, career outcomes, real systems, and companion courses</h3>
<p><strong>Prerequisites you need before Chapter 1:</strong></p>
<ul>
  <li><strong>C#, OOP, LINQ &amp; EF Core</strong> from <a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a> — especially <code>Where</code>, <code>Select</code>, <code>Sum</code>, <code>Count</code>, <code>OrderByDescending</code>, and navigation properties.</li>
  <li><strong>ASP.NET Core fundamentals</strong> from <a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-">PRN222</a> — <code>Program.cs</code>, middleware ordering, Dependency Injection lifetimes (<code>Scoped</code> vs <code>Singleton</code>), and <code>async/await</code>.</li>
  <li><strong>Relational SQL</strong> from <a href="/academy/courses/introduction-to-databases">DBI202</a> — primary keys, foreign keys, 1-to-many joins, <code>GROUP BY</code>, and running <code>.sql</code> scripts in SQL Server.</li>
  <li><strong>HTTP basics</strong> — methods (<code>GET/POST/PUT/DELETE</code>), headers, and status codes. If you feel rusty, Chapter 1 reviews them from zero, or you can read <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">API &amp; System Design — 0.1 HTTP</a>.</li>
</ul>

<p><strong>What you can build after PRN232 (and the job it prepares you for):</strong> By the end of this course you can design and ship a database-backed REST API in .NET, compute non-trivial statistics with EF Core LINQ, protect endpoints with JWT authentication and role/policy authorization, document every endpoint with Swagger/OpenAPI, connect a JavaScript or React front end with proper CORS, and split a lookup workload into a gRPC microservice. That is the exact day-one skillset companies look for in a <strong>Fresher / Junior Back-End .NET Developer</strong> — including OJT roles at FPT Software and enterprise outsourcing teams.</p>

<p><strong>Real-world systems using this exact stack (official sources):</strong></p>
<ul>
  <li><strong>Microsoft eShop reference application (<code>github.com/dotnet/eShop</code>):</strong> Microsoft's official open-source e-commerce reference system built on ASP.NET Core Web API, EF Core, gRPC, authentication services, and event-driven microservices. You can clone and read its real code at any time.</li>
  <li><strong>ASP.NET Core itself (<code>github.com/dotnet/aspnetcore</code>):</strong> Open-source, cross-platform framework powering Microsoft's own web services and cloud APIs on Linux and Windows.</li>
  <li><strong>Architectural parallel with cuongthai.com:</strong> Even though cuongthai.com runs Next.js + Node.js/Express + PostgreSQL/Prisma, its architecture matches PRN232 piece for piece: a decoupled front end calling a JSON REST API secured with tokens and backed by an ORM.</li>
</ul>

<p><strong>Companion courses on cuongthai.com (cross-linked map):</strong> PRN232 teaches the full syllabus from zero, and whenever you want deeper production mastery, pair it with these exact lessons:</p>
<table>
  <thead>
    <tr>
      <th>Topic in PRN232</th>
      <th>Deep-dive course &amp; exact lesson</th>
      <th>Related Academy course</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>REST design, status codes, errors</td>
      <td><a href="/courses/api-design">API &amp; System Design</a> — <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">1.3 Status codes</a>, <a href="/courses/api-design/learn?lessonSlug=api-2-1-problem-details">2.1 Problem Details</a></td>
      <td><a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a></td>
    </tr>
    <tr>
      <td>JWT, password hashing, sessions</td>
      <td><a href="/courses/authentication">Authentication</a> — <a href="/courses/authentication/learn?lessonSlug=auth-4-1-giai-ma-bang-tay">4.1 Decode JWT by hand</a>, <a href="/courses/authentication/learn?lessonSlug=auth-2-1-da-co-csdl">2.1 Password storage</a></td>
      <td><a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-">PRN222</a></td>
    </tr>
    <tr>
      <td>API security risks (BOLA/IDOR, SQLi)</td>
      <td><a href="/courses/web-security">Web Security</a> — <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1 IDOR / BOLA</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1 SQL Injection</a></td>
      <td><a href="/academy/courses/software-architecture-and-design">SWD392</a></td>
    </tr>
    <tr>
      <td>React front end calling Web API</td>
      <td><a href="/courses/react">React</a> — <a href="/courses/react/learn?lessonSlug=rx-0-1-cai-dat">0.1 Vite setup</a>, <a href="/courses/react/learn?lessonSlug=rx-4-1-use-effect">4.1 useEffect</a></td>
      <td><a href="/academy/courses/front-end-web-development-with-react">FER202</a></td>
    </tr>
    <tr>
      <td>Running SQL Server on Mac &amp; microservices</td>
      <td><a href="/courses/docker">Docker</a> — <a href="/courses/docker/learn?lessonSlug=dk-0-3-nam-phut">0.3 First container in 5 minutes</a></td>
      <td><a href="/academy/courses/software-development-project">SWP391</a></td>
    </tr>
  </tbody>
</table>

<h3>4. The 66-session FLM roadmap, 5 CLOs, and exact grading rules</h3>
<p>According to the official FPT University FLM syllabus (<strong>sylID 13893</strong>, Decision <strong>1402/QD-DHFPT</strong> dated 12/12/2025), PRN232 is a <strong>3-credit</strong> offline course spanning <strong>66 sessions</strong> (49.5 classroom hours + 145 minutes final exams + 98.1 self-study hours). Attendance of <strong>at least 80%</strong> of sessions is mandatory to sit the final exams.</p>
<p>The syllabus defines <strong>5 Course Learning Outcomes (CLOs)</strong>: <strong>CLO1</strong> (.NET Core &amp; ASP.NET Core Web API architecture), <strong>CLO2</strong> (Models, OData, EF Core, Media Formatters &amp; Content Negotiation), <strong>CLO3</strong> (Security in RESTful Web Services), <strong>CLO4</strong> (JavaScript clients &amp; AJAX calls), and <strong>CLO5</strong> (WCF, gRPC &amp; Microservices introduction).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 1–11 · Kickoff, Ch1 Web API &amp; Ch2 EF Core</div><div class="lz-nsub">S1 Intro, S2 C#/ASP.NET review, S3 Group Project topic selection, S4–9 Ch1 RESTful Web API, S10–11 Ch2 Models &amp; EF Core (core of the PE exam).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 12–21 · Ch3 Formatters, Ch4 Binding/Routing &amp; PT1</div><div class="lz-nsub">S12 Project Assistant 1, S13–16 Ch3 Content Negotiation, S17–18 Ch4 Binding/Validation/Routing, S19 Lab 1, S20 Assignment 1, <strong>S21 Progress Test 1</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 22–33 · Ch4b OData &amp; Ch5 Security (JWT)</div><div class="lz-nsub">S22–27 OData (6 full sessions!), S28–33 Authentication, Authorization, JWT &amp; hardening REST APIs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 34–48 · Ch6 JS/React Clients &amp; PT2</div><div class="lz-nsub">S34–45 jQuery AJAX &amp; React clients + CORS, S46 Lab 2 &amp; Assignment 2, <strong>S47 Progress Test 2</strong>, S48 Project Assistant 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 49–66 · Ch7 WCF/gRPC/Microservices &amp; Defense</div><div class="lz-nsub">S49–51 WCF/CoreWCF, S52–57 gRPC, S58–60 Microservices, S61–66 Group Project defense — followed by PE (85 min) and TE (60 min).</div></div></div>
</div>

<div class="callout warn"><p><strong>Watch out for FLM slide numbering:</strong> In the official slide deck folder, file <code>Chapter 04</code> covers <strong>OData</strong> while file <code>Chapter 05</code> covers <strong>Binding, Validation and Routing</strong> — the opposite order of the syllabus session table. On this website we always refer to chapters by <strong>topic name</strong> (Chapter 4 = Binding, Validation &amp; Routing; Chapter 4b = OData) so you never open the wrong deck.</p></div>

<table>
  <thead>
    <tr>
      <th>Assessment component</th>
      <th>Weight</th>
      <th>Format &amp; key details</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Assignments (x2)</strong></td>
      <td><strong>15%</strong></td>
      <td>Individual practical assignments (Sessions 20 and 46).</td>
    </tr>
    <tr>
      <td><strong>Group Project</strong></td>
      <td><strong>25%</strong></td>
      <td>Team of 3–5 students; choose topic in Session 3, defend in Sessions 61–66.</td>
    </tr>
    <tr>
      <td><strong>Progress Tests (x2)</strong></td>
      <td><strong>5%</strong></td>
      <td>20 multiple-choice questions / 30 minutes each (Sessions 21 and 47).</td>
    </tr>
    <tr>
      <td><strong>Practical Exam (PE)</strong></td>
      <td><strong>25%</strong></td>
      <td>85 minutes, hands-on .NET 8 Web API + EF Core exam, manually graded by a panel.</td>
    </tr>
    <tr>
      <td><strong>Theoretical Exam (TE / FE)</strong></td>
      <td><strong>30%</strong></td>
      <td>60 minutes, 50 multiple-choice questions (5–15 questions per Learning Outcome).</td>
    </tr>
  </tbody>
</table>
<p><strong>Passing criteria (per official FLM syllabus):</strong> Attend <strong>&ge; 80%</strong> of sessions, score <strong>PE &gt; 0</strong>, <strong>TE &ge; 4.0</strong>, and <strong>Total &ge; 5.0</strong> (out of 10). Note: an older line on FLM slide 10 mistakenly displays <code>10%(PT)+10%(AS)</code> and <code>PE &gt;= 4</code> — always verify against the current official FLM syllabus on your university portal.</p>

<h3>5. Anatomy of the real PRN232 PE (85 minutes) — and the traps that cost zero points</h3>
<p>The biggest mistake students make is waiting until week 9 to see what the Practical Exam looks like. Knowing the exact contract on day one turns every chapter into direct PE training.</p>
<p><strong>Non-negotiable exam room rules (violating even ONE invalidates the submission):</strong></p>
<ul>
  <li>You must use <strong>Visual Studio 2022++</strong> and target <strong>.NET 8.0</strong>.</li>
  <li>You are given a <code>.sql</code> script and a starter Visual Studio solution inside a zip archive. Execute the SQL script first and work <strong>inside the given solution</strong>.</li>
  <li><strong>No extra NuGet packages allowed</strong> — do not install AutoMapper, FluentValidation, or extra libraries via NuGet Package Manager. Solve everything with the packages already in the starter solution.</li>
  <li><strong>Adjustable connection string:</strong> Your database connection string MUST be configurable in <code>appsettings.json</code> under the exact key <code>ConnectionStrings:MyCnn</code> — hardcoding it inside <code>OnConfiguring</code> or renaming the key results in <strong>0 points</strong>.</li>
  <li><strong>Publish and submit:</strong> Publish using <code>dotnet publish -c Release -o ./Q1_&lt;StudentAccount&gt;</code> and submit the project root folder into <strong>PEA_Client</strong>. If the folder is too large, you may delete <code>/bin</code> and <code>/obj</code> before submitting.</li>
</ul>

<pre><code class="language-json">// FirstGymApi/appsettings.json — exact ConnectionStrings:MyCnn pattern required by the PE
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "MyCnn": "Server=localhost;Database=GymManagementDB;Uid=sa;Pwd=YourStrong@Passw0rd;TrustServerCertificate=True;"
  }
}</code></pre>

<p><strong>What the four typical PE endpoints ask you to build:</strong> Using a gym/service-management schema as a representative pattern (exact domains vary by exam paper), a PE typically requires four REST endpoints built with .NET 8 and EF Core:</p>
<ol>
  <li><strong>GET collection + count statistic</strong> (for example <code>GET /api/MembershipPackages</code>): return all parent records in JSON with exact field names plus a computed count of child records (e.g. <code>MemberCount</code> via LINQ <code>Count</code>).</li>
  <li><strong>GET advanced filter + LINQ aggregations</strong> (for example an absolute route like <code>GET /api/filter-members</code>): accept optional query parameters (<code>packageId</code>, <code>minDuration</code>), compute a sum returning <strong><code>0</code></strong> when empty (e.g. <code>TotalMinutesTrained</code>), look up the most recent related record by timestamp returning a fallback string (e.g. <code>"No Trainers"</code>) when none exists, return <strong><code>400 Bad Request</code></strong> if a numeric filter is negative, and sort descending by date.</li>
  <li><strong>POST create resource</strong> (for example <code>POST /api/MembershipPackages</code>): accept specified input fields, save to SQL Server, and return <strong><code>201 Created</code></strong> with the complete newly created entity — making sure collection navigation properties serialize as empty arrays <code>[]</code> rather than <code>null</code>.</li>
  <li><strong>DELETE resource by ID</strong> (for example <code>DELETE /api/MembershipPackages/{packageId}</code>): return <strong><code>404 Not Found</code></strong> when the ID does not exist, and delete cleanly with <code>200 OK</code> or <code>204 No Content</code> as specified.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Min 0–10</span><span class="lz-t">Read rules &amp; run SQL</span><span class="lz-d">Read submission rules, run the given <code>.sql</code> script in SSMS, and verify every table and relationship.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Min 10–20</span><span class="lz-t">Check models &amp; wire MyCnn</span><span class="lz-d">First open the starter solution to see whether models and <code>DbContext</code> already exist. If they do, simply put <code>MyCnn</code> in <code>appsettings.json</code>, delete hardcoded <code>OnConfiguring</code>, and register <code>AddDbContext</code> using <code>GetConnectionString("MyCnn")</code>; if not, scaffold using only the packages already in the solution (no extra NuGet — detailed in <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-2-ef-core-web-api">Ch2.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Min 20–55</span><span class="lz-t">Implement 4 endpoints</span><span class="lz-d">Build GET count, POST 201, DELETE 404/204 first, then focus carefully on the LINQ filter/aggregation endpoint.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Min 55–72</span><span class="lz-t">Verify every contract</span><span class="lz-d">Test every URL, edge case (negative param -&gt; 400, zero sessions -&gt; 0 &amp; fallback string), status code, and JSON field name in Swagger / <code>.http</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Min 72–80</span><span class="lz-t">Publish &amp; clean</span><span class="lz-d">Run <code>dotnet publish -c Release -o ./Q1_&lt;Account&gt;</code>, verify the output folder exists, remove <code>/bin</code> and <code>/obj</code> if oversized.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6 · Min 80–85</span><span class="lz-t">Submit via PEA_Client</span><span class="lz-d">Upload the root folder into <code>PEA_Client</code> and double-check that the submitted package matches the required name.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The eight fastest ways to lose all points on the PRN232 PE.</strong> (1) Leaving the connection string hardcoded in <code>DbContext.OnConfiguring</code> instead of reading <code>ConnectionStrings:MyCnn</code> from <code>appsettings.json</code> -&gt; <strong>0 points</strong>. (2) Adding an extra NuGet package -&gt; <strong>invalid submission</strong>. (3) Returning <code>200 OK</code> on a <code>POST</code> when the prompt demands <code>201 Created</code>. (4) Letting an empty navigation collection serialize as <code>null</code> instead of <code>[]</code>, or an empty <code>Sum</code> crash/return <code>null</code> instead of <code>0</code>. (5) Forgetting the leading <code>/</code> on an absolute route (<code>[HttpGet("api/filter-members")]</code> inside <code>[Route("api/[controller]")]</code> becomes <code>/api/Members/api/filter-members</code> instead of <code>/api/filter-members</code>!). (6) Forgetting descending sort on <code>JoinDate</code>. (7) Returning raw EF entities that cause an infinite JSON object cycle. (8) Forgetting <code>dotnet publish -c Release -o ./Q1_...</code> before submitting.</p></div>

<p><strong>See a self-check checklist run for real (Node simulation — mimics how you inspect your JSON by eye before submitting, NOT an official university grading tool, and not C#):</strong> Below is a deterministic Node script (<code>chay/prn232-d0-5-bat-dau-tai-day/01-pe-contract-checker.mjs</code>) that automates the same manual checklist you should run in Swagger or <code>.http</code> before submitting: one clean sample and one sample with four classic mistakes.</p>
<pre><code class="language-javascript">// chay/prn232-d0-5-bat-dau-tai-day/01-pe-contract-checker.mjs (excerpt — Node self-check simulation)
function checkFilterMembersResponse(label, statusCode, rows) {
  const issues = [];
  if (statusCode !== 200) issues.push(&#96;Expected HTTP 200, got &#36;{statusCode}&#96;);
  for (let i = 0; i &lt; rows.length; i++) {
    const row = rows[i];
    const rowKeysLower = new Map(Object.keys(row).map((k) =&gt; [k.toLowerCase(), k]));
    for (const field of requiredFilterFields) {
      if (!(field in row)) {
        const matched = rowKeysLower.get(field.toLowerCase());
        if (matched) issues.push(&#96;Row[&#36;{i}] casing mismatch: got "&#36;{matched}", spec shows "&#36;{field}" (match spec casing to be safe)&#96;);
        else issues.push(&#96;Row[&#36;{i}] missing field "&#36;{field}"&#96;);
      }
    }
    if (typeof row.TotalMinutesTrained !== 'number') {
      issues.push(&#96;Row[&#36;{i}].TotalMinutesTrained must be a number (0 when empty), got &#36;{String(row.TotalMinutesTrained)}&#96;);
    }
    if (i &gt; 0 &amp;&amp; row.JoinDate &gt; rows[i - 1].JoinDate) {
      issues.push(&#96;Sort violation at Row[&#36;{i}]: JoinDate &#36;{row.JoinDate} appears after &#36;{rows[i - 1].JoinDate} (must be DESC)&#96;);
    }
  }
  return { label, issues };
}</code></pre>
<h4>Real output from running the Node self-check simulation</h4>
<div class="out">[PASS] PASS_SAMPLE GET /api/filter-members
[PASS] PASS_SAMPLE POST /api/MembershipPackages
[FAIL] FAIL_SAMPLE GET /api/filter-members (4 issues)
  - Row[1] casing mismatch: got "memberId", spec shows "MemberId" (match spec casing to be safe)
  - Row[1].TotalMinutesTrained must be a number (0 when empty), got null
  - Row[1].LastTrainerName must be non-empty string ("No Trainers" when none), got null
  - Sort violation at Row[1]: JoinDate 2026-03-10 appears after 2026-01-15 (must be DESC)
[FAIL] FAIL_SAMPLE POST /api/MembershipPackages (2 issues)
  - Expected HTTP 201 Created, got 200
  - Navigation property "Members" must be [] (empty array), got null</div>
<p>Notice how every item flagged above comes from small contract details — field casing, <code>null</code> vs <code>0</code>, <code>null</code> vs <code>[]</code>, sort direction, and <code>200</code> vs <code>201</code>. Note that it is <strong>unclear whether the human grading panel treats JSON field names as case-sensitive</strong>; to stay safe, always output the exact field names shown in the exam prompt. Because ASP.NET Core serializes JSON in <strong>camelCase</strong> by default (<code>memberId</code>), when a prompt specifies <strong>PascalCase</strong> (<code>MemberId</code>), configure <code>AddControllers().AddJsonOptions(o =&gt; o.JsonSerializerOptions.PropertyNamingPolicy = null)</code> in <code>Program.cs</code> — we walk through this thoroughly in <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-4-dto-json">Chapter 2.4</a>.</p>

<p><strong>Security mindset from day one (how attackers abuse sloppy APIs):</strong> Two real-world mistakes appear in student and junior Web APIs all the time. First, committing <code>appsettings.json</code> containing a real SQL Server password or JWT signing secret to a public GitHub repository — automated bots scan public commits continuously and hijack leaked credentials within minutes (we fix this with <code>dotnet user-secrets</code> and environment variables in Chapter 5). Second, <strong>BOLA / IDOR</strong> (Broken Object Level Authorization — OWASP API Security Top 10): if <code>GET /api/members/102</code> only checks that you are logged in, without checking whether member <code>102</code> belongs to you, an attacker simply loops <code>101, 102, 103...</code> and downloads every customer's profile. Chapter 5 and <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1</a> show how to block this cleanly.</p>

<h3>6. Setting up your machine (Windows exam setup vs Mac at home) and API test tools</h3>
<p>You work on a MacBook at home and sit the PE on a Windows PC with Visual Studio 2022. Set up your tools so switching between them feels natural:</p>
<table>
  <thead>
    <tr>
      <th>Layer</th>
      <th>Windows (matches PE exam room)</th>
      <th>macOS (home MacBook)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>.NET SDK</strong></td>
      <td><strong>.NET 8.0 SDK</strong> (installed with VS 2022 or standalone)</td>
      <td><strong>.NET 8.0 SDK</strong> from <code>dotnet.microsoft.com/download</code></td>
    </tr>
    <tr>
      <td><strong>IDE / Editor</strong></td>
      <td><strong>Visual Studio 2022</strong> (workload: <em>ASP.NET and web development</em>)</td>
      <td><strong>VS Code + C# Dev Kit</strong> or <strong>JetBrains Rider</strong> (note: Visual Studio for Mac was retired on 31 August 2024)</td>
    </tr>
    <tr>
      <td><strong>SQL Server</strong></td>
      <td><strong>SQL Server Express / Developer</strong> + <strong>SSMS</strong> (SQL Server Management Studio)</td>
      <td>No native macOS installer — run SQL Server in Docker (<code>mcr.microsoft.com/mssql/server:2022-latest</code>, connect via <code>Server=localhost,1433</code>) and inspect databases with <strong>VS Code's MSSQL extension</strong> (Azure Data Studio was retired on 28 February 2026). <em>Note (uncertain smoothness on Apple Silicon):</em> on arm64 Macs this image runs under amd64 emulation, so performance varies; always practice on a Windows lab PC before the PE.</td>
    </tr>
    <tr>
      <td><strong>API test tools</strong></td>
      <td>Swagger UI (built into .NET 8 template), Visual Studio <code>.http</code> files, Postman, <code>curl</code></td>
      <td>Swagger UI, VS Code REST Client / <code>.http</code> files, Postman, <code>curl</code></td>
    </tr>
  </tbody>
</table>

<h3>▶ Type it on your machine</h3>
<div class="callout warn"><p><strong>⚙ The C# code in this lesson was NOT compiled or run on the authoring machine</strong> (it has no .NET SDK). It follows the official .NET 8 docs linked below — type it into Visual Studio 2022 / <code>dotnet</code> on your machine and trust what YOUR compiler says.</p></div>
<p>Before Chapter 1 begins, verify your environment by creating a minimal .NET 8 controller-based Web API named <code>FirstGymApi</code>. On <strong>Windows + Visual Studio 2022</strong>: choose <em>Create a new project</em> -&gt; <em>ASP.NET Core Web API</em> -&gt; name it <code>FirstGymApi</code> -&gt; select Framework <strong>.NET 8.0 (Long Term Support)</strong> -&gt; check <strong>Use controllers</strong> and <strong>Enable OpenAPI support</strong>. On <strong>macOS / Terminal / PowerShell</strong>, run the equivalent CLI commands (note the <code>--use-controllers</code> flag — without it, .NET 8 defaults to Minimal API):</p>
<pre><code class="language-bash"># Run in PowerShell (Windows) or Terminal (macOS)
dotnet --list-sdks
dotnet new webapi --use-controllers -n FirstGymApi
cd FirstGymApi
dotnet run</code></pre>

<p>Open <code>Program.cs</code> and inspect the minimal pipeline generated for a controller-based API (full files are also saved in <code>chay/prn232-d0-5-bat-dau-tai-day/</code>):</p>
<pre><code class="language-csharp">// FirstGymApi/Program.cs
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

// Register controller-based REST API support and Swagger/OpenAPI
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Enable interactive Swagger UI during local development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();</code></pre>

<p>Add a tiny health-check controller at <code>Controllers/PingController.cs</code> so you can call your first endpoint right away:</p>
<pre><code class="language-csharp">// FirstGymApi/Controllers/PingController.cs
using Microsoft.AspNetCore.Mvc;

namespace FirstGymApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PingController : ControllerBase
{
    [HttpGet]
    public IActionResult GetStatus()
    {
        return Ok(new
        {
            Service = "FirstGymApi",
            Status = "Ready",
            TargetFramework = "net8.0"
        });
    }
}</code></pre>

<p><strong>Check your real port first:</strong> The .NET 8 template assigns random ports inside <code>Properties/launchSettings.json</code>, and plain <code>dotnet run</code> starts the first (<code>http</code>) profile by default (for example <code>http://localhost:5xxx</code>). Copy the actual URL printed on the <code>Now listening on: ...</code> line in your console (or check <code>Properties/launchSettings.json</code>). If you prefer HTTPS from the CLI, trust the local dev certificate once with <code>dotnet dev-certs https --trust</code> and start with <code>dotnet run --launch-profile https</code> (or press F5 in Visual Studio 2022).</p>
<p>Test your endpoint in any of three ways: (1) open <code>&lt;your-URL&gt;/swagger</code> in your browser and click <strong>Try it out</strong> on <code>GET /api/Ping</code>; (2) create a <code>smoke-test.http</code> file inside Visual Studio 2022 / VS Code, paste your real URL into <code>@FirstGymApi_HostAddress</code>, and click <strong>Send Request</strong>; or (3) run <code>curl</code> from a second terminal:</p>
<pre><code class="language-http"># Replace with the real URL from "Now listening on" in your console or Properties/launchSettings.json
# Example: http://localhost:5xxx (default dotnet run) or https://localhost:7xxx (--launch-profile https)
@FirstGymApi_HostAddress = http://localhost:&lt;http-port&gt;

### Smoke test (expected specification: HTTP 200 OK with JSON body)
GET {{FirstGymApi_HostAddress}}/api/ping
Accept: application/json</code></pre>
<pre><code class="language-bash"># Run in a second Terminal/PowerShell (replace &lt;http-port&gt; / &lt;https-port&gt; with your actual port)
# 1) HTTP (matches default dotnet run profile)
curl http://localhost:&lt;http-port&gt;/api/ping

# 2) HTTPS (when using --launch-profile https or VS F5; -k skips the self-signed dev cert error)
curl -k https://localhost:&lt;https-port&gt;/api/ping</code></pre>
<p>According to ASP.NET Core's default JSON serialization specification, calling <code>GET /api/ping</code> returns HTTP <strong><code>200 OK</code></strong> with a JSON object containing <code>service</code>, <code>status</code>, and <code>targetFramework</code> (camelCase by default — <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-4-dto-json">Chapter 2.4</a> shows how to switch to PascalCase with <code>PropertyNamingPolicy = null</code> when a PE prompt requires it). Next, add the <code>"ConnectionStrings": { "MyCnn": "..." }</code> block into <code>appsettings.json</code> (on macOS with Docker SQL Server, specify the port explicitly as <code>Server=localhost,1433;...</code>). Because <code>PingController</code> does not touch the database yet, at this stage simply test your server address and login in <strong>SSMS</strong> (Windows) or <strong>VS Code's MSSQL extension</strong> (macOS/Windows/Linux) — wiring EF Core so the API actually reads <code>ConnectionStrings:MyCnn</code> comes in <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-2-ef-core-web-api">Chapter 2.2</a>.</p>

<h3>7. How to study each chapter — and your term project</h3>
<p>Following FLM Chapter 00's study workflow plus our hands-on practice loop, follow five steady steps for every chapter: (1) read the deep lesson and map every .NET concept to what you already know in Express; (2) type the C# code on your own machine and call every endpoint yourself; (3) complete the <strong>Chapter Lab + Project Milestone</strong> (which grows your chosen term project step by step); (4) take the <strong>8-question scenario Quiz</strong> to catch TE traps early; and (5) drill past exam patterns on the <a href="/exam?course=PRN232">PRN232 Exam Room</a>.</p>
<p><strong>Your term project (prepares both your 25% Group Project and your 25% PE):</strong> Instead of building throwaway toy demos, you will pick <strong>ONE</strong> SQL Server back-end domain today and evolve it across every chapter: Ch1 skeleton CRUD -&gt; Ch2 EF Core + DTO + PE-style statistics -&gt; Ch3 JSON/XML/CSV content negotiation -&gt; Ch4 optional filters &amp; validation -&gt; Ch4b OData queries -&gt; Ch5 JWT auth &amp; roles -&gt; Ch6 JS/React client -&gt; Ch7 one extracted gRPC service + microservices diagram -&gt; Final defense &amp; <code>dotnet publish</code>.</p>
<p>Choose one of the <strong>6 suggested topics</strong> below (each has 3–4 tables with 1-to-many relationships, timestamps, and numeric columns ideal for PE-style LINQ statistics) — or propose your own:</p>
<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Suggested term project topic</th>
      <th>3–4 SQL Server tables (1-to-many relations)</th>
      <th>Sample PE-style statistic endpoint</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1</strong></td>
      <td><strong>Gym Membership &amp; Personal Trainer API</strong></td>
      <td><code>Packages</code> (1-n) <code>Members</code> (1-n) <code>Bookings</code> (n-1) <code>Trainers</code></td>
      <td>Member count per package, total training minutes, latest trainer name</td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td><strong>University Library Lending API</strong></td>
      <td><code>Categories</code> (1-n) <code>Books</code> (1-n) <code>BorrowRecords</code> (n-1) <code>Students</code></td>
      <td>Book count per category, total overdue days, latest borrower</td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td><strong>Sports Court Booking API</strong></td>
      <td><code>SportTypes</code> (1-n) <code>Courts</code> (1-n) <code>Bookings</code> (n-1) <code>Customers</code></td>
      <td>Court count per sport, total hours booked, most recent booking time</td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td><strong>Campus Club &amp; Event Management API</strong></td>
      <td><code>Clubs</code> (1-n) <code>Events</code> (1-n) <code>Registrations</code> (n-1) <code>Students</code></td>
      <td>Member/event count per club, total attendance points, latest event joined</td>
    </tr>
    <tr>
      <td><strong>5</strong></td>
      <td><strong>Dormitory Maintenance Ticket API</strong></td>
      <td><code>Dorms</code> (1-n) <code>Rooms</code> (1-n) <code>Tickets</code> (n-1) <code>Technicians</code></td>
      <td>Open ticket count per dorm, total repair hours, latest assigned technician</td>
    </tr>
    <tr>
      <td><strong>6</strong></td>
      <td><strong>Capstone Grading &amp; Submission API</strong></td>
      <td><code>Courses</code> (1-n) <code>Teams</code> (1-n) <code>Submissions</code> (1-n) <code>Evaluations</code></td>
      <td>Submission count per team, average/total rubric score, latest reviewer</td>
    </tr>
    <tr>
      <td><strong>7</strong></td>
      <td><strong>Your own custom topic (self-proposed)</strong></td>
      <td>3–4 tables with at least two 1-to-many foreign keys, one date/time column, and one numeric metric column</td>
      <td>At least one <code>COUNT</code>, one <code>SUM</code> (returning 0 when empty), and one "latest record" query</td>
    </tr>
  </tbody>
</table>
<div class="callout ok"><p><strong>Your first milestone today:</strong> Pick a domain from the table above (or write down your custom 3–4 table schema) and <strong>register your term project topic below</strong> so you can start building right away in Chapter 1's project milestone.</p></div>

<h3>How companies work</h3>
<p>In real .NET back-end teams (such as enterprise delivery units at FPT Software), developers rarely jump straight into writing controllers against a raw database. First, the team agrees on the <strong>API contract</strong> (OpenAPI/Swagger schema, URL structure, status codes, and DTO shapes) so web and mobile engineers can build against mocks in parallel. Second, secrets such as SQL Server passwords and JWT signing keys never live in Git-tracked <code>appsettings.json</code> — local developers use <code>dotnet user-secrets</code>, while staging and production inject environment variables or a key vault. Third, teams keep EF Core entities strictly separate from API DTOs so a database column rename never silently breaks deployed mobile apps, and automated integration tests run in CI on every pull request.</p>

<h3>What interviewers ask</h3>
<ol>
  <li><strong>"What is the real difference between ASP.NET Core MVC and ASP.NET Core Web API?"</strong> — <em>Short answer:</em> Both run on the same ASP.NET Core pipeline, but MVC returns server-rendered HTML views (<code>Controller</code> + <code>View()</code>), whereas Web API returns structured data like JSON/XML with explicit HTTP status codes (<code>ControllerBase</code> + <code>[ApiController]</code>) so multiple clients (React, mobile, desktop) can share one back end.</li>
  <li><strong>"When would you pick REST vs OData vs gRPC?"</strong> — <em>Short answer:</em> REST for general web/mobile APIs where simplicity and broad tooling matter; OData when clients need flexible query parameters (<code>$filter</code>, <code>$orderby</code>, <code>$expand</code>) over tabular data without adding custom endpoints; gRPC for high-speed, strongly typed internal microservice-to-microservice calls or streaming over HTTP/2.</li>
  <li><strong>"Why shouldn't you hardcode a connection string in DbContext, and why shouldn't you return raw EF Core entities directly from an endpoint?"</strong> — <em>Short answer:</em> Hardcoding breaks configuration across dev/staging/prod (and scores 0 when the PE panel switches to the grading database via <code>MyCnn</code>) and risks leaking credentials into Git. Returning raw entities exposes internal columns, enables overposting attacks, and often crashes JSON serialization with circular navigation references — DTOs solve all three.</li>
</ol>

<h3>🎯 What the exam asks</h3>
<p>Below are four TE/PT-style scenario questions testing the foundations from this opening lesson, followed by how these rules show up directly in the PE:</p>
<ol>
  <li><strong>Scenario 1 (Web API vs MVC):</strong> A team needs one .NET 8 back end that serves both a React single-page web app and a Flutter mobile app with JSON data. Which base class and attribute should their API controllers use?<br />
  A. <code>Controller</code> with <code>View()</code> · B. <code>PageModel</code> with Razor Pages · C. <code>ControllerBase</code> with <code>[ApiController]</code> · D. <code>Hub</code> with SignalR.<br />
  <em>Answer: <strong>C</strong>.</em> <code>ControllerBase</code> provides HTTP action results without HTML view overhead, and <code>[ApiController]</code> adds REST API conventions (automatic 400 validation responses and parameter source inference).</li>
  <li><strong>Scenario 2 (WCF vs Web API):</strong> Compared to ASP.NET Core Web API, which capability is WCF historically best known for?<br />
  A. Built-in React rendering · B. Supporting multiple transport protocols such as HTTP, TCP, named pipes, and MSMQ · C. Requiring JSON-only payloads · D. Running exclusively on Linux containers.<br />
  <em>Answer: <strong>B</strong>.</em> Web API focuses on HTTP/HTTPS, whereas WCF was designed around multi-transport enterprise messaging (covered in Chapter 7).</li>
  <li><strong>Scenario 3 (PE configuration):</strong> A student scaffolds EF Core for the PRN232 PE and leaves the SQL Server connection string inside <code>OnConfiguring</code> while leaving <code>appsettings.json</code> empty. What happens when the grading panel runs the published API against the grading database?<br />
  A. EF Core automatically guesses the grading server · B. The panel cannot point the app to its grading database via <code>ConnectionStrings:MyCnn</code>, causing the submission to score 0 · C. Visual Studio rewrites <code>OnConfiguring</code> on publish · D. Only <code>POST</code> fails.<br />
  <em>Answer: <strong>B</strong>.</em> Exam instructions explicitly require the connection string to be adjustable via <code>ConnectionStrings:MyCnn</code> in <code>appsettings.json</code>.</li>
  <li><strong>Scenario 4 (Status codes &amp; JSON shape):</strong> A <code>POST /api/Packages</code> endpoint inserts a new package and returns <code>Ok(package)</code> where <code>package.Members</code> is <code>null</code>. The specification asks for <code>201 Created</code> and empty arrays <code>[]</code> for navigation lists. How many contract requirements are broken?<br />
  A. None · B. One (status code only) · C. One (null list only) · D. Two (returns 200 instead of 201, and <code>null</code> instead of <code>[]</code>).<br />
  <em>Answer: <strong>D</strong>.</em> Both the HTTP status code and the JSON property shape must match the specification exactly.</li>
</ol>
<p><strong>Direct PE link:</strong> Every rule in Section 5 — <code>.NET 8.0</code>, no extra NuGet packages, <code>ConnectionStrings:MyCnn</code>, exact route/field/status-code fidelity, and <code>dotnet publish -c Release -o ./Q1_&lt;Account&gt;</code> — is checked on every single PRN232 PE submission. Keep the checklist from this lesson open whenever you practice Labs 1 through 7.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>On your machine, verify your installed SDKs with <code>dotnet --list-sdks</code> (confirm an <code>8.0.x</code> SDK is present).</li>
  <li>Create <code>FirstGymApi</code> using Visual Studio 2022 (<em>ASP.NET Core Web API</em>, .NET 8, <em>Use controllers</em>) or <code>dotnet new webapi --use-controllers -n FirstGymApi</code>.</li>
  <li>Add <code>Controllers/PingController.cs</code> and the <code>ConnectionStrings:MyCnn</code> block in <code>appsettings.json</code> (use <code>Server=localhost,1433</code> if running SQL Server in Docker on macOS), and verify your SQL Server login in SSMS (Windows) or VS Code with the "SQL Server (mssql)" extension (macOS, Linux).</li>
  <li>Start the app, read the real port from <code>Now listening on</code> (or <code>Properties/launchSettings.json</code>), call <code>GET /api/ping</code> via Swagger UI, <code>smoke-test.http</code>, or <code>curl http://localhost:&lt;http-port&gt;/api/ping</code>, and confirm you receive HTTP <code>200 OK</code> with JSON.</li>
  <li>Pick one of the 6 suggested term project topics (or draft your own 3–4 table schema with 1-to-many foreign keys) and note down the 4 tables and one <code>COUNT</code> + one <code>SUM</code> statistic you want to build.</li>
</ol>
<p><strong>Done when:</strong> <code>dotnet --list-sdks</code> lists <code>8.0.x</code>, your local <code>GET /api/ping</code> returns HTTP <code>200 OK</code> with JSON in Swagger UI or <code>.http</code>, <code>appsettings.json</code> contains the <code>ConnectionStrings:MyCnn</code> key, and you have registered your term project topic.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Web API</span><span class="v">A back-end HTTP service that returns structured data (JSON/XML) and status codes rather than HTML pages, so web, mobile, and desktop clients can share it.</span></div>
  <div class="kv"><span class="k">REST</span><span class="v">Representational State Transfer — an architectural style defined by Roy Fielding (2000) using stateless HTTP requests on noun-based resources.</span></div>
  <div class="kv"><span class="k">DTO (Data Transfer Object)</span><span class="v">A dedicated class defining the exact JSON fields sent to or returned by an API, keeping internal EF Core entities hidden and preventing object cycles.</span></div>
  <div class="kv"><span class="k">ConnectionStrings:MyCnn</span><span class="v">The exact JSON key in <code>appsettings.json</code> required by PRN232 PE instructions so the grading environment can switch SQL Server databases without recompiling.</span></div>
  <div class="kv"><span class="k">OData</span><span class="v">Open Data Protocol (OASIS standard) — lets clients query REST endpoints dynamically via URL options like <code>$filter</code>, <code>$orderby</code>, <code>$select</code>, and <code>$expand</code>.</span></div>
  <div class="kv"><span class="k">gRPC</span><span class="v">High-performance open-source RPC framework (released by Google in 2015) using HTTP/2 and binary Protocol Buffers, ideal for internal microservices.</span></div>
  <div class="kv"><span class="k">Swagger / OpenAPI</span><span class="v">A machine-readable specification and interactive browser UI for documenting and testing Web API endpoints directly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>PRN232 completes the FPTU .NET sequence (PRN212 -&gt; PRN222 -&gt; PRN232), focusing on cross-platform back-end services: REST Web API, EF Core/LINQ, Content Negotiation, Validation/Routing, OData, JWT security, JS/React clients, WCF, gRPC, and Microservices.</li>
  <li>Although .NET 8 LTS reached end of support on 10/11/2026 (with .NET 10 LTS active until 14/11/2028), the PRN232 PE strictly requires <strong>.NET 8.0</strong> and Visual Studio 2022++, and the skills transfer directly to .NET 10.</li>
  <li>Course grades combine Assignments (15%), Group Project (25%), Progress Tests (5%), Practical Exam (25%), and Theoretical Exam (30%); passing requires &ge; 80% attendance, PE &gt; 0, TE &ge; 4, and Total &ge; 5.</li>
  <li>On the 85-minute PE, never hardcode the connection string (always use <code>ConnectionStrings:MyCnn</code>), never add extra NuGet packages, match every URL/field name/status code (200/201/400/404) and empty list <code>[]</code>, and publish via <code>dotnet publish -c Release -o ./Q1_&lt;Account&gt;</code>.</li>
  <li>Windows + VS 2022 + SQL Server + SSMS mirrors the exam room; on macOS you can code with .NET 8 SDK + VS Code/Rider + Docker SQL Server (watch arm64 emulation caveats) and practice on Windows before the PE.</li>
  <li>Choose one 3–4 table term project topic right now and grow it through every chapter milestone into both your Group Project and PE readiness.</li>
</ul>

<h3>📚 Full references</h3>
<p>Official university course materials: log in to <strong>FPT University FLM</strong> (<code>flm.fpt.edu.vn</code>) for syllabus <code>sylID 13893</code> and slide decks <code>Chapter 00</code>–<code>Chapter 10</code>. Primary textbooks listed in the syllabus: <strong>Mark J. Price</strong>, <em>C# 12 and .NET 8 – Modern Cross-Platform Development Fundamentals</em> (Packt, 2023, 8th ed., ISBN 9781837635870, Ch. 10 &amp; Ch. 14); <strong>Joseph Albahari</strong>, <em>C# 12 in a Nutshell</em> (O'Reilly, ISBN 9781098147440); and Microsoft's free e-book <em>.NET Microservices: Architecture for Containerized .NET Applications</em>.</p>

<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-web-api" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Create a web API with ASP.NET Core</span><span class="lc-sub">Official step-by-step tutorial for controller-based REST APIs, EF Core, and Swagger UI.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/ef/core/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Entity Framework Core documentation</span><span class="lc-sub">Official reference for DbContext, scaffolding from SQL Server, LINQ queries, and migrations.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/security/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Overview of ASP.NET Core authentication</span><span class="lc-sub">Official guide to authentication schemes, JWT Bearer validation, and middleware order.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/grpc/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Overview for gRPC on .NET</span><span class="lc-sub">Official documentation for building and calling gRPC services in ASP.NET Core.</span></span>
</a>
<a class="link-card" href="https://www.odata.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OData — the Best Way to REST (OASIS standard)</span><span class="lc-sub">Official OData specification, URL query conventions, and $metadata reference.</span></span>
</a>
<a class="link-card" href="https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">.NET and .NET Core official support policy</span><span class="lc-sub">Verified release and end-of-support dates for .NET 8 LTS, .NET 9 STS, and .NET 10 LTS.</span></span>
</a>
<a class="link-card" href="https://github.com/dotnet/eShop" target="_blank" rel="noopener">
  <span class="lc-ico">🛒</span>
  <span class="lc-body"><span class="lc-title">GitHub — dotnet/eShop (Microsoft reference microservices app)</span><span class="lc-sub">Real-world open-source .NET reference architecture combining Web API, EF Core, gRPC, and microservices.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/dotnet/core/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Introduction to .NET</span><span class="lc-sub">Core concepts of the cross-platform .NET runtime, SDK, and Base Class Library listed in FLM.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-12" target="_blank" rel="noopener">
  <span class="lc-ico">✨</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — What's new in C# 12</span><span class="lc-sub">Official C# 12 language reference paired with .NET 8 in the PRN232 syllabus.</span></span>
</a>
<a class="link-card" href="/exam?course=PRN232">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">PRN232 Exam Room on cuongthai.com</span><span class="lc-sub">Practice TE multiple-choice questions and review real PE exam paper structures for PRN232.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">PRN232 · Mục 0 · Bài 0.5 · Bắt đầu tại đây</span>
<h2>Trước controller Web API đầu tiên, hãy nhìn trọn bản đồ: lập trình viên back-end .NET xây gì, PE PRN232 chấm API thế nào, và dự án suốt kỳ của bạn</h2>
<p class="lead">Chào mừng bạn đến với <strong>PRN232 — Building Cross-Platform Back-End Application With .NET</strong> (Xây dựng ứng dụng back-end đa nền tảng với .NET). Bạn đã đi qua C# và EF Core ở PRN212, ASP.NET Core ở PRN222, và quen xây API bằng Node.js/Express ở SDN302. Bài mở đầu này đặt toàn bộ bức tranh lên một mặt bàn: Web API thật sự làm gì, khác gì với MVC/Express/Spring Boot/OData/gRPC/WCF, lịch 66 buổi và cách tính điểm ra sao, đề thi thực hành PE 85 phút chấm bài bạn kiểu gì, cách cài đặt trên Windows và Mac, và cách chọn đề tài dự án suốt kỳ ngay hôm nay.</p>
<p>Phần giới thiệu mục tiêu, quy định và đánh giá môn học trong bài này ứng với <strong>slide FLM Chapter 00 (buổi 1)</strong>, được bổ sung đầy đủ quy chuẩn syllabus chính thức và giải phẫu định dạng đề PE thật. Nếu chỉ cần tra nhanh danh mục nguồn hoặc bảng tóm lược ngắn, bạn có thể xem lại hai bài khung mỏng <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-0-1-overview">0.1 — Tổng quan môn</a> và <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-0-0-tai-lieu">0.0 — Tài liệu tham khảo</a>. Hãy đọc kỹ bài 0.5 này một lần — nó sẽ giúp bạn tiết kiệm hàng chục giờ mò mẫm suốt cả kỳ.</p>

<h3>1. Back-end và Web API là gì, PRN232 nằm đâu sau PRN212 → PRN222, và lịch sử ra đời</h3>
<p>Hãy tưởng tượng một nhà hàng đông khách có quầy gọi món và thực đơn in rõ ràng. Khách ngồi tại bàn (web React), khách đặt qua điện thoại (ứng dụng di động), hay đối tác giao đồ ăn (một hệ thống máy chủ khác) KHÔNG bao giờ tự đi vào bếp mở tủ lạnh hay bật bếp gas. Thay vào đó, mọi khách đều gửi yêu cầu theo đúng thực đơn ("cho 2 bát phở, không hành") và nhận về câu trả lời rõ ràng ("đã nhận đơn, món đây" hoặc "400 — yêu cầu không hợp lệ"). <strong>Web API</strong> (Application Programming Interface — giao diện lập trình ứng dụng qua web) chính là quầy gọi món đó của phần mềm: tầng <strong>back-end</strong> (máy chủ xử lý phía sau) đứng trước cơ sở dữ liệu, kiểm tra quyền và luật nghiệp vụ, truy vấn dữ liệu rồi trả về dạng có cấu trúc (thường là JSON hoặc XML) qua giao thức HTTP để <em>bất kỳ</em> giao diện nào cũng dùng chung được.</p>
<p>Hãy liên hệ ngay với một sản phẩm thật như <strong>cuongthai.com</strong> hay đồ án nhóm <a href="/academy/courses/software-development-project">SWP391</a>. Nếu bạn để trình duyệt tự nối thẳng vào SQL Server, bất kỳ ai mở DevTools lên cũng đọc được mật khẩu cơ sở dữ liệu chỉ trong vài giây và xoá sạch bảng. Tách riêng một back-end Web API giải quyết cùng lúc ba việc: giữ luật nghiệp vụ tại một chỗ duy nhất, bảo vệ dữ liệu trên máy chủ, và dùng chung một API cho cả web, ứng dụng di động lẫn ứng dụng máy tính.</p>
<p>Trong lộ trình 3 môn .NET ở Đại học FPT, PRN232 là chặng thứ ba — chặng hoàn thiện năng lực back-end:</p>
<ul>
  <li><strong><a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a></strong> — nền tảng C#, lập trình hướng đối tượng (OOP), LINQ, EF Core và ứng dụng desktop (WPF). Bạn đã biết đọc/ghi SQL Server từ C#.</li>
  <li><strong><a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-">PRN222</a></strong> — nền tảng ASP.NET Core (đường ống request — request pipeline, middleware — phần mềm trung gian, Dependency Injection — tiêm phụ thuộc, lập trình bất đồng bộ <code>async/await</code>) và web dựng giao diện phía máy chủ (MVC, Razor Pages, SignalR).</li>
  <li><strong>PRN232 (môn này)</strong> — xây dựng dịch vụ back-end đa nền tảng với .NET: RESTful Web API, DTO và truy vấn thống kê bằng EF Core, content negotiation (đàm phán định dạng nội dung), binding/validation/routing, OData, bảo mật bằng JWT, kết nối client JavaScript/React, cùng WCF, gRPC và kiến trúc microservices (vi dịch vụ).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client (mọi thiết bị)</span><span class="lz-v">Web React/Next.js, app di động, app desktop, Swagger UI, tệp <code>.http</code> hoặc dịch vụ khác gửi yêu cầu HTTP/HTTPS (hoặc HTTP/2 gRPC).</span></div>
  <div class="lz-layer"><span class="lz-k">2. ASP.NET Core Web API</span><span class="lz-v">Máy chủ Kestrel + đường ống middleware (HTTPS, CORS, Authentication, Authorization, Routing) + Controller / OData / gRPC + ánh xạ DTO và kiểm dữ liệu (validation).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tầng dữ liệu (EF Core)</span><span class="lz-v"><code>DbContext</code> được tiêm qua DI, dịch truy vấn LINQ (<code>Where</code>, <code>Count</code>, <code>Sum</code>, <code>OrderByDescending</code>) sang câu SQL có tham số an toàn.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Cơ sở dữ liệu (SQL Server)</span><span class="lz-v">Các bảng có khoá chính/khoá ngoại (<code>Packages</code>, <code>Members</code>, <code>Bookings</code>…) nối qua chuỗi <code>ConnectionStrings:MyCnn</code> trong <code>appsettings.json</code>.</span></div>
</div>

<p><strong>Lịch sử hình thành (chỉ giữ các mốc đã kiểm chứng có nguồn):</strong></p>
<ul>
  <li><strong>Năm 2000 — REST:</strong> <strong>Roy Fielding</strong> đặt tên và định nghĩa kiểu kiến trúc <strong>REST</strong> (Representational State Transfer — chuyển giao trạng thái biểu diễn) trong luận án tiến sĩ tại Đại học California, Irvine (<em>Architectural Styles and the Design of Network-based Software Architectures</em>). REST không phải một thư viện để cài, mà là tập nguyên tắc dùng HTTP cho mạch lạc.</li>
  <li><strong>Từ WCF và ASP.NET Web API cũ → ASP.NET Core:</strong> Thời .NET Framework chỉ chạy trên Windows/IIS, Microsoft có <strong>WCF</strong> (Windows Communication Foundation) cho dịch vụ doanh nghiệp đa giao thức, rồi ra <strong>ASP.NET Web API</strong> chuyên cho HTTP/JSON. Sang kỷ nguyên <strong>ASP.NET Core</strong> (mã nguồn mở, chạy đa nền tảng Linux, macOS, Windows), Microsoft hợp nhất MVC và Web API lên chung một đường ống xử lý gọn và nhanh hơn.</li>
  <li><strong>OData và gRPC:</strong> <strong>OData</strong> (Open Data Protocol — giao thức dữ liệu mở) được chuẩn hoá bởi tổ chức tiêu chuẩn <strong>OASIS</strong> (phiên bản 4.0) để client lọc, sắp xếp và mở rộng dữ liệu qua quy ước URL chuẩn. <strong>gRPC</strong> (gRPC Remote Procedure Calls — gọi thủ tục từ xa) được <strong>Google</strong> công bố mã nguồn mở năm <strong>2015</strong>, kết hợp HTTP/2 và định dạng nhị phân Protocol Buffers cho tốc độ gọi giữa các dịch vụ cực nhanh.</li>
  <li><strong>Mốc phiên bản .NET chính thức (kiểm theo chính sách hỗ trợ của Microsoft):</strong>
    <ul>
      <li><strong>.NET 8 (LTS — hỗ trợ dài hạn):</strong> phát hành ngày <strong>14/11/2023</strong>, hết hỗ trợ ngày <strong>10/11/2026</strong>.</li>
      <li><strong>.NET 9 (STS — hỗ trợ chuẩn):</strong> phát hành ngày <strong>12/11/2024</strong>, hết hỗ trợ ngày <strong>10/11/2026</strong>.</li>
      <li><strong>.NET 10 (LTS):</strong> phát hành ngày <strong>11/11/2025</strong>, hỗ trợ tới ngày <strong>14/11/2028</strong>.</li>
    </ul>
  </li>
</ul>
<div class="callout warn"><p><strong>Lưu ý thẳng thắn về phiên bản (.NET 8 vs .NET 10):</strong> .NET 8 đã hết hỗ trợ chính thức từ ngày 10/11/2026 — vì vậy với dự án mới ngoài trường, bạn nên chọn <strong>.NET 10 LTS</strong>. Tuy nhiên, đề thi PE PRN232 (như các kỳ gần nhất) và giáo trình trường vẫn bắt buộc đúng <strong>.NET 8.0</strong> cùng C# 12. Toàn bộ mã trong khoá bám .NET 8 để khớp tuyệt đối với phòng thi, và các API lõi của ASP.NET Core Web API, EF Core, JWT, gRPC bạn học vẫn chạy tốt trên .NET 10.</p></div>

<h3>2. PRN232 khác gì các công nghệ lân cận: MVC, Express, Spring Boot và 4 kiểu dịch vụ</h3>
<p>Nếu bạn đã học PRN222 và chuyên ngành hẹp <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302 (Node.js/Express)</a> hoặc tìm hiểu <a href="/courses/spring-boot">Spring Boot</a>, bạn không phải học lại từ con số 0 — bạn chỉ cần ánh xạ sang cách gọi tên của .NET.</p>
<p><strong>Web API vs MVC / Razor Pages (PRN222):</strong> Ở PRN222 (MVC/Razor Pages), máy chủ ghép dữ liệu vào tệp <code>.cshtml</code> rồi trả cả trang HTML hoàn chỉnh về trình duyệt. Sang PRN232 (Web API), controller kế thừa từ <code>ControllerBase</code> (không mang theo tầng View) và chỉ trả <strong>dữ liệu thuần</strong> (JSON hoặc XML) cùng mã trạng thái HTTP chính xác (<code>200</code>, <code>201</code>, <code>400</code>, <code>404</code>). Việc vẽ giao diện thuộc về React, ứng dụng di động hoặc client gọi API.</p>

<table>
  <thead>
    <tr>
      <th>Khái niệm</th>
      <th>ASP.NET Core Web API (PRN232)</th>
      <th>Node.js + Express (SDN302)</th>
      <th>Spring Boot (Java)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Định tuyến &amp; xử lý</strong></td>
      <td><code>[ApiController]</code> + <code>[HttpGet]</code> / <code>[HttpPost]</code> trong Controller</td>
      <td><code>router.get('/...', handler)</code> trong Express</td>
      <td><code>@RestController</code> + <code>@GetMapping</code> / <code>@PostMapping</code></td>
    </tr>
    <tr>
      <td><strong>Đường ống xử lý</strong></td>
      <td>Middleware (<code>app.UseAuthentication()</code>, <code>app.UseCors()</code>…)</td>
      <td>Middleware Express (<code>app.use((req, res, next) =&gt; ...)</code>)</td>
      <td>Servlet Filter &amp; chuỗi Spring Security</td>
    </tr>
    <tr>
      <td><strong>ORM truy cập CSDL</strong></td>
      <td>EF Core (<code>DbContext</code> + LINQ)</td>
      <td>Prisma / Mongoose / Sequelize</td>
      <td>Spring Data JPA / Hibernate</td>
    </tr>
    <tr>
      <td><strong>Kiểm dữ liệu (Validation)</strong></td>
      <td>Data Annotations + <code>[ApiController]</code> tự trả <code>400</code></td>
      <td>Tự kiểm hoặc dùng Zod / Joi / express-validator</td>
      <td>Bean Validation (<code>@Valid</code>, <code>@NotNull</code>)</td>
    </tr>
    <tr>
      <td><strong>Triết lý</strong></td>
      <td>Framework "đủ pin" (có sẵn DI, cấu hình, OpenAPI, auth)</td>
      <td>Lõi tối giản; tự chọn và lắp ghép từng gói</td>
      <td>Framework "đủ pin" (DI, Security, JPA)</td>
    </tr>
  </tbody>
</table>

<p><strong>Bảng so sánh 4 kiểu dịch vụ trong PRN232 — khi nào dùng cái nào:</strong></p>
<table>
  <thead>
    <tr>
      <th>Kiểu dịch vụ</th>
      <th>Giao thức &amp; dữ liệu</th>
      <th>Hợp đồng (Contract)</th>
      <th>Khi nào nên dùng</th>
      <th>Học ở chương</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>REST (Web API)</strong></td>
      <td>HTTP/1.1 hoặc HTTP/2 · JSON (hoặc XML/CSV)</td>
      <td>OpenAPI / Swagger</td>
      <td>API công khai, web SPA, app di động, và là trọng tâm đề thi PE PRN232</td>
      <td>Chương 1–6</td>
    </tr>
    <tr>
      <td><strong>OData</strong></td>
      <td>HTTP · JSON (kèm siêu dữ liệu <code>@odata.*</code>)</td>
      <td>EDM / <code>$metadata</code> XML (chuẩn OASIS)</td>
      <td>Màn hình bảng dữ liệu/báo cáo cần lọc <code>$filter</code>, <code>$orderby</code>, <code>$expand</code> linh hoạt mà không viết thêm endpoint</td>
      <td>Chương 4b</td>
    </tr>
    <tr>
      <td><strong>gRPC</strong></td>
      <td>HTTP/2 · nhị phân Protocol Buffers</td>
      <td>Tệp lược đồ <code>.proto</code> chặt chẽ</td>
      <td>Gọi nội bộ giữa các microservice cần tốc độ cao, tải nhẹ hoặc truyền luồng (streaming)</td>
      <td>Chương 7 (7.3–7.4)</td>
    </tr>
    <tr>
      <td><strong>WCF / CoreWCF</strong></td>
      <td>Nhiều giao thức truyền (HTTP, TCP, named pipes, MSMQ…) · SOAP XML hoặc REST</td>
      <td><code>[ServiceContract]</code> / WSDL</td>
      <td>Bảo trì hoặc chuyển đổi hệ thống doanh nghiệp cũ từ .NET Framework</td>
      <td>Chương 7 (7.2)</td>
    </tr>
  </tbody>
</table>

<h3>3. Kiến thức nền cần trước, học xong làm được gì, hệ thống thật và bản đồ học kèm</h3>
<p><strong>Kiến thức nền cần có trước khi bước vào Chương 1:</strong></p>
<ul>
  <li><strong>C#, OOP, LINQ và EF Core</strong> từ <a href="/academy/courses/prn212-basis-cross-platform-application-programming-with-net">PRN212</a> — đặc biệt là <code>Where</code>, <code>Select</code>, <code>Sum</code>, <code>Count</code>, <code>OrderByDescending</code> và thuộc tính điều hướng (navigation property).</li>
  <li><strong>Nền tảng ASP.NET Core</strong> từ <a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-">PRN222</a> — <code>Program.cs</code>, thứ tự middleware, vòng đời DI (<code>Scoped</code> vs <code>Singleton</code>) và <code>async/await</code>.</li>
  <li><strong>SQL quan hệ</strong> từ <a href="/academy/courses/introduction-to-databases">DBI202</a> — khoá chính, khoá ngoại, quan hệ 1-n, <code>JOIN</code>, <code>GROUP BY</code> và chạy script <code>.sql</code> trên SQL Server.</li>
  <li><strong>HTTP cơ bản</strong> — phương thức (<code>GET/POST/PUT/DELETE</code>), header và mã trạng thái. Nếu bạn đã quên, Chương 1 sẽ ôn lại từ số 0, hoặc bạn đọc nhanh <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">API &amp; System Design — 0.1 HTTP</a>.</li>
</ul>

<p><strong>Học xong PRN232 bạn làm được gì (và nhắm vị trí nào)?</strong> Kết thúc môn, bạn tự tay dựng được một REST API kết nối SQL Server bằng .NET, viết truy vấn thống kê phức tạp bằng EF Core LINQ, thiết kế DTO sạch không lộ trường và không vòng tham chiếu, bảo vệ endpoint bằng JWT cùng phân quyền theo vai trò/chính sách (role/policy), xuất tài liệu tương tác Swagger/OpenAPI, nối front-end JavaScript/React với CORS đúng chuẩn, và biết tách một chức năng tra cứu thành dịch vụ gRPC. Đây chính là bộ kỹ năng nền của vị trí <strong>Fresher / Junior Back-End .NET Developer</strong> — cực kỳ phù hợp cho kỳ OJT sắp tới tại FPT Software và các công ty phần mềm.</p>

<p><strong>Hệ thống thật dùng bộ công nghệ này (có trang chính thức):</strong></p>
<ul>
  <li><strong>Ứng dụng tham chiếu eShop của Microsoft (<code>github.com/dotnet/eShop</code>):</strong> dự án thương mại điện tử mã nguồn mở chính thức do đội ngũ Microsoft duy trì, dùng trực tiếp ASP.NET Core Web API, EF Core, gRPC, xác thực và kiến trúc microservices. Bạn có thể mở GitHub đọc mã nguồn thật bất cứ lúc nào.</li>
  <li><strong>Bản thân ASP.NET Core (<code>github.com/dotnet/aspnetcore</code>):</strong> nền tảng mã nguồn mở vận hành hàng loạt dịch vụ web và đám mây của Microsoft trên cả Linux lẫn Windows.</li>
  <li><strong>So chiếu ngay với cuongthai.com:</strong> dù cuongthai.com dùng Next.js + Node.js/Express + PostgreSQL/Prisma, mô hình kiến trúc giống hệt PRN232: tách rời front-end với back-end REST API, xác thực bằng token, truy vấn CSDL qua ORM.</li>
</ul>

<p><strong>Học kèm khoá nào trên cuongthai.com?</strong> PRN232 tự đủ để bạn học từ gốc tới lúc thi, còn khi muốn đào sâu chuẩn đi làm ở từng mảng, hãy ghép với đúng các bài sau:</p>
<table>
  <thead>
    <tr>
      <th>Chủ đề trong PRN232</th>
      <th>Khoá chuyên sâu &amp; đúng bài nên đọc kèm</th>
      <th>Môn Academy liên quan</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Thiết kế REST, mã trạng thái, chuẩn lỗi</td>
      <td><a href="/courses/api-design">API &amp; System Design</a> — <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">1.3 Mã trạng thái</a>, <a href="/courses/api-design/learn?lessonSlug=api-2-1-problem-details">2.1 Problem Details</a></td>
      <td><a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a></td>
    </tr>
    <tr>
      <td>JWT, băm mật khẩu, phiên đăng nhập</td>
      <td><a href="/courses/authentication">Authentication</a> — <a href="/courses/authentication/learn?lessonSlug=auth-4-1-giai-ma-bang-tay">4.1 Mổ JWT bằng tay</a>, <a href="/courses/authentication/learn?lessonSlug=auth-2-1-da-co-csdl">2.1 Lưu mật khẩu</a></td>
      <td><a href="/academy/courses/prn222-advanced-cross-platform-application-programming-with-">PRN222</a></td>
    </tr>
    <tr>
      <td>Rủi ro bảo mật API (BOLA/IDOR, SQLi)</td>
      <td><a href="/courses/web-security">Web Security</a> — <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1 IDOR / BOLA</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1 SQL Injection</a></td>
      <td><a href="/academy/courses/software-architecture-and-design">SWD392</a></td>
    </tr>
    <tr>
      <td>Front-end React gọi Web API</td>
      <td><a href="/courses/react">React</a> — <a href="/courses/react/learn?lessonSlug=rx-0-1-cai-dat">0.1 Cài đặt Vite</a>, <a href="/courses/react/learn?lessonSlug=rx-4-1-use-effect">4.1 useEffect</a></td>
      <td><a href="/academy/courses/front-end-web-development-with-react">FER202</a></td>
    </tr>
    <tr>
      <td>Chạy SQL Server trên Mac &amp; microservices</td>
      <td><a href="/courses/docker">Docker</a> — <a href="/courses/docker/learn?lessonSlug=dk-0-3-nam-phut">0.3 Chạy dịch vụ đầu tiên</a></td>
      <td><a href="/academy/courses/software-development-project">SWP391</a></td>
    </tr>
  </tbody>
</table>

<h3>4. Lịch 66 buổi FLM, 5 chuẩn đầu ra (CLO) và cách tính điểm qua môn</h3>
<p>Theo syllabus FLM chính thức của FPT University (<strong>sylID 13893</strong>, quyết định <strong>1402/QĐ-ĐHFPT</strong> ngày 12/12/2025), PRN232 có <strong>3 tín chỉ</strong>, học offline trong <strong>66 buổi</strong> (49,5 giờ trên lớp + 145 phút thi cuối kỳ + 98,1 giờ tự học). Bạn bắt buộc dự <strong>tối thiểu 80% số buổi</strong> mới đủ điều kiện dự thi cuối kỳ.</p>
<p>Môn học có <strong>5 chuẩn đầu ra (CLO — Course Learning Outcome)</strong>: <strong>CLO1</strong> (nền tảng .NET Core &amp; kiến trúc ASP.NET Core Web API), <strong>CLO2</strong> (Model, OData, EF Core, Media Formatter &amp; Content Negotiation), <strong>CLO3</strong> (bảo mật dịch vụ RESTful), <strong>CLO4</strong> (client JavaScript &amp; gửi AJAX tới Web API), và <strong>CLO5</strong> (dịch vụ WCF, gRPC &amp; giới thiệu kiến trúc Microservices).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 1–11 · Mở đầu, Ch1 Web API &amp; Ch2 EF Core</div><div class="lz-nsub">B1 Giới thiệu, B2 Ôn C#/ASP.NET Core, B3 Chọn đề Group Project, B4–9 Ch1 RESTful Web API, B10–11 Ch2 Model &amp; EF Core (lõi của đề thi PE).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 12–21 · Ch3 Formatter, Ch4 Binding/Routing &amp; PT1</div><div class="lz-nsub">B12 Project Assistant 1, B13–16 Ch3 Content Negotiation, B17–18 Ch4 Binding/Validation/Routing, B19 Lab 1, B20 Assignment 1, <strong>B21 Progress Test 1</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 22–33 · Ch4b OData &amp; Ch5 Bảo mật (JWT)</div><div class="lz-nsub">B22–27 OData (trọn 6 buổi!), B28–33 Xác thực, phân quyền, JWT và gia cố bảo mật dịch vụ REST.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 34–48 · Ch6 Client JS/React &amp; PT2</div><div class="lz-nsub">B34–45 jQuery AJAX &amp; React client + CORS, B46 Lab 2 &amp; Assignment 2, <strong>B47 Progress Test 2</strong>, B48 Project Assistant 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 49–66 · Ch7 WCF/gRPC/Microservices &amp; Bảo vệ</div><div class="lz-nsub">B49–51 WCF/CoreWCF, B52–57 gRPC, B58–60 Microservices, B61–66 Bảo vệ dự án nhóm — tiếp theo là thi PE (85 phút) và TE (60 phút).</div></div></div>
</div>

<div class="callout warn"><p><strong>Cẩn thận lệch số thứ tự trong bộ slide FLM:</strong> Trong thư mục slide của trường, tệp <code>Chapter 04</code> dạy <strong>OData</strong> còn tệp <code>Chapter 05</code> dạy <strong>Binding, Validation and Routing</strong> — ngược với thứ tự buổi trong syllabus. Trên web này chúng ta luôn gọi theo <strong>tên chủ đề</strong> (Chương 4 = Binding, Validation &amp; Routing; Chương 4b = OData) để bạn không mở nhầm slide.</p></div>

<table>
  <thead>
    <tr>
      <th>Thành phần điểm</th>
      <th>Tỉ trọng</th>
      <th>Hình thức &amp; lưu ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Assignment (×2)</strong></td>
      <td><strong>15%</strong></td>
      <td>2 bài tập thực hành cá nhân (buổi 20 và buổi 46).</td>
    </tr>
    <tr>
      <td><strong>Group Project</strong></td>
      <td><strong>25%</strong></td>
      <td>Nhóm 3–5 sinh viên; chọn đề buổi 3, bảo vệ buổi 61–66.</td>
    </tr>
    <tr>
      <td><strong>Progress Test (×2)</strong></td>
      <td><strong>5%</strong></td>
      <td>20 câu trắc nghiệm / 30 phút mỗi bài (buổi 21 và buổi 47).</td>
    </tr>
    <tr>
      <td><strong>Practical Exam (PE — thi thực hành)</strong></td>
      <td><strong>25%</strong></td>
      <td>85 phút, làm Web API .NET 8 + EF Core, chấm tay bởi hội đồng.</td>
    </tr>
    <tr>
      <td><strong>Theoretical Exam (TE / FE — thi lý thuyết)</strong></td>
      <td><strong>30%</strong></td>
      <td>60 phút, 50 câu trắc nghiệm (mỗi chuẩn đầu ra LO chiếm 5–15 câu).</td>
    </tr>
  </tbody>
</table>
<p><strong>Điều kiện qua môn (theo syllabus FLM chính thức):</strong> Dự học <strong>&ge; 80%</strong> số buổi, điểm <strong>PE &gt; 0</strong>, <strong>TE &ge; 4,0</strong>, và <strong>điểm tổng &ge; 5,0</strong> (thang 10). Ghi chú nhỏ: một dòng trên slide 10 cũ của bộ slide ghi nhầm công thức <code>10%(PT)+10%(AS)</code> và <code>PE &gt;= 4</code> — bạn luôn đối chiếu theo syllabus FLM chính thức trên cổng FAP/FLM của học kỳ mình học.</p>

<h3>5. Giải phẫu đề PE PRN232 thật (85 phút) — và những lỗi mất trắng điểm</h3>
<p>Sai lầm lớn nhất của sinh viên là chờ tới tuần 9 mới mở xem đề PE trông ra sao. Hiểu đúng cấu trúc đề ngay từ buổi đầu sẽ biến mỗi chương học thành một buổi luyện thi trực tiếp.</p>
<p><strong>Những quy định cứng trong phòng thi (vi phạm MỘT điều ⇒ bài không hợp lệ):</strong></p>
<ul>
  <li>Bắt buộc làm bằng <strong>Visual Studio 2022++</strong> và đúng nền tảng <strong>.NET 8.0</strong>.</li>
  <li>Đề phát sẵn một tệp kịch bản CSDL <code>.sql</code> và một solution Visual Studio trong gói nén. Bạn chạy tệp <code>.sql</code> trước rồi code <strong>trên đúng solution cho sẵn</strong>.</li>
  <li><strong>CẤM cài thêm thư viện NuGet</strong> qua NuGet Package Manager (không tự thêm AutoMapper, FluentValidation hay gói ngoài). Chỉ dùng đúng các gói đã có sẵn trong solution đề phát.</li>
  <li><strong>Chuỗi kết nối phải chỉnh được trong <code>appsettings.json</code>:</strong> Bắt buộc đúng khoá <code>ConnectionStrings:MyCnn</code> — gán cứng chuỗi kết nối trong <code>OnConfiguring</code> hoặc đổi tên khoá ⇒ <strong>0 điểm</strong>.</li>
  <li><strong>Đóng gói và nộp bài:</strong> Chạy lệnh <code>dotnet publish -c Release -o ./Q1_&lt;TaiKhoanSV&gt;</code> rồi nộp thư mục gốc của dự án vào phần mềm <strong>PEA_Client</strong>. Nếu thư mục quá nặng, được phép xoá hai thư mục con <code>/bin</code> và <code>/obj</code> trước khi nộp.</li>
</ul>

<pre><code class="language-json">// FirstGymApi/appsettings.json — đúng mẫu ConnectionStrings:MyCnn mà đề PE bắt buộc
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "MyCnn": "Server=localhost;Database=GymManagementDB;Uid=sa;Pwd=YourStrong@Passw0rd;TrustServerCertificate=True;"
  }
}</code></pre>

<p><strong>Bốn dạng endpoint kinh điển của một đề PE thật:</strong> Lấy miền quản lý phòng tập / đặt dịch vụ làm hình mẫu đại diện (mỗi kỳ đề đổi tên bảng và nghiệp vụ), một đề PE thường yêu cầu cài đặt 4 API bằng .NET 8 và EF Core:</p>
<ol>
  <li><strong>GET danh sách kèm thống kê đếm</strong> (ví dụ <code>GET /api/MembershipPackages</code>): trả toàn bộ bản ghi cha dạng JSON đúng từng tên trường, kèm cột đếm số bản ghi con (như <code>MemberCount</code> tính bằng LINQ <code>Count</code>).</li>
  <li><strong>GET lọc nâng cao + thống kê LINQ</strong> (ví dụ dùng route tuyệt đối như <code>GET /api/filter-members</code>): nhận tham số query tuỳ chọn (<code>packageId</code>, <code>minDuration</code>), tính tổng trả về <strong><code>0</code></strong> khi chưa có buổi nào (như <code>TotalMinutesTrained</code>), tìm tên bản ghi gắn gần nhất theo thời gian và trả chuỗi mặc định (như <code>"No Trainers"</code>) nếu chưa có, trả <strong><code>400 Bad Request</code></strong> nếu tham số số bị âm, và sắp xếp giảm dần theo ngày.</li>
  <li><strong>POST tạo mới tài nguyên</strong> (ví dụ <code>POST /api/MembershipPackages</code>): nhận các trường đầu vào trong body, lưu xuống SQL Server và trả đúng <strong><code>201 Created</code></strong> kèm đầy đủ thực thể vừa tạo — trong đó các danh sách quan hệ (navigation collection) phải là mảng rỗng <code>[]</code> chứ không được để <code>null</code>.</li>
  <li><strong>DELETE xoá theo mã</strong> (ví dụ <code>DELETE /api/MembershipPackages/{packageId}</code>): trả <strong><code>404 Not Found</code></strong> nếu không tồn tại mã đó, và xoá gọn rồi trả <code>200 OK</code> hoặc <code>204 No Content</code> đúng như đề yêu cầu.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Phút 0–10</span><span class="lz-t">Đọc đề &amp; chạy SQL</span><span class="lz-d">Đọc kỹ quy định nộp, chạy tệp <code>.sql</code> trong SSMS, kiểm đủ bảng và khoá ngoại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Phút 10–20</span><span class="lz-t">Kiểm model &amp; nối MyCnn</span><span class="lz-d">Trước hết mở solution cho sẵn xem đã có sẵn model và <code>DbContext</code> chưa: nếu đã có, chỉ việc đặt <code>MyCnn</code> trong <code>appsettings.json</code>, xoá <code>OnConfiguring</code> cứng và đăng ký <code>AddDbContext</code> với <code>GetConnectionString("MyCnn")</code>; nếu chưa có, chỉ scaffold bằng đúng các gói đã có sẵn trong solution — không cài thêm NuGet (xem chi tiết ở <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-2-ef-core-web-api">Ch2.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Phút 20–55</span><span class="lz-t">Viết 4 endpoint</span><span class="lz-d">Làm gọn GET đếm, POST 201, DELETE 404/204 trước, rồi dồn sức cho endpoint GET lọc &amp; thống kê LINQ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Phút 55–72</span><span class="lz-t">Kiểm từng hợp đồng</span><span class="lz-d">Thử mọi URL, ca biên (số âm -&gt; 400, chưa có buổi -&gt; 0 &amp; chuỗi mặc định), mã trạng thái và tên trường JSON bằng Swagger / <code>.http</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Phút 72–80</span><span class="lz-t">Publish &amp; dọn rác</span><span class="lz-d">Chạy <code>dotnet publish -c Release -o ./Q1_&lt;TaiKhoan&gt;</code>, kiểm thư mục đầu ra, xoá <code>/bin</code> và <code>/obj</code> nếu nặng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6 · Phút 80–85</span><span class="lz-t">Nộp PEA_Client</span><span class="lz-d">Nộp thư mục gốc dự án qua <code>PEA_Client</code> và đối chiếu lần cuối tên gói nộp.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — 8 lỗi làm bạn mất trắng điểm trong phòng thi PE PRN232.</strong> (1) Quên xoá chuỗi kết nối cứng trong <code>DbContext.OnConfiguring</code> hoặc đặt sai tên khoá <code>ConnectionStrings:MyCnn</code> trong <code>appsettings.json</code> ⇒ <strong>0 điểm</strong>. (2) Cài thêm gói NuGet ngoài ⇒ <strong>bài không hợp lệ</strong>. (3) Trả <code>200 OK</code> cho lệnh <code>POST</code> trong khi đề đòi <code>201 Created</code>. (4) Để danh sách quan hệ ra <code>null</code> thay vì <code>[]</code>, hoặc để <code>Sum</code> trên tập rỗng lỗi/ra <code>null</code> thay vì <code>0</code>. (5) Quên dấu <code>/</code> ở đầu route tuyệt đối (viết <code>[HttpGet("api/filter-members")]</code> trong controller có <code>[Route("api/[controller]")]</code> sẽ biến thành <code>/api/Members/api/filter-members</code> thay vì <code>/api/filter-members</code>!). (6) Quên sắp xếp <code>JoinDate</code> giảm dần. (7) Trả thẳng entity EF Core gây lỗi vòng lặp tham chiếu JSON. (8) Quên chạy lệnh <code>dotnet publish -c Release -o ./Q1_...</code> trước khi nộp.</p></div>

<p><strong>Nhìn bộ tự kiểm hợp đồng chạy thật (mô phỏng bằng Node — mô phỏng cách bạn tự kiểm bằng mắt trước khi nộp bài, KHÔNG phải công cụ chấm thật của hội đồng, và không phải C#):</strong> Dưới đây là đoạn mã Node tất định (<code>chay/prn232-d0-5-bat-dau-tai-day/01-pe-contract-checker.mjs</code>) mô phỏng bảng kiểm tay mà bạn nên tự rà trong Swagger hoặc <code>.http</code> trước khi nộp: một bài sạch và một bài mắc bốn lỗi kinh điển.</p>
<pre><code class="language-javascript">// chay/prn232-d0-5-bat-dau-tai-day/01-pe-contract-checker.mjs (trích đoạn — mô phỏng tự kiểm bằng Node)
function checkFilterMembersResponse(label, statusCode, rows) {
  const issues = [];
  if (statusCode !== 200) issues.push(&#96;Expected HTTP 200, got &#36;{statusCode}&#96;);
  for (let i = 0; i &lt; rows.length; i++) {
    const row = rows[i];
    const rowKeysLower = new Map(Object.keys(row).map((k) =&gt; [k.toLowerCase(), k]));
    for (const field of requiredFilterFields) {
      if (!(field in row)) {
        const matched = rowKeysLower.get(field.toLowerCase());
        if (matched) issues.push(&#96;Row[&#36;{i}] casing mismatch: got "&#36;{matched}", spec shows "&#36;{field}" (match spec casing to be safe)&#96;);
        else issues.push(&#96;Row[&#36;{i}] missing field "&#36;{field}"&#96;);
      }
    }
    if (typeof row.TotalMinutesTrained !== 'number') {
      issues.push(&#96;Row[&#36;{i}].TotalMinutesTrained must be a number (0 when empty), got &#36;{String(row.TotalMinutesTrained)}&#96;);
    }
    if (i &gt; 0 &amp;&amp; row.JoinDate &gt; rows[i - 1].JoinDate) {
      issues.push(&#96;Sort violation at Row[&#36;{i}]: JoinDate &#36;{row.JoinDate} appears after &#36;{rows[i - 1].JoinDate} (must be DESC)&#96;);
    }
  }
  return { label, issues };
}</code></pre>
<h4>Kết quả chạy thật của mô phỏng tự kiểm bằng Node</h4>
<div class="out">[PASS] PASS_SAMPLE GET /api/filter-members
[PASS] PASS_SAMPLE POST /api/MembershipPackages
[FAIL] FAIL_SAMPLE GET /api/filter-members (4 issues)
  - Row[1] casing mismatch: got "memberId", spec shows "MemberId" (match spec casing to be safe)
  - Row[1].TotalMinutesTrained must be a number (0 when empty), got null
  - Row[1].LastTrainerName must be non-empty string ("No Trainers" when none), got null
  - Sort violation at Row[1]: JoinDate 2026-03-10 appears after 2026-01-15 (must be DESC)
[FAIL] FAIL_SAMPLE POST /api/MembershipPackages (2 issues)
  - Expected HTTP 201 Created, got 200
  - Navigation property "Members" must be [] (empty array), got null</div>
<p>Bạn thấy đấy: mọi mục bị nhắc đều là những chi tiết hợp đồng rất nhỏ — hoa/thường tên trường, <code>null</code> vs <code>0</code>, <code>null</code> vs <code>[]</code>, chiều sắp xếp, và <code>200</code> vs <code>201</code>. Lưu ý rằng <strong>chưa rõ người chấm có phân biệt chữ hoa/thường trên tên trường JSON hay không</strong>; để an toàn tuyệt đối, hãy luôn in đúng tên trường như đề ghi. Vì mặc định ASP.NET Core trả JSON kiểu <strong>camelCase</strong> (<code>memberId</code>), nên khi đề ghi <strong>PascalCase</strong> (<code>MemberId</code>) bạn cần cấu hình <code>AddControllers().AddJsonOptions(o =&gt; o.JsonSerializerOptions.PropertyNamingPolicy = null)</code> trong <code>Program.cs</code> — chúng ta sẽ học kỹ phần này ở <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-4-dto-json">Chương 2.4</a>.</p>

<p><strong>Góc kẻ xấu ngay từ buổi đầu (Web API ẩu bị khai thác thế nào?):</strong> Có hai sự cố thật lặp đi lặp lại ở cả đồ án sinh viên lẫn dự án đi làm. Thứ nhất là đẩy <code>appsettings.json</code> chứa mật khẩu SQL Server hoặc khoá bí mật ký JWT lên kho GitHub công khai — các bot tự động quét kho công khai liên tục sẽ chiếm quyền chỉ sau vài phút (Chương 5 dạy bạn dùng <code>dotnet user-secrets</code> và biến môi trường để tách bí mật ra ngoài). Thứ hai là lỗ hổng <strong>BOLA / IDOR</strong> (Broken Object Level Authorization — phân quyền hỏng ở mức đối tượng, thuộc OWASP API Security Top 10): nếu <code>GET /api/members/102</code> chỉ kiểm bạn đã đăng nhập mà không kiểm hội viên <code>102</code> có phải là bạn không, kẻ xấu chỉ việc đổi số <code>101, 102, 103…</code> trên URL để hút sạch thông tin mọi khách hàng. Bạn sẽ học cách chặn triệt để ở Chương 5 và xem phân tích sâu ở <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1</a>.</p>

<h3>6. Cài đặt môi trường (Windows như phòng thi vs Mac ở nhà) và công cụ thử API</h3>
<p>Bạn dùng MacBook ở nhà nhưng vào phòng thi PE lại làm trên máy Windows cài Visual Studio 2022. Hãy thiết lập môi trường sao cho chuyển qua lại giữa hai máy thật trơn tru:</p>
<table>
  <thead>
    <tr>
      <th>Thành phần</th>
      <th>Windows (giống hệt phòng thi PE)</th>
      <th>macOS (MacBook ở nhà của bạn)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>.NET SDK</strong></td>
      <td><strong>.NET 8.0 SDK</strong> (cài kèm Visual Studio 2022 hoặc tải riêng)</td>
      <td><strong>.NET 8.0 SDK</strong> tải từ <code>dotnet.microsoft.com/download</code></td>
    </tr>
    <tr>
      <td><strong>IDE / Trình soạn thảo</strong></td>
      <td><strong>Visual Studio 2022</strong> (chọn workload <em>ASP.NET and web development</em>)</td>
      <td><strong>VS Code + C# Dev Kit</strong> hoặc <strong>JetBrains Rider</strong> (lưu ý: Microsoft đã ngừng Visual Studio for Mac từ 31/08/2024)</td>
    </tr>
    <tr>
      <td><strong>SQL Server</strong></td>
      <td><strong>SQL Server Express / Developer</strong> + <strong>SSMS</strong> (SQL Server Management Studio)</td>
      <td>Không có bản cài gốc cho macOS — chạy bằng Docker (image <code>mcr.microsoft.com/mssql/server:2022-latest</code>, nối qua <code>Server=localhost,1433</code>) và xem CSDL bằng <strong>tiện ích MSSQL của VS Code</strong> (Azure Data Studio đã ngừng từ 28/02/2026). <em>Lưu ý (chưa chắc mượt trên chip Apple Silicon):</em> máy chip M (arm64) phải chạy qua giả lập amd64 nên có thể chậm hoặc lỗi tuỳ phiên bản macOS; trước kỳ thi PE nhất định phải luyện trên máy Windows phòng lab trường để quen tay.</td>
    </tr>
    <tr>
      <td><strong>Công cụ thử API</strong></td>
      <td>Swagger UI (tích hợp sẵn ở template .NET 8), tệp <code>.http</code> trong VS 2022, Postman, <code>curl</code></td>
      <td>Swagger UI, tệp <code>.http</code> (VS Code REST Client), Postman, <code>curl</code></td>
    </tr>
  </tbody>
</table>

<h3>▶ Gõ lại trên máy bạn</h3>
<div class="callout warn"><p><strong>⚙ Mã C# trong bài CHƯA được biên dịch/chạy trên máy soạn</strong> (máy soạn không có .NET SDK). Mã viết theo tài liệu chính thức .NET 8 (link ở cuối bài) — bạn gõ lại trong Visual Studio 2022 / <code>dotnet</code> trên máy mình và tin vào điều trình biên dịch CỦA BẠN báo.</p></div>
<p>Trước khi sang Chương 1, hãy kiểm tra máy của bạn bằng cách tạo một project Web API .NET 8 dùng Controller mang tên <code>FirstGymApi</code>. Trên <strong>Windows + Visual Studio 2022</strong>: chọn <em>Create a new project</em> → <em>ASP.NET Core Web API</em> → đặt tên <code>FirstGymApi</code> → chọn Framework <strong>.NET 8.0 (Long Term Support)</strong> → tích <strong>Use controllers</strong> và <strong>Enable OpenAPI support</strong>. Trên <strong>macOS / Terminal / PowerShell</strong>, gõ các lệnh CLI tương đương (chú ý cờ <code>--use-controllers</code> — nếu bỏ quên, template .NET 8 sẽ sinh kiểu Minimal API):</p>
<pre><code class="language-bash"># Chạy trên PowerShell (Windows) hoặc Terminal (macOS)
dotnet --list-sdks
dotnet new webapi --use-controllers -n FirstGymApi
cd FirstGymApi
dotnet run</code></pre>

<p>Mở tệp <code>Program.cs</code> để nhìn rõ đường ống khởi động cơ bản của một Web API dùng Controller (mã đầy đủ của các tệp mẫu nằm trong thư mục <code>chay/prn232-d0-5-bat-dau-tai-day/</code>):</p>
<pre><code class="language-csharp">// FirstGymApi/Program.cs
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

// Đăng ký hỗ trợ Controller (REST API) và tài liệu Swagger/OpenAPI
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Bật giao diện Swagger UI khi đang phát triển cục bộ
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();</code></pre>

<p>Tạo thêm một controller kiểm tra sống còn ở <code>Controllers/PingController.cs</code> để tự tay gọi endpoint đầu tiên của bạn:</p>
<pre><code class="language-csharp">// FirstGymApi/Controllers/PingController.cs
using Microsoft.AspNetCore.Mvc;

namespace FirstGymApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PingController : ControllerBase
{
    [HttpGet]
    public IActionResult GetStatus()
    {
        return Ok(new
        {
            Service = "FirstGymApi",
            Status = "Ready",
            TargetFramework = "net8.0"
        });
    }
}</code></pre>

<p><strong>Xem đúng cổng thật trên máy bạn trước khi gọi:</strong> Template .NET 8 sinh cổng ngẫu nhiên trong tệp <code>Properties/launchSettings.json</code>, và lệnh <code>dotnet run</code> mặc định chạy profile <code>http</code> đứng đầu (dạng <code>http://localhost:5xxx</code>). Hãy lấy đúng URL thật ở dòng <code>Now listening on: ...</code> in trên console (hoặc mở <code>Properties/launchSettings.json</code> để xem). Nếu muốn chạy bằng HTTPS từ dòng lệnh, chạy một lần lệnh <code>dotnet dev-certs https --trust</code> để tin cậy chứng chỉ dev cục bộ rồi khởi động bằng <code>dotnet run --launch-profile https</code> (hoặc bấm F5 trong Visual Studio 2022).</p>
<p>Thử gọi bằng một trong ba cách: (1) mở <code>&lt;URL-thật&gt;/swagger</code> trên trình duyệt rồi bấm <strong>Try it out</strong> ở mục <code>GET /api/Ping</code>; (2) tạo tệp <code>smoke-test.http</code> ngay trong Visual Studio 2022 / VS Code, thay URL thật vào biến <code>@FirstGymApi_HostAddress</code> rồi bấm <strong>Send Request</strong>; hoặc (3) mở thêm một cửa sổ Terminal/PowerShell khác và gọi bằng <code>curl</code>:</p>
<pre><code class="language-http"># Thay bằng URL thật in ở dòng "Now listening on" trong console hoặc trong Properties/launchSettings.json
# Ví dụ: http://localhost:5xxx (mặc định khi chạy dotnet run) hoặc https://localhost:7xxx (--launch-profile https)
@FirstGymApi_HostAddress = http://localhost:&lt;http-port&gt;

### Gọi thử kiểm tra (theo đặc tả: trả HTTP 200 OK kèm JSON)
GET {{FirstGymApi_HostAddress}}/api/ping
Accept: application/json</code></pre>
<pre><code class="language-bash"># Chạy ở cửa sổ Terminal/PowerShell thứ hai (thay &lt;http-port&gt; / &lt;https-port&gt; bằng cổng thật trên máy bạn)
# 1) Gọi HTTP (khớp profile mặc định của dotnet run)
curl http://localhost:&lt;http-port&gt;/api/ping

# 2) Gọi HTTPS (khi chạy --launch-profile https hoặc F5 trên VS; cờ -k bỏ qua lỗi chứng chỉ dev tự ký)
curl -k https://localhost:&lt;https-port&gt;/api/ping</code></pre>
<p>Theo đặc tả tuần tự hoá JSON mặc định của ASP.NET Core, khi gọi <code>GET /api/ping</code> bạn sẽ nhận mã trạng thái <strong><code>200 OK</code></strong> cùng đối tượng JSON chứa ba trường <code>service</code>, <code>status</code> và <code>targetFramework</code> (mặc định dạng camelCase — <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-4-dto-json">Chương 2.4</a> hướng dẫn cách đổi sang PascalCase bằng <code>PropertyNamingPolicy = null</code> khi đề PE yêu cầu). Tiếp đó, dán khối <code>"ConnectionStrings": { "MyCnn": "..." }</code> vào <code>appsettings.json</code> (với máy Mac chạy SQL Server qua Docker thì ghi rõ cổng <code>Server=localhost,1433;...</code>). Lưu ý rằng <code>PingController</code> chưa đụng tới cơ sở dữ liệu, nên ở bước mở đầu này bạn chỉ kiểm chuỗi kết nối và tài khoản bằng <strong>SSMS</strong> (Windows) hoặc <strong>tiện ích MSSQL của VS Code</strong> (macOS/Windows/Linux); phần nối EF Core để Web API thật sự đọc được khoá <code>ConnectionStrings:MyCnn</code> sẽ học chi tiết ở <a href="/academy/courses/prn232-building-cross-platform-back-end-application-with-net/learn?lessonSlug=prn232-d2-2-ef-core-web-api">Chương 2.2</a>.</p>

<h3>7. Cách học mỗi chương — và Dự án xuyên suốt khoá học</h3>
<p>Kết hợp phương pháp học trên slide FLM Chapter 00 với chu trình thực hành, mỗi chương bạn đi đúng 5 bước: (1) đọc bài chi tiết và đối chiếu với những gì đã biết ở Express; (2) tự tay gõ mã C# trên máy mình và gọi thử từng endpoint; (3) hoàn thành bài <strong>Lab chương + Mốc dự án</strong> để ghép tính năng mới vào dự án của bạn; (4) làm <strong>Quiz 8 câu</strong> tình huống để phát hiện sớm bẫy lý thuyết TE; và (5) luyện thêm theo từng LO tại <a href="/exam?course=PRN232">Phòng thi PRN232</a>.</p>
<p><strong>Dự án xuyên suốt khoá học (chuẩn bị cùng lúc cho Group Project 25% và PE 25%):</strong> Thay vì viết các ví dụ rời rạc học xong rồi xoá, bạn chọn <strong>MỘT</strong> đề tài back-end trên SQL Server ngay hôm nay và nuôi nó lớn dần qua từng chương: Ch1 khung CRUD đúng mã trạng thái → Ch2 EF Core + DTO + endpoint thống kê kiểu PE → Ch3 xuất JSON/XML/CSV theo Accept → Ch4 lọc tuỳ chọn &amp; validation → Ch4b truy vấn OData → Ch5 đăng nhập JWT &amp; phân quyền → Ch6 giao diện JS/React gọi API → Ch7 tách một chức năng thành dịch vụ gRPC + vẽ sơ đồ microservices → cuối khoá <code>dotnet publish</code> và bảo vệ.</p>
<p>Chọn một trong <strong>6 đề tài gợi ý</strong> dưới đây (mỗi đề tài gồm 3–4 bảng có quan hệ 1-n, cột ngày giờ và cột định lượng để luyện truy vấn thống kê kiểu PE) — hoặc tự đề xuất đề tài riêng:</p>
<table>
  <thead>
    <tr>
      <th>STT</th>
      <th>Đề tài dự án gợi ý</th>
      <th>3–4 bảng SQL Server (quan hệ 1-n)</th>
      <th>Ví dụ endpoint thống kê kiểu PE</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1</strong></td>
      <td><strong>API Quản lý phòng gym &amp; huấn luyện viên</strong></td>
      <td><code>Packages</code> (1-n) <code>Members</code> (1-n) <code>Bookings</code> (n-1) <code>Trainers</code></td>
      <td>Đếm hội viên theo gói, tổng phút tập, tên huấn luyện viên gần nhất</td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td><strong>API Thư viện mượn trả sách đại học</strong></td>
      <td><code>Categories</code> (1-n) <code>Books</code> (1-n) <code>BorrowRecords</code> (n-1) <code>Students</code></td>
      <td>Đếm đầu sách theo thể loại, tổng ngày quá hạn, sinh viên mượn gần nhất</td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td><strong>API Hệ thống đặt sân thể thao</strong></td>
      <td><code>SportTypes</code> (1-n) <code>Courts</code> (1-n) <code>Bookings</code> (n-1) <code>Customers</code></td>
      <td>Đếm số sân theo môn, tổng giờ đã đặt, khung giờ đặt gần nhất</td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td><strong>API Quản lý Câu lạc bộ &amp; Sự kiện FPTU</strong></td>
      <td><code>Clubs</code> (1-n) <code>Events</code> (1-n) <code>Registrations</code> (n-1) <code>Students</code></td>
      <td>Đếm sự kiện/thành viên theo CLB, tổng điểm tham gia, sự kiện tham gia gần nhất</td>
    </tr>
    <tr>
      <td><strong>5</strong></td>
      <td><strong>API Báo hỏng &amp; bảo trì ký túc xá</strong></td>
      <td><code>Dorms</code> (1-n) <code>Rooms</code> (1-n) <code>Tickets</code> (n-1) <code>Technicians</code></td>
      <td>Đếm phiếu hỏng theo toà nhà, tổng giờ sửa, kỹ thuật viên xử lý gần nhất</td>
    </tr>
    <tr>
      <td><strong>6</strong></td>
      <td><strong>API Nộp bài &amp; chấm điểm đồ án môn học</strong></td>
      <td><code>Courses</code> (1-n) <code>Teams</code> (1-n) <code>Submissions</code> (1-n) <code>Evaluations</code></td>
      <td>Đếm lượt nộp theo nhóm, tổng/trung bình điểm chấm, giảng viên chấm gần nhất</td>
    </tr>
    <tr>
      <td><strong>7</strong></td>
      <td><strong>Ô Tự chọn đề tài riêng của bạn</strong></td>
      <td>3–4 bảng có ít nhất hai khoá ngoại quan hệ 1-n, một cột ngày giờ và một cột số đo</td>
      <td>Có ít nhất một thống kê <code>COUNT</code>, một <code>SUM</code> (trả 0 khi rỗng) và một truy vấn "gần nhất"</td>
    </tr>
  </tbody>
</table>
<div class="callout ok"><p><strong>Mốc khởi động hôm nay:</strong> Hãy chọn một đề tài trong bảng trên (hoặc tự phác thảo 3–4 bảng riêng của bạn) và <strong>đăng ký đề tài dự án cuối khoá của bạn</strong> ở bên dưới để bắt đầu xây dựng ngay từ Mốc dự án Chương 1.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Trong các đội back-end .NET thật (như các dự án tại FPT Software hoặc công ty sản phẩm), lập trình viên hiếm khi lao thẳng vào viết controller đụng trực tiếp bảng CSDL. Thứ nhất, đội ngũ chốt <strong>hợp đồng API</strong> (lược đồ OpenAPI/Swagger, cấu trúc URL, mã trạng thái, hình dạng DTO) trước tiên để nhóm front-end và mobile cùng phát triển song song dựa trên mock. Thứ hai, mật khẩu SQL Server hay khoá bí mật JWT tuyệt đối không đưa vào <code>appsettings.json</code> đẩy lên Git — môi trường máy cá nhân dùng <code>dotnet user-secrets</code>, còn môi trường test/production nạp từ biến môi trường hoặc kho bí mật (key vault). Thứ ba, entity EF Core luôn tách biệt với DTO trả ra ngoài để khi sửa cột trong CSDL không làm vỡ ứng dụng di động của người dùng, và mọi pull request đều chạy kiểm thử tích hợp tự động trên CI.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Khác biệt cốt lõi giữa ASP.NET Core MVC và ASP.NET Core Web API là gì?"</strong> — <em>Trả lời ngắn:</em> Cả hai chạy chung trên một đường ống ASP.NET Core, nhưng MVC dựng HTML trên máy chủ (<code>Controller</code> + <code>View()</code>), còn Web API chỉ trả dữ liệu có cấu trúc (JSON/XML) cùng mã trạng thái HTTP rõ ràng (<code>ControllerBase</code> + <code>[ApiController]</code>) để nhiều client (React, mobile, desktop) dùng chung một back-end.</li>
  <li><strong>"Khi nào bạn chọn REST, khi nào chọn OData, và khi nào chọn gRPC?"</strong> — <em>Trả lời ngắn:</em> Chọn REST cho API web/mobile thông dụng vì đơn giản và dễ tích hợp; chọn OData khi client cần truy vấn linh hoạt (<code>$filter</code>, <code>$orderby</code>, <code>$expand</code>) trên dữ liệu dạng bảng mà không phải mở thêm hàng loạt endpoint riêng; chọn gRPC cho giao tiếp nội bộ giữa các microservice cần tốc độ cao, kiểu dữ liệu chặt chẽ hoặc streaming trên HTTP/2.</li>
  <li><strong>"Vì sao không được gán cứng chuỗi kết nối trong DbContext, và vì sao không nên trả thẳng EF Core entity ra JSON?"</strong> — <em>Trả lời ngắn:</em> Gán cứng chuỗi kết nối khiến không đổi được CSDL theo từng môi trường (dev/test/production — và làm bài thi PE dính 0 điểm với <code>MyCnn</code>) lại dễ làm lộ mật khẩu lên Git. Trả thẳng entity ra JSON dễ lộ cột nhạy cảm, mở đường cho lỗi gán hàng loạt (overposting), và rất hay văng lỗi vòng lặp tham chiếu (object cycle) — dùng DTO giải quyết gọn cả ba.</li>
</ol>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Dưới đây là 4 câu trắc nghiệm tình huống kiểu PT/TE bám sát nền tảng của bài 0.5, kèm mối liên hệ trực tiếp với bài thi PE:</p>
<ol>
  <li><strong>Tình huống 1 (Web API vs MVC):</strong> Một nhóm cần xây duy nhất một back-end .NET 8 phục vụ đồng thời web React và ứng dụng di động Flutter bằng dữ liệu JSON. Controller API nên kế thừa lớp nào và gắn thuộc tính nào?<br />
  A. <code>Controller</code> và trả <code>View()</code> · B. <code>PageModel</code> của Razor Pages · C. <code>ControllerBase</code> gắn <code>[ApiController]</code> · D. <code>Hub</code> của SignalR.<br />
  <em>Đáp án: <strong>C</strong>.</em> <code>ControllerBase</code> hỗ trợ trả phản hồi HTTP gọn nhẹ không mang theo View, còn <code>[ApiController]</code> tự động hoá các quy ước REST (tự trả 400 khi model sai, tự suy nguồn tham số).</li>
  <li><strong>Tình huống 2 (WCF vs Web API):</strong> So với ASP.NET Core Web API, điểm mạnh lịch sử nổi bật nhất của WCF là gì?<br />
  A. Tự dựng giao diện React · B. Hỗ trợ nhiều giao thức truyền khác nhau như HTTP, TCP, named pipes, MSMQ · C. Chỉ cho phép dữ liệu JSON · D. Chỉ chạy được trên container Linux.<br />
  <em>Đáp án: <strong>B</strong>.</em> Web API tập trung vào HTTP/HTTPS, còn WCF được thiết kế để trao đổi thông điệp doanh nghiệp qua nhiều giao thức truyền khác nhau (học kỹ ở Chương 7).</li>
  <li><strong>Tình huống 3 (Cấu hình PE):</strong> Một sinh viên scaffold EF Core khi làm bài PE PRN232 nhưng giữ nguyên chuỗi kết nối trong <code>OnConfiguring</code> và để trống <code>appsettings.json</code>. Chuyện gì xảy ra khi hội đồng chấm bài nối vào CSDL chấm thi?<br />
  A. EF Core tự đoán ra máy chủ chấm thi · B. Hội đồng không đổi được chuỗi kết nối qua <code>ConnectionStrings:MyCnn</code> nên bài bị 0 điểm · C. Visual Studio tự sửa <code>OnConfiguring</code> lúc publish · D. Chỉ hỏng riêng lệnh <code>POST</code>.<br />
  <em>Đáp án: <strong>B</strong>.</em> Đề PE quy định rõ chuỗi kết nối phải chỉnh được trong <code>appsettings.json</code> theo đúng mẫu <code>ConnectionStrings:MyCnn</code>.</li>
  <li><strong>Tình huống 4 (Mã trạng thái &amp; hình dạng JSON):</strong> Endpoint <code>POST /api/Packages</code> thêm xong gói mới nhưng trả về <code>Ok(package)</code> và trường <code>package.Members</code> đang là <code>null</code>, trong khi đặc tả yêu cầu <code>201 Created</code> và danh sách quan hệ là <code>[]</code>. Bài làm đang sai mấy yêu cầu?<br />
  A. Không sai · B. Sai một chỗ (chỉ mã trạng thái) · C. Sai một chỗ (chỉ danh sách rỗng) · D. Sai hai chỗ (trả 200 thay vì 201 và <code>null</code> thay vì <code>[]</code>).<br />
  <em>Đáp án: <strong>D</strong>.</em> Cả mã trạng thái HTTP lẫn hình dạng từng trường JSON đều phải khớp chính xác đặc tả.</li>
</ol>
<p><strong>Liên hệ trực tiếp đề PE:</strong> Toàn bộ quy tắc ở Mục 5 — <code>.NET 8.0</code>, không cài thêm NuGet, <code>ConnectionStrings:MyCnn</code>, khớp chính xác URL/tên trường/mã trạng thái (200/201/400/404) và mảng rỗng <code>[]</code>, cùng lệnh <code>dotnet publish -c Release -o ./Q1_&lt;TaiKhoan&gt;</code> — sẽ đi theo bạn trong cả 85 phút phòng thi. Hãy giữ danh sách kiểm này bên cạnh mỗi khi làm Lab Chương 1 tới Chương 7.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Mở Terminal/PowerShell trên máy bạn và gõ <code>dotnet --list-sdks</code> để kiểm tra đã cài bản SDK <code>8.0.x</code> hay chưa.</li>
  <li>Tạo project <code>FirstGymApi</code> bằng Visual Studio 2022 (chọn <em>ASP.NET Core Web API</em>, .NET 8, tích <em>Use controllers</em>) hoặc chạy lệnh <code>dotnet new webapi --use-controllers -n FirstGymApi</code>.</li>
  <li>Thêm tệp <code>Controllers/PingController.cs</code> và khối <code>ConnectionStrings:MyCnn</code> vào <code>appsettings.json</code> (trên macOS dùng Docker thì ghi <code>Server=localhost,1433</code>), rồi thử đăng nhập SQL Server bằng SSMS (Windows) hoặc VS Code với tiện ích "SQL Server (mssql)" (macOS, Linux).</li>
  <li>Chạy ứng dụng, lấy đúng cổng thật từ dòng <code>Now listening on</code> (hoặc <code>Properties/launchSettings.json</code>), gọi <code>GET /api/ping</code> bằng Swagger UI, tệp <code>smoke-test.http</code> hoặc <code>curl http://localhost:&lt;http-port&gt;/api/ping</code> và kiểm tra phản hồi trả về HTTP <code>200 OK</code> kèm JSON.</li>
  <li>Chọn một trong 6 đề tài dự án xuyên suốt ở trên (hoặc tự phác thảo sơ đồ 3–4 bảng có quan hệ 1-n của riêng bạn), ghi lại tên 4 bảng cùng một thống kê <code>COUNT</code> và một thống kê <code>SUM</code> bạn dự định làm.</li>
</ol>
<p><strong>Đạt khi:</strong> Lệnh <code>dotnet --list-sdks</code> hiện ít nhất một bản <code>8.0.x</code>, lời gọi <code>GET /api/ping</code> trên máy bạn trả về HTTP <code>200 OK</code> có JSON trong Swagger UI hoặc tệp <code>.http</code>, tệp <code>appsettings.json</code> đã có khoá <code>ConnectionStrings:MyCnn</code>, và bạn đã đăng ký xong đề tài dự án cuối khoá của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Web API (Giao diện lập trình ứng dụng web)</span><span class="v">Dịch vụ back-end giao tiếp qua HTTP, trả dữ liệu có cấu trúc (JSON/XML) và mã trạng thái thay vì trang HTML để nhiều loại client dùng chung.</span></div>
  <div class="kv"><span class="k">REST (Chuyển giao trạng thái biểu diễn)</span><span class="v">Kiểu kiến trúc do Roy Fielding định nghĩa (năm 2000), dùng các yêu cầu HTTP phi trạng thái trên các tài nguyên đặt tên bằng danh từ.</span></div>
  <div class="kv"><span class="k">DTO (Data Transfer Object — đối tượng truyền dữ liệu)</span><span class="v">Lớp riêng mô tả chính xác các trường JSON nhận vào hoặc trả ra của API, giúp giấu entity EF Core nội bộ và tránh vòng lặp tham chiếu.</span></div>
  <div class="kv"><span class="k">ConnectionStrings:MyCnn (Chuỗi kết nối chuẩn PE)</span><span class="v">Tên khoá chính xác trong <code>appsettings.json</code> mà đề PE PRN232 bắt buộc để hội đồng chấm thi đổi sang CSDL chấm bài mà không cần biên dịch lại.</span></div>
  <div class="kv"><span class="k">OData (Open Data Protocol — giao thức dữ liệu mở)</span><span class="v">Chuẩn OASIS cho phép client truy vấn dữ liệu linh hoạt qua URL bằng các tuỳ chọn như <code>$filter</code>, <code>$orderby</code>, <code>$select</code>, <code>$expand</code>.</span></div>
  <div class="kv"><span class="k">gRPC (Gọi thủ tục từ xa hiệu năng cao)</span><span class="v">Framework mã nguồn mở (Google mở nguồn năm 2015) chạy trên HTTP/2 và Protocol Buffers nhị phân, tối ưu cho giao tiếp giữa các microservice.</span></div>
  <div class="kv"><span class="k">Swagger / OpenAPI (Tài liệu đặc tả API)</span><span class="v">Chuẩn mô tả hợp đồng API kèm giao diện web tương tác giúp xem và gọi thử từng endpoint ngay trên trình duyệt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>PRN232 khép lại bộ ba môn .NET ở FPTU (PRN212 → PRN222 → PRN232), tập trung xây back-end đa nền tảng: REST Web API, EF Core/LINQ, Content Negotiation, Validation/Routing, OData, bảo mật JWT, client JS/React, WCF, gRPC và Microservices.</li>
  <li>Dù .NET 8 LTS đã hết hỗ trợ từ 10/11/2026 (còn .NET 10 LTS hỗ trợ tới 14/11/2028), đề PE PRN232 vẫn bắt buộc <strong>.NET 8.0</strong> cùng Visual Studio 2022++, và kiến thức bạn học áp dụng thẳng sang .NET 10.</li>
  <li>Điểm môn học gồm Assignment (15%), Group Project (25%), Progress Test (5%), PE (25%) và TE (30%); điều kiện qua môn là dự ≥ 80% buổi, PE &gt; 0, TE ≥ 4 và tổng ≥ 5.</li>
  <li>Trong 85 phút PE: không gán cứng chuỗi kết nối (luôn dùng <code>ConnectionStrings:MyCnn</code>), không cài thêm NuGet, khớp từng URL/tên trường/mã trạng thái (200/201/400/404) và mảng rỗng <code>[]</code>, rồi đóng gói bằng <code>dotnet publish -c Release -o ./Q1_&lt;TaiKhoan&gt;</code>.</li>
  <li>Máy Windows + Visual Studio 2022 + SQL Server + SSMS khớp đúng phòng thi; trên Mac bạn dùng .NET 8 SDK + VS Code/Rider + SQL Server qua Docker (lưu ý giả lập arm64) và nhớ luyện trên Windows trước kỳ thi.</li>
  <li>Chọn một đề tài 3–4 bảng ngay hôm nay để xây dần qua từng mốc dự án, phục vụ song song cả Group Project lẫn kỳ thi PE.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Học liệu chính thức của trường: đăng nhập <strong>FLM FPT University</strong> (<code>flm.fpt.edu.vn</code>) để tải syllabus <code>sylID 13893</code> và bộ slide <code>Chapter 00</code>–<code>Chapter 10</code>. Sách giáo trình theo syllabus: <strong>Mark J. Price</strong>, <em>C# 12 and .NET 8 – Modern Cross-Platform Development Fundamentals</em> (Packt, 2023, tái bản 8, ISBN 9781837635870, Ch. 10 &amp; Ch. 14); <strong>Joseph Albahari</strong>, <em>C# 12 in a Nutshell</em> (O'Reilly, ISBN 9781098147440); và sách điện tử miễn phí của Microsoft <em>.NET Microservices: Architecture for Containerized .NET Applications</em>.</p>

<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-web-api" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tạo Web API đầu tiên với ASP.NET Core</span><span class="lc-sub">Hướng dẫn chính thức từng bước cho REST Web API dùng Controller, EF Core và Swagger UI.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/ef/core/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Entity Framework Core</span><span class="lc-sub">Tài liệu gốc về DbContext, scaffold từ SQL Server, truy vấn LINQ và migrations.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/security/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tổng quan xác thực trong ASP.NET Core</span><span class="lc-sub">Hướng dẫn chính thức về authentication scheme, kiểm tra JWT Bearer và thứ tự middleware.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/aspnet/core/grpc/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tổng quan gRPC trên .NET</span><span class="lc-sub">Tài liệu chính thức để xây dựng và gọi dịch vụ gRPC trên ASP.NET Core.</span></span>
</a>
<a class="link-card" href="https://www.odata.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OData — Chuẩn mở OASIS cho dịch vụ dữ liệu REST</span><span class="lc-sub">Trang chủ chuẩn OData, quy ước truy vấn URL và đặc tả $metadata.</span></span>
</a>
<a class="link-card" href="https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Chính sách hỗ trợ chính thức của .NET</span><span class="lc-sub">Mốc phát hành và hết hỗ trợ đã kiểm chứng của .NET 8 LTS, .NET 9 STS và .NET 10 LTS.</span></span>
</a>
<a class="link-card" href="https://github.com/dotnet/eShop" target="_blank" rel="noopener">
  <span class="lc-ico">🛒</span>
  <span class="lc-body"><span class="lc-title">GitHub — dotnet/eShop (ứng dụng tham chiếu của Microsoft)</span><span class="lc-sub">Kiến trúc mã nguồn mở thật kết hợp ASP.NET Core Web API, EF Core, gRPC và microservices.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/dotnet/core/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Giới thiệu nền tảng .NET</span><span class="lc-sub">Tài liệu trong syllabus FLM về runtime đa nền tảng, SDK và thư viện chuẩn BCL.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-12" target="_blank" rel="noopener">
  <span class="lc-ico">✨</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tính năng mới trong C# 12</span><span class="lc-sub">Tài liệu C# 12 đi kèm .NET 8 được liệt kê trực tiếp trong syllabus PRN232.</span></span>
</a>
<a class="link-card" href="/exam?course=PRN232">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi PRN232 trên cuongthai.com</span><span class="lc-sub">Luyện trắc nghiệm TE theo chuẩn đầu ra và xem cấu trúc đề PE PRN232 thật.</span></span>
</a>
</div>
`,
    },
  ],
};
