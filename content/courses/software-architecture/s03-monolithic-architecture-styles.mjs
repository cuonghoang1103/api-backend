/**
 * software-architecture — Chapter 3 — Monolithic architecture styles / Chương 3 — Các phong cách kiến trúc nguyên khối
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-software-architecture/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T07:18. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Monolithic architecture styles|||Chương 3 — Các phong cách kiến trúc nguyên khối",
  description: "Một đơn vị triển khai, nhiều cách tổ chức bên trong.",
  lessons: [
    {
      title: "3.1 — Layered architecture revisited: when it works and how it rots|||3.1 — Nhìn lại kiến trúc phân tầng: khi nào ổn và mục ruỗng ra sao",
      slug: "swarch-3-1-layered",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích sâu kiến trúc phân tầng trong nguyên khối: tầng đóng/mở và tầng cô lập, phản mẫu hố sụt (sinkhole), bốn kiểu mục ruỗng cùng góc bảo mật, so sánh Package theo tầng vs Package theo tính năng, kèm ADR-0019 và bốn demo chạy thật bằng Node.js/TypeScript và Java 21.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Monolithic Architecture Styles</span>
<h2>Layered architecture is not dead — know why it works, spot how it rots, and guard its boundaries with code</h2>
<p class="lead">Almost every backend application you build in university, on your own VPS, or during your first week of OJT starts as a <strong>layered monolith</strong>: Presentation (controllers/routes) on top, Business (services) in the middle, Persistence (repositories/Prisma/JPA) at the bottom. Yet two years later, half of those codebases have silently decayed into tangled spaghetti where changing one field breaks three unrelated screens. This lesson moves past textbook diagrams to teach you <strong>closed vs open layers</strong>, <strong>layers of isolation</strong>, the <strong>architecture sinkhole anti-pattern</strong>, the four ways layered systems rot, why <strong>package by feature</strong> beats <strong>package by layer</strong> as a repo grows, and how to enforce every boundary automatically in Node.js/TypeScript and Java 21.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Architecture Styles</a> (plus Gomaa Chapters 12–15 on subsystem, OO, and client/server architectures), <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js 18.1 — Layers and 28 files that skipped a layer</a>, <a href="/courses/nestjs/learn?lessonSlug=nst-5-4-cau-truc">NestJS 5.4 — Scalable project structure</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Legacy Code 2.1 — Mapping a repo’s folders and layers</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-4">Spring Boot Milestone 4 — Wiring layers and DI</a>: basic 3-tier definitions and everyday controller/service/repository setup. We will not re-teach how to create a REST controller or inject a repository — instead, this lesson goes deep into <strong>closed vs open layer semantics, quantitative sinkhole detection, structural rot mechanics, technical vs domain partitioning, security bugs from layer skipping, and executable fitness functions</strong>.</p></div>

<h3>1. Why almost every monolith starts layered — and what "Closed vs Open Layers" really means</h3>
<p>Before jumping into distributed microservices (Chapter 4) or Hexagonal Architecture (Chapter 5), every software architect has to master the <strong>monolith</strong> — a single deployable unit running in one process. Chapter 3 explores four distinct ways to organize the <em>inside</em> of one deployable unit: <strong>Layered</strong> (this lesson), <strong>Modular Monolith</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>), <strong>Microkernel / Plug-in</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Lesson 3.3</a>), and <strong>Pipeline</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Lesson 3.4</a>). Layered architecture is the default starting point in both Express/TypeScript and Spring Boot because it mirrors how developers naturally separate HTTP parsing, business rules, and SQL queries — and costs almost nothing to set up.</p>

<p>Think of an <strong>international airport terminal</strong>. To board a flight, you must pass through the <strong>check-in counter</strong> and then the <strong>security screening checkpoint</strong> — you are strictly forbidden from walking directly from the sidewalk onto the runway. Those checkpoints are <strong>closed layers</strong>. Between security and your boarding gate, however, sits a <strong>duty-free coffee shop and currency exchange counter</strong>. Passengers who need coffee or cash stop there; passengers who do not can walk straight past them to the gate. That optional convenience zone is an <strong>open layer</strong>.</p>

<p>In <em>Fundamentals of Software Architecture</em> (Richards &amp; Ford, 2020), every layer in a layered monolith is explicitly classified as either <strong>closed</strong> or <strong>open</strong>:</p>
<ul>
  <li><strong>Closed Layer:</strong> A request moving from the layer above <em>must</em> pass through this layer to reach the layer below; skipping it is forbidden. Closed layers create <strong>layers of isolation</strong>: if you rewrite the Persistence layer (for example, swapping raw <code>node:sqlite</code> queries for Prisma + PostgreSQL or an in-memory test double), the Business and Presentation layers do not break because they only depend on the contract directly below them.</li>
  <li><strong>Open Layer:</strong> A request <em>may</em> bypass this layer and call the layer below it directly. Architects typically mark a <strong>Shared Services</strong> layer (cross-cutting helpers like audit logging, date/time formatting, or currency/policy calculators) as open so that the Business layer can call it when needed without forcing Persistence or read-only lookups to route through it needlessly.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Presentation<br>CLOSED</span><span class="lz-v">Express routes / Spring <code>@RestController</code>. Parses HTTP params, validates input shape, maps domain results into HTTP status codes &amp; response DTOs. Never writes SQL or calls repositories directly.</span></div>
  <div class="lz-layer"><span class="lz-k">Business<br>CLOSED</span><span class="lz-v">Domain services (e.g., <code>LabBusinessService</code>). Enforces invariants: active non-revoked <code>HIGH_VOLTAGE</code> safety certification, daily booking quota, and issuer role checks. Calls Persistence and optionally Shared Services.</span></div>
  <div class="lz-layer"><span class="lz-k">Shared Services<br>OPEN</span><span class="lz-v">Cross-cutting utilities (e.g., <code>SharedAuditService</code>, PDF/CSV formatter, AI model gateway). Business calls it when an action needs auditing; simple read queries may bypass it cleanly.</span></div>
  <div class="lz-layer"><span class="lz-k">Persistence<br>CLOSED</span><span class="lz-v">Repositories / DAOs (<code>SqliteLabPersistence</code>, Prisma repositories, Spring Data JPA). Translates domain calls into SQL/queries and hides table schemas from Business and Presentation.</span></div>
  <div class="lz-layer"><span class="lz-k">Database<br>Storage</span><span class="lz-v">PostgreSQL (production) or <code>node:sqlite</code> / in-memory store (local demos &amp; fast tests).</span></div>
</div>

<p><strong>What if… a teammate punches a "quick hotfix" shortcut from Presentation straight to Persistence?</strong> Suppose it is 11 PM before a LabFlow AI demo. A developer adds an urgent endpoint <code>POST /api/bookings/fast-shortcut</code> and imports <code>certificationRepo</code> directly inside the HTTP controller to "save 10 minutes". Two things immediately die:</p>
<ol>
  <li><strong>Layers of isolation collapse:</strong> Next sprint, when you refactor the <code>certifications</code> table or swap SQLite for PostgreSQL, the Presentation controller breaks too because it depended directly on persistence internals.</li>
  <li><strong>Business invariants silently disappear:</strong> In Demo 1 below, you will watch that exact shortcut check only whether a certification row <em>exists</em> while forgetting to check <code>revoked === 0</code> — allowing a student whose high-voltage lab license was revoked to book the High-Voltage Power Lab!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Marking every layer "open" to avoid writing boilerplate.</strong> Some teams get annoyed by passing parameters through layers and quietly allow controllers to call repositories whenever convenient. Once your Business layer is open by default, nobody knows where validation, authorization, or quota rules live anymore. Half the rules sit in Express routes, a quarter sit in services, and a quarter hide in SQL queries. You still have folders named <code>controllers/</code> and <code>services/</code>, so the repo <em>looks</em> layered — while behaving like a <strong>Big Ball of Mud</strong>.</p></div>

<p><strong>Why layer of isolation actually works — and classic layered architecture’s core weakness:</strong> In Demo 1 below, swapping <code>SqliteLabPersistence</code> for <code>InMemoryLabPersistence</code> without editing a single line of <code>LabBusinessService</code> works because the Business layer depends on an abstract contract (the <code>LabPersistence</code> interface) rather than a concrete SQLite class — ideally an interface owned by the Business layer itself. Still, notice the <strong>fundamental weakness of standard layered architecture</strong>: dependencies still point strictly downward toward storage (Presentation &rarr; Business &rarr; Persistence &rarr; Database), which pushes systems to become <em>database-centric</em> where domain logic bends around table schemas and ORM quirks. In <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Lesson 5.1 (Hexagonal / Ports &amp; Adapters)</a>, we apply the Dependency Inversion Principle (DIP) to <em>flip that arrow</em> so Persistence depends inward on the business core instead.</p>

<h3>2. The Architecture Sinkhole Anti-Pattern — when layers add ceremony with zero value</h3>
<p>If closed layers are so protective, why do experienced architects criticize strict layered systems? Imagine a university administrative office where submitting a simple room-list request requires getting a signature at four consecutive desks: Desk 1 takes your form and hands it to Desk 2; Desk 2 stamps "Received" without reading it and hands it to Desk 3; Desk 3 stamps "Forwarded" without reading it and hands it to Desk 4, who finally prints the list. Desks 2 and 3 added <strong>delay, paperwork, and zero decisions</strong>.</p>

<p>Richards &amp; Ford (2020) call this the <strong>Architecture Sinkhole Anti-Pattern</strong>: requests flow straight down through multiple closed layers where intermediate layers perform <em>no</em> business logic, validation, or orchestration — they merely unwrap arguments, call the method directly below, and return the result unchanged.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sinkhole Path</span><span class="lz-t">GET /api/rooms/LAB-EE-301</span><span class="lz-d"><code>Controller</code> &rarr; <code>BusinessService</code> (zero rules, just forwards!) &rarr; <code>Persistence</code> &rarr; DB. You pay indirection, mapping boilerplate, and extra files for zero domain logic.</span></div>
  <div class="lz-step"><span class="lz-k">Domain-Rich Path</span><span class="lz-t">POST /api/bookings</span><span class="lz-d"><code>Controller</code> &rarr; <code>BusinessService</code> (checks room tier, active non-revoked safety cert, daily quota &le; 2) &rarr; <code>Persistence</code> + <code>SharedAudit (OPEN)</code>. Every closed layer earns its keep.</span></div>
  <div class="lz-step"><span class="lz-k">Diagnosis</span><span class="lz-t">Measure the ratio</span><span class="lz-d">Richards &amp; Ford propose the <strong>80/20 heuristic</strong>: having a small share of pass-through reads (around 20%) is totally fine; if roughly 80% of requests do zero logic in Business, your architecture is a sinkhole.</span></div>
  <div class="lz-step"><span class="lz-k">Pragmatic Fix</span><span class="lz-t">Choose consciously</span><span class="lz-d">First check if business logic leaked into controllers or SQL. If the app truly is read-heavy CRUD, either keep layers thin or open a controlled read-only query path (previewing CQRS in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>).</span></div>
</div>

<p>Be careful with Richards &amp; Ford’s <strong>80/20 rule of thumb</strong>: it is a practical diagnostic heuristic from their book, <em>not</em> a hard mathematical constant. The real engineering lesson is to <strong>measure</strong> how many endpoints in your codebase actually execute domain rules in the Business layer (as Demo 1 and Demo 3 do automatically) rather than guessing. Notice that even in a thin read endpoint like <code>GET /api/rooms</code>, stripping private persistence columns (such as <code>internalMaintenanceNote</code>) before returning JSON is <em>presentation/DTO projection</em>, not rich domain logic — so you should still recognize it as a sinkhole candidate if nearly every route looks like that.</p>

<p><strong>What if… your project genuinely has 80% thin CRUD reads and only 20% complex writes?</strong> Do <em>not</em> blindly tear down the closed Business layer for writes! Instead, keep <strong>all state-changing commands</strong> (<code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) strictly closed through the Business layer so invariants and authorization can never be skipped, while consciously deciding whether simple read-only list/detail queries go through a dedicated <strong>Read Query Service</strong> (or thin projection helper) that never mutates state. That deliberate split between write rules and thin read paths is the exact seed of <strong>CQRS</strong>, which you will build in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4</a>.</p>

<h3>3. How a layered monolith rots over time — four failure modes and the attacker’s angle</h3>
<p>Nobody wakes up on Monday morning and decides to build a tangled legacy codebase. Layered monoliths rot <em>gradually</em> across dozens of rushed pull requests when no automated check guards the boundaries:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Layer Skipping (Presentation &rarr; Persistence)</div><div class="lz-nsub">A developer imports <code>prisma</code> or <code>certification.repo.ts</code> directly inside an Express controller to ship a hotfix faster. Business rules and audits are silently bypassed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Reverse Dependencies (Persistence &rarr; Presentation / Business)</div><div class="lz-nsub">A repository imports <code>BookingHttpDto</code> from <code>controllers/booking.controller.ts</code> to avoid defining its own persistence type. Now changing an HTTP request field breaks the database layer and creates circular imports.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fat Controllers &amp; Anemic Services</div><div class="lz-nsub">Validation, quota checks, and status transitions accumulate inside 400-line Express route handlers (or Spring controllers), leaving services as empty pass-through shells (see <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Lesson 7.5</a> on anemic domain models).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cross-Domain Shared-Table Spaghetti</div><div class="lz-nsub"><code>BookingService</code> queries <code>certifications</code>, <code>rooms</code>, and <code>users</code> tables directly via 4 different repositories. Every domain table becomes a global shared variable; changing one column breaks unrelated features across the monolith.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real production lessons from cuongthai.com (monolithic architecture on one 6 GB RAM VPS):</strong></p>
<ul>
  <li><strong>Why starting monolithic worked:</strong> <code>cuongthai.com</code> runs Cloudflare &rarr; nginx &rarr; Docker Compose on a single 6 GB RAM VPS (Next.js frontend, Express + TypeScript backend, PostgreSQL via Prisma, Redis, plus media on Cloudflare R2). Keeping the backend as one layered monolith avoided distributed network hops, multi-repo deploys, and extra container RAM overhead for a solo operator.</li>
  <li><strong>Real trade-off #1 — Monolithic blast radius (18/08/2026):</strong> The backend Docker image was built with the wrong Dockerfile (Alpine/<code>musl</code> paired with a <code>glibc</code> Prisma engine). Build, push, and container swap all looked green — then the backend crash-looped and <strong>the entire API went down 502 for about seven minutes</strong>. In a single layered monolith, one Persistence/runtime packaging mistake takes down <em>every</em> feature in the same process.</li>
  <li><strong>Real trade-off #2 — Single-artifact route coupling (02/07/2026):</strong> Production ran an older/incomplete build that did not mount <code>/api/v1/gifs</code>, returning <code>404</code>. Adding a post-deploy smoke-test on core GET routes caught missing presentation-layer routes immediately.</li>
  <li><strong>Positive layered pattern — Open Shared Gateway:</strong> For AI features, <code>cuongthai.com</code> routes every LLM call through <em>one</em> shared gateway where <strong>models are mapped by task, not hardcoded per module</strong> (controlled via environment variables, with fallback gateways and daily spending caps). That is a textbook <strong>Open Shared Services Layer</strong> done right: features call it when they need AI, and swapping a model or adding a cost cap never requires touching individual business modules.</li>
</ul></div>

<div class="callout danger"><p><strong>Security &amp; attacker angle — three real vulnerabilities born directly from rotting layers:</strong></p>
<ol>
  <li><strong>Business-rule / policy bypass via layer skipping (Business-rule bypass):</strong> When a Presentation controller skips the closed Business layer to call a Repository directly (like <code>handleBadShortcutBooking</code> in Demo 1), it omits domain policy checks such as verifying <code>revoked === 0</code> and writing to the security audit log. A suspended student (<code>SE180099</code>) who discovers the shortcut route can book a dangerous <code>HIGH_VOLTAGE</code> lab despite having a revoked license.</li>
  <li><strong>Broken Object Level Authorization (BOLA — OWASP API1) via missing ownership checks:</strong> In a separate failure mode of the same shortcut habit, a controller that queries <code>certificationRepo.findById(req.params.id)</code> directly without passing through the Business layer’s tenant/student ownership check lets an attacker read another user’s private certification record simply by changing the ID.</li>
  <li><strong>Sensitive Column Leakage &amp; Mass Assignment via Sinkhole Pass-Throughs:</strong> When a sinkhole service returns raw Persistence rows straight to HTTP JSON (<code>res.json(await prisma.room.findMany())</code>), internal columns such as <code>internalMaintenanceNote</code>, revocation reasons, or hashed keys leak directly to clients. In the reverse direction, passing raw <code>req.body</code> straight into an ORM <code>update()</code> lets an attacker send <code>{"revoked": 0}</code> or <code>{"role": "SAFETY_OFFICER"}</code> to escalate privileges. Always project explicit DTOs at the Presentation boundary!</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "Layered rots &rArr; therefore we must rewrite in Microservices."</strong> When a 50,000-line layered monolith gets painful, teams often blame the <em>monolith</em> and rush to split it into 15 microservices — only to end up with a <strong>distributed monolith</strong> that has all the same spaghetti coupling plus network latency and partial failures. In 2019, Shopify published <em>Deconstructing the Monolith</em> on their official engineering blog: instead of blowing up their giant Rails monolith into microservices, they reorganized it into domain-partitioned internal components (a <strong>modular monolith</strong>). Fix your <em>internal boundaries first</em> before paying the distributed-systems tax (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>).</p></div>

<h3>4. Package by Layer vs Package by Feature — technical partitioning vs domain partitioning</h3>
<p>Picture two ways to organize a home repair toolbox:</p>
<ul>
  <li><strong>Package by Layer (Technical Partitioning):</strong> Box 1 holds every screw and bolt in the house; Box 2 holds every rubber gasket; Box 3 holds every plastic pipe or wire clip. When your kitchen sink leaks, you have to open <em>all three boxes</em>, dig through unrelated electrical and bicycle parts, and hope you do not disturb another repair job.</li>
  <li><strong>Package by Feature (Domain Partitioning):</strong> Box 1 is the <em>Plumbing Kit</em> (pipe, gasket, wrench together); Box 2 is the <em>Electrical Kit</em>; Box 3 is the <em>Bicycle Kit</em>. When the sink leaks, you grab <em>one</em> box and everything you need sits right beside each other.</li>
</ul>

<p>In software codebases, <strong>Package by Layer</strong> groups files by technical role (<code>controllers/</code>, <code>services/</code>, <code>repositories/</code>), whereas <strong>Package by Feature</strong> groups files by business capability (<code>features/bookings/</code>, <code>features/certifications/</code>, <code>features/rooms/</code>) while keeping closed layers <em>inside</em> each feature folder. Look closely at the concrete engineering differences:</p>

<table>
<thead>
  <tr>
    <th>Dimension</th>
    <th>Package by Layer (Technical Partitioning)</th>
    <th>Package by Feature (Domain Partitioning)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Top-level folder tree</strong></td>
    <td><code>controllers/</code>, <code>services/</code>, <code>repositories/</code>, <code>shared/</code></td>
    <td><code>features/bookings/</code>, <code>features/certifications/</code>, <code>features/rooms/</code>, <code>shared/</code></td>
  </tr>
  <tr>
    <td><strong>First impression ("Screaming Architecture")</strong></td>
    <td>Screams "Express / Spring MVC" — you cannot tell what business domain the app solves.</td>
    <td>Screams "LabFlow AI: Bookings, Certifications, Rooms" — newcomers understand the domain in 5 seconds.</td>
  </tr>
  <tr>
    <td><strong>Folders opened for one feature change</strong></td>
    <td>3–5 separate top-level folders (high scatter / Shotgun Surgery risk).</td>
    <td>1 feature folder (high cohesion — files that change together live together).</td>
  </tr>
  <tr>
    <td><strong>Encapsulation &amp; visibility</strong></td>
    <td>In Java/Spring, <code>CertificationRepo</code> <strong>must be <code>public</code></strong> so <code>com.labflow.service</code> can reach it — which accidentally lets <em>every controller</em> reach it too. In TypeScript, every file is globally importable.</td>
    <td>In Java/Spring, <code>CertificationRepo</code> stays <strong>package-private</strong> (no <code>public</code> keyword) — the Java compiler itself blocks <em>other features</em> from touching it! Note that package-private only blocks cross-feature access; preventing intra-feature layer skipping (e.g., <code>CertificationController</code> calling <code>CertificationRepo</code> inside the same <code>com.labflow.certifications</code> package) still requires ArchUnit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>) or splitting sub-packages such as <code>web/domain/persistence</code>. In TypeScript, each feature exposes one explicit <code>index.ts</code> facade checked in CI.</td>
  </tr>
  <tr>
    <td><strong>Git merge conflicts in team projects</strong></td>
    <td>Multiple students editing <code>routes/index.ts</code>, <code>services/index.ts</code>, and shared folders collide constantly.</td>
    <td>Student A works inside <code>features/bookings/</code> while Student B works inside <code>features/certifications/</code> with minimal overlap.</td>
  </tr>
  <tr>
    <td><strong>Evolution path</strong></td>
    <td>Hard to extract a module or service later — references are scattered across the entire repo.</td>
    <td>Natural stepping stone to <strong>Modular Monolith</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>) and <strong>Bounded Contexts</strong> (Chapter 6).</td>
  </tr>
</tbody>
</table>

<p>Notice a crucial detail many beginners miss: <strong>Package by Feature does NOT abolish layers!</strong> Inside <code>features/bookings/</code>, you still keep <code>booking.controller.ts</code> (Presentation) &rarr; <code>booking.service.ts</code> (Business) &rarr; <code>booking.repo.ts</code> (Persistence). You simply slice the codebase <em>vertically by domain first</em>, and apply <em>horizontal closed layers inside each slice</em>. If your existing project already uses Package by Layer, you do not need a risky weekend rewrite — migrate safely in four steps:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Freeze the rot with a scanner</span><span class="lz-d">Add an automated import checker (like Demo 2 &amp; Demo 3) to CI so zero <em>new</em> layer-skipping or reverse imports can merge.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Move one feature slice</span><span class="lz-d">Pick one cohesive capability (e.g., <code>certifications</code>) and move its controller, service, and repo into <code>features/certifications/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Publish a single facade</span><span class="lz-d">Export only the public contract via <code>features/certifications/index.ts</code> (or a <code>public</code> service interface in Java, keeping the repository package-private).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Enforce cross-feature gates</span><span class="lz-d">Fail CI whenever any other feature imports an internal <code>*.repo.ts</code> or <code>*.service.ts</code> file directly instead of <code>index.ts</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Fake Package by Feature" where features still raid each other’s repositories.</strong> Moving files into <code>features/bookings/</code> and <code>features/certifications/</code> buys you almost nothing if <code>booking.service.ts</code> writes <code>import { findCertificationByStudent } from '../certifications/certification.repo.ts'</code>. That crosses two boundaries at once: it leaks <code>certifications</code>’s private persistence schema into <code>bookings</code> <em>and</em> bypasses <code>CertificationService</code>’s revocation rules! Always route cross-feature calls through the target feature’s public facade (<code>../certifications/index.ts</code>) and enforce it automatically in CI.</p></div>

<h3>5. Run it step by step — four real demos in Node.js/TypeScript and Java 21 (plus Spring Boot ArchUnit)</h3>
<p>Every concept above is concrete, measurable, and executable. All four demos live under <code>chay/swarch-3-1-layered/</code> and run locally with zero external npm or Maven packages.</p>
<p><em>Runtime note:</em> All measurements and outputs below were captured on the authoring machine (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — exact test durations on your machine will vary. On Node 22 LTS, direct <code>.ts</code> execution works by default from Node 22.18+ (and 23.6+); on older Node 22 builds, pass <code>--experimental-strip-types</code>. Built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) works without flags from Node 22.13+.</p>

<h4>Demo 1 — Closed vs Open Layers, Layer-of-Isolation Swap, Security Shortcut &amp; Sinkhole Ratio (<code>01-closed-vs-open-layers-and-sinkhole.ts</code>)</h4>
<p>This script runs a complete LabFlow AI mini-backend on an in-memory <code>node:sqlite</code> database with two students: <code>SE180001</code> (active <code>HIGH_VOLTAGE</code> certificate) and <code>SE180099</code> (<strong>revoked</strong> certificate). Watch four things happen in one run: (1) normal requests traced hop-by-hop with Sinkhole detection, (2) a CRUD-heavy slice hitting 80% sinkhole ratio, (3) swapping <code>SqliteLabPersistence</code> for <code>InMemoryLabPersistence</code> with zero changes to <code>LabBusinessService</code>, and (4) the security breach when <code>handleBadShortcutBooking</code> skips Business straight to Persistence:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Core excerpt from chay/swarch-3-1-layered/01-closed-vs-open-layers-and-sinkhole.ts</span>
export class LabBusinessService {
  private repo: LabPersistence;
  private audit: SharedAuditService;

  constructor(repo: LabPersistence, audit: SharedAuditService) {
    this.repo = repo;
    this.audit = audit;
  }

  // Real domain logic: enforces room existence, active non-revoked cert, and daily quota
  createBooking(studentId: string, roomId: string, slot: string, hops: string[]) {
    hops.push('Business(CLOSED)');
    hops.push(&#96;Persistence(&#36;{this.repo.backendName})&#96;);
    const room = this.repo.findRoomById(roomId);
    if (!room) return { statusCode: 404, outcome: 'Room not found', businessLogicApplied: true, logicSummary: 'room existence check' };
    if (room.requiredTier === 'HIGH_VOLTAGE') {
      const cert = this.repo.findCertification(studentId);
      if (!cert || cert.revoked === 1 || cert.tier !== 'HIGH_VOLTAGE') {
        hops.push('SharedServices(OPEN:Audit)');
        this.audit.record(studentId, 'BOOKING_DENIED', &#96;&#36;{roomId} revoked_or_missing_cert&#96;);
        return {
          statusCode: 403,
          outcome: &#96;Denied: &#36;{studentId} lacks active HIGH_VOLTAGE safety cert&#96;,
          businessLogicApplied: true,
          logicSummary: 'verified non-revoked HIGH_VOLTAGE safety clearance + audit',
        };
      }
    }
    if (this.repo.countStudentBookings(studentId) &gt;= 2) {
      return { statusCode: 409, outcome: &#96;Denied: &#36;{studentId} reached max 2 bookings/day&#96;, businessLogicApplied: true, logicSummary: 'enforced daily quota invariant' };
    }
    const created = this.repo.insertBooking(studentId, roomId, slot);
    hops.push('SharedServices(OPEN:Audit)');
    this.audit.record(studentId, 'BOOKING_CREATED', &#96;id=&#36;{created.id} room=&#36;{roomId}&#96;);
    return { statusCode: 201, outcome: &#96;Booked #&#36;{created.id} (&#36;{roomId} @ &#36;{slot})&#96;, businessLogicApplied: true, logicSummary: 'verified clearance + daily quota + wrote audit via open layer' };
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-3-1-layered/01-closed-vs-open-layers-and-sinkhole.ts</code></pre>
<div class="out">=== 1. Closed Layers + Open SharedAuditService on node:sqlite ===
[SINKHOLE] GET /api/rooms -&gt; HTTP 200
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:))
  Detail : pass-through + DTO projection only (SINKHOLE) | 2 rooms returned (internal note stripped)
[SINKHOLE] GET /api/rooms/LAB-EE-301 -&gt; HTTP 200
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:))
  Detail : pure pass-through lookup (SINKHOLE) | LAB-EE-301 (HIGH_VOLTAGE)
[DOMAIN] POST /api/bookings (SE180099 -&gt; LAB-EE-301) -&gt; HTTP 403
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:)) -&gt; SharedServices(OPEN:Audit)
  Detail : verified non-revoked HIGH_VOLTAGE safety clearance + audit | Denied: SE180099 lacks active HIGH_VOLTAGE safety cert
[DOMAIN] POST /api/bookings (SE180001 -&gt; LAB-EE-301) -&gt; HTTP 201
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:)) -&gt; SharedServices(OPEN:Audit)
  Detail : verified clearance + daily quota + wrote audit via open layer | Booked #1 (LAB-EE-301 @ 09:00-11:00)
[SINKHOLE] GET /api/bookings/me?student=SE180001 -&gt; HTTP 200
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:))
  Detail : pure pass-through query (SINKHOLE) | 1 booking(s)
Sinkhole ratio: 3/5 requests (60%)

=== 2. Sinkhole Warning Demo (CRUD-heavy read traffic) ===
…
Sinkhole ratio: 4/5 requests (80%)

=== 3. Layer of Isolation: Persistence Swapped Without Touching Business ===
Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(InMemoryMap (test double)) -&gt; SharedServices(OPEN:Audit)
Result : HTTP 201 | Booked #1 (LAB-EE-301 @ 13:00-15:00)
Audit  : [OPEN-SHARED-AUDIT] actor=SE180001 action=BOOKING_CREATED detail=id=1 room=LAB-EE-301

=== 4. Layer-Skipping Security Bug (Presentation -&gt; Persistence Shortcut) ===
Hops   : Presentation -&gt; Persistence(node:sqlite (:memory:)) [SKIPPED BUSINESS!]
Result : HTTP 201 | DANGER! Revoked student SE180099 booked #2 (LAB-EE-301)!
Reason : SECURITY BREACH: bypassed Business revocation check &amp; audit!</div>

<p>Read sections 3 and 4 of that real output side by side. In section 3, swapping SQLite for an in-memory map worked identically without editing a single line of <code>LabBusinessService</code> — that is <strong>layer of isolation</strong> paying off in fast unit tests. In section 4, punching one shortcut from Presentation to Persistence let revoked student <code>SE180099</code> walk straight into <code>LAB-EE-301</code> with HTTP 201 and zero audit log!</p>

<h4>Demo 2 — Static Scanner: Package by Layer vs Package by Feature (<code>02-package-by-layer-vs-feature-audit.ts</code>)</h4>
<p>Inside <code>chay/swarch-3-1-layered/samples/</code>, we built the exact same three LabFlow capabilities (<code>bookings</code>, <code>certifications</code>, <code>rooms</code> + <code>shared/audit-logger.ts</code>) twice: once in <code>samples/by-layer/</code> (containing two classic rot bugs: a Presentation &rarr; Persistence skip in <code>booking.controller.ts</code> and a reverse Persistence &rarr; Presentation DTO import in <code>booking.repo.ts</code>), and once cleanly in <code>samples/by-feature/</code> where each feature exposes only <code>index.ts</code>. Below is the scanner’s core rule engine and real output:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Core boundary rules inside chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</span>
// Rule 1: Closed-layer skip (Presentation -&gt; Persistence directly)
if (fromLayer === 'Presentation' &amp;&amp; toLayer === 'Persistence') {
  violations.push({
    rule: 'LAYER_SKIP',
    fromFile: relFrom,
    toFile: relTo,
    message: &#96;Closed layer skipped: Presentation (&#36;{relFrom}) imports Persistence (&#36;{relTo}) directly&#96;,
  });
}

// Rule 2: Reverse layer dependency
if (
  (fromLayer === 'Persistence' &amp;&amp; (toLayer === 'Business' || toLayer === 'Presentation')) ||
  (fromLayer === 'Business' &amp;&amp; toLayer === 'Presentation')
) {
  violations.push({
    rule: 'REVERSE_DEPENDENCY',
    fromFile: relFrom,
    toFile: relTo,
    message: &#96;Reverse dependency: &#36;{fromLayer} (&#36;{relFrom}) imports &#36;{toLayer} (&#36;{relTo})&#96;,
  });
}

// Rule 3: Cross-feature internal leak (only applies to by-feature layout)
if (
  relFrom.startsWith('features/') &amp;&amp;
  relTo.startsWith('features/') &amp;&amp;
  feat &amp;&amp; toFeature &amp;&amp; feat !== toFeature &amp;&amp; toLayer !== 'Facade'
) {
  violations.push({
    rule: 'CROSS_FEATURE_INTERNAL_LEAK',
    fromFile: relFrom,
    toFile: relTo,
    message: &#96;Feature encapsulation broken: "&#36;{feat}" imports internal file "&#36;{relTo}" instead of features/&#36;{toFeature}/index.ts&#96;,
  });
}</code></pre>

<pre><code class="language-bash">node chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</code></pre>
<div class="out">=== Layout: samples/by-layer (Package by Layer) -&gt; FAIL (2 violations) ===
Files scanned       : 10
Import edges        : 10
Public entry surface: 10 file(s) exposed across app
Folders touched when modifying one feature:
  - bookings       : 3 folder(s) [controllers, repositories, services]
  - certifications : 3 folder(s) [controllers, repositories, services]
  - rooms          : 3 folder(s) [controllers, repositories, services]
Violations detected :
  [LAYER_SKIP] Closed layer skipped: Presentation (controllers/booking.controller.ts) imports Persistence (repositories/certification.repo.ts) directly
  [REVERSE_DEPENDENCY] Reverse dependency: Persistence (repositories/booking.repo.ts) imports Presentation (controllers/booking.controller.ts)

=== Layout: samples/by-feature (Package by Feature) -&gt; PASS ===
Files scanned       : 13
Import edges        : 15
Public entry surface: 4 file(s) exposed across app
Folders touched when modifying one feature:
  - bookings       : 1 folder(s) [features/bookings]
  - certifications : 1 folder(s) [features/certifications]
  - rooms          : 1 folder(s) [features/rooms]
Violations          : 0 (all closed-layer &amp; encapsulation gates green)</div>

<p>Look at the concrete numbers: moving from <code>by-layer</code> to <code>by-feature</code> shrank the globally exposed surface from <strong>10 files down to 4</strong> (three feature <code>index.ts</code> facades plus <code>shared/audit-logger.ts</code>), reduced feature change scatter from <strong>3 top-level folders to 1</strong>, and caught both structural rot violations automatically.</p>

<h4>Demo 3 — Automated Architecture Fitness Functions with <code>node:test</code> (<code>03-layered-fitness-functions.test.ts</code>)</h4>
<p>A diagram in a wiki never stops a midnight hotfix; a red CI test does. Below is a 5-gate architectural <strong>fitness function</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>) using Node’s built-in <code>node:test</code> runner so any PR that skips a closed layer, introduces a reverse import, leaks a feature’s internal repo, or crosses the sinkhole threshold immediately turns CI red. Note that the <code>70%</code> threshold in Gate 5 is a threshold chosen for this lab to warn early — it is <em>not</em> a fixed standard from Richards &amp; Ford (whose 80/20 rule is a qualitative diagnostic heuristic):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</span>
test('Gate 1: Scanner catches layer-skipping and reverse-dependency rot in samples/by-layer', () =&gt; {
  const report = auditCodebaseTree(path.join(baseDir, 'samples/by-layer'), 'by-layer');
  const rules = report.violations.map((v) =&gt; v.rule).sort();
  assert.deepEqual(rules, ['LAYER_SKIP', 'REVERSE_DEPENDENCY']);
});

test('Gate 2: samples/by-feature passes closed-layer ordering and feature encapsulation with 0 violations', () =&gt; {
  const report = auditCodebaseTree(path.join(baseDir, 'samples/by-feature'), 'by-feature');
  assert.equal(report.violations.length, 0);
  assert.equal(report.topLevelFoldersForFeature.certifications.length, 1);
  assert.equal(report.topLevelFoldersForFeature.bookings.length, 1);
  assert.equal(report.topLevelFoldersForFeature.rooms.length, 1);
});

test('Gate 5: Sinkhole detector flags CRUD-heavy 80% pass-through mix and passes domain-rich mix', () =&gt; {
  const repo = new SqliteLabPersistence();
  const ctrl = new LabHttpController(new LabBusinessService(repo, new SharedAuditService()), repo);
  const crudHeavy = computeSinkholeStats([
    ctrl.handleListRooms(), ctrl.handleGetRoom('LAB-SW-101'), ctrl.handleGetRoom('LAB-EE-301'),
    ctrl.handleMyBookings('SE180001'), ctrl.handleIssueCert('SAFETY_OFFICER', 'SE180055', 'HIGH_VOLTAGE'),
  ]);
  assert.equal(crudHeavy.sinkholePct, 80);
  assert.ok(crudHeavy.sinkholePct &gt;= 70, 'Expected sinkhole warning on 80% pass-through traffic');
});</code></pre>

<pre><code class="language-bash">node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</code></pre>
<div class="out">✔ Gate 1: Scanner catches layer-skipping and reverse-dependency rot in samples/by-layer (2.529791ms)
✔ Gate 2: samples/by-feature passes closed-layer ordering and feature encapsulation with 0 violations (1.469791ms)
✔ Gate 3: Closed Business layer blocks revoked student from booking HIGH_VOLTAGE lab (0.648875ms)
✔ Gate 4: Layer of Isolation holds — swapping SQLite for InMemory keeps Business behavior identical (0.482292ms)
✔ Gate 5: Sinkhole detector flags CRUD-heavy 80% pass-through mix and passes domain-rich mix (0.556167ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 95.507875</div>

<h4>Demo 4 — Java 21 Boundary Auditor, Real <code>javac</code> Package-Private Proof &amp; Spring Boot ArchUnit (<code>04-JavaLayerBoundaryChecker.java</code>)</h4>
<p>If you also write Java / Spring Boot, Package by Feature gives you a superpower that TypeScript lacks natively: <strong>Java’s package-private (default) visibility</strong>. When you omit the <code>public</code> keyword on <code>CertificationRepo</code> inside package <code>com.labflow.certifications</code>, <em>only</em> classes inside <code>com.labflow.certifications</code> can see it — if <code>com.labflow.bookings.IllegalBookingImport</code> tries to import it, <code>javac</code> refuses to compile. (Remember: package-private enforces <em>cross-feature</em> encapsulation; stopping intra-feature layer skipping inside the same package still requires ArchUnit below or sub-packages like <code>web/domain/persistence</code>.) Our pure JDK 21 script both audits the two TypeScript sample trees and invokes the real JDK 21 compiler (<code>ToolProvider.getSystemJavaCompiler()</code>) on two minimal Java files under <code>samples/java-visibility/</code> to prove the compiler rejection live:</p>

<pre><code class="language-java"><span class="tok-comment">// Core rule switch in chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java</span>
switch (fromLayer + "-&gt;" + toLayer) {
    case "Presentation-&gt;Persistence" -&gt;
            violations.add(new Violation("LAYER_SKIP", relFrom, relTo));
    case "Persistence-&gt;Presentation", "Persistence-&gt;Business", "Business-&gt;Presentation" -&gt;
            violations.add(new Violation("REVERSE_DEPENDENCY", relFrom, relTo));
    default -&gt; {
        if (!fromFeature.isEmpty() &amp;&amp; !toFeature.isEmpty()
                &amp;&amp; !fromFeature.equals(toFeature) &amp;&amp; !"Facade".equals(toLayer)) {
            violations.add(new Violation("CROSS_FEATURE_INTERNAL_LEAK", relFrom, relTo));
        }
    }
}</code></pre>

<pre><code class="language-bash">java chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java</code></pre>
<div class="out">=== Java 21 Layer &amp; Feature Boundary Auditor ===
[samples/by-layer] files=10 imports=10 verdict=FAIL (2 violations)
  - [LAYER_SKIP] controllers/booking.controller.ts -&gt; repositories/certification.repo.ts
  - [REVERSE_DEPENDENCY] repositories/booking.repo.ts -&gt; controllers/booking.controller.ts
[samples/by-feature] files=13 imports=15 verdict=PASS (0 violations)

=== Real javac Package-Private Visibility Check (JDK 21) ===
Compiled: false (expected false: cross-package import blocked by javac)
  chay/swarch-3-1-layered/samples/java-visibility/com/labflow/bookings/IllegalBookingImport.java:3: error: com.labflow.certifications.CertificationRepo is not public in com.labflow.certifications; cannot be accessed from outside package
  chay/swarch-3-1-layered/samples/java-visibility/com/labflow/bookings/IllegalBookingImport.java:7: error: com.labflow.certifications.CertificationRepo is not public in com.labflow.certifications; cannot be accessed from outside package</div>

<p><strong>Spring Boot counterpart with ArchUnit (illustrative, not executed in this lesson):</strong> Inside a real Spring Boot + Maven/Gradle repository, you pair package-private repositories (blocking cross-feature leaks) with ArchUnit’s <code>Architectures.layeredArchitecture()</code> rule in JUnit 5 to also block <em>intra-feature</em> layer skipping (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>). Pay close attention to <code>definedBy(...)</code>: passing strings like <code>definedBy("..controller..")</code> matches <em>package identifiers</em> (which works for a package-by-layer tree). To enforce closed layers on a <strong>package-by-feature</strong> tree matching ADR-0019 (where <code>BookingController</code>, <code>BookingService</code>, and <code>BookingRepository</code> share package <code>com.labflow.bookings</code>), pass a <code>DescribedPredicate&lt;JavaClass&gt;</code> combining <code>resideInAnyPackage(...)</code> with <code>simpleNameEndingWith(...)</code>. <em>(This snippet is illustrative and NOT executed here — it requires a Maven/Gradle Spring Boot project with <code>com.tngtech.archunit:archunit-junit5</code>; equivalent boundary enforcement already ran in Demos 2, 3, and 4 above.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + ArchUnit test (NOT executed here — requires Maven/Gradle + archunit-junit5)</span>
<span class="tok-comment">// Uses DescribedPredicate&lt;JavaClass&gt; so the rule works on both by-layer packages and ADR-0019 by-feature packages.</span>
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAnyPackage;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.simpleNameEndingWith;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

@AnalyzeClasses(packages = "com.labflow")
class LayeredBoundaryArchTest {

    @ArchTest
    static final ArchRule closedLayersMustBeRespected = layeredArchitecture()
            .consideringAllDependencies()
            .layer("Presentation").definedBy(
                    resideInAnyPackage("..controller..").or(simpleNameEndingWith("Controller")))
            .layer("Business").definedBy(
                    resideInAnyPackage("..service..").or(simpleNameEndingWith("Service")))
            .layer("Shared").definedBy("..shared..")
            .layer("Persistence").definedBy(
                    resideInAnyPackage("..repository..").or(simpleNameEndingWith("Repository")))
            .whereLayer("Presentation").mayNotBeAccessedByAnyLayer()
            .whereLayer("Business").mayOnlyBeAccessedByLayers("Presentation")
            .whereLayer("Persistence").mayOnlyBeAccessedByLayers("Business")
            // Shared is OPEN: Presentation or Business may access it without forcing Persistence through it
            .whereLayer("Shared").mayOnlyBeAccessedByLayers("Presentation", "Business");
}</code></pre>

<h3>6. Trade-offs: when layered works, when NOT to use it — and ADR-0019</h3>
<p>Remember <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Lesson 1.4</a>: every architecture style is a bundle of trade-offs, never a universal "best". Use this honest scorecard before defending your choice to a capstone committee or tech lead:</p>

<table>
<thead>
  <tr>
    <th>Criterion</th>
    <th>What You Gain (Layered Monolith)</th>
    <th>What You Pay (Trade-off Cost)</th>
    <th>LabFlow AI / Real Context</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Simplicity &amp; Cost</strong></td>
    <td>One repo, one build, one process, one DB transaction; zero network serialization between layers.</td>
    <td>Limited ability to choose different languages/runtimes per feature inside the same process.</td>
    <td>Ideal for a 4-student SWP391/SEP490 team and a single 6 GB RAM VPS.</td>
  </tr>
  <tr>
    <td><strong>Testability &amp; Isolation</strong></td>
    <td>Closed layers let you swap Persistence (SQLite &harr; In-Memory) and test Business rules in milliseconds.</td>
    <td>If layers turn into sinkholes (80% pass-through CRUD), you write extra wrapper code for low return.</td>
    <td><code>03-layered-fitness-functions.test.ts</code> ran all 5 gates in ~95.5 ms on the authoring machine (including Node startup; actual duration varies by machine, typically a few hundred milliseconds).</td>
  </tr>
  <tr>
    <td><strong>Deployability &amp; Fault Tolerance</strong></td>
    <td>Simple single-container swap (build &rarr; push &rarr; swap &rarr; smoke-test).</td>
    <td><strong>High blast radius:</strong> one memory leak, uncaught crash, or bad Prisma binary (like cuongthai.com’s 18/08/2026 502 outage) takes down every feature at once.</td>
    <td>Acceptable while one small team ships daily; hurts when multiple squads deploy independently.</td>
  </tr>
  <tr>
    <td><strong>Scalability &amp; Elasticity</strong></td>
    <td>Can scale vertically (bigger VPS) or horizontally (multiple stateless app replicas behind nginx).</td>
    <td>Cannot scale only the hot IoT telemetry or AI worker independently from room bookings without splitting a worker process.</td>
    <td>Fine for Phase 1 bookings/certifications; revisit if bursty workloads dominate (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>).</td>
  </tr>
</tbody>
</table>

<p><strong>When layered works well:</strong> Small-to-medium apps, MVPs with tight deadlines, solo/small teams (1–8 engineers), clear CRUD + moderate domain logic, and teams with junior/mixed experience who already know Controller &rarr; Service &rarr; Repository.</p>
<p><strong>When NOT to use a pure technical-layered monolith:</strong> Multiple independent squads deploying on conflicting schedules; heavy domain complexity requiring strict decoupled modules (use <strong>Modular Monolith</strong> in <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a> + <strong>Hexagonal/DDD</strong> in Chapters 5–7); workloads requiring drastically different scaling or fault isolation (e.g., bursty video transcoding or high-frequency IoT streams beside transactional bookings &rarr; Chapter 4).</p>

<p>Following our MADR 4.0 ledger from <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Lesson 2.3</a> (continuing directly after <code>ADR-0018</code> from Lab 2.6), here is the formal decision record for LabFlow AI’s Phase 1 internal structure:</p>

<pre><code class="language-text"><span class="tok-comment"># docs/adr/20261206-adr-0019-closed-layered-package-by-feature.md</span>
---
id: ADR-0019
status: accepted
date: 2026-12-06
deciders: "@cuong-arch, @minh-backend, @lan-ops"
---

# ADR-0019: Adopt Closed-Layer Architecture with Package-by-Feature Layout for LabFlow AI Phase 1

## Context and Problem Statement
LabFlow AI Phase 1 is built by a 4-student team and deployed on a single 6 GB RAM VPS
alongside PostgreSQL and Redis. Classic package-by-layer folders (controllers/services/repositories)
already showed layer-skipping and reverse-dependency rot during early prototyping, yet splitting
into microservices right now would add unacceptable operational and RAM overhead.

## Decision Drivers
- Keep deployment simple (one backend container + one database) for a small team on one VPS.
- Prevent authorization bypasses and persistence leaks across bookings, certifications, and rooms.
- Keep internal structure ready to evolve into a Modular Monolith (Lesson 3.2) without a rewrite.

## Considered Options
- Option 1: Closed-layer monolith organized by Package-by-Feature (features/&lt;domain&gt;/ with
  public index.ts facade / Java package-private repos) + automated CI fitness tests.
- Option 2: Classic Package-by-Layer (controllers/, services/, repositories/) without automated checks.
- Option 3: Split immediately into separate Booking, Certification, and Room microservices.

## Decision Outcome
Chosen option: **Option 1**. Every write path MUST traverse closed Presentation -&gt; Business -&gt;
Persistence layers; Shared Services (audit, AI model gateway) stays an explicit Open Layer.
Cross-feature calls MUST enter through features/&lt;name&gt;/index.ts only.

### Consequences
- Good, because feature changes touch 1 folder instead of 3, public surface shrinks from 10 to 4
  files, and CI blocks layer skips and reverse imports before merge.
- Good, because persistence stays swappable (node:sqlite / PostgreSQL / InMemory) for fast tests.
- Bad, because thin read-only CRUD routes still pay small mapping boilerplate unless explicitly
  routed through a read-only query helper; all features still share one process blast radius.
- Revisit trigger: Migrate to strict Modular Monolith with in-process domain events (Lesson 3.2)
  when feature count exceeds 6 or team splits into 2+ squads; extract an independent worker/service
  (Chapter 4) if IoT/AI load exceeds 50% of VPS CPU or memory.

### Confirmation
Verified automatically on every PR via &#96;node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts&#96;
(5/5 gates green) and &#96;java chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java&#96; (0 violations
on &#96;samples/by-feature&#96;).</code></pre>

<h3>7. How companies do it in practice</h3>
<ul>
  <li><strong>On OJT at FPT Software or outsourcing firms:</strong> Many enterprise Java/Spring Boot and Node/Express codebases you inherit will already be organized <strong>Package by Layer</strong> (<code>controller/</code>, <code>service/</code>, <code>repository/</code>, <code>dto/</code>). Follow the golden rule of legacy maintenance (<a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Legacy Code 2.1</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-5-6-lab">Lab 5.6</a>): <em>do not secretly reorganize 300 existing files in a feature PR</em>. Instead, respect existing boundaries, never add a Presentation &rarr; Repository shortcut, propose Package-by-Feature for greenfield modules via a short RFC/ADR, and suggest adding one ArchUnit or ESLint boundary test to stop further rot.</li>
  <li><strong>At product engineering companies:</strong> Teams use tools like <strong>ESLint <code>eslint-plugin-boundaries</code></strong> or <strong>Dependency Cruiser</strong> in TypeScript/Node, and <strong>ArchUnit</strong> or <strong>Spring Modulith</strong> in Spring Boot, to turn layer rules into automated CI gates. As Shopify documented in <em>Deconstructing the Monolith</em> (2019), instead of splitting their Rails monolith into microservices, they reorganized it into domain-based components inside the monolith to maximize developer productivity.</li>
  <li><strong>In SWP391 / SEP490 university capstones:</strong> Starting with a clean closed-layer Package-by-Feature monolith lets a 4–5 student team ship working features in Week 2 without drowning in Docker/Kafka networking bugs — while showing a sharp architectural maturity when you demo your automated layer fitness test and ADR-0019 to the grading panel!</li>
  <li><strong>Looking ahead in Chapter 3:</strong> In <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2 (Modular Monolith)</a>, we take Package-by-Feature one major step further by adding strict data ownership and in-process domain events between modules; <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Lesson 3.3</a> covers Microkernel/Plug-in; <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Lesson 3.4</a> covers Pipeline; and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> combines them into Milestone 3.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT — "Why shouldn’t an Express controller (or Spring <code>@RestController</code>) query Prisma / a Repository directly?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Because the Business layer is a <strong>closed layer</strong> that protects both <strong>layer of isolation</strong> and <strong>domain invariants</strong>. If a controller talks straight to Persistence, business rules like safety-clearance revocation, quotas, and audit logging get duplicated or skipped (causing security bugs), and any database schema refactor immediately breaks HTTP controllers.</li>
      <li><em>Follow-up "why" question:</em> "Then when IS it okay for a request to skip a layer?" &rarr; Only when a layer is explicitly designed as an <strong>open layer</strong> (such as a cross-cutting Shared Services/Audit layer that read-only routes do not need), or a deliberate read-only query path that never mutates state.</li>
      <li><em>Common mistake:</em> Saying "because teachers taught 3-tier architecture" without mentioning isolation, invariant enforcement, or testability.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 years — "What is the Architecture Sinkhole anti-pattern, and how do you handle it in a CRUD-heavy backend?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> A sinkhole happens when requests pass through closed layers that perform zero real business logic — just forwarding calls and re-wrapping data. Using Richards &amp; Ford’s 80/20 heuristic as a warning sign, I first check whether business rules accidentally leaked into controllers or SQL. If the app really is mostly read-heavy CRUD, I keep state-changing writes strictly closed through Business while allowing lightweight read projections (or avoiding unnecessary extra abstraction layers on a tiny CRUD app).</li>
      <li><em>Follow-up "why" question:</em> "Why not just delete the Business layer completely on a CRUD app?" &rarr; Because even CRUD apps grow write invariants (permissions, quotas, audit trails); keeping write paths behind Business costs little and prevents costly refactors later.</li>
      <li><em>Common mistake:</em> Claiming "any pass-through method is forbidden" (having ~20% simple read pass-throughs is normal) or conversely making every layer open.</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 years — "Do you prefer Package by Layer or Package by Feature in Node.js and Spring Boot, and why?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> I prefer <strong>Package by Feature</strong> (domain partitioning) with closed layers <em>inside</em> each feature folder. Modifying one feature touches 1 folder instead of 3–5, reduces Git merge conflicts, makes the domain immediately readable, and unlocks real encapsulation: in Java, repositories can stay <strong>package-private</strong> so <code>javac</code> blocks <em>cross-feature</em> imports (while ArchUnit in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a> or <code>web/domain/persistence</code> sub-packages still guard against intra-feature layer skipping); in TypeScript, each feature exposes one <code>index.ts</code> facade guarded by a CI fitness test.</li>
      <li><em>Follow-up "why" question:</em> "What still goes wrong in Package by Feature if you are not careful?" &rarr; Cross-feature internal leaks (Feature A importing Feature B’s internal repository or querying Feature B’s tables directly) and circular dependencies between features.</li>
      <li><em>Common mistake:</em> Thinking Package by Feature means throwing away Presentation/Business/Persistence separation inside the feature folder.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "Our layered monolith has grown to 150,000 lines and deployments feel scary. Should we rewrite it into microservices?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Not as step one. First diagnose <em>why</em> deployments feel scary: is it tangled internal coupling, missing automated tests, or genuine need for independent scaling/deployment across multiple teams? If the pain is tangled code, splitting across a network turns a monolith into a distributed monolith. I would first freeze layer/cross-domain violations with CI fitness functions, migrate hot areas toward Package-by-Feature / Modular Monolith (as Shopify did in <em>Deconstructing the Monolith</em>), and only extract a separate service when a clear scaling, fault-isolation, or team-autonomy trigger justifies distributed-systems overhead.</li>
      <li><em>Follow-up "why" question:</em> "What concrete metric or trigger would convince you to finally extract one service?" &rarr; Independent scaling profile (e.g., CPU-heavy AI/telemetry bursts starving transactional bookings), blast-radius isolation requirements, or multiple squads blocking each other’s release trains.</li>
      <li><em>Common mistake:</em> Answering either "always split to microservices" (resume-driven architecture) or "never leave a monolith" without naming concrete revisit triggers.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-3-1-layered/01-closed-vs-open-layers-and-sinkhole.ts</code> and <code>node chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</code> to see the live hop traces, the 80% sinkhole warning, the <code>SE180099</code> shortcut breach, and the 2 violations in <code>samples/by-layer/</code> vs 0 violations in <code>samples/by-feature/</code>.</li>
  <li>Intentionally break encapsulation in <code>chay/swarch-3-1-layered/samples/by-feature/features/bookings/booking.service.ts</code>: temporarily replace <code>import { hasActiveClearance } from '../certifications/index.ts';</code> with a direct internal import <code>import { findCertificationByStudent } from '../certifications/certification.repo.ts';</code>. Run <code>node chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</code> and <code>node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</code> to watch <code>CROSS_FEATURE_INTERNAL_LEAK</code> immediately turn Gate 2 RED!</li>
  <li>Revert <code>booking.service.ts</code> back to importing <code>../certifications/index.ts</code>. Then inspect the two bugs in <code>chay/swarch-3-1-layered/samples/by-layer/controllers/booking.controller.ts</code> and <code>samples/by-layer/repositories/booking.repo.ts</code>: explain in 2 sentences how you would fix both without breaking <code>booking.service.ts</code>.</li>
  <li>Run <code>node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</code> and <code>java chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java</code> to verify all 5 fitness gates and the Java 21 auditor return cleanly.</li>
</ol>
<p><strong>Done when:</strong> You observed Gate 2 fail with <code>CROSS_FEATURE_INTERNAL_LEAK</code> during your intentional break, restored <code>booking.service.ts</code>, and confirmed <code>03-layered-fitness-functions.test.ts</code> reports <code>pass 5 / fail 0</code> while Demo 4 reports <code>[samples/by-feature] ... verdict=PASS (0 violations)</code> and <code>Compiled: false</code> with the real <code>javac</code> package-private error.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Closed Layer</span><span class="v">A layer every request from above must pass through; skipping it is forbidden so isolation and business invariants stay intact.</span></div>
  <div class="kv"><span class="k">Open Layer</span><span class="v">An optional layer (typically cross-cutting Shared Services) that callers may use when needed or bypass without violating architecture rules.</span></div>
  <div class="kv"><span class="k">Layers of Isolation</span><span class="v">The property that internal changes inside one closed layer (e.g., swapping SQLite for PostgreSQL) do not break layers above it.</span></div>
  <div class="kv"><span class="k">Architecture Sinkhole</span><span class="v">An anti-pattern where requests flow through multiple closed layers doing zero domain logic — adding boilerplate and indirection with no isolation payoff.</span></div>
  <div class="kv"><span class="k">Technical Partitioning (Package by Layer)</span><span class="v">Grouping source files by technical role (<code>controllers/</code>, <code>services/</code>, <code>repositories/</code>), scattering every business feature across multiple folders.</span></div>
  <div class="kv"><span class="k">Domain Partitioning (Package by Feature)</span><span class="v">Grouping files by business capability (<code>features/bookings/</code>) with closed layers inside each folder and one public facade (or Java package-private internals).</span></div>
  <div class="kv"><span class="k">Fitness Function</span><span class="v">An automated architectural check (e.g., <code>node:test</code> import scanner or ArchUnit rule) run in CI that fails the build whenever a boundary rots.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Layered monolith is a strong default, not an insult:</strong> For small teams, tight budgets, and a single VPS (like early LabFlow AI and <code>cuongthai.com</code>), one deployable layered app beats premature microservices in speed and simplicity.</li>
  <li><strong>Closed vs Open layers define real boundaries:</strong> Keep Presentation &rarr; Business &rarr; Persistence <strong>closed</strong> to preserve layers of isolation and prevent authorization bypasses; mark cross-cutting Shared Services (audit, AI gateway) as explicitly <strong>open</strong>.</li>
  <li><strong>Watch out for the Sinkhole Anti-Pattern:</strong> Measure how many routes actually run domain logic in Business; if ~80% are pure pass-throughs, check for leaked logic in controllers/SQL or separate thin read queries deliberately without opening write paths.</li>
  <li><strong>Layered systems rot in four predictable ways:</strong> Layer skipping, reverse dependencies, fat controllers / anemic services, and cross-domain shared-table spaghetti — and layer skipping directly creates security bugs (bypassed revocation checks, leaked internal columns).</li>
  <li><strong>Prefer Package by Feature over Package by Layer as codebases grow:</strong> Grouping by domain keeps cohesion high (1 folder per feature change), cuts public surface, enables Java package-private encapsulation, and sets up the bridge to Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>).</li>
  <li><strong>Enforce boundaries in CI, never by hope alone:</strong> Automated import scanners (<code>node:test</code>) and ArchUnit rules turn architectural rules into fast, objective PR gates.</li>
</ul>

<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Real-world engineering story of organizing a huge layered monolith into domain-partitioned components instead of rushing blindly to microservices.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit Official Documentation</span><span class="lc-sub">Java unit-test library for enforcing closed layers, package-by-feature boundaries, and dependency rules automatically in Spring Boot CI.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Project</span><span class="lc-sub">Spring’s official toolkit for structuring and verifying package-by-feature modules inside a single Spring Boot application (next up in Lesson 3.2).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Cloud &amp; App Patterns</span><span class="lc-sub">Official reference catalog comparing monolithic, layered, CQRS, and distributed architectural patterns with honest trade-offs.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">iSAQB CPSA-F Curriculum</span><span class="lc-sub">Official Software Architecture Foundation syllabus covering architectural styles, layering, coupling/cohesion, and modularization.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs (node:sqlite, node:test, node:fs)</span><span class="lc-sub">Built-in Node.js modules used in this lesson’s four zero-dependency layered architecture and fitness-function demos.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Các phong cách kiến trúc nguyên khối</span>
<h2>Kiến trúc phân tầng chưa hề lỗi thời — hiểu vì sao nó chạy ổn, nhận ra cách nó mục ruỗng và khoá ranh giới bằng code</h2>
<p class="lead">Gần như mọi ứng dụng backend bạn dựng ở trường, trên VPS riêng hay trong tuần đầu đi OJT đều bắt đầu bằng một <strong>nguyên khối phân tầng</strong> (<em>layered monolith</em> — một khối triển khai duy nhất chia thành các lớp chồng lên nhau): tầng Trình diễn (<em>Presentation</em>: controller/route) ở trên, tầng Nghiệp vụ (<em>Business</em>: service) ở giữa, tầng Lưu trữ (<em>Persistence</em>: repository/Prisma/JPA) ở dưới. Thế nhưng hai năm sau, rất nhiều dự án kiểu đó âm thầm mục ruỗng thành mớ mì rối: sửa một cột dữ liệu là ba màn hình chẳng liên quan cùng vỡ. Bài này vượt qua sơ đồ sách giáo khoa để giúp bạn nắm chắc <strong>tầng đóng và tầng mở</strong> (<em>closed vs open layers</em>), <strong>tầng cô lập</strong> (<em>layers of isolation</em>), <strong>phản mẫu hố sụt kiến trúc</strong> (<em>architecture sinkhole anti-pattern</em>), bốn kiểu mục ruỗng của hệ phân tầng, vì sao <strong>package theo tính năng</strong> thắng <strong>package theo tầng</strong> khi repo lớn lên, và cách ép mọi ranh giới chạy tự động bằng Node.js/TypeScript lẫn Java 21.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Các kiểu kiến trúc</a> (cùng các chương 12–15 giáo trình Gomaa về thiết kế hệ con, kiến trúc hướng đối tượng và client/server), <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js 18.1 — Các tầng, và 28 file đã bỏ qua một tầng</a>, <a href="/courses/nestjs/learn?lessonSlug=nst-5-4-cau-truc">NestJS 5.4 — Cấu trúc dự án lớn lên được</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Đọc code cũ 2.1 — Hình dáng repo</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-4">Spring Boot Mốc 4 — Để Spring nối dây</a>: định nghĩa cơ bản mô hình 3 tầng và cách tách controller/service/repository. Ta không giảng lại cách viết route Express hay tiêm dependency — thay vào đó, bài này đi sâu vào <strong>ngữ nghĩa tầng đóng/mở, đo định lượng phản mẫu hố sụt, cơ chế mục ruỗng, chia thư mục theo kỹ thuật vs theo miền, lỗ hổng bảo mật khi nhảy cóc tầng, và viết fitness function kiểm ranh giới chạy thật</strong>.</p></div>

<h3>1. Vì sao hầu hết hệ nguyên khối bắt đầu bằng phân tầng — và "Tầng đóng vs Tầng mở" thật sự nghĩa là gì</h3>
<p>Trước khi bước sang kiến trúc phân tán microservices (Chương 4) hay kiến trúc lục giác Hexagonal (Chương 5), mọi kiến trúc sư phần mềm đều phải làm chủ <strong>kiến trúc nguyên khối</strong> (<em>monolith</em> — toàn bộ ứng dụng đóng gói thành một đơn vị triển khai chạy trong một tiến trình). Chương 3 đi qua bốn cách tổ chức <em>bên trong</em> cùng một đơn vị triển khai: <strong>Phân tầng</strong> (bài này), <strong>Modular Monolith</strong> (nguyên khối theo module — <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>), <strong>Microkernel / Plug-in</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Bài 3.3</a>), và <strong>Pipeline</strong> (đường ống — <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Bài 3.4</a>). Kiến trúc phân tầng là điểm xuất phát mặc định của cả Express/TypeScript lẫn Spring Boot vì nó khớp tự nhiên với thói quen tách việc đọc HTTP, xử lý luật nghiệp vụ và truy vấn SQL — mà gần như không tốn công cài đặt hạ tầng.</p>

<p>Hãy tưởng tượng một <strong>nhà ga sân bay quốc tế</strong>. Muốn lên máy bay, bạn bắt buộc phải đi qua <strong>quầy làm thủ tục</strong> rồi qua <strong>cổng soi chiếu an ninh</strong> — bạn tuyệt đối không được đi thẳng từ vỉa hè ra đường băng. Những trạm bắt buộc phải đi qua đó chính là <strong>tầng đóng</strong> (<em>closed layer</em>). Thế nhưng nằm giữa cổng an ninh và cửa lên máy bay lại có <strong>quán cà phê miễn thuế và quầy đổi tiền</strong>. Hành khách nào cần cà phê hay đổi ngoại tệ thì ghé vào; ai không cần thì cứ đi thẳng qua để tới cửa lên máy bay. Khu tiện ích tuỳ chọn đó chính là <strong>tầng mở</strong> (<em>open layer</em>).</p>

<p>Trong cuốn <em>Fundamentals of Software Architecture</em> (Richards &amp; Ford, 2020), mỗi tầng của kiến trúc phân tầng được phân loại rạch ròi là <strong>đóng</strong> hay <strong>mở</strong>:</p>
<ul>
  <li><strong>Tầng đóng (Closed Layer):</strong> Mọi yêu cầu đi từ tầng trên <em>bắt buộc</em> phải đi qua tầng này mới tới được tầng dưới; cấm nhảy cóc. Tầng đóng tạo ra <strong>tầng cô lập</strong> (<em>layers of isolation</em> — thay đổi bên trong một tầng không làm gãy các tầng phía trên): nếu bạn đổi tầng Lưu trữ (ví dụ từ truy vấn <code>node:sqlite</code> sang Prisma + PostgreSQL hoặc sang bộ nhớ giả để chạy unit test), tầng Nghiệp vụ và tầng Trình diễn vẫn chạy nguyên vẹn vì chúng chỉ phụ thuộc vào hợp đồng của tầng nằm ngay sát dưới mình.</li>
  <li><strong>Tầng mở (Open Layer):</strong> Yêu cầu <em>được phép</em> đi vòng qua tầng này để gọi thẳng xuống tầng dưới. Kiến trúc sư thường đánh dấu tầng <strong>Dịch vụ dùng chung</strong> (<em>Shared Services</em> — các tiện ích cắt ngang như ghi nhật ký kiểm toán <em>audit log</em>, định dạng ngày giờ, hay cổng gọi model AI) là tầng mở: tầng Nghiệp vụ gọi vào nó khi cần ghi vết, còn các truy vấn đọc đơn giản có thể bỏ qua nó gọn gàng mà không phải luồn qua một lớp thừa.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Presentation<br>Tầng Trình diễn · ĐÓNG</span><span class="lz-v">Route Express / Spring <code>@RestController</code>. Đọc tham số HTTP, kiểm tra khuôn dạng đầu vào, đổi kết quả nghiệp vụ sang mã HTTP và DTO phản hồi. Tuyệt đối không viết SQL hay gọi thẳng repository.</span></div>
  <div class="lz-layer"><span class="lz-k">Business<br>Tầng Nghiệp vụ · ĐÓNG</span><span class="lz-v">Các service miền (vd <code>LabBusinessService</code>). Giữ bất biến nghiệp vụ: chứng chỉ an toàn <code>HIGH_VOLTAGE</code> đang còn hiệu lực (chưa bị thu hồi), hạn mức đặt phòng/ngày, quyền người cấp chứng chỉ. Gọi Persistence và tuỳ chọn gọi Shared Services.</span></div>
  <div class="lz-layer"><span class="lz-k">Shared Services<br>Dịch vụ chung · MỞ</span><span class="lz-v">Tiện ích cắt ngang (vd <code>SharedAuditService</code>, xuất PDF/CSV, cổng AI). Tầng Nghiệp vụ gọi khi thao tác cần ghi kiểm toán; các luồng đọc đơn giản được đi thẳng bỏ qua.</span></div>
  <div class="lz-layer"><span class="lz-k">Persistence<br>Tầng Lưu trữ · ĐÓNG</span><span class="lz-v">Repository / DAO (<code>SqliteLabPersistence</code>, Prisma repository, Spring Data JPA). Dịch lời gọi miền thành SQL và che giấu cấu trúc bảng khỏi tầng Nghiệp vụ và Trình diễn.</span></div>
  <div class="lz-layer"><span class="lz-k">Database<br>Cơ sở dữ liệu</span><span class="lz-v">PostgreSQL (production) hoặc <code>node:sqlite</code> / bộ nhớ RAM (demo cục bộ và test chạy nhanh).</span></div>
</div>

<p><strong>Nếu… một đồng đội đục một đường tắt "hotfix gấp" từ Presentation gọi thẳng xuống Persistence thì sao?</strong> Hãy đặt tình huống 11 giờ đêm trước buổi demo LabFlow AI. Một bạn thêm gấp endpoint <code>POST /api/bookings/fast-shortcut</code> rồi import thẳng <code>certificationRepo</code> ngay trong HTTP controller cho "đỡ mất 10 phút". Hai hậu quả lập tức nổ ra:</p>
<ol>
  <li><strong>Tầng cô lập sụp đổ:</strong> Sprint sau, khi bạn đổi cấu trúc bảng <code>certifications</code> hoặc chuyển từ SQLite sang PostgreSQL, tầng controller HTTP cũng vỡ theo vì nó đã dính thẳng vào chi tiết lưu trữ.</li>
  <li><strong>Luật nghiệp vụ âm thầm bốc hơi:</strong> Ở Demo 1 bên dưới, bạn sẽ tận mắt thấy đúng đường tắt đó chỉ kiểm tra xem dòng chứng chỉ có <em>tồn tại</em> hay không mà quên kiểm <code>revoked === 0</code> — thế là sinh viên đã bị thu hồi giấy phép an toàn vẫn đặt trót lọt phòng thí nghiệm Điện áp cao!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mở toang mọi tầng cho "đỡ phải viết code bọc".</strong> Nhiều đội thấy phiền khi phải truyền tham số qua từng tầng nên ngầm cho phép controller gọi thẳng repository mỗi khi tiện tay. Một khi tầng Business bị mở mặc định, không ai còn biết luật kiểm tra quyền, hạn mức hay trạng thái nằm ở đâu nữa: một nửa nằm trong route Express, một phần tư nằm trong service, một phần tư ẩn trong câu SQL. Repo nhìn ngoài vẫn có thư mục <code>controllers/</code> và <code>services/</code> nên <em>trông giống</em> phân tầng — nhưng bên trong đã biến thành <strong>Big Ball of Mud</strong> (cục bùn rối rắm).</p></div>

<p><strong>Vì sao tầng cô lập hoạt động được — và điểm yếu cốt lõi của phân tầng truyền thống:</strong> Trong Demo 1 ở mục 5, ta tráo gọn <code>SqliteLabPersistence</code> sang <code>InMemoryLabPersistence</code> mà không sửa một dòng nào trong <code>LabBusinessService</code> được là vì tầng Business chỉ phụ thuộc vào hợp đồng trừu tượng (interface <code>LabPersistence</code>) thay vì dính chặt vào lớp cài đặt SQLite cụ thể — lý tưởng nhất là hợp đồng đó do chính tầng Business sở hữu. Tuy nhiên, cần nhìn thẳng vào <strong>điểm yếu gốc rễ của kiến trúc phân tầng chuẩn</strong>: chiều phụ thuộc vẫn đi một chiều từ trên xuống dưới (Presentation &rarr; Business &rarr; Persistence &rarr; Database), khiến hệ thống dễ trở thành <em>xoay quanh cơ sở dữ liệu</em> (mô hình nghiệp vụ bị ép theo cấu trúc bảng và ORM). Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Bài 5.1 (Hexagonal / Ports &amp; Adapters)</a>, ta dùng nguyên lý đảo ngược phụ thuộc (DIP) để <em>đảo chiều mũi tên đó</em>: tầng Persistence mới là bên phụ thuộc ngược vào lõi nghiệp vụ.</p>

<h3>2. Phản mẫu Hố sụt Kiến trúc (Architecture Sinkhole) — khi các tầng chỉ thêm thủ tục mà không tạo giá trị</h3>
<p>Nếu tầng đóng bảo vệ tốt như vậy, tại sao nhiều kiến trúc sư kỳ cựu lại hay phàn nàn về hệ phân tầng cứng nhắc? Hãy liên tưởng một phòng hành chính ở trường: bạn chỉ muốn xin in danh sách phòng học mà phải đi qua bốn bàn ký liên tiếp — Bàn 1 nhận tờ đơn rồi chuyển Bàn 2; Bàn 2 chẳng đọc chữ nào, đóng dấu "Đã tiếp nhận" rồi đưa Bàn 3; Bàn 3 cũng đóng dấu "Chuyển tiếp" rồi đưa Bàn 4 in danh sách. Bàn 2 và Bàn 3 chỉ tạo thêm <strong>chờ đợi, giấy tờ và không ra bất kỳ quyết định nào</strong>.</p>

<p>Richards &amp; Ford (2020) đặt tên hiện tượng này là <strong>Architecture Sinkhole Anti-Pattern</strong> (phản mẫu Hố sụt Kiến trúc): request rơi thẳng tuột qua nhiều tầng đóng liên tiếp mà các tầng trung gian <em>không làm bất kỳ nghiệp vụ, kiểm tra điều kiện hay điều phối nào</em> — chúng chỉ bóc tham số, gọi thẳng hàm tầng dưới, rồi trả nguyên kết quả lên trên.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Luồng Hố sụt</span><span class="lz-t">GET /api/rooms/LAB-EE-301</span><span class="lz-d"><code>Controller</code> &rarr; <code>BusinessService</code> (không có luật nào, chỉ chuyển tiếp!) &rarr; <code>Persistence</code> &rarr; DB. Bạn trả giá bằng thêm tệp, code bọc và gián tiếp mà chẳng thêm giá trị nghiệp vụ.</span></div>
  <div class="lz-step"><span class="lz-k">Luồng Giàu nghiệp vụ</span><span class="lz-t">POST /api/bookings</span><span class="lz-d"><code>Controller</code> &rarr; <code>BusinessService</code> (kiểm hạng phòng, chứng chỉ chưa bị thu hồi, hạn mức &le; 2 lượt/ngày) &rarr; <code>Persistence</code> + <code>SharedAudit (MỞ)</code>. Từng tầng đóng đều đáng đồng tiền bát gạo.</span></div>
  <div class="lz-step"><span class="lz-k">Chẩn đoán</span><span class="lz-t">Đo tỉ lệ hố sụt</span><span class="lz-d">Richards &amp; Ford nêu <strong>quy tắc kinh nghiệm 80/20</strong>: có một phần nhỏ request đọc chỉ chuyển tiếp (khoảng 20%) là hoàn toàn bình thường; nếu tầm 80% request rơi tuột qua tầng Business không làm gì, hệ thống đã dính hố sụt.</span></div>
  <div class="lz-step"><span class="lz-k">Cách gỡ thực dụng</span><span class="lz-t">Chọn giải pháp có ý thức</span><span class="lz-d">Trước tiên soi xem nghiệp vụ có bị rò sang controller hay SQL không. Nếu app thật sự thuần đọc CRUD, hãy giữ tầng gọn hoặc mở một lối đọc chỉ-xem có kiểm soát (mở đường cho CQRS ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</span></div>
</div>

<p>Cần hiểu đúng <strong>quy tắc 80/20</strong> của Richards &amp; Ford: đây là <em>kinh nghiệm chẩn đoán thực hành</em> trong sách, không phải hằng số toán học cứng nhắc. Bài học kỹ sư thật sự là hãy <strong>đo đạc</strong> xem bao nhiêu endpoint trong codebase của mình thật sự chạy luật miền ở tầng Business (giống Demo 1 và Demo 3 tự đếm ở dưới) thay vì đoán mò. Lưu ý ngay cả ở endpoint đọc mỏng như <code>GET /api/rooms</code>, việc cắt bỏ cột nội bộ (như <code>internalMaintenanceNote</code>) trước khi trả JSON là <em>chiếu DTO ở rìa</em>, chưa phải nghiệp vụ miền phức tạp — nên nếu gần như mọi route đều chỉ có vậy, đó vẫn là tín hiệu hố sụt.</p>

<p><strong>Nếu… dự án của bạn thật sự có 80% là màn hình đọc danh sách CRUD mỏng và chỉ 20% lệnh ghi phức tạp thì sao?</strong> Đừng bao giờ đập bỏ tầng Business đóng cho luồng ghi! Thay vào đó, hãy khoá chặt <strong>mọi thao tác làm đổi trạng thái</strong> (<code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) đi qua tầng Business đóng để luật bất biến và phân quyền không bao giờ bị bỏ sót; còn với các truy vấn đọc danh sách chỉ-xem, bạn có thể chủ động thiết kế một <strong>Read Query Service</strong> (dịch vụ truy vấn chỉ đọc) gọn nhẹ không bao giờ sửa dữ liệu. Sự tách biệt có chủ đích giữa luồng ghi chặt và luồng đọc mỏng đó chính là hạt giống của <strong>CQRS</strong> mà bạn sẽ dựng sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>.</p>

<h3>3. Kiến trúc phân tầng mục ruỗng ra sao theo thời gian — bốn kiểu hỏng và góc nhìn kẻ xấu</h3>
<p>Không ai sáng thứ Hai thức dậy rồi cố tình viết ra một mớ code rối. Hệ nguyên khối phân tầng mục ruỗng <em>từ từ</em> sau hàng chục PR làm vội khi không có công cụ tự động gác cổng:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhảy cóc tầng (Layer Skipping: Presentation &rarr; Persistence)</div><div class="lz-nsub">Lập trình viên import thẳng <code>prisma</code> hoặc <code>certification.repo.ts</code> ngay trong controller Express để vá lỗi cho nhanh. Luật nghiệp vụ và audit log bị bỏ qua âm thầm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phụ thuộc ngược (Reverse Dependency: Persistence &rarr; Presentation / Business)</div><div class="lz-nsub">Repository import ngược <code>BookingHttpDto</code> từ <code>controllers/booking.controller.ts</code> để lười khai báo kiểu dữ liệu lưu trữ. Đổi một trường JSON HTTP làm vỡ tầng CSDL và sinh vòng lặp import.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Controller béo phì &amp; Service rỗng (Fat Controllers &amp; Anemic Services)</div><div class="lz-nsub">Luật kiểm tra điều kiện, hạn mức và đổi trạng thái dồn hết vào các route Express 400 dòng (hoặc controller Spring), bỏ lại tầng service như cái vỏ rỗng chuyển tiếp (xem thêm mô hình miền thiếu máu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-5-anemic-jpa">Bài 7.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mì rối dùng chung bảng xuyên miền (Cross-Domain Shared-Table Spaghetti)</div><div class="lz-nsub"><code>BookingService</code> chọc thẳng vào bảng <code>certifications</code>, <code>rooms</code>, <code>users</code> qua 4 repository khác nhau. Mọi bảng CSDL thành biến toàn cục; đổi một cột làm gãy các tính năng không liên quan khắp nguyên khối.</div></div></div>
</div>

<div class="note-ct"><p><strong>Bài học thực tế từ cuongthai.com (nguyên khối phân tầng trên một VPS 6 GB RAM):</strong></p>
<ul>
  <li><strong>Vì sao bắt đầu bằng nguyên khối là lựa chọn đúng:</strong> <code>cuongthai.com</code> chạy Cloudflare &rarr; nginx &rarr; Docker Compose trên đúng một VPS 6 GB RAM (frontend Next.js, backend Express + TypeScript, PostgreSQL qua Prisma, Redis, ảnh/video trên Cloudflare R2). Giữ backend là một nguyên khối phân tầng giúp tránh gọi mạng phân tán, tránh deploy nhiều repo và tiết kiệm RAM container khi một mình vận hành.</li>
  <li><strong>Đánh đổi thật #1 — Bán kính nổ của nguyên khối (18/08/2026):</strong> Ảnh Docker backend bị dựng nhầm Dockerfile (nền Alpine/<code>musl</code> đi với engine Prisma bản <code>glibc</code>). Build xanh, đẩy xanh, tráo container xanh — rồi backend khởi động lại vô tận khiến <strong>toàn bộ API chết 502 khoảng bảy phút</strong>. Trong một nguyên khối phân tầng, chỉ một lỗi đóng gói ở tầng Lưu trữ/runtime sẽ kéo sập <em>mọi</em> tính năng nằm chung tiến trình.</li>
  <li><strong>Đánh đổi thật #2 — Gắn chặt route vào một bản build duy nhất (02/07/2026):</strong> Production chạy nhầm bản build cũ/dựng dở chưa gắn route <code>/api/v1/gifs</code> nên trả <code>404</code>. Sau sự cố đó, hệ thống thêm cửa kiểm smoke-test gọi các route GET cốt lõi ngay sau deploy để chặn lỗi tầng trình diễn.</li>
  <li><strong>Điểm sáng của tầng mở dùng chung (Open Shared Layer):</strong> Với tính năng AI, <code>cuongthai.com</code> gom mọi lời gọi LLM qua <em>một</em> cổng dùng chung nơi <strong>model phân theo VIỆC, không theo module</strong> (đổi qua biến môi trường, có chuỗi cổng dự phòng và trần chi phí theo ngày). Đó chính là mẫu <strong>Tầng Dịch vụ chung mở</strong> làm chuẩn: tính năng nào cần AI thì gọi qua cổng, đổi model hay siết trần tiền không phải đi sửa từng module nghiệp vụ.</li>
</ul></div>

<div class="callout danger"><p><strong>Góc kẻ xấu / bảo mật — ba lỗ hổng sinh thẳng từ tầng bị mục ruỗng:</strong></p>
<ol>
  <li><strong>Vượt quy tắc nghiệp vụ/phân quyền (Business-rule bypass) nhờ nhảy cóc tầng:</strong> Khi một controller ở tầng Trình diễn nhảy qua tầng Business đóng để gọi thẳng Repository (như <code>handleBadShortcutBooking</code> ở Demo 1), nó dễ bỏ sót các điều kiện chính sách miền như kiểm <code>revoked === 0</code> và bước ghi nhật ký kiểm toán. Sinh viên đã bị đình chỉ chứng chỉ (<code>SE180099</code>) chỉ cần dò ra route đường tắt là đặt trót lọt phòng <code>HIGH_VOLTAGE</code> nguy hiểm dù giấy phép đã bị thu hồi.</li>
  <li><strong>Lỗi phân quyền theo đối tượng (BOLA — OWASP API1) khi bỏ sót kiểm tra chủ sở hữu:</strong> Ở một kịch bản khác của cùng thói quen đi đường tắt, nếu controller gọi thẳng <code>certificationRepo.findById(req.params.id)</code> mà bỏ qua bước kiểm tra chủ sở hữu sinh viên/tenant ở tầng Business, kẻ xấu chỉ cần đổi mã ID là đọc trộm được hồ sơ chứng chỉ riêng của người khác.</li>
  <li><strong>Rò cột nhạy cảm &amp; Gán hàng loạt (Mass Assignment) qua hố sụt:</strong> Khi service hố sụt trả nguyên bản ghi CSDL từ Persistence ra HTTP JSON (<code>res.json(await prisma.room.findMany())</code>), các cột nội bộ như <code>internalMaintenanceNote</code>, lý do thu hồi chứng chỉ hay hash khoá bị lộ thẳng ra trình duyệt. Ở chiều ngược lại, nhét thẳng <code>req.body</code> vào lệnh <code>update()</code> của ORM cho phép kẻ xấu gửi kèm <code>{"revoked": 0}</code> hoặc <code>{"role": "SAFETY_OFFICER"}</code> để tự leo quyền. Luôn chiếu qua DTO tường minh tại rìa tầng Trình diễn!</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kết luận vội "Phân tầng mục ruỗng &rArr; phải đập đi viết Microservices."</strong> Khi một nguyên khối phân tầng 50.000 dòng trở nên khó sửa, nhiều đội đổ lỗi cho chữ <em>nguyên khối</em> rồi vội tách thành 15 microservices — kết quả là thu về một <strong>distributed monolith</strong> (nguyên khối phân tán) giữ nguyên toàn bộ sự rối rắm cũ cộng thêm độ trễ mạng và lỗi nửa vời. Năm 2019, Shopify công bố bài blog kỹ thuật chính thức <em>Deconstructing the Monolith</em>: thay vì xé tung nguyên khối Rails khổng lồ thành microservices, họ tổ chức lại bên trong nó thành các thành phần theo miền (<strong>modular monolith</strong>). Hãy chữa <em>ranh giới bên trong trước</em> rồi mới tính tới chi phí hệ phân tán (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>).</p></div>

<h3>4. Package theo tầng vs Package theo tính năng — chia theo kỹ thuật vs chia theo miền</h3>
<p>Hãy liên tưởng hai cách xếp hộp đồ nghề sửa nhà:</p>
<ul>
  <li><strong>Package theo tầng (Package by Layer / Technical Partitioning — chia theo vai trò kỹ thuật):</strong> Hộp 1 đựng tất cả đinh ốc trong nhà; Hộp 2 đựng tất cả gioăng cao su; Hộp 3 đựng tất cả đoạn ống nhựa và kẹp dây điện. Lúc vòi rửa bát rò nước, bạn phải lôi cả <em>ba hộp</em> ra, bới giữa mớ đồ sửa điện và đồ sửa xe đạp, rất dễ làm xáo trộn đồ nghề của việc khác.</li>
  <li><strong>Package theo tính năng (Package by Feature / Domain Partitioning — chia theo miền nghiệp vụ):</strong> Hộp 1 là <em>Bộ sửa ống nước</em> (ống, gioăng, mỏ lết ở chung); Hộp 2 là <em>Bộ sửa điện</em>; Hộp 3 là <em>Bộ sửa xe đạp</em>. Vòi nước hỏng thì xách đúng <em>một</em> hộp là đủ mọi thứ cần sửa.</li>
</ul>

<p>Trong mã nguồn, <strong>Package theo tầng</strong> gom tệp theo vai trò kỹ thuật (<code>controllers/</code>, <code>services/</code>, <code>repositories/</code>), còn <strong>Package theo tính năng</strong> gom tệp theo năng lực nghiệp vụ (<code>features/bookings/</code>, <code>features/certifications/</code>, <code>features/rooms/</code>) trong khi vẫn giữ các tầng đóng <em>bên trong</em> mỗi thư mục tính năng. Hãy so sánh cụ thể hai cách này:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Package theo tầng (Chia kỹ thuật)</th>
    <th>Package theo tính năng (Chia theo miền)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Cây thư mục cấp đầu</strong></td>
    <td><code>controllers/</code>, <code>services/</code>, <code>repositories/</code>, <code>shared/</code></td>
    <td><code>features/bookings/</code>, <code>features/certifications/</code>, <code>features/rooms/</code>, <code>shared/</code></td>
  </tr>
  <tr>
    <td><strong>Ấn tượng đầu tiên ("Screaming Architecture")</strong></td>
    <td>Chỉ hét lên "Đây là app Express / Spring MVC" — nhìn vào không biết hệ thống giải bài toán gì.</td>
    <td>Hét lên ngay "LabFlow AI: Đặt phòng, Chứng chỉ an toàn, Phòng Lab" — người mới hiểu miền nghiệp vụ trong 5 giây.</td>
  </tr>
  <tr>
    <td><strong>Số thư mục phải mở khi sửa 1 tính năng</strong></td>
    <td>3–5 thư mục cấp đầu khác nhau (phân tán cao — dễ dính mùi code Shotgun Surgery).</td>
    <td>Đúng 1 thư mục tính năng (độ gắn kết cao — những tệp hay sửa cùng nhau ở ngay cạnh nhau).</td>
  </tr>
  <tr>
    <td><strong>Đóng gói &amp; phạm vi truy cập</strong></td>
    <td>Bên Java/Spring, <code>CertificationRepo</code> <strong>bắt buộc phải là <code>public</code></strong> để <code>com.labflow.service</code> gọi được — vô tình mở cửa cho <em>mọi controller</em> gọi thẳng luôn. Bên TypeScript, mọi tệp đều import tự do toàn app.</td>
    <td>Bên Java/Spring, <code>CertificationRepo</code> để <strong>package-private</strong> (bỏ từ khoá <code>public</code>) — chính trình biên dịch <code>javac</code> chặn mọi <em>tính năng khác</em> chọc vào! Lưu ý <code>package-private</code> chỉ chặn truy cập xuyên tính năng; còn nhảy cóc tầng ngay bên trong cùng một tính năng (vd <code>CertificationController</code> gọi thẳng <code>CertificationRepo</code> trong cùng gói <code>com.labflow.certifications</code>) vẫn cần ArchUnit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>) hoặc tách sub-package <code>web/domain/persistence</code>. Bên TypeScript, mỗi tính năng chỉ mở đúng một mặt tiền <code>index.ts</code> được CI kiểm soát.</td>
  </tr>
  <tr>
    <td><strong>Xung đột Git khi làm nhóm</strong></td>
    <td>Nhiều sinh viên cùng sửa <code>routes/index.ts</code>, <code>services/index.ts</code> và thư mục chung nên merge conflict liên tục.</td>
    <td>Bạn A làm trong <code>features/bookings/</code>, bạn B làm trong <code>features/certifications/</code>, rất ít giẫm chân nhau.</td>
  </tr>
  <tr>
    <td><strong>Đường tiến hoá về sau</strong></td>
    <td>Khó tách thành module hay service riêng — mọi tham chiếu bị rải khắp toàn bộ repo.</td>
    <td>Bước đệm tự nhiên lên <strong>Modular Monolith</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>) và <strong>Bounded Context</strong> (Chương 6).</td>
  </tr>
</tbody>
</table>

<p>Lưu ý một chi tiết rất nhiều người mới hiểu nhầm: <strong>Package theo tính năng KHÔNG hề xoá bỏ các tầng!</strong> Bên trong <code>features/bookings/</code>, bạn vẫn giữ nguyên <code>booking.controller.ts</code> (Trình diễn) &rarr; <code>booking.service.ts</code> (Nghiệp vụ) &rarr; <code>booking.repo.ts</code> (Lưu trữ). Bạn chỉ cắt codebase <em>theo chiều dọc nghiệp vụ trước</em>, rồi áp <em>tầng đóng chiều ngang bên trong từng lát cắt</em>. Nếu dự án hiện tại đang chia theo tầng, đừng đập đi viết lại trong một cuối tuần đầy rủi ro — hãy chuyển dần an toàn qua 4 bước:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đóng băng vết mục bằng máy quét</span><span class="lz-d">Thêm kiểm tra import tự động (như Demo 2 &amp; Demo 3) vào CI để không một PR <em>mới</em> nào được phép nhảy cóc hay import ngược nữa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gom thử một lát cắt tính năng</span><span class="lz-d">Chọn một năng lực gắn kết (vd <code>certifications</code>) rồi chuyển controller, service, repo của nó vào <code>features/certifications/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Công bố đúng một mặt tiền</span><span class="lz-d">Chỉ export hợp đồng công khai qua <code>features/certifications/index.ts</code> (hoặc interface service <code>public</code> bên Java, giữ repo ở mức package-private).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khoá ranh giới xuyên tính năng</span><span class="lz-d">Cho CI báo đỏ ngay mỗi khi một tính năng khác import thẳng tệp nội bộ <code>*.repo.ts</code> hay <code>*.service.ts</code> thay vì đi qua <code>index.ts</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Package theo tính năng giả cầy" khi các tính năng vẫn móc ruột repository của nhau.</strong> Chuyển tệp vào <code>features/bookings/</code> và <code>features/certifications/</code> chẳng giúp được gì nếu <code>booking.service.ts</code> vẫn viết <code>import { findCertificationByStudent } from '../certifications/certification.repo.ts'</code>. Một dòng đó phá liền hai ranh giới: nó để lộ schema lưu trữ riêng của <code>certifications</code> sang <code>bookings</code> <em>đồng thời</em> nhảy qua luôn luật kiểm tra thu hồi chứng chỉ của <code>CertificationService</code>! Mọi lời gọi xuyên tính năng phải đi qua mặt tiền công khai (<code>../certifications/index.ts</code>) và được kiểm tự động trên CI.</p></div>

<h3>5. Chạy thử từng bước — bốn demo chạy thật bằng Node.js/TypeScript và Java 21 (kèm đối chiếu Spring Boot ArchUnit)</h3>
<p>Mọi khái niệm trên đều kiểm chứng được bằng code chạy thật, không cài bất kỳ gói npm hay Maven ngoài nào. Cả bốn demo nằm trong <code>chay/swarch-3-1-layered/</code>.</p>
<p><em>Ghi chú môi trường đo:</em> Toàn bộ output bên dưới được chạy thật trên máy soạn (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — thời lượng test trên máy bạn sẽ chênh nhẹ. Nếu bạn dùng Node 22 LTS, lệnh chạy thẳng tệp <code>.ts</code> hoạt động mặc định từ bản 22.18+ (và 23.6+); các bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>. Module dựng sẵn <code>node:sqlite</code> (<code>DatabaseSync</code>) chạy không cần cờ từ Node 22.13+.</p>

<h4>Demo 1 — Tầng đóng/mở, đổi Persistence nhờ tầng cô lập, lỗ hổng đường tắt và đo tỉ lệ Hố sụt (<code>01-closed-vs-open-layers-and-sinkhole.ts</code>)</h4>
<p>Chương trình dựng một mini-backend LabFlow AI hoàn chỉnh trên cơ sở dữ liệu <code>node:sqlite</code> trong bộ nhớ với hai sinh viên: <code>SE180001</code> (chứng chỉ <code>HIGH_VOLTAGE</code> đang hiệu lực) và <code>SE180099</code> (chứng chỉ đã <strong>bị thu hồi</strong> — <code>revoked = 1</code>). Trong cùng một lần chạy, bạn sẽ tận mắt thấy 4 hiện tượng: (1) dấu vết đường đi qua các tầng kèm bộ đếm hố sụt, (2) lưu lượng nặng CRUD đẩy tỉ lệ hố sụt lên 80%, (3) tráo <code>SqliteLabPersistence</code> sang <code>InMemoryLabPersistence</code> mà không sửa một chữ nào trong <code>LabBusinessService</code>, và (4) sự cố bảo mật khi <code>handleBadShortcutBooking</code> nhảy qua tầng Business:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích lõi tầng Business đóng trong chay/swarch-3-1-layered/01-closed-vs-open-layers-and-sinkhole.ts</span>
export class LabBusinessService {
  private repo: LabPersistence;
  private audit: SharedAuditService;

  constructor(repo: LabPersistence, audit: SharedAuditService) {
    this.repo = repo;
    this.audit = audit;
  }

  // Luật nghiệp vụ thật: kiểm phòng tồn tại, chứng chỉ chưa bị thu hồi, và hạn mức 2 lượt/ngày
  createBooking(studentId: string, roomId: string, slot: string, hops: string[]) {
    hops.push('Business(CLOSED)');
    hops.push(&#96;Persistence(&#36;{this.repo.backendName})&#96;);
    const room = this.repo.findRoomById(roomId);
    if (!room) return { statusCode: 404, outcome: 'Room not found', businessLogicApplied: true, logicSummary: 'room existence check' };
    if (room.requiredTier === 'HIGH_VOLTAGE') {
      const cert = this.repo.findCertification(studentId);
      if (!cert || cert.revoked === 1 || cert.tier !== 'HIGH_VOLTAGE') {
        hops.push('SharedServices(OPEN:Audit)');
        this.audit.record(studentId, 'BOOKING_DENIED', &#96;&#36;{roomId} revoked_or_missing_cert&#96;);
        return {
          statusCode: 403,
          outcome: &#96;Denied: &#36;{studentId} lacks active HIGH_VOLTAGE safety cert&#96;,
          businessLogicApplied: true,
          logicSummary: 'verified non-revoked HIGH_VOLTAGE safety clearance + audit',
        };
      }
    }
    if (this.repo.countStudentBookings(studentId) &gt;= 2) {
      return { statusCode: 409, outcome: &#96;Denied: &#36;{studentId} reached max 2 bookings/day&#96;, businessLogicApplied: true, logicSummary: 'enforced daily quota invariant' };
    }
    const created = this.repo.insertBooking(studentId, roomId, slot);
    hops.push('SharedServices(OPEN:Audit)');
    this.audit.record(studentId, 'BOOKING_CREATED', &#96;id=&#36;{created.id} room=&#36;{roomId}&#96;);
    return { statusCode: 201, outcome: &#96;Booked #&#36;{created.id} (&#36;{roomId} @ &#36;{slot})&#96;, businessLogicApplied: true, logicSummary: 'verified clearance + daily quota + wrote audit via open layer' };
  }
}</code></pre>

<pre><code class="language-bash">node chay/swarch-3-1-layered/01-closed-vs-open-layers-and-sinkhole.ts</code></pre>
<div class="out">=== 1. Closed Layers + Open SharedAuditService on node:sqlite ===
[SINKHOLE] GET /api/rooms -&gt; HTTP 200
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:))
  Detail : pass-through + DTO projection only (SINKHOLE) | 2 rooms returned (internal note stripped)
[SINKHOLE] GET /api/rooms/LAB-EE-301 -&gt; HTTP 200
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:))
  Detail : pure pass-through lookup (SINKHOLE) | LAB-EE-301 (HIGH_VOLTAGE)
[DOMAIN] POST /api/bookings (SE180099 -&gt; LAB-EE-301) -&gt; HTTP 403
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:)) -&gt; SharedServices(OPEN:Audit)
  Detail : verified non-revoked HIGH_VOLTAGE safety clearance + audit | Denied: SE180099 lacks active HIGH_VOLTAGE safety cert
[DOMAIN] POST /api/bookings (SE180001 -&gt; LAB-EE-301) -&gt; HTTP 201
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:)) -&gt; SharedServices(OPEN:Audit)
  Detail : verified clearance + daily quota + wrote audit via open layer | Booked #1 (LAB-EE-301 @ 09:00-11:00)
[SINKHOLE] GET /api/bookings/me?student=SE180001 -&gt; HTTP 200
  Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(node:sqlite (:memory:))
  Detail : pure pass-through query (SINKHOLE) | 1 booking(s)
Sinkhole ratio: 3/5 requests (60%)

=== 2. Sinkhole Warning Demo (CRUD-heavy read traffic) ===
…
Sinkhole ratio: 4/5 requests (80%)

=== 3. Layer of Isolation: Persistence Swapped Without Touching Business ===
Hops   : Presentation -&gt; Business(CLOSED) -&gt; Persistence(InMemoryMap (test double)) -&gt; SharedServices(OPEN:Audit)
Result : HTTP 201 | Booked #1 (LAB-EE-301 @ 13:00-15:00)
Audit  : [OPEN-SHARED-AUDIT] actor=SE180001 action=BOOKING_CREATED detail=id=1 room=LAB-EE-301

=== 4. Layer-Skipping Security Bug (Presentation -&gt; Persistence Shortcut) ===
Hops   : Presentation -&gt; Persistence(node:sqlite (:memory:)) [SKIPPED BUSINESS!]
Result : HTTP 201 | DANGER! Revoked student SE180099 booked #2 (LAB-EE-301)!
Reason : SECURITY BREACH: bypassed Business revocation check &amp; audit!</div>

<p>Đọc kỹ phần 3 và phần 4 trong output thật ngay trên. Ở phần 3, việc tráo SQLite sang bộ nhớ RAM giả chạy trơn tru y hệt mà không phải đụng một dòng nào của <code>LabBusinessService</code> — đó là giá trị thật của <strong>tầng cô lập</strong> khi viết unit test chạy nhanh. Còn ở phần 4, chỉ một đường tắt từ Presentation xuống thẳng Persistence đã cho sinh viên bị thu hồi chứng chỉ <code>SE180099</code> đặt phòng <code>LAB-EE-301</code> với mã HTTP 201 mà không hề để lại dòng audit nào!</p>

<h4>Demo 2 — Bộ quét tĩnh: so sánh Package theo tầng vs Package theo tính năng (<code>02-package-by-layer-vs-feature-audit.ts</code>)</h4>
<p>Trong <code>chay/swarch-3-1-layered/samples/</code>, ta dựng đúng ba năng lực nghiệp vụ của LabFlow (<code>bookings</code>, <code>certifications</code>, <code>rooms</code> + <code>shared/audit-logger.ts</code>) thành hai cây mã nguồn thật: <code>samples/by-layer/</code> (chứa hai vết mục kinh điển: controller nhảy cóc thẳng tới repo trong <code>booking.controller.ts</code> và repo import ngược DTO từ controller trong <code>booking.repo.ts</code>), và <code>samples/by-feature/</code> sạch lỗi nơi mỗi tính năng chỉ mở duy nhất mặt tiền <code>index.ts</code>. Đây là bộ luật quét và kết quả chạy thật:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Lõi 3 luật quét trong chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</span>
// Luật 1: Cấm nhảy cóc tầng đóng (Presentation -&gt; Persistence trực tiếp)
if (fromLayer === 'Presentation' &amp;&amp; toLayer === 'Persistence') {
  violations.push({
    rule: 'LAYER_SKIP',
    fromFile: relFrom,
    toFile: relTo,
    message: &#96;Closed layer skipped: Presentation (&#36;{relFrom}) imports Persistence (&#36;{relTo}) directly&#96;,
  });
}

// Luật 2: Cấm phụ thuộc ngược chiều tầng
if (
  (fromLayer === 'Persistence' &amp;&amp; (toLayer === 'Business' || toLayer === 'Presentation')) ||
  (fromLayer === 'Business' &amp;&amp; toLayer === 'Presentation')
) {
  violations.push({
    rule: 'REVERSE_DEPENDENCY',
    fromFile: relFrom,
    toFile: relTo,
    message: &#96;Reverse dependency: &#36;{fromLayer} (&#36;{relFrom}) imports &#36;{toLayer} (&#36;{relTo})&#96;,
  });
}

// Luật 3: Cấm tính năng này móc vào tệp nội bộ của tính năng khác (chỉ đi qua index.ts)
if (
  relFrom.startsWith('features/') &amp;&amp;
  relTo.startsWith('features/') &amp;&amp;
  feat &amp;&amp; toFeature &amp;&amp; feat !== toFeature &amp;&amp; toLayer !== 'Facade'
) {
  violations.push({
    rule: 'CROSS_FEATURE_INTERNAL_LEAK',
    fromFile: relFrom,
    toFile: relTo,
    message: &#96;Feature encapsulation broken: "&#36;{feat}" imports internal file "&#36;{relTo}" instead of features/&#36;{toFeature}/index.ts&#96;,
  });
}</code></pre>

<pre><code class="language-bash">node chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</code></pre>
<div class="out">=== Layout: samples/by-layer (Package by Layer) -&gt; FAIL (2 violations) ===
Files scanned       : 10
Import edges        : 10
Public entry surface: 10 file(s) exposed across app
Folders touched when modifying one feature:
  - bookings       : 3 folder(s) [controllers, repositories, services]
  - certifications : 3 folder(s) [controllers, repositories, services]
  - rooms          : 3 folder(s) [controllers, repositories, services]
Violations detected :
  [LAYER_SKIP] Closed layer skipped: Presentation (controllers/booking.controller.ts) imports Persistence (repositories/certification.repo.ts) directly
  [REVERSE_DEPENDENCY] Reverse dependency: Persistence (repositories/booking.repo.ts) imports Presentation (controllers/booking.controller.ts)

=== Layout: samples/by-feature (Package by Feature) -&gt; PASS ===
Files scanned       : 13
Import edges        : 15
Public entry surface: 4 file(s) exposed across app
Folders touched when modifying one feature:
  - bookings       : 1 folder(s) [features/bookings]
  - certifications : 1 folder(s) [features/certifications]
  - rooms          : 1 folder(s) [features/rooms]
Violations          : 0 (all closed-layer &amp; encapsulation gates green)</div>

<p>Nhìn vào các con số đo thật: chuyển từ <code>by-layer</code> sang <code>by-feature</code> thu hẹp bề mặt công khai toàn ứng dụng từ <strong>10 tệp xuống còn 4 tệp</strong> (ba mặt tiền <code>index.ts</code> cộng với <code>shared/audit-logger.ts</code>), kéo số thư mục phải mở khi sửa một tính năng từ <strong>3 thư mục xuống đúng 1 thư mục</strong>, và tóm gọn hai vết mục kiến trúc chỉ trong tích tắc.</p>

<h4>Demo 3 — Fitness Function kiến trúc tự động bằng <code>node:test</code> (<code>03-layered-fitness-functions.test.ts</code>)</h4>
<p>Một sơ đồ treo trên wiki chẳng cản nổi cú hotfix nửa đêm; nhưng một bộ test đỏ trong CI thì có. Dưới đây là 5 cổng <strong>fitness function</strong> (hàm kiểm tra sức khoẻ kiến trúc tự động — <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a>) viết bằng <code>node:test</code> có sẵn của Node để bất kỳ PR nào nhảy cóc tầng, import ngược, móc ruột tính năng khác hay vượt ngưỡng hố sụt đều lập tức làm CI đỏ. Lưu ý rằng <code>70%</code> ở Gate 5 là ngưỡng tự đặt cho bài lab để cảnh báo sớm, <em>không phải</em> chuẩn cố định của Richards &amp; Ford (quy tắc 80/20 của họ chỉ là kinh nghiệm chẩn đoán định tính):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích 3 cổng tiêu biểu trong chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</span>
test('Gate 1: Scanner catches layer-skipping and reverse-dependency rot in samples/by-layer', () =&gt; {
  const report = auditCodebaseTree(path.join(baseDir, 'samples/by-layer'), 'by-layer');
  const rules = report.violations.map((v) =&gt; v.rule).sort();
  assert.deepEqual(rules, ['LAYER_SKIP', 'REVERSE_DEPENDENCY']);
});

test('Gate 2: samples/by-feature passes closed-layer ordering and feature encapsulation with 0 violations', () =&gt; {
  const report = auditCodebaseTree(path.join(baseDir, 'samples/by-feature'), 'by-feature');
  assert.equal(report.violations.length, 0);
  assert.equal(report.topLevelFoldersForFeature.certifications.length, 1);
  assert.equal(report.topLevelFoldersForFeature.bookings.length, 1);
  assert.equal(report.topLevelFoldersForFeature.rooms.length, 1);
});

test('Gate 5: Sinkhole detector flags CRUD-heavy 80% pass-through mix and passes domain-rich mix', () =&gt; {
  const repo = new SqliteLabPersistence();
  const ctrl = new LabHttpController(new LabBusinessService(repo, new SharedAuditService()), repo);
  const crudHeavy = computeSinkholeStats([
    ctrl.handleListRooms(), ctrl.handleGetRoom('LAB-SW-101'), ctrl.handleGetRoom('LAB-EE-301'),
    ctrl.handleMyBookings('SE180001'), ctrl.handleIssueCert('SAFETY_OFFICER', 'SE180055', 'HIGH_VOLTAGE'),
  ]);
  assert.equal(crudHeavy.sinkholePct, 80);
  assert.ok(crudHeavy.sinkholePct &gt;= 70, 'Expected sinkhole warning on 80% pass-through traffic');
});</code></pre>

<pre><code class="language-bash">node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</code></pre>
<div class="out">✔ Gate 1: Scanner catches layer-skipping and reverse-dependency rot in samples/by-layer (2.529791ms)
✔ Gate 2: samples/by-feature passes closed-layer ordering and feature encapsulation with 0 violations (1.469791ms)
✔ Gate 3: Closed Business layer blocks revoked student from booking HIGH_VOLTAGE lab (0.648875ms)
✔ Gate 4: Layer of Isolation holds — swapping SQLite for InMemory keeps Business behavior identical (0.482292ms)
✔ Gate 5: Sinkhole detector flags CRUD-heavy 80% pass-through mix and passes domain-rich mix (0.556167ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 95.507875</div>

<h4>Demo 4 — Bộ kiểm toán Java 21, kiểm chứng <code>javac</code> package-private chạy thật &amp; Đối chiếu Spring Boot ArchUnit (<code>04-JavaLayerBoundaryChecker.java</code>)</h4>
<p>Khi bạn làm thêm dự án Java / Spring Boot, Package theo tính năng mang lại một "vũ khí" mà TypeScript không có sẵn ở mức trình biên dịch: <strong>phạm vi truy cập package-private (mặc định của Java)</strong>. Khi bạn bỏ từ khoá <code>public</code> trước <code>CertificationRepo</code> trong gói <code>com.labflow.certifications</code>, <em>chỉ</em> các lớp nằm cùng gói đó mới nhìn thấy nó — nếu <code>com.labflow.bookings.IllegalBookingImport</code> cố import vào, chính <code>javac</code> từ chối biên dịch. (Lưu ý: <code>package-private</code> chặn truy cập <em>xuyên tính năng</em>; còn chặn nhảy cóc tầng ngay trong cùng gói tính năng vẫn cần ArchUnit bên dưới hoặc tách sub-package <code>web/domain/persistence</code>.) Bản Java 21 thuần dưới đây vừa quét hai cây mã mẫu TypeScript, vừa gọi trình biên dịch JDK 21 thật (<code>ToolProvider.getSystemJavaCompiler()</code>) biên dịch hai tệp Java mini trong <code>samples/java-visibility/</code> để in trực tiếp lỗi chặn của <code>javac</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Lõi switch kiểm luật trong chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java</span>
switch (fromLayer + "-&gt;" + toLayer) {
    case "Presentation-&gt;Persistence" -&gt;
            violations.add(new Violation("LAYER_SKIP", relFrom, relTo));
    case "Persistence-&gt;Presentation", "Persistence-&gt;Business", "Business-&gt;Presentation" -&gt;
            violations.add(new Violation("REVERSE_DEPENDENCY", relFrom, relTo));
    default -&gt; {
        if (!fromFeature.isEmpty() &amp;&amp; !toFeature.isEmpty()
                &amp;&amp; !fromFeature.equals(toFeature) &amp;&amp; !"Facade".equals(toLayer)) {
            violations.add(new Violation("CROSS_FEATURE_INTERNAL_LEAK", relFrom, relTo));
        }
    }
}</code></pre>

<pre><code class="language-bash">java chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java</code></pre>
<div class="out">=== Java 21 Layer &amp; Feature Boundary Auditor ===
[samples/by-layer] files=10 imports=10 verdict=FAIL (2 violations)
  - [LAYER_SKIP] controllers/booking.controller.ts -&gt; repositories/certification.repo.ts
  - [REVERSE_DEPENDENCY] repositories/booking.repo.ts -&gt; controllers/booking.controller.ts
[samples/by-feature] files=13 imports=15 verdict=PASS (0 violations)

=== Real javac Package-Private Visibility Check (JDK 21) ===
Compiled: false (expected false: cross-package import blocked by javac)
  chay/swarch-3-1-layered/samples/java-visibility/com/labflow/bookings/IllegalBookingImport.java:3: error: com.labflow.certifications.CertificationRepo is not public in com.labflow.certifications; cannot be accessed from outside package
  chay/swarch-3-1-layered/samples/java-visibility/com/labflow/bookings/IllegalBookingImport.java:7: error: com.labflow.certifications.CertificationRepo is not public in com.labflow.certifications; cannot be accessed from outside package</div>

<p><strong>Bên Spring Boot với ArchUnit (minh hoạ, chưa chạy trong bài):</strong> Trong dự án Spring Boot + Maven/Gradle thật, bạn kết hợp repository <code>package-private</code> (chặn xuyên tính năng) với luật <code>Architectures.layeredArchitecture()</code> của ArchUnit trong JUnit 5 để chặn luôn nhảy cóc <em>bên trong</em> từng tính năng (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>). Cần để ý kỹ chữ ký hàm <code>definedBy(...)</code>: truyền chuỗi như <code>definedBy("..controller..")</code> chỉ khớp theo <em>package identifier</em> (hợp với cây chia theo tầng). Muốn áp luật tầng đóng lên cả cây <strong>Package theo tính năng</strong> như ADR-0019 (nơi <code>BookingController</code>, <code>BookingService</code>, <code>BookingRepository</code> nằm chung gói <code>com.labflow.bookings</code>), bạn truyền <code>DescribedPredicate&lt;JavaClass&gt;</code> kết hợp <code>resideInAnyPackage(...)</code> với <code>simpleNameEndingWith(...)</code>. <em>(Đoạn mã dưới đây là minh hoạ chưa chạy trong bài — cần dự án Maven/Gradle cài <code>com.tngtech.archunit:archunit-junit5</code>; hành vi kiểm tầng đóng và chống rò ranh giới tính năng tương đương đã chạy thật ở Demo 2, Demo 3 và Demo 4 phía trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot + ArchUnit (CHƯA chạy trong bài — cần dự án Maven/Gradle cài archunit-junit5)</span>
<span class="tok-comment">// Dùng DescribedPredicate&lt;JavaClass&gt; để áp được cho cả cây by-layer lẫn cây by-feature theo ADR-0019.</span>
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAnyPackage;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.simpleNameEndingWith;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

@AnalyzeClasses(packages = "com.labflow")
class LayeredBoundaryArchTest {

    @ArchTest
    static final ArchRule closedLayersMustBeRespected = layeredArchitecture()
            .consideringAllDependencies()
            .layer("Presentation").definedBy(
                    resideInAnyPackage("..controller..").or(simpleNameEndingWith("Controller")))
            .layer("Business").definedBy(
                    resideInAnyPackage("..service..").or(simpleNameEndingWith("Service")))
            .layer("Shared").definedBy("..shared..")
            .layer("Persistence").definedBy(
                    resideInAnyPackage("..repository..").or(simpleNameEndingWith("Repository")))
            .whereLayer("Presentation").mayNotBeAccessedByAnyLayer()
            .whereLayer("Business").mayOnlyBeAccessedByLayers("Presentation")
            .whereLayer("Persistence").mayOnlyBeAccessedByLayers("Business")
            // Shared là tầng MỞ: Presentation hoặc Business gọi được mà không ép Persistence đi qua
            .whereLayer("Shared").mayOnlyBeAccessedByLayers("Presentation", "Business");
}</code></pre>

<h3>6. Đánh đổi: khi nào phân tầng là đủ tốt, khi nào KHÔNG dùng — và ADR-0019</h3>
<p>Nhớ lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Bài 1.4</a>: mọi phong cách kiến trúc đều là một gói đánh đổi, không có thứ nào "tốt nhất cho mọi bài toán". Bảng đối chiếu trung thực dưới đây giúp bạn bảo vệ lựa chọn trước hội đồng đồ án hoặc Tech Lead:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Được gì (Nguyên khối phân tầng)</th>
    <th>Mất gì (Cái giá đánh đổi)</th>
    <th>Ngữ cảnh LabFlow AI / thực tế</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Độ đơn giản &amp; chi phí</strong></td>
    <td>Một repo, một bản build, một tiến trình, một giao dịch CSDL; không tốn chi phí tuần tự hoá qua mạng giữa các tầng.</td>
    <td>Khó chọn ngôn ngữ hay runtime khác nhau cho từng tính năng trong cùng một tiến trình.</td>
    <td>Rất khớp với đội 4 sinh viên SWP391/SEP490 và một VPS 6 GB RAM.</td>
  </tr>
  <tr>
    <td><strong>Khả năng test &amp; cô lập</strong></td>
    <td>Tầng đóng cho phép tráo Persistence (SQLite &harr; In-Memory) và chạy test luật Business trong vài mili-giây.</td>
    <td>Nếu rơi vào hố sụt (80% CRUD chuyển tiếp), bạn mất công viết thêm lớp bọc mà ít giá trị cô lập.</td>
    <td><code>03-layered-fitness-functions.test.ts</code> chạy đủ 5 cổng mất khoảng 95,5 ms trên máy soạn (đã gồm thời gian khởi động Node; con số thực tế tuỳ máy, thường cỡ vài trăm mili-giây).</td>
  </tr>
  <tr>
    <td><strong>Triển khai &amp; chịu lỗi</strong></td>
    <td>Tráo một container duy nhất cực gọn (build &rarr; push &rarr; swap &rarr; smoke-test).</td>
    <td><strong>Bán kính nổ lớn:</strong> một lỗi rò RAM, crash chưa bắt hay sai binary Prisma (như sự cố 502 ngày 18/08/2026 của cuongthai.com) kéo chết cả ứng dụng.</td>
    <td>Ổn khi 1 đội nhỏ cùng nhịp phát hành; bắt đầu đau khi nhiều đội cần deploy độc lập.</td>
  </tr>
  <tr>
    <td><strong>Mở rộng tải (Scalability)</strong></td>
    <td>Mở rộng dọc (tăng VPS) hoặc mở rộng ngang (chạy vài bản sao stateless sau nginx).</td>
    <td>Không thể tăng riêng tải cho luồng dữ liệu cảm biến IoT hay AI worker mà không kéo theo cả cụm đặt phòng.</td>
    <td>Đủ tốt cho Giai đoạn 1 (đặt phòng/chứng chỉ); xem xét lại khi tải đỉnh lệch pha (<a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a>).</td>
  </tr>
</tbody>
</table>

<p><strong>Khi nào phân tầng là đủ tốt:</strong> Ứng dụng vừa và nhỏ, sản phẩm MVP cần ra mắt nhanh, đội 1–8 người, bài toán CRUD kèm mức nghiệp vụ vừa phải, đội có nhiều bạn fresher/junior đã quen tay mô hình Controller &rarr; Service &rarr; Repository.</p>
<p><strong>Khi nào KHÔNG dùng nguyên khối chia thuần theo tầng kỹ thuật:</strong> Nhiều đội độc lập cùng sửa và cần deploy lệch lịch nhau; miền nghiệp vụ phức tạp cần ranh giới module chặt chẽ (hãy lên <strong>Modular Monolith</strong> ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a> + <strong>Hexagonal/DDD</strong> ở Chương 5–7); hoặc hệ thống có một luồng tải cực nặng/dễ lỗi cần tách riêng vùng ảnh hưởng (như xử lý video nặng hay thu dữ liệu IoT tần suất cao cạnh đặt phòng &rarr; Chương 4).</p>

<p>Nối tiếp sổ cái quyết định MADR 4.0 từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-3-adr">Bài 2.3</a> (sau <code>ADR-0018</code> của Lab 2.6), đây là bản <strong>ADR-0019</strong> chốt cấu trúc nội bộ Giai đoạn 1 cho LabFlow AI:</p>

<pre><code class="language-text"><span class="tok-comment"># docs/adr/20261206-adr-0019-closed-layered-package-by-feature.md</span>
---
id: ADR-0019
status: accepted
date: 2026-12-06
deciders: "@cuong-arch, @minh-backend, @lan-ops"
---

# ADR-0019: Adopt Closed-Layer Architecture with Package-by-Feature Layout for LabFlow AI Phase 1

## Context and Problem Statement
LabFlow AI Phase 1 is built by a 4-student team and deployed on a single 6 GB RAM VPS
alongside PostgreSQL and Redis. Classic package-by-layer folders (controllers/services/repositories)
already showed layer-skipping and reverse-dependency rot during early prototyping, yet splitting
into microservices right now would add unacceptable operational and RAM overhead.

## Decision Drivers
- Keep deployment simple (one backend container + one database) for a small team on one VPS.
- Prevent authorization bypasses and persistence leaks across bookings, certifications, and rooms.
- Keep internal structure ready to evolve into a Modular Monolith (Lesson 3.2) without a rewrite.

## Considered Options
- Option 1: Closed-layer monolith organized by Package-by-Feature (features/&lt;domain&gt;/ with
  public index.ts facade / Java package-private repos) + automated CI fitness tests.
- Option 2: Classic Package-by-Layer (controllers/, services/, repositories/) without automated checks.
- Option 3: Split immediately into separate Booking, Certification, and Room microservices.

## Decision Outcome
Chosen option: **Option 1**. Every write path MUST traverse closed Presentation -&gt; Business -&gt;
Persistence layers; Shared Services (audit, AI model gateway) stays an explicit Open Layer.
Cross-feature calls MUST enter through features/&lt;name&gt;/index.ts only.

### Consequences
- Good, because feature changes touch 1 folder instead of 3, public surface shrinks from 10 to 4
  files, and CI blocks layer skips and reverse imports before merge.
- Good, because persistence stays swappable (node:sqlite / PostgreSQL / InMemory) for fast tests.
- Bad, because thin read-only CRUD routes still pay small mapping boilerplate unless explicitly
  routed through a read-only query helper; all features still share one process blast radius.
- Revisit trigger: Migrate to strict Modular Monolith with in-process domain events (Lesson 3.2)
  when feature count exceeds 6 or team splits into 2+ squads; extract an independent worker/service
  (Chapter 4) if IoT/AI load exceeds 50% of VPS CPU or memory.

### Confirmation
Verified automatically on every PR via &#96;node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts&#96;
(5/5 gates green) and &#96;java chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java&#96; (0 violations
on &#96;samples/by-feature&#96;).</code></pre>

<p><strong>Tóm tắt tiếng Việt của <code>ADR-0019</code>:</strong> Với bối cảnh 4 sinh viên triển khai trên 1 VPS 6 GB RAM, LabFlow AI chọn <strong>Phương án 1</strong> (nguyên khối tầng đóng tổ chức theo <strong>Package theo tính năng</strong>, giữ <code>Shared Services</code> làm tầng mở, khoá gọi xuyên tính năng qua <code>index.ts</code> và kiểm tự động trong CI) thay vì để mặc <code>controllers/services/repositories</code> tự mục (Phương án 2) hay tách sớm thành microservices gây quá tải vận hành (Phương án 3). Kèm sẵn ngưỡng quay lại xem xét: vượt 6 tính năng hoặc tách thành từ 2 đội trở lên thì tiến lên Modular Monolith (Bài 3.2); luồng IoT/AI ngốn quá 50% CPU/RAM VPS thì tách worker/dịch vụ riêng (Chương 4).</p>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Khi đi OJT ở FPT Software hoặc công ty outsourcing:</strong> Phần lớn dự án Java/Spring Boot hay Node/Express có sẵn mà bạn nhận bàn giao đều đang chia theo <strong>Package theo tầng</strong> (<code>controller/</code>, <code>service/</code>, <code>repository/</code>, <code>dto/</code>). Hãy giữ kỷ luật bảo trì mã cũ (<a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Đọc code cũ 2.1</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-5-6-lab">Lab 5.6</a>): <em>đừng tự ý di chuyển 300 tệp cũ trong một PR làm tính năng</em>. Thay vào đó, hãy tuân thủ tuyệt đối tầng đóng (không đục đường tắt Presentation &rarr; Repository), đề xuất Package theo tính năng cho các module mới hoàn toàn bằng một bản RFC/ADR ngắn, và gợi ý gắn một bài test ArchUnit hoặc ESLint boundary để chặn vết mục lan thêm.</li>
  <li><strong>Ở các công ty làm sản phẩm (product company):</strong> Đội ngũ thường dùng <strong>ESLint <code>eslint-plugin-boundaries</code></strong> hoặc <strong>Dependency Cruiser</strong> bên Node/TypeScript, và <strong>ArchUnit</strong> hoặc <strong>Spring Modulith</strong> bên Spring Boot để biến luật phân tầng thành cổng CI chạy mỗi lần mở PR. Như Shopify chia sẻ trong bài blog kỹ thuật <em>Deconstructing the Monolith</em> (2019), thay vì tách nguyên khối Rails thành microservices, họ tổ chức lại nó thành các component theo miền ngay bên trong nguyên khối để tăng năng suất làm việc của đội ngũ phát triển.</li>
  <li><strong>Trong đồ án SWP391 / SEP490 ở FPTU:</strong> Bắt đầu bằng nguyên khối tầng đóng chia theo tính năng giúp nhóm 4–5 bạn có sản phẩm chạy thật ngay từ tuần 2 thay vì chìm trong lỗi mạng Docker/Kafka — đồng thời ghi điểm rất mạnh trước hội đồng khi bạn trình diễn bộ test fitness function bắt lỗi nhảy cóc tầng cùng bản <code>ADR-0019</code> có ngưỡng tiến hoá rõ ràng!</li>
  <li><strong>Nối mạch sang các bài tiếp theo của Chương 3:</strong> Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2 (Modular Monolith)</a>, ta nâng cấp Package theo tính năng lên một nấc nữa với quyền sở hữu dữ liệu chặt và sự kiện trong tiến trình giữa các module; <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Bài 3.3</a> học kiến trúc Microkernel (plug-in); <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Bài 3.4</a> học kiến trúc Đường ống (Pipeline); và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> ghép trọn kiến thức Chương 3 vào Mốc dự án 3.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / OJT — "Vì sao controller Express (hoặc <code>@RestController</code> bên Spring) không nên gọi thẳng Prisma hay Repository?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Vì tầng Business là <strong>tầng đóng</strong> vừa giữ <strong>tầng cô lập</strong> vừa bảo vệ <strong>bất biến nghiệp vụ</strong>. Nếu controller chọc thẳng xuống Persistence, các luật quan trọng như kiểm chứng chỉ đã bị thu hồi, hạn mức đặt phòng hay ghi audit log dễ bị lặp lại sai hoặc bỏ sót (sinh lỗ hổng vượt quyền), đồng thời mỗi lần đổi schema CSDL lại làm gãy luôn tầng HTTP.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vậy khi nào một request ĐƯỢC PHÉP bỏ qua một tầng?" &rarr; Chỉ khi tầng đó được thiết kế tường minh là <strong>tầng mở</strong> (như tầng Shared Services/Audit dùng chung mà truy vấn đọc không cần), hoặc một lối truy vấn chỉ-đọc có kiểm soát không làm thay đổi trạng thái.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ nói "vì thầy dạy mô hình 3 tầng như thế" mà không giải thích được tầng cô lập, bất biến nghiệp vụ hay khả năng kiểm thử.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 năm — "Phản mẫu Architecture Sinkhole (hố sụt) là gì, và bạn xử lý thế nào ở một backend rất nhiều màn hình CRUD?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Hố sụt xảy ra khi request đi xuyên qua các tầng đóng mà tầng ở giữa không chạy bất kỳ luật nghiệp vụ nào, chỉ chuyển tiếp lời gọi và bọc dữ liệu. Dùng quy tắc kinh nghiệm 80/20 của Richards &amp; Ford làm tín hiệu cảnh báo, tôi kiểm trước xem luật miền có bị rò sang controller hay SQL không. Nếu ứng dụng thật sự chủ yếu là đọc CRUD mỏng, tôi vẫn giữ mọi lệnh ghi đi qua tầng Business đóng, còn luồng đọc chỉ-xem thì cho đi qua lối chiếu đọc gọn nhẹ (hoặc không vẽ thừa 4–5 tầng cho app CRUD nhỏ).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không bỏ luôn tầng Business trên app CRUD cho đỡ dài?" &rarr; Vì app CRUD rồi cũng phát sinh luật ghi (phân quyền, hạn mức, kiểm toán); giữ luồng ghi sau tầng Business tốn rất ít công mà tránh được cuộc đại phẫu về sau.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Khẳng định "cấm tuyệt đối hàm pass-through" (có khoảng 20% đọc đơn giản đi thẳng là bình thường) hoặc ngược lại mở toang mọi tầng.</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 năm — "Bạn chọn Package theo tầng hay Package theo tính năng cho Node.js và Spring Boot, vì sao?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Tôi chọn <strong>Package theo tính năng</strong> (chia theo miền) kết hợp giữ tầng đóng <em>bên trong</em> từng thư mục tính năng. Sửa một tính năng chỉ mở 1 thư mục thay vì 3–5 thư mục, giảm mạnh merge conflict, nhìn cây thư mục hiểu ngay miền bài toán, và đóng gói thật sự: bên Java repository giữ ở mức <strong>package-private</strong> nên <code>javac</code> chặn import lậu <em>xuyên tính năng</em> (còn nhảy cóc tầng ngay trong cùng tính năng vẫn cần ArchUnit ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a> hoặc tách sub-package <code>web/domain/persistence</code>); bên TypeScript mỗi tính năng chỉ mở mặt tiền <code>index.ts</code> có fitness test gác trong CI.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Dùng Package theo tính năng rồi thì vẫn có thể mục ruỗng theo kiểu nào?" &rarr; Tính năng A vẫn có thể import chui vào repository nội bộ của tính năng B hoặc truy vấn chéo thẳng vào bảng của nhau, hoặc tạo vòng phụ thuộc giữa hai tính năng.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Hiểu nhầm Package theo tính năng là vứt bỏ hết sự tách biệt Controller/Service/Repository bên trong thư mục tính năng.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "Nguyên khối phân tầng của công ty đã phình lên 150.000 dòng và mỗi lần deploy ai cũng run. Có nên viết lại sang microservices không?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Chưa tách vội ở bước đầu. Cần chẩn đoán đúng <em>nguyên nhân run tay</em>: do code bên trong dính chùm, thiếu test tự động, hay thật sự nhiều đội cần deploy và co giãn tải độc lập? Nếu nguyên nhân là code rối, tách qua mạng chỉ biến nó thành distributed monolith còn khó chữa hơn. Tôi sẽ đóng băng lỗi nhảy tầng/phụ thuộc chéo bằng fitness function trong CI, gom dần các vùng nóng sang Package theo tính năng / Modular Monolith (giống lộ trình Shopify trong <em>Deconstructing the Monolith</em>), và chỉ tách dịch vụ riêng khi có ngưỡng đo rõ về mở rộng tải, cô lập bán kính nổ hoặc tự chủ đội ngũ.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Ngưỡng cụ thể nào sẽ thuyết phục bạn cuối cùng tách một dịch vụ ra riêng?" &rarr; Tải CPU/RAM lệch hẳn (vd luồng AI/IoT đỉnh tải làm nghẹt đặt phòng), yêu cầu cô lập sự cố cứng, hoặc nhiều đội bị kẹt lịch phát hành lẫn nhau.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Hoặc hô "tách ngay sang microservices" theo phong trào, hoặc bảo "mãi mãi giữ monolith" mà không đưa ra điều kiện quay lại xem xét rõ ràng.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-3-1-layered/01-closed-vs-open-layers-and-sinkhole.ts</code> và <code>node chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</code> để tận mắt xem dấu vết đường đi qua từng tầng, cảnh báo hố sụt 80%, lỗi bảo mật đường tắt của sinh viên <code>SE180099</code>, cùng 2 vi phạm ở <code>samples/by-layer/</code> so với 0 vi phạm ở <code>samples/by-feature/</code>.</li>
  <li>Cố tình phá vỡ đóng gói trong tệp <code>chay/swarch-3-1-layered/samples/by-feature/features/bookings/booking.service.ts</code>: tạm thay dòng <code>import { hasActiveClearance } from '../certifications/index.ts';</code> bằng lệnh móc thẳng tệp nội bộ <code>import { findCertificationByStudent } from '../certifications/certification.repo.ts';</code>. Chạy lại <code>node chay/swarch-3-1-layered/02-package-by-layer-vs-feature-audit.ts</code> và <code>node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</code> để nhìn lỗi <code>CROSS_FEATURE_INTERNAL_LEAK</code> lập tức làm Gate 2 báo ĐỎ!</li>
  <li>Khôi phục lại <code>booking.service.ts</code> về <code>../certifications/index.ts</code>. Sau đó mở xem hai vết mục trong <code>chay/swarch-3-1-layered/samples/by-layer/controllers/booking.controller.ts</code> và <code>samples/by-layer/repositories/booking.repo.ts</code>: tự viết 2 câu giải thích cách sửa cả hai mà không làm gãy <code>booking.service.ts</code>.</li>
  <li>Chạy <code>node --test chay/swarch-3-1-layered/03-layered-fitness-functions.test.ts</code> và <code>java chay/swarch-3-1-layered/04-JavaLayerBoundaryChecker.java</code> để xác nhận cả 5 cổng fitness function và bản kiểm toán Java 21 đều xanh.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn nhìn thấy tận mắt Gate 2 báo đỏ với <code>CROSS_FEATURE_INTERNAL_LEAK</code> lúc cố tình phá, khôi phục xong <code>booking.service.ts</code>, và xác nhận <code>03-layered-fitness-functions.test.ts</code> trả <code>pass 5 / fail 0</code> cùng Demo 4 in <code>[samples/by-feature] ... verdict=PASS (0 violations)</code> và <code>Compiled: false</code> kèm lỗi chặn <code>package-private</code> thật của <code>javac</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Closed Layer (Tầng đóng)</span><span class="v">Tầng mà mọi request từ trên xuống bắt buộc phải đi qua; cấm nhảy cóc để giữ tầng cô lập và bất biến nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Open Layer (Tầng mở)</span><span class="v">Tầng tuỳ chọn (thường là dịch vụ dùng chung cắt ngang) mà bên gọi có thể dùng khi cần hoặc đi vòng qua mà không phạm luật kiến trúc.</span></div>
  <div class="kv"><span class="k">Layers of Isolation (Tầng cô lập)</span><span class="v">Tính chất bảo đảm thay đổi bên trong một tầng đóng (vd tráo SQLite sang PostgreSQL) không làm vỡ các tầng phía trên nó.</span></div>
  <div class="kv"><span class="k">Architecture Sinkhole (Phản mẫu hố sụt)</span><span class="v">Hiện tượng request rơi thẳng qua nhiều tầng đóng mà không chạy luật nghiệp vụ nào — tốn code bọc và độ trễ mà không tạo giá trị cô lập.</span></div>
  <div class="kv"><span class="k">Technical Partitioning (Package theo tầng)</span><span class="v">Gom tệp theo vai trò kỹ thuật (<code>controllers/</code>, <code>services/</code>, <code>repositories/</code>), khiến mỗi tính năng nghiệp vụ bị xé lẻ qua nhiều thư mục.</span></div>
  <div class="kv"><span class="k">Domain Partitioning (Package theo tính năng)</span><span class="v">Gom tệp theo năng lực nghiệp vụ (<code>features/bookings/</code>), giữ tầng đóng bên trong và chỉ lộ một mặt tiền công khai (hoặc ẩn bằng package-private bên Java).</span></div>
  <div class="kv"><span class="k">Fitness Function (Hàm kiểm sức khoẻ kiến trúc)</span><span class="v">Bài kiểm tự động (như bộ quét import bằng <code>node:test</code> hay luật ArchUnit) chạy trong CI để báo đỏ ngay khi ranh giới bắt đầu mục.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Nguyên khối phân tầng là điểm khởi đầu vững, không phải điều đáng xấu hổ:</strong> Với đội nhỏ, ngân sách gọn và một VPS (như LabFlow AI giai đoạn đầu và <code>cuongthai.com</code>), một ứng dụng phân tầng gọn gàng thắng microservices làm sớm về cả tốc độ lẫn chi phí vận hành.</li>
  <li><strong>Tầng đóng và tầng mở định nghĩa ranh giới thật sự:</strong> Giữ Presentation &rarr; Business &rarr; Persistence là <strong>tầng đóng</strong> để bảo vệ tầng cô lập và chặn lỗi vượt quyền; chỉ đánh dấu tầng Dịch vụ dùng chung (audit, cổng AI) là <strong>tầng mở</strong> tường minh.</li>
  <li><strong>Cảnh giác với phản mẫu Hố sụt (Sinkhole):</strong> Hãy đo tỉ lệ route thật sự chạy luật nghiệp vụ ở Business; nếu tầm 80% chỉ là chuyển tiếp rỗng, hãy kiểm tra logic bị rò sang controller/SQL hoặc tách lối truy vấn chỉ-đọc có kiểm soát mà vẫn khoá chặt luồng ghi.</li>
  <li><strong>Hệ phân tầng mục ruỗng theo bốn con đường quen thuộc:</strong> Nhảy cóc tầng, phụ thuộc ngược, controller béo / service rỗng và dùng chung bảng xuyên miền — và nhảy cóc tầng trực tiếp tạo ra lỗ hổng bảo mật (bỏ sót kiểm thu hồi chứng chỉ, rò cột nội bộ).</li>
  <li><strong>Ưu tiên Package theo tính năng thay cho Package theo tầng khi repo lớn lên:</strong> Gom theo miền kéo số thư mục sửa từ 3 xuống 1, thu nhỏ bề mặt công khai, tận dụng được <code>package-private</code> bên Java và nối thẳng sang Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>).</li>
  <li><strong>Khoá ranh giới bằng CI, đừng trông chờ vào lời nhắc miệng:</strong> Bộ quét import tự động bằng <code>node:test</code> và luật ArchUnit biến kỷ luật kiến trúc thành cổng kiểm nhanh, khách quan trên mọi Pull Request.</li>
</ul>

<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Câu chuyện kỹ thuật thật về cách Shopify tổ chức lại nguyên khối phân tầng khổng lồ thành các thành phần theo miền thay vì lao vội sang microservices.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ArchUnit</span><span class="lc-sub">Thư viện test Java giúp ép luật tầng đóng, ranh giới package theo tính năng và chiều phụ thuộc tự động trong CI của Spring Boot.</span></span>
</a>
<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Dự án chính thức Spring Modulith</span><span class="lc-sub">Bộ công cụ của Spring giúp tổ chức và kiểm chứng các module chia theo tính năng ngay bên trong một ứng dụng Spring Boot (bước tiếp theo ở Bài 3.2).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Azure Architecture Center — Danh mục mẫu kiến trúc</span><span class="lc-sub">Tài liệu tham chiếu chính thức so sánh các mẫu nguyên khối, phân tầng, CQRS và phân tán kèm đánh đổi rõ ràng.</span></span>
</a>
<a class="link-card" href="https://www.isaqb.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Đề cương iSAQB CPSA-F</span><span class="lc-sub">Tổ chức chứng chỉ nền tảng kiến trúc phần mềm bao phủ phong cách kiến trúc, phân tầng, coupling/cohesion và mô-đun hoá.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:sqlite, node:test, node:fs)</span><span class="lc-sub">Các module dựng sẵn của Node.js dùng để chạy trọn bộ bốn demo phân tầng và fitness function không cần cài gói ngoài trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — The modular monolith: strong boundaries without a network|||3.2 — Modular monolith: ranh giới chặt mà không cần mạng",
      slug: "swarch-3-2-modular-monolith",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế modular monolith với module theo miền, sở hữu dữ liệu riêng, kiểm ranh giới tự động kiểu Spring Modulith trên cả Node.js/TypeScript và Java 21, sự kiện trong tiến trình bền bỉ (Event Publication Registry), lộ trình tách sang microservices và ADR-0020 cho LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Monolithic Architecture Styles</span>
<h2>The modular monolith: strong domain boundaries and loose coupling — without paying the network tax</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Lesson 3.1</a>, you upgraded a flat layered backend to <strong>Package by Feature</strong> so files that change together live together. Yet folders alone cannot stop one feature from querying another feature’s tables, creating circular imports, or rolling back an entire checkout because an email server timed out. This lesson takes you one decisive step higher into the <strong>Modular Monolith</strong>: strict domain modules with private data ownership, automated boundary verification (<strong>Spring Modulith</strong> in Java and a zero-dependency AST/SQL verifier in Node.js/TypeScript), crash-resilient <strong>in-process domain events</strong> with an Event Publication Registry, and a clean extraction path to microservices — capped with <code>ADR-0020</code> for LabFlow AI.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 — Modern Architecture</a> (the monolith-first rule), <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo 5-Role Project 5.1 — Choosing an Architecture</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">5.2 — Modular Monolith Done Right</a> (introductory 5 boundary rules), and <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Monolith or Split by Numbers</a>: general pros/cons of starting monolithic vs splitting early. We will not repeat introductory monolith-vs-microservices bullet lists here — instead, this lesson goes deep into <strong>breaking module dependency cycles with Dependency Inversion, enforcing SQL table ownership statically, building a persistent in-process Event Publication Registry on <code>node:sqlite</code>, comparing Spring Modulith internals against Java 21 <code>javac</code> and TypeScript, and proving zero-edit extraction readiness</strong> on a brand-new <strong>LabFlow AI Equipment Lending, Penalties &amp; Notifications</strong> slice.</p></div>

<h3>1. Domain modules: why "Package by Feature" is not yet a Modular Monolith</h3>
<p>Think of a <strong>modern shopping mall</strong>. Every shop shares the same roof, electricity, fire-safety system, and front security entrance — just like all modules in a monolith share <strong>one deployable process</strong> and one CI/CD pipeline. Inside the mall, however, the electronics store (<code>inventory</code>), the rental counter (<code>lending</code>), the billing/fines desk (<code>penalties</code>), and the customer service booth (<code>notifications</code>) operate with strict walls: each shop has its own <strong>public counter</strong> and its own <strong>locked stockroom</strong>. A clerk from the rental counter can ask the electronics store’s counter to reserve an oscilloscope, but is <em>strictly forbidden</em> from walking into the electronics stockroom, grabbing boxes off the shelf, or editing the billing desk’s ledger directly.</p>

<p>Many teams organize Express or Spring Boot folders by feature (<code>features/inventory/</code>, <code>features/lending/</code>) and call it a "modular monolith". In reality, <strong>Package by Feature is only folder layout</strong>. A true <strong>Modular Monolith</strong> adds four non-negotiable architectural guarantees inside one deployable artifact:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Explicit Public API<br>&amp; Event Contracts</span><span class="lz-v">Other modules may import ONLY the module’s root facade (<code>index.ts</code> / Java root package) and published event contracts (<code>events.ts</code> / <code>@NamedInterface("events")</code>). Everything else is invisible.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Hidden Internal<br>Implementation</span><span class="lz-v">Repositories, SQL queries, ORM entities, and helper services live inside <code>internal/</code> (or package-private Java classes). Refactoring internals never breaks any other module.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Exclusive Data<br>Ownership</span><span class="lz-v">Each module owns its own tables (logical prefixes <code>inv_</code>, <code>lnd_</code>, <code>pen_</code>, <code>ntf_</code> or separate PostgreSQL schemas). Cross-module SQL <code>JOIN</code>s and foreign keys into another module’s tables are forbidden.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Automated CI<br>Verification</span><span class="lz-v">No manual honor system: CI runs Spring Modulith <code>ApplicationModules.of(...).verify()</code> (Java) or a <code>node:test</code> import + SQL + cycle auditor (TypeScript) on every pull request.</span></div>
</div>

<p>Compare the four stages of backend architecture across the dimensions that actually hurt when a project grows:</p>

<table>
<thead>
  <tr>
    <th>Dimension</th>
    <th>Layered Monolith (3.1)</th>
    <th>Package by Feature (3.1)</th>
    <th>Modular Monolith (3.2)</th>
    <th>Microservices (4.2)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Deployable units</strong></td>
    <td>1 process</td>
    <td>1 process</td>
    <td>1 process</td>
    <td>Many processes + network</td>
  </tr>
  <tr>
    <td><strong>Code boundaries</strong></td>
    <td>Horizontal layers only</td>
    <td>Folders by domain, often loose across folders</td>
    <td>Strict facade + hidden <code>internal/</code> + acyclic DAG</td>
    <td>Hard process &amp; network wall</td>
  </tr>
  <tr>
    <td><strong>Database ownership</strong></td>
    <td>All services query all tables freely</td>
    <td>Often still shared ORM models &amp; cross-feature JOINs</td>
    <td>1 DB engine, but strict table/schema ownership per module</td>
    <td>Separate database per service</td>
  </tr>
  <tr>
    <td><strong>Cross-module calls</strong></td>
    <td>Direct method calls anywhere</td>
    <td>Direct method calls</td>
    <td>Public API calls (sync) + In-process Domain Events (async/post-commit)</td>
    <td>HTTP/gRPC + Message Broker (Kafka/RabbitMQ)</td>
  </tr>
  <tr>
    <td><strong>Transactions</strong></td>
    <td>One ACID transaction</td>
    <td>One ACID transaction</td>
    <td>Local ACID + Event Publication Registry for side effects</td>
    <td>Eventual consistency, Outbox &amp; Saga (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Chapter 9</a>)</td>
  </tr>
  <tr>
    <td><strong>Extracting 1 module to a service</strong></td>
    <td>Very painful (months of untangling)</td>
    <td>Medium-hard (SQL JOINs &amp; cycles block split)</td>
    <td>Clean &amp; incremental (swap event/API adapter)</td>
    <td>Already split</td>
  </tr>
</tbody>
</table>

<p><strong>What if… a developer writes one "harmless" SQL <code>JOIN</code> inside <code>lending</code> that reads <code>inv_devices</code> and <code>pen_fines</code>?</strong> It works in 5 minutes during Sprint 2. Six months later, the <code>penalties</code> team renames <code>amount_vnd</code> to <code>fee_cents</code> or moves penalty storage to a dedicated schema — and <code>lending</code> crashes in production even though <code>lending</code> never changed! Worse, if you later need to extract <code>penalties</code> or <code>notifications</code> into a separate service, that hidden SQL <code>JOIN</code> permanently welds the two modules together. In a Modular Monolith, <strong>data encapsulation is just as strict as code encapsulation</strong>: if <code>lending</code> needs device metadata or borrower standing, it asks through a public API or port, never by peeking at another module’s tables.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Building a "Fake Modular Monolith" (clean folders, shared database spaghetti).</strong> Putting code into <code>modules/inventory/</code> and <code>modules/lending/</code> while letting every Prisma repository query every table in one giant <code>schema.prisma</code> gives you the <em>illusion</em> of modularity without the benefits. You get all the extra folders and boilerplate of a modular monolith, yet changing one table column still causes ripple failures across four modules. Always pair folder boundaries with strict table ownership and automated SQL/import checks (Demo 2 &amp; Demo 3).</p></div>

<h3>2. Enforcing boundaries automatically: Spring Modulith vs Node.js/TypeScript</h3>
<p>Architectural rules written only in a Notion wiki rot within two sprints. The breakthrough that popularized Modular Monoliths in the Java ecosystem is <strong>Spring Modulith</strong> (an official Spring project built on top of ArchUnit). Spring Modulith treats top-level packages directly under your main <code>@SpringBootApplication</code> package (e.g., <code>com.labflow.inventory</code>, <code>com.labflow.lending</code>, <code>com.labflow.penalties</code>, <code>com.labflow.notifications</code>) as <strong>Application Modules</strong>:</p>
<ul>
  <li><strong>Default encapsulation:</strong> Types in a module’s root package (<code>com.labflow.inventory.*</code>) form its public API. Types placed in <em>any</em> sub-package (such as <code>com.labflow.inventory.internal.*</code>) are strictly private to that module — even if the Java class is marked <code>public</code>!</li>
  <li><strong>Why <code>javac</code> alone is not enough (proven in Demo 4):</strong> For Node.js learners new to Java, <strong><code>package-private</code></strong> simply means omitting the <code>public</code> keyword on a class so only files in the <em>same</em> package can see it (and <strong><code>package-info.java</code></strong> is just a tiny metadata file inside a package folder that holds package-level annotations such as <code>@ApplicationModule</code>). Here is the 2-line contrast:</li>
</ul>

<pre><code class="language-java"><span class="tok-comment">// Inside package com.labflow.inventory:</span>
class InventoryStore {}         <span class="tok-comment">// NO "public" keyword = package-private (invisible to other packages)</span>
public class InventoryFacade {} <span class="tok-comment">// HAS "public" keyword = visible to every other package</span></code></pre>

<ul>
  <li>Once a real Java module grows to 15–30 classes and splits into sub-packages (<code>internal/</code>, <code>persistence/</code>), Java forces classes shared across those sub-packages to be marked <code>public</code> — and <code>javac</code> then happily allows <em>any other module</em> to import <code>com.labflow.inventory.internal.InventoryJdbcRepo</code>! Demo 4 proves this live with JDK 21’s real compiler (<code>Compiled: true</code>), showing why an automated verifier like Spring Modulith is mandatory.</li>
  <li><strong>Explicit allowed dependencies &amp; named interfaces:</strong> Using <code>@ApplicationModule(allowedDependencies = ...)</code> in <code>package-info.java</code> restricts exactly which modules a module may talk to, and <code>@NamedInterface("events")</code> exposes a specific sub-package (like event DTOs) cleanly without exposing internals.</li>
  <li><strong>Cycle detection &amp; living diagrams:</strong> <code>ApplicationModules.of(LabFlowApplication.class).verify()</code> automatically fails your JUnit build on any internal leak, undeclared dependency, or cyclic module graph — and <code>Documenter</code> generates up-to-date C4/PlantUML module diagrams directly from your code!</li>
</ul>

<p><em>(Illustrative Spring Boot / Spring Modulith snippet — not executed in this sandbox because Maven/Spring Modulith packages are not installed; the exact same verification rules and cycle/encapsulation checks run live in Node.js Demos 2–3 and Java 21 Demo 4 below.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative only (not executed in sandbox — requires spring-modulith-starter-test)</span>
<span class="tok-comment">// 1) src/main/java/com/labflow/lending/package-info.java</span>
@org.springframework.modulith.ApplicationModule(
    allowedDependencies = { "inventory" }
)
package com.labflow.lending;

<span class="tok-comment">// 2) src/main/java/com/labflow/lending/events/package-info.java</span>
@org.springframework.modulith.NamedInterface("events")
package com.labflow.lending.events;

<span class="tok-comment">// 3) src/test/java/com/labflow/ModularityVerificationTest.java</span>
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

class ModularityVerificationTest {
    @Test
    void verifiesModuleBoundariesAndGeneratesDocs() {
        var modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify(); <span class="tok-comment">// fails CI on internal leaks, undeclared deps, or cycles!</span>

        new Documenter(modules)
            .writeModulesAsPlantUml()
            .writeIndividualModulesAsPlantUml();
    }
}</code></pre>

<p>Now look at how we design the exact same 4-module architecture for <strong>LabFlow AI Equipment Lending</strong> in Node.js/TypeScript — paying special attention to the trickiest problem in real modular monoliths: <strong>avoiding a circular dependency between <code>lending</code> and <code>penalties</code></strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>inventory</code> &nbsp;(owns <code>inv_devices</code> · 0 module deps)</div><div class="lz-nsub">Leaf module. Exposes <code>InventoryModuleApi</code> in <code>index.ts</code> (<code>reserveForLoan</code>, <code>releaseFromLoan</code>, <code>getSummary</code>). Keeps <code>InventoryRepository</code> hidden inside <code>internal/</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>lending</code> &nbsp;(owns <code>lnd_loans</code> · depends ONLY on <code>inventory</code>)</div><div class="lz-nsub">Calls <code>inventory</code> synchronously to reserve/release hardware. Publishes <code>LoanCreated</code> &amp; <code>LoanReturnedOverdue</code> via <code>events.ts</code>. Defines the <code>BorrowerStandingPort</code> interface (DIP) so it NEVER imports <code>penalties</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>penalties</code> &nbsp;(owns <code>pen_fines</code> · depends ONLY on <code>lending</code>)</div><div class="lz-nsub">Listens to <code>LoanReturnedOverdue</code> to compute late fines without creating duplicate rows, emits <code>FineAssessed</code>, AND implements <code>lending</code>’s <code>BorrowerStandingPort</code> (wired at <code>bootstrap.ts</code>). Dependency arrow stays strictly one-way: <code>penalties &rarr; lending</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>notifications</code> &nbsp;(owns <code>ntf_deliveries</code> · depends on <code>lending</code>, <code>penalties</code> events)</div><div class="lz-nsub">Pure reactive consumer listening to <code>LoanCreated</code> and <code>FineAssessed</code>. Zero module depends on <code>notifications</code> — making it the easiest module to extract first if email/push load spikes.</div></div></div>
</div>

<p>Let us unpack the two core graph terms behind this design — <strong>Dependency Inversion (DIP)</strong> and <strong>DAG (Directed Acyclic Graph)</strong> — by comparing the dependency arrows before and after introducing <code>BorrowerStandingPort</code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Before DIP<br>(Cycle — Forbidden)</span><span class="lz-v"><code>lending</code> imports <code>penalties</code> directly (to check unpaid fines) <strong>AND</strong> <code>penalties</code> imports <code>lending/events.ts</code> (to hear overdue returns) &rarr; circular loop <code>lending &harr; penalties</code>. Neither module can be built, tested, or extracted on its own (caught by Demo 2 in <code>bad-monolith</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">After DIP<br>(One-way DAG)</span><span class="lz-v"><code>lending</code> defines its own tiny interface <code>BorrowerStandingPort</code> (imports <em>nothing</em> from <code>penalties</code>). <code>penalties</code> implements <code>BorrowerStandingPort</code> and listens to <code>lending/events.ts</code>, while <code>app/bootstrap.ts</code> wires them once at startup. Every arrow now points strictly one way — a <strong>DAG</strong> (a graph with zero cycles): <code>notifications &rarr; penalties &rarr; lending &rarr; inventory</code>.</span></div>
</div>

<p>Every Spring Modulith capability maps cleanly to Node.js/TypeScript (we will unpack row 6 — the persistent <strong>Event Publication Registry</strong> — step by step in Section 3 right below):</p>

<table>
<thead>
  <tr>
    <th>Modular Monolith Capability</th>
    <th>Spring Boot + Spring Modulith</th>
    <th>Node.js + TypeScript (LabFlow Demos 1–3)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Public module facade</strong></td>
    <td>Classes in module root package (<code>com.labflow.inventory</code>)</td>
    <td><code>modules/inventory/index.ts</code></td>
  </tr>
  <tr>
    <td><strong>Published event contracts</strong></td>
    <td><code>@NamedInterface("events")</code> sub-package</td>
    <td><code>modules/lending/events.ts</code></td>
  </tr>
  <tr>
    <td><strong>Private implementation</strong></td>
    <td><code>com.labflow.inventory.internal.*</code> (blocked by Modulith)</td>
    <td><code>modules/inventory/internal/*</code> (blocked by CI auditor)</td>
  </tr>
  <tr>
    <td><strong>Allowed dependency list</strong></td>
    <td><code>@ApplicationModule(allowedDependencies = {"inventory"})</code></td>
    <td><code>MODULE_MANIFEST.allowedDependencies</code> in <code>index.ts</code></td>
  </tr>
  <tr>
    <td><strong>Boundary &amp; cycle verification</strong></td>
    <td><code>ApplicationModules.of(App.class).verify()</code> in JUnit</td>
    <td><code>node --test 03-modular-monolith-fitness.test.ts</code> (or ESLint <code>eslint-plugin-boundaries</code> / Dependency Cruiser)</td>
  </tr>
  <tr>
    <td><strong>Resilient in-process events</strong></td>
    <td><code>@ApplicationModuleListener</code> + <code>event_publication</code> table</td>
    <td><code>InProcessEventBus</code> + <code>sys_event_publications</code> table in <code>node:sqlite</code> / PostgreSQL</td>
  </tr>
</tbody>
</table>

<div class="callout danger"><p><strong>Security &amp; attacker angle — three real risks when module boundaries leak inside a monolith:</strong></p>
<ol>
  <li><strong>Cross-module financial/policy tampering via shared DB privileges:</strong> If every module shares one PostgreSQL superuser role and queries every table freely, a SQL injection or logic bug inside a low-risk reporting/lending route can directly execute <code>UPDATE pen_fines SET status = 'PAID', amount_vnd = 0</code> — wiping a student’s unpaid lab fines without ever passing through <code>penalties</code>’ audit logic. <em>Defense:</em> enforce table ownership in CI (Demo 2) AND in production PostgreSQL create separate schemas/roles (<code>role_lending</code> has read/write ONLY on <code>lending.*</code>, zero permission on <code>penalties.*</code>).</li>
  <li><strong>Spoofed in-process events &amp; missing authorization context:</strong> If an HTTP controller lets untrusted request bodies directly emit arbitrary event types onto an unguarded event bus, an attacker could inject fake <code>penalties.fine_assessed</code> or fake payment-cleared events. <em>Defense:</em> only domain module APIs emit typed events after verifying invariants and authentication/authorization; event payloads carry validated immutable snapshots, never raw <code>req.body</code>.</li>
  <li><strong>Sensitive data leakage across weak facades:</strong> Exporting raw ORM/SQLite internal entities from <code>inventory/internal/</code> instead of explicit public DTOs (<code>EquipmentSummary</code>) leaks private columns (purchase cost, warranty keys, maintenance audit notes) into every caller and API response. <em>Defense:</em> keep repositories in <code>internal/</code> and return narrow public DTOs from <code>index.ts</code>.</li>
</ol></div>

<h3>3. In-process domain events: decoupling modules without a message broker</h3>
<p>Imagine a <strong>hospital operating room</strong> finishing a surgery. The surgeon does <em>not</em> leave the room to personally walk to the pharmacy, wait in line at the billing counter, and call the patient’s family before signing the surgery complete. Instead, the operating room posts a single factual announcement on the hospital’s internal board: <em>"Surgery Completed — Patient #42."</em> The pharmacy prepares medication, billing generates an invoice, and reception notifies the family independently. If the billing printer jams, the surgery is <strong>not</strong> undone — billing simply retries printing once the paper jam is cleared!</p>

<p>That is exactly how <strong>in-process domain events</strong> decouple modules inside a Modular Monolith — with zero Kafka or RabbitMQ cluster to operate:</p>
<ul>
  <li><strong>When to call a module’s Public API synchronously:</strong> Use synchronous calls when the caller needs an <em>immediate invariant check or state reservation</em> inside the same user action — for example, <code>lending</code> calls <code>inventory.reserveForLoan(deviceId)</code> so two students cannot borrow the same Rigol oscilloscope simultaneously, and checks <code>standingPort.canBorrow(studentId)</code> to block borrowers with unpaid fines immediately.</li>
  <li><strong>When to publish an in-process Domain Event:</strong> Use events for <em>downstream consequences</em> that belong to other domains — calculating late fines in <code>penalties</code> when a loan returns overdue, or sending confirmation/fine emails in <code>notifications</code>. <code>lending</code> does not even know <code>notifications</code> exists!</li>
</ul>

<p>However, naive in-process events hide a dangerous trap: if you just call Node’s built-in <code>EventEmitter.emit()</code> in memory, any listener exception either crashes the caller or silently drops the event if the server restarts. Both <strong>Spring Modulith</strong> and our LabFlow Node.js implementation solve this with a <strong>persistent Event Publication Registry</strong>.</p>

<p>Before walking through the five steps, lock in one crucial safety concept: <strong>idempotent</strong> means running the same operation <em>N</em> times produces the exact same result as running it once. For example, if a retry replays the same <code>LoanReturnedOverdue</code> event for loan <code>LN-001</code>, SQLite’s <code>INSERT OR IGNORE</code> (which inserts the row on the first run and silently skips duplicates on retries via a unique key) guarantees the student is fined 200,000 VND once — never double-charged 400,000 VND:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open local DB transaction</span><span class="lz-d"><code>lending</code> begins a SQLite/PostgreSQL transaction, updates <code>lnd_loans</code>, and calls <code>inventory.releaseFromLoan()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Stage event publications</span><span class="lz-d">Inside the <em>same</em> transaction, <code>InProcessEventBus</code> inserts one <code>INCOMPLETE</code> row per subscriber into <code>sys_event_publications</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">COMMIT atomically</span><span class="lz-d">Either both business state and event records commit together, or both roll back. Zero "ghost events" and zero "lost events".</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Post-commit dispatch</span><span class="lz-d">After commit, listeners run in isolation. If <code>notifications</code> throws <code>SMTP_TIMEOUT_504</code>, <code>lending</code> and <code>penalties</code> stay committed while the failed row stays <code>INCOMPLETE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Idempotent recovery</span><span class="lz-d">A periodic sweep (<code>republishIncomplete()</code>) retries only <code>INCOMPLETE</code> rows. Listeners guard with primary/unique keys (<code>INSERT OR IGNORE</code>) so retries never create duplicate fines or double emails.</span></div>
</div>

<p>In Spring Boot, <strong>Spring Modulith</strong> streamlines this pattern to a single annotation on the listener side — <code>@ApplicationModuleListener</code> (which composes <code>@Async</code> + <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> + <code>@TransactionalEventListener</code> after commit) — paired with a persistence starter (<code>spring-modulith-starter-jdbc</code> or <code>jpa</code> managing the <code>event_publication</code> table). <strong>Important default warning:</strong> Adding <code>@ApplicationModuleListener</code> and the starter only <em>persists</em> failed deliveries as incomplete — Spring Modulith does <strong>not</strong> automatically retry incomplete events by default! To actually republish them, you must either enable <code>spring.modulith.events.republish-outstanding-events-on-restart=true</code> (for single-instance restarts) or explicitly invoke the <code>IncompleteEventPublications</code> API (e.g., from a scheduled job calling <code>resubmitIncompletePublications(...)</code>), just like our explicit <code>republishIncomplete()</code> sweep in Demo 1. You will go even deeper into domain events in <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Lesson 7.4</a> and cross-service Transactional Outbox in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a>.</p>

<p><em>(Illustrative Spring Boot / Spring Modulith listener snippet — not executed in this sandbox; identical transactional staging, isolated SMTP crash, and idempotent recovery run live in Node.js Demo 1 below.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative only (not executed in sandbox — requires spring-modulith-starter-jdbc)</span>
package com.labflow.penalties;

import com.labflow.lending.events.LoanReturnedOverdueEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Service;

@Service
public class OverduePenaltyHandler {
    private final PenaltyRepository repo;
    private final ApplicationEventPublisher events;

    public OverduePenaltyHandler(PenaltyRepository repo, ApplicationEventPublisher events) {
        this.repo = repo;
        this.events = events;
    }

    <span class="tok-comment">// Runs AFTER lending commits, in its own REQUIRES_NEW transaction, tracked by Event Publication Registry</span>
    @ApplicationModuleListener
    void on(LoanReturnedOverdueEvent evt) {
        long amountVnd = evt.overdueDays() * evt.dailyFineVnd();
        if (repo.insertIdempotent(evt.loanId(), evt.studentId(), amountVnd)) {
            events.publishEvent(new FineAssessedEvent(evt.loanId(), evt.studentId(), amountVnd));
        }
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using bare in-memory <code>EventEmitter.emit()</code> for critical cross-module state changes.</strong> If <code>lending</code> commits a device return and emits <code>LoanReturnedOverdue</code> via Node’s plain <code>EventEmitter</code>, and either the listener throws or the container restarts 20 milliseconds later, that overdue event vanishes permanently from RAM. The device is marked returned, no fine is ever recorded, and your database is silently inconsistent. Always persist critical module events in the same local transaction via an Event Publication table (and make listeners idempotent) — the exact foundation that later turns cleanly into a Transactional Outbox if you extract a module!</p></div>

<h3>4. Modular monolith as the stepping stone to microservices (real-world evidence &amp; cuongthai.com)</h3>
<p>Martin Fowler’s well-known <em>MonolithFirst</em> essay (2015) — and Sam Newman’s guidance — exists for a practical reason: <strong>you rarely know the true domain boundaries on Day 1</strong>. Moving a function or reshaping a boundary inside a Modular Monolith takes one afternoon of IDE refactoring and one PR. Moving a boundary across two deployed microservices requires API versioning, dual writes, data backfill migrations, and coordinated rollouts across repositories.</p>

<p>Even better: when a real scaling, fault-isolation, or team-autonomy trigger finally arrives, a disciplined Modular Monolith turns microservice extraction into a calm, 4-step mechanical procedure instead of a scary rewrite:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Verify zero leaks &amp; zero SQL JOINs</span><span class="lz-d">CI confirms the target module (e.g., <code>notifications</code>) has zero external callers into <code>internal/</code>, zero cycles, and zero foreign SQL references.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Isolate schema &amp; DB role</span><span class="lz-d">Move <code>ntf_*</code> tables into their own PostgreSQL schema (or database) accessed via a dedicated connection pool — still inside one process.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Swap in-process bus for async bridge</span><span class="lz-d">Replace the in-process listener registration with a bridge that forwards staged events to a queue/HTTP endpoint (proven in Demo 1 Flow E: <strong>0 lines changed</strong> in <code>lending</code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Deploy module independently</span><span class="lz-d">Extract the <code>modules/notifications/</code> folder into its own container/service, keeping the exact same event contracts and idempotent consumer logic.</span></div>
</div>

<p>Real engineering organizations have documented why respecting modular boundaries inside a monolith beats premature microservices:</p>
<ul>
  <li><strong>Shopify — <em>Deconstructing the Monolith</em> (2019, Shopify Engineering blog):</strong> Rather than smashing their massive Ruby on Rails monolith into hundreds of microservices, Shopify invested heavily in organizing internal domain components with strict boundary tooling inside the monolith to maximize developer productivity while preserving simple deployment and local development.</li>
  <li><strong>Segment — <em>Goodbye Microservices</em> (2018, Segment official blog):</strong> Segment openly documented how splitting their data-destination workers into many small microservices caused escalating operational overhead — every shared library fix meant testing and deploying dozens of repos, and tail-latency/queue bottlenecks multiplied — leading them to consolidate back into a single well-structured service.</li>
  <li><strong>Amazon Prime Video — Audio/Video Monitoring Service (2023, Prime Video Tech blog):</strong> The Prime Video engineering team reported that moving one specific high-throughput audio/video quality-monitoring workflow from distributed serverless/microservices components into a single-process modular service eliminated intermediate state-storage and serialization bottlenecks — and the Prime Video team reported reducing infrastructure costs by over 90% for this specific workflow. <em>Important caveat:</em> that is one workload’s concrete engineering trade-off reported by the Prime Video team — not a blanket claim that "microservices are always more expensive."</li>
</ul>

<div class="note-ct"><p><strong>Real-world grounding on <code>cuongthai.com</code> (from actual operations):</strong></p>
<ul>
  <li><strong>Why Modular Monolith fits a single 6 GB RAM VPS:</strong> <code>cuongthai.com</code> runs Cloudflare &rarr; nginx &rarr; Docker Compose on one 6 GB RAM VPS (Next.js, Express + TypeScript, PostgreSQL via Prisma, Redis, Cloudflare R2). Splitting Express into 4–5 Node microservices would burn RAM on duplicate Node processes, Prisma engines, and connection pools — and multiply deployment risk (remember the real <code>03/07/2026</code> and <code>06/07/2026</code> concurrent deploy races that caused HTTP 500s and <code>Exited (137)</code> OOM/orphan containers, plus two separate <code>18/08/2026</code> incidents: one deploy aborted mid-way by <code>no space left on device</code> when building Next.js dropped VPS disk to 1.8 GB, and another where building the backend with the wrong Alpine/<code>musl</code> Dockerfile against a <code>glibc</code> Prisma engine triggered an infinite restart loop and ~7 minutes of HTTP 502).</li>
  <li><strong>Real domain modules coexisting safely in one backend:</strong> Inside <code>cuongthai.com</code>, features like <strong>CT Work</strong> (the built-in project management module with AI agent task leases and a 60-second expiry scanner) live cleanly alongside courses and media APIs without needing separate network services. Meanwhile, external side effects are strictly walled off: after the <code>10/10/2026</code> incident (local test/dev hitting real R2 storage and sending real emails), storage and email adapters were isolated behind mandatory non-production sandboxes, and all AI calls route through one gateway mapped by task.</li>
</ul></div>

<p><em>Looking ahead:</em> You will compare distributed styles and service-sizing economics in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Lesson 4.2 (Microservices)</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5 (Choosing a Style)</a>, and the large-scale operational trade-off between modular monoliths and microservices will also be covered in depth in the upcoming System Design lesson <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3 — Modular monolith and microservices, honestly</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Letting a <code>shared/</code> or <code>common/</code> folder become a hidden monolith-inside-the-monolith.</strong> When teams forbid direct imports between modules, tired developers sometimes move domain entities, repositories, and business helpers into <code>shared/</code> "so everyone can import them." Within months, <code>shared/</code> holds half your domain logic and every module is secretly coupled again! Keep <code>shared/</code> tiny and purely technical (like <code>event-bus.ts</code>, clock, logger, ID types) — never put domain business rules or domain tables inside <code>shared/</code>.</p></div>

<h3>5. Hands-on walkthrough: running all 4 demos in Node.js/TypeScript and Java 21</h3>
<p>Every demo below runs locally with <strong>zero external npm packages</strong> on Node 22+ (direct <code>node file.ts</code> execution is enabled by default in Node 22.18+ and 23.6+; on older Node 22 releases add <code>--experimental-strip-types</code>; built-in <code>node:sqlite</code> requires Node 22.13+ / 23.4+). All outputs shown below were captured from real executions on the authoring machine (<code>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</code> — timing numbers on your machine will vary slightly).</p>

<h4>Demo 1 — Full 4-module LabFlow Modular Monolith on <code>node:sqlite</code> (atomic events, SMTP crash recovery &amp; zero-edit extraction)</h4>
<p>The codebase under <code>chay/swarch-3-2-modular-monolith/app/</code> implements <code>inventory</code>, <code>lending</code>, <code>penalties</code>, and <code>notifications</code> with separate table prefixes (<code>inv_</code>, <code>lnd_</code>, <code>pen_</code>, <code>ntf_</code>), <code>BorrowerStandingPort</code> (breaking the <code>lending &harr; penalties</code> cycle), and <code>InProcessEventBus</code> backed by <code>sys_event_publications</code>. Inspect the core transaction + post-commit dispatch pattern in <code>app/modules/lending/index.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/swarch-3-2-modular-monolith/app/modules/lending/index.ts</span>
export const MODULE_MANIFEST = {
  name: 'lending',
  ownedTablePrefixes: ['lnd_'],
  allowedDependencies: ['inventory'],
};

<span class="tok-comment">// DIP port owned by lending -&gt; breaks lending &lt;-&gt; penalties cycle</span>
export interface BorrowerStandingPort {
  canBorrow(studentId: string): { allowed: boolean; reason?: string };
}

<span class="tok-comment">// Inside returnDevice(loanId, overdueDays):</span>
this.db.exec('BEGIN');
try {
  this.repo.markReturned(loanId, overdueDays);
  this.inventory.releaseFromLoan(loan.deviceId);
  if (overdueDays &gt; 0) {
    const evt = this.bus.createEnvelope('lending', LENDING_EVENTS.LOAN_RETURNED_OVERDUE, {
      loanId, studentId: loan.studentId, deviceId: loan.deviceId,
      overdueDays, dailyFineVnd: device.dailyFineVnd,
    });
    eventId = evt.id;
    this.bus.stagePublication(evt); <span class="tok-comment">// staged atomically in same SQLite TX!</span>
  }
  this.db.exec('COMMIT');
} catch (err) {
  this.db.exec('ROLLBACK');
  throw err;
}
<span class="tok-comment">// Listeners run AFTER COMMIT: an SMTP crash in notifications cannot roll back lending/penalties</span>
const dispatch = eventId ? this.bus.dispatchAfterCommit(eventId) : { delivered: [], failed: [] };</code></pre>

<pre><code class="language-bash">node chay/swarch-3-2-modular-monolith/01-modular-monolith-runtime.ts</code></pre>

<div class="out">=== LabFlow AI Modular Monolith — Runtime &amp; Event Publication Demo ===

[Flow A] Checkout OSC-RIGOL-01 for SE181001:
  result=OK loanId=LN-001 deviceStatus=LOANED
  dispatched=lending.loan_created-&gt;notifications failed=0

[Flow B] Return LN-001 with 4 overdue days while SMTP is DOWN:
  returnResult=OK deviceStatus=AVAILABLE
  pub EVT-0001::notifications | lending.loan_created | status=COMPLETED | attempts=1 | err=-
  pub EVT-0002::penalties | lending.loan_returned_overdue | status=COMPLETED | attempts=1 | err=-
  pub EVT-0003::notifications | penalties.fine_assessed | status=INCOMPLETE | attempts=1 | err=SMTP_TIMEOUT_504

[Flow C] SE181001 tries to borrow STM32-KIT-04 while fine is unpaid:
  result=BLOCKED reason=UNPAID_FINE:200000_VND deviceStatus=AVAILABLE

[Flow D] SMTP recovers -&gt; republishIncomplete() sweep #1 and #2 (idempotency check):
  sweep#1 delivered=penalties.fine_assessed-&gt;notifications failed=0
  sweep#2 delivered=none failed=0
  total notification rows=2
  delivery EVT-0001 | IN_PROCESS_EMAIL | SE181001@fpt.edu.vn | [LabFlow] Checked out OSC-RIGOL-01 (due 2026-12-10)
  delivery EVT-0003 | IN_PROCESS_EMAIL | SE181001@fpt.edu.vn | [LabFlow] Overdue fine 200000 VND for LN-001

[Flow E] Extracting notifications to an external-queue adapter (0 lines changed in lending):
  checkout SE182045 result=OK loanId=LN-002
  externalQueueCount=1
  externalMessage={"topic":"labflow.notifications.v1","eventId":"EVT-0004","payload":{"loanId":"LN-002","studentId":"SE182045","deviceId":"STM32-KIT-04","deviceName":"STM32 Nucleo IoT Kit","dueDate":"2026-12-18"}}</div>

<p>Read those five flows carefully! In <strong>Flow B</strong>, <code>notifications</code> crashes with <code>SMTP_TIMEOUT_504</code>, yet <code>LN-001</code> is returned, <code>OSC-RIGOL-01</code> becomes <code>AVAILABLE</code>, <code>penalties</code> assesses the <code>200,000 VND</code> fine, and <code>EVT-0003::notifications</code> stays safely persisted as <code>INCOMPLETE</code>. In <strong>Flow C</strong>, <code>SE181001</code> is immediately blocked from borrowing another kit via <code>BorrowerStandingPort</code> with zero circular import. In <strong>Flow D</strong>, recovery delivers the missing email once and a second sweep delivers <code>none</code> (idempotent!). And in <strong>Flow E</strong>, <code>notifications</code> is bridged to an external queue payload with <strong>zero lines changed inside <code>lending</code></strong>.</p>

<h4>Demo 2 — Static Boundary, SQL Table Ownership &amp; Cycle Auditor (TypeScript equivalent of Spring Modulith <code>verify()</code>)</h4>
<p>Demo 2 scans both our clean <code>app/modules/</code> and a deliberately corrupted <code>bad-monolith/modules/</code> (which commits all four classic modular monolith sins: internal file leak, circular dependency <code>lending &harr; penalties</code>, undeclared dependency, and cross-module SQL <code>JOIN</code> across <code>inv_devices</code> and <code>pen_fines</code>).</p>

<pre><code class="language-bash"><span class="tok-comment"># Runs chay/swarch-3-2-modular-monolith/02-module-boundary-and-sql-auditor.ts</span>
<span class="tok-comment"># Checks: 1) internal/ import leaks  2) allowedDependencies manifest</span>
<span class="tok-comment">#         3) SQL table prefix ownership  4) DFS module cycle detection + topological order</span>
node chay/swarch-3-2-modular-monolith/02-module-boundary-and-sql-auditor.ts</code></pre>

<div class="out">=== Audit: app/modules (Clean LabFlow Modular Monolith) ===
Modules (4): inventory, lending, notifications, penalties
Dependency graph:
  inventory -&gt; [none]
  lending -&gt; [inventory]
  notifications -&gt; [lending, penalties]
  penalties -&gt; [lending]
Topological build/extraction order: inventory -&gt; lending -&gt; penalties -&gt; notifications
Verdict: PASS (0 violations)

=== Audit: bad-monolith/modules (Fake Modular Monolith) ===
Modules (4): inventory, lending, notifications, penalties
Dependency graph:
  inventory -&gt; [notifications]
  lending -&gt; [inventory, penalties]
  notifications -&gt; [none]
  penalties -&gt; [lending]
Topological build/extraction order: NONE (cycle present)
Verdict: FAIL (6 violations)
  - [UNDECLARED_DEPENDENCY] inventory/index.ts: depends on 'notifications', not listed in allowedDependencies=[]
  - [INTERNAL_IMPORT_LEAK] lending/index.ts: imports inventory/internal/inventory.repo.ts directly (only index.ts or events.ts are public)
  - [UNDECLARED_DEPENDENCY] lending/index.ts: depends on 'penalties', not listed in allowedDependencies=[inventory]
  - [CROSS_MODULE_SQL_ACCESS] lending/index.ts: SQL accesses table 'inv_devices' owned by module 'inventory' (prefix 'inv_')
  - [CROSS_MODULE_SQL_ACCESS] lending/index.ts: SQL accesses table 'pen_fines' owned by module 'penalties' (prefix 'pen_')
  - [MODULE_CYCLE] lending/index.ts: cyclic module dependency detected: lending -&gt; penalties -&gt; lending</div>

<h4>Demo 3 — Six Automated CI Fitness Gates using <code>node:test</code></h4>
<p>Turning the auditor and event-recovery check into automated <code>node:test</code> assertions gives your Node/TypeScript repository the exact same continuous guardrails that <code>ModularityVerificationTest</code> gives Spring Boot:</p>

<pre><code class="language-bash">node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts</code></pre>

<div class="out">✔ Gate 1: No module imports another module internal/ files (0.473833ms)
✔ Gate 2: Module dependency graph is strictly acyclic (DAG) (0.409291ms)
✔ Gate 3: Every cross-module dependency is declared in MODULE_MANIFEST.allowedDependencies (0.06225ms)
✔ Gate 4: Strict SQL table ownership (no cross-module FROM/JOIN/UPDATE) (0.063542ms)
✔ Gate 5: Event Publication Registry survives listener failure and recovers idempotently (1.681666ms)
✔ Gate 6: Negative test — auditor reliably detects all 4 boundary violation classes in bad-monolith (0.09825ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 102.166458</div>

<h4>Demo 4 — Pure Java 21 Verifier &amp; Real <code>javac</code> Proof (Why Spring Modulith Is Needed Beyond <code>package-private</code>)</h4>
<p>Run this pure JDK 21 program to witness two critical Java compiler facts side by side: <code>javac</code> blocks cross-module access to a root-package <code>package-private</code> class (<code>InventoryStore</code>), yet <em>allows</em> cross-module access to a <code>public</code> class inside a <code>.internal</code> sub-package (<code>com.labflow.inventory.internal.InventoryJdbcRepo</code>) — which is why Spring Modulith’s structural verifier is essential!</p>

<pre><code class="language-bash"><span class="tok-comment"># Run with your JDK 21 &#96;java&#96; binary (on macOS Homebrew, e.g. openjdk@21/bin/java)</span>
java chay/swarch-3-2-modular-monolith/04-JavaModuleBoundaryVerifier.java</code></pre>

<div class="out">=== Java 21 Module Boundary &amp; Encapsulation Verifier ===

[Scan: clean (Spring Modulith layout)] files=4 modules=[inventory, lending, penalties]
  inventory -&gt; []
  lending -&gt; [inventory]
  penalties -&gt; [lending]
  Verdict: PASS (0 violations)

[Scan: bad-subpackage (public class inside .internal)] files=2 modules=[inventory, lending]
  inventory -&gt; []
  lending -&gt; [inventory]
  Verdict: FAIL (1 violation)
    - INTERNAL_SUBPACKAGE_LEAK: lending/LeakyLendingController.java imports com.labflow.inventory.internal.InventoryJdbcRepo

--- Real JDK 21 javac test #1: package-private in root package ---
  Compiled: false
  javac [ERROR]: com.labflow.inventory.InventoryStore is not public in com.labflow.inventory; cannot be accessed from outside package
  javac [ERROR]: com.labflow.inventory.InventoryStore is not public in com.labflow.inventory; cannot be accessed from outside package
  javac [ERROR]: com.labflow.inventory.InventoryStore is not public in com.labflow.inventory; cannot be accessed from outside package

--- Real JDK 21 javac test #2: public class in .internal sub-package ---
  Compiled: true</div>

<h3>6. Trade-offs &amp; Architecture Decision Record: ADR-0020 for LabFlow AI</h3>
<p>A Modular Monolith is an extraordinary sweet spot, yet like every architectural style it is a <strong>trade-off</strong>, never a magic bullet:</p>

<table>
<thead>
  <tr>
    <th>What You Gain</th>
    <th>What You Pay</th>
    <th>When NOT to Use Modular Monolith (LabFlow examples)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Strong encapsulation without network latency:</strong> In-process method calls + typed domain events run in microseconds with zero HTTP retries or distributed tracing overhead.</td>
    <td><strong>Shared process blast radius:</strong> A memory leak or unhandled OOM crash in one module still restarts all modules in the same Node/JVM process.</td>
    <td><strong>Tiny throwaway CRUD prototype:</strong> A 1-week hackathon app with 2 tables and 1 developer should stick to a clean thin layered app (Lesson 3.1) rather than writing manifests and event tables.</td>
  </tr>
  <tr>
    <td><strong>Simple 1-artifact deployment:</strong> Fits cleanly on a single 6 GB RAM VPS (like <code>cuongthai.com</code> and LabFlow SEP490) with one CI pipeline and local ACID transactions.</td>
    <td><strong>Uniform scaling &amp; single runtime stack:</strong> You cannot scale <code>inventory</code> and an AI/IoT heavy processor to different CPU/GPU counts independently inside one process.</td>
    <td><strong>Polyglot or extreme-burst workloads:</strong> LabFlow AI’s future heavy Python/CUDA model inference or high-frequency IoT ingestion pipeline belongs in a separate worker/service once it threatens core booking latency (Chapter 4).</td>
  </tr>
  <tr>
    <td><strong>Cheap refactoring &amp; clean extraction path:</strong> Moving a boundary takes 1 PR; extracting a bounded module later requires swapping only its adapter (Demo 1 Flow E).</td>
    <td><strong>Discipline overhead:</strong> Teams must honor table ownership (no convenient cross-module SQL <code>JOIN</code>s), write explicit public DTOs, and keep CI fitness tests green.</td>
    <td><strong>Large multi-squad org needing independent release trains:</strong> When multiple squads repeatedly get stuck behind a shared deploy queue and block one another’s releases, the need for independent deployability pushes you toward service-based or microservices (Chapter 4 &amp; Conway’s Law in <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Lesson 12.1</a>).</td>
  </tr>
  <tr>
    <td><strong>Single database server &amp; local ACID transactions:</strong> Straightforward backups, low operational overhead, and atomic business writes plus event staging without distributed 2PC.</td>
    <td><strong>Shared DB connection pool contention:</strong> When all modules share one database connection pool, a slow query or runaway batch job in one module can exhaust every connection and starve critical modules like <code>lending</code> — mitigate by configuring separate connection pools or strict query timeouts per module, and watch this operational boundary closely.</td>
    <td><strong>Hard data-plane &amp; SLA isolation:</strong> When a heavy analytics or webhook module must never compete for the same DB connections or disk IOPS as a latency-sensitive core, isolate its pool first and extract it to its own service + database if contention persists.</td>
  </tr>
</tbody>
</table>

<p>Following directly after <code>ADR-0019</code> (from Lesson 3.1), here is the complete MADR recording LabFlow AI’s move to a Modular Monolith:</p>

<pre><code class="language-text"># ADR-0020: Adopt Domain-Partitioned Modular Monolith with In-Process Event Publication Registry for LabFlow AI Core

- Status: Accepted (supersedes structural details of ADR-0019 as core domains expand)
- Date: 2026-12-06
- Deciders: LabFlow AI Architecture Team (SEP490 Capstone)
- Context: LabFlow AI now spans multiple interacting domains (rooms/certifications, hardware
  inventory, equipment lending, overdue penalties, notifications, and upcoming IoT/AI). Running
  on one 6 GB RAM VPS with a 4–5 student team, splitting into 4+ microservices would waste RAM,
  add Docker/broker failure modes, and slow feature delivery. However, plain Package-by-Feature
  alone risks cross-feature SQL JOINs, circular dependencies (lending &lt;-&gt; penalties), and
  lost side effects when SMTP/external calls fail.

### Decision Drivers
- Enforce strict domain &amp; data boundaries so any module can later be extracted cleanly.
- Keep local deployment, debugging, and transactions simple for a small student/OJT team.
- Isolate non-critical side effects (email/push notifications) from core lending transactions.

### Considered Options
1. Modular Monolith with explicit index.ts/events.ts facades, owned table prefixes/schemas,
   DIP ports to prevent cycles, and a persistent Event Publication Registry (CHOSEN).
2. Stay on loose Package-by-Feature with shared Prisma queries and plain EventEmitter.
3. Split immediately into 4 separate Express/Spring Boot microservices + Kafka broker.

### Decision Outcome
Chosen Option 1. Each domain module owns exclusive table prefixes (inv_, lnd_, pen_, ntf_ in
local SQLite; dedicated PostgreSQL schemas in production), exposes only index.ts + events.ts,
declares allowedDependencies, breaks cycles via DIP ports (BorrowerStandingPort), and stages
cross-module events atomically in sys_event_publications before post-commit dispatch.

### Consequences
- Good, because all 4 core modules deploy in 1 container, run 6 CI fitness gates in ~102 ms
  (measured on macOS arm64, Node v26.8.1), and isolate SMTP outages without rolling back loans.
- Good, because notifications can be extracted to an external queue/worker with 0 edits inside
  lending or penalties (verified in Demo 1 Flow E).
- Bad, because cross-module reporting views cannot use ad-hoc SQL JOINs directly across module
  tables (must call public APIs or build dedicated read projections — previewing CQRS in 9.4).
- Revisit trigger: Extract a module into an independent deployable service (Chapter 4) when
  (a) a module’s CPU/memory load threatens core booking p95 latency, (b) it requires a different
  runtime (e.g., Python AI worker), or (c) team splits into 2+ squads needing independent deploys.

### Confirmation
Verified on every PR via &#96;node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts&#96;
(6/6 gates green) and &#96;java chay/swarch-3-2-modular-monolith/04-JavaModuleBoundaryVerifier.java&#96;.</code></pre>

<h3>7. How companies do it in practice</h3>
<ul>
  <li><strong>In Spring Boot enterprise teams (FPT Software, fintech, e-commerce):</strong> Modern Java teams increasingly pair <strong>Spring Boot 3 + Spring Modulith + ArchUnit</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>) with <strong>PostgreSQL schema-per-module</strong> (e.g., <code>lending.loans</code>, <code>penalties.fines</code>, each module using its own Flyway/Liquibase migration folder and ideally separate DB roles). Every PR runs <code>ApplicationModules.of(...).verify()</code> and checks in auto-generated PlantUML module diagrams so architecture documentation never drifts from code.</li>
  <li><strong>In Node.js / TypeScript product teams:</strong> Since TypeScript has no native package-private keyword across folders, engineering teams enforce modular monolith rules in CI using <strong>ESLint <code>eslint-plugin-boundaries</code></strong>, <strong>Dependency Cruiser</strong>, <strong>Nx module boundary tags</strong>, or custom <code>node:test</code> scanners like Demo 3 — paired with separate Prisma schemas or dedicated repository boundaries per module.</li>
  <li><strong>How cross-module reporting screens work in real companies:</strong> When a PM asks for an Admin Dashboard combining <code>lnd_loans</code> + <code>inv_devices</code> + <code>pen_fines</code>, teams do <em>not</em> break module ownership with ad-hoc JOINs inside <code>lending</code>. Instead, they either compose public read APIs at an aggregation/BFF layer (for small lists) or maintain a dedicated <strong>Read Model / Reporting Module</strong> fed by domain events (a pattern you will master in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Lesson 9.4 — CQRS</a>).</li>
  <li><strong>Where this connects next in the course:</strong> Next in Chapter 3, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Lesson 3.3</a> covers Microkernel (Plug-in) architecture, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Lesson 3.4</a> covers Pipeline (Pipes and Filters), and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> synthesizes Chapter 3 into Milestone 3. Later, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Lesson 6.3 (Bounded Contexts)</a> gives you the strategic DDD lens for choosing <em>where</em> to draw module walls, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Lesson 9.3</a> scales our Event Publication table into a full distributed Transactional Outbox.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT — "What is the real difference between organizing folders by feature (Package by Feature) and a true Modular Monolith?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Package by Feature only groups files into folders by domain; without extra rules, features still freely import each other’s repositories and run cross-feature SQL JOINs. A true Modular Monolith adds four strict guarantees inside one deployable unit: explicit public facades (hidden <code>internal/</code>), exclusive data/table ownership per module, acyclic module dependencies (often using in-process domain events), and automated CI boundary verification (Spring Modulith / ArchUnit / Node boundary tests).</li>
      <li><em>Follow-up "why" question:</em> "Why forbid SQL <code>JOIN</code>s between two modules if they sit in the same PostgreSQL database anyway?" &rarr; Because a direct SQL JOIN couples Module A to Module B’s private schema; changing one column breaks Module A and makes extracting either module later nearly impossible.</li>
      <li><em>Common mistake:</em> Saying "Modular Monolith means each module runs in its own Docker container" (that is already distributed services, not a monolith).</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 years — "Module A (<code>lending</code>) needs to check unpaid fines from Module B (<code>penalties</code>), while Module B listens to overdue return events from Module A. That creates a circular dependency — how do you break it?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Apply <strong>Dependency Inversion (DIP)</strong> at the module boundary: <code>lending</code> defines a narrow port interface (<code>BorrowerStandingPort</code>) inside its own public contract, and <code>penalties</code> implements that interface while subscribing to <code>lending</code>’s events. The application composition root (<code>bootstrap.ts</code> or Spring DI container) wires them together at startup — keeping dependencies strictly one-way (<code>penalties &rarr; lending</code>) with zero cycle.</li>
      <li><em>Follow-up "why" question:</em> "What is another valid way to break that cycle if you don’t want a synchronous call at all?" &rarr; Have <code>lending</code> maintain a tiny local read projection of blocked student IDs updated asynchronously via <code>FineAssessed</code> / <code>FinePaid</code> events, or extract a small shared standing module if business rules warrant it — trading immediate consistency for full decoupling.</li>
      <li><em>Common mistake:</em> Merging <code>lending</code> and <code>penalties</code> into one giant module immediately, or dumping both services into a <code>shared/</code> folder.</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 years — "Why is a plain in-memory <code>EventEmitter</code> (or synchronous Spring <code>ApplicationEvent</code>) risky for cross-module domain events, and how does Spring Modulith fix it?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> A synchronous listener runs inside the publisher’s transaction — if SMTP times out in <code>notifications</code>, it can roll back a valid equipment return in <code>lending</code>. Conversely, a fire-and-forget async <code>EventEmitter</code> loses events permanently if the process crashes right after commit. Spring Modulith’s <code>@ApplicationModuleListener</code> (paired with a JDBC/JPA persistence starter) solves both by persisting an <code>INCOMPLETE</code> row in the <code>event_publication</code> table inside the publisher’s transaction and dispatching asynchronously after commit in a <code>REQUIRES_NEW</code> transaction. Crucially, Spring Modulith does <strong>not</strong> automatically republish incomplete events by default: you must enable <code>spring.modulith.events.republish-outstanding-events-on-restart=true</code> or invoke the <code>IncompleteEventPublications</code> API (e.g., from a scheduled job) so failed rows are retried idempotently.</li>
      <li><em>Follow-up "why" question:</em> "What extra requirement does that recovery retry put on every listener?" &rarr; Every listener must be <strong>idempotent</strong> (e.g., unique constraint on <code>source_event_id</code> or <code>loan_id</code>) because a crash right after sending an email and before marking the publication <code>COMPLETED</code> will replay the event once.</li>
      <li><em>Common mistake:</em> Saying "just wrap the listener in <code>try/catch</code> and log the error" — logging an error still silently loses the penalty or notification forever.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "Your VP asks: ‘If we start with a Modular Monolith now, won’t we regret it and have to rewrite everything when we need Microservices?’ How do you answer?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> The opposite is true: a disciplined Modular Monolith is the fastest, lowest-risk path <em>to</em> microservices because it lets you validate domain boundaries cheaply in one process while enforcing strict facades, zero cycles, separate table/schema ownership, and persisted domain events. When a measurable trigger hits (independent scaling, polyglot runtime, or squad release contention), extracting one module means swapping its in-process event/API adapter for a queue or HTTP bridge without rewriting callers — whereas splitting prematurely before boundaries stabilize risks ending up with a costly distributed monolith. In industry practice, Shopify chose to modularize internally inside its monolith, and Segment consolidated its microservices back into a single service to cut operational and multi-repo overhead.</li>
      <li><em>Follow-up "why" question:</em> "How do you prove to leadership today that a module really IS extractable rather than just hoping?" &rarr; Show them three concrete artifacts: CI boundary &amp; cycle tests green on every PR, separate DB schemas/roles per module with zero cross-schema SQL queries, and an event-driven interface tested behind an adapter swap (like Flow E in our demo).</li>
      <li><em>Common mistake:</em> Promising "zero effort to extract later" — be honest that extraction still requires adding network timeouts, observability, and distributed deployment pipelines, which is exactly why you only extract modules that earn that cost.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-3-2-modular-monolith/01-modular-monolith-runtime.ts</code> and trace Flows A through E: verify that <code>EVT-0003::notifications</code> stays <code>INCOMPLETE</code> when SMTP fails in Flow B, that <code>SE181001</code> is blocked in Flow C with <code>UNPAID_FINE:200000_VND</code>, and that Flow D’s second recovery sweep delivers <code>none</code>.</li>
  <li>Run <code>node chay/swarch-3-2-modular-monolith/02-module-boundary-and-sql-auditor.ts</code> and inspect all 6 violations found in <code>bad-monolith/modules/</code> vs 0 violations in <code>app/modules/</code>.</li>
  <li>Intentionally break two modular monolith rules in <code>chay/swarch-3-2-modular-monolith/app/modules/lending/index.ts</code>: (a) temporarily add <code>import { PenaltiesModuleApi } from '../penalties/index.ts';</code> and (b) add a comment or dummy string <code>const leak = 'SELECT * FROM pen_fines';</code>. Run <code>node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts</code> and watch Gates 2, 3, and 4 immediately turn RED!</li>
  <li>Revert <code>app/modules/lending/index.ts</code> back to clean state, then run both <code>node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts</code> and <code>java chay/swarch-3-2-modular-monolith/04-JavaModuleBoundaryVerifier.java</code> (using your JDK 21 binary).</li>
</ol>
<p><strong>Done when:</strong> You observed Gates 2, 3, and 4 fail during your intentional break, reverted <code>lending/index.ts</code>, confirmed <code>03-modular-monolith-fitness.test.ts</code> reports <code>pass 6 / fail 0</code>, and verified Demo 4 shows <code>Compiled: false</code> for root package-private <code>InventoryStore</code> vs <code>Compiled: true</code> + <code>INTERNAL_SUBPACKAGE_LEAK</code> for <code>InventoryJdbcRepo</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Modular Monolith</span><span class="v">A single deployable application partitioned internally into strictly encapsulated domain modules with exclusive data ownership and automated boundary checks.</span></div>
  <div class="kv"><span class="k">Public Module Facade</span><span class="v">The narrow entry surface (<code>index.ts</code> / <code>events.ts</code> or Spring Modulith root package) that external modules are permitted to import.</span></div>
  <div class="kv"><span class="k">Data / Table Ownership</span><span class="v">The rule that only one module may read or write its own tables/schema; other modules must go through its public API or domain events, never cross-module SQL JOINs.</span></div>
  <div class="kv"><span class="k">Spring Modulith</span><span class="v">An official Spring project that detects module boundaries, enforces internal encapsulation and acyclic dependencies via <code>ApplicationModules.of(...).verify()</code>, generates docs, and provides a persistent Event Publication Registry.</span></div>
  <div class="kv"><span class="k">Event Publication Registry</span><span class="v">A database table (e.g., <code>sys_event_publications</code> / <code>event_publication</code>) written in the publisher’s transaction to track incomplete in-process event deliveries for idempotent retry after failures.</span></div>
  <div class="kv"><span class="k">Dependency Cycle (Module Cycle)</span><span class="v">When Module A depends on Module B and Module B (directly or transitively) depends back on Module A, destroying independent understanding and extractability.</span></div>
  <div class="kv"><span class="k">Distributed Monolith</span><span class="v">A worst-of-both-worlds anti-pattern where tightly coupled modules are split over a network, paying microservices latency/ops costs without independent deployability.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Modular Monolith = strong domain walls inside one deployment unit:</strong> Go beyond Package-by-Feature by enforcing explicit public facades, hidden <code>internal/</code> implementations, exclusive table/schema ownership, and zero module cycles.</li>
  <li><strong>Break cycles with Dependency Inversion, not by merging everything:</strong> Having <code>lending</code> own <code>BorrowerStandingPort</code> implemented by <code>penalties</code> keeps the graph a strict DAG (<code>inventory &larr; lending &larr; penalties &larr; notifications</code>).</li>
  <li><strong>Automate boundary checks in CI on both stacks:</strong> Use Spring Modulith <code>ApplicationModules.of(...).verify()</code> in Spring Boot (because <code>javac</code> alone cannot stop imports into public <code>.internal.*</code> sub-packages!) and <code>node:test</code> / ESLint boundary rules + SQL prefix checks in Node.js/TypeScript.</li>
  <li><strong>Make in-process domain events crash-resilient:</strong> Stage event publications inside the publisher’s local transaction, dispatch listeners after commit so side-effect outages (like SMTP timeouts) never roll back core work, and recover incomplete rows idempotently.</li>
  <li><strong>Use Modular Monolith as your stepping stone before Microservices:</strong> Clean boundaries let you extract a single module (such as <code>notifications</code>) by swapping its adapter with zero edits inside callers — reflecting the pragmatic lessons from Shopify (modularizing internally inside its monolith), Segment (consolidating microservices back into one service), and Prime Video (consolidating one monitoring workflow and reporting over 90% infrastructure cost reduction for that workload).</li>
  <li><strong>Document boundaries and revisit triggers in an ADR:</strong> <code>ADR-0020</code> locks LabFlow AI’s module rules and explicitly names the load, runtime, and team triggers that would justify extracting a separate service later.</li>
</ul>

<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Project</span><span class="lc-sub">Official reference for structuring Spring Boot modular monoliths, verifying module boundaries/cycles, generating PlantUML docs, and using <code>@ApplicationModuleListener</code> with the Event Publication Registry.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Real-world engineering case study explaining why Shopify modularized their large monolith into domain components instead of breaking it into microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Honest post-experience engineering write-up on how over-splitting into microservices raised operational overhead and why consolidating back into one service restored velocity.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech — Scaling Up the Audio/Video Monitoring Service and Reducing Costs by 90% (2023)</span><span class="lc-sub">Official Prime Video engineering blog post where the team reports cutting infrastructure costs by over 90% for that specific monitoring workflow after consolidating distributed components into a single-process architecture (not a blanket claim for all workloads).</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit Official Documentation</span><span class="lc-sub">The underlying Java architecture testing library powering Spring Modulith’s automated package and cycle verification rules.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (2014)</span><span class="lc-sub">Foundational article defining microservices characteristics, component boundaries, and trade-offs compared to monolithic architectures.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Các phong cách kiến trúc nguyên khối</span>
<h2>Modular monolith: dựng ranh giới miền chặt và ghép nối lỏng mà không phải trả thuế mạng</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Bài 3.1</a>, bạn đã nâng cấp một backend phân tầng phẳng sang <strong>Package theo tính năng</strong> để những tệp hay sửa cùng nhau nằm cạnh nhau. Thế nhưng chỉ gom thư mục thôi chưa ngăn được chuyện tính năng này chọc sang truy vấn bảng CSDL của tính năng khác, tạo vòng lặp phụ thuộc (<em>circular dependency</em>), hay làm hỏng trọn giao dịch mượn thiết bị chỉ vì máy chủ gửi email bị quá giờ. Bài này đưa bạn lên một nấc quyết định: <strong>Modular Monolith</strong> (nguyên khối theo module) — các module theo miền sở hữu dữ liệu độc quyền, tự động kiểm ranh giới bằng <strong>Spring Modulith</strong> (bên Java) và bộ quét import/SQL không cần gói ngoài (bên Node.js/TypeScript), <strong>sự kiện trong tiến trình</strong> (<em>in-process domain events</em>) chịu lỗi có sổ ghi công bố sự kiện (<em>Event Publication Registry</em>), cùng lộ trình tách sạch sang microservices — chốt bằng <code>ADR-0020</code> cho LabFlow AI.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 — Kiến trúc hiện đại</a> (luật monolith-first), <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án một mình 5 vai 5.1 — Chọn kiến trúc có lập luận</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">5.2 — Modular Monolith làm đúng</a> (5 nguyên tắc ranh giới mở đầu) và <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 — Khối nguyên hay tách dịch vụ: quyết định bằng số</a>: so sánh tổng quan nên bắt đầu bằng monolith hay tách sớm. Ta không lặp lại danh sách ưu/nhược điểm nhập môn — thay vào đó, bài này đi sâu vào <strong>gỡ vòng lặp phụ thuộc giữa các module bằng Đảo ngược phụ thuộc (DIP), kiểm quyền sở hữu bảng SQL bằng máy, tự dựng sổ ghi sự kiện bền bỉ trên <code>node:sqlite</code>, đối chiếu ruột Spring Modulith với <code>javac</code> Java 21 và TypeScript, rồi chứng minh tách một module mà không sửa dòng nào ở bên gọi</strong> trên lát cắt hoàn toàn mới của <strong>LabFlow AI: Kho thiết bị, Mượn trả, Phạt quá hạn &amp; Thông báo</strong>.</p></div>

<h3>1. Module theo miền: vì sao "Package theo tính năng" vẫn chưa phải là Modular Monolith</h3>
<p>Hãy tưởng tượng một <strong>trung tâm thương mại hiện đại</strong>. Mọi cửa hàng bên trong đều dùng chung mái nhà, nguồn điện, hệ thống phòng cháy và cổng bảo vệ ngoài — giống hệt mọi module trong một khối nguyên khối dùng chung <strong>một tiến trình triển khai</strong> (<em>single deployable process</em>) và một đường ống CI/CD. Thế nhưng bên trong trung tâm, cửa hàng thiết bị (<code>inventory</code>), quầy cho mượn (<code>lending</code>), bàn thu phạt (<code>penalties</code>) và quầy chăm sóc khách hàng (<code>notifications</code>) có tường ngăn rõ ràng: mỗi cửa hàng có một <strong>quầy giao dịch công khai</strong> và một <strong>kho hàng khoá kín</strong>. Nhân viên quầy cho mượn có thể sang quầy cửa hàng thiết bị để giữ một máy hiện sóng, nhưng <em>tuyệt đối bị cấm</em> tự ý đi thẳng vào kho sau của cửa hàng thiết bị để bốc đồ hay mở sổ kế toán của bàn thu phạt để sửa số tiền.</p>

<p>Rất nhiều đội nhóm chia thư mục Express hay Spring Boot theo tính năng (<code>features/inventory/</code>, <code>features/lending/</code>) rồi gọi ngay đó là "modular monolith". Thật ra, <strong>Package theo tính năng mới chỉ là cách sắp xếp thư mục</strong>. Một <strong>Modular Monolith</strong> (nguyên khối theo module) đích thực phải bổ sung bốn bảo đảm kiến trúc bắt buộc ngay bên trong một đơn vị triển khai duy nhất:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Mặt tiền công khai<br>&amp; Hợp đồng sự kiện</span><span class="lz-v">Module khác CHỈ được import đúng mặt tiền gốc (<code>index.ts</code> / package gốc bên Java) và hợp đồng sự kiện công bố (<code>events.ts</code> / <code>@NamedInterface("events")</code>). Mọi thứ còn lại coi như vô hình.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Cài đặt nội bộ<br>được che giấu</span><span class="lz-v">Repository, câu SQL, entity ORM và các hàm phụ trợ nằm gọn trong <code>internal/</code> (hoặc lớp <code>package-private</code> bên Java). Đổi ruột bên trong không bao giờ làm gãy module khác.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Quyền sở hữu dữ liệu<br>độc quyền</span><span class="lz-v">Mỗi module sở hữu riêng nhóm bảng của mình (tiền tố logic <code>inv_</code>, <code>lnd_</code>, <code>pen_</code>, <code>ntf_</code> hoặc các schema PostgreSQL riêng). Cấm SQL <code>JOIN</code> xuyên module và cấm khoá ngoại chọc sang bảng của module khác.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Kiểm chứng tự động<br>trong CI</span><span class="lz-v">Không dựa vào "lời hứa miệng": mỗi Pull Request đều chạy <code>ApplicationModules.of(...).verify()</code> của Spring Modulith (Java) hoặc bộ quét import + SQL + vòng lặp bằng <code>node:test</code> (TypeScript).</span></div>
</div>

<p>Hãy đối chiếu bốn nấc tổ chức backend theo đúng những chiều hay gây đau đầu nhất khi dự án lớn lên:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Nguyên khối phân tầng (3.1)</th>
    <th>Package theo tính năng (3.1)</th>
    <th>Modular Monolith (3.2)</th>
    <th>Microservices (4.2)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Đơn vị triển khai</strong></td>
    <td>1 tiến trình</td>
    <td>1 tiến trình</td>
    <td>1 tiến trình</td>
    <td>Nhiều tiến trình + mạng</td>
  </tr>
  <tr>
    <td><strong>Ranh giới mã nguồn</strong></td>
    <td>Chỉ có các tầng ngang</td>
    <td>Gom thư mục theo miền, hay lỏng giữa các thư mục</td>
    <td>Mặt tiền chặt + ẩn <code>internal/</code> + đồ thị không chu trình (DAG)</td>
    <td>Tường cứng theo tiến trình &amp; mạng</td>
  </tr>
  <tr>
    <td><strong>Sở hữu cơ sở dữ liệu</strong></td>
    <td>Mọi service truy vấn tự do mọi bảng</td>
    <td>Thường vẫn dùng chung ORM &amp; JOIN chéo tính năng</td>
    <td>1 máy chủ CSDL, nhưng mỗi module sở hữu bảng/schema riêng</td>
    <td>CSDL tách riêng theo từng dịch vụ</td>
  </tr>
  <tr>
    <td><strong>Giao tiếp giữa các miền</strong></td>
    <td>Gọi hàm trực tiếp khắp nơi</td>
    <td>Gọi hàm trực tiếp</td>
    <td>Gọi Public API (đồng bộ) + Sự kiện trong tiến trình (sau commit)</td>
    <td>HTTP/gRPC + Message Broker (Kafka/RabbitMQ)</td>
  </tr>
  <tr>
    <td><strong>Giao dịch (Transaction)</strong></td>
    <td>Một giao dịch ACID</td>
    <td>Một giao dịch ACID</td>
    <td>ACID cục bộ + Sổ công bố sự kiện (<em>Event Publication Registry</em>) cho tác vụ phụ</td>
    <td>Nhất quán cuối cùng, Outbox &amp; Saga (<a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Chương 9</a>)</td>
  </tr>
  <tr>
    <td><strong>Tách 1 module thành dịch vụ</strong></td>
    <td>Rất đau (mất nhiều tháng gỡ rối)</td>
    <td>Trung bình – khó (vướng JOIN SQL &amp; vòng lặp)</td>
    <td>Sạch &amp; từng bước (tráo adapter sự kiện/API)</td>
    <td>Đã tách sẵn</td>
  </tr>
</tbody>
</table>

<p><strong>Nếu… một bạn viết một câu SQL <code>JOIN</code> "vô hại" ngay trong <code>lending</code> để đọc <code>inv_devices</code> và <code>pen_fines</code> thì sao?</strong> Ở Sprint 2, nó chạy ngon lành chỉ sau 5 phút. Sáu tháng sau, nhóm phụ trách <code>penalties</code> đổi tên cột <code>amount_vnd</code> sang <code>fee_cents</code> hoặc dời bảng phạt sang schema riêng — thế là <code>lending</code> sập trên production dù mã của <code>lending</code> chẳng hề đổi một dòng! Tệ hơn, khi sau này bạn cần tách <code>penalties</code> hay <code>notifications</code> ra dịch vụ riêng, câu <code>JOIN</code> ẩn đó đã hàn chết hai module vào nhau. Trong Modular Monolith, <strong>đóng gói dữ liệu quan trọng ngang bằng đóng gói mã nguồn</strong>: <code>lending</code> cần biết thông tin thiết bị hay sinh viên có nợ phạt không thì phải hỏi qua mặt tiền công khai hoặc cổng (<em>port</em>), tuyệt đối không lén đọc bảng của module khác.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Làm "Modular Monolith giả cầy" (thư mục nhìn gọn, dưới CSDL vẫn mì rối).</strong> Chia code vào <code>modules/inventory/</code> và <code>modules/lending/</code> nhưng vẫn để mọi repository Prisma truy vấn chéo mọi bảng trong cùng một tệp <code>schema.prisma</code> khổng lồ chỉ tạo ra <em>ảo giác</em> mô-đun hoá. Bạn chịu đủ mọi công sức chia thư mục mà sửa một cột dữ liệu vẫn kéo vỡ bốn module khác. Luôn đi kèm ranh giới thư mục với luật sở hữu bảng và bài test quét import + SQL tự động (Demo 2 &amp; Demo 3).</p></div>

<h3>2. Tự động kiểm ranh giới: Spring Modulith và bản tương đương trên Node.js/TypeScript</h3>
<p>Luật kiến trúc chỉ ghi trên trang Notion sẽ bị phá vỡ sau đúng hai sprint. Cú hích giúp Modular Monolith bùng nổ trong hệ sinh thái Java chính là <strong>Spring Modulith</strong> (dự án chính thức của Spring xây trên nền ArchUnit). Spring Modulith coi mọi package cấp một nằm ngay dưới package chứa lớp <code>@SpringBootApplication</code> (ví dụ <code>com.labflow.inventory</code>, <code>com.labflow.lending</code>, <code>com.labflow.penalties</code>, <code>com.labflow.notifications</code>) là các <strong>Application Module</strong> (module ứng dụng):</p>
<ul>
  <li><strong>Đóng gói mặc định:</strong> Các lớp đặt ở package gốc của module (<code>com.labflow.inventory.*</code>) là API công khai. Mọi lớp đặt trong <em>bất kỳ sub-package nào</em> (như <code>com.labflow.inventory.internal.*</code>) đều mặc định là nội bộ — kể cả khi bạn khai báo lớp đó là <code>public</code>!</li>
  <li><strong>Vì sao chỉ trông vào <code>javac</code> là chưa đủ (chứng minh ở Demo 4):</strong> Với người học Node.js mới làm quen Java, <strong><code>package-private</code></strong> đơn giản là bỏ từ khoá <code>public</code> trước <code>class</code> — khi đó chỉ các tệp trong <em>cùng</em> package mới nhìn thấy lớp đó (còn <strong><code>package-info.java</code></strong> chỉ là một tệp siêu nhỏ đặt trong thư mục package để gắn chú thích cấp package như <code>@ApplicationModule</code>). Xem ví dụ 2 dòng đối chiếu ngay sau đây:</li>
</ul>

<pre><code class="language-java"><span class="tok-comment">// Bên trong package com.labflow.inventory:</span>
class InventoryStore {}         <span class="tok-comment">// KHÔNG có từ khoá public = package-private (chỉ cùng package thấy)</span>
public class InventoryFacade {} <span class="tok-comment">// CÓ từ khoá public = mọi package khác đều thấy</span></code></pre>

<ul>
  <li>Thế nhưng khi một module Java phình lên 15–30 lớp và phải tách sub-package (<code>internal/</code>, <code>persistence/</code>), Java ép lớp dùng chung giữa các sub-package phải mang từ khoá <code>public</code> — và lúc đó <code>javac</code> lại vui vẻ cho <em>bất kỳ module nào khác</em> import <code>com.labflow.inventory.internal.InventoryJdbcRepo</code>! Demo 4 biên dịch thật bằng JDK 21 (ra kết quả <code>Compiled: true</code>) để chứng minh tận mắt vì sao bộ kiểm tự động như Spring Modulith là bắt buộc.</li>
  <li><strong>Khai báo danh sách phụ thuộc được phép &amp; giao diện đặt tên:</strong> Dùng chú thích <code>@ApplicationModule(allowedDependencies = ...)</code> trong tệp <code>package-info.java</code> để khoá chính xác module này được gọi ai, và dùng <code>@NamedInterface("events")</code> để mở riêng sub-package chứa DTO sự kiện mà không lộ ruột <code>internal</code>.</li>
  <li><strong>Bắt vòng lặp phụ thuộc &amp; tự sinh sơ đồ sống:</strong> Gọi <code>ApplicationModules.of(LabFlowApplication.class).verify()</code> trong JUnit sẽ làm CI báo đỏ lập tức khi có rò rỉ <code>internal</code>, phụ thuộc không khai báo hoặc chu trình giữa các module — còn <code>Documenter</code> tự xuất sơ đồ module dạng PlantUML/C4 khớp 100% với mã nguồn thật!</li>
</ul>

<p><em>(Đoạn minh hoạ Spring Boot / Spring Modulith — không chạy trong bài vì máy soạn không cài gói Maven/Spring Modulith; toàn bộ hành vi kiểm ranh giới, bắt vòng lặp và đóng gói tương đương chạy thật ở Demo 2–3 bằng Node.js và Demo 4 bằng Java 21 bên dưới.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Chỉ minh hoạ (không chạy trong sandbox — cần spring-modulith-starter-test)</span>
<span class="tok-comment">// 1) src/main/java/com/labflow/lending/package-info.java</span>
@org.springframework.modulith.ApplicationModule(
    allowedDependencies = { "inventory" }
)
package com.labflow.lending;

<span class="tok-comment">// 2) src/main/java/com/labflow/lending/events/package-info.java</span>
@org.springframework.modulith.NamedInterface("events")
package com.labflow.lending.events;

<span class="tok-comment">// 3) src/test/java/com/labflow/ModularityVerificationTest.java</span>
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

class ModularityVerificationTest {
    @Test
    void verifiesModuleBoundariesAndGeneratesDocs() {
        var modules = ApplicationModules.of(LabFlowApplication.class);
        modules.verify(); <span class="tok-comment">// báo đỏ CI nếu rò internal, gọi chui hoặc tạo vòng lặp!</span>

        new Documenter(modules)
            .writeModulesAsPlantUml()
            .writeIndividualModulesAsPlantUml();
    }
}</code></pre>

<p>Bây giờ hãy xem cách ta dựng đúng kiến trúc 4 module đó cho lát cắt <strong>Mượn thiết bị LabFlow AI</strong> bằng Node.js/TypeScript — đặc biệt chú ý bài toán hóc búa nhất khi làm modular monolith ngoài đời: <strong>phá vòng lặp phụ thuộc (<em>dependency cycle</em>) giữa <code>lending</code> và <code>penalties</code></strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>inventory</code> &nbsp;(sở hữu <code>inv_devices</code> · 0 phụ thuộc module)</div><div class="lz-nsub">Module lá. Chỉ mở <code>InventoryModuleApi</code> tại <code>index.ts</code> (<code>reserveForLoan</code>, <code>releaseFromLoan</code>, <code>getSummary</code>). Giấu <code>InventoryRepository</code> kín trong <code>internal/</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>lending</code> &nbsp;(sở hữu <code>lnd_loans</code> · CHỈ phụ thuộc <code>inventory</code>)</div><div class="lz-nsub">Gọi đồng bộ <code>inventory</code> để giữ/trả máy. Phát sự kiện <code>LoanCreated</code> và <code>LoanReturnedOverdue</code> qua <code>events.ts</code>. Tự định nghĩa cổng <code>BorrowerStandingPort</code> (DIP) nên KHÔNG BAO GIỜ import <code>penalties</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>penalties</code> &nbsp;(sở hữu <code>pen_fines</code> · CHỈ phụ thuộc <code>lending</code>)</div><div class="lz-nsub">Nghe <code>LoanReturnedOverdue</code> để tính phạt trễ hạn mà không tạo dòng phạt trùng, phát <code>FineAssessed</code>, ĐỒNG THỜI cài đặt <code>BorrowerStandingPort</code> của <code>lending</code> (được nối dây tại <code>bootstrap.ts</code>). Mũi tên giữ đúng một chiều: <code>penalties &rarr; lending</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>notifications</code> &nbsp;(sở hữu <code>ntf_deliveries</code> · nghe sự kiện từ <code>lending</code>, <code>penalties</code>)</div><div class="lz-nsub">Module tiêu thụ thuần túy, lắng nghe <code>LoanCreated</code> và <code>FineAssessed</code>. Không một module nào phụ thuộc vào <code>notifications</code> — biến nó thành module dễ tách nhất nếu tải gửi email/thông báo tăng vọt.</div></div></div>
</div>

<p>Hãy tách rõ hai khái niệm đồ thị đứng sau thiết kế này — <strong>Đảo ngược phụ thuộc (<em>DIP</em>)</strong> và <strong>Đồ thị có hướng không chu trình (<em>DAG</em>)</strong> — bằng cách so sánh chiều mũi tên trước và sau khi đưa cổng <code>BorrowerStandingPort</code> vào:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trước khi dùng DIP<br>(Vòng lặp — Bị cấm)</span><span class="lz-v"><code>lending</code> import thẳng <code>penalties</code> (để kiểm nợ phạt) <strong>ĐỒNG THỜI</strong> <code>penalties</code> import <code>lending/events.ts</code> (để nghe sự kiện trả trễ) &rarr; sinh vòng lặp <code>lending &harr; penalties</code>. Không thể build, test hay tách riêng từng module (Demo 2 bắt sống lỗi này trong <code>bad-monolith</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Sau khi dùng DIP<br>(DAG một chiều)</span><span class="lz-v"><code>lending</code> tự định nghĩa interface nhỏ <code>BorrowerStandingPort</code> (không import <em>bất kỳ gì</em> từ <code>penalties</code>). <code>penalties</code> cài đặt <code>BorrowerStandingPort</code> và nghe <code>lending/events.ts</code>, còn <code>app/bootstrap.ts</code> nối dây một lần khi khởi động. Mọi mũi tên đều chảy đúng một chiều — tạo thành <strong>DAG</strong> (đồ thị không vòng lặp): <code>notifications &rarr; penalties &rarr; lending &rarr; inventory</code>.</span></div>
</div>

<p>Mọi cơ chế của Spring Modulith đều có bản tương đương gọn gàng bên Node.js/TypeScript (riêng dòng 6 — <strong>Sổ công bố sự kiện / Event Publication Registry</strong> — sẽ được mổ xẻ từng bước ở Mục 3 ngay bên dưới):</p>

<table>
<thead>
  <tr>
    <th>Năng lực Modular Monolith</th>
    <th>Spring Boot + Spring Modulith</th>
    <th>Node.js + TypeScript (LabFlow Demo 1–3)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Mặt tiền công khai (Public Facade)</strong></td>
    <td>Các lớp nằm ở package gốc module (<code>com.labflow.inventory</code>)</td>
    <td><code>modules/inventory/index.ts</code></td>
  </tr>
  <tr>
    <td><strong>Hợp đồng sự kiện công bố</strong></td>
    <td>Sub-package gắn <code>@NamedInterface("events")</code></td>
    <td><code>modules/lending/events.ts</code></td>
  </tr>
  <tr>
    <td><strong>Cài đặt nội bộ bị ẩn</strong></td>
    <td><code>com.labflow.inventory.internal.*</code> (Modulith chặn)</td>
    <td><code>modules/inventory/internal/*</code> (bộ kiểm CI chặn)</td>
  </tr>
  <tr>
    <td><strong>Danh sách phụ thuộc cho phép</strong></td>
    <td><code>@ApplicationModule(allowedDependencies = {"inventory"})</code></td>
    <td><code>MODULE_MANIFEST.allowedDependencies</code> trong <code>index.ts</code></td>
  </tr>
  <tr>
    <td><strong>Kiểm ranh giới &amp; chu trình</strong></td>
    <td><code>ApplicationModules.of(App.class).verify()</code> trong JUnit</td>
    <td><code>node --test 03-modular-monolith-fitness.test.ts</code> (hoặc ESLint <code>eslint-plugin-boundaries</code> / Dependency Cruiser)</td>
  </tr>
  <tr>
    <td><strong>Sự kiện trong tiến trình bền bỉ</strong></td>
    <td><code>@ApplicationModuleListener</code> + bảng <code>event_publication</code></td>
    <td><code>InProcessEventBus</code> + bảng <code>sys_event_publications</code> trên <code>node:sqlite</code> / PostgreSQL</td>
  </tr>
</tbody>
</table>

<div class="callout danger"><p><strong>Góc bảo mật &amp; kẻ xấu — ba rủi ro thật khi ranh giới module bị thủng bên trong nguyên khối:</strong></p>
<ol>
  <li><strong>Sửa trộm dữ liệu tài chính/phạt xuyên module nhờ quyền CSDL dùng chung:</strong> Nếu mọi module dùng chung một tài khoản siêu quyền PostgreSQL và truy vấn tự do mọi bảng, chỉ một lỗi SQL injection hoặc lỗ hổng logic ở một route báo cáo/mượn trả ít nhạy cảm cũng có thể chạy thẳng <code>UPDATE pen_fines SET status = 'PAID', amount_vnd = 0</code> — xoá sạch tiền phạt của sinh viên mà không đi qua nhật ký kiểm toán của <code>penalties</code>. <em>Cách phòng:</em> ép quyền sở hữu bảng trong CI (Demo 2) VÀ trên PostgreSQL production tách riêng schema + tài khoản theo từng module (<code>role_lending</code> chỉ đọc/ghi <code>lending.*</code>, không có bất kỳ quyền nào trên <code>penalties.*</code>).</li>
  <li><strong>Giả mạo sự kiện trong tiến trình (<em>Event Spoofing</em>) &amp; thiếu kiểm quyền:</strong> Nếu controller HTTP cho phép dữ liệu chưa kiểm duyệt từ request bắn thẳng sự kiện tuỳ ý lên event bus không kiểm soát, kẻ xấu có thể bơm sự kiện giả như đã thanh toán phạt hoặc trả máy đúng hạn. <em>Cách phòng:</em> chỉ API nghiệp vụ bên trong module sở hữu mới được phép phát sự kiện có kiểu rõ ràng sau khi đã kiểm xác thực/phân quyền; payload sự kiện luôn là ảnh chụp bất biến đã hợp lệ hoá, không bao giờ đổ thẳng <code>req.body</code>.</li>
  <li><strong>Rò rỉ cột nhạy cảm qua mặt tiền cẩu thả:</strong> Export thẳng entity ORM/SQLite từ <code>inventory/internal/</code> thay vì DTO công khai tối giản (<code>EquipmentSummary</code>) làm lộ giá nhập thiết bị, mã hiệu chuẩn hay ghi chú nội bộ ra mọi module gọi tới và phản hồi API. <em>Cách phòng:</em> khoá repository trong <code>internal/</code> và chỉ trả DTO hẹp ở <code>index.ts</code>.</li>
</ol></div>

<h3>3. Sự kiện trong tiến trình: tháo ghép nối giữa các module mà chưa cần message broker</h3>
<p>Hãy liên tưởng một <strong>phòng mổ trong bệnh viện</strong> vừa hoàn tất ca phẫu thuật. Bác sĩ mổ <em>không</em> bỏ phòng chạy sang nhà thuốc lấy đơn, sang quầy thu ngân đứng chờ in hoá đơn rồi gọi điện cho người nhà rồi mới chịu ký đóng ca mổ. Thay vào đó, phòng mổ chỉ đăng một thông báo sự thật lên bảng tin nội bộ: <em>"Ca mổ Bệnh nhân #42 đã hoàn tất."</em> Nhà thuốc tự soạn thuốc, phòng kế toán tự lập phiếu thu, quầy lễ tân tự báo cho gia đình. Nếu máy in ở phòng kế toán bị kẹt giấy, ca mổ <strong>không hề bị huỷ ngược lại</strong> — phòng kế toán chỉ cần gỡ kẹt giấy rồi in lại phiếu thu đó!</p>

<p>Đó chính xác là cách <strong>sự kiện trong tiến trình</strong> (<em>in-process domain events</em> — sự kiện phát và nhận ngay trong cùng một tiến trình ứng dụng) tháo ghép nối giữa các module trong Modular Monolith mà chưa phải vận hành cụm Kafka hay RabbitMQ:</p>
<ul>
  <li><strong>Khi nào gọi Public API đồng bộ:</strong> Dùng lời gọi đồng bộ khi bên gọi cần <em>kiểm tra bất biến hoặc giữ chỗ ngay lập tức</em> trong cùng thao tác người dùng — ví dụ <code>lending</code> gọi <code>inventory.reserveForLoan(deviceId)</code> để hai sinh viên không bao giờ mượn trùng cùng một máy hiện sóng Rigol, và gọi <code>standingPort.canBorrow(studentId)</code> để chặn người đang nợ phạt ngay tại chỗ.</li>
  <li><strong>Khi nào phát Domain Event trong tiến trình:</strong> Dùng sự kiện cho các <em>hệ quả phía sau</em> thuộc về miền khác — như <code>penalties</code> tính tiền phạt trả trễ khi phiếu mượn trả quá hạn, hoặc <code>notifications</code> gửi email xác nhận/báo phạt. Module <code>lending</code> thậm chí không cần biết <code>notifications</code> có tồn tại hay không!</li>
</ul>

<p>Tuy nhiên, sự kiện trong tiến trình làm sơ sài giấu một cái bẫy rất nguy hiểm: nếu bạn chỉ gọi <code>EventEmitter.emit()</code> của Node thuần trong RAM, hễ listener quăng lỗi là hoặc làm văng luôn bên gọi, hoặc mất trắng sự kiện nếu máy chủ khởi động lại. Cả <strong>Spring Modulith</strong> lẫn bản cài đặt Node.js cho LabFlow của ta đều giải quyết triệt để bằng <strong>Sổ ghi công bố sự kiện bền bỉ</strong> (<em>Event Publication Registry</em>).</p>

<p>Trước khi đi qua 5 bước, hãy nắm chắc một khái niệm an toàn cốt lõi: <strong>idempotent (lũy đẳng / chống trùng)</strong> nghĩa là chạy lại cùng một thao tác <em>N</em> lần vẫn cho đúng kết quả như chạy 1 lần. Ví dụ, nếu bộ khôi phục phát lại sự kiện <code>LoanReturnedOverdue</code> cho phiếu <code>LN-001</code> lần thứ hai, câu lệnh SQL <code>INSERT OR IGNORE</code> (chèn dòng mới ở lần đầu và tự động bỏ qua nếu trùng khoá duy nhất ở các lần thử lại) bảo đảm sinh viên chỉ bị phạt đúng 1 lần 200.000 VND, tuyệt đối không bị trừ phạt đôi thành 400.000 VND:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở giao dịch CSDL cục bộ</span><span class="lz-d"><code>lending</code> mở transaction SQLite/PostgreSQL, cập nhật <code>lnd_loans</code> và gọi <code>inventory.releaseFromLoan()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi nháp công bố sự kiện</span><span class="lz-d">Ngay trong <em>cùng</em> transaction đó, <code>InProcessEventBus</code> chèn một dòng trạng thái <code>INCOMPLETE</code> cho mỗi module đăng ký vào bảng <code>sys_event_publications</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">COMMIT nguyên tử</span><span class="lz-d">Hoặc cả trạng thái mượn trả lẫn bản ghi sự kiện cùng được lưu, hoặc cùng quay lui. Không bao giờ có "sự kiện ma" hay "rơi mất sự kiện".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phát sau khi COMMIT</span><span class="lz-d">Sau khi commit xong, từng listener chạy cô lập. Nếu <code>notifications</code> quăng <code>SMTP_TIMEOUT_504</code>, <code>lending</code> và <code>penalties</code> vẫn lưu thành công còn dòng lỗi giữ nguyên trạng thái <code>INCOMPLETE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Quét khôi phục chống trùng</span><span class="lz-d">Tác vụ quét định kỳ (<code>republishIncomplete()</code>) chỉ chạy lại các dòng <code>INCOMPLETE</code>. Listener bảo vệ bằng khoá duy nhất (<code>INSERT OR IGNORE</code>) để thử lại không bao giờ tạo phạt đôi hay gửi hai email.</span></div>
</div>

<p>Bên Spring Boot, <strong>Spring Modulith</strong> đơn giản hoá cơ chế này xuống chỉ một chú thích ở phía listener — <code>@ApplicationModuleListener</code> (kết hợp sẵn <code>@Async</code> + <code>@Transactional(propagation = Propagation.REQUIRES_NEW)</code> + <code>@TransactionalEventListener</code> sau khi commit) — cộng thêm starter lưu sổ công bố (<code>spring-modulith-starter-jdbc</code> hoặc <code>jpa</code> quản lý bảng <code>event_publication</code>). <strong>Cảnh báo mặc định rất hay bị nhầm:</strong> Chỉ gắn <code>@ApplicationModuleListener</code> và thêm starter mới giúp <em>ghi nhận</em> sự kiện lỗi ở trạng thái chưa hoàn tất — mặc định Spring Modulith <strong>không tự gửi lại</strong>! Để sự kiện chưa hoàn tất thật sự được khôi phục, bạn phải bật <code>spring.modulith.events.republish-outstanding-events-on-restart=true</code> (phù hợp khi khởi động lại một bản thể) hoặc chủ động gọi bean <code>IncompleteEventPublications</code> (vd qua job định kỳ gọi <code>resubmitIncompletePublications(...)</code>), y như hàm quét <code>republishIncomplete()</code> ta gọi trong Demo 1. Bạn sẽ đào sâu hơn về sự kiện miền ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-4-domain-event">Bài 7.4</a> và mở rộng sang Transactional Outbox giữa các dịch vụ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a>.</p>

<p><em>(Đoạn minh hoạ listener Spring Boot / Spring Modulith — không chạy trong sandbox; toàn bộ hành vi ghi nháp cùng transaction, cô lập lỗi SMTP và quét khôi phục chống trùng chạy thật ở Demo 1 bằng Node.js ngay bên dưới.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// Chỉ minh hoạ (không chạy trong sandbox — cần spring-modulith-starter-jdbc)</span>
package com.labflow.penalties;

import com.labflow.lending.events.LoanReturnedOverdueEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Service;

@Service
public class OverduePenaltyHandler {
    private final PenaltyRepository repo;
    private final ApplicationEventPublisher events;

    public OverduePenaltyHandler(PenaltyRepository repo, ApplicationEventPublisher events) {
        this.repo = repo;
        this.events = events;
    }

    <span class="tok-comment">// Chạy SAU KHI lending commit, trong transaction REQUIRES_NEW riêng, có Event Publication Registry theo dõi</span>
    @ApplicationModuleListener
    void on(LoanReturnedOverdueEvent evt) {
        long amountVnd = evt.overdueDays() * evt.dailyFineVnd();
        if (repo.insertIdempotent(evt.loanId(), evt.studentId(), amountVnd)) {
            events.publishEvent(new FineAssessedEvent(evt.loanId(), evt.studentId(), amountVnd));
        }
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>EventEmitter.emit()</code> thuần trong RAM cho các thay đổi trạng thái quan trọng xuyên module.</strong> Nếu <code>lending</code> đã commit lượt trả thiết bị rồi bắn <code>LoanReturnedOverdue</code> qua <code>EventEmitter</code> trần của Node, chỉ cần listener gặp lỗi hoặc container khởi động lại sau 20 mili-giây là sự kiện quá hạn đó bốc hơi vĩnh viễn khỏi RAM. Thiết bị đã báo trả xong, tiền phạt chẳng bao giờ được ghi, và CSDL lệch ngầm mà không ai hay. Luôn ghi các sự kiện module quan trọng vào bảng Event Publication ngay trong cùng giao dịch cục bộ (và viết listener <em>idempotent</em> — chạy lại nhiều lần không sinh trùng) — đó cũng chính là viên gạch nền để sau này nâng thẳng lên Transactional Outbox khi tách dịch vụ!</p></div>

<h3>4. Bước đệm trước microservices: bằng chứng thực tế và góc nhìn từ cuongthai.com</h3>
<p>Bài viết nổi tiếng <em>MonolithFirst</em> (2015 — "nguyên khối trước") của Martin Fowler tồn tại vì một lý do rất thực tế: <strong>ngày đầu dự án, hiếm đội nào vẽ đúng ngay ranh giới miền nghiệp vụ</strong>. Dịch chuyển một hàm hay chỉnh ranh giới giữa hai module trong Modular Monolith tốn một buổi chiều refactor trên IDE và một PR. Dịch chuyển ranh giới giữa hai microservice đã triển khai tốn đổi phiên bản API, ghi kép, di chuyển dữ liệu và phối hợp deploy qua nhiều repo.</p>

<p>Đáng giá hơn nữa: khi ngưỡng tải, cô lập lỗi hay quy mô đội ngũ thật sự chín muồi, một Modular Monolith giữ kỷ luật tốt biến việc tách microservice thành quy trình cơ học 4 bước gọn ghẽ thay vì đập đi viết lại:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác nhận 0 rò rỉ &amp; 0 JOIN SQL</span><span class="lz-d">CI chứng minh module sắp tách (vd <code>notifications</code>) không bị ai import vào <code>internal/</code>, không dính vòng lặp và không ai truy vấn thẳng bảng <code>ntf_*</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách schema &amp; quyền CSDL riêng</span><span class="lz-d">Chuyển nhóm bảng <code>ntf_*</code> sang schema PostgreSQL (hoặc CSDL) riêng qua pool kết nối riêng — vẫn đang chạy trong một tiến trình.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tráo bus nội bộ sang cầu nối bất đồng bộ</span><span class="lz-d">Thay listener trong tiến trình bằng adapter đẩy sự kiện đã lưu sang hàng đợi/HTTP (chứng minh ở Demo 1 Luồng E: <strong>sửa 0 dòng</strong> trong <code>lending</code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Triển khai module thành dịch vụ độc lập</span><span class="lz-d">Nhấc nguyên thư mục <code>modules/notifications/</code> sang container/service riêng, giữ y nguyên hợp đồng sự kiện và logic xử lý chống trùng.</span></div>
</div>

<p>Nhiều công ty kỹ thuật lớn đã công bố câu chuyện thật chứng minh giữ ranh giới mô-đun tốt bên trong nguyên khối hiệu quả hơn tách microservices vội vàng:</p>
<ul>
  <li><strong>Shopify — <em>Deconstructing the Monolith</em> (2019, blog kỹ thuật chính thức của Shopify):</strong> Thay vì xé nguyên khối Ruby on Rails khổng lồ thành hàng trăm microservices, Shopify đầu tư mạnh vào việc chia nhỏ bên trong nguyên khối thành các component theo miền kèm công cụ ép ranh giới tự động để tối đa năng suất lập trình viên mà vẫn giữ đơn giản khi phát triển cục bộ và triển khai.</li>
  <li><strong>Segment — <em>Goodbye Microservices</em> (2018, blog chính thức của Segment):</strong> Segment chia sẻ thẳng thắn rằng việc tách luồng xử lý đích dữ liệu thành quá nhiều microservice nhỏ đã kéo chi phí vận hành phình to — mỗi lần vá thư viện dùng chung phải test và deploy hàng chục repo, còn độ trễ đuôi và nghẽn hàng đợi nhân lên — khiến họ quyết định gom ngược lại thành một dịch vụ gọn gàng.</li>
  <li><strong>Amazon Prime Video — Dịch vụ giám sát âm thanh/video (2023, blog Prime Video Tech):</strong> Đội kỹ thuật Prime Video cho biết việc gom một quy trình giám sát chất lượng âm thanh/video tải cao từ các thành phần serverless/microservices phân tán về kiến trúc một tiến trình đã loại bỏ nút cổ chai lưu trữ trung gian/tuần tự hoá — và đội Prime Video báo cáo giảm hơn 90% chi phí hạ tầng cho riêng luồng này. <em>Lưu ý quan trọng:</em> đây là đánh đổi cụ thể của một luồng tải mà chính đội Prime Video báo cáo — không phải kết luận vơ đũa cả nắm rằng "microservices lúc nào cũng đắt hơn".</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ thực tế ngay trên <code>cuongthai.com</code> (từ nhật ký vận hành thật):</strong></p>
<ul>
  <li><strong>Vì sao Modular Monolith hợp khít với một VPS 6 GB RAM:</strong> <code>cuongthai.com</code> chạy Cloudflare &rarr; nginx &rarr; Docker Compose trên một VPS 6 GB RAM (Next.js, Express + TypeScript, PostgreSQL qua Prisma, Redis, Cloudflare R2). Xé backend Express thành 4–5 microservice Node sẽ đốt RAM cho nhiều tiến trình Node, nhiều engine Prisma và nhiều pool kết nối — đồng thời nhân rủi ro triển khai (nhớ lại các sự cố thật ngày <code>03/07/2026</code> và <code>06/07/2026</code> khi hai luồng deploy đua nhau gây lỗi 500 và container chết <code>Exited (137)</code> + container mồ côi, hay hai sự cố tách biệt cùng ngày <code>18/08/2026</code>: một lần deploy chết giữa chừng vì <code>no space left on device</code> khi build Next.js làm đĩa VPS tụt còn 1,8 GB, và một lần dựng ảnh backend bằng nhầm Dockerfile nền Alpine/<code>musl</code> với engine Prisma bản <code>glibc</code> khiến backend khởi động lại vô tận, API chết 502 khoảng 7 phút).</li>
  <li><strong>Nhiều module miền sống chung gọn gàng trong một backend:</strong> Ngay trong <code>cuongthai.com</code>, các miền như <strong>CT Work</strong> (module quản lý dự án có agent AI thuê việc bằng <em>lease</em> kèm bộ quét hết hạn mỗi 60 giây) chạy chung với khoá học và media API mà không cần đẻ thêm dịch vụ mạng. Song song đó, các tác vụ phụ ra ngoài được khoá ranh giới chặt: sau sự cố ngày <code>10/10/2026</code> (dev/test cục bộ ghi rác lên bucket R2 thật và bắn email thật), adapter lưu trữ và email được cô lập sau hộp cát bắt buộc cho môi trường không phải production, còn mọi lời gọi AI đi qua một cổng chung phân model theo việc.</li>
</ul></div>

<p><em>Đọc tiếp ở đâu:</em> Bạn sẽ mổ xẻ chi phí thật của microservices và cách chọn phong cách có định lượng ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-2-microservices">Bài 4.2 (Microservices)</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5 (Chọn phong cách)</a>; ngoài ra, bài toán đối chiếu thực tế ở quy mô lớn giữa modular monolith và microservices cũng sẽ học kỹ hơn ở bài sắp ra mắt <a href="/courses/system-design/learn?lessonSlug=sysd-12-3-monolith-micro">System Design 12.3 — Modular monolith và microservices, nói thật</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Biến thư mục <code>shared/</code> (hay <code>common/</code>) thành "nguyên khối ẩn trong lòng nguyên khối".</strong> Khi luật CI cấm module A import chui module B, nhiều bạn lười tạo mặt tiền nên tiện tay ném luôn entity nghiệp vụ, repository và service dùng chung vào thư mục <code>shared/</code> "cho ai import cũng được". Vài tháng sau, <code>shared/</code> ôm nửa nghiệp vụ hệ thống và mọi module lại dính chặt vào nhau! Chỉ giữ <code>shared/</code> siêu mỏng với các tiện ích kỹ thuật thuần (như <code>event-bus.ts</code>, đồng hồ, logger, kiểu ID) — tuyệt đối không đặt luật nghiệp vụ hay bảng miền trong <code>shared/</code>.</p></div>

<h3>5. Chạy thử từng bước: bốn demo chạy thật bằng Node.js/TypeScript và Java 21</h3>
<p>Cả bốn demo dưới đây chạy ngay trên máy bạn với <strong>0 gói npm ngoài</strong> trên Node 22+ (tệp <code>.ts</code> chạy thẳng mặc định từ Node 22.18 và 23.6; bản Node 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>; mô-đun <code>node:sqlite</code> có sẵn không cần cờ từ Node 22.13 / 23.4). Mọi output dưới đây đều chép nguyên từ lần chạy thật trên máy soạn (<code>macOS arm64, Node v26.8.1, OpenJDK 21.0.9</code> — thời gian chạy trên máy bạn sẽ chênh nhẹ).</p>

<h4>Demo 1 — Modular Monolith 4 module đầy đủ cho LabFlow trên <code>node:sqlite</code> (sự kiện nguyên tử, cứu lỗi SMTP &amp; tách không sửa code gọi)</h4>
<p>Thư mục <code>chay/swarch-3-2-modular-monolith/app/</code> cài đặt trọn vẹn <code>inventory</code>, <code>lending</code>, <code>penalties</code> và <code>notifications</code> với tiền tố bảng độc quyền (<code>inv_</code>, <code>lnd_</code>, <code>pen_</code>, <code>ntf_</code>), cổng <code>BorrowerStandingPort</code> (gỡ chu trình <code>lending &harr; penalties</code>) và <code>InProcessEventBus</code> dùng bảng <code>sys_event_publications</code>. Xem cốt lõi đoạn giao dịch + phát sự kiện sau commit trong <code>app/modules/lending/index.ts</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/swarch-3-2-modular-monolith/app/modules/lending/index.ts</span>
export const MODULE_MANIFEST = {
  name: 'lending',
  ownedTablePrefixes: ['lnd_'],
  allowedDependencies: ['inventory'],
};

<span class="tok-comment">// Cổng DIP do lending sở hữu -&gt; phá vòng lặp lending &lt;-&gt; penalties</span>
export interface BorrowerStandingPort {
  canBorrow(studentId: string): { allowed: boolean; reason?: string };
}

<span class="tok-comment">// Bên trong returnDevice(loanId, overdueDays):</span>
this.db.exec('BEGIN');
try {
  this.repo.markReturned(loanId, overdueDays);
  this.inventory.releaseFromLoan(loan.deviceId);
  if (overdueDays &gt; 0) {
    const evt = this.bus.createEnvelope('lending', LENDING_EVENTS.LOAN_RETURNED_OVERDUE, {
      loanId, studentId: loan.studentId, deviceId: loan.deviceId,
      overdueDays, dailyFineVnd: device.dailyFineVnd,
    });
    eventId = evt.id;
    this.bus.stagePublication(evt); <span class="tok-comment">// ghi nháp nguyên tử trong CÙNG transaction SQLite!</span>
  }
  this.db.exec('COMMIT');
} catch (err) {
  this.db.exec('ROLLBACK');
  throw err;
}
<span class="tok-comment">// Listener chạy SAU COMMIT: lỗi SMTP ở notifications không thể rollback lending/penalties</span>
const dispatch = eventId ? this.bus.dispatchAfterCommit(eventId) : { delivered: [], failed: [] };</code></pre>

<pre><code class="language-bash">node chay/swarch-3-2-modular-monolith/01-modular-monolith-runtime.ts</code></pre>

<div class="out">=== LabFlow AI Modular Monolith — Runtime &amp; Event Publication Demo ===

[Flow A] Checkout OSC-RIGOL-01 for SE181001:
  result=OK loanId=LN-001 deviceStatus=LOANED
  dispatched=lending.loan_created-&gt;notifications failed=0

[Flow B] Return LN-001 with 4 overdue days while SMTP is DOWN:
  returnResult=OK deviceStatus=AVAILABLE
  pub EVT-0001::notifications | lending.loan_created | status=COMPLETED | attempts=1 | err=-
  pub EVT-0002::penalties | lending.loan_returned_overdue | status=COMPLETED | attempts=1 | err=-
  pub EVT-0003::notifications | penalties.fine_assessed | status=INCOMPLETE | attempts=1 | err=SMTP_TIMEOUT_504

[Flow C] SE181001 tries to borrow STM32-KIT-04 while fine is unpaid:
  result=BLOCKED reason=UNPAID_FINE:200000_VND deviceStatus=AVAILABLE

[Flow D] SMTP recovers -&gt; republishIncomplete() sweep #1 and #2 (idempotency check):
  sweep#1 delivered=penalties.fine_assessed-&gt;notifications failed=0
  sweep#2 delivered=none failed=0
  total notification rows=2
  delivery EVT-0001 | IN_PROCESS_EMAIL | SE181001@fpt.edu.vn | [LabFlow] Checked out OSC-RIGOL-01 (due 2026-12-10)
  delivery EVT-0003 | IN_PROCESS_EMAIL | SE181001@fpt.edu.vn | [LabFlow] Overdue fine 200000 VND for LN-001

[Flow E] Extracting notifications to an external-queue adapter (0 lines changed in lending):
  checkout SE182045 result=OK loanId=LN-002
  externalQueueCount=1
  externalMessage={"topic":"labflow.notifications.v1","eventId":"EVT-0004","payload":{"loanId":"LN-002","studentId":"SE182045","deviceId":"STM32-KIT-04","deviceName":"STM32 Nucleo IoT Kit","dueDate":"2026-12-18"}}</div>

<p>Hãy đọc kỹ năm luồng vừa chạy! Ở <strong>Luồng B</strong>, <code>notifications</code> sập với lỗi <code>SMTP_TIMEOUT_504</code>, thế nhưng <code>LN-001</code> vẫn trả thành công, máy <code>OSC-RIGOL-01</code> về lại <code>AVAILABLE</code>, <code>penalties</code> vẫn ghi phạt <code>200.000 VND</code>, và dòng <code>EVT-0003::notifications</code> nằm an toàn ở trạng thái <code>INCOMPLETE</code>. Ở <strong>Luồng C</strong>, sinh viên <code>SE181001</code> lập tức bị chặn mượn bộ kit mới qua <code>BorrowerStandingPort</code> mà không tạo vòng lặp import. Ở <strong>Luồng D</strong>, lượt quét khôi phục gửi bù đúng 1 email bị lỡ, và lượt quét thứ hai trả <code>none</code> (chống trùng hoàn hảo!). Còn ở <strong>Luồng E</strong>, ta đổi <code>notifications</code> sang adapter hàng đợi ngoài mà <strong>sửa đúng 0 dòng trong <code>lending</code></strong>.</p>

<h4>Demo 2 — Bộ kiểm toán tĩnh Ranh giới, Quyền sở hữu SQL &amp; Vòng lặp (bản TypeScript tương đương Spring Modulith <code>verify()</code>)</h4>
<p>Demo 2 quét song song <code>app/modules/</code> sạch và <code>bad-monolith/modules/</code> cố tình mắc đủ bốn lỗi kinh điển (import chui tệp trong <code>internal/</code>, vòng lặp <code>lending &harr; penalties</code>, phụ thuộc chưa khai báo và SQL <code>JOIN</code> chéo đọc bảng <code>inv_devices</code> lẫn <code>pen_fines</code>).</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy chay/swarch-3-2-modular-monolith/02-module-boundary-and-sql-auditor.ts</span>
<span class="tok-comment"># Kiểm 4 luật: 1) rò import internal/  2) khai báo allowedDependencies</span>
<span class="tok-comment">#              3) tiền tố sở hữu bảng SQL  4) bắt vòng lặp DFS + thứ tự topo</span>
node chay/swarch-3-2-modular-monolith/02-module-boundary-and-sql-auditor.ts</code></pre>

<div class="out">=== Audit: app/modules (Clean LabFlow Modular Monolith) ===
Modules (4): inventory, lending, notifications, penalties
Dependency graph:
  inventory -&gt; [none]
  lending -&gt; [inventory]
  notifications -&gt; [lending, penalties]
  penalties -&gt; [lending]
Topological build/extraction order: inventory -&gt; lending -&gt; penalties -&gt; notifications
Verdict: PASS (0 violations)

=== Audit: bad-monolith/modules (Fake Modular Monolith) ===
Modules (4): inventory, lending, notifications, penalties
Dependency graph:
  inventory -&gt; [notifications]
  lending -&gt; [inventory, penalties]
  notifications -&gt; [none]
  penalties -&gt; [lending]
Topological build/extraction order: NONE (cycle present)
Verdict: FAIL (6 violations)
  - [UNDECLARED_DEPENDENCY] inventory/index.ts: depends on 'notifications', not listed in allowedDependencies=[]
  - [INTERNAL_IMPORT_LEAK] lending/index.ts: imports inventory/internal/inventory.repo.ts directly (only index.ts or events.ts are public)
  - [UNDECLARED_DEPENDENCY] lending/index.ts: depends on 'penalties', not listed in allowedDependencies=[inventory]
  - [CROSS_MODULE_SQL_ACCESS] lending/index.ts: SQL accesses table 'inv_devices' owned by module 'inventory' (prefix 'inv_')
  - [CROSS_MODULE_SQL_ACCESS] lending/index.ts: SQL accesses table 'pen_fines' owned by module 'penalties' (prefix 'pen_')
  - [MODULE_CYCLE] lending/index.ts: cyclic module dependency detected: lending -&gt; penalties -&gt; lending</div>

<h4>Demo 3 — Sáu cổng Fitness Function tự động trong CI bằng <code>node:test</code></h4>
<p>Đưa bộ kiểm toán và bài kiểm khôi phục sự kiện vào <code>node:test</code> giúp repo Node/TypeScript của bạn có hàng rào bảo vệ tự động y hệt <code>ModularityVerificationTest</code> bên Spring Boot:</p>

<pre><code class="language-bash">node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts</code></pre>

<div class="out">✔ Gate 1: No module imports another module internal/ files (0.473833ms)
✔ Gate 2: Module dependency graph is strictly acyclic (DAG) (0.409291ms)
✔ Gate 3: Every cross-module dependency is declared in MODULE_MANIFEST.allowedDependencies (0.06225ms)
✔ Gate 4: Strict SQL table ownership (no cross-module FROM/JOIN/UPDATE) (0.063542ms)
✔ Gate 5: Event Publication Registry survives listener failure and recovers idempotently (1.681666ms)
✔ Gate 6: Negative test — auditor reliably detects all 4 boundary violation classes in bad-monolith (0.09825ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 102.166458</div>

<h4>Demo 4 — Bộ kiểm Java 21 thuần &amp; Bằng chứng <code>javac</code> thật (vì sao cần Spring Modulith chứ <code>package-private</code> chưa đủ)</h4>
<p>Chạy tệp JDK 21 thuần dưới đây để tận mắt thấy hai sự thật của trình biên dịch Java: <code>javac</code> chặn được hành vi gọi sang lớp <code>package-private</code> ở package gốc (<code>InventoryStore</code>), nhưng lại <em>cho qua</em> khi module khác import lớp <code>public</code> nằm trong sub-package <code>.internal</code> (<code>com.labflow.inventory.internal.InventoryJdbcRepo</code>) — đó chính là lý do Spring Modulith ra đời!</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy bằng tệp chạy java của JDK 21 trên máy bạn (vd Homebrew openjdk@21/bin/java)</span>
java chay/swarch-3-2-modular-monolith/04-JavaModuleBoundaryVerifier.java</code></pre>

<div class="out">=== Java 21 Module Boundary &amp; Encapsulation Verifier ===

[Scan: clean (Spring Modulith layout)] files=4 modules=[inventory, lending, penalties]
  inventory -&gt; []
  lending -&gt; [inventory]
  penalties -&gt; [lending]
  Verdict: PASS (0 violations)

[Scan: bad-subpackage (public class inside .internal)] files=2 modules=[inventory, lending]
  inventory -&gt; []
  lending -&gt; [inventory]
  Verdict: FAIL (1 violation)
    - INTERNAL_SUBPACKAGE_LEAK: lending/LeakyLendingController.java imports com.labflow.inventory.internal.InventoryJdbcRepo

--- Real JDK 21 javac test #1: package-private in root package ---
  Compiled: false
  javac [ERROR]: com.labflow.inventory.InventoryStore is not public in com.labflow.inventory; cannot be accessed from outside package
  javac [ERROR]: com.labflow.inventory.InventoryStore is not public in com.labflow.inventory; cannot be accessed from outside package
  javac [ERROR]: com.labflow.inventory.InventoryStore is not public in com.labflow.inventory; cannot be accessed from outside package

--- Real JDK 21 javac test #2: public class in .internal sub-package ---
  Compiled: true</div>

<h3>6. Đánh đổi kiến trúc &amp; ADR-0020 cho LabFlow AI</h3>
<p>Modular Monolith là điểm cân bằng cực kỳ thực dụng, nhưng cũng như mọi phong cách kiến trúc khác, nó luôn là một <strong>sự đánh đổi</strong> (<em>trade-off</em>), không phải viên đạn bạc:</p>

<table>
<thead>
  <tr>
    <th>Được gì</th>
    <th>Mất gì / Trả giá gì</th>
    <th>Khi nào KHÔNG dùng Modular Monolith (ví dụ LabFlow)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Đóng gói chặt mà không tốn độ trễ mạng:</strong> Gọi hàm trong tiến trình + sự kiện có kiểu chạy tính bằng micro-giây, không mất công retry HTTP hay distributed tracing.</td>
    <td><strong>Chung bán kính nổ tiến trình (<em>blast radius</em>):</strong> Lỗi tràn bộ nhớ (OOM) hoặc sập tiến trình ở một module vẫn kéo khởi động lại cả các module cùng chạy trong Node/JVM đó.</td>
    <td><strong>Bản mẫu CRUD vứt đi làm trong 1 tuần:</strong> App hackathon 2 bảng dữ liệu do 1 người viết cứ dùng phân tầng gọn (Bài 3.1) cho nhanh, khỏi tốn công viết manifest và bảng sự kiện.</td>
  </tr>
  <tr>
    <td><strong>Triển khai 1 khối đơn giản:</strong> Vừa khít một VPS 6 GB RAM (như <code>cuongthai.com</code> và đồ án LabFlow SEP490) với một đường ống CI và giao dịch ACID cục bộ.</td>
    <td><strong>Co giãn đồng loạt &amp; chung một nền tảng runtime:</strong> Không thể tăng riêng CPU/GPU cho luồng AI/IoT khác với <code>inventory</code> khi cả hai nằm chung một tiến trình.</td>
    <td><strong>Tác vụ đa ngôn ngữ hoặc đỉnh tải cực đoan:</strong> Worker chạy suy luận AI bằng Python/CUDA hay luồng thu cảm biến IoT tần suất cao của LabFlow cần tách thành worker/dịch vụ riêng ngay khi đe doạ độ trễ đặt phòng (Chương 4).</td>
  </tr>
  <tr>
    <td><strong>Refactor rẻ &amp; sẵn đường tách dịch vụ:</strong> Chỉnh ranh giới tốn 1 PR; tách module sạch sau này chỉ cần tráo adapter (Demo 1 Luồng E).</td>
    <td><strong>Đòi hỏi kỷ luật đội ngũ:</strong> Phải chịu khó không viết SQL <code>JOIN</code> tiện tay xuyên module, định nghĩa DTO công khai rõ ràng và giữ test fitness luôn xanh.</td>
    <td><strong>Tổ chức lớn có nhiều đội cần lịch phát hành độc lập:</strong> Khi nhiều đội liên tục bị kẹt ở hàng đợi deploy chung và cản lịch phát hành của nhau, nhu cầu triển khai độc lập sẽ đẩy bạn sang service-based hoặc microservices (Chương 4 &amp; định luật Conway ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-12-1-conway-team-topologies">Bài 12.1</a>).</td>
  </tr>
  <tr>
    <td><strong>Một máy chủ CSDL &amp; giao dịch ACID cục bộ:</strong> Sao lưu gọn, ít chi phí vận hành và ghi nghiệp vụ + ghi nháp sự kiện nguyên tử mà không cần giao dịch phân tán 2PC.</td>
    <td><strong>Nút cổ chai pool kết nối CSDL dùng chung:</strong> Khi các module dùng chung một pool kết nối DB, chỉ một truy vấn chậm hoặc tác vụ quét nặng ở một module có thể làm cạn sạch kết nối của các module lõi như <code>lending</code> — cần đặt pool kết nối riêng hoặc timeout truy vấn chặt theo từng module, và luôn theo dõi sát ranh giới tài nguyên này.</td>
    <td><strong>Yêu cầu cô lập tầng dữ liệu &amp; SLA cứng:</strong> Khi module báo cáo nặng hoặc nhận webhook ngoài tuyệt đối không được tranh giành kết nối DB hay IOPS đĩa với luồng đặt phòng/thanh toán lõi, hãy tách pool kết nối trước và tách thành dịch vụ + CSDL riêng nếu xung đột còn tiếp diễn.</td>
  </tr>
</tbody>
</table>

<p>Nối tiếp ngay sau <code>ADR-0019</code> (ở Bài 3.1), đây là bản MADR hoàn chỉnh ghi lại quyết định nâng cấp lõi LabFlow AI lên Modular Monolith:</p>

<pre><code class="language-text"># ADR-0020: Adopt Domain-Partitioned Modular Monolith with In-Process Event Publication Registry for LabFlow AI Core

- Status: Accepted (supersedes structural details of ADR-0019 as core domains expand)
- Date: 2026-12-06
- Deciders: LabFlow AI Architecture Team (SEP490 Capstone)
- Context: LabFlow AI now spans multiple interacting domains (rooms/certifications, hardware
  inventory, equipment lending, overdue penalties, notifications, and upcoming IoT/AI). Running
  on one 6 GB RAM VPS with a 4–5 student team, splitting into 4+ microservices would waste RAM,
  add Docker/broker failure modes, and slow feature delivery. However, plain Package-by-Feature
  alone risks cross-feature SQL JOINs, circular dependencies (lending &lt;-&gt; penalties), and
  lost side effects when SMTP/external calls fail.

### Decision Drivers
- Enforce strict domain &amp; data boundaries so any module can later be extracted cleanly.
- Keep local deployment, debugging, and transactions simple for a small student/OJT team.
- Isolate non-critical side effects (email/push notifications) from core lending transactions.

### Considered Options
1. Modular Monolith with explicit index.ts/events.ts facades, owned table prefixes/schemas,
   DIP ports to prevent cycles, and a persistent Event Publication Registry (CHOSEN).
2. Stay on loose Package-by-Feature with shared Prisma queries and plain EventEmitter.
3. Split immediately into 4 separate Express/Spring Boot microservices + Kafka broker.

### Decision Outcome
Chosen Option 1. Each domain module owns exclusive table prefixes (inv_, lnd_, pen_, ntf_ in
local SQLite; dedicated PostgreSQL schemas in production), exposes only index.ts + events.ts,
declares allowedDependencies, breaks cycles via DIP ports (BorrowerStandingPort), and stages
cross-module events atomically in sys_event_publications before post-commit dispatch.

### Consequences
- Good, because all 4 core modules deploy in 1 container, run 6 CI fitness gates in ~102 ms
  (measured on macOS arm64, Node v26.8.1), and isolate SMTP outages without rolling back loans.
- Good, because notifications can be extracted to an external queue/worker with 0 edits inside
  lending or penalties (verified in Demo 1 Flow E).
- Bad, because cross-module reporting views cannot use ad-hoc SQL JOINs directly across module
  tables (must call public APIs or build dedicated read projections — previewing CQRS in 9.4).
- Revisit trigger: Extract a module into an independent deployable service (Chapter 4) when
  (a) a module’s CPU/memory load threatens core booking p95 latency, (b) it requires a different
  runtime (e.g., Python AI worker), or (c) team splits into 2+ squads needing independent deploys.

### Confirmation
Verified on every PR via &#96;node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts&#96;
(6/6 gates green) and &#96;java chay/swarch-3-2-modular-monolith/04-JavaModuleBoundaryVerifier.java&#96;.</code></pre>

<p><strong>Tóm tắt tiếng Việt của <code>ADR-0020</code>:</strong> Khi LabFlow AI mở rộng ra nhiều miền tương tác (phòng/chứng chỉ, kho thiết bị, mượn trả, phạt quá hạn, thông báo) trên cùng một VPS 6 GB RAM với đội 4–5 sinh viên, nhóm chốt <strong>Phương án 1 (Modular Monolith)</strong>: mỗi module sở hữu độc quyền tiền tố bảng/schema riêng, chỉ lộ <code>index.ts</code> + <code>events.ts</code>, gỡ vòng lặp bằng cổng DIP (<code>BorrowerStandingPort</code>) và ghi sự kiện nguyên tử qua <code>sys_event_publications</code> trước khi phát sau commit. Nhờ đó 6 cổng CI chạy trong ~102 ms (đo trên máy soạn), cô lập lỗi SMTP không làm rollback phiếu mượn, và đã định sẵn 3 ngưỡng quay lại xem xét để tách dịch vụ riêng khi thật sự cần.</p>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Ở các đội Spring Boot doanh nghiệp (FPT Software, fintech, thương mại điện tử):</strong> Xu hướng thực tế hiện nay là ghép <strong>Spring Boot 3 + Spring Modulith + ArchUnit</strong> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>) với <strong>mỗi module một schema PostgreSQL riêng</strong> (vd <code>lending.loans</code>, <code>penalties.fines</code>, tách thư mục migration Flyway/Liquibase riêng và tốt nhất là tách user CSDL riêng). Mọi PR đều chạy <code>ApplicationModules.of(...).verify()</code> và cập nhật sơ đồ PlantUML tự sinh để tài liệu kiến trúc không bao giờ lệch mã nguồn.</li>
  <li><strong>Ở các công ty làm sản phẩm dùng Node.js / TypeScript:</strong> Vì TypeScript không có từ khoá <code>package-private</code> xuyên thư mục, đội ngũ ép luật Modular Monolith trong CI bằng <strong>ESLint <code>eslint-plugin-boundaries</code></strong>, <strong>Dependency Cruiser</strong>, <strong>Nx module boundary tags</strong> hoặc bộ quét <code>node:test</code> tự viết giống Demo 3 — kết hợp tách rạch ròi thư mục schema Prisma hoặc lớp repository theo từng module.</li>
  <li><strong>Khi PM yêu cầu màn hình báo cáo tổng hợp xuyên nhiều module:</strong> Khi PM xin một bảng Dashboard gộp <code>lnd_loans</code> + <code>inv_devices</code> + <code>pen_fines</code>, đội có kỷ luật <em>không</em> phá luật sở hữu bảng bằng câu <code>JOIN</code> chui trong <code>lending</code>. Thay vào đó, họ ghép dữ liệu qua Public API ở tầng BFF/tổng hợp (nếu dữ liệu nhỏ) hoặc dựng một <strong>Module Đọc / Báo cáo (Read Model)</strong> tự nghe sự kiện miền để cập nhật bảng tổng hợp riêng (mẫu CQRS bạn sẽ học sâu ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Bài 9.4</a>).</li>
  <li><strong>Nối mạch sang các bài tiếp theo trong khoá:</strong> Ở phần còn lại của Chương 3, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Bài 3.3</a> học kiến trúc Microkernel (plug-in), <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Bài 3.4</a> học kiến trúc Đường ống (Pipeline), và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> gom cả Chương 3 thành Mốc dự án 3. Xa hơn, <a href="/courses/software-architecture/learn?lessonSlug=swarch-6-3-bounded-context">Bài 6.3 (Bounded Context)</a> cho bạn lăng kính DDD chiến lược để biết đặt tường module <em>ở đâu cho đúng</em>, còn <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Bài 9.3</a> nâng bảng Event Publication của hôm nay lên Transactional Outbox phân tán đầy đủ.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / OJT — "Khác biệt thật sự giữa chia thư mục theo tính năng (Package by Feature) và một Modular Monolith đích thực là gì?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Package theo tính năng mới chỉ gom tệp theo miền; nếu không có thêm ràng buộc, tính năng này vẫn tự do import repository và chạy SQL JOIN sang bảng của tính năng kia. Modular Monolith đích thực thêm bốn bảo đảm cứng trong cùng một đơn vị triển khai: mặt tiền công khai hẹp (ẩn <code>internal/</code>), quyền sở hữu dữ liệu/bảng độc quyền, đồ thị phụ thuộc không chu trình (thường nhờ sự kiện trong tiến trình) và kiểm chứng ranh giới tự động trong CI (Spring Modulith / ArchUnit / test biên Node).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Cùng nằm trên một máy chủ PostgreSQL sao lại phải cấm SQL <code>JOIN</code> giữa hai module cho cực vậy?" &rarr; Vì câu SQL JOIN trực tiếp buộc chặt module A vào cấu trúc bảng nội bộ của module B; đổi một cột ở B làm vỡ A và khoá chết khả năng tách module ra dịch vụ riêng về sau.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói "Modular Monolith là mỗi module chạy một container Docker riêng" (đó đã là hệ phân tán, không còn là monolith).</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 năm — "Module A (<code>lending</code>) cần kiểm tra nợ phạt từ Module B (<code>penalties</code>), trong khi Module B lại nghe sự kiện trả trễ từ Module A. Như vậy sinh ra vòng lặp phụ thuộc — bạn gỡ bằng cách nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Áp dụng <strong>Đảo ngược phụ thuộc (DIP)</strong> ngay tại ranh giới module: <code>lending</code> tự định nghĩa interface cổng nhỏ (<code>BorrowerStandingPort</code>) trong hợp đồng công khai của nó, còn <code>penalties</code> cài đặt interface đó đồng thời đăng ký nghe sự kiện từ <code>lending</code>. Gốc lắp ráp ứng dụng (<code>bootstrap.ts</code> hoặc Spring DI container) nối hai bên lúc khởi động — mũi tên phụ thuộc giữ đúng một chiều (<code>penalties &rarr; lending</code>), hết sạch chu trình.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Còn cách hợp lệ nào khác nếu bạn không muốn bất kỳ lời gọi đồng bộ nào giữa hai module?" &rarr; Cho <code>lending</code> giữ một bảng chiếu đọc cục bộ siêu nhỏ lưu mã sinh viên đang bị khoá, cập nhật bất đồng bộ khi nhận sự kiện <code>FineAssessed</code> / <code>FinePaid</code> — đổi tính nhất quán tức thì lấy sự tách rời hoàn toàn.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Hoặc gộp phăng <code>lending</code> và <code>penalties</code> thành một module khổng lồ, hoặc vứt cả hai service vào thư mục <code>shared/</code>.</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 năm — "Vì sao dùng <code>EventEmitter</code> trong RAM (hoặc Spring <code>ApplicationEvent</code> đồng bộ) lại rủi ro cho sự kiện xuyên module, và Spring Modulith giải quyết thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Listener đồng bộ chạy chung transaction với bên phát — nếu SMTP quá giờ ở <code>notifications</code> thì có thể làm rollback luôn lượt trả thiết bị hợp lệ ở <code>lending</code>. Ngược lại, <code>EventEmitter</code> bất đồng bộ trong RAM lại đánh rơi vĩnh viễn sự kiện nếu tiến trình sập ngay sau commit. <code>@ApplicationModuleListener</code> của Spring Modulith (đi kèm starter lưu sổ công bố JDBC/JPA) giải quyết cả hai bằng cách ghi một dòng <code>INCOMPLETE</code> vào bảng <code>event_publication</code> trong cùng transaction của bên phát và phát bất đồng bộ sau commit trong một transaction <code>REQUIRES_NEW</code> riêng. Điểm cực kỳ quan trọng cần nhớ: mặc định Spring Modulith <strong>không tự gửi lại</strong> các sự kiện chưa hoàn tất — bạn phải bật <code>spring.modulith.events.republish-outstanding-events-on-restart=true</code> hoặc gọi API <code>IncompleteEventPublications</code> (vd từ job định kỳ) để các dòng lỗi thật sự được thử lại một cách chống trùng (<em>idempotent</em>).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Cơ chế thử lại đó buộc mọi listener phải thoả mãn điều kiện bắt buộc gì?" &rarr; Mọi listener phải <strong>idempotent</strong> (vd ràng buộc duy nhất trên <code>source_event_id</code> hoặc <code>loan_id</code>) vì nếu tiến trình sập ngay sau khi gửi email nhưng trước khi kịp đánh dấu <code>COMPLETED</code>, sự kiện sẽ được phát lại một lần nữa.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "cứ bọc <code>try/catch</code> rồi <code>console.error</code> là xong" — ghi log lỗi vẫn làm mất vĩnh viễn khoản phạt hoặc thông báo quan trọng.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "Giám đốc kỹ thuật hỏi: ‘Nếu giờ bắt đầu bằng Modular Monolith, mai mốt cần Microservices có phải đập đi viết lại từ đầu không?’ Bạn trả lời ra sao?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Ngược lại hoàn toàn: Modular Monolith giữ kỷ luật là con đường nhanh và ít rủi ro nhất <em>để đi tới</em> microservices, vì nó cho phép kiểm chứng đúng ranh giới miền với chi phí rẻ trong một tiến trình trong khi vẫn giữ chặt mặt tiền, không chu trình, tách quyền sở hữu bảng/schema và sự kiện bền bỉ. Khi ngưỡng đo thật sự xuất hiện (co giãn tải riêng, cần runtime khác, hoặc nhiều đội kẹt lịch deploy), tách một module chỉ là tráo adapter sự kiện/API sang hàng đợi hoặc HTTP mà không sửa bên gọi — trái hẳn với tách sớm khi ranh giới chưa rõ rất dễ rơi vào bẫy distributed monolith. Trên thực tế, Shopify chọn modular hoá ngay bên trong monolith, còn Segment gom ngược các microservice về một dịch vụ để cắt gánh nặng vận hành qua nhiều repo.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Bạn lấy bằng chứng gì hôm nay để chứng minh với sếp rằng một module THẬT SỰ tách được chứ không chỉ nói miệng?" &rarr; Đưa ra ba bằng chứng kiểm được: test ranh giới &amp; chu trình chạy xanh trên mọi PR, schema/tài khoản CSDL tách riêng không có SQL xuyên schema, và bài test tráo adapter giao tiếp sự kiện thành công (như Luồng E trong demo).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Hứa hão "tách sau này không tốn công gì" — cần nói thẳng là khi tách qua mạng vẫn phải thêm timeout, observability và đường ống triển khai riêng, chính vì vậy chỉ tách module nào thật sự đáng trả chi phí đó.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-3-2-modular-monolith/01-modular-monolith-runtime.ts</code> và lần theo từ Luồng A đến Luồng E: kiểm chứng dòng <code>EVT-0003::notifications</code> giữ trạng thái <code>INCOMPLETE</code> khi SMTP hỏng ở Luồng B, sinh viên <code>SE181001</code> bị chặn ở Luồng C với mã <code>UNPAID_FINE:200000_VND</code>, và lượt quét khôi phục thứ hai ở Luồng D trả <code>none</code>.</li>
  <li>Chạy <code>node chay/swarch-3-2-modular-monolith/02-module-boundary-and-sql-auditor.ts</code> và đối chiếu cả 6 lỗi bị bắt trong <code>bad-monolith/modules/</code> với 0 lỗi trong <code>app/modules/</code>.</li>
  <li>Cố tình phá hai luật Modular Monolith trong tệp <code>chay/swarch-3-2-modular-monolith/app/modules/lending/index.ts</code>: (a) tạm thêm <code>import { PenaltiesModuleApi } from '../penalties/index.ts';</code> và (b) thêm một chuỗi giả lập <code>const leak = 'SELECT * FROM pen_fines';</code>. Chạy <code>node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts</code> để tận mắt thấy Gate 2, Gate 3 và Gate 4 lập tức báo ĐỎ!</li>
  <li>Khôi phục <code>app/modules/lending/index.ts</code> về sạch sẽ, sau đó chạy lại cả <code>node --test chay/swarch-3-2-modular-monolith/03-modular-monolith-fitness.test.ts</code> lẫn <code>java chay/swarch-3-2-modular-monolith/04-JavaModuleBoundaryVerifier.java</code> (bằng JDK 21 trên máy bạn).</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn nhìn thấy Gate 2, 3 và 4 báo đỏ lúc cố tình phá, khôi phục xong <code>lending/index.ts</code>, xác nhận <code>03-modular-monolith-fitness.test.ts</code> trả <code>pass 6 / fail 0</code>, và kiểm chứng Demo 4 in <code>Compiled: false</code> cho lớp <code>package-private</code> ở package gốc (<code>InventoryStore</code>) đối lập với <code>Compiled: true</code> + lỗi <code>INTERNAL_SUBPACKAGE_LEAK</code> cho <code>InventoryJdbcRepo</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Modular Monolith (Nguyên khối theo module)</span><span class="v">Ứng dụng triển khai như một khối duy nhất nhưng chia bên trong thành các module miền đóng gói chặt, sở hữu dữ liệu độc quyền và có CI kiểm ranh giới.</span></div>
  <div class="kv"><span class="k">Public Module Facade (Mặt tiền công khai module)</span><span class="v">Bề mặt nhập khẩu hẹp duy nhất (<code>index.ts</code> / <code>events.ts</code> hoặc package gốc của Spring Modulith) mà các module khác được phép gọi vào.</span></div>
  <div class="kv"><span class="k">Data / Table Ownership (Quyền sở hữu dữ liệu/bảng)</span><span class="v">Quy tắc mỗi bảng/schema chỉ thuộc về đúng một module đọc ghi; module khác phải đi qua Public API hoặc sự kiện, cấm SQL JOIN xuyên module.</span></div>
  <div class="kv"><span class="k">Spring Modulith</span><span class="v">Dự án chính thức của Spring giúp định nghĩa module ứng dụng trong Spring Boot, kiểm ranh giới/chu trình bằng <code>ApplicationModules.of(...).verify()</code>, tự sinh sơ đồ và quản lý Event Publication Registry.</span></div>
  <div class="kv"><span class="k">Event Publication Registry (Sổ công bố sự kiện)</span><span class="v">Bảng CSDL (<code>sys_event_publications</code> / <code>event_publication</code>) ghi trong cùng transaction với bên phát để theo dõi các lượt gửi sự kiện chưa xong và thử lại chống trùng khi có lỗi.</span></div>
  <div class="kv"><span class="k">Dependency Cycle (Vòng lặp phụ thuộc)</span><span class="v">Tình trạng Module A phụ thuộc Module B và Module B (trực tiếp hoặc bắc cầu) phụ thuộc ngược lại Module A, phá hỏng khả năng hiểu độc lập và tách dịch vụ.</span></div>
  <div class="kv"><span class="k">Distributed Monolith (Nguyên khối phân tán)</span><span class="v">Phản mẫu tệ nhất của cả hai thế giới: xé các module vẫn dính chặt nhau qua mạng, vừa tốn độ trễ/chi phí vận hành microservices vừa không thể deploy độc lập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Modular Monolith = tường miền chặt ngay trong một đơn vị triển khai:</strong> Vượt lên trên Package theo tính năng bằng mặt tiền công khai rõ ràng, ẩn toàn bộ <code>internal/</code>, sở hữu bảng/schema độc quyền và cấm tuyệt đối vòng lặp phụ thuộc.</li>
  <li><strong>Phá vòng lặp bằng Đảo ngược phụ thuộc (DIP), không gộp bừa:</strong> Cho <code>lending</code> sở hữu cổng <code>BorrowerStandingPort</code> còn <code>penalties</code> cài đặt cổng đó giữ đồ thị sạch dạng DAG một chiều (<code>inventory &larr; lending &larr; penalties &larr; notifications</code>).</li>
  <li><strong>Ép ranh giới tự động trong CI ở cả hai hệ sinh thái:</strong> Dùng <code>ApplicationModules.of(...).verify()</code> của Spring Modulith bên Spring Boot (vì <code>javac</code> không chặn được import vào lớp <code>public</code> trong sub-package <code>.internal.*</code>!) và <code>node:test</code> / ESLint boundary + quét tiền tố bảng SQL bên Node.js/TypeScript.</li>
  <li><strong>Làm sự kiện trong tiến trình chịu lỗi thật sự:</strong> Ghi nháp sự kiện vào bảng công bố trong cùng transaction cục bộ, phát listener sau khi commit để lỗi phụ (như quá giờ SMTP) không rollback nghiệp vụ lõi, và quét khôi phục chống trùng.</li>
  <li><strong>Dùng Modular Monolith làm bước đệm vững trước Microservices:</strong> Ranh giới sạch cho phép tách riêng một module (như <code>notifications</code>) chỉ bằng cách tráo adapter mà sửa 0 dòng ở bên gọi — đúng với bài học thực tế từ Shopify (modular hoá nội bộ monolith), Segment (gom ngược microservice về một dịch vụ) và Prime Video (gom riêng một luồng giám sát và báo cáo giảm hơn 90% chi phí hạ tầng cho luồng đó).</li>
  <li><strong>Khoá quyết định và ngưỡng tiến hoá bằng ADR:</strong> <code>ADR-0020</code> chốt kỷ luật module cho LabFlow AI và ghi rõ ba ngưỡng tải, runtime, quy mô đội để biết đúng lúc nào mới cần tách dịch vụ riêng.</li>
</ul>

<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Dự án chính thức Spring Modulith</span><span class="lc-sub">Tài liệu gốc về dựng modular monolith trên Spring Boot, kiểm ranh giới/chu trình, tự xuất sơ đồ PlantUML và dùng <code>@ApplicationModuleListener</code> cùng Event Publication Registry.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Câu chuyện kỹ thuật thật giải thích vì sao Shopify chia nguyên khối lớn thành các component theo miền ngay bên trong monolith thay vì đập ra microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Bài viết thẳng thắn của đội kỹ thuật Segment về cái giá vận hành khi tách quá nhiều microservices và lý do gom ngược lại giúp tăng tốc độ phát triển.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech — Mở rộng dịch vụ giám sát âm thanh/video và giảm 90% chi phí (2023)</span><span class="lc-sub">Bài blog kỹ thuật chính thức nơi đội Prime Video báo cáo giảm hơn 90% chi phí hạ tầng cho riêng luồng giám sát này sau khi gom các thành phần phân tán về một tiến trình (không khái quát hoá cho mọi bài toán).</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ArchUnit</span><span class="lc-sub">Thư viện kiểm thử kiến trúc Java đứng sau bộ máy kiểm chứng ranh giới package và phát hiện chu trình của Spring Modulith.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/articles/microservices.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &amp; James Lewis — Microservices (2014)</span><span class="lc-sub">Bài viết nền tảng định nghĩa các đặc trưng của microservices, ranh giới thành phần và đánh đổi so với kiến trúc nguyên khối.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Microkernel (plug-in) architecture|||3.3 — Kiến trúc microkernel (plug-in)",
      slug: "swarch-3-3-microkernel",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế kiến trúc microkernel (plug-in) gồm lõi tối giản, registry, hợp đồng plug-in đánh phiên bản theo SemVer và cơ chế cô lập lỗi; phân tích VS Code, Eclipse và trình duyệt; cài đặt chạy thật bằng Node.js/TypeScript và Java 21 ServiceLoader kèm fitness function và ADR-0021 cho LabFlow AI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Monolithic Architecture Styles</span>
<h2>Microkernel (plug-in) architecture: keep the core tiny, stable, and endlessly extensible</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Lesson 3.1</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>, you structured a backend into clean layers and strict domain modules. Yet what happens when one part of your system must absorb dozens of unpredictable hardware protocols, course-specific grading rules, or third-party integrations without modifying and redeploying the core every week? This lesson teaches <strong>Microkernel (Plug-in) Architecture</strong> from the ground up: separating a tiny, stable <strong>Core System</strong> from independent <strong>Plug-in Components</strong>, dissecting how <strong>VS Code</strong>, <strong>Eclipse</strong>, and <strong>web browsers</strong> isolate extensions, designing <strong>SemVer-versioned plug-in contracts</strong> with backward-compatibility shims and fault quarantine, and running real implementations in both <strong>Node.js/TypeScript</strong> and <strong>JDK 21 <code>ServiceLoader</code></strong> — capped with <code>ADR-0021</code> for LabFlow AI.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-4-extension">IDE &amp; Developer Toolbox 1.4 — VS Code Extensions &amp; Security Risks</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2 — SemVer &amp; Lockfiles</a>, <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2 — Tags &amp; Semantic Versioning</a>, <a href="/courses/tailwind-css/learn?lessonSlug=tw-5-5-plugin">Tailwind CSS 5.5 — Plugins</a>, and <a href="/courses/prisma-orm/learn?lessonSlug=pr-8-4-extension">Prisma ORM 8.4 — Client Extensions</a>: how to <em>use</em> extensions as a developer and basic <code>MAJOR.MINOR.PATCH</code> notation (note also that <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1</a> introduced Layered, MVC, Pipe-and-Filter, Event-Driven, and Microservices, but did not cover Microkernel). We will not repeat basic SemVer syntax or IDE setup here — instead, you switch seats from <em>plug-in user</em> to <strong>platform architect</strong> who designs the Core, Registry, Versioned Contract, Isolation Boundary, and CI Fitness Gates on a brand-new <strong>LabFlow AI IoT Telemetry &amp; Lab Inspection Plug-in Engine</strong> slice.</p></div>

<h3>1. Core System and Plug-ins: anatomy of Microkernel architecture</h3>
<p>Picture a <strong>modern smartphone and its app store</strong> (or a laptop motherboard with standardized USB-C ports). The phone’s core system manages only the universal essentials: battery, screen, permissions, and app lifecycle. It does <em>not</em> ship hardcoded branches for every delivery app, photo editor, or bank in the world. Instead, each app plugs into a documented, versioned contract exposed by the OS. You can install a new app tomorrow without rewriting the OS — and if one buggy app crashes, the phone keeps running.</p>

<p>In software architecture (Richards &amp; Ford, <em>Fundamentals of Software Architecture</em>, 2020), the <strong>Microkernel architecture</strong> — also called <strong>Plug-in architecture</strong> — applies that exact idea at the <em>application</em> level (do not confuse it with academic OS microkernels like Mach or L4, though the naming inspiration is the same: keep the kernel minimal and push specialized capabilities to the edges). Every Microkernel system is built from four structural pieces:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Core System<br>(Microkernel)</span><span class="lz-v">Contains ONLY the minimal, universal workflow needed to keep the platform running (boot, lifecycle, routing, safety invariants). Zero vendor-specific <code>if/else</code> branches and zero static imports of any plug-in.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Plug-in Registry<br>&amp; Discovery</span><span class="lz-v">Scans plug-in manifests (<code>plugin.manifest.json</code> or Java <code>META-INF/services</code>), checks SemVer compatibility and allowed permissions, indexes which plug-in handles which trigger, and loads plug-ins lazily on demand.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Versioned Plug-in<br>Contract (SDK / SPI)</span><span class="lz-v">A narrow, frozen boundary of interfaces and DTOs (<code>TelemetryPluginV2</code>, <code>HostContext</code>, <code>CORE_API_VERSION</code>). Both Core and Plug-ins depend ONLY on this contract — never on each other’s internals.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Isolated Plug-in<br>Components</span><span class="lz-v">Self-contained, volatile modules implementing specialized rules or device decoders (ESP32 MQTT parser, Rigol oscilloscope CSV decoder, legacy serial scale v1). Plug-ins must NEVER import or call each other directly.</span></div>
</div>

<p><strong>Two deployment topologies (Richards &amp; Ford):</strong> First, let’s define two core terms before going further: <em>monolithic</em> means the entire application is packaged and deployed as a single unit running in-process, and <em>point-to-point</em> means the Core invokes plug-ins via direct in-memory function calls rather than over a network. A Microkernel is classified as a monolithic style because most real implementations deploy <strong>point-to-point (in-process)</strong> — plug-ins live as ESM packages, shared libraries, or JARs loaded into the same Node.js or JVM process (lowest latency, simplest deployment — e.g., ESLint, Vite, Eclipse OSGi, Java <code>ServiceLoader</code>). When you need stronger crash isolation or polyglot languages, plug-ins can run <strong>out-of-process / remote</strong> via IPC/JSON-RPC (like VS Code’s Extension Host) or HTTP/gRPC webhooks (like Stripe or GitHub Apps), trading microsecond function calls for serialization and process-management overhead.</p>

<p>How does Microkernel differ from the two monolithic styles you studied in Lessons 3.1 and 3.2?</p>

<table>
<thead>
  <tr>
    <th>Dimension</th>
    <th>Layered Monolith (3.1)</th>
    <th>Modular Monolith (3.2)</th>
    <th>Microkernel / Plug-in (3.3)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Primary axis of division</strong></td>
    <td>Horizontal technical layers (web &rarr; business &rarr; DB)</td>
    <td>Peer domain modules (<code>inventory</code>, <code>lending</code>, <code>penalties</code>)</td>
    <td>Stable minimal Core + replaceable, volatile Plug-ins</td>
  </tr>
  <tr>
    <td><strong>Who writes new features?</strong></td>
    <td>Same core backend team</td>
    <td>Internal domain squads</td>
    <td>Other internal teams, partner faculties, or third-party ecosystems</td>
  </tr>
  <tr>
    <td><strong>Adding a new variant (e.g., new IoT sensor)</strong></td>
    <td>Edit central service + redeploy whole app</td>
    <td>Edit owning domain module + redeploy</td>
    <td>Drop in a new plug-in folder/JAR conforming to contract — <strong>0 lines changed in Core</strong></td>
  </tr>
  <tr>
    <td><strong>Dependency direction</strong></td>
    <td>Top-down across layers</td>
    <td>Acyclic DAG across peer modules</td>
    <td>Inward hub-and-spoke: Plug-ins &rarr; Contract &larr; Core</td>
  </tr>
  <tr>
    <td><strong>Sweet spot in LabFlow AI</strong></td>
    <td>Simple CRUD admin screens</td>
    <td>Core domains (<code>inventory</code>, <code>lending</code>, <code>penalties</code>)</td>
    <td>IoT device protocol decoders, faculty lab grading rubrics, report exporters</td>
  </tr>
</tbody>
</table>

<p><strong>What if… FPTU’s Electronics, Chemistry, and IoT departments add 6 new hardware sensors and 4 custom lab inspection rubrics next semester?</strong> Without Microkernel, developers cram 10 <code>if (deviceType === ...)</code> branches directly into <code>TelemetryService.ts</code>. Every time the Chemistry lab changes its serial scale format, someone touches the shared core service, risks breaking the Electronics lab’s overheat alarm, and triggers a full core regression test. With Microkernel, each lab’s decoder is a standalone plug-in implementing <code>TelemetryPluginV2</code>; the Core only knows how to route a protocol to a registered plug-in and collect standardized <code>ParsedMeasurement</code> + <code>InspectionAlert</code> DTOs.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Core Bloat and Plug-in Spaghetti.</strong> Microkernel architectures quietly rot in two ways. First, <em>Core Bloat</em>: under deadline pressure, someone adds <code>if (plugin.id === 'esp32-temp') { ... }</code> inside <code>core.ts</code>, violating the Open-Closed Principle and tying the core to a specific vendor forever. Second, <em>Plug-in Spaghetti</em>: <code>plugin-B</code> imports helper functions straight out of <code>plugin-A</code>’s folder. Now disabling or upgrading <code>plugin-A</code> crashes <code>plugin-B</code>! Keep Core 100% vendor-agnostic and forbid plug-in-to-plug-in imports via automated CI rules (Demo 2 &amp; Demo 3).</p></div>

<h3>2. Three classic real-world examples: VS Code, Eclipse, and web browsers</h3>
<p>You already use Microkernel architectures for 8+ hours every single day. Comparing <strong>VS Code</strong>, <strong>Eclipse IDE</strong>, and <strong>modern web browsers (Chrome / Firefox)</strong> reveals why two systems using the same style can feel completely different in speed, stability, and security — everything comes down to <em>how they design the contract and isolation boundary</em>:</p>

<table>
<thead>
  <tr>
    <th>Architectural aspect</th>
    <th>Visual Studio Code</th>
    <th>Eclipse IDE</th>
    <th>Web Browsers (Chrome / Firefox)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Core System</strong></td>
    <td>Lightweight workbench (file explorer, editor shell, command palette, UI renderer)</td>
    <td>OSGi microkernel (Equinox runtime) — almost everything else is a bundle</td>
    <td>Rendering engine (Blink/Gecko), JS engine (V8/SpiderMonkey), networking &amp; security core</td>
  </tr>
  <tr>
    <td><strong>Plug-in unit &amp; manifest</strong></td>
    <td>Extension (<code>.vsix</code>) with <code>package.json</code> (<code>contributes</code>, <code>activationEvents</code>)</td>
    <td>OSGi Bundle (<code>.jar</code>) with <code>META-INF/MANIFEST.MF</code> + <code>plugin.xml</code></td>
    <td>WebExtension package with <code>manifest.json</code> (Chrome: Manifest V3; Firefox: supports both MV3 and MV2)</td>
  </tr>
  <tr>
    <td><strong>Contract &amp; versioning</strong></td>
    <td>Stable <code>vscode</code> API namespace + SemVer <code>engines.vscode</code> compatibility check</td>
    <td>Extension Points + OSGi SemVer <code>Import-Package</code> / <code>Require-Bundle</code> ranges</td>
    <td>Standardized WebExtensions APIs (<code>chrome.*</code> / <code>browser.*</code>) + <code>minimum_chrome_version</code></td>
  </tr>
  <tr>
    <td><strong>Activation strategy</strong></td>
    <td><strong>Lazy</strong>: boots only when an <code>activationEvent</code> fires (e.g., <code>onLanguage:typescript</code>)</td>
    <td>OSGi lazy bundle activation when a bundle’s class or extension point is first accessed</td>
    <td>Event-driven non-persistent background: <strong>Chrome MV3</strong> uses a <code>service_worker</code>; <strong>Firefox MV3</strong> uses an event page (non-persistent <code>background.scripts</code>) — both wake on events and sleep when idle</td>
  </tr>
  <tr>
    <td><strong>Isolation &amp; crash blast radius</strong></td>
    <td><strong>Out-of-process Extension Host</strong> (one shared Node.js process over RPC). A freezing extension cannot freeze typing or access the DOM — the blast radius shrinks to extension features rather than the whole editor, though other extensions sharing the same host (IntelliSense, linters…) still stall!</td>
    <td><strong>In-process JVM</strong> (separate OSGi <code>ClassLoader</code> per bundle). Fast direct Java calls, but a heavy GC pause or UI-thread block can freeze the whole IDE.</td>
    <td><strong>Multi-process OS sandbox</strong> + isolated JS worlds + explicit <code>permissions</code> &amp; <code>host_permissions</code>.</td>
  </tr>
</tbody>
</table>

<p>Look closely at why VS Code feels snappy even with 30 extensions installed — Microsoft made two bold Microkernel decisions right from the start:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Main Workbench &amp; UI Renderer Process (Core)</div><div class="lz-nsub">Owns the editor buffer, syntax rendering, and keyboard responsiveness. Extensions are <strong>never</strong> given direct access to the UI DOM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Asynchronous IPC / RPC Bridge (Strict Contract)</div><div class="lz-nsub">All communication crosses a serialized message channel mapped to the stable <code>vscode</code> API — decoupling extension bugs from UI frame rendering.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Shared Extension Host Process (Separate OS Process)</div><div class="lz-nsub">Runs extensions inside a single shared Node.js process separate from the UI (see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-1-1-tien-trinh">OS 1.1 — Processes</a>). If one extension enters an infinite loop, your typing stays responsive and VS Code identifies the culprit — the blast radius shrinks to extension features rather than the whole editor, though other extensions sharing the host (IntelliSense, linters…) still pause until the host recovers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Declarative <code>activationEvents</code> (Lazy Loading)</div><div class="lz-nsub">Opening a <code>.md</code> file does NOT load your Java or Python extensions. Extensions stay dormant as tiny JSON manifests until their trigger event fires.</div></div></div>
</div>

<div class="note-ct"><strong>Real connection from <code>cuongthai.com</code> &amp; public extension ecosystems:</strong> In production on <code>cuongthai.com</code>, every AI call passes through one unified LLM gateway where <strong>models are mapped by task, not by business module</strong> (a configuration table <code>task &rarr; model</code> swappable via environment variables, backed by a 3-provider fallback chain and a 10-minute circuit breaker on HTTP 401/403). That follows the exact same plug-in mindset: swap a provider or model without editing feature code. Production measurements on <code>cuongthai.com</code> also proved why a Core must <em>never</em> blindly trust an external plug-in/provider: one evaluated model ignored <code>max_tokens</code> and returned dozens of times more tokens than requested, bypassing cost guards until it was removed; and after the <code>10/10/2026</code> incident where local tests accidentally hit live Cloudflare R2 and sent real emails, storage and email adapters were isolated behind a mandatory sandbox adapter in non-production environments. At industry scale, browser extension ecosystems learned the same trust lesson in <strong>February 2021</strong> when Google removed the popular Chrome extension <strong>"The Great Suspender"</strong> (2M+ users) from the Chrome Web Store and remotely disabled it as malware after ownership quietly changed hands in June 2020 and updates (v7.1.8+) injected undisclosed tracking and remote-script execution — showing why manifest permissions, update reviews, and version governance matter even after an extension is already installed.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Eagerly loading every plug-in at boot and assuming plug-ins never hang.</strong> If your backend calls <code>import()</code> and <code>activate()</code> on 40 plug-ins synchronously before listening on HTTP, cold-start time balloons and one broken plug-in prevents the entire server from booting! Always separate <strong>cheap manifest discovery</strong> at startup from <strong>lazy activation</strong> on first matching event (just like VS Code’s <code>activationEvents</code> and Flow A &rarr; Flow B in Demo 1 below).</p></div>

<h3>3. Plug-in contracts, semantic versioning, and backward compatibility</h3>
<p>Think of a <strong>wall electrical socket and a travel adapter</strong>. Because the wall socket’s physical and voltage contract stays stable for decades, thousands of manufacturers can build hair dryers, laptops, and oscilloscopes independently. When a new standard arrives (USB-C Power Delivery), you do not rip out every existing wall socket overnight — you use a <strong>bridge adapter</strong> during the transition period while clearly announcing when legacy plugs will be retired.</p>

<p>In a Microkernel backend, your <strong>Plug-in Contract</strong> is a public API (just like REST API versioning in <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">API Design 4.2</a>). If you change it carelessly, every plug-in breaks simultaneously. A production-ready contract defines four elements:</p>

<ol>
  <li><strong>Declarative Manifest (<code>plugin.manifest.json</code>):</strong> States <code>id</code>, <code>version</code>, <code>coreApiRange</code> (e.g., <code>^2.0.0</code>), <code>protocol</code>, <code>activationEvent</code>, <code>permissions</code> (least privilege), and <code>entry</code>. Here <code>coreApiRange</code> states <strong>the Core API version range the plug-in requires to run safely</strong>, using SemVer caret (<code>^</code>) notation: <code>^2.0.0</code> means compatible with Core <code>&gt;=2.0.0</code> and <code>&lt;3.0.0</code> (matching Core <code>2.1.0</code>); for pre-1.0 ranges, <code>^0.9.0</code> matches only <code>0.9.x</code> (<code>&gt;=0.9.0</code> and <code>&lt;0.10.0</code>), so Core <code>2.1.0</code> rejects it immediately. The Core inspects this JSON <em>before executing a single line of plug-in code</em>.</li>
  <li><strong>Narrow, Immutable DTOs (Never Core Entities or DB Handles!):</strong> Never pass your Prisma client, raw SQLite/PostgreSQL connection, or mutable domain objects to a plug-in. Pass a <code>structuredClone</code> + deep-frozen <code>TelemetryReading</code> snapshot plus a capability-checked <code>HostContext</code> (<code>log()</code>, <code>emitAlert()</code>).</li>
  <li><strong>SemVer Compatibility Rules (<code>MAJOR.MINOR.PATCH</code>):</strong>
    <ul>
      <li><strong><code>PATCH</code> (<code>2.1.0 &rarr; 2.1.1</code>):</strong> Internal Core bugfix; zero contract change. Every <code>^2.0.0</code> plug-in continues working untouched.</li>
      <li><strong><code>MINOR</code> (<code>2.1.0 &rarr; 2.2.0</code>):</strong> Additive, optional contract enhancements (e.g., an optional <code>onHeartbeat?()</code> hook or new optional metadata field). Backward-compatible with all existing <code>^2.0.0</code> plug-ins.</li>
      <li><strong><code>MAJOR</code> (<code>1.x &rarr; 2.0.0</code>):</strong> Breaking change (e.g., replacing raw string <code>parseRaw(deviceId, rawData)</code> with structured <code>parse(reading, ctx)</code>). Plug-ins targeting <code>^1.0.0</code> can no longer run directly against Core <code>2.1.0</code>.</li>
    </ul>
  </li>
  <li><strong>Compatibility Shim &amp; Deprecation Window (<code>N</code> + <code>N-1</code>):</strong> Rather than breaking all <code>^1.0.0</code> plug-ins on release day, the Core ships a small <strong><code>adaptV1ToV2()</code> compatibility shim</strong> that bridges <code>N-1</code> (<code>^1.x</code>) plug-ins to the v2 contract while logging a clear deprecation warning (<em>"planned removal in Core 3.0.0"</em>). Plug-ins older than <code>N-1</code> (such as <code>^0.9.0</code>) are <strong>rejected fail-fast</strong> at boot!</li>
</ol>

<p>Here is the exact contract and manifest shape used in LabFlow AI’s Telemetry Microkernel (Demo 1):</p>

<pre><code class="language-json"><span class="tok-comment">// plugins/esp32-temp/plugin.manifest.json</span>
{
  "id": "esp32-temp",
  "version": "2.0.1",
  "coreApiRange": "^2.0.0",
  "protocol": "mqtt-esp32-temp",
  "activationEvent": "onProtocol:mqtt-esp32-temp",
  "permissions": ["telemetry:read", "alert:emit"],
  "entry": "index.ts"
}</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Discover Manifest</span><span class="lz-d">Read <code>plugin.manifest.json</code> at boot without importing any plug-in JS/Java code yet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Permission &amp; SemVer Gate</span><span class="lz-d">Reject forbidden capabilities (<code>fs.write</code>) and unsupported major versions (<code>^0.9.0</code>) fail-fast.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Native v2 or v1 Shim</span><span class="lz-d">Register <code>^2.0.0</code> as <code>NATIVE_V2</code> and <code>^1.0.0</code> as <code>V1_SHIM</code> (with deprecation notice) in <code>REGISTERED_LAZY</code> state.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lazy Activate</span><span class="lz-d">Dynamically load the plug-in only when the first telemetry event for its protocol arrives.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Fault Guard &amp; Quarantine</span><span class="lz-d">Pass a deep-frozen DTO clone, catch any exception, and auto-quarantine after 2 consecutive failures so healthy plug-ins never suffer.</span></div>
</div>

<div class="callout danger"><p><strong>Attacker / Security perspective — Real supply-chain incidents and why plug-ins are a prime attack surface:</strong> As you saw in <a href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-4-extension">IDE &amp; Developer Toolbox 1.4</a>, compromised plug-ins and extensions are a well-documented real-world attack vector:</p>
<ul>
  <li><strong>Real incident #1 — <code>event-stream</code> / <code>flatmap-stream</code> (npm, November 2018; GitHub Advisory <code>GHSA-mh6f-8j2x-4483</code>, npm incident report):</strong> After the original maintainer handed publish rights of the widely used <code>event-stream</code> package to a new maintainer, version <code>3.3.6</code> added a hidden dependency (<code>flatmap-stream@0.1.1</code>) containing an obfuscated payload targeting BitPay’s Copay cryptocurrency wallet to exfiltrate private keys from release builds. On November 26, 2018, npm unpublished the malicious packages and reclaimed ownership.</li>
  <li><strong>Real incident #2 — "The Great Suspender" Chrome extension (June 2020 sale &rarr; February 2021 removal):</strong> After this popular open-source tab suspender (2M+ users) was sold to an anonymous buyer in June 2020, versions <code>7.1.8</code>/<code>7.1.9</code> pushed to the Chrome Web Store added undisclosed tracking and remote-script capabilities absent from the public GitHub repo; on February 4, 2021, Google removed it from the Chrome Web Store and remotely disabled it in users’ browsers as malware.</li>
</ul>
<p><strong>How a Microkernel architect defends the boundary against these exact threats (permission allowlist + review + version pinning):</strong></p>
<ul>
  <li><strong>1. Shared-state tampering:</strong> A buggy or malicious plug-in mutates <code>reading.payload.tempC = 25</code> to hide an overheating lab device (<code>92 C</code>) from downstream logging. <em>Defense:</em> Clone and <code>deepFreeze()</code> every DTO before calling a plug-in; never expose mutable core registries or DB handles.</li>
  <li><strong>2. Privilege escalation &amp; silent malicious updates:</strong> A "USB parser" plug-in (or a hijacked update after ownership transfer, as in <em>The Great Suspender</em> and <em>event-stream</em>) silently requests <code>fs.write</code> or <code>net.egress</code> to steal <code>.env</code> secrets or exfiltrate student records. <em>Defense:</em> Enforce a strict <strong>permission allowlist</strong> at discovery time (Demo 1 rejects <code>rogue-fs-exfil</code> before loading it!), require <strong>code review on every version bump and maintainer change</strong>, and <strong>pin exact verified plug-in versions / lockfiles</strong> in production instead of auto-pulling floating updates.</li>
  <li><strong>3. Denial of Service via crash loops or CPU exhaustion:</strong> A malformed packet crashes one plug-in or triggers an infinite loop. <em>Defense:</em> Wrap every invocation in an exception boundary + consecutive-failure <strong>circuit breaker / quarantine</strong> (Demo 1 quarantines <code>flaky-tamper-plugin</code> after 2 failures while <code>oscilloscope-csv</code> keeps serving!).</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing in-process fault isolation (<code>try/catch</code>) with a security sandbox!</strong> Wrapping an in-process Node.js or Java plug-in in <code>try/catch</code> and <code>Object.freeze()</code> stops <em>accidental bugs</em> and naive mutation, but it does <strong>NOT</strong> stop a deliberately malicious plug-in running in the same process from reading <code>process.env</code>, blocking the Node.js single-threaded event loop with <code>while (true) {}</code>, or consuming all heap RAM until the OS OOM-kills the whole container! Be crystal-clear on your trust boundary: <strong>in-process plug-ins = trusted, code-reviewed internal/partner modules</strong>; <strong>untrusted third-party user code = separate OS process / container / WebAssembly (Wasm) sandbox with CPU &amp; memory limits</strong>.</p></div>

<h3>4. On the Spring Boot &amp; Java side: from JDK 21 ServiceLoader to Spring Plugin and PF4J</h3>
<p>Since you also learn Spring Boot alongside your main Node.js/TypeScript track, notice that the exact same Microkernel concepts map 1-to-1 across both ecosystems:</p>

<table>
<thead>
  <tr>
    <th>Microkernel mechanism</th>
    <th>Node.js / TypeScript (Demos 1–3)</th>
    <th>Java 21 / Spring Boot (Demo 4 &amp; below)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Plug-in contract</strong></td>
    <td><code>TelemetryPluginV2</code> TypeScript interface in <code>kernel/contract.ts</code></td>
    <td>Java SPI interface <code>labflow.spi.TelemetryPlugin</code> (or <code>org.springframework.plugin.core.Plugin&lt;T&gt;</code>)</td>
  </tr>
  <tr>
    <td><strong>Discovery mechanism</strong></td>
    <td>Scan <code>plugin.manifest.json</code> + dynamic <code>import()</code></td>
    <td>Built-in <code>java.util.ServiceLoader</code> (<code>META-INF/services/...</code>), Spring DI <code>List&lt;TelemetryPlugin&gt;</code>, or <strong>PF4J</strong> (Plugin Framework for Java)</td>
  </tr>
  <tr>
    <td><strong>Version compatibility</strong></td>
    <td>Manifest <code>coreApiRange</code> (<code>^2.0.0</code>) + <code>adaptV1ToV2()</code> shim</td>
    <td>SPI <code>coreApiRange()</code> check, PF4J <code>Plugin-Requires</code> manifest, or OSGi <code>Import-Package</code> SemVer ranges</td>
  </tr>
  <tr>
    <td><strong>Isolation &amp; boundaries</strong></td>
    <td><code>deepFreeze</code> DTOs, capability guard, CI scanner (Demo 2/3), or <code>worker_threads</code> / IPC</td>
    <td>Dedicated <code>URLClassLoader</code> (PF4J/OSGi), ArchUnit rules (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Lesson 5.4</a>), or out-of-process gRPC/HTTP plug-in</td>
  </tr>
</tbody>
</table>

<p>In an everyday Spring Boot application with trusted internal plug-ins, you often do not even need a heavy OSGi container — Spring’s own dependency injection automatically collects every <code>@Component</code> implementing your contract interface into a <code>List&lt;TelemetryPlugin&gt;</code> (and libraries like <code>spring-plugin-core</code> or <strong>PF4J</strong> add dynamic external JAR loading on top when needed).</p>

<p><em>(Illustrative Spring Boot snippet — not executed in this sandbox because Spring Boot packages are not installed here; the equivalent pure JDK 21 <code>ServiceLoader</code> + dynamic <code>URLClassLoader</code> + SemVer gate + fault guard runs live in Demo 4 below.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative only (not executed in sandbox — requires Spring Boot)</span>
package com.labflow.telemetry.kernel;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public interface TelemetryPlugin {
    String id();
    String protocol();
    String coreApiRange();
    ParsedMeasurement parse(TelemetryReading reading);
}

@Service
public class SpringTelemetryCore {
    private static final String CORE_API_VERSION = "2.1.0";
    private final Map&lt;String, TelemetryPlugin&gt; registry;

    <span class="tok-comment">// Spring auto-injects every @Component implementing TelemetryPlugin!</span>
    public SpringTelemetryCore(List&lt;TelemetryPlugin&gt; discoveredPlugins) {
        this.registry = discoveredPlugins.stream()
            <span class="tok-comment">// Use a real SemVer range checker (never a crude startsWith("^2.") check!)</span>
            .filter(p -&gt; SemVerGate.satisfies(CORE_API_VERSION, p.coreApiRange()))
            .collect(Collectors.toUnmodifiableMap(
                TelemetryPlugin::protocol,
                Function.identity(),
                <span class="tok-comment">// Explicit duplicate-protocol handler (fail-fast or deterministic merge)</span>
                (first, second) -&gt; {
                    throw new IllegalStateException(
                        "Duplicate protocol '" + first.protocol() + "' between "
                        + first.id() + " and " + second.id()
                    );
                }
            ));
    }

    public ParsedMeasurement ingest(TelemetryReading reading) {
        TelemetryPlugin plugin = registry.get(reading.protocol());
        if (plugin == null) {
            throw new IllegalArgumentException("No compatible plugin for " + reading.protocol());
        }
        return plugin.parse(reading);
    }
}</code></pre>

<p><em>Note (illustrative only):</em> A production Spring Microkernel must use a real SemVer range evaluator (such as the caret parser in Demo 1 &amp; Demo 4, not a naive <code>startsWith("^2.")</code> string check) and define an explicit conflict policy when two plug-ins declare the same <code>protocol()</code> — either rejecting duplicates via a merge function as shown above or rejecting both conflicting plug-ins at startup (otherwise 2-argument <code>Collectors.toUnmodifiableMap</code> fails with an opaque <code>IllegalStateException</code>).</p>

<h3>5. Step-by-step hands-on demos: building LabFlow AI’s Microkernel in TypeScript and Java 21</h3>
<p>Time to see every single Microkernel guarantee run live. All TypeScript files live in <code>chay/swarch-3-3-microkernel/</code> with zero external packages (if you run Node 22 LTS earlier than 22.18, pass <code>--experimental-strip-types</code>; Node 22.18+ and 23.6+ run <code>.ts</code> natively). Every output block below was captured from real executions on macOS arm64, Node v26.8.1, OpenJDK 21.0.9 — timings on your machine will vary slightly.</p>

<p><strong>Project layout in <code>chay/swarch-3-3-microkernel/</code>:</strong></p>
<ul>
  <li><code>kernel/contract.ts</code> — <code>CORE_API_VERSION = '2.1.0'</code>, capability allowlist, SemVer range matcher, <code>deepFreeze()</code>, and <code>adaptV1ToV2()</code> compatibility shim.</li>
  <li><code>kernel/registry.ts</code> — manifest discovery, permission &amp; SemVer gate, lazy dynamic <code>import()</code>, fault boundary, and 2-failure auto-quarantine circuit breaker.</li>
  <li><code>kernel/core.ts</code> — tiny <code>LabFlowTelemetryCore</code> (zero vendor <code>if/else</code>, zero imports from <code>plugins/</code>).</li>
  <li><code>plugins/</code> — 6 plug-ins: <code>esp32-temp</code> (v2), <code>oscilloscope-csv</code> (v2), <code>legacy-serial-v1</code> (v1 bridged via shim), <code>incompatible-v0</code> (rejected), <code>rogue-fs-exfil</code> (rejected for <code>fs.write</code>), and <code>flaky-tamper-plugin</code> (tries to mutate frozen DTO, then crashes &rarr; quarantined).</li>
  <li><code>bad-plugins/coupled-plugin/</code> — intentional anti-pattern fixture that imports another plug-in (<code>plugins/esp32-temp/index.ts</code>), leaks <code>kernel/internal/secret-store.ts</code>, and requests forbidden <code>net.egress</code>.</li>
</ul>

<h4>Demo 1 — Live Microkernel runtime: lazy boot, SemVer v1&rarr;v2 shim, tamper guard &amp; quarantine</h4>
<p>Look at how tiny <code>kernel/core.ts</code> stays — it has zero knowledge of ESP32, oscilloscopes, or serial scales:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-3-3-microkernel/kernel/core.ts</span>
import { CORE_API_VERSION, type TelemetryReading } from './contract.ts';
import { PluginRegistry, type ExecutionOutcome } from './registry.ts';

<span class="tok-comment">// Tiny Microkernel Core: zero vendor if/else branches, zero direct imports from plugins/</span>
export class LabFlowTelemetryCore {
  readonly coreVersion = CORE_API_VERSION;
  readonly registry: PluginRegistry;

  constructor(registry: PluginRegistry) {
    this.registry = registry;
  }

  boot(pluginsDir: string) {
    return this.registry.discoverFromDir(pluginsDir);
  }

  async ingest(reading: TelemetryReading): Promise&lt;ExecutionOutcome&gt; {
    return this.registry.executeSafely(reading);
  }
}</code></pre>

<p>Run Demo 1:</p>
<pre><code class="language-bash">node chay/swarch-3-3-microkernel/01-microkernel-runtime.ts</code></pre>

<div class="out">=== FLOW A: Boot Microkernel Core v2.1.0 &amp; Discover Manifests ===
  - esp32-temp           range=^2.0.0 mode=NATIVE_V2    status=REGISTERED_LAZY
  - flaky-tamper-plugin  range=^2.0.0 mode=NATIVE_V2    status=REGISTERED_LAZY
  - incompatible-v0      range=^0.9.0 mode=INCOMPATIBLE status=REJECTED (INCOMPATIBLE_CORE_API:requires(^0.9.0),core(2.1.0))
  - legacy-serial-v1     range=^1.0.0 mode=V1_SHIM      status=REGISTERED_LAZY
  - oscilloscope-csv     range=^2.0.0 mode=NATIVE_V2    status=REGISTERED_LAZY
  - rogue-fs-exfil       range=^2.0.0 mode=INCOMPATIBLE status=REJECTED (FORBIDDEN_PERMISSION:fs.write)
Loaded into memory at boot: 0/6 (lazy activation!)

=== FLOW B: Lazy Activation on First ESP32 Reading (Overheat Alert) ===
Result: {"ok":true,"pluginId":"esp32-temp","compatMode":"NATIVE_V2","measurement":{"metric":"temperature","value":86.4,"unit":"C","alerts":[{"severity":"CRITICAL","code":"OVERHEAT_TEMP","message":"Device ESP32-LAB-07 in LAB-IOT-204 reached 86.4 C","pluginId":"esp32-temp"}]}}

=== FLOW C: Legacy v1 Plugin Bridged via v1-&gt;v2 Compatibility Shim ===
Result: {"ok":true,"pluginId":"legacy-serial-v1","compatMode":"V1_SHIM","measurement":{"metric":"sample_mass","value":640.5,"unit":"g","alerts":[{"severity":"WARN","code":"LEGACY_V1_WARN","message":"Overload mass 640.5g on SCALE-CHEM-02","pluginId":"legacy-serial-v1"}]}}

=== FLOW D: Frozen DTO Tamper Guard, Fault Isolation &amp; Auto-Quarantine ===
Call #1 (tamper attempt): {"ok":false,"pluginId":"flaky-tamper-plugin","compatMode":"NATIVE_V2","error":"Cannot assign to read only property 'tempC' of object '#&lt;Object&gt;'"}
Original core payload intact? tempC = 92
Call #2 (decoder crash): {"ok":false,"pluginId":"flaky-tamper-plugin","compatMode":"NATIVE_V2","error":"DECODER_CRASH: unexpected null byte in packet"}
Call #3 (after quarantine): {"ok":false,"pluginId":"flaky-tamper-plugin","compatMode":"NATIVE_V2","error":"PLUGIN_QUARANTINED:flaky-tamper-plugin(CONSECUTIVE_FAILURES_2)"}

=== FLOW E: Healthy Plugin Still Works Unaffected After Quarantine ===
Result: {"ok":true,"pluginId":"oscilloscope-csv","compatMode":"NATIVE_V2","measurement":{"metric":"peak_voltage","value":19.8,"unit":"V","alerts":[{"severity":"WARN","code":"VOLTAGE_SPIKE","message":"Waveform spike 19.8 V on RIGOL-DS1054Z-03 (LAB-EE-301)","pluginId":"oscilloscope-csv"}]}}

=== KERNEL AUDIT LOG &amp; FINAL REGISTRY STATE ===
  [plugin:esp32-temp] ESP32 thermal safety decoder ready (threshold &gt;= 75 C)
  [kernel] Lazy-activated "esp32-temp" on event "onProtocol:mqtt-esp32-temp" (NATIVE_V2)
  [DEPRECATION] Plugin "legacy-serial-v1" targets Core API v1; running via v1-&gt;v2 compatibility shim (planned removal in Core 3.0.0).
  [kernel] Lazy-activated "legacy-serial-v1" on event "onProtocol:serial-scale-v1" (V1_SHIM)
  [kernel] Lazy-activated "flaky-tamper-plugin" on event "onProtocol:flaky-sensor" (NATIVE_V2)
  [kernel:fault-guard] Caught failure #1 in "flaky-tamper-plugin": Cannot assign to read only property 'tempC' of object '#&lt;Object&gt;'
  [kernel:fault-guard] Caught failure #2 in "flaky-tamper-plugin": DECODER_CRASH: unexpected null byte in packet
  [kernel:circuit-breaker] Auto-quarantined "flaky-tamper-plugin" after 2 failures
  [plugin:oscilloscope-csv] Oscilloscope CSV waveform parser ready (spike &gt; 15 V)
  [kernel] Lazy-activated "oscilloscope-csv" on event "onProtocol:oscilloscope-csv" (NATIVE_V2)
  [STATE] esp32-temp           status=ACTIVE          activations=1 calls=1
  [STATE] flaky-tamper-plugin  status=QUARANTINED     activations=1 calls=2
  [STATE] incompatible-v0      status=REJECTED        activations=0 calls=0
  [STATE] legacy-serial-v1     status=ACTIVE          activations=1 calls=1
  [STATE] oscilloscope-csv     status=ACTIVE          activations=1 calls=1
  [STATE] rogue-fs-exfil       status=REJECTED        activations=0 calls=0</div>

<p>Trace every detail of that run: at boot (Flow A), <strong>0 of 6</strong> plug-ins are loaded into memory; <code>incompatible-v0</code> and <code>rogue-fs-exfil</code> are rejected fail-fast before a single line of their code ever executes! In Flow C, <code>legacy-serial-v1</code> runs cleanly through <code>V1_SHIM</code> while logging a deprecation warning. In Flow D, <code>flaky-tamper-plugin</code> fails when trying to overwrite frozen <code>tempC</code> (leaving the original core payload intact at <code>92</code>), crashes again on Call #2, gets auto-quarantined, and Call #3 short-circuits cleanly — while Flow E proves <code>oscilloscope-csv</code> activates and detects the <code>19.8 V</code> spike completely unaffected!</p>

<h4>Demo 2 — Static Microkernel Boundary Auditor (catching Core Bloat &amp; Plug-in Spaghetti)</h4>
<p>Runtime guards are only half the story. Just like Modular Monolith boundary verification in Lesson 3.2, we run a static auditor that verifies: (1) <code>kernel/</code> never imports <code>plugins/</code> or hardcodes plug-in IDs, (2) no plug-in imports another plug-in, (3) no plug-in imports <code>kernel/internal/*</code>, and (4) every manifest declares valid SemVer and allowed permissions:</p>

<pre><code class="language-bash">node chay/swarch-3-3-microkernel/02-plugin-boundary-auditor.ts</code></pre>

<div class="out">[AUDIT plugins/approved] scannedFiles=7 verdict=PASS (0 violations)
[AUDIT plugins/all] scannedFiles=10 verdict=FAIL (1 violation)
  - [FORBIDDEN_PERMISSION] plugins/rogue-fs-exfil/plugin.manifest.json: Undeclared/forbidden capability "fs.write"
[AUDIT bad-plugins] scannedFiles=5 verdict=FAIL (3 violations)
  - [FORBIDDEN_PERMISSION] bad-plugins/coupled-plugin/plugin.manifest.json: Undeclared/forbidden capability "net.egress"
  - [PLUGIN_TO_PLUGIN_COUPLING] bad-plugins/coupled-plugin/index.ts: Plugin "coupled-plugin" directly imports another plugin via "../../plugins/esp32-temp/index.ts"
  - [KERNEL_INTERNAL_LEAK] bad-plugins/coupled-plugin/index.ts: Plugin imports private kernel internal "../../kernel/internal/secret-store.ts" instead of kernel/contract.ts</div>

<h4>Demo 3 — Automated CI Fitness Functions with <code>node:test</code> (6 gates)</h4>
<p>Turn both the static auditor and runtime contract/isolation invariants into an automated CI gate that blocks any pull request violating Microkernel rules:</p>

<pre><code class="language-bash">node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts</code></pre>

<div class="out">✔ Gate 1: Core kernel stays vendor-agnostic (no imports or hardcoded IDs from plugins) (2.474334ms)
✔ Gate 2: Clean plugins have zero cross-plugin coupling and zero kernel/internal leaks (1.030792ms)
✔ Gate 3: Boundary auditor catches cross-plugin coupling, internal leak, and forbidden permission in bad-plugins (0.459417ms)
✔ Gate 4: SemVer contract gate accepts ^2.0.0, bridges ^1.0.0 via V1_SHIM, and rejects ^0.9.0 (0.542625ms)
✔ Gate 5: Permission gate rejects undeclared capability fs.write at discovery time (0.3485ms)
✔ Gate 6: Frozen DTO tamper guard and fault isolation quarantine misbehaving plugin without hurting healthy ones (1.445042ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 97.459084</div>

<h4>Demo 4 — Pure JDK 21 <code>java.util.ServiceLoader</code> Microkernel (SPI discovery + SemVer gate + fault guard)</h4>
<p>On the Java side, JDK’s built-in <strong>Service Provider Interface (SPI)</strong> lets a Core discover plug-in classes from <code>META-INF/services/labflow.spi.TelemetryPlugin</code> dynamically via <code>URLClassLoader</code> + <code>ServiceLoader.load(...)</code> without ever importing concrete plug-in classes at compile time. Demo 4 compiles 3 real Java plug-ins with JDK 21’s <code>javac</code>, discovers them via <code>ServiceLoader</code>, rejects incompatible <code>^0.9.0</code>, executes <code>esp32-temp-java</code>, and isolates <code>crashing-sensor-java</code>:</p>

<pre><code class="language-bash">java chay/swarch-3-3-microkernel/04-JavaServiceLoaderMicrokernel.java</code></pre>

<div class="out">=== JDK 21 ServiceLoader Microkernel (Core API 2.1.0) ===
  [ACCEPTED]  esp32-temp-java (protocol=mqtt-esp32-temp, range=^2.0.0)
    -&gt; OK: ESP32-LAB-07 -&gt; temperature=86.4 C [ALERT:OVERHEAT_TEMP]
  [REJECTED]  old-uart-v0-java (range=^0.9.0, requires Core ^2.x)
  [ACCEPTED]  crashing-sensor-java (protocol=flaky-sensor, range=^2.0.0)
    -&gt; ISOLATED FAULT in crashing-sensor-java: IllegalStateException: Corrupted binary packet from ESP32-LAB-07
Summary: accepted=2, rejected=1, kernelAlive=true</div>

<h3>6. Microkernel trade-offs and ADR-0021 for LabFlow AI</h3>
<p>Every architecture style is a trade-off — and Richards &amp; Ford emphasize that styles <strong>compose into hybrids</strong>. LabFlow AI does <em>not</em> throw away its Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">ADR-0020</a>) to become "100% Microkernel". Instead, LabFlow AI stays a <strong>Modular Monolith</strong> across its peer core domains (<code>inventory</code>, <code>lending</code>, <code>penalties</code>, <code>notifications</code>) and embeds a <strong>Microkernel</strong> <em>inside</em> the <code>telemetry-inspection</code> domain where hardware protocols and lab rubrics change frequently!</p>

<table>
<thead>
  <tr>
    <th>Strengths (What you gain)</th>
    <th>Costs (What you pay)</th>
    <th>When to USE in LabFlow AI</th>
    <th>When NOT to use in LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Zero-edit extensibility:</strong> Add a new sensor decoder with 0 lines changed in Core.</td>
    <td><strong>Upfront contract effort:</strong> Designing stable DTOs, manifests, and capability rules takes early discipline.</td>
    <td>IoT device parsers (MQTT/CSV/Serial) and faculty-specific lab safety rubrics.</td>
    <td>Stable login, RBAC, or student profile CRUD (a plug-in layer here is over-engineering).</td>
  </tr>
  <tr>
    <td><strong>Tiny core &amp; easy unit testing:</strong> Each plug-in tests independently against a mock <code>HostContext</code>.</td>
    <td><strong>Contract evolution overhead:</strong> Breaking changes require major bumps, <code>N-1</code> shims, and deprecation windows.</td>
    <td>Multiple instructors or partner teams extending rules without blocking core releases.</td>
    <td>Tightly collaborating sub-features sharing ACID transactions (use a Modular Monolith module).</td>
  </tr>
  <tr>
    <td><strong>Low operational cost (in-process):</strong> Deploys inside LabFlow’s single 6 GB RAM VPS container.</td>
    <td><strong>Scaling ceiling (in-process):</strong> One heavy plug-in cannot scale out onto its own servers independently.</td>
    <td>Moderate telemetry workloads where operational simplicity and low RAM matter most.</td>
    <td>A CPU-heavy signal-processing plug-in that must scale horizontally on its own.</td>
  </tr>
  <tr>
    <td><strong>Fast direct calls:</strong> Zero network hop or serialization overhead for trusted in-process plug-ins.</td>
    <td><strong>No security sandbox (in-process):</strong> Malicious code in the same process can read env secrets or block the event loop.</td>
    <td>Code-reviewed internal or department plug-ins gated by CI fitness checks.</td>
    <td>Running arbitrary untrusted student-uploaded scripts directly inside the main backend process.</td>
  </tr>
</tbody>
</table>

<p>We lock this hybrid decision in <strong><code>ADR-0021</code></strong> (continuing directly from <code>ADR-0020</code> in Lesson 3.2):</p>

<pre><code class="language-text"># ADR-0021: Use Microkernel (Plug-in) Architecture for LabFlow AI IoT Telemetry &amp; Inspection
- Status: Accepted (complements ADR-0020 Modular Monolith as a hybrid inside the telemetry module)
- Date: 2026-12-06
- Deciders: LabFlow AI Architecture Team (SEP490 Capstone)
- Context: LabFlow AI must ingest telemetry and enforce safety/grading checks across diverse
  hardware (ESP32 MQTT, Rigol oscilloscope CSV, legacy chemistry serial scales) and upcoming
  department-specific lab rubrics. Hardcoding vendor branches inside one TelemetryService causes
  frequent core edits, high regression risk, and merge conflicts across students. Meanwhile,
  spinning up a separate microservice per sensor vendor wastes RAM on our single 6 GB VPS.

### Decision Drivers
- Support adding new sensor decoders and lab inspection rules with 0 edits to Core.
- Preserve backward compatibility for older lab plug-ins during semester transitions.
- Prevent one buggy or malformed decoder from corrupting core data or crashing other labs.

### Considered Options
1. In-process Microkernel inside the telemetry module with declarative plugin.manifest.json,
   SemVer Core API v2.1.0 + v1-&gt;v2 compatibility shim, lazy activation, deep-frozen DTOs,
   capability allowlist, and 2-failure auto-quarantine (CHOSEN).
2. Hardcoded if/else switch table inside TelemetryService.
3. Separate Docker microservice per sensor vendor / protocol.

### Decision Outcome
Chosen Option 1. All device decoders and inspection rules live under plugins/&lt;id&gt;/, declare
coreApiRange and minimal permissions in plugin.manifest.json, and depend strictly on
kernel/contract.ts. Core supports current major (v2) natively and N-1 (v1) via adaptV1ToV2
with deprecation logs until Core 3.0.0; older ranges (^0.9.0) and forbidden permissions
(fs.write, net.egress) fail fast at boot.

### Consequences
- Good, because adding a new sensor requires only one isolated plug-in folder, 0 core edits,
  and all 6 CI fitness gates run in ~97 ms (measured on macOS arm64, Node v26.8.1).
- Good, because a crashing or tampering plug-in is isolated and auto-quarantined without
  disrupting healthy lab devices.
- Bad, because in-process execution is NOT a security sandbox for untrusted third-party code:
  all plug-ins must pass PR review and static boundary checks before deployment.
- Revisit trigger: Move plug-in execution out-of-process (Node worker_threads/IPC or isolated
  container/Wasm sandbox) when (a) untrusted external/student-uploaded plug-ins are allowed,
  (b) a CPU-heavy waveform plug-in threatens event-loop p95 latency, or (c) a plug-in requires
  a different runtime (e.g., Python signal processing).

### Confirmation
Verified on every PR via &#96;node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts&#96;
(6/6 gates green) and &#96;java chay/swarch-3-3-microkernel/04-JavaServiceLoaderMicrokernel.java&#96;.</code></pre>

<h3>7. How companies do it in practice</h3>
<ul>
  <li><strong>Publish a standalone Plug-in SDK package (<code>@company/plugin-sdk</code> or Maven artifact):</strong> Real platform teams never force plug-in authors to clone the Core repository. They publish a tiny, SemVer-versioned contract package containing only interfaces, DTO types, and test fakes — so plug-in teams develop, type-check, and version independently.</li>
  <li><strong>Ship a Technology Compatibility Kit (TCK / conformance suite):</strong> Core teams distribute a reusable contract test suite that every plug-in runs in its own CI pipeline (verifying manifest schema, immutability, error handling, and clean deactivation) before it can be registered in the internal catalog or marketplace.</li>
  <li><strong>Data-driven deprecation instead of surprise breakages:</strong> Before deleting a <code>v1 &rarr; v2</code> shim in Core 3.0, platform teams collect metrics on how many active installations still trigger <code>V1_SHIM</code>, notify owners ahead of a fixed deprecation window, and ship migration guides (or automated codemods) so upgrades are predictable.</li>
  <li><strong>Where this connects next in the course:</strong> Next in Chapter 3, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Lesson 3.4</a> introduces <strong>Pipeline (Pipes and Filters)</strong> — which pairs naturally with Microkernel when each pipeline stage is pluggable — and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> combines all Chapter 3 styles in Milestone 3. In <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a>, you will score Microkernel side by side with distributed styles; in <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Lesson 5.1</a>, you will see how Ports &amp; Adapters uses the same Dependency Inversion principle; and in <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a>, you will expand automated fitness functions across performance and security.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT — "When should you use a Microkernel (plug-in) architecture instead of a regular Modular Monolith or a simple <code>if/else</code>?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Use an <code>if/else</code> or simple Strategy pattern when you have 2–3 stable variants maintained by one person. Use a Modular Monolith for peer core domains (like inventory, lending, penalties). Choose Microkernel when you have a small, stable core workflow plus many volatile, independent extensions (device protocols, tax/regional rules, grading rubrics, third-party integrations) that must be added, toggled, or versioned without editing the core.</li>
      <li><em>Follow-up "why" question:</em> "Why is plugging a Microkernel inside one module of a Modular Monolith often better than making the whole app a Microkernel?" &rarr; Because stable domains like authentication or user accounts gain zero value from plug-in indirection; applying Microkernel only where variability actually lives avoids unnecessary complexity.</li>
      <li><em>Common mistake:</em> Saying "Microkernel is only for desktop IDEs like VS Code and Eclipse" — backend rule engines, payment/shipping provider hubs, CI/CD runners, and IoT gateways use it extensively.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 years — "Why does VS Code run extensions in a separate Extension Host process instead of inside the main UI process, and what trade-off does Eclipse make differently?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> VS Code isolates extensions in a separate shared Node.js Extension Host process communicating over async IPC/RPC and blocks direct DOM access — so a buggy or slow extension cannot freeze keystrokes or crash the workbench (the blast radius shrinks to extension features rather than the whole editor, though other extensions sharing that Extension Host — such as IntelliSense or linters — still stall). Eclipse runs OSGi bundles inside the same JVM with separate <code>ClassLoader</code>s, which gives faster direct Java calls and deeper UI integration, at the cost of a larger crash/freeze blast radius when a bundle leaks memory or blocks the UI thread.</li>
      <li><em>Follow-up "why" question:</em> "Why does VS Code also require declarative <code>activationEvents</code> in <code>package.json</code>?" &rarr; To enable lazy loading: reading small JSON manifests at startup costs milliseconds, whereas eagerly executing 30 extensions at launch ruins cold-start time and wastes RAM.</li>
      <li><em>Common mistake:</em> Claiming VS Code’s Extension Host is a full security sandbox against malicious OS access — a Node.js Extension Host still runs with the user’s OS permissions (which is why VS Code added Workspace Trust and marketplace verification).</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 years — "Your Core plug-in contract needs a breaking change from v1 to v2, but 15 partner plug-ins are still on v1. How do you evolve the contract safely?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Bump the Core contract major version via SemVer (<code>2.0.0</code>), keep a clear <code>coreApiRange</code> check in the registry, and ship an explicit <code>v1 &rarr; v2</code> compatibility adapter (shim) for <code>N-1</code> plug-ins while emitting deprecation logs and telemetry. Reject ancient <code>N-2</code> versions fail-fast, give partner teams a concrete deprecation window and TCK conformance tests, and remove the v1 shim only in Core <code>3.0.0</code> once usage drops to zero.</li>
      <li><em>Follow-up "why" question:</em> "What must you NEVER pass across the plug-in contract if you want major versions to stay rare?" &rarr; Never expose internal ORM entities, raw database connections, or mutable core internals — expose only narrow, immutable DTOs and capability-scoped host methods.</li>
      <li><em>Common mistake:</em> Modifying a v1 interface field in place and hoping partners update on the same deployment day, or keeping five legacy shims alive forever with no deprecation sunset.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "A client asks to let external customers upload custom JavaScript or Java plug-ins to run inside our SaaS backend. What risks do you raise, and how do you architect the boundary?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> First, be blunt that in-process <code>try/catch</code> and <code>Object.freeze()</code> are <em>fault isolation</em>, NOT a security sandbox — untrusted code inside the main Node/JVM process can steal environment secrets, exhaust RAM/CPU, or block the event loop. For untrusted third-party plug-ins, move execution out-of-process behind strict OS/container/Wasm sandboxing (or remote signed webhooks with timeouts and rate limits), enforce least-privilege capability tokens, apply per-plug-in CPU/memory/timeout quotas, and add automatic circuit-breaker quarantine plus audit logging.</li>
      <li><em>Follow-up "why" question:</em> "How does moving plug-ins out-of-process change your latency and failure handling?" &rarr; Function calls become IPC/network hops with serialization overhead, timeouts, and partial failures — so you must design idempotent, coarse-grained contracts rather than chatty per-line callbacks.</li>
      <li><em>Common mistake:</em> Suggesting JavaScript <code>vm.runInNewContext</code> inside Node.js as a security sandbox — Node’s own documentation explicitly warns that <code>node:vm</code> is <strong>not</strong> a security mechanism and must never be used to run untrusted code!</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-3-3-microkernel/01-microkernel-runtime.ts</code> and verify all five flows: confirm <code>0/6</code> plug-ins load at boot, <code>incompatible-v0</code> and <code>rogue-fs-exfil</code> are <code>REJECTED</code>, <code>legacy-serial-v1</code> runs via <code>V1_SHIM</code>, <code>flaky-tamper-plugin</code> becomes <code>QUARANTINED</code> while leaving <code>tempC = 92</code> intact, and <code>oscilloscope-csv</code> succeeds afterward.</li>
  <li>Run <code>node chay/swarch-3-3-microkernel/02-plugin-boundary-auditor.ts</code> and compare <code>plugins/approved</code> (<code>0 violations</code>) against <code>bad-plugins</code> (<code>3 violations</code>).</li>
  <li>Add a brand-new v2 plug-in folder <code>chay/swarch-3-3-microkernel/plugins/lab-humidity-v2/</code> with its own <code>plugin.manifest.json</code> (<code>coreApiRange: "^2.0.0"</code>, <code>protocol: "mqtt-humidity"</code>, <code>permissions: ["telemetry:read", "alert:emit"]</code>) and <code>index.ts</code> implementing <code>TelemetryPluginV2</code> — <strong>without editing a single line in <code>kernel/core.ts</code></strong>! Then temporarily break Microkernel encapsulation by adding <code>import { KERNEL_INTERNAL_CONFIG } from '../../kernel/internal/secret-store.ts';</code> inside your new plug-in and run <code>node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts</code> to watch Gate 2 turn RED.</li>
  <li>Remove the illegal internal import (or clean up your temporary test plug-in), then re-run both <code>node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts</code> and <code>java chay/swarch-3-3-microkernel/04-JavaServiceLoaderMicrokernel.java</code> (using JDK 21).</li>
</ol>
<p><strong>Done when:</strong> You triggered a RED failure on Gate 2 with an illegal <code>kernel/internal/secret-store.ts</code> import, fixed it so <code>03-microkernel-fitness.test.ts</code> passes <code>6/6</code> (<code>fail 0</code>), and confirmed Demo 4 prints <code>Summary: accepted=2, rejected=1, kernelAlive=true</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Microkernel (Plug-in) Architecture</span><span class="v">An architecture style separating a minimal, stable Core System from independent, specialized Plug-in components connected through a versioned contract.</span></div>
  <div class="kv"><span class="k">Plug-in Registry</span><span class="v">The Core component that discovers plug-in manifests, validates SemVer ranges and permissions, maps triggers to plug-ins, and manages plug-in lifecycles.</span></div>
  <div class="kv"><span class="k">Plug-in Contract (SDK / SPI)</span><span class="v">The strict, versioned set of interfaces, immutable DTOs, and capability-scoped host methods through which Core and Plug-ins interact.</span></div>
  <div class="kv"><span class="k">Lazy Activation</span><span class="v">Deferring the dynamic loading and initialization of a plug-in until a matching trigger event (e.g., <code>onProtocol:...</code> or <code>onLanguage:...</code>) actually occurs.</span></div>
  <div class="kv"><span class="k">Compatibility Shim (v1 &rarr; v2 Adapter)</span><span class="v">A narrow adapter layer in the Core that bridges <code>N-1</code> legacy plug-ins to a new major contract during a planned deprecation window.</span></div>
  <div class="kv"><span class="k">Fault Isolation &amp; Auto-Quarantine</span><span class="v">Containing exceptions and tampering inside a guard wrapper and automatically disabling a repeatedly failing plug-in so healthy plug-ins keep running.</span></div>
  <div class="kv"><span class="k">Service Provider Interface (SPI / <code>ServiceLoader</code>)</span><span class="v">Java’s built-in plug-in discovery mechanism that loads interface implementations declared in <code>META-INF/services/&lt;interface&gt;</code> at runtime.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Keep the Core tiny and vendor-agnostic:</strong> A Microkernel puts only universal workflow, lifecycle, and safety invariants in the Core and pushes volatile device decoders, rules, and integrations into independent plug-ins.</li>
  <li><strong>Learn from VS Code, Eclipse, and browsers:</strong> Declarative manifests, lazy activation (<code>activationEvents</code>), and deliberate isolation boundaries (like VS Code’s separate Extension Host process) determine whether a plug-in ecosystem stays fast and resilient.</li>
  <li><strong>Treat the Plug-in Contract as a versioned public API:</strong> Use SemVer (<code>coreApiRange</code>), pass only deep-frozen DTOs and capability-scoped <code>HostContext</code> (never DB handles or core internals), bridge <code>N-1</code> with a compatibility shim + deprecation log, and reject <code>N-2</code> fail-fast.</li>
  <li><strong>Separate fault isolation from security sandboxing:</strong> In-process <code>try/catch</code>, <code>deepFreeze()</code>, and auto-quarantine protect against bugs in trusted internal plug-ins; untrusted third-party code requires out-of-process OS/container/Wasm isolation.</li>
  <li><strong>Enforce Microkernel walls in CI on both stacks:</strong> Run automated static &amp; runtime fitness gates (Demo 2 &amp; Demo 3 in Node.js/TypeScript; <code>ServiceLoader</code> + SemVer + ArchUnit in Java/Spring Boot) so Core Bloat and Plug-in Spaghetti fail the build immediately.</li>
  <li><strong>Compose styles pragmatically (<code>ADR-0021</code>):</strong> LabFlow AI keeps Modular Monolith for core domains (<code>ADR-0020</code>) and embeds Microkernel strictly inside IoT telemetry &amp; inspection — where extensibility actually pays off.</li>
</ul>

<a class="link-card" href="https://code.visualstudio.com/api" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">VS Code Extension API — Official Documentation</span><span class="lc-sub">Real-world reference for contribution points, <code>activationEvents</code>, <code>engines.vscode</code> SemVer contracts, and the out-of-process Extension Host architecture.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Browser Extensions (WebExtensions)</span><span class="lc-sub">Official guide to browser plug-in manifests (MV2/MV3), least-privilege <code>permissions</code>, isolated execution contexts, and event-driven backgrounds (Chrome MV3 service workers vs. Firefox event pages).</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mh6f-8j2x-4483" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Security Advisory GHSA-mh6f-8j2x-4483 — event-stream / flatmap-stream (2018)</span><span class="lc-sub">Official advisory documenting the 2018 npm supply-chain compromise — a concrete case study for permission allowlists, update reviews, and version pinning in plug-in ecosystems.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Semantic Versioning 2.0.0 Specification</span><span class="lc-sub">The authoritative rules behind <code>MAJOR.MINOR.PATCH</code> compatibility ranges used to gate plug-in contracts and manage breaking changes safely.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Architecture Patterns</span><span class="lc-sub">Reference catalog of cloud and application patterns including circuit breakers, bulkheads, and extensibility trade-offs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Official reference for ESM dynamic <code>import()</code>, <code>worker_threads</code>, <code>node:test</code>, and why <code>node:vm</code> is explicitly not a security sandbox.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Các phong cách kiến trúc nguyên khối</span>
<h2>Kiến trúc microkernel (plug-in): giữ lõi nhỏ, ổn định và mở rộng tính năng không cần sửa lõi</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Bài 3.1</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>, bạn đã tổ chức backend thành các tầng gọn gàng và các module theo miền chặt chẽ. Nhưng chuyện gì xảy ra khi một mảng trong hệ thống phải liên tục đón nhận hàng chục giao thức phần cứng khó đoán trước, bộ tiêu chí chấm bài riêng của từng môn học, hoặc tích hợp bên thứ ba mà bạn không thể cứ mỗi tuần lại mổ lõi ra sửa và deploy lại toàn bộ? Bài này dạy trọn vẹn <strong>Kiến trúc Microkernel (Plug-in Architecture — kiến trúc vi nhân / phần mở rộng)</strong> từ con số 0: tách một <strong>Hệ lõi tối giản</strong> (<em>Core System</em>) khỏi các <strong>Thành phần plug-in</strong> (<em>Plug-in Components</em>) độc lập, giải phẫu cách <strong>VS Code</strong>, <strong>Eclipse</strong> và <strong>trình duyệt web</strong> cô lập extension, thiết kế <strong>hợp đồng plug-in đánh phiên bản theo SemVer</strong> có cầu nối tương thích ngược và cơ chế tự cách ly lỗi, rồi tự tay chạy thật trên cả <strong>Node.js/TypeScript</strong> lẫn <strong>JDK 21 <code>ServiceLoader</code></strong> — chốt bằng <code>ADR-0021</code> cho LabFlow AI.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-4-extension">IDE &amp; Đồ nghề dev 1.4 — Extension đáng cài và rủi ro bảo mật</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2 — SemVer và lockfile</a>, <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2 — Tag &amp; đánh phiên bản ngữ nghĩa</a>, <a href="/courses/tailwind-css/learn?lessonSlug=tw-5-5-plugin">Tailwind CSS 5.5 — Plugin</a> và <a href="/courses/prisma-orm/learn?lessonSlug=pr-8-4-extension">Prisma ORM 8.4 — Client extension</a>: cách <em>sử dụng</em> extension với tư cách người dùng công cụ và cú pháp <code>MAJOR.MINOR.PATCH</code> cơ bản (lưu ý rằng <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1</a> có dạy Layered, MVC, Pipe-and-Filter, Event-Driven và Microservices nhưng chưa dạy Microkernel). Ta không nhắc lại cách cài extension hay quy tắc đọc số phiên bản nhập môn — thay vào đó, bạn đổi ghế từ <em>người dùng plug-in</em> sang <strong>kiến trúc sư nền tảng</strong> tự thiết kế Lõi, Sổ đăng ký, Hợp đồng đánh phiên bản, Ranh giới cô lập và Bộ kiểm CI trên một lát cắt hoàn toàn mới của <strong>LabFlow AI: Lõi thu nhận dữ liệu cảm biến IoT &amp; Kiểm định phòng lab theo plug-in</strong>.</p></div>

<h3>1. Lõi (Core System) và Plug-in: giải phẫu kiến trúc Microkernel</h3>
<p>Hãy tưởng tượng một chiếc <strong>điện thoại thông minh cùng kho ứng dụng</strong> (hoặc một bo mạch chủ máy tính có các cổng USB-C chuẩn hoá). Hệ điều hành lõi của điện thoại chỉ lo đúng những việc phổ quát tối thiểu: quản lý pin, màn hình, quyền truy cập và vòng đời ứng dụng. Nó <em>không hề</em> viết sẵn các nhánh <code>if/else</code> cho từng ứng dụng gọi xe, ngân hàng hay sửa ảnh trên thế giới. Thay vào đó, mỗi ứng dụng cắm vào một hợp đồng công khai có đánh phiên bản do lõi cung cấp. Ngày mai bạn cài thêm ứng dụng mới mà không cần sửa lõi hệ điều hành — và nếu một ứng dụng viết ẩu bị sập, chiếc điện thoại vẫn chạy bình thường.</p>

<p>Trong kiến trúc phần mềm (Richards &amp; Ford, <em>Fundamentals of Software Architecture</em>, 2020), <strong>Kiến trúc Microkernel</strong> (vi nhân) — còn gọi là <strong>Plug-in Architecture</strong> (kiến trúc phần mở rộng) — áp dụng đúng tư tưởng đó ở <em>tầng ứng dụng</em> (đừng nhầm với nhân vi nhân cấp hệ điều hành như Mach hay L4, dù cùng nguồn cảm hứng giữ lõi thật nhỏ và đẩy phần chuyên biệt ra rìa). Mọi hệ thống Microkernel chuẩn gồm bốn mảnh ghép cấu trúc:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Hệ lõi tối giản<br>(Core System)</span><span class="lz-v">Chỉ chứa luồng xử lý chung tối thiểu để nền tảng chạy được (khởi động, vòng đời, định tuyến, bất biến an toàn). Tuyệt đối không có nhánh <code>if/else</code> theo từng hãng thiết bị và không import tĩnh bất kỳ plug-in nào.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Sổ đăng ký plug-in<br>(Plug-in Registry)</span><span class="lz-v">Quét hồ sơ khai báo (<code>plugin.manifest.json</code> hoặc <code>META-INF/services</code> bên Java), kiểm tra tương thích SemVer và quyền được phép, lập chỉ mục plug-in nào phụ trách sự kiện nào, và nạp lười khi có việc cần tới.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Hợp đồng có phiên bản<br>(Plug-in Contract / SDK)</span><span class="lz-v">Một ranh giới hẹp, đóng băng gồm interface và DTO (<code>TelemetryPluginV2</code>, <code>HostContext</code>, <code>CORE_API_VERSION</code>). Cả Lõi lẫn Plug-in chỉ phụ thuộc vào bản hợp đồng này — không bao giờ phụ thuộc vào ruột của nhau.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Các Plug-in độc lập<br>(Plug-in Components)</span><span class="lz-v">Các khối tự trị chứa nghiệp vụ chuyên biệt hay thay đổi (bộ giải mã MQTT cho ESP32, bộ đọc CSV máy hiện sóng Rigol, cân nối tiếp đời cũ v1). Các plug-in tuyệt đối KHÔNG import hay gọi trực tiếp lẫn nhau.</span></div>
</div>

<p><strong>Hai hình thái triển khai (Richards &amp; Ford):</strong> Trước hết cần làm rõ hai khái niệm hay gặp: <em>nguyên khối (monolithic)</em> nghĩa là toàn bộ ứng dụng được đóng gói và triển khai thành một khối duy nhất, chạy trong cùng tiến trình (<em>in-process</em>); còn <em>point-to-point</em> (điểm-tới-điểm) nghĩa là Lõi gọi plug-in bằng lời gọi hàm trực tiếp trong bộ nhớ, không qua mạng. Microkernel được xếp vào nhóm phong cách nguyên khối vì phần lớn hệ thống thực tế chạy kiểu <strong>điểm-tới-điểm trong cùng tiến trình</strong> (<em>point-to-point / in-process</em>) — plug-in là các module ESM, thư viện hoặc tệp JAR nạp thẳng vào cùng tiến trình Node.js/JVM (độ trễ thấp nhất, vận hành đơn giản nhất — như ESLint, Vite, Eclipse OSGi, Java <code>ServiceLoader</code>). Khi cần cô lập sập tiến trình chặt hơn hoặc hỗ trợ đa ngôn ngữ, plug-in được đẩy sang kiểu <strong>ngoài tiến trình / từ xa</strong> (<em>out-of-process / remote</em>) qua kênh IPC/JSON-RPC (như Extension Host của VS Code) hoặc webhook HTTP/gRPC (như Stripe, GitHub Apps), chấp nhận đổi tốc độ gọi hàm cỡ micro-giây lấy chi phí tuần tự hoá và quản lý tiến trình.</p>

<p>So sánh Microkernel với hai phong cách nguyên khối bạn đã học ở Bài 3.1 và Bài 3.2:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Phân tầng (Layered — 3.1)</th>
    <th>Modular Monolith (3.2)</th>
    <th>Microkernel / Plug-in (3.3)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Trục chia chính</strong></td>
    <td>Các tầng kỹ thuật ngang (web &rarr; nghiệp vụ &rarr; DB)</td>
    <td>Các module miền ngang hàng (<code>inventory</code>, <code>lending</code>, <code>penalties</code>)</td>
    <td>Lõi nhỏ ổn định + các Plug-in chuyên biệt hay thay đổi</td>
  </tr>
  <tr>
    <td><strong>Ai viết tính năng mới?</strong></td>
    <td>Cùng một đội backend lõi</td>
    <td>Các nhóm miền nội bộ</td>
    <td>Các đội khác, khoa/bộ môn đối tác, hoặc cộng đồng bên thứ ba</td>
  </tr>
  <tr>
    <td><strong>Thêm một biến thể mới (vd cảm biến IoT mới)</strong></td>
    <td>Sửa service trung tâm + deploy lại cả app</td>
    <td>Sửa module miền sở hữu + deploy lại</td>
    <td>Thả thêm một thư mục/JAR plug-in đúng hợp đồng — <strong>sửa 0 dòng trong Lõi</strong></td>
  </tr>
  <tr>
    <td><strong>Hướng phụ thuộc</strong></td>
    <td>Từ trên xuống giữa các tầng</td>
    <td>Đồ thị có hướng không chu trình (DAG) giữa các module</td>
    <td>Hình nan hoa hướng vào hợp đồng: Plug-in &rarr; Contract &larr; Core</td>
  </tr>
  <tr>
    <td><strong>Chỗ khớp nhất trong LabFlow AI</strong></td>
    <td>Màn hình CRUD quản trị đơn giản</td>
    <td>Các miền cốt lõi (<code>inventory</code>, <code>lending</code>, <code>penalties</code>)</td>
    <td>Bộ đọc giao thức cảm biến IoT, bộ tiêu chí kiểm định từng phòng lab, bộ xuất báo cáo</td>
  </tr>
</tbody>
</table>

<p><strong>Tình huống "nếu… thì sao":</strong> Học kỳ tới, các khoa Điện tử, Hoá học và IoT ở FPTU mua thêm 6 loại cảm biến mới và yêu cầu 4 bộ luật chấm an toàn phòng lab khác nhau. Nếu không dùng Microkernel, lập trình viên sẽ nhét 10 nhánh <code>if (deviceType === ...)</code> thẳng vào <code>TelemetryService.ts</code>. Mỗi lần phòng Hoá đổi định dạng chuỗi từ cân điện tử, bạn phải sửa ngay tệp service dùng chung, có nguy cơ làm vỡ luôn cảnh báo quá nhiệt của phòng Điện tử và phải chạy kiểm thử hồi quy toàn lõi. Với Microkernel, mỗi bộ giải mã là một plug-in riêng cài đặt <code>TelemetryPluginV2</code>; Lõi chỉ việc định tuyến đúng giao thức và thu về DTO chuẩn hoá <code>ParsedMeasurement</code> + <code>InspectionAlert</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phình lõi (Core Bloat) và Mì ống plug-in (Plug-in Spaghetti).</strong> Kiến trúc Microkernel thường mục ruỗng âm thầm theo hai cách. Thứ nhất là <em>Phình lõi</em>: sát hạn nộp bài, có người lén viết <code>if (plugin.id === 'esp32-temp') { ... }</code> ngay trong <code>core.ts</code>, phá vỡ nguyên lý Mở-Đóng (Open-Closed Principle) và trói chặt lõi vào một hãng thiết bị. Thứ hai là <em>Mì ống plug-in</em>: <code>plugin-B</code> import thẳng hàm phụ trợ từ thư mục của <code>plugin-A</code>. Tới lúc tắt hoặc nâng cấp <code>plugin-A</code> là <code>plugin-B</code> sập theo! Hãy giữ Lõi mù hoàn toàn trước tên hãng và cấm tuyệt đối plug-in gọi chéo nhau bằng bộ kiểm tự động trong CI (Demo 2 &amp; Demo 3).</p></div>

<h3>2. Ba ví dụ kinh điển ngoài đời: VS Code, Eclipse và trình duyệt web</h3>
<p>Chính bạn đang dùng kiến trúc Microkernel hơn 8 tiếng mỗi ngày. Đặt <strong>VS Code</strong>, <strong>Eclipse IDE</strong> và <strong>trình duyệt web hiện đại (Chrome / Firefox)</strong> lên cùng một bàn so sánh sẽ giúp bạn thấy rõ vì sao cùng là phong cách Microkernel nhưng trải nghiệm tốc độ, độ ổn định và bảo mật lại khác xa nhau — tất cả nằm ở <em>cách thiết kế hợp đồng và ranh giới cô lập</em>:</p>

<table>
<thead>
  <tr>
    <th>Khía cạnh kiến trúc</th>
    <th>Visual Studio Code</th>
    <th>Eclipse IDE</th>
    <th>Trình duyệt web (Chrome / Firefox)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Hệ lõi (Core System)</strong></td>
    <td>Khung làm việc nhẹ (cây tệp, khung soạn thảo, bảng lệnh, tiến trình vẽ giao diện)</td>
    <td>Vi nhân OSGi (Equinox runtime) — gần như mọi tính năng khác đều là một gói mở rộng</td>
    <td>Nhân vẽ trang (Blink/Gecko), nhân JS (V8/SpiderMonkey), lõi mạng &amp; bảo mật</td>
  </tr>
  <tr>
    <td><strong>Đơn vị plug-in &amp; hồ sơ</strong></td>
    <td>Extension (<code>.vsix</code>) kèm <code>package.json</code> (<code>contributes</code>, <code>activationEvents</code>)</td>
    <td>OSGi Bundle (<code>.jar</code>) kèm <code>META-INF/MANIFEST.MF</code> + <code>plugin.xml</code></td>
    <td>WebExtension kèm <code>manifest.json</code> (Chrome: Manifest V3; Firefox: hỗ trợ cả MV3 lẫn MV2)</td>
  </tr>
  <tr>
    <td><strong>Hợp đồng &amp; phiên bản</strong></td>
    <td>Không gian tên API ổn định <code>vscode</code> + kiểm tra dải SemVer <code>engines.vscode</code></td>
    <td>Extension Points + dải phiên bản SemVer trong <code>Import-Package</code> / <code>Require-Bundle</code></td>
    <td>Bộ API chuẩn hoá WebExtensions (<code>chrome.*</code> / <code>browser.*</code>) + <code>minimum_chrome_version</code></td>
  </tr>
  <tr>
    <td><strong>Chiến lược kích hoạt</strong></td>
    <td><strong>Nạp lười (Lazy)</strong>: chỉ thức dậy khi đúng <code>activationEvent</code> xảy ra (vd <code>onLanguage:typescript</code>)</td>
    <td>OSGi kích hoạt lười khi lớp hoặc điểm mở rộng của bundle được gọi lần đầu</td>
    <td>Nền hướng sự kiện không thường trú: <strong>Chrome MV3</strong> dùng <code>service_worker</code>; <strong>Firefox MV3</strong> dùng <em>event page</em> (<code>background.scripts</code> không thường trú) — đều thức dậy khi có sự kiện rồi tự ngủ khi rảnh</td>
  </tr>
  <tr>
    <td><strong>Cô lập &amp; bán kính ảnh hưởng khi lỗi</strong></td>
    <td><strong>Extension Host ngoài tiến trình</strong> (một tiến trình Node.js dùng chung cho mọi extension, giao tiếp qua RPC). Một extension treo vòng lặp không làm đơ con trỏ gõ chữ và không được chạm DOM — bán kính ảnh hưởng thu về tính năng của extension chứ không phải toàn editor; tuy nhiên các extension khác dùng chung host (IntelliSense, linter…) vẫn bị đứng!</td>
    <td><strong>Cùng một tiến trình JVM</strong> (mỗi bundle một <code>ClassLoader</code> OSGi riêng). Gọi hàm Java trực tiếp rất nhanh, nhưng rò bộ nhớ hoặc chặn luồng UI có thể làm đơ cả IDE.</td>
    <td><strong>Hộp cát đa tiến trình cấp hệ điều hành</strong> + thế giới JS cô lập + khai báo quyền rõ ràng <code>permissions</code> &amp; <code>host_permissions</code>.</td>
  </tr>
</tbody>
</table>

<p>Hãy nhìn kỹ kiến trúc giúp VS Code vẫn gõ mượt dù bạn cài tới 30 extension — Microsoft đã chốt hai quyết định Microkernel cực kỳ dứt khoát ngay từ đầu:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tiến trình giao diện chính (Workbench &amp; UI Renderer — Lõi)</div><div class="lz-nsub">Độc quyền quản lý bộ đệm văn bản, tô màu cú pháp và phản hồi phím gõ. Extension <strong>không bao giờ</strong> được quyền chạm thẳng vào DOM giao diện.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cầu nối IPC / RPC bất đồng bộ (Hợp đồng chặt)</div><div class="lz-nsub">Mọi giao tiếp đi qua kênh thông điệp tuần tự hoá bám sát bộ API <code>vscode</code> ổn định — tách lỗi của extension khỏi tốc độ khung hình giao diện.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tiến trình Extension Host dùng chung (Separate OS Process)</div><div class="lz-nsub">Chạy mọi extension chung trong một tiến trình Node.js tách riêng khỏi giao diện (xem <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-1-1-tien-trinh">Hệ điều hành 1.1 — Tiến trình là gì</a>). Nếu một extension rơi vào vòng lặp vô hạn, bạn vẫn gõ chữ bình thường và VS Code báo đích danh thủ phạm — bán kính ảnh hưởng thu về tính năng của extension chứ không phải toàn editor, nhưng các extension khác cùng host (IntelliSense, linter…) vẫn tạm đứng cho tới khi host phục hồi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khai báo <code>activationEvents</code> (Nạp lười theo sự kiện)</div><div class="lz-nsub">Mở một tệp <code>.md</code> sẽ KHÔNG nạp extension Java hay Python. Các extension nằm im dưới dạng tệp JSON khai báo nhẹ hều cho tới khi đúng sự kiện kích hoạt xảy ra.</div></div></div>
</div>

<div class="note-ct"><strong>Liên hệ thực tế từ <code>cuongthai.com</code> &amp; hệ sinh thái extension ngoài đời:</strong> Trên hệ thống thật của <code>cuongthai.com</code>, mọi lời gọi AI đều đi qua một cổng LLM duy nhất nơi <strong>model được phân theo VIỆC, không theo module</strong> (một bảng cấu hình <code>việc &rarr; model</code> đổi bằng biến môi trường không cần sửa mã nguồn, đi kèm chuỗi dự phòng cổng 1 &rarr; cổng 2 &rarr; cổng 3 và cầu dao nghỉ 10 phút khi gặp lỗi 401/403). Đó chính là tư duy plug-in hoá nhà cung cấp: thay đổi nhà cung cấp hoặc model mà không đụng mã nghiệp vụ. Các phép đo thật trên <code>cuongthai.com</code> cũng chứng minh vì sao Lõi không bao giờ được tin mù quáng vào plug-in/nhà cung cấp bên ngoài: từng có một model (đã bị loại) không tôn trọng tham số <code>max_tokens</code> và trả dài gấp hàng chục lần, làm vô hiệu hoá mọi chốt trần chi phí; và sau sự cố ngày <code>10/10/2026</code> khi test cục bộ đụng nhầm bucket Cloudflare R2 thật và gửi email thật ra ngoài, lớp lưu trữ và email đã được cô lập sau adapter hộp cát tự động bật ngoài môi trường production. Ở quy mô toàn ngành, hệ sinh thái extension trình duyệt cũng hứng bài học tương tự vào <strong>tháng 2/2021</strong> khi Google gỡ bỏ tiện ích Chrome nổi tiếng <strong>"The Great Suspender"</strong> (hơn 2 triệu người dùng) khỏi Chrome Web Store và tắt từ xa với cảnh báo mã độc sau khi dự án bị bán lại cho chủ mới ẩn danh tháng 6/2020 và các bản cập nhật (từ v7.1.8) âm thầm chèn mã theo dõi cùng khả năng nạp kịch bản từ xa — minh chứng vì sao quản trị quyền manifest, rà soát cập nhật và ghim phiên bản quan trọng ngay cả sau khi plug-in đã được cài.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nạp hết mọi plug-in ngay lúc khởi động (Eager Loading) và tin rằng plug-in sẽ không bao giờ hỏng.</strong> Nếu backend của bạn gọi <code>import()</code> và <code>activate()</code> đồng bộ cho cả 40 plug-in trước khi mở cổng HTTP, thời gian khởi động lạnh (<em>cold start</em>) sẽ phình to và chỉ cần một plug-in lỗi cú pháp là cả máy chủ không khởi động nổi! Luôn tách bước <strong>quét hồ sơ khai báo nhẹ</strong> lúc boot khỏi bước <strong>kích hoạt lười</strong> khi sự kiện đầu tiên khớp giao thức (như <code>activationEvents</code> của VS Code và Luồng A &rarr; Luồng B ở Demo 1 bên dưới).</p></div>

<h3>3. Hợp đồng plug-in, đánh phiên bản (SemVer) và tương thích ngược</h3>
<p>Hãy liên tưởng tới <strong>ổ cắm điện trên tường và đầu chuyển đổi du lịch</strong> (<em>adapter</em>). Nhờ bản hợp đồng vật lý và điện áp của ổ cắm giữ ổn định suốt hàng chục năm, hàng nghìn hãng gia dụng có thể tự do chế tạo máy sấy, laptop hay máy hiện sóng mà không cần gọi điện hỏi thợ điện nhà bạn. Khi một chuẩn mới ra đời (như USB-C Power Delivery), người ta không đập tường đi lại dây điện trong một đêm — họ cung cấp một <strong>đầu chuyển đổi tương thích</strong> trong giai đoạn chuyển giao và thông báo trước thời điểm ngừng hỗ trợ chuẩn cũ.</p>

<p>Trong backend Microkernel, <strong>Hợp đồng plug-in (Plug-in Contract)</strong> là một API công khai (cùng kỷ luật như đánh phiên bản REST API ở <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">API Design 4.2</a>). Sửa nó tuỳ tiện sẽ làm vỡ toàn bộ hệ sinh thái plug-in cùng lúc. Một bản hợp đồng đạt chuẩn chạy thật gồm bốn yếu tố:</p>

<ol>
  <li><strong>Hồ sơ khai báo (Manifest — <code>plugin.manifest.json</code>):</strong> Ghi rõ <code>id</code>, <code>version</code>, <code>coreApiRange</code> (vd <code>^2.0.0</code>), <code>protocol</code>, <code>activationEvent</code>, <code>permissions</code> (nguyên tắc quyền tối thiểu — <em>least privilege</em>) và <code>entry</code>. Trong đó <code>coreApiRange</code> là <strong>yêu cầu của plug-in đối với dải phiên bản của Lõi</strong>, dùng ký hiệu dấu mũ <code>^</code> (caret) của SemVer: <code>^2.0.0</code> nghĩa là chạy được với Core <code>&gt;=2.0.0</code> và <code>&lt;3.0.0</code> (khớp Core <code>2.1.0</code>); riêng bản dưới 1.0 như <code>^0.9.0</code> chỉ khớp <code>0.9.x</code> (<code>&gt;=0.9.0</code> và <code>&lt;0.10.0</code>), nên Core <code>2.1.0</code> từ chối ngay. Lõi đọc và duyệt tệp JSON này <em>trước khi thực thi dù chỉ một dòng mã của plug-in</em>.</li>
  <li><strong>DTO hẹp và bất biến (Tuyệt đối không truyền Entity lõi hay kết nối CSDL!):</strong> Không bao giờ truyền Prisma client, kết nối SQLite/PostgreSQL thô hay đối tượng miền có thể sửa đổi vào plug-in. Luôn truyền một bản sao đã đóng băng sâu (<code>structuredClone</code> + <code>deepFreeze()</code>) của <code>TelemetryReading</code> kèm một <code>HostContext</code> kiểm quyền (<code>log()</code>, <code>emitAlert()</code>).</li>
  <li><strong>Luật tương thích phiên bản ngữ nghĩa SemVer (<code>MAJOR.MINOR.PATCH</code>):</strong>
    <ul>
      <li><strong><code>PATCH</code> (<code>2.1.0 &rarr; 2.1.1</code>):</strong> Sửa lỗi nội bộ của Lõi, hợp đồng giữ nguyên. Mọi plug-in khai báo <code>^2.0.0</code> tiếp tục chạy mượt.</li>
      <li><strong><code>MINOR</code> (<code>2.1.0 &rarr; 2.2.0</code>):</strong> Chỉ thêm phần tuỳ chọn (vd hook <code>onHeartbeat?()</code> hoặc trường metadata không bắt buộc). Tương thích ngược hoàn toàn với các plug-in <code>^2.0.0</code> cũ.</li>
      <li><strong><code>MAJOR</code> (<code>1.x &rarr; 2.0.0</code>):</strong> Thay đổi phá vỡ tương thích (<em>breaking change</em>, vd đổi hàm chuỗi thô <code>parseRaw(deviceId, rawData)</code> sang <code>parse(reading, ctx)</code> có cấu trúc). Plug-in viết cho <code>^1.0.0</code> không thể cắm thẳng vào Lõi <code>2.1.0</code> được nữa.</li>
    </ul>
  </li>
  <li><strong>Cầu nối tương thích ngược &amp; Cửa sổ khai tử (<code>N</code> + <code>N-1</code>):</strong> Thay vì làm sập sạch mọi plug-in <code>^1.0.0</code> ngay ngày phát hành v2, Lõi cung cấp một <strong>lớp chuyển đổi <code>adaptV1ToV2()</code> (compatibility shim)</strong> để bọc plug-in đời <code>N-1</code> (<code>^1.x</code>) sang hợp đồng v2 kèm log cảnh báo khai tử rõ ràng (<em>"dự kiến gỡ bỏ ở Core 3.0.0"</em>). Các plug-in quá cũ từ đời <code>N-2</code> (như <code>^0.9.0</code>) bị <strong>từ chối ngay lúc khởi động (fail-fast)</strong>!</li>
</ol>

<p>Đây là mẫu hồ sơ khai báo thực tế dùng trong Microkernel thu nhận cảm biến của LabFlow AI (Demo 1):</p>

<pre><code class="language-json"><span class="tok-comment">// plugins/esp32-temp/plugin.manifest.json</span>
{
  "id": "esp32-temp",
  "version": "2.0.1",
  "coreApiRange": "^2.0.0",
  "protocol": "mqtt-esp32-temp",
  "activationEvent": "onProtocol:mqtt-esp32-temp",
  "permissions": ["telemetry:read", "alert:emit"],
  "entry": "index.ts"
}</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét Manifest</span><span class="lz-d">Đọc <code>plugin.manifest.json</code> lúc boot mà chưa hề <code>import()</code> dòng mã JS/Java nào của plug-in.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cổng Quyền &amp; SemVer</span><span class="lz-d">Chặn sớm (fail-fast) mọi quyền cấm (<code>fs.write</code>) và phiên bản không tương thích (<code>^0.9.0</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn NATIVE_V2 hay V1_SHIM</span><span class="lz-d">Đăng ký <code>^2.0.0</code> dạng <code>NATIVE_V2</code> và <code>^1.0.0</code> dạng <code>V1_SHIM</code> (có cảnh báo khai tử) ở trạng thái <code>REGISTERED_LAZY</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kích hoạt lười</span><span class="lz-d">Chỉ nạp động plug-in khi bản tin đầu tiên khớp giao thức của nó thật sự đi vào Lõi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Lớp bọc lỗi &amp; Cách ly</span><span class="lz-d">Truyền bản sao DTO đóng băng sâu, bắt mọi ngoại lệ và tự động cách ly (<em>quarantine</em>) sau 2 lần hỏng liên tiếp để plug-in khoẻ không bị vạ lây.</span></div>
</div>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; bảo mật — Sự cố chuỗi cung ứng có thật và vì sao plug-in là bề mặt tấn công nguy hiểm bậc nhất:</strong> Như bạn đã thấy ở <a href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-4-extension">IDE &amp; Đồ nghề dev 1.4</a>, plug-in hoặc extension bị chiếm quyền là mũi tấn công chuỗi cung ứng (<em>supply-chain attack</em>) đã gây thiệt hại thật ngoài đời:</p>
<ul>
  <li><strong>Sự cố thật #1 — <code>event-stream</code> / <code>flatmap-stream</code> (npm, tháng 11/2018; GitHub Security Advisory <code>GHSA-mh6f-8j2x-4483</code>, báo cáo sự cố chính thức của npm):</strong> Sau khi tác giả cũ bàn giao quyền xuất bản gói npm phổ biến <code>event-stream</code> cho một người bảo trì mới, bản <code>3.3.6</code> chèn thêm phụ thuộc ẩn <code>flatmap-stream@0.1.1</code> chứa mã che giấu nhắm thẳng vào ví tiền mã hoá Copay của BitPay để đánh cắp khoá bí mật trong bản dựng phát hành. Ngày 26/11/2018, npm đã gỡ bỏ các gói độc hại và thu hồi quyền sở hữu gói.</li>
  <li><strong>Sự cố thật #2 — Extension Chrome "The Great Suspender" (bán lại tháng 6/2020 &rarr; bị gỡ tháng 2/2021):</strong> Tiện ích nguồn mở tạm ngủ tab có hơn 2 triệu người dùng này bị bán cho bên mua ẩn danh vào tháng 6/2020; các bản cập nhật <code>7.1.8</code>/<code>7.1.9</code> đẩy lên Chrome Web Store âm thầm thêm mã theo dõi và nạp kịch bản từ xa không có trên kho GitHub công khai. Ngày 04/02/2021, Google gỡ bỏ hoàn toàn tiện ích này khỏi Chrome Web Store và tắt từ xa trên trình duyệt người dùng với cảnh báo mã độc.</li>
</ul>
<p><strong>Cách kiến trúc sư Microkernel phòng thủ ranh giới trước đúng các kịch bản đó (allowlist quyền + review + ghim phiên bản):</strong></p>
<ul>
  <li><strong>1. Sửa trộm trạng thái dùng chung (Shared-state tampering):</strong> Một plug-in lỗi hoặc ác ý tự sửa <code>reading.payload.tempC = 25</code> để che giấu thiết bị phòng lab đang quá nhiệt (<code>92 C</code>) khỏi sổ nhật ký phía sau. <em>Cách phòng:</em> Sao chép sâu (<code>structuredClone</code>) và đóng băng (<code>deepFreeze()</code>) mọi DTO trước khi trao cho plug-in; không bao giờ lộ bảng đăng ký hay kết nối DB cho plug-in.</li>
  <li><strong>2. Leo thang quyền hạn &amp; cập nhật độc hại âm thầm:</strong> Một plug-in giả danh "đọc thiết bị USB" (hoặc bản cập nhật bị cài mã độc sau khi đổi chủ như <em>The Great Suspender</em> và <em>event-stream</em>) lén xin quyền <code>fs.write</code> hoặc <code>net.egress</code> để đọc trộm tệp <code>.env</code> hoặc tuồn dữ liệu sinh viên ra ngoài. <em>Cách phòng:</em> Áp chặt <strong>danh sách quyền được phép (allowlist)</strong> ngay lúc quét manifest (Demo 1 chặn <code>rogue-fs-exfil</code> trước cả khi nạp mã!), bắt buộc <strong>review mã nguồn mỗi lần tăng phiên bản hoặc đổi người bảo trì</strong>, và <strong>ghim phiên bản cố định / lockfile</strong> trên production thay vì tự động kéo bản mới thả nổi.</li>
  <li><strong>3. Từ chối dịch vụ bằng sập liên hoàn hoặc treo CPU (DoS):</strong> Một gói tin lỗi làm plug-in văng ngoại lệ liên tục hoặc kẹt vòng lặp vô hạn. <em>Cách phòng:</em> Bọc mọi lời gọi trong tường bắt lỗi + <strong>cầu dao tự cách ly (circuit breaker / quarantine)</strong> (Demo 1 tự cách ly <code>flaky-tamper-plugin</code> sau 2 lần lỗi trong khi <code>oscilloscope-csv</code> vẫn chạy bình thường!).</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm giữa cô lập lỗi trong cùng tiến trình (<code>try/catch</code>) với hộp cát bảo mật (Security Sandbox)!</strong> Bọc plug-in chạy cùng tiến trình Node.js/JVM bằng <code>try/catch</code> và <code>Object.freeze()</code> chỉ chặn được <em>lỗi lập trình vô tình</em> và sửa trộm nông, chứ <strong>KHÔNG</strong> ngăn nổi một plug-in ác ý trong cùng tiến trình đọc <code>process.env</code>, làm treo đơn luồng event loop của Node.js bằng <code>while (true) {}</code>, hay ngốn cạn RAM để hệ điều hành bắn OOM-kill chết cả container! Hãy vạch ranh giới tin cậy thật rõ: <strong>plug-in chạy trong tiến trình = mã nội bộ / đối tác đã được review</strong>; <strong>mã bên thứ ba không đáng tin = tiến trình hệ điều hành tách riêng / container / hộp cát WebAssembly (Wasm) có giới hạn CPU &amp; RAM</strong>.</p></div>

<h3>4. Bên Spring Boot và Java: từ ServiceLoader (JDK 21) tới Spring Plugin và PF4J</h3>
<p>Vì bạn học song song Spring Boot bên cạnh nhánh chính Node.js/TypeScript, hãy đối chiếu 1-đổi-1 mọi cơ chế Microkernel giữa hai hệ sinh thái:</p>

<table>
<thead>
  <tr>
    <th>Cơ chế Microkernel</th>
    <th>Node.js / TypeScript (Demo 1–3)</th>
    <th>Java 21 / Spring Boot (Demo 4 &amp; đoạn dưới)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Hợp đồng plug-in</strong></td>
    <td>Interface <code>TelemetryPluginV2</code> trong <code>kernel/contract.ts</code></td>
    <td>Interface SPI Java <code>labflow.spi.TelemetryPlugin</code> (hoặc <code>org.springframework.plugin.core.Plugin&lt;T&gt;</code>)</td>
  </tr>
  <tr>
    <td><strong>Cơ chế khám phá (Discovery)</strong></td>
    <td>Quét <code>plugin.manifest.json</code> + nạp động <code>import()</code></td>
    <td>Chuẩn có sẵn <code>java.util.ServiceLoader</code> (<code>META-INF/services/...</code>), tiêm <code>List&lt;TelemetryPlugin&gt;</code> của Spring DI, hoặc <strong>PF4J</strong> (Plugin Framework for Java)</td>
  </tr>
  <tr>
    <td><strong>Kiểm phiên bản hợp đồng</strong></td>
    <td><code>coreApiRange</code> (<code>^2.0.0</code>) + cầu nối <code>adaptV1ToV2()</code></td>
    <td>Kiểm <code>coreApiRange()</code> trong SPI, thẻ <code>Plugin-Requires</code> của PF4J, hoặc dải SemVer <code>Import-Package</code> của OSGi</td>
  </tr>
  <tr>
    <td><strong>Cô lập &amp; giữ ranh giới</strong></td>
    <td><code>deepFreeze</code> DTO, kiểm quyền, bộ quét CI (Demo 2/3), hoặc <code>worker_threads</code> / IPC</td>
    <td><code>URLClassLoader</code> riêng (PF4J/OSGi), luật ArchUnit (<a href="/courses/software-architecture/learn?lessonSlug=swarch-5-4-archunit">Bài 5.4</a>), hoặc plug-in chạy ngoài tiến trình qua gRPC/HTTP</td>
  </tr>
</tbody>
</table>

<p>Trong dự án Spring Boot thường ngày với plug-in nội bộ tin cậy, nhiều khi bạn thậm chí chưa cần OSGi cồng kềnh — chính cơ chế tiêm phụ thuộc của Spring sẽ tự động gom mọi <code>@Component</code> cài đặt interface hợp đồng vào một <code>List&lt;TelemetryPlugin&gt;</code> (và các thư viện như <code>spring-plugin-core</code> hay <strong>PF4J</strong> hỗ trợ nạp tệp JAR động từ thư mục ngoài khi cần).</p>

<p><em>(Đoạn minh hoạ Spring Boot — không chạy trong hộp cát của bài vì máy soạn không cài gói Spring Boot; hành vi tương đương dùng JDK 21 thuần với <code>ServiceLoader</code> + <code>URLClassLoader</code> + cổng SemVer + cô lập lỗi đã chạy thật ở Demo 4 bên dưới.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Chỉ minh hoạ — không chạy trong sandbox (cần Spring Boot)</span>
package com.labflow.telemetry.kernel;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public interface TelemetryPlugin {
    String id();
    String protocol();
    String coreApiRange();
    ParsedMeasurement parse(TelemetryReading reading);
}

@Service
public class SpringTelemetryCore {
    private static final String CORE_API_VERSION = "2.1.0";
    private final Map&lt;String, TelemetryPlugin&gt; registry;

    <span class="tok-comment">// Spring tự gom mọi @Component cài đặt TelemetryPlugin vào danh sách!</span>
    public SpringTelemetryCore(List&lt;TelemetryPlugin&gt; discoveredPlugins) {
        this.registry = discoveredPlugins.stream()
            <span class="tok-comment">// Dùng hàm kiểm dải SemVer thật (không dùng startsWith("^2.") thô!)</span>
            .filter(p -&gt; SemVerGate.satisfies(CORE_API_VERSION, p.coreApiRange()))
            .collect(Collectors.toUnmodifiableMap(
                TelemetryPlugin::protocol,
                Function.identity(),
                <span class="tok-comment">// Xử lý rõ khi hai plug-in trùng protocol() (fail-fast hoặc merge function)</span>
                (first, second) -&gt; {
                    throw new IllegalStateException(
                        "Duplicate protocol '" + first.protocol() + "' between "
                        + first.id() + " and " + second.id()
                    );
                }
            ));
    }

    public ParsedMeasurement ingest(TelemetryReading reading) {
        TelemetryPlugin plugin = registry.get(reading.protocol());
        if (plugin == null) {
            throw new IllegalArgumentException("No compatible plugin for " + reading.protocol());
        }
        return plugin.parse(reading);
    }
}</code></pre>

<p><em>Lưu ý (chỉ minh hoạ):</em> Bản chạy thật phải dùng hàm kiểm dải SemVer đầy đủ (như bộ phân tích dấu <code>^</code> ở Demo 1 và Demo 4, không kiểm thô bằng <code>startsWith("^2.")</code>) và phải xử lý rõ trường hợp hai plug-in trùng <code>protocol()</code> bằng <em>merge function</em> (như đoạn trên ném lỗi rõ tên hai plug-in) hoặc từ chối cả hai lúc khởi động — nếu dùng <code>Collectors.toUnmodifiableMap</code> 2 tham số mặc định, nó sẽ ném <code>IllegalStateException</code> chung chung khi đụng khoá trùng.</p>

<h3>5. Chạy thử từng bước: tự dựng Microkernel LabFlow AI bằng TypeScript và Java 21</h3>
<p>Giờ là lúc nhìn tận mắt từng bảo đảm của Microkernel chạy thật. Toàn bộ mã TypeScript nằm trong <code>chay/swarch-3-3-microkernel/</code>, không cài gói ngoài (nếu máy bạn chạy Node 22 LTS cũ hơn 22.18, thêm cờ <code>--experimental-strip-types</code>; Node 22.18+ và 23.6+ chạy thẳng tệp <code>.ts</code>). Mọi khối output dưới đây đều là kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — thời lượng mili-giây trên máy bạn sẽ chênh lệch nhẹ.</p>

<p><strong>Cấu trúc thư mục trong <code>chay/swarch-3-3-microkernel/</code>:</strong></p>
<ul>
  <li><code>kernel/contract.ts</code> — <code>CORE_API_VERSION = '2.1.0'</code>, danh sách quyền được phép, hàm kiểm dải SemVer, <code>deepFreeze()</code> và cầu nối <code>adaptV1ToV2()</code>.</li>
  <li><code>kernel/registry.ts</code> — quét manifest, cổng kiểm quyền &amp; SemVer, nạp động lười <code>import()</code>, tường bọc lỗi và cầu dao tự cách ly sau 2 lần hỏng liên tiếp.</li>
  <li><code>kernel/core.ts</code> — lớp <code>LabFlowTelemetryCore</code> siêu gọn (không một nhánh <code>if/else</code> theo hãng, không import gì từ <code>plugins/</code>).</li>
  <li><code>plugins/</code> — 6 plug-in: <code>esp32-temp</code> (v2), <code>oscilloscope-csv</code> (v2), <code>legacy-serial-v1</code> (v1 chạy qua cầu nối shim), <code>incompatible-v0</code> (bị từ chối), <code>rogue-fs-exfil</code> (bị chặn vì xin quyền <code>fs.write</code>), và <code>flaky-tamper-plugin</code> (cố sửa DTO đóng băng rồi văng lỗi &rarr; bị cách ly).</li>
  <li><code>bad-plugins/coupled-plugin/</code> — mẫu phản diện cố tình vi phạm cả ba luật: import chéo sang <code>plugins/esp32-temp/index.ts</code>, chọc vào ruột <code>kernel/internal/secret-store.ts</code>, và xin quyền cấm <code>net.egress</code>.</li>
</ul>

<h4>Demo 1 — Microkernel chạy thật: nạp lười, cầu nối SemVer v1&rarr;v2, chống sửa DTO &amp; tự cách ly lỗi</h4>
<p>Nhìn độ gọn của <code>kernel/core.ts</code> — nó không biết một chữ nào về ESP32, máy hiện sóng hay cân nối tiếp:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-3-3-microkernel/kernel/core.ts</span>
import { CORE_API_VERSION, type TelemetryReading } from './contract.ts';
import { PluginRegistry, type ExecutionOutcome } from './registry.ts';

<span class="tok-comment">// Lõi Microkernel tối giản: không nhánh if/else theo hãng, không import tĩnh từ plugins/</span>
export class LabFlowTelemetryCore {
  readonly coreVersion = CORE_API_VERSION;
  readonly registry: PluginRegistry;

  constructor(registry: PluginRegistry) {
    this.registry = registry;
  }

  boot(pluginsDir: string) {
    return this.registry.discoverFromDir(pluginsDir);
  }

  async ingest(reading: TelemetryReading): Promise&lt;ExecutionOutcome&gt; {
    return this.registry.executeSafely(reading);
  }
}</code></pre>

<p>Chạy Demo 1:</p>
<pre><code class="language-bash">node chay/swarch-3-3-microkernel/01-microkernel-runtime.ts</code></pre>

<div class="out">=== FLOW A: Boot Microkernel Core v2.1.0 &amp; Discover Manifests ===
  - esp32-temp           range=^2.0.0 mode=NATIVE_V2    status=REGISTERED_LAZY
  - flaky-tamper-plugin  range=^2.0.0 mode=NATIVE_V2    status=REGISTERED_LAZY
  - incompatible-v0      range=^0.9.0 mode=INCOMPATIBLE status=REJECTED (INCOMPATIBLE_CORE_API:requires(^0.9.0),core(2.1.0))
  - legacy-serial-v1     range=^1.0.0 mode=V1_SHIM      status=REGISTERED_LAZY
  - oscilloscope-csv     range=^2.0.0 mode=NATIVE_V2    status=REGISTERED_LAZY
  - rogue-fs-exfil       range=^2.0.0 mode=INCOMPATIBLE status=REJECTED (FORBIDDEN_PERMISSION:fs.write)
Loaded into memory at boot: 0/6 (lazy activation!)

=== FLOW B: Lazy Activation on First ESP32 Reading (Overheat Alert) ===
Result: {"ok":true,"pluginId":"esp32-temp","compatMode":"NATIVE_V2","measurement":{"metric":"temperature","value":86.4,"unit":"C","alerts":[{"severity":"CRITICAL","code":"OVERHEAT_TEMP","message":"Device ESP32-LAB-07 in LAB-IOT-204 reached 86.4 C","pluginId":"esp32-temp"}]}}

=== FLOW C: Legacy v1 Plugin Bridged via v1-&gt;v2 Compatibility Shim ===
Result: {"ok":true,"pluginId":"legacy-serial-v1","compatMode":"V1_SHIM","measurement":{"metric":"sample_mass","value":640.5,"unit":"g","alerts":[{"severity":"WARN","code":"LEGACY_V1_WARN","message":"Overload mass 640.5g on SCALE-CHEM-02","pluginId":"legacy-serial-v1"}]}}

=== FLOW D: Frozen DTO Tamper Guard, Fault Isolation &amp; Auto-Quarantine ===
Call #1 (tamper attempt): {"ok":false,"pluginId":"flaky-tamper-plugin","compatMode":"NATIVE_V2","error":"Cannot assign to read only property 'tempC' of object '#&lt;Object&gt;'"}
Original core payload intact? tempC = 92
Call #2 (decoder crash): {"ok":false,"pluginId":"flaky-tamper-plugin","compatMode":"NATIVE_V2","error":"DECODER_CRASH: unexpected null byte in packet"}
Call #3 (after quarantine): {"ok":false,"pluginId":"flaky-tamper-plugin","compatMode":"NATIVE_V2","error":"PLUGIN_QUARANTINED:flaky-tamper-plugin(CONSECUTIVE_FAILURES_2)"}

=== FLOW E: Healthy Plugin Still Works Unaffected After Quarantine ===
Result: {"ok":true,"pluginId":"oscilloscope-csv","compatMode":"NATIVE_V2","measurement":{"metric":"peak_voltage","value":19.8,"unit":"V","alerts":[{"severity":"WARN","code":"VOLTAGE_SPIKE","message":"Waveform spike 19.8 V on RIGOL-DS1054Z-03 (LAB-EE-301)","pluginId":"oscilloscope-csv"}]}}

=== KERNEL AUDIT LOG &amp; FINAL REGISTRY STATE ===
  [plugin:esp32-temp] ESP32 thermal safety decoder ready (threshold &gt;= 75 C)
  [kernel] Lazy-activated "esp32-temp" on event "onProtocol:mqtt-esp32-temp" (NATIVE_V2)
  [DEPRECATION] Plugin "legacy-serial-v1" targets Core API v1; running via v1-&gt;v2 compatibility shim (planned removal in Core 3.0.0).
  [kernel] Lazy-activated "legacy-serial-v1" on event "onProtocol:serial-scale-v1" (V1_SHIM)
  [kernel] Lazy-activated "flaky-tamper-plugin" on event "onProtocol:flaky-sensor" (NATIVE_V2)
  [kernel:fault-guard] Caught failure #1 in "flaky-tamper-plugin": Cannot assign to read only property 'tempC' of object '#&lt;Object&gt;'
  [kernel:fault-guard] Caught failure #2 in "flaky-tamper-plugin": DECODER_CRASH: unexpected null byte in packet
  [kernel:circuit-breaker] Auto-quarantined "flaky-tamper-plugin" after 2 failures
  [plugin:oscilloscope-csv] Oscilloscope CSV waveform parser ready (spike &gt; 15 V)
  [kernel] Lazy-activated "oscilloscope-csv" on event "onProtocol:oscilloscope-csv" (NATIVE_V2)
  [STATE] esp32-temp           status=ACTIVE          activations=1 calls=1
  [STATE] flaky-tamper-plugin  status=QUARANTINED     activations=1 calls=2
  [STATE] incompatible-v0      status=REJECTED        activations=0 calls=0
  [STATE] legacy-serial-v1     status=ACTIVE          activations=1 calls=1
  [STATE] oscilloscope-csv     status=ACTIVE          activations=1 calls=1
  [STATE] rogue-fs-exfil       status=REJECTED        activations=0 calls=0</div>

<p>Đọc kỹ từng dòng kết quả thật ở trên: lúc khởi động (Luồng A), <strong>0 trên 6</strong> plug-in được nạp vào RAM; <code>incompatible-v0</code> và <code>rogue-fs-exfil</code> bị chặn đứng ngay cửa trước khi một dòng mã nào của chúng kịp chạy! Ở Luồng C, <code>legacy-serial-v1</code> vẫn chạy ngon lành qua <code>V1_SHIM</code> kèm dòng log nhắc khai tử ở Core 3.0.0. Ở Luồng D, <code>flaky-tamper-plugin</code> bị tóm ngay khi định sửa <code>tempC</code> trong DTO đóng băng (dữ liệu gốc của Lõi giữ nguyên <code>92</code>), văng tiếp lỗi ở lượt #2, bị tự động cách ly (<code>QUARANTINED</code>), khiến lượt #3 ngắt mạch tức thì — còn Luồng E chứng minh <code>oscilloscope-csv</code> vẫn kích hoạt lười và bắt trúng xung áp <code>19.8 V</code> mà không hề hấn gì!</p>

<h4>Demo 2 — Bộ quét tĩnh kiểm ranh giới Microkernel (bắt Phình lõi &amp; Mì ống plug-in)</h4>
<p>Chốt kiểm lúc chạy mới là một nửa. Cũng như kiểm ranh giới Modular Monolith ở Bài 3.2, ta chạy bộ quét tĩnh xác nhận: (1) <code>kernel/</code> không bao giờ import <code>plugins/</code> hay viết cứng tên plug-in, (2) plug-in này không import plug-in kia, (3) plug-in không chạm vào <code>kernel/internal/*</code>, và (4) mọi manifest khai báo đúng SemVer và quyền hợp lệ:</p>

<pre><code class="language-bash">node chay/swarch-3-3-microkernel/02-plugin-boundary-auditor.ts</code></pre>

<div class="out">[AUDIT plugins/approved] scannedFiles=7 verdict=PASS (0 violations)
[AUDIT plugins/all] scannedFiles=10 verdict=FAIL (1 violation)
  - [FORBIDDEN_PERMISSION] plugins/rogue-fs-exfil/plugin.manifest.json: Undeclared/forbidden capability "fs.write"
[AUDIT bad-plugins] scannedFiles=5 verdict=FAIL (3 violations)
  - [FORBIDDEN_PERMISSION] bad-plugins/coupled-plugin/plugin.manifest.json: Undeclared/forbidden capability "net.egress"
  - [PLUGIN_TO_PLUGIN_COUPLING] bad-plugins/coupled-plugin/index.ts: Plugin "coupled-plugin" directly imports another plugin via "../../plugins/esp32-temp/index.ts"
  - [KERNEL_INTERNAL_LEAK] bad-plugins/coupled-plugin/index.ts: Plugin imports private kernel internal "../../kernel/internal/secret-store.ts" instead of kernel/contract.ts</div>

<h4>Demo 3 — Bộ Fitness Function chạy trong CI bằng <code>node:test</code> (6 cổng kiểm)</h4>
<p>Đóng gói cả kiểm tĩnh lẫn bất biến lúc chạy vào bộ test CI để hễ pull request nào làm bẩn ranh giới Microkernel là build báo đỏ ngay:</p>

<pre><code class="language-bash">node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts</code></pre>

<div class="out">✔ Gate 1: Core kernel stays vendor-agnostic (no imports or hardcoded IDs from plugins) (2.474334ms)
✔ Gate 2: Clean plugins have zero cross-plugin coupling and zero kernel/internal leaks (1.030792ms)
✔ Gate 3: Boundary auditor catches cross-plugin coupling, internal leak, and forbidden permission in bad-plugins (0.459417ms)
✔ Gate 4: SemVer contract gate accepts ^2.0.0, bridges ^1.0.0 via V1_SHIM, and rejects ^0.9.0 (0.542625ms)
✔ Gate 5: Permission gate rejects undeclared capability fs.write at discovery time (0.3485ms)
✔ Gate 6: Frozen DTO tamper guard and fault isolation quarantine misbehaving plugin without hurting healthy ones (1.445042ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 97.459084</div>

<h4>Demo 4 — Microkernel bằng JDK 21 thuần với <code>java.util.ServiceLoader</code> (khám phá SPI + cổng SemVer + cô lập lỗi)</h4>
<p>Bên thế giới Java, cơ chế chuẩn có sẵn <strong>Service Provider Interface (SPI)</strong> cho phép Lõi tự tìm các lớp plug-in khai báo trong tệp <code>META-INF/services/labflow.spi.TelemetryPlugin</code> lúc chạy qua <code>URLClassLoader</code> + <code>ServiceLoader.load(...)</code> mà không cần import lớp cụ thể nào lúc biên dịch. Demo 4 biên dịch thật 3 plug-in bằng <code>javac</code> của JDK 21, khám phá bằng <code>ServiceLoader</code>, loại <code>^0.9.0</code>, chạy ngon <code>esp32-temp-java</code> và cô lập lỗi trong <code>crashing-sensor-java</code>:</p>

<pre><code class="language-bash">java chay/swarch-3-3-microkernel/04-JavaServiceLoaderMicrokernel.java</code></pre>

<div class="out">=== JDK 21 ServiceLoader Microkernel (Core API 2.1.0) ===
  [ACCEPTED]  esp32-temp-java (protocol=mqtt-esp32-temp, range=^2.0.0)
    -&gt; OK: ESP32-LAB-07 -&gt; temperature=86.4 C [ALERT:OVERHEAT_TEMP]
  [REJECTED]  old-uart-v0-java (range=^0.9.0, requires Core ^2.x)
  [ACCEPTED]  crashing-sensor-java (protocol=flaky-sensor, range=^2.0.0)
    -&gt; ISOLATED FAULT in crashing-sensor-java: IllegalStateException: Corrupted binary packet from ESP32-LAB-07
Summary: accepted=2, rejected=1, kernelAlive=true</div>

<h3>6. Đánh đổi của Microkernel và ADR-0021 cho LabFlow AI</h3>
<p>Mọi phong cách kiến trúc đều là đánh đổi — và Richards &amp; Ford nhấn mạnh rằng các phong cách luôn có thể <strong>ghép lai với nhau (hybrid architecture)</strong>. LabFlow AI <em>không hề</em> vứt bỏ Modular Monolith (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">ADR-0020</a>) để biến toàn bộ ứng dụng thành "100% Microkernel". Thay vào đó, LabFlow AI giữ <strong>Modular Monolith</strong> ở tầng trên cho các miền lõi ngang hàng (<code>inventory</code>, <code>lending</code>, <code>penalties</code>, <code>notifications</code>) và nhúng một <strong>Microkernel</strong> <em>vào đúng bên trong</em> miền <code>telemetry-inspection</code> — nơi giao thức cảm biến và luật kiểm định phòng lab thay đổi liên tục!</p>

<table>
<thead>
  <tr>
    <th>Được gì (Điểm mạnh)</th>
    <th>Mất gì (Cái giá phải trả)</th>
    <th>Khi nào NÊN dùng ở LabFlow AI</th>
    <th>Khi nào KHÔNG dùng ở LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Mở rộng không sửa lõi:</strong> Thêm bộ giải mã cảm biến mới mà sửa 0 dòng trong Core.</td>
    <td><strong>Tốn công thiết kế hợp đồng sớm:</strong> Phải chuẩn hoá DTO, manifest và quyền ngay từ đầu.</td>
    <td>Bộ đọc cảm biến IoT (MQTT/CSV/Serial) và luật an toàn riêng từng khoa.</td>
    <td>Đăng nhập, RBAC hay CRUD hồ sơ sinh viên ít đổi (dùng plug-in sẽ thừa).</td>
  </tr>
  <tr>
    <td><strong>Lõi gọn, dễ viết unit test:</strong> Mỗi plug-in tự test độc lập với <code>HostContext</code> giả lập.</td>
    <td><strong>Tiến hoá hợp đồng tốn công:</strong> Breaking change đòi hỏi tăng major, viết cầu nối <code>N-1</code> và đặt lịch khai tử.</td>
    <td>Nhiều giảng viên hoặc nhóm đối tác cần tự mở rộng luật độc lập.</td>
    <td>Các tính năng con cần gọi nhau dày đặc hoặc chung giao dịch ACID (dùng Modular Monolith).</td>
  </tr>
  <tr>
    <td><strong>Vận hành gọn nhẹ (in-process):</strong> Chạy gọn trong 1 container trên VPS 6 GB RAM của LabFlow.</td>
    <td><strong>Trần co giãn (in-process):</strong> Không thể tăng riêng số máy chủ cho một plug-in nặng tải.</td>
    <td>Tải xử lý cảm biến vừa phải, ưu tiên đơn giản và tiết kiệm RAM.</td>
    <td>Một plug-in phân tích tín hiệu quá nặng cần co giãn ngang độc lập.</td>
  </tr>
  <tr>
    <td><strong>Gọi hàm trực tiếp cực nhanh:</strong> Không tốn độ trễ mạng hay tuần tự hoá cho plug-in tin cậy.</td>
    <td><strong>Không phải hộp cát bảo mật (in-process):</strong> Mã ác ý chạy cùng tiến trình vẫn đọc được biến môi trường hoặc treo event loop.</td>
    <td>Plug-in nội bộ / bộ môn đã qua review PR và vượt qua bộ kiểm CI.</td>
    <td>Cho sinh viên ngoài tải mã JS/Java tuỳ ý chạy thẳng trong tiến trình backend chính.</td>
  </tr>
</tbody>
</table>

<p>Ta chốt quyết định kiến trúc lai này thành <strong><code>ADR-0021</code></strong> (nối tiếp ngay sau <code>ADR-0020</code> của Bài 3.2):</p>

<pre><code class="language-text"># ADR-0021: Use Microkernel (Plug-in) Architecture for LabFlow AI IoT Telemetry &amp; Inspection
- Status: Accepted (complements ADR-0020 Modular Monolith as a hybrid inside the telemetry module)
- Date: 2026-12-06
- Deciders: LabFlow AI Architecture Team (SEP490 Capstone)
- Context: LabFlow AI must ingest telemetry and enforce safety/grading checks across diverse
  hardware (ESP32 MQTT, Rigol oscilloscope CSV, legacy chemistry serial scales) and upcoming
  department-specific lab rubrics. Hardcoding vendor branches inside one TelemetryService causes
  frequent core edits, high regression risk, and merge conflicts across students. Meanwhile,
  spinning up a separate microservice per sensor vendor wastes RAM on our single 6 GB VPS.

### Decision Drivers
- Support adding new sensor decoders and lab inspection rules with 0 edits to Core.
- Preserve backward compatibility for older lab plug-ins during semester transitions.
- Prevent one buggy or malformed decoder from corrupting core data or crashing other labs.

### Considered Options
1. In-process Microkernel inside the telemetry module with declarative plugin.manifest.json,
   SemVer Core API v2.1.0 + v1-&gt;v2 compatibility shim, lazy activation, deep-frozen DTOs,
   capability allowlist, and 2-failure auto-quarantine (CHOSEN).
2. Hardcoded if/else switch table inside TelemetryService.
3. Separate Docker microservice per sensor vendor / protocol.

### Decision Outcome
Chosen Option 1. All device decoders and inspection rules live under plugins/&lt;id&gt;/, declare
coreApiRange and minimal permissions in plugin.manifest.json, and depend strictly on
kernel/contract.ts. Core supports current major (v2) natively and N-1 (v1) via adaptV1ToV2
with deprecation logs until Core 3.0.0; older ranges (^0.9.0) and forbidden permissions
(fs.write, net.egress) fail fast at boot.

### Consequences
- Good, because adding a new sensor requires only one isolated plug-in folder, 0 core edits,
  and all 6 CI fitness gates run in ~97 ms (measured on macOS arm64, Node v26.8.1).
- Good, because a crashing or tampering plug-in is isolated and auto-quarantined without
  disrupting healthy lab devices.
- Bad, because in-process execution is NOT a security sandbox for untrusted third-party code:
  all plug-ins must pass PR review and static boundary checks before deployment.
- Revisit trigger: Move plug-in execution out-of-process (Node worker_threads/IPC or isolated
  container/Wasm sandbox) when (a) untrusted external/student-uploaded plug-ins are allowed,
  (b) a CPU-heavy waveform plug-in threatens event-loop p95 latency, or (c) a plug-in requires
  a different runtime (e.g., Python signal processing).

### Confirmation
Verified on every PR via &#96;node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts&#96;
(6/6 gates green) and &#96;java chay/swarch-3-3-microkernel/04-JavaServiceLoaderMicrokernel.java&#96;.</code></pre>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Phát hành gói SDK hợp đồng độc lập (<code>@company/plugin-sdk</code> hoặc artifact Maven):</strong> Các đội làm nền tảng thật không bao giờ bắt tác giả plug-in phải clone cả kho mã Lõi. Họ phát hành riêng một gói hợp đồng siêu nhẹ đánh số SemVer chỉ chứa interface, kiểu DTO và đối tượng giả lập test — giúp đội viết plug-in tự phát triển, kiểm kiểu và đóng phiên bản độc lập.</li>
  <li><strong>Cung cấp bộ kiểm tương thích TCK (Technology Compatibility Kit):</strong> Đội Lõi viết sẵn một bộ test kiểm chuẩn hợp đồng để mọi plug-in chạy ngay trong CI của mình (kiểm schema manifest, không sửa DTO, xử lý lỗi sạch và huỷ kích hoạt gọn) trước khi được đăng lên danh mục nội bộ hay kho ứng dụng.</li>
  <li><strong>Khai tử dựa trên số liệu thay vì đánh úp:</strong> Trước khi xoá cầu nối <code>v1 &rarr; v2</code> ở bản Core 3.0, đội nền tảng đo log xem còn bao nhiêu plug-in đang đi qua <code>V1_SHIM</code>, thông báo trước thời hạn ngừng hỗ trợ cố định và cung cấp hướng dẫn nâng cấp (hoặc công cụ sửa mã tự động) để các đội đối tác không bị vỡ hệ thống bất ngờ.</li>
  <li><strong>Nối mạch sang các bài tiếp theo:</strong> Kế tiếp ở Chương 3, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Bài 3.4</a> học về <strong>Kiến trúc đường ống (Pipeline / Pipes and Filters)</strong> — rất hay đi cặp với Microkernel khi mỗi bộ lọc trên đường ống là một plug-in — và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> tổng hợp toàn Chương 3 thành Mốc dự án 3. Sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a> bạn sẽ chấm sao so sánh Microkernel với các phong cách phân tán; ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-5-1-hexagonal">Bài 5.1</a> bạn gặp lại nguyên lý Đảo ngược phụ thuộc trong Hexagonal (Ports &amp; Adapters); và <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a> mở rộng fitness function sang hiệu năng và bảo mật.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / OJT — "Khi nào nên dùng kiến trúc Microkernel (plug-in) thay vì Modular Monolith thường hay vài câu <code>if/else</code>?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Nếu chỉ có 2–3 biến thể ít đổi do một người giữ thì <code>if/else</code> hoặc mẫu Strategy là đủ. Dùng Modular Monolith cho các miền cốt lõi ngang hàng (kho, mượn trả, phạt). Chỉ chọn Microkernel khi có một lõi xử lý chung ổn định đi kèm nhiều phần mở rộng hay biến đổi và độc lập nhau (giao thức thiết bị, luật thuế/vùng miền, tiêu chí chấm lab, tích hợp đối tác) cần thêm, bật/tắt hoặc đánh phiên bản mà không đụng vào lõi.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao đặt Microkernel bên trong một module của Modular Monolith thường hay hơn biến cả hệ thống thành Microkernel?" &rarr; Vì những miền ổn định như xác thực hay tài khoản sinh viên không hưởng lợi gì từ lớp gián tiếp của plug-in; chỉ áp Microkernel đúng nơi có sự biến thiên cao để tránh phức tạp thừa.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "Microkernel chỉ dùng cho IDE trên máy tính như VS Code hay Eclipse" — thực tế bộ luật nghiệp vụ backend, cổng thanh toán/vận chuyển, runner CI/CD và cổng IoT dùng rất nhiều.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 năm — "Vì sao VS Code chạy extension trong tiến trình Extension Host tách riêng thay vì ngay trong tiến trình giao diện chính, và Eclipse đánh đổi khác ở điểm nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> VS Code đẩy mọi extension sang một tiến trình Node.js Extension Host dùng chung giao tiếp qua IPC/RPC bất đồng bộ và cấm chạm trực tiếp vào DOM — nhờ vậy một extension lỗi hoặc chạy chậm không thể làm đơ thao tác gõ chữ hay đánh sập cửa sổ làm việc (bán kính ảnh hưởng thu về tính năng của extension chứ không phải toàn editor, dù các extension khác cùng host như IntelliSense hay linter vẫn bị đứng). Eclipse chạy các OSGi bundle trong cùng một JVM với <code>ClassLoader</code> riêng, đổi lại tốc độ gọi hàm Java trực tiếp nhanh và can thiệp UI sâu hơn, nhưng bán kính ảnh hưởng lớn hơn khi một bundle rò bộ nhớ hay chặn luồng UI.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao VS Code còn bắt buộc khai báo <code>activationEvents</code> trong <code>package.json</code>?" &rarr; Để bật cơ chế nạp lười: lúc mở IDE chỉ cần đọc các tệp JSON nhẹ trong vài mili-giây thay vì chạy hết 30 extension ngay lập tức làm chậm khởi động và ngốn RAM.</li>
      <li><em>Lỗi hay gặp:</em> Tưởng nhầm Extension Host của VS Code là hộp cát bảo mật tuyệt đối chống mã độc cấp hệ điều hành — tiến trình Node.js Extension Host vẫn mang quyền người dùng hệ điều hành (đó là lý do VS Code có thêm cơ chế Workspace Trust và rà soát Marketplace).</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 năm — "Hợp đồng plug-in của Lõi cần sửa phá vỡ tương thích từ v1 lên v2, nhưng 15 plug-in của đối tác vẫn đang ở v1. Bạn tiến hoá hợp đồng thế nào cho an toàn?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Tăng số phiên bản chính (<code>MAJOR</code>) theo SemVer lên <code>2.0.0</code>, kiểm tra <code>coreApiRange</code> chặt ở sổ đăng ký, và cung cấp lớp chuyển đổi <code>v1 &rarr; v2</code> (compatibility shim) cho đời <code>N-1</code> kèm log cảnh báo khai tử và thống kê mức dùng. Chặn sớm (fail-fast) đời quá cũ <code>N-2</code>, thông báo cửa sổ chuyển đổi rõ ràng cùng bộ kiểm TCK cho đối tác, và chỉ gỡ bỏ shim v1 ở Core <code>3.0.0</code> khi lưu lượng v1 về 0.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Tuyệt đối KHÔNG được đưa thứ gì vào hợp đồng plug-in nếu muốn ít phải tăng phiên bản major?" &rarr; Không bao giờ đưa entity ORM nội bộ, kết nối CSDL thô hay cấu trúc nội bộ có thể sửa đổi của Lõi vào hợp đồng — chỉ truyền DTO hẹp bất biến và các hàm ngữ cảnh kiểm quyền.</li>
      <li><em>Lỗi hay gặp:</em> Sửa thẳng trường trong interface v1 rồi hy vọng đối tác cập nhật cùng ngày deploy, hoặc giữ mãi 5 lớp shim cũ không bao giờ đặt lịch khai tử.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "Khách hàng muốn cho đối tác bên ngoài tự tải lên plug-in JavaScript/Java chạy ngay trong backend SaaS của bạn. Bạn nêu rủi ro gì và thiết kế ranh giới ra sao?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Trước hết phải nói thẳng: <code>try/catch</code> và <code>Object.freeze()</code> trong cùng tiến trình chỉ là <em>cô lập lỗi</em>, KHÔNG phải hộp cát bảo mật — mã không tin cậy chạy chung tiến trình Node/JVM vẫn đọc được biến môi trường, đốt sạch RAM/CPU hoặc treo event loop. Với plug-in bên thứ ba không tin cậy, phải tách ra ngoài tiến trình bằng hộp cát OS/container/WebAssembly (Wasm) (hoặc webhook từ xa có chữ ký, timeout và rate limit), cấp token quyền tối thiểu, giới hạn CPU/RAM/thời gian chạy từng plug-in, kèm tự cách ly và nhật ký kiểm toán.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Đẩy plug-in ra ngoài tiến trình làm thay đổi độ trễ và cách xử lý lỗi thế nào?" &rarr; Mỗi lần gọi thành một chặng IPC/mạng có chi phí tuần tự hoá, quá giờ và lỗi cục bộ — nên phải thiết kế hợp đồng thô (ít lượt gọi qua lại) và luỹ đẳng (<em>idempotent</em>) thay vì gọi lặt vặt từng dòng dữ liệu.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất dùng <code>vm.runInNewContext</code> của Node.js làm hộp cát bảo mật — chính tài liệu chính thức của Node.js cảnh báo rõ <code>node:vm</code> <strong>không phải</strong> cơ chế bảo mật và cấm dùng để chạy mã không tin cậy!</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-3-3-microkernel/01-microkernel-runtime.ts</code> và lần theo đủ năm luồng: xác nhận <code>0/6</code> plug-in được nạp lúc boot, <code>incompatible-v0</code> và <code>rogue-fs-exfil</code> bị <code>REJECTED</code>, <code>legacy-serial-v1</code> chạy qua <code>V1_SHIM</code>, <code>flaky-tamper-plugin</code> bị chuyển sang <code>QUARANTINED</code> trong khi <code>tempC = 92</code> vẫn nguyên vẹn, còn <code>oscilloscope-csv</code> vẫn chạy bình thường ngay sau đó.</li>
  <li>Chạy <code>node chay/swarch-3-3-microkernel/02-plugin-boundary-auditor.ts</code> và đối chiếu kết quả của <code>plugins/approved</code> (<code>0 violations</code>) với <code>bad-plugins</code> (<code>3 violations</code>).</li>
  <li>Tạo thêm một thư mục plug-in v2 hoàn toàn mới <code>chay/swarch-3-3-microkernel/plugins/lab-humidity-v2/</code> gồm <code>plugin.manifest.json</code> (<code>coreApiRange: "^2.0.0"</code>, <code>protocol: "mqtt-humidity"</code>, <code>permissions: ["telemetry:read", "alert:emit"]</code>) và <code>index.ts</code> cài đặt <code>TelemetryPluginV2</code> — <strong>mà không sửa một dòng nào trong <code>kernel/core.ts</code></strong>! Sau đó cố tình phá ranh giới Microkernel bằng cách thêm dòng <code>import { KERNEL_INTERNAL_CONFIG } from '../../kernel/internal/secret-store.ts';</code> vào plug-in mới của bạn rồi chạy <code>node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts</code> để xem Gate 2 báo ĐỎ ngay lập tức.</li>
  <li>Xoá dòng import trái phép đó (hoặc dọn thư mục plug-in thử nghiệm của bạn), rồi chạy lại cả <code>node --test chay/swarch-3-3-microkernel/03-microkernel-fitness.test.ts</code> lẫn <code>java chay/swarch-3-3-microkernel/04-JavaServiceLoaderMicrokernel.java</code> (bằng JDK 21 trên máy bạn).</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn thấy tận mắt Gate 2 báo ĐỎ khi chọc vào <code>kernel/internal/secret-store.ts</code>, sửa lại cho <code>03-microkernel-fitness.test.ts</code> xanh trọn <code>6/6</code> (<code>fail 0</code>), và xác nhận Demo 4 in đúng <code>Summary: accepted=2, rejected=1, kernelAlive=true</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Microkernel / Plug-in Architecture (Kiến trúc vi nhân / phần mở rộng)</span><span class="v">Phong cách kiến trúc tách một Hệ lõi nhỏ, ổn định khỏi các Plug-in chuyên biệt độc lập gắn kết qua một bản hợp đồng đánh phiên bản.</span></div>
  <div class="kv"><span class="k">Plug-in Registry (Sổ đăng ký plug-in)</span><span class="v">Thành phần trong Lõi phụ trách quét manifest, kiểm tra dải SemVer và quyền hạn, ánh xạ sự kiện tới plug-in và quản lý vòng đời.</span></div>
  <div class="kv"><span class="k">Plug-in Contract / SDK / SPI (Hợp đồng plug-in)</span><span class="v">Tập hợp hẹp, có phiên bản gồm interface, DTO bất biến và các hàm ngữ cảnh kiểm quyền làm cầu giao tiếp duy nhất giữa Lõi và Plug-in.</span></div>
  <div class="kv"><span class="k">Lazy Activation (Kích hoạt lười)</span><span class="v">Trì hoãn việc nạp động và khởi tạo mã plug-in cho tới khi sự kiện kích hoạt khớp (vd <code>onProtocol:...</code> hay <code>onLanguage:...</code>) thật sự xảy ra.</span></div>
  <div class="kv"><span class="k">Compatibility Shim (Cầu nối tương thích ngược v1 &rarr; v2)</span><span class="v">Lớp chuyển đổi mỏng trong Lõi giúp plug-in đời cũ <code>N-1</code> tiếp tục chạy trên hợp đồng major mới trong suốt thời gian chờ nâng cấp.</span></div>
  <div class="kv"><span class="k">Fault Isolation &amp; Auto-Quarantine (Cô lập lỗi &amp; Tự cách ly)</span><span class="v">Bọc lời gọi plug-in để bắt ngoại lệ, chống sửa dữ liệu và tự động vô hiệu hoá plug-in hỏng liên tiếp để các plug-in khoẻ không bị ảnh hưởng.</span></div>
  <div class="kv"><span class="k">Service Provider Interface (SPI / <code>ServiceLoader</code>)</span><span class="v">Cơ chế khám phá plug-in có sẵn của Java, tự động nạp các lớp cài đặt interface khai báo trong <code>META-INF/services/&lt;interface&gt;</code> lúc chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Giữ Lõi thật gọn và không biết tên hãng:</strong> Microkernel chỉ đặt luồng xử lý chung, vòng đời và bất biến an toàn vào Lõi; mọi bộ giải mã thiết bị, luật chấm hay tích hợp hay thay đổi đều đẩy ra plug-in độc lập.</li>
  <li><strong>Học từ VS Code, Eclipse và trình duyệt:</strong> Hồ sơ khai báo rõ ràng, nạp lười theo <code>activationEvents</code> và ranh giới cô lập có chủ đích (như tiến trình Extension Host tách riêng của VS Code) quyết định hệ sinh thái có nhanh và bền hay không.</li>
  <li><strong>Coi Hợp đồng plug-in là một API công khai đánh phiên bản:</strong> Dùng SemVer (<code>coreApiRange</code>), chỉ truyền DTO đóng băng sâu và <code>HostContext</code> kiểm quyền (không bao giờ lộ kết nối DB hay ruột Lõi), bắc cầu <code>N-1</code> kèm cảnh báo khai tử và chặn sớm <code>N-2</code>.</li>
  <li><strong>Phân biệt rõ cô lập lỗi với hộp cát bảo mật:</strong> <code>try/catch</code>, <code>deepFreeze()</code> và tự cách ly chỉ bảo vệ trước lỗi của plug-in nội bộ tin cậy; mã bên thứ ba không tin cậy bắt buộc chạy ngoài tiến trình trong hộp cát OS/container/Wasm.</li>
  <li><strong>Khoá chặt tường Microkernel bằng CI trên cả hai ngăn xếp:</strong> Chạy bộ fitness function kiểm tĩnh và kiểm hành vi (Demo 2 &amp; Demo 3 trên Node.js/TypeScript; <code>ServiceLoader</code> + SemVer + ArchUnit bên Java/Spring Boot) để chặn ngay Phình lõi và Mì ống plug-in.</li>
  <li><strong>Ghép phong cách thực dụng (<code>ADR-0021</code>):</strong> LabFlow AI giữ Modular Monolith cho các miền lõi (<code>ADR-0020</code>) và chỉ nhúng Microkernel vào mảng thu nhận cảm biến IoT &amp; kiểm định — đúng nơi khả năng mở rộng tạo giá trị thật.</li>
</ul>

<a class="link-card" href="https://code.visualstudio.com/api" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">VS Code Extension API — Tài liệu chính thức</span><span class="lc-sub">Tài liệu gốc về điểm mở rộng (contribution points), <code>activationEvents</code>, hợp đồng SemVer <code>engines.vscode</code> và kiến trúc Extension Host tách tiến trình.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tiện ích mở rộng trình duyệt (WebExtensions)</span><span class="lc-sub">Hướng dẫn chính thức về <code>manifest.json</code> (MV2/MV3), cấp quyền tối thiểu <code>permissions</code>, ngữ cảnh thực thi cô lập và nền hướng sự kiện (service worker ở Chrome MV3, event page ở Firefox).</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mh6f-8j2x-4483" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Security Advisory GHSA-mh6f-8j2x-4483 — Sự cố event-stream / flatmap-stream (2018)</span><span class="lc-sub">Cảnh báo bảo mật chính thức ghi nhận vụ tấn công chuỗi cung ứng npm năm 2018 — bài học trực tiếp cho allowlist quyền, review cập nhật và ghim phiên bản trong hệ sinh thái plug-in.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Đặc tả Semantic Versioning 2.0.0</span><span class="lc-sub">Bộ quy tắc chuẩn cho đánh phiên bản <code>MAJOR.MINOR.PATCH</code> dùng để kiểm tương thích hợp đồng plug-in và quản lý breaking change an toàn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Danh mục mẫu kiến trúc</span><span class="lc-sub">Tài liệu tham khảo chính thức về cầu dao (circuit breaker), vách ngăn cô lập lỗi (bulkhead) và các đánh đổi kiến trúc ứng dụng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tham khảo chính thức về <code>import()</code> động ESM, <code>worker_threads</code>, <code>node:test</code> và cảnh báo vì sao <code>node:vm</code> không phải hộp cát bảo mật.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Pipeline (pipes and filters) architecture|||3.4 — Kiến trúc đường ống (pipes and filters)",
      slug: "swarch-3-4-pipeline",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế kiến trúc đường ống (pipes and filters) gồm 4 vai trò bộ lọc độc lập, ống một chiều có backpressure và DLQ; phân tích bài toán ETL, xử lý ảnh/media và dữ liệu cảm biến LabFlow AI; đối diện giới hạn khi cần trạng thái (rò RAM, dữ liệu đến trễ, watermark) kèm demo chạy thật Node.js/TypeScript, JDK 21, 6 cổng CI và ADR-0022.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Monolithic Architecture Styles</span>
<h2>Pipeline (pipes and filters) architecture: compose independent stages — and know where state breaks the pipe</h2>
<p class="lead">In <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Lesson 3.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Lesson 3.3</a>, you organized a monolith into layers, domain modules, and a plug-in kernel. Now finish Chapter 3 with the fourth classic monolithic style: <strong>Pipeline (Pipes and Filters) Architecture</strong>. Whenever data flows through a sequence of discrete transformations — ETL batches, image/media transcoding, compiler passes, or LabFlow AI’s IoT sensor telemetry — connecting small, independent, stateless filters through unidirectional pipes unlocks clean reuse and bounded memory via backpressure. In this lesson, you dissect the four canonical filter roles, see how real ETL, media, and LabFlow sensor pipelines work, confront the exact limits where stateful operations break naive pipes, run live demos in <strong>Node.js/TypeScript</strong> and <strong>JDK 21</strong>, and lock <code>ADR-0022</code> for LabFlow AI.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Architecture Styles</a> (one-row overview of Pipe-and-Filter), <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Linux &amp; Bash 3.1 — Standard Streams &amp; Redirection</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 — Streams (348 MB file experiment)</a>, <a href="/courses/media-processing/learn?lessonSlug=mp-0-0-start-here-2">Media Processing — Pipeline Model</a> / <a href="/courses/media-processing/learn?lessonSlug=mp-1-1-pipeline">1.1 Lazy Pipelines</a> / <a href="/courses/media-processing/learn?lessonSlug=mp-4-1-pipes">4.1 Streaming via Pipes</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Java Core 6.2 — Stream Internals</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1 — Stream API</a>, and <a href="/courses/mongodb/learn?lessonSlug=mgo-5-1-pipeline-co-ban">MongoDB 5.1 — Aggregation Pipeline</a>: how individual tools implement streams, pipes, and chained operators. We will not repeat shell redirection syntax or Node stream basics here — instead, you step up to the <strong>architectural level</strong>: designing independent filter boundaries, Dead-Letter Queues for poison packets, bounded backpressure, stateful window/watermark limits, transport-cost trade-offs, automated CI fitness gates, and <code>ADR-0022</code> on LabFlow AI’s sensor telemetry pipeline.</p></div>

<h3>1. Independent filters and unidirectional pipes: anatomy of Pipeline architecture</h3>
<p>Picture an <strong>automated car-wash assembly line</strong> (or a municipal water filtration plant). A car enters one end and moves forward on a single-direction conveyor belt through discrete stations: <em>Pre-rinse &rarr; Foam Soap &rarr; Soft Brush &rarr; High-Pressure Rinse &rarr; Air Dry</em>. Each station does <strong>one narrow job</strong>, never reaches backward to alter the previous station’s equipment, and knows nothing about who stands two stations ahead. Tomorrow you can drop in a <em>Ceramic Wax</em> station between Rinse and Dry, or reuse the exact same <em>High-Pressure Rinse</em> module on a truck wash line — without rewriting the other stations.</p>

<p>That exact idea entered software engineering in the 1970s through <strong>Unix pipes</strong> (<code>cat access.log | grep 500 | sort | uniq -c</code>), was formalized in software architecture literature by Shaw &amp; Garlan (1996), and is cataloged as one of the core monolithic styles by Richards &amp; Ford (<em>Fundamentals of Software Architecture</em>, 2020). A Pipeline architecture consists of just two building blocks:</p>
<ul>
  <li><strong>Pipes (Unidirectional Data Channels):</strong> Point-to-point conduits connecting the output of one filter to the input of the next. Pipes carry typed payloads in one direction only — never circular feedback loops — and ideally enforce <strong>backpressure</strong> (slowing the upstream producer when a downstream filter is busy so RAM stays bounded).</li>
  <li><strong>Filters (Self-Contained, Independent Processors):</strong> Small components that perform a single task on each incoming record and emit a new immutable result. Filters should be <strong>stateless</strong> whenever possible, must never import or call another filter directly, and share zero global mutable state.</li>
</ul>

<p>Richards &amp; Ford classify every filter in a pipeline into four canonical roles:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Producer</span><span class="lz-t">Start of the pipe</span><span class="lz-d">Outbound-only stage that emits raw items into the first pipe (e.g., LabFlow IoT telemetry stream, CSV file reader, HTTP upload chunk stream).</span></div>
  <div class="lz-step"><span class="lz-k">2. Tester</span><span class="lz-t">Validate or filter</span><span class="lz-d">Tests each item against a rule; passes valid/matching items forward and drops or diverts invalid/poison frames to a Dead-Letter Queue (DLQ).</span></div>
  <div class="lz-step"><span class="lz-k">3. Transformer</span><span class="lz-t">Convert or enrich</span><span class="lz-d">Purely converts input shape or units into a new immutable output (e.g., Fahrenheit/Kelvin &rarr; Celsius + per-device calibration offset, resize image to WebP).</span></div>
  <div class="lz-step"><span class="lz-k">4. Consumer</span><span class="lz-t">End of the pipe</span><span class="lz-d">Inbound-only terminal sink that persists clean records to SQLite/PostgreSQL, exports a CSV report, or dispatches safety alerts.</span></div>
</div>

<p><strong>What is a Dead-Letter Queue (DLQ)?</strong> A DLQ is a dedicated side channel (a table, queue, or log) that quarantines rejected records alongside their failure reason so the main pipe keeps running — for example, when a broken thermistor reports <code>-999 C</code>, the Tester diverts that single packet into the DLQ instead of throwing an error that stops safety alerts for every other lab room.</p>

<p>You have now met all four classic <strong>monolithic architecture styles</strong> in Chapter 3. Comparing them side by side makes it obvious why no single style fits every part of LabFlow AI:</p>

<table>
<thead>
  <tr>
    <th>Dimension</th>
    <th>Layered (3.1)</th>
    <th>Modular Monolith (3.2)</th>
    <th>Microkernel / Plug-in (3.3)</th>
    <th>Pipeline / Pipes &amp; Filters (3.4)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Primary division</strong></td>
    <td>Horizontal technical tiers (web &rarr; business &rarr; DB)</td>
    <td>Peer business domains (<code>inventory</code>, <code>lending</code>, <code>penalties</code>)</td>
    <td>Tiny stable Core + volatile Plug-ins</td>
    <td>Sequential, single-purpose Filters joined by unidirectional Pipes</td>
  </tr>
  <tr>
    <td><strong>Interaction shape</strong></td>
    <td>Synchronous request/response top-down</td>
    <td>Public API + in-process domain events</td>
    <td>Core routes trigger &rarr; matching plug-in</td>
    <td>One-way data flow (Producer &rarr; Filters &rarr; Consumer)</td>
  </tr>
  <tr>
    <td><strong>How you extend it</strong></td>
    <td>Touch 3–4 layers for a new feature</td>
    <td>Add/edit owning domain module</td>
    <td>Drop in a new plug-in conforming to contract</td>
    <td>Insert, reorder, or reuse a filter stage in new pipelines</td>
  </tr>
  <tr>
    <td><strong>State handling</strong></td>
    <td>Shared relational DB across layers</td>
    <td>Each module owns its own tables/schema</td>
    <td>Core owns state; plug-ins stay stateless/scoped</td>
    <td><strong>Best stateless</strong>; stateful windows/joins require explicit bounds</td>
  </tr>
  <tr>
    <td><strong>Sweet spot in LabFlow AI</strong></td>
    <td>Simple CRUD admin screens</td>
    <td>Core domains (lending, booking, penalties)</td>
    <td>Vendor-specific IoT decoders &amp; faculty rubrics</td>
    <td>Telemetry cleaning, calibration, anomaly filtering &amp; nightly ETL</td>
  </tr>
</tbody>
</table>

<p><strong>What if… LabFlow AI’s Chemistry department needs a brand-new Kelvin-to-Celsius calibration step AND the Dean’s office asks for a nightly CSV telemetry export?</strong> In a tangled monolithic service where validation, math, SQL inserts, and alert emails sit inside one 400-line <code>processPacket()</code> function, reusing just "validate + calibrate" for the CSV export forces copy-pasting business logic (and duplicating bugs). With independent filters, you write <code>createSanitizeAndValidateFilter</code> and <code>createCalibrationTransformer</code> <em>once</em>, wire them into the real-time alert pipeline (Demo 1 Flow A), and wire the <strong>exact same two filters</strong> with zero edits into the nightly CSV ETL pipeline (Demo 1 Flow B)!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Filter-to-filter coupling and in-place payload mutation.</strong> The moment Filter B directly imports Filter A’s internals, or Filter A mutates <code>packet.rawValue = ...</code> in place on a shared object reference, your pipeline loses its superpower. Reordering stages silently produces wrong answers, running two sibling consumers (e.g., an archive tap and an alert tester) corrupts each other’s data, and unit-testing a single stage becomes impossible. Keep every filter depending <em>only</em> on immutable pipe DTOs (<code>Object.freeze(...)</code> in TypeScript or <code>record</code> in Java 21) and guard this rule automatically in CI (Demo 2 &amp; Demo 3).</p></div>

<h3>2. Three real-world domains: ETL, image/media processing, and LabFlow AI sensor telemetry</h3>
<p>Before assuming Pipeline is an academic curiosity, look at where production engineering teams rely on Pipes and Filters every single day — three domains that map directly onto your coursework and projects:</p>

<table>
<thead>
  <tr>
    <th>Real-world domain</th>
    <th>Producer</th>
    <th>Typical Filter stages (Tester / Transformer)</th>
    <th>Consumer</th>
    <th>Key architectural concern</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>ETL / Batch Data</strong><br><em>(Extract–Transform–Load; will be covered in depth in the upcoming <a href="/courses/data-engineering/learn?lessonSlug=dataeng-3-1-etl-elt">Data Engineering 3.1 — ETL &amp; ELT</a>)</em></td>
    <td>CSV/JSON exports, operational DB snapshots, webhook logs</td>
    <td>Schema Validator (DLQ) &rarr; Deduplicator &rarr; Currency/Unit Normalizer &rarr; PII Redactor</td>
    <td>Analytics warehouse, SQLite/PostgreSQL summary tables, nightly CSV report</td>
    <td>Idempotent reruns, poison-row isolation, chunk checkpointing on failure</td>
  </tr>
  <tr>
    <td><strong>Image &amp; Media Processing</strong><br><em>(see <a href="/courses/media-processing/learn?lessonSlug=mp-1-1-pipeline">Media Processing 1.1</a> &amp; <a href="/courses/media-processing/learn?lessonSlug=mp-4-1-pipes">4.1</a>)</em></td>
    <td>User upload byte stream (JPEG/PNG/MP4)</td>
    <td>Magic-Byte Type Checker &rarr; EXIF Stripper &rarr; Resize/Crop Transformer &rarr; WebP/H.264 Encoder</td>
    <td>Cloudflare R2 / S3 object upload + metadata DB row</td>
    <td>Streaming through pipes (no huge temp files), strict backpressure, CPU &amp; decompression-bomb caps</td>
  </tr>
  <tr>
    <td><strong>LabFlow AI IoT Sensor Telemetry</strong><br><em>(downstream of Lesson 3.3 Microkernel)</em></td>
    <td>Normalized packets emitted by 3.3 Microkernel device decoders</td>
    <td>Physical-Range Security Tester (DLQ) &rarr; Unit &amp; Offset Calibration Transformer &rarr; Archive Tap &rarr; Thermal Anomaly Tester</td>
    <td>SQLite/PostgreSQL time-series archive + Lab Safety Alert dispatch</td>
    <td>Handling broken sensors (<code>-999 C</code>), spoofed spikes, late Wi-Fi frames, bounded RAM on a 6 GB VPS</td>
  </tr>
</tbody>
</table>

<p>Notice how beautifully <strong>Microkernel (Lesson 3.3)</strong> and <strong>Pipeline (Lesson 3.4)</strong> compose as a hybrid inside LabFlow AI without a single microservice network hop:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Microkernel Protocol Decoder (from Lesson 3.3)</div><div class="lz-nsub">Plug-ins decode vendor-specific ESP32 MQTT, Rigol CSV, or serial payloads into one standardized <code>RawSensorPacket</code> stream.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1 (Tester): Sanitize, Physical-Range Check &amp; DLQ</div><div class="lz-nsub">Rejects missing <code>deviceId</code>, broken thermistor readings (<code>-999 C</code>), and spoofed spikes (<code>9999 C</code>) to a Dead-Letter Queue; strips unknown extra keys via allowlisted immutable DTOs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2 (Transformer): Unit Normalization &amp; Calibration</div><div class="lz-nsub">Purely converts <code>F</code>/<code>K</code> &rarr; <code>C</code> and applies each device’s lab calibration offset without mutating upstream data.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage 3 (Archive Tap) &amp; Stage 4 (Anomaly Tester)</div><div class="lz-nsub">Persists every clean calibrated reading to <code>node:sqlite</code> (raw replayable archive) while forwarding the stream to the thermal threshold filter (<code>&gt;= 70 C WARN</code>, <code>&gt;= 90 C CRITICAL</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Stage 5 (Consumer) — or Zero-Edit ETL Reuse</div><div class="lz-nsub">Dispatches live safety alerts in Flow A — or unplugs Stages 3–5 and attaches a CSV Exporter to Stages 1–2 with 0 edits in Flow B.</div></div></div>
</div>

<div class="note-ct"><strong>Real-world proof from <code>cuongthai.com</code> &amp; Amazon Prime Video (2023):</strong>
<ul>
  <li><strong>On <code>cuongthai.com</code>:</strong> (1) Because none of the LLM gateway models read raw PDF binaries, the backend runs a small extraction pipeline — extract plain text from the uploaded PDF first, then pass the text downstream to the LLM prompt stage (trading layout/images for reliable text reading). (2) Because Cloudflare terminates HTTP requests running longer than ~100–125 seconds (HTTP 524), slow AI or media pipelines cannot block a single request-response cycle; they must stream chunks or run in background jobs. (3) Because <code>cuongthai.com</code> runs on a single 6 GB RAM VPS while storing media on Cloudflare R2, media pipelines must stream through bounded buffers instead of loading multi-hundred-MB files into Node heap memory.</li>
  <li><strong>Industry case study — Amazon Prime Video Audio/Video Monitoring Service (official Prime Video Tech blog, 2023):</strong> Prime Video’s stream-quality monitor is a classic media-analysis <strong>pipeline</strong> (media conversion &rarr; parallel defect detectors &rarr; result aggregator). In its initial distributed design, each filter stage ran as a separate serverless/microservice step writing intermediate video frames to Amazon S3 and coordinated by AWS Step Functions — causing heavy S3 I/O and state-transition bottlenecks at scale. By consolidating those pipeline stages into a single deployable process where frames flowed through in-memory pipes instead of S3 hops, the Prime Video engineering team reported reducing infrastructure costs by over 90% for that specific monitoring workflow (not a blanket claim that monoliths always beat microservices, but a textbook lesson that <strong>pipe transport overhead</strong> between filters can dominate your bill!).</li>
</ul></div>

<div class="callout danger"><p><strong>Attacker / Security perspective — Three ways attackers and broken hardware break naive pipelines:</strong></p>
<ul>
  <li><strong>1. Poison-packet Denial of Service (DoS):</strong> One malformed sensor packet (empty <code>deviceId</code>, <code>NaN</code>, or <code>9999 C</code>) causes an uncaught exception in a Transformer, crashing the consumer loop so healthy alerts from every other lab room stop arriving. <em>Defense:</em> Put a fail-safe <strong>Tester + Dead-Letter Queue (DLQ)</strong> at Stage 1 so poison packets are quarantined cleanly while valid frames keep flowing (verified in Demo 1 &amp; Demo 3 Gate 3).</li>
  <li><strong>2. Extra-key smuggling (mass assignment) &amp; decompression bombs:</strong> Forwarding raw untrusted JSON objects via object spread (<code>{ ...rawInput }</code>) does not pollute <code>Object.prototype</code> (spread creates own properties; prototype pollution is a separate vulnerability caused by unsafe recursive merge/assign on keys like <code>__proto__</code>), yet it still smuggles unexpected fields into downstream stages, logs, or DB updates. Likewise, unbounded compressed uploads (a tiny 100 KB gzip/PNG bomb expanding to gigabytes) can trigger an OS OOM kill (<code>Exited 137</code>). <em>Defense:</em> Reconstruct an explicit <strong>allowlisted immutable DTO</strong> at Stage 1 (stripping unknown fields like <code>extra</code>), enforce strict input byte/dimension limits, and enforce stream <strong>backpressure</strong> (<code>highWaterMark</code>).</li>
  <li><strong>3. Sensitive data leakage in intermediate pipes &amp; DLQ logs:</strong> Dumping full raw payloads (containing auth tokens or student PII) onto disk temp files or raw DLQ tables leaks secrets. <em>Defense:</em> Stream through in-memory pipes rather than world-readable temp files whenever possible, and store only redacted diagnostic snapshots in the DLQ.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Chaining Node.js <code>.pipe()</code> without error cleanup, or buffering the entire dataset in an Array!</strong> Two classic Node.js pipeline bugs destroy production servers: (1) reading a 500 MB CSV or 100,000 sensor rows via <code>const all = await loadAll()</code> and running <code>.filter().map()</code> loads the entire dataset into heap RAM at once; (2) chaining legacy <code>source.pipe(stage1).pipe(sink)</code> does <strong>not</strong> automatically propagate errors or destroy upstream streams when <code>sink</code> fails, silently leaking memory and file descriptors. Always compose Node.js streams with <code>stream/promises</code> <code>pipeline(source, stage1, sink)</code> (Demo 1 Flow C) — it automatically enforces <code>highWaterMark</code> backpressure AND tears down every stage cleanly on any error.</p></div>

<h3>3. Where Pipeline hits its limits: stateful processing, late events, and interactive ACID workflows</h3>
<p>Pipes and Filters feels effortless as long as each item can be judged on its own — like an <strong>airport X-ray belt</strong> inspecting one suitcase at a time. Now imagine asking the X-ray operator to <em>"remember every suitcase that passed over the last 30 days and flag if two passengers on different flights carried matching halves of a forbidden device."</em> Suddenly the conveyor belt grinds to a halt! The operator needs a giant memory notebook, a clock, and a policy for suitcases that arrive on delayed connecting flights.</p>

<p>In software architecture, <strong>state</strong> is the single biggest boundary of the Pipeline style. As soon as a filter must remember previous records, correlate across streams, or coordinate interactive rollbacks, you climb an escalating ladder of complexity:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1: Stateless<br>(Pipeline Sweet Spot)</span><span class="lz-v">Per-record validation, schema normalization, unit conversion, PII masking, threshold filtering, image resize. Zero cross-record memory; trivial to test, parallelize, and restart.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2: Bounded Local State<br>(Manageable with Caps)</span><span class="lz-v">Short sliding/tumbling windows (e.g., 60-second average per sensor) or recent-key deduplication. Works in a pipeline ONLY when you enforce strict <code>maxEntries</code> memory caps, event-time <strong>watermarks</strong>, and a <strong>late-event side output</strong> (Demo 2).</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3: Durable External State<br>(Checkpointed / Stream Engine)</span><span class="lz-v">Multi-hour joins, exactly-once financial ETL, or restartable multi-million-row batch jobs. Offload state to SQLite/PostgreSQL/Redis checkpoints, Spring Batch <code>JobRepository</code>, or a distributed stream engine (upcoming <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Kafka 8.1 — Kafka Streams</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Level 4: Interactive ACID<br>(WRONG Style for Pipeline!)</span><span class="lz-v">Bidirectional user workflows like LabFlow’s <em>"Check safety cert + verify room free + reserve slot + deduct quota + return Booking ID now"</em>. Do NOT force this into a unidirectional pipe — keep it in your <strong>Modular Monolith (3.2)</strong> / <strong>Hexagonal core (5.1)</strong>!</span></div>
</div>

<p><strong>Two terms in Level 2 explained right away:</strong> <strong>Event time</strong> is the timestamp when a sensor actually measured a reading (e.g., <code>10:00:25</code>), as opposed to <em>processing time</em> when the server received it after a Wi-Fi drop (e.g., <code>10:01:10</code>). A <strong>watermark</strong> (e.g., <code>watermark = maxEventTime - 30s</code>) is a moving clock that decides <em>when to close a time window</em>: a packet is accepted as long as the window containing it is still open (<code>windowEnd &gt; watermark</code>), and is treated as late only once its window has closed (<code>windowEnd &le; watermark</code>). Notice how that works across the six sensor packets <code>E-01</code>…<code>E-06</code> in Demo 2 (60-second window <code>[10:00, 10:01)</code>, <code>windowEnd = 10:01:00</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">E-01 · 10:00:05</span><span class="lz-t">wm 09:59:35 &rarr; Open</span><span class="lz-d"><code>10:01:00 &gt; 09:59:35</code> &rarr; accepted into <code>[10:00, 10:01)</code> (<code>40 C</code>).</span></div>
  <div class="lz-step"><span class="lz-k">E-02 · 10:00:20</span><span class="lz-t">wm 09:59:50 &rarr; Open</span><span class="lz-d"><code>10:01:00 &gt; 09:59:50</code> &rarr; accepted into <code>[10:00, 10:01)</code> (<code>44 C</code>).</span></div>
  <div class="lz-step"><span class="lz-k">E-03 · 10:01:10</span><span class="lz-t">wm 10:00:40 &rarr; Still open</span><span class="lz-d">Opens <code>[10:01, 10:02)</code>; advances <code>wm = 10:00:40 &lt; 10:01:00</code>, so <code>[10:00, 10:01)</code> stays open.</span></div>
  <div class="lz-step"><span class="lz-k">E-04 · 10:00:25</span><span class="lz-t">wm 10:00:40 &rarr; Accepted</span><span class="lz-d">45s behind <code>E-03</code> (&gt; 30s), yet accepted because <code>windowEnd 10:01:00 &gt; 10:00:40</code>!</span></div>
  <div class="lz-step"><span class="lz-k">E-05 · 10:01:35</span><span class="lz-t">wm 10:01:05 &rarr; Closes</span><span class="lz-d"><code>wm = 10:01:05 &ge; 10:01:00</code> &rarr; closes &amp; emits <code>[10:00, 10:01)</code> (<code>avg=44C</code>).</span></div>
  <div class="lz-step"><span class="lz-k">E-06 · 10:00:12</span><span class="lz-t">wm 10:01:05 &rarr; Late</span><span class="lz-d"><code>windowEnd 10:01:00 &le; 10:01:05</code> (closed) &rarr; diverted to <code>lateSideOutput</code>.</span></div>
</div>

<p>Look closely at the four concrete ways stateful requirements break naive pipelines (every one of the first two is proved with live numbers in Demo 2):</p>
<ol>
  <li><strong>Unbounded in-memory state &rarr; guaranteed OOM crash:</strong> A developer adds a quick <code>const seen = new Set()</code> inside a deduplication filter. It passes unit tests on 10 rows. In production, after 2,000 distinct packets (Demo 2 Experiment 1), <code>seen</code> holds all 1,600 unique keys — and after 3 months of continuous IoT traffic, it consumes all 6 GB of VPS RAM and crashes with OOM <code>Exited 137</code>. Fix: cap state explicitly (<code>BoundedDedupeFilter(maxEntries)</code> with TTL/FIFO/LRU eviction) or back it with an indexed DB/Redis key with TTL.</li>
  <li><strong>Out-of-order &amp; late-arriving events corrupt time windows:</strong> In real IoT labs, an ESP32 temporarily loses Wi-Fi and flushes buffered packets 45 seconds or 10 minutes late. A purely stateless filter cannot compute a 1-minute rolling average at all; a naive wall-clock window assigns a <code>10:00:25</code> reading into the wrong <code>10:01</code> bucket! Production pipelines bucket by <strong>event time</strong> and advance a <strong>watermark</strong> (<code>maxEventTime - 30s</code>) strictly to decide <em>when each window closes</em>: any packet whose window is still open (<code>windowEnd &gt; watermark</code>) is accepted — even <code>E-04</code>, which arrived 45s behind <code>E-03</code> — while any packet arriving once <code>windowEnd &le; watermark</code> (<code>E-06</code>) is diverted to a <strong>late-event side output</strong> so already-published averages are never silently corrupted.</li>
  <li><strong>Cross-record lookups (N+1 DB trap inside a filter):</strong> Calling <code>await prisma.device.findUnique(...)</code> inside a per-record filter on 10,000 packets/minute turns an in-memory pipeline into a database hammer. Fix: preload small reference maps (like LabFlow’s calibration offsets), micro-batch lookups, or push enrichment into a dedicated cached stage.</li>
  <li><strong>No native bidirectional error/rollback protocol:</strong> Pipes flow forward; when Stage 4 fails in an interactive booking flow, there is no automatic ACID rollback across Stages 1–3. Use Pipes and Filters for data-processing flows, not interactive CRUD transactions!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming an in-memory stateful window survives restarts.</strong> Even a bounded <code>WatermarkedTumblingWindow</code> in Node.js RAM loses open buckets if the Docker container restarts mid-minute during a deploy. That is why Demo 1 places an <strong>Archive Tap</strong> (writing raw calibrated readings to SQLite/PostgreSQL) <em>before</em> downstream stateful aggregations: if a crash wipes RAM, you can replay the archived window cleanly instead of losing lab safety history.</p></div>

<h3>4. On the Spring Boot &amp; Java side: from JDK 21 Streams to Spring Batch and Spring Integration</h3>
<p>Across the Java / Spring Boot ecosystem, the Pipes-and-Filters style appears at three distinct scales — from lightweight in-memory streams to enterprise checkpointed ETL pipelines:</p>

<table>
<thead>
  <tr>
    <th>Pipeline mechanism</th>
    <th>Node.js / TypeScript (Demos 1–3)</th>
    <th>Java 21 / Spring Boot (Demo 4 &amp; below)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>In-memory lazy pipeline</strong></td>
    <td><code>AsyncIterable</code> generators &amp; <code>node:stream/promises</code> <code>pipeline()</code></td>
    <td><code>java.util.stream.Stream</code> (lazy pull pipeline, Demo 4; see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Java Core 6.2</a>)</td>
  </tr>
  <tr>
    <td><strong>Immutable pipe DTO</strong></td>
    <td><code>readonly</code> interface + <code>Object.freeze(...)</code></td>
    <td>Java <code>record</code> (immutable by design, Demo 4)</td>
  </tr>
  <tr>
    <td><strong>HTTP request filter chain</strong></td>
    <td>Express middleware chain (<code>req, res, next</code>)</td>
    <td>Servlet <code>Filter</code> &amp; Spring Security <code>SecurityFilterChain</code> (see <a href="/courses/spring-boot/learn?lessonSlug=sb-9-1-security-filter-chain">Spring Boot 9.1</a>)</td>
  </tr>
  <tr>
    <td><strong>Checkpointed ETL / Batch</strong></td>
    <td>Custom chunk worker + DB checkpoint table / BullMQ</td>
    <td><strong>Spring Batch</strong> (<code>ItemReader &rarr; ItemProcessor &rarr; ItemWriter</code> + chunk commits + <code>JobRepository</code> restartability)</td>
  </tr>
  <tr>
    <td><strong>Channel-based messaging pipes</strong></td>
    <td>Event/Queue workers connecting filter functions</td>
    <td><strong>Spring Integration</strong> (<code>IntegrationFlow</code>, <code>MessageChannel</code> pipes, <code>filter()</code>, <code>transform()</code>, <code>handle()</code>)</td>
  </tr>
</tbody>
</table>

<p>When a Java backend needs a restartable, fault-tolerant ETL pipeline (for example, processing 500,000 nightly LabFlow sensor records with chunk-level commits and skipping poison rows into a skip listener), <strong>Spring Batch</strong> encodes Pipes and Filters directly into its chunk-oriented step API:</p>

<p><em>(Illustrative Spring Batch snippet — not executed in this sandbox because Spring Batch packages are not installed here; the equivalent pure JDK 21 lazy <code>Stream</code> pipeline with immutable records, DLQ routing, and bounded sliding window runs live in Demo 4 below.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative only (not executed in sandbox — requires Spring Boot + Spring Batch)</span>
package com.labflow.telemetry.batch;

import org.springframework.batch.core.Step;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.item.ItemProcessor;
import org.springframework.batch.item.ItemReader;
import org.springframework.batch.item.ItemWriter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration
public class TelemetryEtlStepConfig {

    @Bean
    public Step calibrateTelemetryStep(
            JobRepository jobRepository,
            PlatformTransactionManager txManager,
            ItemReader&lt;RawPacket&gt; sensorReader,
            ItemProcessor&lt;RawPacket, CalibratedSample&gt; validateAndCalibrateProcessor,
            ItemWriter&lt;CalibratedSample&gt; postgresArchiveWriter,
            PoisonPacketSkipListener dlqSkipListener) {

        return new StepBuilder("calibrateTelemetryStep", jobRepository)
            <span class="tok-comment">// Chunk size = 100 acts as explicit memory/transaction backpressure</span>
            .&lt;RawPacket, CalibratedSample&gt;chunk(100, txManager)
            .reader(sensorReader)
            .processor(validateAndCalibrateProcessor)
            .writer(postgresArchiveWriter)
            .faultTolerant()
            .skip(InvalidSensorPacketException.class)
            .skipLimit(500)
            .listener(dlqSkipListener)
            .build();
    }
}</code></pre>

<p>Notice how Spring Batch addresses every stateful limit from Section 3 out of the box: <code>chunk(100, txManager)</code> bounds memory and commits progress in chunks, <code>JobRepository</code> records checkpoints in SQL so a crashed job can resume instead of starting from row 1, and <code>faultTolerant().skip(...).listener(dlqSkipListener)</code> diverts poison records without halting the batch.</p>

<div class="callout warn"><p><strong>Watch out — Two conditions required for skip and restart to actually work:</strong> (1) <code>skip(InvalidSensorPacketException.class)</code> only triggers when your reader/processor (or writer) actually throws that declared exception class (or a subclass) — if the code swallows the error or throws an undeclared exception, the step fails instead of skipping. (2) Restarting from the last committed chunk does <em>not</em> happen automatically for arbitrary readers: <code>JobRepository</code> can resume mid-stream only if your <code>ItemReader</code> persists its cursor/offset via <code>ItemStream</code> (such as <code>FlatFileItemReader</code> or <code>JdbcPagingItemReader</code> writing to <code>ExecutionContext</code>); a stateless custom reader will silently re-read from row 1 on restart.</p></div>

<h3>5. Step-by-step hands-on demos: LabFlow AI Sensor Pipeline, Stateful Limits, Fitness Gates &amp; JDK 21</h3>
<p>Now run every concept yourself. All files live under <code>chay/swarch-3-4-pipeline/</code> with zero external packages. Two Node.js built-in features are used across the demos — native TypeScript stripping and <code>node:sqlite</code> (Demo 1) — so check your Node version if you are on older Node 22 LTS: <strong>Node 22.6–22.12</strong> requires both <code>--experimental-strip-types --experimental-sqlite</code>; <strong>Node 22.13–22.17</strong> drops the SQLite flag and only needs <code>--experimental-strip-types</code>; <strong>Node 22.18+ / 23.6+</strong> runs <code>.ts</code> directly with no flags (note that <code>node:sqlite</code> still prints a harmless <code>ExperimentalWarning</code> on Node 22 LTS, and Node &lt; 22.5 does not include <code>node:sqlite</code>). Every output block below was captured from real executions on macOS arm64, Node v26.8.1, OpenJDK 21.0.9 — timings on your machine will differ slightly.</p>

<p><strong>Project layout in <code>chay/swarch-3-4-pipeline/</code>:</strong></p>
<ul>
  <li><code>pipeline/types.ts</code> — immutable DTO contracts (<code>RawSensorPacket</code>, <code>ValidatedReading</code>, <code>CalibratedReading</code>, <code>AnomalyAlert</code>, <code>DeadLetterEntry</code>).</li>
  <li><code>pipeline/filters.ts</code> — independent Producer, Security/Validate Tester (with DLQ), pure Calibration Transformer, SQLite Archive Tap, Anomaly Threshold Tester, and Alert Consumer.</li>
  <li><code>pipeline/runner.ts</code> — Node.js <code>stream/promises</code> <code>pipeline()</code> runner measuring real <code>highWaterMark</code> backpressure against a slow consumer.</li>
  <li><code>pipeline/stateful.ts</code> — <code>UnboundedDedupeFilter</code> vs <code>BoundedDedupeFilter</code>, plus <code>WatermarkedTumblingWindow</code> with late-event side output.</li>
  <li><code>pipeline/auditor.ts</code> — static Pipes-and-Filters architecture auditor catching filter-to-filter coupling, unbounded module globals, and in-place input mutation.</li>
  <li><code>bad-pipeline/coupled-filter.ts</code> — intentional anti-pattern fixture breaking all three pipeline rules.</li>
</ul>

<h4>Demo 1 — LabFlow AI 4-stage sensor pipeline, zero-edit ETL reuse &amp; real backpressure</h4>
<p>Look at how clean and independent the Validate Tester and Calibration Transformer stay in <code>pipeline/filters.ts</code> — zero cross-filter imports, zero mutation, explicit allowlisted <code>Object.freeze(...)</code> output:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-3-4-pipeline/pipeline/filters.ts (excerpt)</span>
export function createCalibrationTransformer(
  deviceOffsetsC: Readonly&lt;Record&lt;string, number&gt;&gt;,
): AsyncFilter&lt;ValidatedReading, CalibratedReading&gt; {
  return async function* calibrateStage(input) {
    for await (const reading of input) {
      const celsius =
        reading.unit === 'F'
          ? ((reading.rawValue - 32) * 5) / 9
          : reading.unit === 'K'
            ? reading.rawValue - 273.15
            : reading.rawValue;

      const offset = deviceOffsetsC[reading.deviceId] ?? 0;
      const calibrated = Math.round((celsius + offset) * 100) / 100;

      yield Object.freeze({
        packetId: reading.packetId,
        deviceId: reading.deviceId,
        labRoom: reading.labRoom,
        timestampMs: reading.timestampMs,
        valueC: calibrated,
        calibrationOffsetC: offset,
      });
    }
  };
}</code></pre>

<p>Run Demo 1:</p>
<pre><code class="language-bash">node chay/swarch-3-4-pipeline/01-labflow-sensor-pipeline.ts</code></pre>

<div class="out">=== FLOW A: LabFlow AI 4-Stage Sensor Telemetry Pipeline (with DLQ + SQLite) ===
Input packets: 7 | Archived clean rows: 4 | DLQ rejected: 3 | Alerts: 3
  [SQLITE] PKT-01 ESP32-EE-01 (LAB-EE-301) -&gt; 23.7 C (offset -0.8)
  [SQLITE] PKT-02 ESP32-EE-02 (LAB-EE-301) -&gt; 84 C (offset -1)
  [SQLITE] PKT-05 CHEM-KILN-01 (LAB-CHEM-105) -&gt; 95.5 C (offset 0.5)
  [SQLITE] PKT-07 ESP32-EE-01 (LAB-EE-301) -&gt; 73 C (offset -0.8)
  [DLQ]    PKT-03 stage=validate reason=MISSING_DEVICE_ID
  [DLQ]    PKT-04 stage=validate reason=OUT_OF_PHYSICAL_RANGE:-999.0C
  [DLQ]    PKT-06 stage=validate reason=OUT_OF_PHYSICAL_RANGE:9999.0C
  [ALERT]  PKT-02 WARN ESP32-EE-02 -&gt; 84 C (TEMP_WARN_84C_GE_70C)
  [ALERT]  PKT-05 CRITICAL CHEM-KILN-01 -&gt; 95.5 C (TEMP_CRITICAL_95.5C_GE_90C)
  [ALERT]  PKT-07 WARN ESP32-EE-01 -&gt; 73 C (TEMP_WARN_73C_GE_70C)

=== FLOW B: Zero-Edit Filter Reuse in a Second ETL Pipeline (Lab CSV Export) ===
packet_id,lab_room,device_id,calibrated_c
PKT-01,LAB-EE-301,ESP32-EE-01,23.7
PKT-02,LAB-EE-301,ESP32-EE-02,84
PKT-05,LAB-CHEM-105,CHEM-KILN-01,95.5
PKT-07,LAB-EE-301,ESP32-EE-01,73
ETL exported 4 rows (DLQ diverted: 3)

=== FLOW C: Node.js stream/promises pipeline() Backpressure Measurement ===
Total items=40 | highWaterMark=4 | peakInFlight=15 | pauseEvents=37 | processed=40
Memory bound check: peakInFlight (15) &lt;&lt; totalItems (40) -&gt; backpressure prevented buffering all 40 items in RAM!</div>

<p>Read Flow C closely: why was <code>peakInFlight = 15</code> when <code>highWaterMark = 4</code>? First, every stream in <code>pipeline/runner.ts</code> runs with <code>objectMode: true</code>, which means <code>highWaterMark = 4</code> counts <strong>4 JavaScript objects</strong> (not 4 bytes!). Second, our three streams in series actually contain <strong>four internal buffers</strong> — because a <code>Transform</code> stream is a <code>Duplex</code> with both an input (writable) buffer and an output (readable) buffer:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Buffer 1</span><span class="lz-t"><code>producer</code> (Readable)</span><span class="lz-d">Holds up to <code>4</code> objects before <code>push()</code> returns <code>false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Buffer 2</span><span class="lz-t"><code>transform</code> (Writable)</span><span class="lz-d">Incoming queue holding up to <code>4</code> objects waiting to transform.</span></div>
  <div class="lz-step"><span class="lz-k">Buffer 3</span><span class="lz-t"><code>transform</code> (Readable)</span><span class="lz-d">Outgoing queue holding up to <code>4</code> transformed objects.</span></div>
  <div class="lz-step"><span class="lz-k">Buffer 4</span><span class="lz-t"><code>slowConsumer</code> (Writable)</span><span class="lz-d">Holds up to <code>4</code> objects waiting for the slow sink callback.</span></div>
</div>

<p>Four buffers &times; 4 objects gives a ceiling of <strong>~16 in-flight items</strong>, and <strong><code>15</code> is simply the actual peak measured during this run</strong> (not a fixed constant — depending on timer scheduling it can sit slightly below or around 16). The crucial insight is that memory stays <strong>constant <code>O(buffers &times; highWaterMark)</code></strong> instead of growing with <code>totalItems</code> — whether you stream 40 items or 400,000 items, the producer pauses (<code>pauseEvents=37</code>) whenever the slow consumer fills up!</p>

<h4>Demo 2 — Stateful pipeline limits: unbounded RAM, late events/watermarks &amp; static boundary audit</h4>
<p>Run Demo 2 to see unbounded vs bounded deduplication, out-of-order late events in a 60-second tumbling window with a 30-second watermark, and the static architecture auditor comparing <code>pipeline/</code> against <code>bad-pipeline/</code>:</p>

<pre><code class="language-bash">node chay/swarch-3-4-pipeline/02-stateful-limits-and-backpressure.ts</code></pre>

<div class="out">=== EXPERIMENT 1: Unbounded Stateful Filter vs Bounded Capacity Cap (2,000 events) ===
Unbounded filter: accepted=1600 | retainedKeysInRAM=1600 (grows forever -&gt; OOM risk!)
Bounded filter:   accepted=1600 | retainedKeysInRAM=64 (capped &lt;= 64) | evictedOldKeys=1536

=== EXPERIMENT 2: Out-of-Order Late Events &amp; Watermarked 60s Tumbling Window ===
  [E-01] eventTime=10:00:05 temp=40C watermark=09:59:35 -&gt; ACCEPTED_INTO_WINDOW
  [E-02] eventTime=10:00:20 temp=44C watermark=09:59:50 -&gt; ACCEPTED_INTO_WINDOW
  [E-03] eventTime=10:01:10 temp=50C watermark=10:00:40 -&gt; ACCEPTED_INTO_WINDOW
  [E-04] eventTime=10:00:25 temp=48C watermark=10:00:40 -&gt; ACCEPTED_INTO_WINDOW
  [E-05] eventTime=10:01:35 temp=52C watermark=10:01:05 -&gt; ACCEPTED_INTO_WINDOW
  [E-06] eventTime=10:00:12 temp=99C watermark=10:01:05 -&gt; ROUTED_TO_LATE_SIDE_OUTPUT
Emitted window aggregates:
  [WINDOW] ESP32-CHEM-01 [10:00:00, 10:01:00) count=3 avg=44C max=48C
  [WINDOW] ESP32-CHEM-01 [10:01:00, 10:02:00) count=2 avg=51C max=52C
Late-event side output (never corrupts published windows):
  [LATE]   E-06 ESP32-CHEM-01 eventTime=10:00:12 watermark=10:01:05 reason=WINDOW_CLOSED_BEHIND_WATERMARK(1796551260000&lt;=1796551265000)

=== EXPERIMENT 3: Static Pipeline Boundary Audit (pipeline/ vs bad-pipeline/) ===
[AUDIT pipeline] scannedFiles=5 verdict=PASS (0 violations)
[AUDIT bad-pipeline] scannedFiles=1 verdict=FAIL (3 violations)
  - [FILTER_TO_FILTER_COUPLING] bad-pipeline/coupled-filter.ts: Imports concrete filter module "../pipeline/filters.ts" directly instead of composing via pipes
  - [UNBOUNDED_GLOBAL_STATE] bad-pipeline/coupled-filter.ts: Module-level mutable collection declared: const unboundedGlobalCache = new Map&lt;string, RawSensorPacket&gt;();
  - [IN_PLACE_INPUT_MUTATION] bad-pipeline/coupled-filter.ts: Mutates incoming packet/reading object in place instead of emitting a new immutable DTO

=== ARCHITECTURAL FIT VERDICT ===
  - Stateless per-record cleaning/calibration/filtering -&gt; PIPELINE FIT: HIGH
  - Bounded windowed aggregation with watermark + side output -&gt; PIPELINE FIT: MEDIUM (requires explicit state caps &amp; checkpointing)
  - Interactive lab-room booking with ACID rollback &amp; cross-table quota -&gt; PIPELINE FIT: POOR (use Modular Monolith / Hexagonal!)</div>

<p>Trace Experiment 2 step by step (matching the timeline in Section 3): remember that <code>watermark = maxEventTime - 30s</code> only decides <em>when a window closes</em> — a packet is accepted as long as its window is still open (<code>windowEnd &gt; watermark</code>), and rejected as late once <code>windowEnd &le; watermark</code>. When <code>E-03</code> (<code>10:01:10</code>) arrives, the watermark advances to <code>10:00:40</code>. Next, <code>E-04</code> (<code>10:00:25</code>, <code>48 C</code>) arrives <strong>45 seconds behind <code>E-03</code></strong> (larger than the 30-second watermark lag!), yet it is still accepted because its <code>[10:00, 10:01)</code> window has not closed yet (<code>windowEnd 10:01:00 &gt; watermark 10:00:40</code>), yielding <code>count=3 avg=44C max=48C</code>. Once <code>E-05</code> (<code>10:01:35</code>) pushes the watermark to <code>10:01:05</code>, <code>10:01:00 &le; 10:01:05</code> closes and emits <code>[10:00, 10:01)</code>. When <code>E-06</code> (<code>10:00:12</code>, <code>99 C</code>) shows up afterward, its window is already closed (<code>windowEnd &le; watermark</code>), so it does <strong>not</strong> silently corrupt the published <code>44 C</code> window — it goes cleanly to <code>lateSideOutput</code> for audit/reconciliation!</p>

<h4>Demo 3 — Automated CI Fitness Functions with <code>node:test</code> (6 gates)</h4>
<p>Lock all static and runtime pipeline guarantees into an automated CI gate that fails any PR introducing filter coupling, unbounded globals, in-place mutation, broken DLQ handling, or unbounded buffering:</p>

<pre><code class="language-bash">node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts</code></pre>

<div class="out">✔ Gate 1: Clean pipeline/ filters have 0 coupling, 0 unbounded globals, and 0 in-place mutations (2.540417ms)
✔ Gate 2: Static auditor catches filter-to-filter coupling, unbounded global Map, and in-place mutation in bad-pipeline/ (0.54775ms)
✔ Gate 3: Poison-packet resilience routes malformed/spoofed frames to DLQ without halting healthy frames (0.26325ms)
✔ Gate 4: Calibration transformer is pure and never mutates the upstream DTO (0.110875ms)
✔ Gate 5: Node.js stream pipeline enforces backpressure below total item count (40.261917ms)
✔ Gate 6: Stateful window filter respects memory cap and routes expired late events to side output (0.438333ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 132.970875</div>

<h4>Demo 4 — Pure JDK 21 lazy <code>Stream</code> pipeline with immutable <code>record</code> DTOs &amp; bounded window</h4>
<p>On the Java 21 side, immutable <code>record</code> types + composable <code>Function</code>/<code>Predicate</code> stages map 1-to-1 onto our TypeScript pipeline. Notice how the lazy Java <code>Stream</code> processes one element through the entire chain before pulling the next:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java (excerpt)</span>
List&lt;LabAlert&gt; alerts = producer.stream()
    .map(validateFilter(dlq))
    .flatMap(Optional::stream)
    .map(calibrateFilter(offsets))
    .peek(calibratedArchive::add)
    .filter(anomalyPredicate(70.0))
    .map(s -&gt; new LabAlert(
        s.packetId(), s.deviceId(), s.labRoom(), s.valueC(),
        s.valueC() &gt;= 90.0 ? "CRITICAL" : "WARN"))
    .toList();</code></pre>

<p>Run Demo 4 (with JDK 21):</p>
<pre><code class="language-bash">java chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java</code></pre>

<div class="out">=== JDK 21 Lazy Stream Pipeline (Producer -&gt; Validate -&gt; Calibrate -&gt; Anomaly -&gt; Consumer) ===
  [CLEAN] PKT-01 ESP32-EE-01 (LAB-EE-301) -&gt; 23.70 C
  [CLEAN] PKT-02 ESP32-EE-02 (LAB-EE-301) -&gt; 84.00 C
  [CLEAN] PKT-05 CHEM-KILN-01 (LAB-CHEM-105) -&gt; 95.50 C
  [CLEAN] PKT-06 ESP32-EE-01 (LAB-EE-301) -&gt; 73.00 C
  [DLQ]   PKT-03 reason=MISSING_DEVICE_ID
  [DLQ]   PKT-04 reason=OUT_OF_RANGE:-999.0C
  [ALERT] PKT-02 WARN ESP32-EE-02 -&gt; 84.00 C
  [ALERT] PKT-05 CRITICAL CHEM-KILN-01 -&gt; 95.50 C
  [ALERT] PKT-06 WARN ESP32-EE-01 -&gt; 73.00 C
=== Bounded Stateful Sliding-Window Filter (windowSize=3) ===
  step=1 value=24.0C window=[24.0] rollingAvg=24.00C
  step=2 value=26.0C window=[24.0, 26.0] rollingAvg=25.00C
  step=3 value=28.0C window=[24.0, 26.0, 28.0] rollingAvg=26.00C
  step=4 value=40.0C window=[26.0, 28.0, 40.0] rollingAvg=31.33C
  step=5 value=74.0C window=[28.0, 40.0, 74.0] rollingAvg=47.33C
Summary: clean=4, dlq=2, alerts=3, boundedWindowSize=3</div>

<h3>6. Pipeline trade-offs and ADR-0022 for LabFlow AI</h3>
<p>Just like Microkernel in Lesson 3.3, Pipeline is not a "whole-app silver bullet" — it shines specifically on unidirectional data-flow sub-problems and composes cleanly as a hybrid alongside our Modular Monolith (<code>ADR-0020</code>) and Telemetry Microkernel (<code>ADR-0021</code>):</p>

<table>
<thead>
  <tr>
    <th>Strengths (What you gain)</th>
    <th>Costs (What you pay)</th>
    <th>When to USE in LabFlow AI</th>
    <th>When NOT to use in LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>High composability &amp; reuse:</strong> Swap, insert, or reuse filters across live telemetry and nightly CSV ETL with 0 edits (Demo 1 Flow B).</td>
    <td><strong>Weak fit for stateful &amp; interactive flows:</strong> Cross-record joins, long windows, and ACID rollbacks add heavy complexity (Demo 2).</td>
    <td>IoT sensor validation, unit/offset calibration, SQLite/PostgreSQL archiving, anomaly filtering, nightly CSV/report ETL.</td>
    <td>Interactive room booking, equipment checkout, or fine assessment needing synchronous ACID transactions (use Modular Monolith 3.2).</td>
  </tr>
  <tr>
    <td><strong>Bounded RAM via backpressure:</strong> Streaming one record/chunk at a time prevents OOM on LabFlow’s 6 GB VPS (Demo 1 Flow C).</td>
    <td><strong>Serialization / pipe overhead if distributed:</strong> Splitting every filter into a separate network/S3 service explodes latency &amp; cost (Prime Video 2023).</td>
    <td>Large media uploads (lab experiment photos/videos &rarr; resize/strip EXIF &rarr; Cloudflare R2) and PDF text extraction for the AI assistant.</td>
    <td>Splitting 4 lightweight sensor filters into 4 separate Docker microservices on a 6 GB VPS.</td>
  </tr>
  <tr>
    <td><strong>Simple testing &amp; fault containment:</strong> Each filter tests as a pure function; Stage 1 Tester + DLQ isolates poison packets cleanly.</td>
    <td><strong>End-to-end debugging &amp; schema coupling:</strong> A breaking DTO change between Stage 1 and Stage 2 ripples downstream; tracing needs a correlation/<code>packetId</code>.</td>
    <td>Workflows where every stage has one clear input/output DTO and clear DLQ rules.</td>
    <td>Ad-hoc user queries with complex dynamic filtering/joins across 8 tables (use direct SQL/CQRS read model in Chapter 9).</td>
  </tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Pipeline &ne; message broker (and how it differs from a real Unix <code>|</code>):</strong> Interviewers love testing whether you conflate these three:</p>
<ul>
  <li><strong>In-process Pipeline (this lesson):</strong> Stages run inside <strong>one process</strong>, wired point-to-point in one direction over RAM streams/generators — minimal latency and zero broker ops, but no durable log and no 1-to-many pub/sub fan-out.</li>
  <li><strong>Event-driven / Message Broker (e.g., Kafka, RabbitMQ — covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Lesson 8.1</a>):</strong> Separate processes/services communicate asynchronously over a network broker with durable logs, replayable offsets, and 1-to-many consumer groups — paying for infrastructure, serialization, and eventual consistency.</li>
  <li><strong>Real OS Unix pipe (<code>|</code>):</strong> Runs each command in its own <strong>separate OS process</strong> (concurrent across CPU cores) passing raw byte streams through a fixed-size <strong>OS kernel pipe buffer (64 KB by default on Linux)</strong> that blocks the writer when full — not shared JS/Java object references inside one heap.</li>
</ul></div>

<p>We record this decision in <strong><code>ADR-0022</code></strong> (continuing directly from <code>ADR-0021</code> in Lesson 3.3):</p>

<pre><code class="language-text"># ADR-0022: Use In-Process Pipes-and-Filters Pipeline for LabFlow AI Sensor Telemetry &amp; ETL
- Status: Accepted (hybrid downstream of ADR-0021 Microkernel inside ADR-0020 Modular Monolith)
- Date: 2026-12-06
- Deciders: LabFlow AI Architecture Team (SEP490 Capstone)
- Context: Once LabFlow AI's Microkernel plug-ins (ADR-0021) decode vendor hardware packets
  into normalized RawSensorPacket records, LabFlow must validate physical plausibility,
  quarantine poison/spoofed packets, convert units (F/K -&gt; C) with per-device calibration
  offsets, archive clean rows to SQL, detect thermal anomalies, and reuse the same cleaning
  rules for nightly CSV ETL exports — all within a single 6 GB RAM VPS.

### Decision Drivers
- Reuse validation and calibration stages across live telemetry and nightly ETL with 0 code duplication.
- Isolate broken-sensor and spoofed poison packets without crashing healthy lab rooms.
- Keep heap memory bounded under burst traffic via stream backpressure and explicit state caps.
- Avoid unnecessary network/S3 transport overhead between lightweight processing stages.

### Considered Options
1. In-process Pipes-and-Filters pipeline (Node.js AsyncIterable / stream/promises pipeline()
   with immutable DTOs, Stage-1 DLQ, SQLite/PostgreSQL Archive Tap, and bounded watermarked
   windows for short rolling aggregates) (CHOSEN).
2. Single monolithic TelemetryProcessor service method mixing validation, calibration, SQL,
   and alerting in one imperative loop.
3. Distributed multi-service pipeline with separate containers and object-storage/queue hops
   between every filter stage.

### Decision Outcome
Chosen Option 1. All filters live under pipeline/ with zero cross-filter imports, zero
in-place mutation, and zero unbounded module-level collections. Interactive CRUD workflows
(booking, lending, penalties) remain strictly in the Modular Monolith (ADR-0020) — NOT in
this pipeline. Raw calibrated records are archived before any optional stateful window so
aggregates remain replayable across container restarts.

### Consequences
- Good, because Validate and Calibrate filters are reused unchanged in both live alerting
  and nightly CSV ETL, and all 6 CI fitness gates run in ~133 ms (measured on macOS arm64,
  Node v26.8.1).
- Good, because backpressure caps in-flight items at O(stages * highWaterMark) and Stage-1
  DLQ prevents poison packets from halting healthy lab telemetry.
- Bad, because in-process stateful windows lose un-flushed RAM state on sudden container
  restart unless replayed from the raw archive table.
- Revisit trigger: Graduate the pipeline to brokered Event-Driven / Kafka Streams (Chapters
  4 &amp; 8) when (a) sustained IoT ingest exceeds single-VPS CPU/IO capacity, (b) one heavy
  filter (e.g., ML waveform inference) must scale horizontally on its own, or (c) multi-hour
  durable stateful joins require distributed checkpointing.

### Confirmation
Verified on every PR via &#96;node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts&#96;
(6/6 gates green) and &#96;java chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java&#96;.</code></pre>

<h3>7. How companies do it in practice</h3>
<ul>
  <li><strong>Every production pipeline ships with a Dead-Letter Queue (DLQ) + replay runbook:</strong> Engineers never let one bad CSV row or corrupted IoT packet crash an entire batch or stream consumer. Poison items land in a DLQ tagged with <code>stage</code>, <code>packetId</code>, and <code>reason</code>; once the bug or sensor offset is fixed, an idempotent replay script re-feeds only the DLQ items back into Stage 1.</li>
  <li><strong>Land raw data early (immutable "Bronze &rarr; Silver &rarr; Gold" mindset):</strong> Just like Demo 1’s Archive Tap, real data teams persist cleaned raw records before computing lossy aggregates or alerts. When a stakeholder later asks <em>"can we lower the warning threshold from 70 C to 65 C on last month’s data?"</em>, you replay the pipeline over archived records instead of admitting the raw data was discarded.</li>
  <li><strong>Budget backpressure &amp; memory caps before production traffic hits:</strong> High-throughput Node.js and Java teams test pipelines under a deliberately throttled slow consumer (like Demo 1 Flow C) to verify heap usage stays flat — catching accidental <code>Promise.all(100000 items)</code> or unbounded <code>Map</code> leaks before they trigger an OOM crash on Friday night.</li>
  <li><strong>Where this connects next in the course:</strong> Next, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> brings together all four Chapter 3 monolithic styles (Layered, Modular Monolith, Microkernel, and Pipeline) for LabFlow Milestone 3. In Chapter 4, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Lesson 4.3</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Lesson 4.5</a> show when a monolithic pipeline graduates to distributed Event-Driven topologies and score all styles side by side; <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Lesson 8.1</a> deepens event-driven semantics; and <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Lesson 11.3</a> expands CI fitness functions across performance and resilience.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT — "What is Pipes and Filters (Pipeline) architecture, and when should you NOT use it?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Pipes and Filters breaks a data-processing workflow into small, independent, single-purpose filters (Producer, Tester, Transformer, Consumer) connected by unidirectional pipes — ideal for ETL, log parsing, image/video transcoding, and IoT telemetry cleaning because stages are easy to test, swap, and reuse. Do <strong>not</strong> use it for interactive bidirectional CRUD workflows requiring cross-table reads and synchronous ACID rollback (like booking a lab room or transferring money).</li>
      <li><em>Follow-up "why" question:</em> "Why must filters avoid mutating the incoming payload or importing each other directly?" &rarr; Because mutation and cross-imports create hidden order dependencies, break sibling taps/branches, and destroy the ability to reuse a filter cleanly in another pipeline.</li>
      <li><em>Common mistake:</em> Thinking Pipes and Filters only exists in Bash commands (<code>|</code>) — it is the backbone of Node.js streams, Sharp/FFmpeg media workers, Spring Batch, and ETL engines.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 years — "What is backpressure in a Node.js pipeline, and why is <code>stream/promises</code> <code>pipeline()</code> preferred over chaining <code>.pipe()</code>?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Backpressure is the mechanism by which a slower downstream filter/consumer signals an upstream producer to pause when internal stream buffers hit <code>highWaterMark</code>, keeping RAM bounded at <code>O(stages &times; highWaterMark)</code> regardless of dataset size. <code>stream/promises</code> <code>pipeline()</code> is preferred over chained <code>.pipe()</code> because it both honors backpressure and automatically propagates errors and destroys all stages on failure, preventing silent memory and file-descriptor leaks.</li>
      <li><em>Follow-up "why" question:</em> "What happens if you use <code>await Promise.all(rows.map(transform))</code> on 200,000 rows instead of a stream pipeline?" &rarr; All 200,000 promises and intermediate payloads allocate in heap RAM simultaneously, risking an OOM crash and hammering downstream databases with unbounded concurrency.</li>
      <li><em>Common mistake:</em> Believing setting <code>highWaterMark = 4</code> guarantees at most 4 items exist across the whole pipeline — each stream stage has its own input/output buffer, so peak in-flight scales with <code>stages &times; highWaterMark</code> (as measured in Demo 1 Flow C).</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 years — "Our IoT telemetry pipeline needs 1-minute rolling averages per device, and sensors frequently send delayed packets over flaky Wi-Fi. Why does a naive stateless filter fail here, and how do you design it safely?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Rolling averages and deduplication are <strong>stateful</strong> operations — a single packet does not contain enough information. A naive in-memory <code>Map</code> grows unboundedly toward OOM, and wall-clock bucketing misclassifies delayed packets. You solve this by partitioning state per key (<code>deviceId</code>), enforcing explicit memory bounds (<code>maxOpenWindows</code> / <code>maxEntries</code>), bucketing by <strong>event time</strong> with a <strong>watermark</strong> (e.g., <code>maxEventTime - 30s</code>) that decides when each window closes (accepting packets whose window is still open, <code>windowEnd &gt; watermark</code>, and routing packets arriving after <code>windowEnd &le; watermark</code> to a <strong>late-event side output</strong> so published windows stay immutable), and archiving raw records first so state can be rebuilt after restarts.</li>
      <li><em>Follow-up "why" question:</em> "How do you choose the watermark lag (the 30s offset behind <code>maxEventTime</code>)?" &rarr; It is a direct trade-off between <strong>latency</strong> (how soon a window closes and emits) and <strong>completeness</strong> (how long open windows wait for delayed packets before closing).</li>
      <li><em>Common mistake:</em> Using <code>Date.now()</code> (processing time) instead of sensor <code>timestampMs</code> (event time) for lab safety analytics, or keeping an unbounded dedupe <code>Set</code> in RAM forever.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "When should a data or media pipeline run in-process (monolithic) versus split into separate networked services with queues or S3 between stages?"</strong>
    <ul>
      <li><em>Concise sample answer:</em> Start in-process when stages share modest CPU/memory profiles and run fast in memory — avoiding serialization, network latency, and storage I/O overhead (as Amazon Prime Video’s 2023 audio/video monitoring blog demonstrated when consolidating S3/Step-Functions stages into a single process cut infrastructure costs by over 90% for that workflow). Split a stage out into a separate service/worker pool only when a concrete trigger hits: independent horizontal scaling for a CPU/GPU-heavy stage (e.g., FFmpeg transcoding or ML inference), different runtime languages, or durable multi-node stream checkpointing beyond one host.</li>
      <li><em>Follow-up "why" question:</em> "If you DO split a stage across a queue later, what design choice today makes that migration painless?" &rarr; Keeping filters strictly decoupled behind immutable serialized-friendly DTO contracts (no shared DB handles, no in-place object mutation) and isolating poison packets via a DLQ.</li>
      <li><em>Common mistake:</em> Assuming "more decoupled services = better architecture" without measuring the pipe transport cost (JSON/media serialization, S3 PUT/GET fees, and cross-AZ network hops).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/swarch-3-4-pipeline/01-labflow-sensor-pipeline.ts</code> and verify all three flows: confirm <code>4</code> clean rows reach SQLite, <code>3</code> poison packets land in <code>[DLQ]</code>, Flow B exports 4 CSV rows by reusing Validate + Calibrate with 0 edits, and Flow C prints <code>peakInFlight (15) &lt;&lt; totalItems (40)</code>.</li>
  <li>Run <code>node chay/swarch-3-4-pipeline/02-stateful-limits-and-backpressure.ts</code> and trace why <code>E-04</code> is <code>ACCEPTED_INTO_WINDOW</code> while <code>E-06</code> goes to <code>ROUTED_TO_LATE_SIDE_OUTPUT</code>, plus inspect all 3 violations caught in <code>bad-pipeline/coupled-filter.ts</code>.</li>
  <li>Temporarily break filter purity inside <code>chay/swarch-3-4-pipeline/pipeline/filters.ts</code> by adding a module-level <code>const leakedMap = new Map();</code> at the top of the file, then run <code>node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts</code> and watch <strong>Gate 1</strong> fail RED with <code>UNBOUNDED_GLOBAL_STATE</code>!</li>
  <li>Remove your temporary <code>leakedMap</code> line, then re-run both <code>node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts</code> and <code>java chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java</code> (JDK 21).</li>
</ol>
<p><strong>Done when:</strong> You watched Gate 1 catch <code>UNBOUNDED_GLOBAL_STATE</code> in RED, fixed it so <code>03-pipeline-fitness.test.ts</code> passes <code>6/6</code> (<code>fail 0</code>), and confirmed Demo 4 prints <code>Summary: clean=4, dlq=2, alerts=3, boundedWindowSize=3</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pipeline (Pipes and Filters)</span><span class="v">A monolithic architecture style chaining independent, single-purpose filters through unidirectional data pipes.</span></div>
  <div class="kv"><span class="k">Producer / Tester / Transformer / Consumer</span><span class="v">The four canonical filter roles: emit data, validate/filter records, convert/enrich payloads, and sink final outputs.</span></div>
  <div class="kv"><span class="k">Backpressure (<code>highWaterMark</code>)</span><span class="v">Flow control where a slower downstream stage pauses an upstream producer so buffered items stay bounded in RAM.</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue (DLQ)</span><span class="v">A side channel where malformed or spoofed poison packets are quarantined with error metadata so healthy traffic never halts.</span></div>
  <div class="kv"><span class="k">Event Time vs. Watermark</span><span class="v">Event time is when a sensor measured a reading; a watermark marks the threshold past which a time window closes and emits.</span></div>
  <div class="kv"><span class="k">Late-Event Side Output</span><span class="v">A dedicated stream capturing delayed records arriving after a window closed so published aggregates are never silently corrupted.</span></div>
  <div class="kv"><span class="k">Pipe Transport Overhead</span><span class="v">The CPU, latency, and storage cost of moving intermediate payloads between filters (in-memory references vs. network/S3 hops).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Compose tiny, independent filters:</strong> Keep each stage focused on one role (Producer, Tester, Transformer, Consumer) communicating strictly via immutable DTOs over unidirectional pipes — unlocking zero-edit reuse across live streams and ETL jobs.</li>
  <li><strong>Isolate poison packets and enforce backpressure:</strong> Always place a validating Tester + DLQ at Stage 1, reconstruct allowlisted immutable DTOs, and use <code>node:stream/promises</code> <code>pipeline()</code> (never unchecked <code>.pipe()</code> or giant arrays) so RAM stays capped at <code>O(stages &times; highWaterMark)</code>.</li>
  <li><strong>Respect the stateful boundary:</strong> Never put unbounded <code>Map</code>/<code>Set</code> caches inside filters; bound windowed state with explicit capacity caps, event-time watermarks, late-event side outputs, and an early raw Archive Tap for restart replayability.</li>
  <li><strong>Measure pipe transport cost before distributing:</strong> Consolidating stages so frames pass in memory inside one process instead of S3/Step Functions hops paid off dramatically in 2023, when the Prime Video team reported reducing infrastructure costs by over 90% for that specific monitoring workflow; distribute a stage only when independent scaling or runtime isolation truly pays for it.</li>
  <li><strong>Know when NOT to use Pipeline:</strong> Interactive bidirectional CRUD workflows with ACID rollbacks belong in your Modular Monolith (3.2) / Hexagonal core (5.1) — not forced into unidirectional pipes.</li>
  <li><strong>Lock architecture rules in CI &amp; <code>ADR-0022</code>:</strong> LabFlow AI pairs Microkernel protocol decoders (<code>ADR-0021</code>) with an in-process telemetry/ETL pipeline (<code>ADR-0022</code>) guarded by 6 automated CI fitness gates and pure JDK 21 / Spring Batch equivalents.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Architecture Patterns (including Pipes and Filters)</span><span class="lc-sub">Official reference catalog detailing Pipes and Filters, competing consumers, backpressure, and cloud data-pipeline trade-offs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (<code>node:stream</code> &amp; <code>stream/promises</code>)</span><span class="lc-sub">Authoritative guide to <code>pipeline()</code>, <code>Transform</code> streams, <code>highWaterMark</code> backpressure, and safe error teardown.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech (2023) — Scaling Up the Audio/Video Monitoring Service</span><span class="lc-sub">Real engineering case study showing how consolidating a distributed media pipeline (S3 + Step Functions hops) into one in-process pipeline dramatically cut infrastructure cost.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for durable raw-event archival tables, indexed window queries, and idempotent ETL checkpoints.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis Streams, consumer groups, and TTL-bounded stateful deduplication caches.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Architecture Decision Records (ADR) Community Hub</span><span class="lc-sub">Templates and guidance for recording hybrid architectural choices like <code>ADR-0022</code> alongside revisit triggers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Các phong cách kiến trúc nguyên khối</span>
<h2>Kiến trúc đường ống (pipes and filters): ghép các bộ lọc độc lập — và nhận ra giới hạn khi cần trạng thái</h2>
<p class="lead">Ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Bài 3.1</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Bài 3.3</a>, bạn đã tổ chức một khối nguyên thành các tầng, các module miền và vi nhân plug-in. Giờ ta khép lại Chương 3 với phong cách nguyên khối kinh điển thứ tư: <strong>Kiến trúc Đường ống (Pipeline / Pipes and Filters Architecture — ống dẫn và bộ lọc)</strong>. Bất cứ khi nào dữ liệu chảy qua một chuỗi bước biến đổi tách bạch — nạp dữ liệu ETL, nén/cắt ảnh media, biên dịch mã, hay luồng dữ liệu cảm biến IoT của LabFlow AI — việc nối các bộ lọc nhỏ, độc lập, không trạng thái qua ống dẫn một chiều giúp tái sử dụng sạch sẽ và giữ RAM luôn trong giới hạn nhờ cơ chế áp suất ngược (<em>backpressure</em>). Trong bài này, bạn giải phẫu 4 vai trò bộ lọc chuẩn, xem kiến trúc ETL/xử lý ảnh/cảm biến LabFlow ngoài đời, đối diện thẳng giới hạn khi cần trạng thái, tự tay chạy demo thật trên <strong>Node.js/TypeScript</strong> và <strong>JDK 21</strong>, rồi chốt <code>ADR-0022</code> cho LabFlow AI.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 — Các kiểu kiến trúc</a> (một dòng tổng quan về Pipe-and-Filter), <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Linux &amp; Bash 3.1 — Ba dòng chuẩn &amp; chuyển hướng</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 — Stream (thí nghiệm file 348 MB)</a>, <a href="/courses/media-processing/learn?lessonSlug=mp-0-0-start-here-2">Media Processing — Mô hình pipeline</a> / <a href="/courses/media-processing/learn?lessonSlug=mp-1-1-pipeline">1.1 Pipeline lười</a> / <a href="/courses/media-processing/learn?lessonSlug=mp-4-1-pipes">4.1 Chảy dòng qua pipe</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Java Core 6.2 — Stream từ bên trong</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1 — Stream API</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-5-1-pipeline-co-ban">MongoDB 5.1 — Aggregation Pipeline</a>: cách từng công cụ cụ thể cài đặt stream, ống dẫn và chuỗi toán tử. Ta không giảng lại cú pháp dấu <code>|</code> hay API stream cơ bản — thay vào đó, bài này nâng lên <strong>tầm kiến trúc phần mềm</strong>: thiết kế ranh giới bộ lọc độc lập, Hàng đợi thư chết (DLQ) chặn gói tin độc, giới hạn bộ nhớ bằng backpressure, phân tích giới hạn khi cần trạng thái (cửa sổ trượt, dữ liệu đến trễ, watermark), bài học chi phí vận chuyển ống dẫn, cổng kiểm tự động trong CI và <code>ADR-0022</code> cho đường ống cảm biến của LabFlow AI.</p></div>

<h3>1. Bộ lọc độc lập và ống dẫn một chiều: giải phẫu kiến trúc Đường ống</h3>
<p>Hãy hình dung một <strong>dây chuyền rửa xe tự động</strong> (hoặc nhà máy lọc nước sạch). Chiếc xe đi vào một đầu và trượt theo băng chuyền một chiều qua từng trạm riêng biệt: <em>Xịt sơ &rarr; Phun bọt tuyết &rarr; Chổi mềm &rarr; Xả áp lực cao &rarr; Sấy gió</em>. Mỗi trạm chỉ làm <strong>đúng một việc hẹp</strong>, không bao giờ thò tay ngược lại chỉnh máy của trạm trước, và cũng chẳng cần biết phía sau hai trạm nữa là trạm gì. Ngày mai bạn muốn chèn thêm trạm <em>Phủ sáp bóng</em> vào giữa Xả và Sấy, hoặc bê nguyên mô-đun <em>Xả áp lực cao</em> sang lắp cho dây chuyền rửa xe tải — bạn chẳng cần đập sửa các trạm còn lại.</p>

<p>Chính tư tưởng đó bước vào ngành phần mềm từ thập niên 1970 qua <strong>ống dẫn Unix</strong> (<code>cat access.log | grep 500 | sort | uniq -c</code>), được hệ thống hoá trong sách kinh điển của Shaw &amp; Garlan (1996), và được Richards &amp; Ford (<em>Fundamentals of Software Architecture</em>, 2020) xếp vào nhóm các phong cách nguyên khối cốt lõi. Kiến trúc Đường ống chỉ gồm đúng hai thành phần:</p>
<ul>
  <li><strong>Ống dẫn (Pipes — kênh truyền dữ liệu một chiều):</strong> Đường nối điểm-tới-điểm đưa đầu ra của bộ lọc này sang đầu vào của bộ lọc kế tiếp. Ống chỉ chảy theo một chiều (tuyệt đối không vòng ngược thành chu trình), truyền gói dữ liệu có kiểu rõ ràng, và lý tưởng nhất là có cơ chế <strong>áp suất ngược (<em>backpressure</em>)</strong> — tự hãm đầu phát nhanh khi trạm phía sau xử lý chậm để RAM không phình nổ.</li>
  <li><strong>Bộ lọc (Filters — khối xử lý độc lập, tự chứa):</strong> Các đơn vị nhỏ chỉ làm một nhiệm vụ duy nhất trên từng bản ghi đi vào rồi phát ra bản ghi mới bất biến. Bộ lọc nên <strong>không giữ trạng thái (<em>stateless</em>)</strong> bất cứ khi nào có thể, tuyệt đối không import hay gọi thẳng bộ lọc khác, và không dùng chung biến toàn cục có thể sửa đổi.</li>
</ul>

<p>Richards &amp; Ford phân loại mọi bộ lọc trong đường ống thành bốn vai trò chuẩn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Bộ phát<br>(Producer)</span><span class="lz-t">Đầu vào của ống</span><span class="lz-d">Khối chỉ phát ra (outbound-only), đẩy từng bản ghi thô vào ống đầu tiên (vd: luồng cảm biến IoT LabFlow, bộ đọc tệp CSV, luồng byte ảnh người dùng tải lên).</span></div>
  <div class="lz-step"><span class="lz-k">2. Bộ kiểm lọc<br>(Tester)</span><span class="lz-t">Kiểm tra hoặc loại bỏ</span><span class="lz-d">Kiểm tra từng bản ghi theo luật; cho bản ghi đạt yêu cầu đi tiếp, còn gói lỗi/gói độc thì loại bỏ hoặc đẩy sang Hàng đợi thư chết (<em>Dead-Letter Queue — DLQ</em>).</span></div>
  <div class="lz-step"><span class="lz-k">3. Bộ biến đổi<br>(Transformer)</span><span class="lz-t">Chuyển đổi hoặc làm giàu</span><span class="lz-d">Biến đổi thuần khiết hình dạng hay đơn vị dữ liệu thành đối tượng mới bất biến (vd: đổi độ F/K &rarr; độ C + cộng sai số hiệu chuẩn từng cảm biến, nén ảnh sang WebP).</span></div>
  <div class="lz-step"><span class="lz-k">4. Bộ tiêu thụ<br>(Consumer)</span><span class="lz-t">Đầu ra cuối ống</span><span class="lz-d">Khối chỉ nhận vào (inbound-only) ở cuối đường ống: lưu bản ghi sạch vào SQLite/PostgreSQL, xuất tệp CSV hoặc bắn cảnh báo an toàn.</span></div>
</div>

<p><strong>Hàng đợi thư chết (Dead-Letter Queue — DLQ) là gì?</strong> Đó là một kênh chứa riêng (bảng, hàng đợi hoặc log) gom các bản ghi bị từ chối kèm lý do lỗi để dòng chảy chính không bao giờ bị tắc — ví dụ, khi một cảm biến đứt dây gửi về <code>-999 C</code>, Bộ kiểm lọc đẩy riêng gói đó vào DLQ thay vì ném ngoại lệ làm ngừng cảnh báo của toàn bộ các phòng lab khác.</p>

<p>Tới đây bạn đã đi qua trọn bộ bốn <strong>phong cách kiến trúc nguyên khối</strong> của Chương 3. Đặt cả bốn lên cùng một bảng để thấy rõ vì sao không một phong cách nào ôm trọn mọi phần của LabFlow AI:</p>

<table>
<thead>
  <tr>
    <th>Tiêu chí</th>
    <th>Phân tầng (3.1)</th>
    <th>Modular Monolith (3.2)</th>
    <th>Microkernel / Plug-in (3.3)</th>
    <th>Đường ống / Pipeline (3.4)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Trục chia chính</strong></td>
    <td>Các tầng kỹ thuật ngang (web &rarr; nghiệp vụ &rarr; CSDL)</td>
    <td>Các module miền ngang hàng (<code>inventory</code>, <code>lending</code>, <code>penalties</code>)</td>
    <td>Lõi nhỏ ổn định + các Plug-in hay đổi</td>
    <td>Chuỗi Bộ lọc đơn nhiệm nối bằng Ống dẫn một chiều</td>
  </tr>
  <tr>
    <td><strong>Dạng tương tác</strong></td>
    <td>Gọi đồng bộ hỏi–đáp từ trên xuống</td>
    <td>Public API + sự kiện miền trong tiến trình</td>
    <td>Lõi định tuyến sự kiện &rarr; đúng plug-in</td>
    <td>Dòng dữ liệu một chiều (Producer &rarr; Filters &rarr; Consumer)</td>
  </tr>
  <tr>
    <td><strong>Cách mở rộng</strong></td>
    <td>Sửa xuyên 3–4 tầng cho mỗi tính năng</td>
    <td>Thêm/sửa trong module miền sở hữu</td>
    <td>Thả thêm một plug-in theo đúng hợp đồng</td>
    <td>Chèn, đảo thứ tự hoặc ghép lại bộ lọc vào ống mới</td>
  </tr>
  <tr>
    <td><strong>Xử lý trạng thái</strong></td>
    <td>CSDL quan hệ dùng chung qua các tầng</td>
    <td>Mỗi module sở hữu bảng/schema riêng</td>
    <td>Lõi giữ trạng thái; plug-in gọn/giới hạn quyền</td>
    <td><strong>Mạnh nhất khi stateless</strong>; có trạng thái phải đặt trần rõ</td>
  </tr>
  <tr>
    <td><strong>Đất dụng võ ở LabFlow AI</strong></td>
    <td>Các màn hình quản trị CRUD đơn giản</td>
    <td>Miền cốt lõi (mượn trả, đặt phòng, phạt)</td>
    <td>Bộ giải mã giao thức IoT &amp; luật chấm từng khoa</td>
    <td>Làm sạch, hiệu chuẩn, lọc bất thường cảm biến &amp; ETL đêm</td>
  </tr>
</tbody>
</table>

<p><strong>Nếu… Khoa Hoá của LabFlow AI cần thêm bước hiệu chuẩn từ độ Kelvin sang độ C VÀ Phòng Đào tạo xin xuất báo cáo CSV nhiệt độ phòng lab mỗi đêm thì sao?</strong> Trong một hàm <code>processPacket()</code> 400 dòng trộn lẫn kiểm tra dữ liệu, đổi đơn vị, ghi SQL và gửi email cảnh báo, muốn tái sử dụng riêng đoạn "kiểm tra + hiệu chuẩn" cho báo cáo CSV bạn buộc phải copy-paste code (và nhân đôi cả lỗi). Với các bộ lọc độc lập, bạn viết <code>createSanitizeAndValidateFilter</code> và <code>createCalibrationTransformer</code> <em>đúng một lần</em>, nối chúng vào đường ống cảnh báo thời gian thực (Demo 1 Luồng A), rồi nối <strong>y nguyên hai bộ lọc đó</strong> mà không sửa một dòng nào vào đường ống ETL xuất CSV ban đêm (Demo 1 Luồng B)!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bộ lọc móc nối lẫn nhau và sửa trực tiếp dữ liệu đầu vào (in-place mutation).</strong> Ngay khoảnh khắc Bộ lọc B import thẳng ruột Bộ lọc A, hoặc Bộ lọc A gán đè <code>packet.rawValue = ...</code> lên chính đối tượng dùng chung, kiến trúc đường ống mất sạch siêu năng lực. Đổi thứ tự trạm sẽ âm thầm ra kết quả sai, hai nhánh rẽ song song (vd: nhánh lưu kho và nhánh cảnh báo) làm hỏng dữ liệu của nhau, và không thể unit-test riêng từng trạm. Hãy ép mọi bộ lọc <em>chỉ</em> phụ thuộc vào DTO bất biến của ống (<code>Object.freeze(...)</code> bên TypeScript hay <code>record</code> bên Java 21) và khoá luật này tự động trong CI (Demo 2 &amp; Demo 3).</p></div>

<h3>2. Ba bài toán kinh điển ngoài đời: ETL, xử lý ảnh/media và dữ liệu cảm biến LabFlow AI</h3>
<p>Đừng nghĩ Đường ống chỉ là mô hình lý thuyết trên giấy — ba mảng thực chiến dưới đây gắn sát trực tiếp với các môn học, đồ án và hệ thống thật quanh bạn:</p>

<table>
<thead>
  <tr>
    <th>Bài toán thực tế</th>
    <th>Bộ phát (Producer)</th>
    <th>Các bộ lọc điển hình (Tester / Transformer)</th>
    <th>Bộ tiêu thụ (Consumer)</th>
    <th>Điểm kiến trúc phải canh</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>ETL / Xử lý dữ liệu lô</strong><br><em>(Extract–Transform–Load — Trích xuất–Biến đổi–Nạp; sẽ học kỹ ở bài sắp ra mắt <a href="/courses/data-engineering/learn?lessonSlug=dataeng-3-1-etl-elt">Data Engineering 3.1 — ETL và ELT</a>)</em></td>
    <td>Tệp CSV/JSON xuất ra, ảnh chụp CSDL nghiệp vụ, log webhook</td>
    <td>Kiểm lược đồ (đẩy lỗi sang DLQ) &rarr; Khử trùng &rarr; Chuẩn hoá tiền tệ/đơn vị &rarr; Che dữ liệu cá nhân (PII)</td>
    <td>Kho phân tích, bảng tổng hợp SQLite/PostgreSQL, tệp báo cáo CSV</td>
    <td>Chạy lại luỹ đẳng (idempotent), cô lập dòng lỗi, lưu mốc (checkpoint) theo từng lô</td>
  </tr>
  <tr>
    <td><strong>Xử lý ảnh &amp; media</strong><br><em>(xem <a href="/courses/media-processing/learn?lessonSlug=mp-1-1-pipeline">Media Processing 1.1</a> &amp; <a href="/courses/media-processing/learn?lessonSlug=mp-4-1-pipes">4.1</a>)</em></td>
    <td>Luồng byte tải lên (JPEG/PNG/MP4)</td>
    <td>Kiểm magic-byte định dạng &rarr; Xoá siêu dữ liệu EXIF &rarr; Cắt/co kích thước &rarr; Mã hoá WebP/H.264</td>
    <td>Đẩy lên Cloudflare R2 / S3 + lưu dòng metadata vào CSDL</td>
    <td>Chảy dòng qua pipe (tránh tệp tạm khổng lồ), áp suất ngược chặt, chặn bom giải nén &amp; trần CPU</td>
  </tr>
  <tr>
    <td><strong>Dữ liệu cảm biến IoT LabFlow AI</strong><br><em>(nối ngay sau Microkernel Bài 3.3)</em></td>
    <td>Gói tin chuẩn hoá từ các plug-in giải mã thiết bị ở Bài 3.3</td>
    <td>Kiểm ngưỡng vật lý &amp; bảo mật (DLQ) &rarr; Chuẩn hoá đơn vị &amp; hiệu chuẩn sai số &rarr; Nhánh lưu kho &rarr; Lọc quá nhiệt</td>
    <td>Bảng chuỗi thời gian SQLite/PostgreSQL + phát cảnh báo an toàn phòng lab</td>
    <td>Chịu cảm biến hỏng (<code>-999 C</code>), số giả mạo, gói Wi-Fi đến trễ, giữ RAM gọn trên VPS 6 GB</td>
  </tr>
</tbody>
</table>

<p>Hãy nhìn cách <strong>Microkernel (Bài 3.3)</strong> và <strong>Đường ống (Bài 3.4)</strong> ghép cặp thành kiến trúc lai ngay bên trong LabFlow AI mà chưa cần tới một lời gọi mạng microservice nào:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bộ giải mã giao thức Microkernel (từ Bài 3.3)</div><div class="lz-nsub">Các plug-in giải mã gói tin đặc thù từng hãng (ESP32 MQTT, CSV Rigol, cân nối tiếp) thành một luồng <code>RawSensorPacket</code> thống nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 1 (Tester): Làm sạch, kiểm ngưỡng vật lý &amp; DLQ</div><div class="lz-nsub">Đẩy các gói thiếu <code>deviceId</code>, cảm biến đứt dây (<code>-999 C</code>) hay gói giả mạo (<code>9999 C</code>) sang Hàng đợi thư chết (DLQ); bóc bỏ trường thừa bằng DTO đóng băng theo danh sách cho phép.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 2 (Transformer): Quy đổi đơn vị &amp; Hiệu chuẩn</div><div class="lz-nsub">Chuyển đổi thuần khiết <code>F</code>/<code>K</code> &rarr; <code>C</code> và cộng sai số hiệu chuẩn riêng của từng thiết bị mà không sửa đối tượng đầu vào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 3 (Nhánh lưu kho Tap) &amp; Trạm 4 (Tester bất thường)</div><div class="lz-nsub">Ghi mọi bản ghi sạch đã hiệu chuẩn vào <code>node:sqlite</code> (kho thô phát lại được) đồng thời đẩy tiếp luồng sang bộ lọc quá nhiệt (<code>&gt;= 70 C WARN</code>, <code>&gt;= 90 C CRITICAL</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 5 (Consumer) — hoặc tái sử dụng 0 dòng sửa cho ETL</div><div class="lz-nsub">Phát cảnh báo an toàn trực tiếp ở Luồng A — hoặc tháo Trạm 3–5, cắm bộ xuất CSV ngay sau Trạm 1–2 ở Luồng B mà không sửa một dòng nào trong hai bộ lọc đầu.</div></div></div>
</div>

<div class="note-ct"><strong>Bằng chứng thực tế từ <code>cuongthai.com</code> &amp; Amazon Prime Video (2023):</strong>
<ul>
  <li><strong>Trên <code>cuongthai.com</code>:</strong> (1) Vì không model nào của cổng LLM đọc được tệp PDF gốc, backend chạy một đường ống nhỏ: rút văn bản thô từ PDF trước rồi mới đẩy văn bản đó sang chặng gọi LLM (đổi việc mất bố cục/ảnh lấy việc đọc được ổn định). (2) Vì Cloudflare cắt đứt các request HTTP chạy quá ~100–125 giây (lỗi 524), những đường ống xử lý AI hay media chạy lâu không thể giữ một request chờ đồng bộ mà phải stream chữ dần hoặc đẩy sang tác vụ nền. (3) Vì <code>cuongthai.com</code> vận hành trên một VPS 6 GB RAM trong khi ảnh/video nằm trên Cloudflare R2, các đường ống media phải chảy qua bộ đệm có trần thay vì nạp trọn tệp nặng hàng trăm MB vào RAM Node.js.</li>
  <li><strong>Sự cố/câu chuyện ngành — Dịch vụ giám sát âm thanh/video của Amazon Prime Video (blog kỹ thuật chính thức Prime Video Tech, 2023):</strong> Hệ thống giám sát lỗi hình ảnh/âm thanh này thực chất là một <strong>đường ống xử lý media</strong> kinh điển (bộ chuyển đổi media &rarr; các bộ lọc phát hiện lỗi &rarr; bộ gom kết quả). Thiết kế phân tán ban đầu đặt mỗi bộ lọc thành một bước serverless/microservice riêng, truyền khung hình trung gian qua Amazon S3 và điều phối bằng AWS Step Functions — khiến chi phí I/O S3 và chuyển trạng thái tăng vọt khi tải lớn. Khi đội Prime Video gom các chặng đường ống đó về chạy chung một tiến trình (khung hình chảy trong RAM qua ống nội bộ thay vì ghi–đọc S3 giữa các trạm), đội ngũ cho biết chi phí hạ tầng cho riêng luồng giám sát này giảm hơn 90% (đây không phải kết luận "nguyên khối lúc nào cũng rẻ hơn microservices", mà là bài học đắt giá rằng <strong>chi phí vận chuyển qua ống dẫn</strong> giữa các bộ lọc có thể nuốt sạch ngân sách!).</li>
</ul></div>

<div class="callout danger"><p><strong>Góc kẻ xấu / Bảo mật — Ba cách kẻ tấn công và phần cứng hỏng đánh sập một đường ống viết ẩu:</strong></p>
<ul>
  <li><strong>1. Tấn công từ chối dịch vụ bằng gói tin độc (<em>Poison-packet DoS</em>):</strong> Chỉ cần một gói cảm biến lỗi (rỗng <code>deviceId</code>, <code>NaN</code> hoặc <code>9999 C</code>) gây ngoại lệ không bắt trong Bộ biến đổi, cả vòng lặp tiêu thụ dừng chết — mọi phòng lab khoẻ mạnh khác đều mất cảnh báo quá nhiệt. <em>Cách phòng:</em> Đặt <strong>Bộ kiểm lọc (Tester) + Hàng đợi thư chết (DLQ)</strong> ở ngay Trạm 1 để cách ly gọn gói độc mà không làm đứt dòng chảy của các gói lành (chứng minh ở Demo 1 &amp; Demo 3 Cổng 3).</li>
  <li><strong>2. Luồn trường ẩn (nhồi thuộc tính lạ) &amp; bom giải nén (<em>Decompression bomb</em>):</strong> Chuyển nguyên gói JSON không tin cậy bằng spread (<code>{ ...rawInput }</code>) không gây đầu độc prototype (spread chỉ tạo thuộc tính own trên đối tượng mới; đầu độc prototype là lỗi khác phát sinh từ merge/assign đệ quy không kiểm soát với khoá <code>__proto__</code>), nhưng nó vẫn làm lọt các trường lạ xuống những chặng sau, log hoặc câu lệnh cập nhật CSDL. Tương tự, luồng nén không kiểm kích thước (tệp nén 100 KB bung ra hàng GB ảnh/chữ) có thể ép HĐH giết container vì hết RAM (<code>Exited 137</code>). <em>Cách phòng:</em> Tạo lại DTO bất biến theo <strong>danh sách trường cho phép (allowlist)</strong> ở Trạm 1 (gạt sạch trường <code>extra</code> lạ), đặt trần byte/độ phân giải và bật <strong>áp suất ngược</strong> (<code>highWaterMark</code>).</li>
  <li><strong>3. Rò rỉ dữ liệu nhạy cảm qua ống trung gian &amp; log DLQ:</strong> Ghi nguyên văn gói thô (lẫn token hoặc dữ liệu cá nhân sinh viên) ra tệp tạm trên đĩa hay bảng DLQ không che chắn sẽ làm lộ bí mật. <em>Cách phòng:</em> Truyền qua ống trong RAM thay vì tạo tệp tạm trên đĩa khi có thể, và chỉ lưu ảnh chụp chẩn đoán đã che thông tin nhạy cảm vào DLQ.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nối chuỗi <code>.pipe()</code> cũ của Node.js không dọn lỗi, hoặc nạp cả tập dữ liệu vào một mảng Array!</strong> Hai lỗi kinh điển hay làm sập server Node.js chạy thật: (1) đọc tệp CSV 500 MB hay 100.000 dòng cảm biến bằng <code>const all = await loadAll()</code> rồi <code>.filter().map()</code> sẽ nhồi cả cục vào RAM cùng lúc; (2) viết chuỗi cũ <code>source.pipe(stage1).pipe(sink)</code> <strong>KHÔNG</strong> tự chuyển tiếp lỗi hay huỷ các luồng phía trên khi <code>sink</code> gãy, gây rò rỉ bộ nhớ và file descriptor âm thầm. Luôn ghép stream Node.js bằng <code>pipeline(source, stage1, sink)</code> từ <code>node:stream/promises</code> (Demo 1 Luồng C) — nó vừa ép backpressure theo <code>highWaterMark</code> vừa tự dọn sạch mọi trạm khi có lỗi.</p></div>

<h3>3. Giới hạn của kiến trúc Đường ống: khi cần trạng thái, dữ liệu đến trễ và giao dịch tương tác</h3>
<p>Đường ống chạy êm ru chừng nào mỗi món hàng tự đủ thông tin để quyết định — hệt như <strong>băng chuyền máy soi X-quang ở sân bay</strong> soi từng chiếc vali độc lập. Bây giờ thử yêu cầu nhân viên máy soi: <em>"Hãy nhớ toàn bộ vali đã đi qua trong 30 ngày qua và báo ngay nếu hai hành khách trên hai chuyến bay khác nhau mang hai nửa khớp nhau của một thiết bị cấm!"</em> Lập tức băng chuyền đứng khựng! Người soi phải có cuốn sổ nhớ khổng lồ, một đồng hồ chuẩn, và luật xử lý những chiếc vali bay nối chuyến đến trễ.</p>

<p>Trong kiến trúc phần mềm, <strong>trạng thái (<em>state</em>)</strong> chính là ranh giới giới hạn lớn nhất của phong cách Đường ống. Hễ một bộ lọc phải nhớ lại bản ghi trước, ghép chéo nhiều luồng hoặc hoàn tác đồng bộ, độ phức tạp lập tức leo thang qua 4 nấc:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nấc 1: Không trạng thái<br>(Đất vàng của Đường ống)</span><span class="lz-v">Kiểm hợp lệ từng bản ghi, chuẩn hoá lược đồ, đổi đơn vị, che PII, lọc ngưỡng cảnh báo, co kích thước ảnh. Bộ nhớ bằng 0 giữa các bản ghi; cực dễ test, chạy song song và khởi động lại.</span></div>
  <div class="lz-layer"><span class="lz-k">Nấc 2: Trạng thái cục bộ có trần<br>(Dùng được nếu khoá trần)</span><span class="lz-v">Cửa sổ trung bình ngắn (vd: trung bình 60 giây theo cảm biến) hoặc khử trùng gần đây. Chỉ an toàn trong đường ống khi có trần <code>maxEntries</code>, <strong>mốc nước (<em>watermark</em>)</strong> theo thời gian sự kiện và <strong>luồng rẽ dữ liệu trễ (<em>late-event side output</em>)</strong> (Demo 2).</span></div>
  <div class="lz-layer"><span class="lz-k">Nấc 3: Trạng thái bền vững ngoài RAM<br>(Checkpointed / Stream Engine)</span><span class="lz-v">Ghép luồng kéo dài nhiều giờ, ETL tài chính không được lệch, hay lô hàng triệu dòng chạy tiếp khi sập. Phải đẩy trạng thái ra mốc lưu SQLite/PostgreSQL/Redis, <code>JobRepository</code> của Spring Batch, hoặc động cơ xử lý luồng phân tán (bài sắp ra mắt <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Kafka 8.1 — Kafka Streams</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Nấc 4: Giao dịch ACID tương tác<br>(SAI phong cách với Đường ống!)</span><span class="lz-v">Nghiệp vụ hai chiều như LabFlow: <em>"Kiểm chứng chỉ an toàn + kiểm phòng trống + giữ chỗ + trừ hạn mức + trả mã Đặt phòng ngay lập tức"</em>. Tuyệt đối KHÔNG ép vào ống dẫn một chiều — hãy đặt ở <strong>Modular Monolith (3.2)</strong> / <strong>lõi Hexagonal (5.1)</strong>!</span></div>
</div>

<p><strong>Giải nghĩa nhanh hai khái niệm vừa gặp ở Nấc 2:</strong> <strong>Thời gian sự kiện (<em>event time</em>)</strong> là thời điểm cảm biến thật sự đo dữ liệu ngoài phòng lab (vd: <code>10:00:25</code>), khác với <em>thời gian xử lý (processing time)</em> là lúc máy chủ nhận được gói tin sau khi rớt Wi-Fi (vd: <code>10:01:10</code>). <strong>Mốc nước (<em>watermark</em>)</strong> (vd: <code>watermark = maxEventTime - 30s</code>) là đồng hồ trượt chỉ dùng để quyết định <em>lúc nào đóng cửa sổ thời gian</em>: một gói vẫn được nhận chừng nào cửa sổ chứa nó còn mở (<code>windowEnd &gt; watermark</code>), và chỉ bị coi là quá trễ khi cửa sổ đã đóng (<code>windowEnd &le; watermark</code>). Hãy xem trục thời gian 6 gói <code>E-01</code>…<code>E-06</code> của Demo 2 trên cửa sổ 60 giây <code>[10:00, 10:01)</code> (<code>windowEnd = 10:01:00</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">E-01 · 10:00:05</span><span class="lz-t">wm 09:59:35 &rarr; Mở</span><span class="lz-d"><code>10:01:00 &gt; 09:59:35</code> &rarr; nhận vào <code>[10:00, 10:01)</code> (<code>40 C</code>).</span></div>
  <div class="lz-step"><span class="lz-k">E-02 · 10:00:20</span><span class="lz-t">wm 09:59:50 &rarr; Mở</span><span class="lz-d"><code>10:01:00 &gt; 09:59:50</code> &rarr; nhận vào <code>[10:00, 10:01)</code> (<code>44 C</code>).</span></div>
  <div class="lz-step"><span class="lz-k">E-03 · 10:01:10</span><span class="lz-t">wm 10:00:40 &rarr; Vẫn mở</span><span class="lz-d">Mở <code>[10:01, 10:02)</code>; đẩy <code>wm = 10:00:40 &lt; 10:01:00</code> nên <code>[10:00, 10:01)</code> chưa đóng.</span></div>
  <div class="lz-step"><span class="lz-k">E-04 · 10:00:25</span><span class="lz-t">wm 10:00:40 &rarr; Nhận</span><span class="lz-d">Trễ 45s sau <code>E-03</code> (&gt; 30s), nhưng vẫn nhận vì <code>windowEnd 10:01:00 &gt; 10:00:40</code>!</span></div>
  <div class="lz-step"><span class="lz-k">E-05 · 10:01:35</span><span class="lz-t">wm 10:01:05 &rarr; Đóng</span><span class="lz-d"><code>wm = 10:01:05 &ge; 10:01:00</code> &rarr; đóng &amp; xuất <code>[10:00, 10:01)</code> (<code>avg=44C</code>).</span></div>
  <div class="lz-step"><span class="lz-k">E-06 · 10:00:12</span><span class="lz-t">wm 10:01:05 &rarr; Trễ</span><span class="lz-d"><code>windowEnd 10:01:00 &le; 10:01:05</code> (đã đóng) &rarr; rẽ sang <code>lateSideOutput</code>.</span></div>
</div>

<p>Bốn kiểu gãy cụ thể khi đụng trạng thái (hai kiểu đầu được đo trực tiếp bằng số liệu thật ở Demo 2):</p>
<ol>
  <li><strong>Trạng thái trong RAM không có trần &rarr; chắc chắn chết OOM:</strong> Một dev tiện tay viết <code>const seen = new Set()</code> trong bộ lọc khử trùng. Unit test 10 dòng chạy xanh. Lên production, sau 2.000 sự kiện (Demo 2 Thí nghiệm 1), <code>seen</code> ôm đủ 1.600 khoá duy nhất — chạy 3 tháng IoT liên tục là ăn cạn 6 GB RAM VPS rồi chết <code>Exited 137</code>. Cách giải: khoá trần cứng (<code>BoundedDedupeFilter(maxEntries)</code> có chính sách đẩy cũ) hoặc đẩy sang kho ngoài có TTL (Redis/CSDL).</li>
  <li><strong>Sự kiện đến lệch thứ tự &amp; đến trễ làm sai lệch cửa sổ thời gian:</strong> Ngoài phòng lab thật, mạch ESP32 rớt Wi-Fi vài chục giây rồi mới xả dồn gói tin cũ về sau 45 giây hoặc 10 phút. Bộ lọc không trạng thái hoàn toàn bó tay với trung bình trượt 1 phút; còn nếu gom theo giờ máy chủ (<em>processing time</em>) thì gói đo lúc <code>10:00:25</code> bị ném nhầm sang cửa sổ <code>10:01</code>! Đường ống chuẩn gom theo <strong>thời gian sự kiện (<em>event time</em>)</strong> và dùng <strong>mốc nước (<em>watermark</em>)</strong> (<code>maxEventTime - 30s</code>) chỉ để quyết định <em>lúc nào đóng cửa sổ</em>: bất kỳ gói nào mà cửa sổ chứa nó vẫn còn mở (<code>windowEnd &gt; watermark</code>) đều được nhận — kể cả <code>E-04</code> trễ 45 giây sau <code>E-03</code> — còn gói đến khi cửa sổ đã đóng (<code>windowEnd &le; watermark</code>, như <code>E-06</code>) được rẽ sang <strong>nhánh dữ liệu trễ (<em>late-event side output</em>)</strong> để không âm thầm làm hỏng số trung bình đã công bố.</li>
  <li><strong>Tra cứu chéo bản ghi (bẫy N+1 CSDL bên trong bộ lọc):</strong> Gọi <code>await prisma.device.findUnique(...)</code> ngay trong bộ lọc chạy 10.000 gói/phút biến một đường ống siêu nhanh thành búa tạ nện vào PostgreSQL. Cách giải: nạp sẵn bảng tra cứu nhỏ (như bảng sai số hiệu chuẩn của LabFlow), gom tra cứu theo lô nhỏ (micro-batch), hoặc tách chặng làm giàu có cache riêng.</li>
  <li><strong>Không có cơ chế hoàn tác đồng bộ hai chiều:</strong> Ống dẫn chỉ chảy tới; khi Trạm 4 lỗi trong một luồng đặt phòng tương tác, không có giao dịch ACID tự động quay lui Trạm 1–3. Hãy dùng Đường ống cho xử lý dòng dữ liệu, không dùng thay cho luồng CRUD giao dịch!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng cửa sổ có trạng thái trong RAM tự sống sót qua lần restart!</strong> Ngay cả <code>WatermarkedTumblingWindow</code> có trần bộ nhớ chạy trong RAM Node.js cũng sẽ mất sạch các thùng đang mở dở nếu container Docker khởi động lại giữa phút lúc deploy. Chính vì vậy Demo 1 đặt <strong>Nhánh lưu kho (Archive Tap)</strong> ghi mọi bản ghi sạch vào SQLite/PostgreSQL <em>trước khi</em> chạy các bộ gom trạng thái phía sau: nếu sự cố quét sạch RAM, bạn chỉ cần phát lại từ kho lưu thô chứ không bao giờ mất lịch sử an toàn phòng lab.</p></div>

<h3>4. Bên Spring Boot và Java: từ JDK 21 Stream tới Spring Batch và Spring Integration</h3>
<p>Ở hệ sinh thái Java / Spring Boot, phong cách Ống dẫn và Bộ lọc xuất hiện ở ba tầng quy mô — từ luồng lười trong bộ nhớ tới đường ống ETL doanh nghiệp có mốc khôi phục:</p>

<table>
<thead>
  <tr>
    <th>Cơ chế Đường ống</th>
    <th>Node.js / TypeScript (Demo 1–3)</th>
    <th>Java 21 / Spring Boot (Demo 4 &amp; đoạn dưới)</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Đường ống lười trong RAM</strong></td>
    <td>Generator <code>AsyncIterable</code> &amp; <code>node:stream/promises</code> <code>pipeline()</code></td>
    <td><code>java.util.stream.Stream</code> (đường ống kéo lười, Demo 4; xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Java Core 6.2</a>)</td>
  </tr>
  <tr>
    <td><strong>DTO bất biến trên ống</strong></td>
    <td>Interface <code>readonly</code> + <code>Object.freeze(...)</code></td>
    <td>Java <code>record</code> (bất biến mặc định, Demo 4)</td>
  </tr>
  <tr>
    <td><strong>Chuỗi bộ lọc HTTP</strong></td>
    <td>Chuỗi middleware Express (<code>req, res, next</code>)</td>
    <td>Servlet <code>Filter</code> &amp; <code>SecurityFilterChain</code> của Spring Security (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-9-1-security-filter-chain">Spring Boot 9.1</a>)</td>
  </tr>
  <tr>
    <td><strong>ETL / Batch có mốc khôi phục</strong></td>
    <td>Worker gom lô + bảng checkpoint trong CSDL / BullMQ</td>
    <td><strong>Spring Batch</strong> (<code>ItemReader &rarr; ItemProcessor &rarr; ItemWriter</code> + commit theo chunk + <code>JobRepository</code> chạy tiếp khi lỗi)</td>
  </tr>
  <tr>
    <td><strong>Ống kênh thông điệp</strong></td>
    <td>Worker nối hàng đợi giữa các hàm bộ lọc</td>
    <td><strong>Spring Integration</strong> (<code>IntegrationFlow</code>, ống <code>MessageChannel</code>, <code>filter()</code>, <code>transform()</code>, <code>handle()</code>)</td>
  </tr>
</tbody>
</table>

<p>Khi một backend Java cần đường ống ETL chạy lại được từ mốc lỗi (ví dụ xử lý 500.000 dòng cảm biến LabFlow mỗi đêm, commit theo từng lô và bỏ qua dòng độc sang listener ghi DLQ), <strong>Spring Batch</strong> mã hoá thẳng kiến trúc Pipes and Filters vào API xử lý theo chunk:</p>

<p><em>(Đoạn mã Spring Batch chỉ để minh hoạ — không chạy trong bài vì môi trường soạn không cài gói Spring Batch; hành vi kiến trúc tương đương bằng JDK 21 <code>Stream</code> lười với <code>record</code> bất biến, định tuyến DLQ và cửa sổ trượt có trần đã chạy thật ở Demo 4 bên dưới.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Chỉ minh hoạ (không chạy trong sandbox — cần Spring Boot + Spring Batch)</span>
package com.labflow.telemetry.batch;

import org.springframework.batch.core.Step;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.item.ItemProcessor;
import org.springframework.batch.item.ItemReader;
import org.springframework.batch.item.ItemWriter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration
public class TelemetryEtlStepConfig {

    @Bean
    public Step calibrateTelemetryStep(
            JobRepository jobRepository,
            PlatformTransactionManager txManager,
            ItemReader&lt;RawPacket&gt; sensorReader,
            ItemProcessor&lt;RawPacket, CalibratedSample&gt; validateAndCalibrateProcessor,
            ItemWriter&lt;CalibratedSample&gt; postgresArchiveWriter,
            PoisonPacketSkipListener dlqSkipListener) {

        return new StepBuilder("calibrateTelemetryStep", jobRepository)
            <span class="tok-comment">// Chunk 100 dòng đóng vai trò trần áp suất ngược RAM và giao dịch</span>
            .&lt;RawPacket, CalibratedSample&gt;chunk(100, txManager)
            .reader(sensorReader)
            .processor(validateAndCalibrateProcessor)
            .writer(postgresArchiveWriter)
            .faultTolerant()
            .skip(InvalidSensorPacketException.class)
            .skipLimit(500)
            .listener(dlqSkipListener)
            .build();
    }
}</code></pre>

<p>Hãy để ý cách Spring Batch giải quyết thẳng các giới hạn trạng thái ở Mục 3: <code>chunk(100, txManager)</code> khoá trần bộ nhớ và chốt giao dịch theo từng lô 100 dòng, <code>JobRepository</code> lưu mốc tiến độ vào SQL để nếu máy sập giữa chừng có thể chạy nối tiếp chứ không xử lý lại từ dòng 1, còn <code>faultTolerant().skip(...).listener(dlqSkipListener)</code> rẽ dòng độc sang DLQ mà không làm gãy cả lô.</p>

<div class="callout warn"><p><strong>Cẩn thận — Hai điều kiện bắt buộc để skip và restart hoạt động đúng:</strong> (1) <code>skip(InvalidSensorPacketException.class)</code> chỉ kích hoạt khi reader/processor (hoặc writer) thật sự ném đúng lớp ngoại lệ đã khai báo (hoặc lớp con của nó) — nếu code nuốt lỗi hoặc ném một ngoại lệ khác chưa khai báo, cả step vẫn fail thay vì bỏ qua. (2) Chạy tiếp từ mốc lỗi (restart) <em>không</em> tự xảy ra với mọi <code>ItemReader</code> tuỳ ý: <code>JobRepository</code> chỉ biết đọc tiếp từ đâu nếu reader có trạng thái lưu được qua <code>ItemStream</code> (như <code>FlatFileItemReader</code> hay <code>JdbcPagingItemReader</code> ghi con trỏ vào <code>ExecutionContext</code>); nếu tự viết reader không lưu trạng thái, lần chạy lại sẽ đọc lại từ dòng 1.</p></div>

<h3>5. Chạy thử từng bước: Đường ống cảm biến LabFlow AI, Giới hạn trạng thái, Cổng CI và JDK 21</h3>
<p>Giờ bạn tự tay chạy và nhìn tận mắt từng bảo đảm của kiến trúc Đường ống. Toàn bộ mã nguồn nằm trong <code>chay/swarch-3-4-pipeline/</code>, không cần cài gói ngoài. Các bài demo dùng hai tính năng có sẵn của Node.js — chạy thẳng <code>.ts</code> (strip-types) và <code>node:sqlite</code> (ở Demo 1) — nên nếu đang dùng Node 22 LTS bản cũ hãy lưu ý đủ cả hai điều kiện: <strong>Node 22.6–22.12</strong> cần cả hai cờ <code>--experimental-strip-types --experimental-sqlite</code>; <strong>Node 22.13–22.17</strong> đã bỏ cờ SQLite nên chỉ cần <code>--experimental-strip-types</code>; <strong>Node 22.18+ / 23.6+</strong> chạy thẳng không cần cờ (lưu ý <code>node:sqlite</code> trên Node 22 LTS vẫn in cảnh báo <code>ExperimentalWarning</code> nhưng chạy bình thường, còn Node &lt; 22.5 chưa có <code>node:sqlite</code>). Mọi khối output dưới đây đều đo trên máy soạn (macOS arm64, Node v26.8.1, OpenJDK 21.0.9) — thời lượng trên máy bạn sẽ khác đôi chút.</p>

<p><strong>Cấu trúc thư mục trong <code>chay/swarch-3-4-pipeline/</code>:</strong></p>
<ul>
  <li><code>pipeline/types.ts</code> — hợp đồng DTO bất biến (<code>RawSensorPacket</code>, <code>ValidatedReading</code>, <code>CalibratedReading</code>, <code>AnomalyAlert</code>, <code>DeadLetterEntry</code>).</li>
  <li><code>pipeline/filters.ts</code> — các bộ lọc độc lập: Bộ phát, Bộ kiểm lọc bảo mật/ngưỡng vật lý (kèm DLQ), Bộ biến đổi hiệu chuẩn thuần khiết, Nhánh lưu kho SQLite, Bộ lọc quá nhiệt và Bộ tiêu thụ cảnh báo.</li>
  <li><code>pipeline/runner.ts</code> — bộ chạy <code>pipeline()</code> của <code>node:stream/promises</code> đo áp suất ngược <code>highWaterMark</code> thật trước một bộ tiêu thụ chậm.</li>
  <li><code>pipeline/stateful.ts</code> — đối chiếu <code>UnboundedDedupeFilter</code> với <code>BoundedDedupeFilter</code>, cùng <code>WatermarkedTumblingWindow</code> có luồng rẽ dữ liệu trễ.</li>
  <li><code>pipeline/auditor.ts</code> — bộ quét tĩnh kiến trúc Đường ống bắt 3 lỗi: móc nối giữa hai bộ lọc, biến toàn cục không trần và sửa trực tiếp dữ liệu đầu vào.</li>
  <li><code>bad-pipeline/coupled-filter.ts</code> — mẫu phản diện cố tình vi phạm cả ba luật để thử bộ quét.</li>
</ul>

<h4>Demo 1 — Đường ống cảm biến LabFlow AI 4 chặng, tái sử dụng 0 dòng sửa cho ETL &amp; đo backpressure thật</h4>
<p>Nhìn độ gọn sạch và độc lập của Bộ biến đổi hiệu chuẩn trong <code>pipeline/filters.ts</code> — không import bộ lọc nào khác, không sửa đối tượng cũ, trả về DTO đóng băng <code>Object.freeze(...)</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// chay/swarch-3-4-pipeline/pipeline/filters.ts (trích đoạn)</span>
export function createCalibrationTransformer(
  deviceOffsetsC: Readonly&lt;Record&lt;string, number&gt;&gt;,
): AsyncFilter&lt;ValidatedReading, CalibratedReading&gt; {
  return async function* calibrateStage(input) {
    for await (const reading of input) {
      const celsius =
        reading.unit === 'F'
          ? ((reading.rawValue - 32) * 5) / 9
          : reading.unit === 'K'
            ? reading.rawValue - 273.15
            : reading.rawValue;

      const offset = deviceOffsetsC[reading.deviceId] ?? 0;
      const calibrated = Math.round((celsius + offset) * 100) / 100;

      yield Object.freeze({
        packetId: reading.packetId,
        deviceId: reading.deviceId,
        labRoom: reading.labRoom,
        timestampMs: reading.timestampMs,
        valueC: calibrated,
        calibrationOffsetC: offset,
      });
    }
  };
}</code></pre>

<p>Chạy Demo 1:</p>
<pre><code class="language-bash">node chay/swarch-3-4-pipeline/01-labflow-sensor-pipeline.ts</code></pre>

<div class="out">=== FLOW A: LabFlow AI 4-Stage Sensor Telemetry Pipeline (with DLQ + SQLite) ===
Input packets: 7 | Archived clean rows: 4 | DLQ rejected: 3 | Alerts: 3
  [SQLITE] PKT-01 ESP32-EE-01 (LAB-EE-301) -&gt; 23.7 C (offset -0.8)
  [SQLITE] PKT-02 ESP32-EE-02 (LAB-EE-301) -&gt; 84 C (offset -1)
  [SQLITE] PKT-05 CHEM-KILN-01 (LAB-CHEM-105) -&gt; 95.5 C (offset 0.5)
  [SQLITE] PKT-07 ESP32-EE-01 (LAB-EE-301) -&gt; 73 C (offset -0.8)
  [DLQ]    PKT-03 stage=validate reason=MISSING_DEVICE_ID
  [DLQ]    PKT-04 stage=validate reason=OUT_OF_PHYSICAL_RANGE:-999.0C
  [DLQ]    PKT-06 stage=validate reason=OUT_OF_PHYSICAL_RANGE:9999.0C
  [ALERT]  PKT-02 WARN ESP32-EE-02 -&gt; 84 C (TEMP_WARN_84C_GE_70C)
  [ALERT]  PKT-05 CRITICAL CHEM-KILN-01 -&gt; 95.5 C (TEMP_CRITICAL_95.5C_GE_90C)
  [ALERT]  PKT-07 WARN ESP32-EE-01 -&gt; 73 C (TEMP_WARN_73C_GE_70C)

=== FLOW B: Zero-Edit Filter Reuse in a Second ETL Pipeline (Lab CSV Export) ===
packet_id,lab_room,device_id,calibrated_c
PKT-01,LAB-EE-301,ESP32-EE-01,23.7
PKT-02,LAB-EE-301,ESP32-EE-02,84
PKT-05,LAB-CHEM-105,CHEM-KILN-01,95.5
PKT-07,LAB-EE-301,ESP32-EE-01,73
ETL exported 4 rows (DLQ diverted: 3)

=== FLOW C: Node.js stream/promises pipeline() Backpressure Measurement ===
Total items=40 | highWaterMark=4 | peakInFlight=15 | pauseEvents=37 | processed=40
Memory bound check: peakInFlight (15) &lt;&lt; totalItems (40) -&gt; backpressure prevented buffering all 40 items in RAM!</div>

<p>Đọc kỹ Luồng C: vì sao <code>highWaterMark = 4</code> mà <code>peakInFlight = 15</code>? Trước hết, các stream trong <code>pipeline/runner.ts</code> chạy ở chế độ đối tượng (<code>objectMode: true</code>), nên <code>highWaterMark = 4</code> của <code>Readable</code>/<code>Transform</code>/<code>Writable</code> đếm theo <strong>số đối tượng (4 object)</strong> chứ không phải 4 byte! Thứ hai, ba stream nối tiếp nhau thực tế tạo thành <strong>bốn ngăn đệm nội bộ</strong> — vì <code>Transform</code> là stream hai mặt (<code>Duplex</code>) có cả ngăn ghi đầu vào lẫn ngăn đọc đầu ra:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ngăn đệm 1</span><span class="lz-t"><code>producer</code> (Readable)</span><span class="lz-d">Giữ tối đa <code>4</code> object trước khi <code>push()</code> trả <code>false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Ngăn đệm 2</span><span class="lz-t"><code>transform</code> (Writable)</span><span class="lz-d">Hàng đợi đầu vào giữ tối đa <code>4</code> object chờ biến đổi.</span></div>
  <div class="lz-step"><span class="lz-k">Ngăn đệm 3</span><span class="lz-t"><code>transform</code> (Readable)</span><span class="lz-d">Hàng đợi đầu ra giữ tối đa <code>4</code> object đã biến đổi.</span></div>
  <div class="lz-step"><span class="lz-k">Ngăn đệm 4</span><span class="lz-t"><code>slowConsumer</code> (Writable)</span><span class="lz-d">Giữ tối đa <code>4</code> object chờ đầu tiêu thụ chậm xử lý xong.</span></div>
</div>

<p>Bốn ngăn &times; 4 object tạo trần <strong>~16 object đang bay trong ống cùng lúc</strong>, và <strong><code>15</code> là con số đo thực tế trong lần chạy này</strong> chứ không phải một hằng số cố định (tuỳ nhịp lịch của event loop, số đo có thể dao động quanh trần ~16). Điều then chốt là RAM giữ <strong>hằng số <code>O(số ngăn đệm &times; highWaterMark)</code></strong> chứ không phình theo <code>totalItems</code> — dù bạn bơm 40 gói hay 400.000 gói, đầu phát vẫn tự tạm dừng (<code>pauseEvents=37</code>) mỗi khi đầu tiêu thụ chậm bị đầy!</p>

<h4>Demo 2 — Giới hạn khi có trạng thái: rò RAM, dữ liệu đến trễ/watermark &amp; quét ranh giới tĩnh</h4>
<p>Chạy Demo 2 để xem tận mắt sự khác biệt giữa bộ khử trùng không trần vs có trần, cách cửa sổ 60 giây dùng watermark 30 giây xử lý gói đến trễ, và bộ quét tĩnh bắt lỗi ở <code>bad-pipeline/</code>:</p>

<pre><code class="language-bash">node chay/swarch-3-4-pipeline/02-stateful-limits-and-backpressure.ts</code></pre>

<div class="out">=== EXPERIMENT 1: Unbounded Stateful Filter vs Bounded Capacity Cap (2,000 events) ===
Unbounded filter: accepted=1600 | retainedKeysInRAM=1600 (grows forever -&gt; OOM risk!)
Bounded filter:   accepted=1600 | retainedKeysInRAM=64 (capped &lt;= 64) | evictedOldKeys=1536

=== EXPERIMENT 2: Out-of-Order Late Events &amp; Watermarked 60s Tumbling Window ===
  [E-01] eventTime=10:00:05 temp=40C watermark=09:59:35 -&gt; ACCEPTED_INTO_WINDOW
  [E-02] eventTime=10:00:20 temp=44C watermark=09:59:50 -&gt; ACCEPTED_INTO_WINDOW
  [E-03] eventTime=10:01:10 temp=50C watermark=10:00:40 -&gt; ACCEPTED_INTO_WINDOW
  [E-04] eventTime=10:00:25 temp=48C watermark=10:00:40 -&gt; ACCEPTED_INTO_WINDOW
  [E-05] eventTime=10:01:35 temp=52C watermark=10:01:05 -&gt; ACCEPTED_INTO_WINDOW
  [E-06] eventTime=10:00:12 temp=99C watermark=10:01:05 -&gt; ROUTED_TO_LATE_SIDE_OUTPUT
Emitted window aggregates:
  [WINDOW] ESP32-CHEM-01 [10:00:00, 10:01:00) count=3 avg=44C max=48C
  [WINDOW] ESP32-CHEM-01 [10:01:00, 10:02:00) count=2 avg=51C max=52C
Late-event side output (never corrupts published windows):
  [LATE]   E-06 ESP32-CHEM-01 eventTime=10:00:12 watermark=10:01:05 reason=WINDOW_CLOSED_BEHIND_WATERMARK(1796551260000&lt;=1796551265000)

=== EXPERIMENT 3: Static Pipeline Boundary Audit (pipeline/ vs bad-pipeline/) ===
[AUDIT pipeline] scannedFiles=5 verdict=PASS (0 violations)
[AUDIT bad-pipeline] scannedFiles=1 verdict=FAIL (3 violations)
  - [FILTER_TO_FILTER_COUPLING] bad-pipeline/coupled-filter.ts: Imports concrete filter module "../pipeline/filters.ts" directly instead of composing via pipes
  - [UNBOUNDED_GLOBAL_STATE] bad-pipeline/coupled-filter.ts: Module-level mutable collection declared: const unboundedGlobalCache = new Map&lt;string, RawSensorPacket&gt;();
  - [IN_PLACE_INPUT_MUTATION] bad-pipeline/coupled-filter.ts: Mutates incoming packet/reading object in place instead of emitting a new immutable DTO

=== ARCHITECTURAL FIT VERDICT ===
  - Stateless per-record cleaning/calibration/filtering -&gt; PIPELINE FIT: HIGH
  - Bounded windowed aggregation with watermark + side output -&gt; PIPELINE FIT: MEDIUM (requires explicit state caps &amp; checkpointing)
  - Interactive lab-room booking with ACID rollback &amp; cross-table quota -&gt; PIPELINE FIT: POOR (use Modular Monolith / Hexagonal!)</div>

<p>Theo dõi từng bước Thí nghiệm 2 (khớp với trục thời gian ở Mục 3): hãy nhớ <code>watermark = maxEventTime - 30s</code> chỉ quyết định <em>lúc nào đóng cửa sổ</em> — gói được nhận chừng nào cửa sổ chứa nó còn mở (<code>windowEnd &gt; watermark</code>), và chỉ bị coi là quá trễ khi <code>windowEnd &le; watermark</code>. Khi <code>E-03</code> (<code>10:01:10</code>) tới, mốc nước nhích lên <code>10:00:40</code>. Kế tiếp, <code>E-04</code> (<code>10:00:25</code>, <code>48 C</code>) đến <strong>trễ 45 giây so với <code>E-03</code></strong> (lớn hơn độ trễ 30 giây của watermark!), nhưng nó vẫn được nhận vì cửa sổ <code>[10:00, 10:01)</code> chưa đóng (<code>windowEnd 10:01:00 &gt; watermark 10:00:40</code>), cho ra <code>count=3 avg=44C max=48C</code>. Ngay khi <code>E-05</code> (<code>10:01:35</code>) đẩy mốc nước lên <code>10:01:05</code>, điều kiện <code>10:01:00 &le; 10:01:05</code> đóng và xuất cửa sổ <code>[10:00, 10:01)</code>. Sau đó <code>E-06</code> (<code>10:00:12</code>, <code>99 C</code>) mới tới: lúc này cửa sổ chứa nó đã đóng (<code>windowEnd &le; watermark</code>), nên nó <strong>không</strong> âm thầm sửa hỏng con số <code>44 C</code> đã công bố, mà đi thẳng vào <code>lateSideOutput</code> để kiểm toán/đối soát riêng!</p>

<h4>Demo 3 — Hàm kiểm kiến trúc tự động (Fitness Functions) trong CI bằng <code>node:test</code> (6 cổng)</h4>
<p>Biến toàn bộ luật tĩnh lẫn luật runtime thành 6 cổng kiểm tự động trong CI, chặn ngay mọi PR làm hỏng tính độc lập, làm rò RAM hay gãy DLQ:</p>

<pre><code class="language-bash">node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts</code></pre>

<div class="out">✔ Gate 1: Clean pipeline/ filters have 0 coupling, 0 unbounded globals, and 0 in-place mutations (2.540417ms)
✔ Gate 2: Static auditor catches filter-to-filter coupling, unbounded global Map, and in-place mutation in bad-pipeline/ (0.54775ms)
✔ Gate 3: Poison-packet resilience routes malformed/spoofed frames to DLQ without halting healthy frames (0.26325ms)
✔ Gate 4: Calibration transformer is pure and never mutates the upstream DTO (0.110875ms)
✔ Gate 5: Node.js stream pipeline enforces backpressure below total item count (40.261917ms)
✔ Gate 6: Stateful window filter respects memory cap and routes expired late events to side output (0.438333ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 132.970875</div>

<h4>Demo 4 — Đường ống <code>Stream</code> lười bằng JDK 21 thuần với <code>record</code> bất biến &amp; cửa sổ trượt có trần</h4>
<p>Bên Java 21, kiểu <code>record</code> bất biến cùng các hàm <code>Function</code>/<code>Predicate</code> độc lập ánh xạ 1-đối-1 với bản TypeScript. Luồng <code>Stream</code> lười kéo từng phần tử đi trọn dây chuyền rồi mới lấy phần tử kế tiếp:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java (trích đoạn)</span>
List&lt;LabAlert&gt; alerts = producer.stream()
    .map(validateFilter(dlq))
    .flatMap(Optional::stream)
    .map(calibrateFilter(offsets))
    .peek(calibratedArchive::add)
    .filter(anomalyPredicate(70.0))
    .map(s -&gt; new LabAlert(
        s.packetId(), s.deviceId(), s.labRoom(), s.valueC(),
        s.valueC() &gt;= 90.0 ? "CRITICAL" : "WARN"))
    .toList();</code></pre>

<p>Chạy Demo 4 (bằng JDK 21):</p>
<pre><code class="language-bash">java chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java</code></pre>

<div class="out">=== JDK 21 Lazy Stream Pipeline (Producer -&gt; Validate -&gt; Calibrate -&gt; Anomaly -&gt; Consumer) ===
  [CLEAN] PKT-01 ESP32-EE-01 (LAB-EE-301) -&gt; 23.70 C
  [CLEAN] PKT-02 ESP32-EE-02 (LAB-EE-301) -&gt; 84.00 C
  [CLEAN] PKT-05 CHEM-KILN-01 (LAB-CHEM-105) -&gt; 95.50 C
  [CLEAN] PKT-06 ESP32-EE-01 (LAB-EE-301) -&gt; 73.00 C
  [DLQ]   PKT-03 reason=MISSING_DEVICE_ID
  [DLQ]   PKT-04 reason=OUT_OF_RANGE:-999.0C
  [ALERT] PKT-02 WARN ESP32-EE-02 -&gt; 84.00 C
  [ALERT] PKT-05 CRITICAL CHEM-KILN-01 -&gt; 95.50 C
  [ALERT] PKT-06 WARN ESP32-EE-01 -&gt; 73.00 C
=== Bounded Stateful Sliding-Window Filter (windowSize=3) ===
  step=1 value=24.0C window=[24.0] rollingAvg=24.00C
  step=2 value=26.0C window=[24.0, 26.0] rollingAvg=25.00C
  step=3 value=28.0C window=[24.0, 26.0, 28.0] rollingAvg=26.00C
  step=4 value=40.0C window=[26.0, 28.0, 40.0] rollingAvg=31.33C
  step=5 value=74.0C window=[28.0, 40.0, 74.0] rollingAvg=47.33C
Summary: clean=4, dlq=2, alerts=3, boundedWindowSize=3</div>

<h3>6. Đánh đổi của kiến trúc Đường ống và ADR-0022 cho LabFlow AI</h3>
<p>Cũng như Microkernel ở Bài 3.3, Đường ống không phải "viên đạn bạc cho cả ứng dụng" — nó toả sáng đúng chỗ trên các bài toán dòng dữ liệu một chiều và ghép lai mượt mà cùng Modular Monolith (<code>ADR-0020</code>) và Microkernel giải mã cảm biến (<code>ADR-0021</code>):</p>

<table>
<thead>
  <tr>
    <th>Được gì (Điểm mạnh)</th>
    <th>Mất gì (Cái giá phải trả)</th>
    <th>Khi nào NÊN DÙNG trong LabFlow AI</th>
    <th>Khi nào KHÔNG dùng trong LabFlow AI</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Ghép nối &amp; tái sử dụng cao:</strong> Chèn, đảo hoặc dùng lại bộ lọc giữa luồng trực tiếp và ETL xuất CSV với 0 dòng sửa (Demo 1 Luồng B).</td>
    <td><strong>Yếu khi cần trạng thái &amp; tương tác:</strong> Ghép chéo bản ghi, cửa sổ dài và hoàn tác ACID làm phình độ phức tạp (Demo 2).</td>
    <td>Kiểm tra gói cảm biến IoT, đổi đơn vị/hiệu chuẩn, lưu kho chuỗi thời gian, lọc quá nhiệt, xuất CSV/báo cáo hằng đêm.</td>
    <td>Đặt phòng lab, mượn trả thiết bị hay tính phạt cần giao dịch ACID đồng bộ nhiều bảng (dùng Modular Monolith 3.2).</td>
  </tr>
  <tr>
    <td><strong>RAM luôn có trần nhờ backpressure:</strong> Chảy từng bản ghi/lô giúp không bao giờ tràn RAM trên VPS 6 GB của LabFlow (Demo 1 Luồng C).</td>
    <td><strong>Chi phí vận chuyển nếu phân tán quá sớm:</strong> Tách từng bộ lọc thành dịch vụ qua mạng/S3 đẩy vọt độ trễ và hoá đơn (Prime Video 2023).</td>
    <td>Xử lý ảnh/video thí nghiệm tải lên (co ảnh, xoá EXIF &rarr; Cloudflare R2) và rút chữ PDF cho trợ lý AI.</td>
    <td>Tách 4 bộ lọc cảm biến nhẹ hều thành 4 container microservice chạy mạng riêng trên một VPS 6 GB.</td>
  </tr>
  <tr>
    <td><strong>Dễ kiểm thử &amp; cô lập lỗi:</strong> Từng bộ lọc test như hàm thuần; Trạm 1 Tester + DLQ chặn gọn gói tin độc.</td>
    <td><strong>Gỡ lỗi xuyên chặng &amp; ghép nối lược đồ:</strong> Đổi DTO giữa Trạm 1 và Trạm 2 lan dây chuyền xuống dưới; truy vết cần gắn <code>packetId</code> xuyên suốt.</td>
    <td>Các luồng mà từng bước có DTO vào/ra rành mạch và luật đẩy DLQ rõ ràng.</td>
    <td>Các câu truy vấn báo cáo động tuỳ biến nối 8 bảng theo bộ lọc người dùng (dùng SQL trực tiếp hoặc mô hình đọc CQRS ở Chương 9).</td>
  </tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Pipeline &ne; message broker (và khác gì với ống Unix <code>|</code> thật?):</strong> Đây là câu phỏng vấn rất hay gặp để kiểm tra xem bạn có đánh đồng ba thứ này không:</p>
<ul>
  <li><strong>Pipeline trong tiến trình (bài này):</strong> Các bộ lọc chạy chung <strong>một tiến trình</strong>, nối điểm-tới-điểm một chiều qua stream/generator trong RAM — độ trễ cực thấp, không phải vận hành hạ tầng trung gian, nhưng không có log bền vững hay phân phát 1-nhiều (pub/sub).</li>
  <li><strong>Event-driven / Message Broker (vd: Kafka, RabbitMQ — xem <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Bài 8.1</a>):</strong> Các dịch vụ/tiến trình tách rời giao tiếp bất đồng bộ qua mạng thông qua broker có log bền vững, hỗ trợ nhiều nhóm tiêu thụ đọc độc lập và phát lại theo offset — đánh đổi bằng chi phí hạ tầng, tuần tự hoá và nhất quán cuối cùng.</li>
  <li><strong>Ống Unix <code>|</code> thật ở tầng HĐH:</strong> Mỗi lệnh hai bên dấu <code>|</code> chạy ở một <strong>tiến trình HĐH riêng</strong> (chạy song song trên nhiều nhân CPU), truyền luồng byte thô qua <strong>bộ đệm nhân của pipe HĐH (mặc định 64 KB trên Linux)</strong> — khi đầy 64 KB thì nhân HĐH tự chặn tiến trình ghi, chứ không truyền tham chiếu object JS/Java trong cùng một heap.</li>
</ul></div>

<p>Ta chốt quyết định kiến trúc lai này bằng <strong><code>ADR-0022</code></strong> (nối tiếp ngay sau <code>ADR-0021</code> của Bài 3.3):</p>

<pre><code class="language-text"># ADR-0022: Dùng kiến trúc Đường ống (Pipes and Filters) trong tiến trình cho luồng cảm biến &amp; ETL của LabFlow AI
- Trạng thái: Đã chấp nhận (kiến trúc lai nối tiếp ADR-0021 Microkernel bên trong ADR-0020 Modular Monolith)
- Ngày: 2026-12-06
- Người quyết định: Nhóm Kiến trúc LabFlow AI (Đồ án SEP490)
- Bối cảnh: Sau khi các plug-in Microkernel (ADR-0021) giải mã gói phần cứng thành bản ghi
  RawSensorPacket chuẩn hoá, LabFlow phải kiểm tra tính hợp lý vật lý, cách ly gói độc/giả mạo,
  quy đổi đơn vị (F/K -&gt; C) kèm sai số hiệu chuẩn từng thiết bị, lưu bản ghi sạch vào SQL,
  phát hiện quá nhiệt, và dùng lại đúng bộ luật làm sạch đó cho ETL xuất CSV mỗi đêm — tất cả
  chạy gọn trong một VPS 6 GB RAM.

### Động lực quyết định (Decision Drivers)
- Tái sử dụng chặng kiểm tra và hiệu chuẩn giữa luồng thời gian thực và ETL đêm với 0 dòng trùng lặp.
- Cô lập gói cảm biến hỏng/giả mạo mà không làm sập luồng cảnh báo các phòng lab khác.
- Giữ RAM luôn có trần dưới tải dồn nhờ backpressure và giới hạn trạng thái rõ ràng.
- Tránh chi phí mạng/S3 không cần thiết giữa các bộ lọc tính toán nhẹ.

### Các phương án đã cân nhắc
1. Đường ống Pipes-and-Filters trong tiến trình (Node.js AsyncIterable / stream/promises
   pipeline() với DTO bất biến, DLQ ở Trạm 1, Nhánh lưu kho SQLite/PostgreSQL, và cửa sổ
   watermark có trần cho các thống kê ngắn) (ĐƯỢC CHỌN).
2. Một hàm TelemetryProcessor nguyên khối trộn lẫn validate, hiệu chuẩn, SQL và cảnh báo
   trong cùng một vòng lặp mệnh lệnh.
3. Đường ống phân tán tách từng bộ lọc thành container riêng nối qua hàng đợi/object storage.

### Quyết định cuối cùng
Chọn Phương án 1. Toàn bộ bộ lọc đặt trong pipeline/ với luật không import chéo bộ lọc, không
sửa đối tượng đầu vào tại chỗ và không khai báo Map/Set toàn cục không trần. Các luồng CRUD
tương tác (đặt phòng, mượn trả, phạt) giữ nguyên trong Modular Monolith (ADR-0020) — KHÔNG
ép vào đường ống. Bản ghi sạch luôn được lưu kho trước khi chạy cửa sổ trạng thái để phát lại
được sau khi restart container.

### Hệ quả (Consequences)
- Tốt: bộ lọc Validate và Calibrate dùng lại nguyên vẹn cho cả cảnh báo trực tiếp lẫn ETL CSV,
  và toàn bộ 6 cổng kiểm CI chạy trong ~133 ms (đo trên macOS arm64, Node v26.8.1).
- Tốt: backpressure ghim số gói đang bay ở mức O(số chặng * highWaterMark) và DLQ ở Trạm 1
  ngăn gói độc làm treo các phòng lab lành mạnh.
- Xấu: cửa sổ trạng thái chạy trong RAM sẽ mất các thùng đang mở dở nếu container sập đột ngột,
  cần phát lại từ bảng lưu kho thô.
- Ngưỡng xem xét lại (Revisit trigger): Nâng cấp sang kiến trúc hướng sự kiện qua broker /
  Kafka Streams (Chương 4 &amp; Chương 8) khi (a) lưu lượng IoT bền vững vượt ngưỡng CPU/IO một
  VPS, (b) một bộ lọc nặng (vd: suy luận ML dạng sóng) cần mở rộng ngang độc lập, hoặc
  (c) cần ghép luồng trạng thái kéo dài nhiều giờ có checkpoint phân tán.

### Xác nhận (Confirmation)
Kiểm tự động trên mọi PR bằng &#96;node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts&#96;
(6/6 cổng xanh) và &#96;java chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java&#96;.</code></pre>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi đường ống production đều đi kèm Hàng đợi thư chết (DLQ) + quy trình phát lại (<em>replay runbook</em>):</strong> Kỹ sư không bao giờ để một dòng CSV lỗi hay gói IoT hỏng đánh sập cả luồng. Gói lỗi rơi vào DLQ gắn đủ <code>stage</code>, <code>packetId</code> và <code>reason</code>; sau khi sửa lỗi hoặc cập nhật sai số cảm biến, một script phát lại luỹ đẳng chỉ bơm riêng các gói trong DLQ quay lại Trạm 1.</li>
  <li><strong>Lưu kho dữ liệu thô sớm (tư duy "Đồng &rarr; Bạc &rarr; Vàng" bất biến):</strong> Giống Nhánh lưu kho (Archive Tap) ở Demo 1, các đội dữ liệu luôn lưu bản ghi đã làm sạch trước khi tính tổng hợp hay lọc bớt. Khi nghiệp vụ tháng sau đổi ý hỏi <em>"có chạy lại cảnh báo ngưỡng 65 C thay vì 70 C trên dữ liệu tháng trước được không?"</em>, bạn chỉ cần chạy lại đường ống trên kho lưu thay vì báo mất dữ liệu gốc.</li>
  <li><strong>Đo backpressure &amp; trần RAM trước khi gặp tải thật:</strong> Các đội Node.js và Java chuyên nghiệp luôn chạy thử đường ống với một bộ tiêu thụ cố tình bóp chậm (như Demo 1 Luồng C) để kiểm tra biểu đồ RAM đi ngang — bắt sớm các lỗi gọi <code>Promise.all(100000 mục)</code> hay <code>Map</code> không trần trước khi nó gây OOM vào tối thứ Sáu.</li>
  <li><strong>Nối mạch sang các bài tiếp theo của khoá:</strong> Ngay sau đây, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a> kết hợp cả bốn phong cách nguyên khối Chương 3 (Phân tầng, Modular Monolith, Microkernel, Đường ống) vào Mốc dự án 3 của LabFlow. Sang Chương 4, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Bài 4.3</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-5-chon-phong-cach">Bài 4.5</a> phân tích khi nào đường ống nguyên khối nâng lên kiến trúc hướng sự kiện phân tán và chấm điểm tất cả phong cách trên cùng một bảng; <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Bài 8.1</a> đi sâu bốn nghĩa của hướng sự kiện; còn <a href="/courses/software-architecture/learn?lessonSlug=swarch-11-3-fitness-function">Bài 11.3</a> mở rộng hàm kiểm tự động CI sang hiệu năng và độ chịu lỗi.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập / OJT — "Kiến trúc Đường ống (Pipes and Filters) là gì, và khi nào KHÔNG nên dùng nó?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Pipes and Filters chia luồng xử lý dữ liệu thành các bộ lọc nhỏ, độc lập, đơn nhiệm (Producer, Tester, Transformer, Consumer) nối qua ống dẫn một chiều — rất hợp cho ETL, phân tích log, nén ảnh/video và làm sạch dữ liệu IoT vì dễ test, dễ tráo và dễ tái sử dụng từng chặng. <strong>Không</strong> dùng nó cho luồng CRUD tương tác hai chiều cần đọc chéo nhiều bảng và hoàn tác ACID đồng bộ (như đặt phòng lab hay chuyển khoản).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao bộ lọc không được sửa trực tiếp dữ liệu đầu vào hay import lẫn nhau?" &rarr; Vì sửa tại chỗ và import chéo tạo phụ thuộc ẩn theo thứ tự, làm hỏng dữ liệu của các nhánh rẽ song song và phá vỡ khả năng bê riêng một bộ lọc sang đường ống khác.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng Pipes and Filters chỉ có trong lệnh Bash (<code>|</code>) — thực tế nó là xương sống của Node.js Stream, worker ảnh/video Sharp/FFmpeg, Spring Batch và các hệ ETL.</li>
    </ul>
  </li>
  <li><strong>Junior / 1–2 năm — "Áp suất ngược (<em>backpressure</em>) trong đường ống Node.js là gì, và vì sao nên dùng <code>pipeline()</code> của <code>node:stream/promises</code> thay cho chuỗi <code>.pipe()</code>?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Backpressure là cơ chế đầu tiêu thụ chậm báo hiệu cho đầu phát phía trên tạm dừng khi bộ đệm đạt ngưỡng <code>highWaterMark</code>, giữ RAM luôn nằm gọn ở mức <code>O(số chặng &times; highWaterMark)</code> dù dữ liệu lớn cỡ nào. Nên dùng <code>stream/promises</code> <code>pipeline()</code> thay cho <code>.pipe()</code> vì nó vừa giữ backpressure vừa tự động lan truyền lỗi và huỷ sạch toàn bộ các chặng khi một chặng gãy, tránh rò rỉ bộ nhớ và file descriptor âm thầm.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu bạn chạy <code>await Promise.all(rows.map(transform))</code> trên 200.000 dòng thay vì dùng stream pipeline?" &rarr; Cả 200.000 promise cùng dữ liệu trung gian được cấp phát trong RAM cùng lúc, dễ gây OOM và dội bom đồng thời không kiểm soát vào CSDL phía sau.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng đặt <code>highWaterMark = 4</code> nghĩa là cả đường ống chỉ giữ tối đa đúng 4 phần tử — thực tế mỗi chặng stream đều có bộ đệm vào/ra riêng, nên tổng số gói đang bay tỉ lệ với <code>số chặng &times; highWaterMark</code> (đã đo thật ở Demo 1 Luồng C).</li>
    </ul>
  </li>
  <li><strong>Mid / 2–3 năm — "Đường ống IoT của hệ thống cần tính nhiệt độ trung bình trượt 1 phút theo từng cảm biến, mà mạch hay rớt Wi-Fi gửi gói trễ. Vì sao bộ lọc không trạng thái thất bại, và bạn thiết kế thế nào cho an toàn?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Trung bình trượt và khử trùng là bài toán <strong>có trạng thái</strong> — một gói đơn lẻ không đủ thông tin. Một <code>Map</code> trong RAM không có trần sẽ phình tới chết OOM, còn gom theo giờ máy chủ làm sai lệch gói đến trễ. Giải pháp là phân vùng trạng thái theo khoá (<code>deviceId</code>), khoá trần bộ nhớ cứng (<code>maxOpenWindows</code> / <code>maxEntries</code>), gom theo <strong>thời gian sự kiện</strong> (<em>event time</em>) kèm <strong>mốc nước (<em>watermark</em>)</strong> (vd: <code>maxEventTime - 30s</code>) để quyết định lúc đóng cửa sổ (gói rơi vào cửa sổ còn mở <code>windowEnd &gt; watermark</code> vẫn được nhận, còn gói đến sau khi <code>windowEnd &le; watermark</code> bị rẽ sang <strong>luồng dữ liệu trễ (<em>late-event side output</em>)</strong> để không sửa hỏng cửa sổ đã công bố), và lưu kho bản ghi thô trước đó để phát lại được sau restart.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Chọn khoảng lùi của watermark (mức 30 giây sau <code>maxEventTime</code>) dựa vào đâu?" &rarr; Đó là đánh đổi trực tiếp giữa <strong>độ trễ xuất kết quả (<em>latency</em>)</strong> và <strong>độ đầy đủ dữ liệu (<em>completeness</em>)</strong> trước khi đóng cửa sổ.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Dùng <code>Date.now()</code> (giờ nhận) thay vì <code>timestampMs</code> của cảm biến (giờ đo) cho phân tích an toàn, hoặc để <code>Set</code> khử trùng sống mãi trong RAM không có trần.</li>
    </ul>
  </li>
  <li><strong>Senior / Tech Lead — "Khi nào một đường ống dữ liệu hoặc media nên chạy gọn trong một tiến trình (nguyên khối) và khi nào mới tách thành các dịch vụ phân tán nối qua hàng đợi hoặc S3?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu ngắn:</em> Hãy bắt đầu trong cùng tiến trình khi các chặng có tải CPU/RAM vừa phải và truyền dữ liệu nhanh trong bộ nhớ — tránh chi phí tuần tự hoá, độ trễ mạng và I/O lưu trữ (như blog kỹ thuật năm 2023 của đội Amazon Prime Video cho thấy khi gom các chặng giám sát âm thanh/video từ S3 + Step Functions về một tiến trình đã giúp giảm hơn 90% chi phí hạ tầng cho riêng luồng đó). Chỉ tách riêng một chặng ra dịch vụ/worker pool độc lập khi chạm ngưỡng thật: một chặng ngốn CPU/GPU (vd: mã hoá FFmpeg hay chạy model ML) cần mở rộng ngang độc lập, cần ngôn ngữ runtime khác, hoặc cần lưu mốc trạng thái phân tán vượt sức một máy chủ.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu sau này THẬT SỰ phải tách một chặng qua hàng đợi, quyết định thiết kế nào hôm nay giúp việc tách đó không đau?" &rarr; Giữ các bộ lọc tách biệt hoàn toàn sau hợp đồng DTO bất biến tuần tự hoá được (không truyền kết nối DB, không sửa đối tượng tại chỗ) và cô lập gói độc bằng DLQ.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Mặc định "càng tách nhiều dịch vụ thì kiến trúc càng xịn" mà bỏ qua chi phí vận chuyển qua ống (tuần tự hoá JSON/media, phí ghi–đọc S3 và độ trễ mạng liên vùng).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/swarch-3-4-pipeline/01-labflow-sensor-pipeline.ts</code> và kiểm tra cả ba luồng: xác nhận <code>4</code> dòng sạch vào SQLite, <code>3</code> gói độc rơi vào <code>[DLQ]</code>, Luồng B xuất 4 dòng CSV bằng cách dùng lại Validate + Calibrate với 0 dòng sửa, và Luồng C in <code>peakInFlight (15) &lt;&lt; totalItems (40)</code>.</li>
  <li>Chạy <code>node chay/swarch-3-4-pipeline/02-stateful-limits-and-backpressure.ts</code> và lần theo lý do vì sao <code>E-04</code> nhận <code>ACCEPTED_INTO_WINDOW</code> còn <code>E-06</code> đi vào <code>ROUTED_TO_LATE_SIDE_OUTPUT</code>, đồng thời xem 3 lỗi bị bắt trong <code>bad-pipeline/coupled-filter.ts</code>.</li>
  <li>Tạm thời phá tính không trạng thái trong <code>chay/swarch-3-4-pipeline/pipeline/filters.ts</code> bằng cách thêm một dòng cấp module <code>const leakedMap = new Map();</code> ở đầu tệp, sau đó chạy <code>node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts</code> để thấy tận mắt <strong>Gate 1</strong> báo ĐỎ với mã lỗi <code>UNBOUNDED_GLOBAL_STATE</code>!</li>
  <li>Xoá dòng <code>leakedMap</code> vừa thử, rồi chạy lại cả <code>node --test chay/swarch-3-4-pipeline/03-pipeline-fitness.test.ts</code> lẫn <code>java chay/swarch-3-4-pipeline/04-JavaStreamPipeline.java</code> (JDK 21).</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đã tự làm Gate 1 báo ĐỎ với <code>UNBOUNDED_GLOBAL_STATE</code>, sửa lại để <code>03-pipeline-fitness.test.ts</code> xanh <code>6/6</code> (<code>fail 0</code>), và xác nhận Demo 4 in <code>Summary: clean=4, dlq=2, alerts=3, boundedWindowSize=3</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pipeline / Pipes and Filters (Kiến trúc đường ống)</span><span class="v">Phong cách kiến trúc nguyên khối nối các bộ lọc nhỏ, độc lập, đơn nhiệm bằng các ống dẫn dữ liệu một chiều.</span></div>
  <div class="kv"><span class="k">Producer / Tester / Transformer / Consumer (Bộ phát / Kiểm lọc / Biến đổi / Tiêu thụ)</span><span class="v">Bốn vai trò bộ lọc chuẩn: phát dữ liệu, kiểm tra/lọc bỏ, biến đổi/làm giàu, và ghi nhận kết quả cuối ống.</span></div>
  <div class="kv"><span class="k">Backpressure (Áp suất ngược — <code>highWaterMark</code>)</span><span class="v">Cơ chế điều tiết lưu lượng: trạm sau xử lý chậm báo trạm trước tạm dừng để bộ đệm trong RAM luôn có trần.</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue — DLQ (Hàng đợi thư chết)</span><span class="v">Kênh rẽ riêng chứa các gói tin lỗi hoặc giả mạo kèm lý do lỗi để luồng dữ liệu khoẻ mạnh không bao giờ bị treo.</span></div>
  <div class="kv"><span class="k">Event Time &amp; Watermark (Thời gian sự kiện &amp; Mốc nước)</span><span class="v">Thời gian sự kiện là lúc cảm biến đo; mốc nước là ngưỡng thời gian để đóng và xuất kết quả một cửa sổ thống kê.</span></div>
  <div class="kv"><span class="k">Late-Event Side Output (Luồng rẽ dữ liệu trễ)</span><span class="v">Nhánh riêng hứng các sự kiện đến sau khi cửa sổ đã đóng, bảo vệ số liệu tổng hợp đã công bố khỏi bị sửa hỏng âm thầm.</span></div>
  <div class="kv"><span class="k">Pipe Transport Overhead (Chi phí vận chuyển qua ống)</span><span class="v">Chi phí CPU, độ trễ và lưu trữ khi chuyển dữ liệu trung gian giữa các bộ lọc (tham chiếu trong RAM vs qua mạng/S3).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Ghép các bộ lọc nhỏ và độc lập:</strong> Giữ mỗi chặng làm đúng một vai trò (Producer, Tester, Transformer, Consumer) giao tiếp thuần qua DTO bất biến trên ống một chiều — mở khoá khả năng tái sử dụng 0 dòng sửa giữa luồng trực tiếp và ETL.</li>
  <li><strong>Cô lập gói độc và ép áp suất ngược:</strong> Luôn đặt Tester + DLQ ở Trạm 1, tạo lại DTO bất biến theo danh sách cho phép, và dùng <code>node:stream/promises</code> <code>pipeline()</code> (không dùng <code>.pipe()</code> trần hay mảng Array khổng lồ) để giữ RAM gọn ở mức <code>O(số chặng &times; highWaterMark)</code>.</li>
  <li><strong>Tôn trọng ranh giới trạng thái:</strong> Không để <code>Map</code>/<code>Set</code> không trần trong bộ lọc; mọi cửa sổ trạng thái phải có trần dung lượng, mốc nước theo thời gian sự kiện, luồng rẽ dữ liệu trễ và nhánh lưu kho thô sớm để phát lại được sau restart.</li>
  <li><strong>Đo chi phí vận chuyển ống trước khi phân tán:</strong> Gom các chặng truyền khung hình trong RAM thay vì ghi–đọc S3 và gọi Step Functions giữa từng bước là bài học thực tế năm 2023, khi đội Prime Video cho biết giảm hơn 90% chi phí hạ tầng cho riêng luồng giám sát đó; chỉ tách dịch vụ riêng khi nhu cầu mở rộng ngang hoặc runtime khác thật sự bù được chi phí.</li>
  <li><strong>Biết rõ khi nào KHÔNG dùng Đường ống:</strong> Các nghiệp vụ CRUD tương tác hai chiều cần giao dịch ACID thuộc về Modular Monolith (3.2) / lõi Hexagonal (5.1) — không ép vào ống một chiều.</li>
  <li><strong>Khoá luật bằng CI &amp; <code>ADR-0022</code>:</strong> LabFlow AI ghép bộ giải mã Microkernel (<code>ADR-0021</code>) với đường ống cảm biến/ETL trong tiến trình (<code>ADR-0022</code>), được bảo vệ bởi 6 cổng kiểm CI tự động cùng bản đối chiếu JDK 21 / Spring Batch.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Danh mục mẫu kiến trúc (gồm Pipes and Filters)</span><span class="lc-sub">Tài liệu tham khảo chính thức trình bày mẫu Pipes and Filters, cạnh tranh tiêu thụ, backpressure và đánh đổi của đường ống dữ liệu.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (<code>node:stream</code> &amp; <code>stream/promises</code>)</span><span class="lc-sub">Nguồn chuẩn về <code>pipeline()</code>, luồng <code>Transform</code>, ngưỡng <code>highWaterMark</code> và cơ chế tự huỷ luồng an toàn khi gặp lỗi.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech (2023) — Mở rộng dịch vụ giám sát âm thanh/video</span><span class="lc-sub">Nghiên cứu tình huống thực tế minh hoạ việc gom một đường ống media phân tán (qua S3 &amp; Step Functions) về một tiến trình đã cắt giảm mạnh chi phí vận chuyển trung gian.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu chuẩn cho bảng lưu kho sự kiện thô bền vững, truy vấn cửa sổ có chỉ mục và lưu mốc ETL luỹ đẳng.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu chuẩn về Redis Streams, nhóm tiêu thụ (consumer groups) và bộ đệm khử trùng trạng thái có hạn sống TTL.</span></span>
</a>
<a class="link-card" href="https://adr.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cổng cộng đồng Architecture Decision Records (ADR)</span><span class="lc-sub">Mẫu và hướng dẫn ghi lại các quyết định kiến trúc lai như <code>ADR-0022</code> kèm ngưỡng xem xét lại rõ ràng.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3 & 🛠 Milestone 3: Repair & Run a Hybrid Monolithic Architecture|||3.5 — 🧪 Lab 3 + 🛠 Mốc dự án 3: Chữa lỗi và chạy thật Kiến trúc Nguyên khối lai",
      slug: "swarch-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab tổng hợp Chương 3: vượt 6 cổng kiến trúc nguyên khối lai LabFlow (4 lỗi mã phủ 4 phong cách + 1 tài liệu ADR-0023 + 1 luồng đầu-cuối Transactional Outbox) chạy thật Node.js/Java 21 và hoàn thành Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Chapter 3 Lab &amp; Course Project Milestone 3</span>
<h2>Repair, test, and run a Hybrid Monolithic Architecture before extracting a single service</h2>
<p class="lead">One deployment unit does not mean one tangled pile of code. In this lab you inherit a rushed Chapter 3 codebase for <strong>LabFlow AI — Experiment Submission &amp; Automated Grading</strong> failing six Chapter 3 architecture gates — <strong>4 code defects</strong> spanning every monolithic style in Chapter 3 (a controller bypassing a closed service layer with an 80% sinkhole ratio, cyclic module imports leaking internal files and cross-table SQL with volatile event dispatch, an eager-loading plugin kernel accepting forbidden permissions and mutating caller DTOs, and a coupled in-place-mutating pipeline with unbounded RAM and zero backpressure), <strong>1 missing architecture document</strong> (<code>ADR-0023</code>), and <strong>1 missing end-to-end event-driven grading flow</strong> — turn all six gates from RED to GREEN in Node.js (with a live SQLite end-to-end run, a 6-test <code>node:test</code> suite, and a JDK 21 static checker for Gates G1–G5), and deliver <strong>Milestone 3</strong> for your own capstone project.</p>

<div class="callout ok"><p>↪ Already covered on this platform in <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 (Architecture styles overview)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 (Modern architecture intro)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js 18.1 (Layers &amp; responsibilities)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 (Monolith vs splitting)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 (Streams)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Solo Team Project 5.2 (Modular Monolith basics)</a>, <a href="/courses/media-processing/learn?lessonSlug=mp-1-1-pipeline">Media Processing 1.1 (Lazy pipelines)</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-4">Spring Boot Milestone 4 (Layered DI)</a>. We do not re-teach those fundamentals here.</p></div>

<p>Instead, this lab weaves all four lessons of Chapter 3 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">3.1 Layered Architecture</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2 Modular Monolith</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">3.3 Microkernel / Plug-in</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">3.4 Pipeline / Pipes and Filters</a>) into one running <strong>Hybrid Monolithic Architecture</strong> on top of your <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Milestone 2 Living Documentation Bundle</a>, and builds <strong>Milestone 3</strong> for your capstone repository.</p>

<h3>1. Real-world brief &amp; the six Chapter 3 gates to clear (4 code defects + 1 document + 1 end-to-end flow)</h3>
<p><strong>Everyday analogy:</strong> Picture a university electronics lab building that operates under a single roof and power meter (one deployment unit on one VPS). To keep hundreds of students safe without constructing four separate buildings, the building combines four indoor layouts at once: (1) a locked reception gate (<strong>Layered</strong>) where every experiment submission must pass deadline verification before entering the vault, while quick status boards stay open outside; (2) four locked rooms with separate keys and an official notice ledger (<strong>Modular Monolith</strong>) so the grading staff never rummages through the course registry cabinet; (3) standardized test benches with circuit breakers (<strong>Microkernel</strong>) so plugging in a faulty student measurement jig trips only that bench instead of blacking out the whole building; and (4) a one-way sample-cleaning conveyor belt with a reject bin and flow valve (<strong>Pipeline</strong>) so broken sensor readings drop aside cleanly without jamming the belt or flooding the floor.</p>

<p><strong>Your ticket (Sprint 3 Monolith Architecture Gate — LabFlow Experiment Submission &amp; Automated Grading):</strong> Your 4-student FPTU capstone team (or FPT Software OJT squad) needs to ship <strong>Experiment Submission &amp; Automated Grading</strong> inside LabFlow AI's single Node.js backend on a 6 GB RAM VPS. Students submit raw voltage/current measurement batches for circuit and STM32 labs; the system enforces deadlines, cleans raw measurement streams, grades each subject through pluggable graders (<code>circuit-spice-v2</code> and legacy <code>stm32-uart-v1</code>), saves scores, and emails results. A rushed prototype was committed to <code>chay/swarch-3-5-lab/starter/</code>. Your Tech Lead assigns you to run the 6-gate Chapter 3 auditor, repair every violation without weakening the gate, verify the live SQLite end-to-end walkthrough and 6-test <code>node:test</code> suite, author <code>ADR-0023</code>, and verify static Gates G1–G5 with the JDK 21 checker (while Gate G6 runs live in Node.js).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 (3.1)</span><span class="lz-t">Layered &amp; Sinkhole</span><span class="lz-d">Stop <code>SubmissionController</code> from importing <code>SubmissionRepository</code> directly so late submissions throw <code>DEADLINE_EXCEEDED</code>; move pure read queries to open <code>SubmissionReadQuery</code> to drop sinkhole ratio from 80% below 70%.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 (3.2)</span><span class="lz-t">Modular Monolith</span><span class="lz-d">Break the <code>grading &harr; submissions</code> cycle into a clean DAG, remove <code>submissions/internal/</code> import and cross-module SQL on <code>sub_entries</code>/<code>crs_experiments</code>, and switch <code>notifications</code> to <code>DurableInProcessEventBus</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 (3.3)</span><span class="lz-t">Microkernel Safety</span><span class="lz-d">Make <code>GraderKernel</code> lazy-load (0 active at boot), enforce SemVer (<code>^2.0.0</code> + <code>N-1</code> shim for <code>^1.0.0</code>, reject <code>^0.9.0</code>), block forbidden permissions, <code>deepFreeze</code> caller DTOs, and quarantine crashing plugins.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 (3.4)</span><span class="lz-t">Pipeline Guards</span><span class="lz-d">Decouple sibling filters, return immutable copies instead of mutating packets in place, route poison packets to <code>DLQ</code>, cap window state at <code>maxKeys = 32</code>, and stream via <code>node:stream/promises</code> <code>pipeline()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5 (3.1–3.4)</span><span class="lz-t">Hybrid ADR-0023</span><span class="lz-d">Author complete MADR 4.0 <code>docs/adr/20261206-hybrid-monolith-grading-architecture.md</code> comparing &ge; 3 options with honest <code>Good/Bad, because</code>, measurable <code>Revisit Trigger</code>, and <code>When NOT to use</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 6 (E2E)</span><span class="lz-t">Runtime &amp; Java 21</span><span class="lz-d">Verify full SQLite flow under <code>SMTP_DOWN_503</code> (grade stays committed, <code>republishIncomplete()</code> recovers once idempotently), pass 6/6 <code>node:test</code> checks, and pass static Gates G1–G5 in <code>03-JavaChapter3MonolithGate.java</code> (Java checks G1–G5 statically; G6 runs in Node.js).</span></div>
</div>

<p><strong>Exact breakdown of the 6 RED gates (4 code defects + 1 document + 1 end-to-end flow):</strong> Gates 5 and 6 are not extra bugs hidden inside starter files like the first four — Gates 1–4 are <strong>4 code defects</strong> across Chapter 3's four styles, Gate 5 is <strong>1 missing document</strong> (<code>ADR-0023</code>), and Gate 6 is <strong>1 missing end-to-end event-driven grading &amp; recovery flow</strong>. Keeping this split clear stops you from hunting for a "fifth bug" in source code.</p>

<p><strong>What if…</strong> the team shipped <code>starter/</code> to production during FPTU exam week? Students who missed the deadline by two hours would still get <code>ACCEPTED_BYPASS</code> because <code>SubmissionController</code> skipped <code>SubmissionService</code>; a single negative-voltage noise packet (<code>-12V</code>) would throw <code>POISON_PACKET</code> and abort grading for the whole lab batch; a buggy or malicious grader plugin would overwrite <code>maxScore</code> from <code>10</code> to <code>100</code> or crash the entire Express process; and a 5-minute SMTP hiccup would permanently drop student grade notifications with zero audit trail.</p>

<div class="note-ct"><p><strong>Real production reminders from cuongthai.com:</strong> Why does LabFlow AI build a disciplined <em>Hybrid Monolith</em> in Chapter 3 instead of jumping straight to four microservices? Look at real operational incidents from <strong>cuongthai.com</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose on one <strong>6 GB RAM VPS</strong>, Next.js + Express + PostgreSQL + Redis, media on Cloudflare R2). Even with a single backend container, two concurrent push-triggered deploys racing on <strong>03/07/2026</strong> and <strong>06/07/2026</strong> caused the feed to return 500 because the DB schema lagged behind the new image due to the racing deploys, plus a backend container dying with <code>Exited (137)</code> and orphan containers; on <strong>18/08/2026</strong> disk space fell to <code>1.8 GB</code> (<code>no space left on device</code>) and a mismatched Alpine/musl Dockerfile caused ~7 minutes of <code>502</code> downtime; and Cloudflare cuts requests over ~100–125 seconds (HTTP <code>524</code>). <em>Engineering inference (not a measured microservices benchmark):</em> these incidents happened even with a single deployment unit, so adding four services and a broker on 6 GB RAM expands the operational surface area and memory pressure before the product even needs independent scaling. Meanwhile, cuongthai.com's operational notes show all LLM calls flowing through one unified AI gateway (routing tasks to models via environment variables + 3-gateway fallback + 10-minute circuit breaker on 401/403) and its <strong>10/10/2026</strong> R2/SMTP sandbox fix (after dev/test wrote to the production bucket and sent real emails), illustrating that pluggable contracts and strict boundaries can operate inside one monolith.</p></div>

<p><strong>Attacker &amp; failure angle (how broken monolithic boundaries become security &amp; availability incidents):</strong></p>
<ul>
  <li><strong>Business-rule bypass via Layer Skipping (Gate 1):</strong> Whenever a "quick hotfix" lets a controller talk straight to a repository, deadline checks, ownership checks (OWASP API1 BOLA), and audit logs silently evaporate. An attacker simply calls the bypassed endpoint after the deadline to inject unauthorized lab submissions.</li>
  <li><strong>Cross-table tampering &amp; privilege escalation via Plugins (Gates 2 &amp; 3):</strong> If the <code>grading</code> module runs raw SQL on <code>sub_entries</code> and <code>crs_experiments</code> while <code>GraderKernel</code> blindly loads <code>rogue-shell-grader</code> requesting <code>child_process.exec</code> and <code>fs.write</code>, one compromised third-party rubric script can read database credentials or rewrite grades across the entire monolith. Remember: in-process <code>try/catch</code> + <code>deepFreeze</code> isolates accidental faults and DTO tampering, NOT untrusted hostile code — hostile plugins require OS/container/Wasm sandboxing.</li>
  <li><strong>Memory-exhaustion DoS on a 6 GB VPS (Gate 4):</strong> An unbounded <code>Map</code> inside a stream filter plus buffering whole batches in memory lets an attacker (or a misconfigured lab sensor flooding random <code>sensorId</code> keys) drive Node.js straight into an OS OOM kill (<code>exit 137</code>), knocking out every module sharing the VPS.</li>
</ul>

<p><strong>How durable in-process events work here (the <em>Transactional Outbox</em> pattern):</strong> Before reading Requirements 2 and 6 (and Hint Tiers 1–3), trace the 4-step lifecycle of <code>DurableInProcessEventBus</code> in <code>lib/event-bus.ts</code>. In architecture literature this pattern is named <strong>Transactional Outbox</strong> (also used by Spring Modulith's <code>event_publication</code> table): the business record and the event ledger row are committed atomically in the same local database transaction so listener outages never lose events.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write data + event ledger (same COMMIT)</span><span class="lz-d">Inside one local <code>BEGIN ... COMMIT</code> transaction, save the domain row (<code>sub_entries</code> or <code>grd_results</code>) and call <code>stagePublications(event)</code> to insert an <code>INCOMPLETE</code> row into <code>sys_event_publications</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Dispatch after COMMIT</span><span class="lz-d">Only after <code>COMMIT</code> succeeds, call <code>dispatchPostCommit(event)</code> to notify listeners (such as <code>notifications</code> sending email via SMTP).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Keep INCOMPLETE on failure</span><span class="lz-d">If a listener fails (e.g. <code>SMTP_DOWN_503</code>), the committed grade or submission is NEVER rolled back; the outbox row remains <code>INCOMPLETE</code> with <code>last_error</code> stored.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Recover via republishIncomplete()</span><span class="lz-d">Once SMTP recovers, <code>republishIncomplete()</code> replays only <code>INCOMPLETE</code> rows, marks them <code>COMPLETED</code>, and makes repeat runs a safe no-op (idempotent).</span></div>
</div>

<p><strong>Numbered requirements (your six deliverables for the Lab part):</strong></p>
<ol>
  <li><strong>Fix Gate 1 (<code>submissions/internal/submission-controller.ts</code> &amp; <code>submission-read-query.ts</code>):</strong> Remove the direct value import of <code>SubmissionRepository</code> from <code>SubmissionController</code>; route <code>postSubmission()</code> strictly through closed <code>SubmissionService.submitExperiment()</code> so late submissions throw <code>DEADLINE_EXCEEDED</code>; add an open <code>SubmissionReadQuery</code> for lightweight GET summary/history/count endpoints so the pass-through sinkhole ratio drops below 70% (0% in reference). Note: 70% is a pedagogical threshold for this lab, stricter than Richards &amp; Ford's 80/20 rule of thumb from Lesson 3.1; real thresholds must be measured on your own codebase. Gate 1's auditor independently wraps <code>SubmissionService</code> with a <code>Proxy</code> to count read routes passing through the Service layer (rather than trusting self-reported controller flags).</li>
  <li><strong>Fix Gate 2 (<code>submissions/</code>, <code>grading/</code>, <code>notifications/</code>):</strong> Remove <code>grading/index.ts</code> import from <code>submission-service.ts</code> and remove <code>submissions/internal/submission-repo.ts</code> import + cross-module SQL (<code>FROM sub_entries</code>, <code>FROM crs_experiments</code>) from <code>grading/internal/grade-store.ts</code> so the module graph becomes a cycle-free DAG; publish durable <code>SubmissionAccepted</code> and <code>SubmissionGraded</code> events via <code>DurableInProcessEventBus</code> (Transactional Outbox table <code>sys_event_publications</code>) so <code>notifications</code> never loses emails during <code>SMTP_DOWN_503</code>.</li>
  <li><strong>Fix Gate 3 (<code>grading/internal/grader-kernel.ts</code>):</strong> Switch from eager boot loading to lazy activation (<code>getLoadedCount() === 0</code> at startup); verify SemVer <code>coreApiRange</code> against <code>CORE_API_VERSION = "2.3.0"</code> and bridge <code>^1.0.0</code> through an <code>N-1</code> shim (<code>viaShim: true</code>) while rejecting <code>^0.9.0</code>; reject manifests requesting <code>child_process.exec</code>, <code>fs.write</code>, or <code>net.egress</code>; clone and <code>deepFreeze</code> caller DTOs; isolate crashes with <code>try/catch</code> and quarantine faulty protocols.</li>
  <li><strong>Fix Gate 4 (<code>grading/pipeline/*.ts</code>):</strong> Remove sibling filter imports (<code>filter-normalize.ts</code> must NOT import <code>filter-validate.ts</code>); make <code>filter-validate.ts</code> route invalid packets to <code>DLQ</code> instead of throwing; make <code>filter-normalize.ts</code> return frozen new objects without mutating input packets; replace <code>UnboundedWindowFilter</code> with <code>BoundedWindowFilter(maxKeys = 32)</code>; compose stages in <code>measurement-pipeline.ts</code> via <code>node:stream/promises</code> <code>pipeline()</code> with <code>highWaterMark = 4</code> so <code>peakInFlight &lt; batch.length</code>.</li>
  <li><strong>Fix Gate 5 (<code>docs/adr/20261206-hybrid-monolith-grading-architecture.md</code>):</strong> Write complete MADR 4.0 <strong>ADR-0023</strong> covering <code>## Decision Drivers</code>, <code>## Considered Options</code> (&ge; 3 options), <code>## Decision Outcome</code> (<code>### Consequences</code> &amp; <code>### Confirmation</code>), <code>## Pros and Cons of the Options</code> (&ge; 3 <code>### Option ...</code> blocks each having honest <code>Good, because</code> and <code>Bad, because</code>), and <code>## More Information</code> (<code>### Revisit Trigger</code> &amp; <code>### When NOT to use</code>), referencing all four modules (<code>courses</code>, <code>submissions</code>, <code>grading</code>, <code>notifications</code>).</li>
  <li><strong>Fix Gate 6 (End-to-End Verification &amp; Java 21 Static Check):</strong> Expose <code>GradingModuleApi.processSubmissionEvent()</code> to consume <code>SubmissionAccepted</code>, persist to <code>grd_results</code> + stage <code>SubmissionGraded</code> atomically, prove idempotent recovery via <code>republishIncomplete()</code>, pass all 6 tests in <code>02-lab3-verify.test.ts</code> (Node checks G1–G6), and verify 0 violations across static Gates G1–G5 in <code>03-JavaChapter3MonolithGate.java</code> (Java checks G1–G5 statically; G6 runs in Node.js).</li>
</ol>

<h3>2. Starter codebase — run the audit to see all six Chapter 3 gates turn RED</h3>
<p>Inspect the layout inside <code>chay/swarch-3-5-lab/</code>. Keeping broken <code>starter/</code> next to reference <code>solution/</code> lets you run the auditor on <code>starter</code> first, copy <code>starter/</code> to <code>my-fix/</code> to practice independently, and validate your work against the exact same automated gates.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/starter/</code></div><div class="lz-nsub">Broken 4-module monolith (<code>courses</code>, <code>submissions</code>, <code>grading</code> with <code>plugins/</code> &amp; <code>pipeline/</code>, <code>notifications</code>, plus missing <code>ADR-0023</code>) reproducing every Chapter 3 anti-pattern.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/lib/</code></div><div class="lz-nsub">Shared contracts (<code>monolith-types.ts</code> with <code>node:sqlite</code> schema, <code>deepFreeze</code>, <code>satisfiesCaretRange</code>) and <code>event-bus.ts</code> (<code>DurableInProcessEventBus</code> backed by <code>sys_event_publications</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/01-audit-monolith-gate.ts</code></div><div class="lz-nsub">Zero-dependency 6-gate CLI auditor running both static checks (imports, DAG, SQL prefixes, filter coupling, ADR-0023) and live runtime probes on any target folder.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/04-run-hybrid-monolith.ts</code> &amp; <code>02-lab3-verify.test.ts</code></div><div class="lz-nsub">End-to-end SQLite runtime walkthrough plus a 6-test <code>node:test</code> suite verifying <code>starter</code> fails 0/6 and your <code>LAB_TARGET</code> passes 6/6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java</code></div><div class="lz-nsub">Single-file JDK 21 static auditor (checks Gates G1–G5 statically; Gate G6 runs in Node.js) using <code>record</code> and a <code>switch</code> expression (Java 14+) on <code>starter</code>, <code>solution</code>, or <code>my-fix</code>.</div></div></div>
</div>

<p>Note on Node.js versions: all outputs below were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1</strong> — timings on your machine will differ). On Node 22 LTS, direct <code>.ts</code> execution works out of the box from Node 22.18+ / 23.6+ (older Node 22.x needs <code>--experimental-strip-types</code>), and <code>node:sqlite</code> works without flags from Node 22.13+ / 23.4+. Run the starter audit now:</p>

<pre><code class="language-bash"># Run the 6-gate Chapter 3 Hybrid Monolith auditor on starter/
node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 3 Hybrid Monolith Audit [starter] ===
[FAIL] G1_LAYERED_BOUNDARY_AND_SINKHOLE
  - LAYER_SKIP: SubmissionController imports SubmissionRepository directly (must route writes through SubmissionService)
  - BUSINESS_RULE_BYPASS: Late submission (after deadline) was accepted instead of throwing DEADLINE_EXCEEDED
  - SINKHOLE_ALERT: Pass-through sinkhole ratio is 80% (4/5 &gt;= 70% threshold; measured via SubmissionService proxy)
[FAIL] G2_MODULAR_MONOLITH_DAG_AND_SQL
  - INTERNAL_IMPORT_LEAK: src/modules/grading/internal/grade-store.ts imports internal file of module "submissions" (../../submissions/internal/submission-repo.ts)
  - CROSS_MODULE_SQL_ACCESS: src/modules/grading/internal/grade-store.ts touches foreign table via "FROM crs_experiments" (allowed prefix: grd_*)
  - CROSS_MODULE_SQL_ACCESS: src/modules/grading/internal/grade-store.ts touches foreign table via "FROM sub_entries" (allowed prefix: grd_*)
  - MODULE_CYCLE: Circular dependency detected: grading -&gt; submissions -&gt; grading
  - VOLATILE_EVENT_DISPATCH: notifications/index.ts does not subscribe via DurableInProcessEventBus (SMTP failures lose events permanently)
[FAIL] G3_MICROKERNEL_CONTRACT_AND_ISOLATION
  - EAGER_PLUGIN_BOOT: Expected 0 plugins loaded at boot (lazy activation), got 5
  - FORBIDDEN_PERMISSION_ACCEPTED: rogue-shell-grader (child_process.exec / fs.write) was allowed to execute
  - MISSING_N1_SHIM: UNSUPPORTED_V1_WITHOUT_SHIM:stm32-uart
  - KERNEL_CRASHED: Uncaught plugin exception crashed kernel (PLUGIN_CRASH_DIV_ZERO)
  - DTO_MUTATION_LEAK: tamper-crash-grader mutated caller DTO maxScore from 10 to 100
[FAIL] G4_PIPELINE_IMMUTABILITY_BOUNDED_STATE_BACKPRESSURE
  - FILTER_TO_FILTER_COUPLING: filter-normalize.ts imports sibling filter "./filter-validate.ts"
  - NO_STREAM_BACKPRESSURE: measurement-pipeline.ts does not compose filters via node:stream/promises pipeline()
  - PIPELINE_CRASHED_ON_POISON: POISON_PACKET:P-BAD-1
[FAIL] G5_HYBRID_ADR0023_AND_TRACEABILITY
  - MISSING_ADR_0023: docs/adr/20261206-hybrid-monolith-grading-architecture.md not found
[FAIL] G6_E2E_DURABLE_RECOVERY_AND_HYBRID_FLOW
  - MISSING_EVENT_DRIVEN_GRADING: GradingModuleApi lacks processSubmissionEvent() durable consumer
Summary: 0/6 gates passed</div>

<p>Look closely at two starter files to see how subtle these defects appear during hurried sprint work. First, <code>starter/src/modules/grading/internal/grade-store.ts</code> reaches across two module boundaries at once (importing <code>submissions/internal/</code> AND querying <code>sub_entries</code> + <code>crs_experiments</code> directly):</p>

<pre><code class="language-typescript">// File: chay/swarch-3-5-lab/starter/src/modules/grading/internal/grade-store.ts (excerpt)
import type { DatabaseSync } from 'node:sqlite';
import { SubmissionRepository } from '../../submissions/internal/submission-repo.ts';

export class GradeStore {
  // DEFECT: cross-module SQL querying crs_experiments and sub_entries directly
  loadCrossModuleMetadata(submissionId: string, experimentId: string) {
    const subRow = this.db.prepare(&#96;SELECT student_id FROM sub_entries WHERE submission_id = ?&#96;).get(submissionId);
    const expRow = this.db.prepare(
      &#96;SELECT max_score, plugin_protocol FROM crs_experiments WHERE experiment_id = ?&#96;
    ).get(experimentId) as { max_score: number; plugin_protocol: string } | undefined;
    return { maxScore: expRow!.max_score, protocol: expRow!.plugin_protocol };
  }
}</code></pre>

<p>Second, <code>starter/src/modules/grading/internal/grader-kernel.ts</code> activates every plugin eagerly at boot without checking SemVer or forbidden permissions, and passes the caller's mutable DTO straight into untrusted plugin code:</p>

<pre><code class="language-typescript">// File: chay/swarch-3-5-lab/starter/src/modules/grading/internal/grader-kernel.ts (excerpt)
export class GraderKernel {
  constructor(plugins: readonly AnyGraderPlugin[]) {
    // DEFECT: Eagerly activates every plugin without checking SemVer or forbidden permissions
    for (const plugin of plugins) {
      this.loaded.set(plugin.manifest.protocol, plugin);
    }
  }

  gradeWithProtocol(protocol: string, dto: GraderInputDto): GraderOutcome {
    const plugin = this.loaded.get(protocol);
    if (!plugin) throw new Error(&#96;PLUGIN_NOT_FOUND:&#36;{protocol}&#96;);
    if (plugin.manifest.contractVersion === 2) {
      // DEFECT: passes raw mutable DTO directly and does not isolate crashes
      return (plugin as GraderPluginV2).grade(dto);
    }
    throw new Error(&#96;UNSUPPORTED_V1_WITHOUT_SHIM:&#36;{protocol}&#96;);
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Silencing CI by weakening the auditor, dumping helpers into a giant <code>shared/</code> folder, or using plain in-memory <code>EventEmitter</code>.</strong> Under deadline pressure, developers are tempted to relax regex rules in <code>01-audit-monolith-gate.ts</code>, move <code>SubmissionRepository</code> into a <code>shared/</code> folder to dodge module-cycle checks (recreating a hidden monolith), or wire <code>grading &rarr; notifications</code> with Node's plain <code>EventEmitter</code> in RAM. A plain <code>EventEmitter</code> disappears the moment SMTP times out or the VPS restarts — always persist event publications inside the producer's local SQLite/PostgreSQL transaction before post-commit dispatch.</p></div>

<h3>3. Three-tier hints — read one level at a time only when stuck</h3>
<p>Copy <code>chay/swarch-3-5-lab/starter/</code> into <code>chay/swarch-3-5-lab/my-fix/</code> and attempt the fixes yourself first. Read the next tier only if blocked for more than ten minutes.</p>

<div class="callout warn">
<p><strong>Hint Tier 1 — Direction (which Chapter 3 lesson unlocks each gate):</strong></p>
<ul>
  <li><strong>G1:</strong> Re-read <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">3.1 Layered Architecture</a> — keep write paths strictly closed through <code>SubmissionService</code> so invariants never get skipped, while routing lightweight read-only endpoints through an open read query helper to stop the Business layer from turning into a pass-through sinkhole.</li>
  <li><strong>G2:</strong> Re-read <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2 Modular Monolith</a> — break circular dependencies by having <code>submissions</code> publish a self-contained <code>SubmissionAccepted</code> event (carrying <code>pluginProtocol</code>, <code>maxScore</code>, and <code>rawPackets</code>) so <code>grading</code> never queries <code>sub_entries</code> or <code>crs_experiments</code> and never imports <code>submissions/internal/</code>.</li>
  <li><strong>G3:</strong> Re-read <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">3.3 Microkernel</a> — store lazy factories in a catalog map during construction (0 loaded at boot), gate manifests by forbidden permissions + SemVer (<code>satisfiesCaretRange</code> from <code>lib/monolith-types.ts</code>), wrap <code>v1</code> plugins in an adapter shim, and wrap every invocation in <code>deepFreeze(structuredClone(dto))</code> + <code>try/catch</code> quarantine.</li>
  <li><strong>G4 &amp; G5:</strong> Re-read <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">3.4 Pipeline</a> — keep filters independent and pure (new immutable objects + <code>DLQ</code> side array), evict the oldest key when a <code>Map</code> reaches <code>maxKeys = 32</code>, connect <code>Readable &rarr; Transform &rarr; Writable</code> with <code>node:stream/promises</code> <code>pipeline()</code>, and document the hybrid trade-off honestly in <code>ADR-0023</code>.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Hint Tier 2 — Exact contracts verified by <code>01-audit-monolith-gate.ts</code> and <code>02-lab3-verify.test.ts</code>:</strong></p>
<ul>
  <li>Export <code>SubmissionReadQuery</code> from <code>submissions/index.ts</code>. When exported, Gate 1 instantiates <code>new SubmissionService(db, repo, coursesApi, bus)</code> and <code>new SubmissionController(service, new SubmissionReadQuery(db))</code>, calling <code>postSubmission</code> (must throw <code>DEADLINE_EXCEEDED</code> on late timestamps) plus <code>getSubmissionSummary</code>, <code>getStudentHistory</code>, <code>getSubmissionCount</code>.</li>
  <li>In <code>grading/internal/grader-kernel.ts</code>, return a structured result <code>{ ok: true, outcome }</code> (with <code>viaShim: true</code> for <code>stm32-uart</code>) or <code>{ ok: false, error, quarantined }</code> on rejected/crashing plugins, and keep <code>getLoadedCount() === 0</code> right after <code>new GraderKernel(...)</code>.</li>
  <li>In <code>grading/pipeline/measurement-pipeline.ts</code>, export <code>async function runMeasurementPipeline(packets, maxWindowKeys = 32, highWaterMark = 4)</code> using <code>pipeline()</code> from <code>node:stream/promises</code> with an async consumer tick (<code>setImmediate</code>) so <code>peakInFlight &lt; packets.length</code>, <code>retainedKeys &lt;= 32</code>, and <code>dlq.length === 2</code> on the audit's mixed batch.</li>
  <li>In <code>grading/index.ts</code>, export <code>GradingModuleApi(db, eventBus)</code> with <code>async processSubmissionEvent(event)</code> returning <code>{ pipeline, grade, dispatch }</code> and <code>findGrade(submissionId)</code>; in <code>notifications/index.ts</code>, subscribe to <code>SubmissionGraded</code> on <code>DurableInProcessEventBus</code> and expose <code>setSmtpDown(boolean)</code> and <code>getDeliveredCount()</code>.</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Hint Tier 3 — Near-solution file-by-file checklist:</strong></p>
<ol>
  <li><code>submissions/</code>: create <code>internal/submission-read-query.ts</code>; update <code>submission-controller.ts</code> to import only <code>SubmissionService</code> + <code>SubmissionReadQuery</code> (and <code>import type</code> for <code>SubmissionRecord</code>); update <code>submission-service.ts</code> to drop the <code>grading</code> import and write <code>sub_entries</code> + <code>eventBus.stagePublications(event)</code> inside one <code>BEGIN ... COMMIT</code> transaction.</li>
  <li><code>grading/internal/grade-store.ts</code>: remove <code>SubmissionRepository</code> import and <code>loadCrossModuleMetadata()</code>; keep only <code>grd_results</code> queries (<code>saveGrade</code>, <code>findBySubmissionId</code>).</li>
  <li><code>grading/internal/grader-kernel.ts</code>: check <code>FORBIDDEN_PERMISSIONS</code>, validate <code>^2.0.0</code> vs <code>2.3.0</code> and <code>^1.0.0</code> vs <code>1.9.0</code> (shim), store lazy factories in <code>this.catalog</code>, activate on first call, pass <code>deepFreeze(structuredClone(dto))</code>, and add failing protocols to <code>this.quarantined</code> inside <code>catch</code>.</li>
  <li><code>grading/pipeline/</code>: return <code>{ ok: false, deadLetter }</code> in <code>filter-validate.ts</code>; drop the sibling import and return <code>Object.freeze(...)</code> in <code>filter-normalize.ts</code>; add FIFO/LRU eviction at <code>maxKeys = 32</code> in <code>filter-window.ts</code>; compose <code>Readable &rarr; 3 Transforms &rarr; Writable</code> via <code>pipeline()</code> in <code>measurement-pipeline.ts</code>.</li>
  <li><code>grading/index.ts</code> + <code>notifications/index.ts</code> + <code>docs/adr/20261206-hybrid-monolith-grading-architecture.md</code>: wire <code>processSubmissionEvent()</code> and <code>DurableInProcessEventBus</code>; write MADR 4.0 <code>ADR-0023</code> with all required sections and &ge; 3 analyzed options.</li>
  <li>Verify with: <code>node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts my-fix</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code>, and <code>java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java my-fix</code>.</li>
</ol>
</div>

<h3>4. Grading rubric (10 points total)</h3>
<p>Grade your <code>my-fix/</code> directory honestly before inspecting <code>solution/</code>. This matches the scoring weight used for FPTU capstone milestones and OJT technical reviews.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Max</th><th>Full credit</th><th>Partial credit</th><th>0 points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Layered Boundary &amp; Sinkhole (G1)</strong></td><td>1.5</td><td><code>SubmissionController</code> routes all writes through closed <code>SubmissionService</code> (blocking late submissions with <code>DEADLINE_EXCEEDED</code>) and delegates simple GET reads to open <code>SubmissionReadQuery</code> (sinkhole ratio &lt; 70% measured via <code>SubmissionService</code> proxy; note: 70% is a pedagogical lab threshold, stricter than Richards &amp; Ford's 80% heuristic — measure real numbers on your codebase).</td><td>Layer skip fixed, but sinkhole ratio stays &ge; 70% or reverse import remains.</td><td>Controller still imports <code>SubmissionRepository</code> or accepts late submissions.</td></tr>
    <tr><td><strong>2. Modular Monolith DAG, SQL &amp; Durable Events (G2)</strong></td><td>2.0</td><td>Zero <code>internal/</code> leaks, zero cross-table SQL on foreign prefixes, acyclic DAG across all 4 modules, and <code>notifications</code> subscribes via <code>DurableInProcessEventBus</code>.</td><td>Cycle broken, but foreign SQL query or volatile event dispatch remains.</td><td><code>grading &harr; submissions</code> cycle or internal import leak remains.</td></tr>
    <tr><td><strong>3. Microkernel Contract &amp; Isolation (G3)</strong></td><td>2.0</td><td>0 plugins active at boot, SemVer rejects <code>^0.9.0</code> &amp; bridges <code>^1.0.0</code> via <code>N-1</code> shim, forbidden permissions blocked, caller DTO protected via <code>deepFreeze</code>, and crashing plugin quarantined safely.</td><td>Lazy load and SemVer work, but caller DTO still mutates or crash kills kernel.</td><td>Eager boot or <code>rogue-shell-grader</code> still executes.</td></tr>
    <tr><td><strong>4. Pipeline Independence, DLQ, Cap &amp; Backpressure (G4)</strong></td><td>2.0</td><td>Zero filter-to-filter coupling, immutable normalization, poison packets routed to <code>DLQ</code>, bounded window capped at <code>&le; 32</code> keys, and streaming <code>pipeline()</code> limits <code>peakInFlight</code>.</td><td>DLQ and cap work, but in-place mutation or full-batch buffering remains.</td><td>Poison packet crashes batch or unbounded <code>Map</code> grows without cap.</td></tr>
    <tr><td><strong>5. Hybrid Monolith ADR-0023 (G5)</strong></td><td>1.5</td><td>Complete MADR 4.0 <code>ADR-0023</code> with &ge; 3 honest options (<code>Good/Bad, because</code>), measurable <code>Revisit Trigger</code>, <code>When NOT to use</code>, <code>Confirmation</code>, and all 4 module names.</td><td>ADR exists, but lists only 1–2 options or omits honest cons / revisit trigger.</td><td>Missing <code>ADR-0023</code>.</td></tr>
    <tr><td><strong>6. E2E Recovery (G6 in Node) &amp; Java 21 Static Check (G1–G5)</strong></td><td>1.0</td><td>End-to-end SQLite flow survives <code>SMTP_DOWN_503</code> with idempotent <code>republishIncomplete()</code>, 6/6 <code>node:test</code> green (G1–G6), and <code>03-JavaChapter3MonolithGate.java my-fix</code> reports 0 static violations (Java checks G1–G5 statically; G6 runs in Node.js).</td><td>Node tests pass (G1–G6), but Java 21 static check (G1–G5) not verified on <code>my-fix</code>.</td><td>E2E flow loses notifications or fails tests.</td></tr>
  </tbody>
</table>

<h3>5. Spring Boot &amp; Java 21 counterpart (real JDK 21 run + Spring Modulith / ArchUnit / Spring Batch)</h3>
<p>In Java 21 / Spring Boot teams at FPT Software, the exact same four monolithic styles coexist cleanly inside one Spring Boot artifact: <strong>Spring Modulith</strong> enforces module boundaries and durable event publications (<code>@ApplicationModuleListener</code> + <code>event_publication</code> table), <strong>ArchUnit</strong> guards closed layers inside each module, <strong><code>List&lt;GraderPlugin&gt;</code></strong> or <strong><code>ServiceLoader</code></strong> implements the Microkernel contract, and <strong>Spring Batch</strong> runs chunked, fault-tolerant pipelines. First, run our real single-file JDK 21 static auditor (<code>chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java</code>) — note that Java checks <strong>Gates G1–G5 statically</strong> while Gate G6 (end-to-end SQLite runtime recovery) runs in Node.js — using <code>record</code> and a <code>switch</code> expression (Java 14+) on JDK 21:</p>

<pre><code class="language-java">// File: chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java (excerpt)
public record Violation(String gate, String code, String detail) {}
public record GateReport(String target, List&lt;Violation&gt; violations) {}

String verdict = switch (report.violations().size()) {
    case 0 -&gt; "PASS";
    default -&gt; "FAIL";
};
System.out.printf("[%s] Java 21 Chapter 3 Monolith Gate: %s (violations=%d)%n",
    verdict, report.target(), report.violations().size());</code></pre>

<pre><code class="language-bash"># Run with JDK 21 (default audits starter + solution; pass my-fix for your own folder)
java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java
# java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java my-fix</code></pre>

<div class="out">[FAIL] Java 21 Chapter 3 Monolith Gate: starter (violations=12)
  - [G1] LAYER_SKIP: SubmissionController imports SubmissionRepository directly
  - [G2] INTERNAL_IMPORT_LEAK: src/modules/grading/internal/grade-store.ts -&gt; ../../submissions/internal/submission-repo.ts
  - [G2] CROSS_MODULE_SQL: src/modules/grading/internal/grade-store.ts touches FROM crs_experiments
  - [G2] CROSS_MODULE_SQL: src/modules/grading/internal/grade-store.ts touches FROM sub_entries
  - [G2] MODULE_CYCLE: Circular module dependency detected in src/modules
  - [G2] VOLATILE_EVENT_BUS: notifications/index.ts does not use DurableInProcessEventBus
  - [G3] NO_DTO_FREEZE: grader-kernel.ts passes unfrozen DTO to plugins
  - [G3] NO_SEMVER_GATE: grader-kernel.ts skips SemVer range check
  - [G3] NO_FAULT_QUARANTINE: grader-kernel.ts lacks crash isolation/quarantine
  - [G4] FILTER_COUPLING: filter-normalize.ts imports sibling filter directly
  - [G4] NO_STREAM_PIPELINE: measurement-pipeline.ts lacks node:stream/promises backpressure
  - [G5] MISSING_ADR_0023: Missing docs/adr/20261206-hybrid-monolith-grading-architecture.md
[PASS] Java 21 Chapter 3 Monolith Gate: solution (violations=0)</div>

<p>In a full Spring Boot 3.4+ project, one JUnit 5 architecture test combines <strong>Spring Modulith</strong> (verifying acyclic modules and hidden <code>.internal.*</code> sub-packages) with <strong>ArchUnit</strong> (locking closed layers inside <code>submissions</code>) — note that this snippet is illustrative and does not execute in the course sandbox because Spring Boot / Spring Modulith / ArchUnit Maven dependencies are not installed here; the full 6-gate static + runtime checks (G1–G6) ran live in Node.js, while the JDK 21 demo above checked Gates G1–G5 statically:</p>

<pre><code class="language-java">// Illustrative Spring Boot 3.4+ JUnit 5 + Spring Modulith + ArchUnit hybrid monolith test
// (Not executed in sandbox — requires Maven/Gradle Spring Modulith &amp; ArchUnit dependencies)
package com.labflow.architecture;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

class Chapter3HybridMonolithFitnessTest {
    @Test
    void modulesMustBeAcyclicAndHideInternalPackages() {
        ApplicationModules.of(com.labflow.LabFlowApplication.class).verify();
    }

    @Test
    void submissionWebLayerMustNotBypassServiceLayer() {
        var classes = new ClassFileImporter().importPackages("com.labflow.submissions");
        noClasses().that().resideInAPackage("..submissions.web..")
            .should().dependOnClassesThat().resideInAPackage("..submissions.persistence..")
            .check(classes);
    }
}</code></pre>

<h3>6. 🛠 Milestone 3: Design &amp; guard your capstone's Monolithic Architecture</h3>
<p>Now apply Chapter 3 to <strong>your own registered capstone topic</strong> (chosen in Lesson <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a>, baselined in <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Milestone 1</a>, and documented in <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Milestone 2</a>). Instead of blindly splitting your capstone into microservices before you have real traffic, Milestone 3 structures your single-process backend into clean, CI-enforced monolithic boundaries ready to evolve.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Outer Shell (3.2)</span><span class="lz-v">3–5 domain modules under <code>src/modules/&lt;domain&gt;/</code> with public <code>index.ts</code> (or Java root package), hidden <code>internal/</code>, exclusive SQL table prefixes, acyclic DAG, and durable in-process events.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Module Interior (3.1)</span><span class="lz-v">Closed <code>Controller &rarr; Service &rarr; Repository</code> for write invariants + open read-query path for simple GET views so sinkhole ratio stays below 70% (70% is a pedagogical lab threshold, stricter than Richards &amp; Ford's 80% heuristic; measure real numbers on your own codebase).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Extension Seam (3.3)</span><span class="lz-v">At least 1 Microkernel seam (only if your domain has pluggable formats/providers/rules) with manifest validation, SemVer gate, frozen DTO, and crash quarantine.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Stream Seam (3.4)</span><span class="lz-v">At least 1 unidirectional Pipes-and-Filters pipeline (only if your domain ingests files, media, or telemetry batches) with DLQ, immutable transforms, bounded state, and backpressure.</span></div>
  <div class="lz-layer"><span class="lz-k">5. ADR + CI Gate</span><span class="lz-v">1 MADR 4.0 Monolithic Style Decision ADR (like <code>ADR-0023</code>) + an automated <code>node:test</code> (or JUnit/Spring Modulith) boundary fitness test running in under 1 second (the ~147 ms figure in this lab is a single-run measurement on the authoring machine).</span></div>
</div>

<p><strong>What Milestone 3 means for each suggested capstone topic (note: only add Microkernel or Pipeline where your domain genuinely needs them — never force all four styles onto pure CRUD!):</strong></p>

<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Modular Monolith Modules &amp; Table Prefixes (3.2)</th><th>Where Microkernel (3.3) or Pipeline (3.4) Actually Fits</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Default)</strong></td><td><code>courses</code> (<code>crs_</code>), <code>submissions</code> (<code>sub_</code>), <code>grading</code> (<code>grd_</code>), <code>notifications</code> (<code>ntf_</code>)</td><td><strong>Both fit:</strong> Microkernel for subject-specific graders (<code>circuit-spice-v2</code>, <code>stm32-uart-v1</code>) + Pipeline for raw IoT/lab measurement streams.</td></tr>
    <tr><td><strong>2. CT-Ticket (Event Ticketing)</strong></td><td><code>events</code> (<code>evt_</code>), <code>orders</code> (<code>ord_</code>), <code>payments</code> (<code>pay_</code>), <code>tickets</code> (<code>tkt_</code>)</td><td><strong>Microkernel fits:</strong> Pluggable payment gateway adapters (VNPay, MoMo, Stripe) behind one versioned contract; skip heavy streaming pipeline unless importing massive partner CSV seat maps.</td></tr>
    <tr><td><strong>3. MediQueue (Clinic Booking)</strong></td><td><code>patients</code> (<code>pat_</code>), <code>schedules</code> (<code>sch_</code>), <code>appointments</code> (<code>apt_</code>), <code>reminders</code> (<code>rem_</code>)</td><td><strong>Pipeline fits:</strong> Nightly lab-result PDF/HL7 import &amp; PII redaction pipeline with DLQ; keep appointment CRUD cleanly Layered inside each module (no artificial Microkernel).</td></tr>
    <tr><td><strong>4. FreshRoute (Cold-Chain Delivery)</strong></td><td><code>fleet</code> (<code>flt_</code>), <code>shipments</code> (<code>shp_</code>), <code>telemetry</code> (<code>tel_</code>), <code>alerts</code> (<code>alt_</code>)</td><td><strong>Both fit:</strong> Microkernel for diverse GPS/temperature hardware decoders + Pipeline for bounded-memory truck sensor ingestion with DLQ.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (1-on-1 Tutoring)</strong></td><td><code>profiles</code> (<code>prf_</code>), <code>bookings</code> (<code>bkg_</code>), <code>escrow</code> (<code>esc_</code>), <code>payouts</code> (<code>pyo_</code>)</td><td><strong>Microkernel fits:</strong> Pluggable payout/invoice tax rules or video-room providers; keep escrow strictly Layered + Modular Monolith (interactive ACID ledger is NOT a Pipeline!).</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Define 3–5 cohesive domain modules with strict table prefixes and zero cyclic imports</td><td>Write your Chapter 3 Style ADR explicitly justifying which styles you adopted AND which ones you intentionally skipped (with measurable Revisit Triggers).</td></tr>
  </tbody>
</table>

<p><strong>Ready-to-copy sample <code>ADR-0023</code> (from <code>chay/swarch-3-5-lab/solution/docs/adr/20261206-hybrid-monolith-grading-architecture.md</code>):</strong></p>

<pre><code class="language-text">---
id: 20261206-hybrid-monolith-grading-architecture
status: accepted
date: 2026-12-06
topic: chapter3-monolithic-style-synthesis
related-adrs: ADR-0019, ADR-0020, ADR-0021, ADR-0022
---

# ADR-0023: Hybrid Monolithic Architecture (Modular Monolith + Microkernel + Pipeline) for LabFlow AI Submission &amp; Automated Grading

## Context and Problem Statement
LabFlow AI runs on a single 6 GB RAM VPS (Cloudflare -&gt; nginx -&gt; Docker Compose) maintained by a 4-student FPTU capstone squad. Our Experiment Submission &amp; Automated Grading subsystem must enforce strict deadline rules, isolate four domain modules (courses, submissions, grading, notifications) without cyclic dependencies or cross-table SQL, support diverse lab grading plugins (v2 and legacy v1 shims) without crashing or tampering with shared DTOs, and ingest raw lab measurement streams with dead-letter handling and bounded RAM.

## Decision Drivers
* Keep deployment to a single Node.js (or Spring Boot) unit to fit a 6 GB RAM VPS without network/distributed-tracing overhead.
* Enforce strict module boundaries (&#96;courses&#96;, &#96;submissions&#96;, &#96;grading&#96;, &#96;notifications&#96;) so each module owns its SQL table prefix and can be extracted later if needed.
* Allow course lecturers to add new lab grader plugins safely (SemVer gate, forbidden-permission block, deepFreeze DTO, crash quarantine).
* Process raw measurement batches with backpressure, dead-letter routing, and a hard RAM cap (&#96;maxKeys &lt;= 32&#96;).

## Considered Options
* Option A: Pure Layered Monolith (package by layer, shared DB tables, hard-coded if/else graders)
* Option B: Hybrid Monolithic Architecture (Modular Monolith outer shell + Layered/Read-Query split inside modules + Microkernel GraderKernel + Streaming Pipes-and-Filters pipeline)
* Option C: Four separate Microservices deployed on the 6 GB RAM VPS with a distributed message broker

## Decision Outcome
Chosen option: "Option B: Hybrid Monolithic Architecture", because it combines the low operational cost of one deployment unit with strict CI-verified module boundaries, safe plugin extensibility, and bounded-memory stream processing.

### Consequences
* Good, because the 4-student squad deploys one artifact on the 6 GB VPS while preventing layer skipping, cross-module SQL leaks, plugin crashes, and OOM spikes via a sub-1s CI gate.
* Bad, because developers must follow module export rules, write durable event listeners instead of calling internal repositories directly, and maintain N-1 compatibility shims for legacy grader plugins.

### Confirmation
Verified automatically on every pull request by &#96;chay/swarch-3-5-lab/01-audit-monolith-gate.ts&#96;, &#96;chay/swarch-3-5-lab/02-lab3-verify.test.ts&#96;, and &#96;chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java&#96;.

## Pros and Cons of the Options

### Option A: Pure Layered Monolith (package by layer, shared DB tables, hard-coded if/else graders)
* Good, because any beginner can start coding controllers and repositories in minutes with zero module manifests.
* Bad, because cross-table SQL joins and controller-to-repository shortcuts quickly rot the codebase into a Big Ball of Mud, and every new lab subject requires editing and redeploying core grading conditionals.

### Option B: Hybrid Monolithic Architecture (Modular Monolith + Microkernel + Pipeline)
* Good, because one process keeps RAM and deployment simple while delivering strict domain boundaries (&#96;crs_&#96;, &#96;sub_&#96;, &#96;grd_&#96;, &#96;ntf_&#96;), lazy fault-isolated plugins, and backpressured DLQ pipelines.
* Bad, because it introduces upfront structural discipline (module &#96;index.ts&#96; gates, durable &#96;sys_event_publications&#96; table, frozen DTO cloning, and stream transforms) compared to a naive CRUD app.

### Option C: Four separate Microservices deployed on the 6 GB RAM VPS with a distributed message broker
* Good, because each service can scale independently and choose a different runtime language.
* Bad, because four services plus a broker increase operational surface area and RAM pressure on a 6 GB VPS, adding deployment coordination, network latency, retries, and distributed consistency complexity that a 4-person squad does not need yet.

## More Information

### Revisit Trigger
Revisit extracting &#96;grading&#96; into an independent service (with a dedicated broker) once concurrent exam-week grading exceeds 500 submissions/minute, a third-party untrusted plugin requires OS/container sandboxing outside the Node.js process, or the engineering team grows past 2 independent squads.

### When NOT to use
Do not introduce Modular Monolith event registries, Microkernel SemVer shims, and streaming pipelines for a tiny 2-table CRUD admin tool with fewer than 5 endpoints and zero third-party grading formats — a clean 3-layer app is simpler and faster.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Jumping straight to Microservices in Milestone 3 before proving clean monolithic boundaries.</strong> Industry evidence is unambiguous: <strong>Shopify</strong> (2019, <em>Deconstructing the Monolith</em>) chose to modularize inside its Rails monolith to keep developer productivity high; <strong>Segment</strong> (2018, <em>Goodbye Microservices</em>) consolidated dozens of microservices back into one service after operational overhead stalled small teams; and the <strong>Amazon Prime Video</strong> engineering team (2023) reported reducing infrastructure costs by over 90% for a specific audio/video monitoring workflow by moving steps back into a single process (note: that figure applies to that specific workflow, not a blanket rule that microservices are always pricier). If you cannot keep four folders acyclic inside one Git repo, putting HTTP networks between them will only produce a slower, harder-to-debug distributed monolith.</p></div>

<div class="callout ok">
  <p><strong>🎯 Milestone 3 — Done when &amp; Submission checklist:</strong></p>
  <ul>
    <li>Your capstone Git repository has a clean <code>milestone-3</code> commit or tag organizing backend code into 3–5 cohesive domain modules with exclusive SQL table prefixes, closed write layers, zero cyclic imports, and durable in-process event publication for cross-module reactions.</li>
    <li>Your repository includes your Chapter 3 Monolithic Style ADR (following MADR 4.0 like <code>ADR-0023</code>, explicitly stating which styles you chose, which you intentionally skipped, honest trade-offs, and measurable Revisit Triggers) plus an automated boundary fitness test suite (<code>node --test</code> or Spring Modulith/ArchUnit) running in under 1 second.</li>
    <li><strong>Submit:</strong> repository URL + commit/tag <code>milestone-3</code> + terminal screenshot showing <code>Summary: 6/6 gates passed</code> (or your adapted capstone boundary gate) and your green test run.</li>
  </ul>
</div>

<h3>7. 🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Extract <code>notifications</code> to an out-of-process adapter with zero changes to <code>grading</code>:</strong> Add a second implementation of the <code>SubmissionGraded</code> subscriber that writes JSON payloads into an outbox/queue stub instead of calling SMTP directly, proving that <code>submissions</code> and <code>grading</code> require <strong>0 lines of code changes</strong> when a module graduates into a separate worker.</li>
  <li><strong>Challenge B — Add a strict GitHub Actions Chapter 3 Fitness Gate:</strong> Using <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>, write <code>.github/workflows/chapter3-monolith-gate.yml</code> that runs <code>01-audit-monolith-gate.ts</code>, <code>02-lab3-verify.test.ts</code>, and <code>03-JavaChapter3MonolithGate.java</code> on every pull request touching <code>src/modules/**</code> or <code>docs/adr/**</code>.</li>
  <li><strong>Challenge C — Upgrade <code>GraderKernel</code> to two-strike quarantine + timed recovery probe:</strong> Instead of permanently quarantining a plugin after its first error, mirror cuongthai.com's circuit breaker (Lesson 3.3): quarantine after 2 consecutive faults, allow a single half-open probe after a cooldown window, and auto-restore if the probe passes.</li>
</ul>

<h3>8. How teams do this at work &amp; what interviewers ask</h3>
<p><strong>At work (combining monolithic styles on real squads &amp; FPT Software OJT):</strong> Real production backends rarely wear a single textbook label. A mature Node.js or Spring Boot monolith typically uses <strong>Modular Monolith</strong> as its outer skeleton (owning folders, schemas, and team boundaries), <strong>Layered + Read-Query split</strong> inside CRUD-heavy modules, <strong>Microkernel</strong> only on the exact seam where business formats/providers multiply (payment gateways, ERP connectors, lab rubrics), and <strong>Pipes-and-Filters</strong> only on streaming/batch ingestion paths (CSV imports, media, IoT telemetry). On OJT outsourcing projects at FPT Software, proposing a Modular Monolith guarded by automated ArchUnit / Spring Modulith / Node fitness tests shows senior engineering judgment: you keep deployment trivial for the client's budget while guaranteeing clean extraction seams if traffic spikes later.</p>

<p><strong>What interviewers will ask (3 seniority levels):</strong></p>
<ol>
  <li><strong>Intern / OJT level:</strong> <em>"In our monolith, why did you let <code>GET /api/submissions/:id/summary</code> read through <code>SubmissionReadQuery</code> instead of <code>SubmissionService</code>, while strictly blocking <code>POST /api/submissions</code> from touching <code>SubmissionRepository</code> directly?"</em>
    <br><strong>Sample answer:</strong> "Write commands enforce critical business invariants like deadline validation and atomic event staging, so the Business layer must stay <strong>closed</strong> on writes — bypassing it caused late submissions to slip through in <code>starter/</code>. Pure read endpoints carry zero domain logic; forcing them through empty service methods creates the <strong>Architecture Sinkhole</strong> anti-pattern (80% pass-through overhead). Using an explicit open read-query path protects write invariants while keeping reads lean."
    <br><strong>Follow-up "why":</strong> "Couldn't an open read query accidentally leak internal columns or another student's data?" — Yes, which is why the read query returns an explicit minimal projection (<code>submissionId</code>, <code>status</code>) and still applies authorization filters at the API boundary, never returning raw database entities.
    <br><strong>Common mistake:</strong> Claiming "every single endpoint must always go through Controller &rarr; Service &rarr; Repository with zero exceptions" or, at the opposite extreme, opening writes to bypass the Service layer too.</li>
  <li><strong>Junior / 1–2 years:</strong> <em>"How did you break the circular dependency between <code>submissions</code> and <code>grading</code> without merging them into one module or deploying Kafka?"</em>
    <br><strong>Sample answer:</strong> "In <code>starter/</code>, <code>submissions</code> called <code>grading</code> synchronously while <code>grading</code> queried <code>sub_entries</code> and imported <code>submissions/internal/</code>. We broke the cycle by reversing the coupling into a durable in-process domain event: <code>submissions</code> writes <code>sub_entries</code> and stages a self-contained <code>SubmissionAccepted</code> publication in <code>sys_event_publications</code> inside the same local database transaction, then dispatches post-commit. <code>grading</code> subscribes to that event, owns only <code>grd_results</code>, and never imports <code>submissions</code> or runs cross-table SQL — zero Kafka required on our 6 GB VPS."
    <br><strong>Follow-up "why":</strong> "What happens if the listener fails right after commit, like when SMTP returns <code>503</code>?" — The producer's transaction stays committed (so grades are never rolled back just because email is down), the publication row remains <code>INCOMPLETE</code> with the error message, and an idempotent recovery job (<code>republishIncomplete()</code> + unique <code>event_id</code>) retries safely once SMTP recovers.
    <br><strong>Common mistake:</strong> Using Node's plain in-memory <code>EventEmitter</code> and claiming it is "event-driven and resilient" — in-memory listeners drop events silently on failure or restart.</li>
  <li><strong>Mid / Senior (3+ years):</strong> <em>"Your lab runs third-party grader plugins inside the Node.js process with <code>deepFreeze</code> and <code>try/catch</code> quarantine. When does that Microkernel boundary stop being safe, and what is your Revisit Trigger?"</em>
    <br><strong>Sample answer:</strong> "In-process <code>deepFreeze</code> and <code>try/catch</code> protect against accidental bugs and DTO mutation from trusted internal or lecturer-reviewed plugins. They are <strong>not</strong> a security sandbox: malicious JavaScript in the same V8 isolate can still spin an infinite CPU loop, exhaust heap memory, or probe environment variables (even Node.js official docs warn that <code>node:vm</code> is not a security boundary). That is why <code>ADR-0023</code> defines explicit Revisit Triggers: if we ever execute untrusted student/third-party plugins or exceed 500 submissions/minute at exam peak, we isolate plugin execution into a separate OS container / worker process or extract <code>grading</code> as an independent service."
    <br><strong>Follow-up "why":</strong> "Why not run every plugin in its own Docker container from Day 1?" — As an operational judgment for a 6 GB RAM VPS context (not a measured benchmark), running a separate container per plugin adds orchestration complexity, startup overhead, and memory pressure while all current plugins are written and code-reviewed by lecturers; container isolation is therefore deferred until the Revisit Trigger fires (untrusted third-party plugins or resource demand exceeding the current VPS).
    <br><strong>Common mistake:</strong> Confusing fault isolation (<code>try/catch</code>) with security sandboxing, or recommending Kubernetes on a 6 GB student VPS "just in case".</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your repairs in <code>my-fix/</code> against <code>chay/swarch-3-5-lab/solution/</code>. Below are four representative fixes spanning Gates 1–4 — first, <code>solution/src/modules/submissions/internal/submission-controller.ts</code> closing the write path while opening lightweight read queries (note: <code>routeTraces</code> and <code>isSinkholePassThrough</code> inside the controller are a <em>simulated telemetry metric</em> for the runtime walkthrough; <code>01-audit-monolith-gate.ts</code> does NOT trust that self-reported flag and instead wraps <code>SubmissionService</code> in a <code>Proxy</code> to independently count read routes passing through the Service layer):</p>

<pre><code class="language-typescript">// File: chay/swarch-3-5-lab/solution/src/modules/submissions/internal/submission-controller.ts (excerpt)
import type { RawMeasurementPacket } from '../../../../../lib/monolith-types.ts';
import type { SubmissionRecord } from './submission-repo.ts';
import { SubmissionReadQuery } from './submission-read-query.ts';
import { SubmissionService } from './submission-service.ts';

export interface RouteTrace {
  readonly route: string;
  readonly isSinkholePassThrough: boolean; // simulated walkthrough metric (Gate 1 uses a Service Proxy)
}

export class SubmissionController {
  private readonly service: SubmissionService;
  private readonly readQuery: SubmissionReadQuery;
  private readonly routeTraces: RouteTrace[] = [];

  constructor(service: SubmissionService, readQuery: SubmissionReadQuery) {
    this.service = service;
    this.readQuery = readQuery;
  }

  postSubmission(submissionId: string, studentId: string, experimentId: string, submittedAtIso: string, rawPackets: RawMeasurementPacket[]): SubmissionRecord {
    this.routeTraces.push({ route: 'POST /api/submissions', isSinkholePassThrough: false });
    return this.service.submitExperiment(submissionId, studentId, experimentId, submittedAtIso, rawPackets).record;
  }

  getSubmissionSummary(submissionId: string) {
    this.routeTraces.push({ route: 'GET /api/submissions/:id/summary', isSinkholePassThrough: false });
    return this.readQuery.getSummary(submissionId);
  }
}</code></pre>

<p>Second, <code>solution/src/modules/grading/internal/grader-kernel.ts</code> combining lazy boot registration, permission &amp; SemVer gating, <code>N-1</code> shim, <code>deepFreeze(structuredClone(dto))</code>, and crash quarantine:</p>

<pre><code class="language-typescript">// File: chay/swarch-3-5-lab/solution/src/modules/grading/internal/grader-kernel.ts (excerpt)
const frozenInput = deepFreeze(structuredClone(dto));
try {
  if (plugin.manifest.contractVersion === 2) {
    const outcome = (plugin as GraderPluginV2).grade(frozenInput);
    return { ok: true, outcome };
  }
  const v1 = plugin as GraderPluginV1;
  const values = frozenInput.measurements.map((m) =&gt; m.valueSi);
  const legacy = v1.evaluateLegacy(frozenInput.studentId, values, frozenInput.maxScore);
  return {
    ok: true,
    outcome: {
      pluginId: v1.manifest.id,
      score: legacy.points,
      passed: legacy.points &gt;= frozenInput.maxScore * 0.6,
      summary: legacy.note,
      viaShim: true,
    },
  };
} catch (err) {
  this.quarantined.add(protocol);
  return { ok: false, error: &#96;ISOLATED_FAULT:&#36;{err instanceof Error ? err.message : String(err)}&#96;, quarantined: true };
}</code></pre>

<p>Third, <code>solution/src/modules/grading/pipeline/filter-window.ts</code> capping in-memory state strictly at <code>maxKeys = 32</code>:</p>

<pre><code class="language-typescript">// File: chay/swarch-3-5-lab/solution/src/modules/grading/pipeline/filter-window.ts (excerpt)
export class BoundedWindowFilter {
  private readonly maxKeys: number;
  private readonly latestByKey = new Map&lt;string, NormalizedMeasurement&gt;();
  private evictedCount = 0;

  constructor(maxKeys = 32) {
    this.maxKeys = maxKeys;
  }

  ingest(item: NormalizedMeasurement): NormalizedMeasurement {
    const key = &#96;&#36;{item.studentId}:&#36;{item.sensorId}&#96;;
    if (this.latestByKey.has(key)) {
      this.latestByKey.delete(key);
    } else if (this.latestByKey.size &gt;= this.maxKeys) {
      const oldestKey = this.latestByKey.keys().next().value;
      if (oldestKey !== undefined) {
        this.latestByKey.delete(oldestKey);
        this.evictedCount++;
      }
    }
    this.latestByKey.set(key, item);
    return item;
  }
}</code></pre>

<p>Fourth, <code>solution/src/modules/grading/index.ts</code> committing <code>grd_results</code> + staging <code>SubmissionGraded</code> atomically before post-commit dispatch (so SMTP outages never roll back grades):</p>

<pre><code class="language-typescript">// File: chay/swarch-3-5-lab/solution/src/modules/grading/index.ts (excerpt)
this.db.exec('BEGIN');
try {
  this.store.saveGrade(grade);
  this.eventBus.stagePublications(gradedEvent);
  this.db.exec('COMMIT');
} catch (err) {
  this.db.exec('ROLLBACK');
  throw err;
}
const dispatch = this.eventBus.dispatchPostCommit(gradedEvent);</code></pre>

<p>Now run all three verification commands — the live SQLite end-to-end walkthrough, the 6-gate CLI auditor on <code>solution</code>, and the full 6-test <code>node:test</code> suite (measured on macOS arm64, Node v26.8.1 — one run; timings will differ on your machine):</p>

<pre><code class="language-bash"># 1. Run the live end-to-end Hybrid Monolith walkthrough on SQLite
node --no-warnings chay/swarch-3-5-lab/04-run-hybrid-monolith.ts

# 2. Audit the repaired Chapter 3 Hybrid Monolith
node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts solution

# 3. Run the 6-test automated verification suite (pass LAB_TARGET=my-fix for your own folder)
node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code></pre>

<div class="out">=== LabFlow Chapter 3 Hybrid Monolith Runtime Walkthrough [solution] ===
[Boot] GraderKernel active plugins at startup: 0/5 (lazy activation)
  plugin=circuit-spice-v2 status=REGISTERED_V2 (compat core=2.3.0 range=^2.0.0)
  plugin=stm32-uart-v1 status=REGISTERED_V1_SHIM (N-1 shim active for range=^1.0.0 (deprecate in Core 3.0.0))
  plugin=legacy-v0-grader status=REJECTED (SEMVER_INCOMPATIBLE:^0.9.0)
  plugin=rogue-shell-grader status=REJECTED (FORBIDDEN_PERMISSION:child_process.exec,fs.write)
  plugin=tamper-crash-grader status=REGISTERED_V2 (compat core=2.3.0 range=^2.0.0)
[Flow 1 - Layered] Late submission blocked: DEADLINE_EXCEEDED:EXP-EE-01
[Flow 2 - Pipeline] input=42 clean=40 dlq=2 retainedKeys=32/32 evicted=8 peakInFlight=29
[Flow 2 - Grader v2] submission=SUB-1001 plugin=circuit-spice-v2 score=10/10 summary="avgV=5.00V (40 samples)"
[Flow 2 - SMTP Down] gradeSaved=true failedPublications=EVT-GRD-SUB-1001::notifications(SMTP_DOWN_503) deliveredEmails=0
[Flow 3 - N-1 Shim] submission=SUB-1002 plugin=stm32-uart-v1 score=10/10 summary="legacy-v1 student=SE180202 avg=3.31V"
[Flow 3 - Fault Isolation] ok=false quarantined=true callerMaxScoreIntact=10
[Flow 4 - Event Recovery] pass1Recovered=2 pass2Recovered=0 totalDeliveredEmails=2
[Flow 5 - Layered Metrics] routes=4 sinkhole=0 ratio=0% activePluginsNow=3</div>

<div class="out">=== LabFlow Chapter 3 Hybrid Monolith Audit [solution] ===
[PASS] G1_LAYERED_BOUNDARY_AND_SINKHOLE
[PASS] G2_MODULAR_MONOLITH_DAG_AND_SQL
[PASS] G3_MICROKERNEL_CONTRACT_AND_ISOLATION
[PASS] G4_PIPELINE_IMMUTABILITY_BOUNDED_STATE_BACKPRESSURE
[PASS] G5_HYBRID_ADR0023_AND_TRACEABILITY
[PASS] G6_E2E_DURABLE_RECOVERY_AND_HYBRID_FLOW
Summary: 6/6 gates passed</div>

<div class="out">✔ starter/ fails all 6 Chapter 3 gates (4 code defects + missing ADR-0023 + missing E2E flow) (12.952208ms)
✔ solution/ passes G1 Layered Boundary &amp; Sinkhole Gate (Lesson 3.1) (18.624ms)
✔ solution/ passes G2 Modular Monolith DAG, SQL Prefix &amp; Durable Event Gate (Lesson 3.2) (5.478958ms)
✔ solution/ passes G3 Microkernel Lazy Boot, SemVer, Permissions &amp; DTO Isolation Gate (Lesson 3.3) (5.073583ms)
✔ solution/ passes G4 Pipeline Independence, DLQ, Bounded RAM &amp; Backpressure Gate (Lesson 3.4) (5.162041ms)
✔ solution/ passes G5 ADR-0023 &amp; G6 End-to-End Durable Recovery Gate (4.311542ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 146.55725</div>

<p>Look at what those three real outputs prove together: at startup <strong>0/5</strong> plugins are loaded in memory; late submissions are blocked cleanly; 42 raw packets flow through the backpressured stream (2 poison packets routed to <code>DLQ</code>, window capped at <code>32/32</code> keys with 8 evictions, <code>peakInFlight=29 &lt; 42</code>); both <code>circuit-spice-v2</code> and <code>stm32-uart-v1</code> (via <code>N-1</code> shim) grade accurately while <code>tamper-crash-grader</code> is quarantined with <code>callerMaxScoreIntact=10</code>; SMTP downtime leaves grades intact and <code>republishIncomplete()</code> delivers both queued emails idempotently (<code>pass1Recovered=2</code>, <code>pass2Recovered=0</code>); and all 6 automated tests finish in ~147 ms (one run on the authoring machine).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts starter</code> and read every RED failure across Gates G1–G6.</li>
    <li>Copy <code>chay/swarch-3-5-lab/starter/</code> into <code>chay/swarch-3-5-lab/my-fix/</code> and repair Gates G1 through G6 (including writing <code>ADR-0023</code>) without weakening <code>01-audit-monolith-gate.ts</code>.</li>
    <li>Verify all 6 gates (G1–G6) in Node.js and static Gates G1–G5 in Java 21 by running <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code> and <code>java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java my-fix</code> — do NOT try to cheat Gate 1 by flipping <code>isSinkholePassThrough</code> flags in the controller (move simple reads to <code>SubmissionReadQuery</code>; the auditor wraps <code>SubmissionService</code> with a Proxy anyway).</li>
    <li>Apply Milestone 3 to your own capstone repository: enforce domain module prefixes + closed write layers + your Chapter 3 Monolithic Style ADR + a fast boundary fitness test (under 1 second), and tag the commit <code>milestone-3</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-audit-monolith-gate.ts my-fix</code> prints <code>Summary: 6/6 gates passed</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code> prints <code>pass 6 / fail 0</code>, <code>03-JavaChapter3MonolithGate.java my-fix</code> reports <code>violations=0</code> (Java checks G1–G5 statically; G6 runs in Node.js), and your capstone repo contains tag <code>milestone-3</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hybrid Monolithic Architecture</span><span class="v">A single deployable backend that combines Modular Monolith boundaries on the outside with Layered, Microkernel, and Pipeline styles on the exact seams where each excels.</span></div>
  <div class="kv"><span class="k">Architecture Sinkhole</span><span class="v">Anti-pattern where most requests pass through multiple layers performing zero logic (e.g., 4/5 = 80% pass-through), fixed by open read queries for simple GET routes.</span></div>
  <div class="kv"><span class="k">Module DAG &amp; Table Prefix Ownership</span><span class="v">Rule that module dependencies form an acyclic graph and each module executes SQL solely against its own table prefix (<code>crs_</code>, <code>sub_</code>, <code>grd_</code>, <code>ntf_</code>).</span></div>
  <div class="kv"><span class="k">Durable In-Process Event Publication (Transactional Outbox)</span><span class="v">The Transactional Outbox pattern: persisting event publication rows (<code>sys_event_publications</code>) inside the producer's local DB transaction before post-commit dispatch so failed listeners recover idempotently via <code>republishIncomplete()</code>.</span></div>
  <div class="kv"><span class="k">Microkernel Compatibility Shim (N-1)</span><span class="v">An adapter in the core system translating a previous major plugin contract (<code>v1</code>) into the current contract (<code>v2</code>) while rejecting unsupported versions (<code>v0</code>).</span></div>
  <div class="kv"><span class="k">Bounded Stateful Filter &amp; Backpressure</span><span class="v">A pipeline stage that caps retained RAM keys (<code>maxKeys</code>) while streaming <code>highWaterMark</code> flow control prevents fast producers from overwhelming slow consumers.</span></div>
  <div class="kv"><span class="k">Revisit Trigger</span><span class="v">A measurable threshold inside an ADR (e.g., &gt; 500 submissions/min or untrusted plugins) stating objectively when a monolith decision should be re-evaluated.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 3's four monolithic styles are not rivals — in real systems like LabFlow AI they compose cleanly inside <strong>one deployable unit</strong>: Modular Monolith on the outside (3.2), closed writes + open reads inside modules (3.1), Microkernel on pluggable domain seams (3.3), and backpressured DLQ Pipelines on streaming data seams (3.4).</li>
  <li>Fast automated fitness gates (target under 1 second for real capstones; ~147 ms in one lab run, using a 70% lab sinkhole threshold stricter than Richards &amp; Ford's 80% heuristic — always measure real thresholds on your codebase) catch layer skipping, cross-module SQL, cyclic imports, eager/unsafe plugins, and unbounded RAM before code ever reaches a 6 GB RAM VPS.</li>
  <li>Persisting event publications inside the producer's local SQLite/PostgreSQL transaction (the <strong>Transactional Outbox</strong> pattern) decouples modules without needing Kafka yet, keeping grades safe even when SMTP returns <code>503</code>.</li>
  <li>In-process <code>deepFreeze</code> and <code>try/catch</code> quarantine isolate bugs and accidental DTO mutation — they are NOT a security sandbox for hostile third-party code.</li>
  <li>Milestone 3 gives your capstone a disciplined monolithic codebase and MADR 4.0 style decision before you even consider distributed architectures.</li>
  <li>Next up: test your Chapter 3 mastery in <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-6-quiz">3.6 — Chapter 3 Quiz (8 questions)</a>, then enter Chapter 4 on distributed architecture styles starting with <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">4.1 — Service-based architecture</a> (and check your path on <a href="/roadmap/software-architect">/roadmap/software-architect</a> and <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith Official Project</span><span class="lc-sub">Official reference for Java/Spring Boot domain module boundaries, automated verification, and transactional event publication registries.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Architecture Fitness Tests for Java</span><span class="lc-sub">Official documentation for locking closed layers, package boundaries, and acyclic module rules directly inside JUnit 5 tests.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Real-world engineering report on structuring strong domain modules inside a large monolith instead of prematurely splitting into microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">First-hand case study showing why operational complexity pushed a small engineering team to consolidate microservices back into a monolith.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech — Scaling Up the Monitoring Service (2023)</span><span class="lc-sub">Official engineering post describing how moving one specific monitoring workflow back into a single process cut infrastructure cost and state-transfer bottlenecks.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Semantic Versioning 2.0.0 Specification</span><span class="lc-sub">Official rules governing MAJOR.MINOR.PATCH compatibility contracts behind Gate 3's Microkernel SemVer checks and N-1 shims.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Pattern: Transactional Outbox (microservices.io)</span><span class="lc-sub">Standard reference explaining how writing domain state and an outbox row in the same local DB transaction guarantees reliable post-commit event publishing.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API (node:sqlite, node:stream/promises &amp; node:test)</span><span class="lc-sub">Official documentation for the built-in SQLite driver, backpressured stream pipelines, and test runner powering this zero-dependency lab.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab chương 3 &amp; Mốc dự án 3</span>
<h2>Chữa lỗi, kiểm thử và chạy thật Kiến trúc Nguyên khối lai trước khi tách một dịch vụ nào</h2>
<p class="lead">Một đơn vị triển khai (deployment unit) không đồng nghĩa với một đống mã rối tung. Trong bài lab này, bạn tiếp quản một mã nguồn Chương 3 làm vội cho <strong>LabFlow AI — Nộp bài &amp; Chấm tự động Thí nghiệm (Experiment Submission &amp; Automated Grading)</strong> đang báo đỏ cả sáu cổng kiến trúc Chương 3 — gồm <strong>4 lỗi mã nguồn</strong> phủ trọn bốn phong cách nguyên khối Chương 3 (controller nhảy cóc bỏ qua tầng nghiệp vụ đóng kèm tỉ lệ hố sụt 80%, hai module phụ thuộc vòng tròn làm lộ tệp nội bộ và truy vấn SQL xuyên bảng cùng bộ phát sự kiện dễ bay hơi, lõi plug-in nạp sẵn toàn bộ khi khởi động chấp nhận quyền cấm và để plug-in sửa trộm DTO của bên gọi, đường ống móc nối chéo nhau sửa trực tiếp gói tin tại chỗ kèm RAM không trần và thiếu áp lực ngược), <strong>1 tài liệu quyết định còn thiếu</strong> (<code>ADR-0023</code>) và <strong>1 luồng chấm bài đầu-cuối theo sự kiện chưa lắp xong</strong> — đưa cả sáu cổng từ ĐỎ sang XANH bằng Node.js (kèm kịch bản chạy thật trên SQLite, bộ 6 test <code>node:test</code> và bản kiểm tĩnh JDK 21 cho các cổng G1–G5), rồi hoàn thành <strong>Mốc dự án 3</strong> cho chính đề tài xuyên suốt của bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-3-1-architecture-styles">SWD392 3.1 (Tổng quan các kiểu kiến trúc)</a>, <a href="/courses/software-architecture-and-design/learn?lessonSlug=swd392-7-2-modern-arch">SWD392 7.2 (Nhập môn kiến trúc hiện đại)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-1-tang-va-trach-nhiem">Node.js 18.1 (Các tầng &amp; trách nhiệm)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-18-4-monolith-hay-tach">Node.js 18.4 (Khối nguyên hay tách dịch vụ)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 (Stream)</a>, <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-2-modular-monolith">Dự án một mình 5 vai 5.2 (Modular Monolith căn bản)</a>, <a href="/courses/media-processing/learn?lessonSlug=mp-1-1-pipeline">Media Processing 1.1 (Pipeline lười)</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-moc-4">Spring Boot Mốc 4 (Tầng &amp; DI)</a>. Bài lab này không giảng lại phần nhập môn đó.</p></div>

<p>Thay vào đó, bài lab đan cả bốn bài dạy Chương 3 (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">3.1 Kiến trúc phân tầng</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2 Modular Monolith</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">3.3 Microkernel / Plug-in</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">3.4 Đường ống / Pipes and Filters</a>) thành một <strong>Kiến trúc Nguyên khối lai (Hybrid Monolithic Architecture)</strong> chạy thật nối tiếp <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Bộ tài liệu Kiến trúc sống Mốc dự án 2</a>, và xây <strong>Mốc dự án 3</strong> cho kho mã dự án của bạn.</p>

<h3>1. Bối cảnh công việc &amp; Đề bài (6 cổng Chương 3 cần vượt: 4 lỗi mã + 1 tài liệu + 1 luồng đầu-cuối)</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng một toà nhà phòng thí nghiệm điện tử dùng chung một mái nhà và một đồng hồ điện (một đơn vị triển khai trên một VPS). Để hàng trăm sinh viên thực hành an toàn mà không phải xây bốn toà nhà tách rời tốn kém, bên trong toà nhà kết hợp cùng lúc bốn cách bố trí: (1) cổng lễ tân khoá chặt (<strong>Phân tầng — Layered</strong>) nơi mọi bài nộp bắt buộc qua bước kiểm hạn nộp trước khi vào kho, trong khi bảng tra trạng thái vẫn mở ngoài hành lang cho sinh viên xem nhanh; (2) bốn phòng chức năng có chìa khoá kho riêng và cuốn sổ đăng tin chính thức (<strong>Modular Monolith</strong> — nguyên khối phân module) để phòng chấm bài không bao giờ tự ý mở tủ hồ sơ môn học; (3) các bàn thí nghiệm có ổ cắm chuẩn và cầu dao riêng (<strong>Microkernel</strong> — lõi + phần mở rộng plug-in) để bộ gá đo bị lỗi chỉ nhảy cầu dao ở đúng bàn đó chứ không sập điện cả toà nhà; và (4) băng chuyền làm sạch mẫu đo một chiều có thùng phế phẩm riêng cùng van tiết lưu (<strong>Đường ống — Pipeline</strong>) giúp gói đo hỏng rơi gọn ra thùng loại mà không kẹt băng chuyền hay tràn sàn.</p>

<p><strong>Phiếu việc của bạn (Cổng Kiến trúc Nguyên khối Sprint 3 — LabFlow Nộp bài &amp; Chấm tự động Thí nghiệm):</strong> Đội đồ án 4 sinh viên FPTU (hoặc nhóm OJT FPT Software) cần bàn giao tính năng <strong>Nộp bài &amp; Chấm tự động Thí nghiệm</strong> ngay trong một backend Node.js duy nhất của LabFlow AI trên VPS 6 GB RAM. Sinh viên gửi lô số đo điện áp/dòng điện cho bài lab mạch điện và STM32; hệ thống kiểm hạn nộp, làm sạch dòng số đo thô, chấm từng môn qua các bộ chấm cắm rời (<code>circuit-spice-v2</code> và bản cũ <code>stm32-uart-v1</code>), lưu điểm và gửi email thông báo. Một bản làm vội vừa được đẩy vào <code>chay/swarch-3-5-lab/starter/</code>. Tech Lead giao bạn chạy bộ kiểm toán 6 cổng Chương 3, chữa sạch mọi vi phạm mà không được nới lỏng bộ kiểm, chạy kiểm chứng luồng SQLite đầu-cuối cùng bộ 6 test <code>node:test</code>, viết <code>ADR-0023</code>, và chạy bản JDK 21 kiểm tĩnh các cổng G1–G5 (riêng G6 chạy đầu-cuối bằng Node.js).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1 (3.1)</span><span class="lz-t">Phân tầng &amp; Hố sụt</span><span class="lz-d">Chặn <code>SubmissionController</code> import trực tiếp <code>SubmissionRepository</code> để bài nộp trễ ném <code>DEADLINE_EXCEEDED</code>; tách truy vấn đọc nhẹ sang <code>SubmissionReadQuery</code> mở nhằm kéo tỉ lệ hố sụt từ 80% xuống dưới 70%.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2 (3.2)</span><span class="lz-t">Modular Monolith</span><span class="lz-d">Phá vòng lặp <code>grading &harr; submissions</code> thành đồ thị có hướng không chu trình (DAG), xoá import xuyên <code>submissions/internal/</code> và SQL chéo bảng <code>sub_entries</code>/<code>crs_experiments</code>, rồi đưa <code>notifications</code> sang <code>DurableInProcessEventBus</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3 (3.3)</span><span class="lz-t">An toàn Microkernel</span><span class="lz-d">Chuyển <code>GraderKernel</code> sang nạp lười (0 plug-in hoạt động lúc khởi động), kiểm SemVer (<code>^2.0.0</code> + cầu nối <code>N-1</code> cho <code>^1.0.0</code>, từ chối <code>^0.9.0</code>), chặn quyền cấm, đóng băng sâu (<code>deepFreeze</code>) DTO và tự cách ly (quarantine) plug-in sập.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4 (3.4)</span><span class="lz-t">Lá chắn Đường ống</span><span class="lz-d">Tháo ghép nối giữa các bộ lọc ngang hàng, trả bản sao bất biến thay vì sửa gói tin tại chỗ, đưa gói độc sang hàng đợi thư chết (<code>DLQ</code>), đặt trần trạng thái <code>maxKeys = 32</code>, và chảy dòng qua <code>node:stream/promises</code> <code>pipeline()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 5 (3.1–3.4)</span><span class="lz-t">ADR-0023 Lai</span><span class="lz-d">Viết <code>docs/adr/20261206-hybrid-monolith-grading-architecture.md</code> chuẩn MADR 4.0 so sánh &ge; 3 phương án với <code>Good/Bad, because</code> trung thực, ngưỡng xem lại (<code>Revisit Trigger</code>) đo được và mục <code>When NOT to use</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 6 (Đầu-cuối)</span><span class="lz-t">Chạy thật &amp; Java 21</span><span class="lz-d">Chứng minh luồng SQLite chịu được lỗi <code>SMTP_DOWN_503</code> (điểm không rollback, <code>republishIncomplete()</code> gửi bù đúng 1 lần chống trùng), xanh 6/6 test <code>node:test</code> và đạt 0 vi phạm tĩnh G1–G5 trên <code>03-JavaChapter3MonolithGate.java</code> (Java kiểm G1–G5 tĩnh; G6 chạy bằng Node.js).</span></div>
</div>

<p><strong>Tách rõ cấu trúc 6 cổng ĐỎ (4 lỗi mã + 1 tài liệu + 1 luồng đầu-cuối):</strong> Cổng 5 và Cổng 6 không phải thêm lỗi ẩn giấu trong tệp mã nguồn như bốn cổng đầu — Cổng 1–4 là <strong>4 lỗi mã nguồn</strong> ứng với bốn phong cách Chương 3, Cổng 5 là <strong>1 tài liệu còn thiếu</strong> (<code>ADR-0023</code>), và Cổng 6 là <strong>1 luồng chấm bài đầu-cuối theo sự kiện kèm phục hồi chống trùng</strong>. Nắm rõ phân tách này giúp bạn không mất công đi tìm "lỗi thứ 5" trong mã.</p>

<p><strong>Nếu… thì sao?</strong> Điều gì xảy ra nếu nhóm đẩy thẳng <code>starter/</code> lên production ngay tuần thi FPTU? Sinh viên nộp trễ hai tiếng vẫn nhận trạng thái <code>ACCEPTED_BYPASS</code> vì <code>SubmissionController</code> nhảy cóc bỏ qua <code>SubmissionService</code>; chỉ một gói nhiễu điện áp âm (<code>-12V</code>) lập tức ném <code>POISON_PACKET</code> làm huỷ cả lô chấm bài; một plug-in chấm bài lỗi hoặc ác ý tự sửa <code>maxScore</code> từ <code>10</code> thành <code>100</code> hoặc đánh sập cả tiến trình Express; và một cú chập chờn SMTP 5 phút sẽ làm bay màu vĩnh viễn email báo điểm mà không có sổ theo dõi nào để gửi lại.</p>

<div class="note-ct"><p><strong>Nhắc thực chiến từ chính cuongthai.com:</strong> Vì sao LabFlow AI xây một <em>Nguyên khối lai</em> kỷ luật ở Chương 3 thay vì vội tách làm bốn microservices? Hãy nhìn các sự cố vận hành thật của <strong>cuongthai.com</strong> (Cloudflare &rarr; nginx &rarr; Docker Compose trên một <strong>VPS 6 GB RAM</strong>, Next.js + Express + PostgreSQL + Redis, ảnh/video trên Cloudflare R2). Ngay cả khi chỉ có một container backend, hai luồng deploy khi push đua nhau ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong> đã khiến feed trả lỗi 500 vì schema CSDL đi sau ảnh mới do hai deploy đua nhau, container chết <code>Exited (137)</code> kèm container mồ côi; ngày <strong>18/08/2026</strong> đĩa VPS tụt còn <code>1,8 GB</code> (<code>no space left on device</code>) và nhầm Dockerfile Alpine/musl khiến API chết <code>502</code> khoảng 7 phút; còn Cloudflare cắt request quá ~100–125 giây (lỗi <code>524</code>). <em>Suy luận rút ra cho bối cảnh VPS 6 GB (không phải số liệu đo đạc tách dịch vụ):</em> các sự cố này xảy ra ngay cả với một đơn vị triển khai, nên thêm bốn dịch vụ và một broker trên 6 GB RAM là tăng bề mặt vận hành và áp lực bộ nhớ trước khi sản phẩm thật sự cần mở rộng độc lập. Trong khi đó, theo ghi nhận vận hành của cuongthai.com, mọi lời gọi LLM đi qua một cổng AI hợp nhất (phân model theo việc qua biến môi trường + chuỗi 3 cổng dự phòng + cầu dao nghỉ 10 phút khi gặp 401/403) và bản vá hộp cát R2/SMTP sau sự cố <strong>10/10/2026</strong> (khi dev/test chạm bucket production và gửi email thật) cho thấy hợp đồng cắm rời và ranh giới sạch có thể vận hành ngay bên trong một khối nguyên.</p></div>

<p><strong>Góc kẻ xấu &amp; sự cố thật (ranh giới nguyên khối lỏng lẻo biến thành lỗ hổng bảo mật và sập dịch vụ ra sao):</strong></p>
<ul>
  <li><strong>Vượt quy tắc nghiệp vụ do nhảy cóc tầng (Cổng 1):</strong> Mỗi lần "hotfix nhanh" cho controller gọi thẳng repository, bước kiểm hạn nộp, kiểm chủ sở hữu (lỗi OWASP API1 BOLA — đọc/ghi trộm dữ liệu người khác) và nhật ký kiểm toán biến mất trong im lặng. Kẻ gian chỉ việc gọi thẳng endpoint bị đục đường tắt sau giờ khoá sổ để chèn bài nộp lậu.</li>
  <li><strong>Sửa trộm bảng chéo miền &amp; leo thang quyền qua Plug-in (Cổng 2 &amp; 3):</strong> Khi module <code>grading</code> chạy SQL thô thẳng vào <code>sub_entries</code> và <code>crs_experiments</code> trong khi <code>GraderKernel</code> nạp mù <code>rogue-shell-grader</code> đòi quyền <code>child_process.exec</code> và <code>fs.write</code>, một tệp chấm điểm bên thứ ba bị cài cắm có thể đọc trộm biến môi trường hoặc sửa điểm xuyên toàn bộ hệ thống. Hãy nhớ rõ: <code>try/catch</code> + <code>deepFreeze</code> trong cùng tiến trình chỉ cô lập lỗi lập trình và chặn sửa DTO, KHÔNG phải hộp cát bảo mật cho mã ác ý — plug-in không tin cậy phải cách ly bằng OS/container/Wasm.</li>
  <li><strong>Tấn công làm cạn RAM (OOM DoS) trên VPS 6 GB (Cổng 4):</strong> Một bảng <code>Map</code> không đặt trần khoá bên trong bộ lọc stream cộng với thói quen gom nguyên lô vào mảng RAM giúp kẻ xấu (hoặc một cảm biến lab cấu hình lỗi bắn liên tục <code>sensorId</code> ngẫu nhiên) đẩy Node.js chạm trần RAM để hệ điều hành giết tiến trình (<code>exit 137</code>), kéo sập mọi module dùng chung VPS.</li>
</ul>

<p><strong>Cơ chế sự kiện bền bỉ trong bài lab (mẫu <em>Transactional Outbox</em>):</strong> Trước khi đọc Yêu cầu 2, Yêu cầu 6 và các Gợi ý Bậc 1–3, hãy nhìn vòng đời 4 bước của <code>DurableInProcessEventBus</code> trong <code>lib/event-bus.ts</code>. Trong tài liệu kiến trúc, mẫu này gọi là <strong>Transactional Outbox</strong> (hộp thư đi gắn giao dịch — cùng tư tưởng với bảng <code>event_publication</code> của Spring Modulith): bản ghi nghiệp vụ và dòng sổ sự kiện được ghi trong đúng một giao dịch CSDL cục bộ để bên nghe sập cũng không làm mất sự kiện.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ghi dữ liệu + sổ sự kiện (cùng COMMIT)</span><span class="lz-d">Trong cùng một giao dịch cục bộ <code>BEGIN ... COMMIT</code>, lưu bản ghi nghiệp vụ (<code>sub_entries</code> hoặc <code>grd_results</code>) và gọi <code>stagePublications(event)</code> để ghi dòng <code>INCOMPLETE</code> vào bảng <code>sys_event_publications</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phát sau commit</span><span class="lz-d">Chỉ sau khi <code>COMMIT</code> thành công mới gọi <code>dispatchPostCommit(event)</code> để chuyển sự kiện cho bên nghe (ví dụ <code>notifications</code> gửi email qua SMTP).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lỗi thì giữ INCOMPLETE</span><span class="lz-d">Nếu bên nghe lỗi (vd <code>SMTP_DOWN_503</code>), bài nộp hay điểm đã commit KHÔNG bị rollback; dòng trong sổ sự kiện giữ nguyên trạng thái <code>INCOMPLETE</code> kèm <code>last_error</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gửi bù bằng republishIncomplete()</span><span class="lz-d">Khi SMTP sống lại, gọi <code>republishIncomplete()</code> chỉ phát lại các dòng <code>INCOMPLETE</code>, chuyển sang <code>COMPLETED</code>, nên gọi lặp lại vẫn an toàn chống trùng (idempotent).</span></div>
</div>

<p><strong>Yêu cầu đánh số (6 hạng mục bắt buộc cho phần Lab):</strong></p>
<ol>
  <li><strong>Chữa Cổng 1 (<code>submissions/internal/submission-controller.ts</code> &amp; <code>submission-read-query.ts</code>):</strong> Xoá lệnh import giá trị của <code>SubmissionRepository</code> khỏi <code>SubmissionController</code>; đưa <code>postSubmission()</code> đi chặt qua tầng đóng <code>SubmissionService.submitExperiment()</code> để bài nộp trễ ném <code>DEADLINE_EXCEEDED</code>; tạo <code>SubmissionReadQuery</code> mở cho các endpoint GET đọc gọn nhằm kéo tỉ lệ hố sụt xuống dưới 70% (0% ở bản mẫu). Lưu ý: 70% là ngưỡng sư phạm của lab, chặt hơn quy tắc 80/20 của Richards &amp; Ford (Bài 3.1); số thật phải đo trên chính codebase của bạn. Bộ kiểm Cổng 1 bọc <code>SubmissionService</code> bằng <code>Proxy</code> để tự đếm route đọc đi qua tầng Service, không tin cờ tự khai của controller.</li>
  <li><strong>Chữa Cổng 2 (<code>submissions/</code>, <code>grading/</code>, <code>notifications/</code>):</strong> Gỡ import <code>grading/index.ts</code> khỏi <code>submission-service.ts</code> và gỡ import <code>submissions/internal/submission-repo.ts</code> cùng SQL chéo bảng (<code>FROM sub_entries</code>, <code>FROM crs_experiments</code>) khỏi <code>grading/internal/grade-store.ts</code> để đồ thị module trở thành DAG sạch vòng lặp; phát sự kiện bền bỉ <code>SubmissionAccepted</code> và <code>SubmissionGraded</code> qua <code>DurableInProcessEventBus</code> (bảng Transactional Outbox <code>sys_event_publications</code>) giúp <code>notifications</code> không mất thư khi gặp <code>SMTP_DOWN_503</code>.</li>
  <li><strong>Chữa Cổng 3 (<code>grading/internal/grader-kernel.ts</code>):</strong> Chuyển từ nạp sẵn lúc khởi động sang nạp lười (<code>getLoadedCount() === 0</code> lúc boot); kiểm dải SemVer <code>coreApiRange</code> với <code>CORE_API_VERSION = "2.3.0"</code> và bắc cầu <code>^1.0.0</code> qua lớp tương thích <code>N-1</code> (<code>viaShim: true</code>) trong khi từ chối <code>^0.9.0</code>; chặn manifest đòi quyền <code>child_process.exec</code>, <code>fs.write</code>, <code>net.egress</code>; sao chép và đóng băng sâu <code>deepFreeze</code> DTO; bọc <code>try/catch</code> cô lập lỗi và cách ly (quarantine) giao thức hỏng.</li>
  <li><strong>Chữa Cổng 4 (<code>grading/pipeline/*.ts</code>):</strong> Cắt import giữa các bộ lọc ngang hàng (<code>filter-normalize.ts</code> KHÔNG được import <code>filter-validate.ts</code>); cho <code>filter-validate.ts</code> đẩy gói lỗi sang <code>DLQ</code> thay vì ném lỗi; cho <code>filter-normalize.ts</code> trả đối tượng mới đóng băng không sửa gói tin đầu vào; thay <code>UnboundedWindowFilter</code> bằng <code>BoundedWindowFilter(maxKeys = 32)</code>; ghép luồng trong <code>measurement-pipeline.ts</code> bằng <code>node:stream/promises</code> <code>pipeline()</code> với <code>highWaterMark = 4</code> để <code>peakInFlight &lt; batch.length</code>.</li>
  <li><strong>Chữa Cổng 5 (<code>docs/adr/20261206-hybrid-monolith-grading-architecture.md</code>):</strong> Viết <strong>ADR-0023</strong> đầy đủ chuẩn MADR 4.0 gồm <code>## Decision Drivers</code>, <code>## Considered Options</code> (&ge; 3 phương án), <code>## Decision Outcome</code> (<code>### Consequences</code> &amp; <code>### Confirmation</code>), <code>## Pros and Cons of the Options</code> (&ge; 3 khối <code>### Option ...</code> mỗi phương án đủ <code>Good, because</code> và <code>Bad, because</code>), và <code>## More Information</code> (<code>### Revisit Trigger</code> &amp; <code>### When NOT to use</code>), nhắc đủ bốn module (<code>courses</code>, <code>submissions</code>, <code>grading</code>, <code>notifications</code>).</li>
  <li><strong>Chữa Cổng 6 (Kiểm chứng đầu-cuối &amp; Kiểm tĩnh Java 21):</strong> Mở hàm <code>GradingModuleApi.processSubmissionEvent()</code> nhận <code>SubmissionAccepted</code>, lưu <code>grd_results</code> + ghi sổ <code>SubmissionGraded</code> nguyên tử, chứng minh gửi bù chống trùng qua <code>republishIncomplete()</code>, chạy xanh 6/6 test trong <code>02-lab3-verify.test.ts</code> (Node kiểm đủ G1–G6) và đạt 0 vi phạm tĩnh G1–G5 trên <code>03-JavaChapter3MonolithGate.java</code> (Java kiểm G1–G5 tĩnh; G6 chạy bằng Node.js).</li>
</ol>

<h3>2. Mã khởi đầu lỗi — chạy kiểm toán để thấy cả sáu cổng Chương 3 báo ĐỎ</h3>
<p>Hãy xem bố cục thư mục trong <code>chay/swarch-3-5-lab/</code>. Đặt <code>starter/</code> lỗi cạnh <code>solution/</code> chuẩn giúp bạn chạy bộ kiểm trên <code>starter</code> trước, chép <code>starter/</code> sang <code>my-fix/</code> để tự sửa độc lập, rồi chấm bài của mình bằng chính bộ kiểm tự động đó.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/starter/</code></div><div class="lz-nsub">Khối nguyên 4 module bị lỗi (<code>courses</code>, <code>submissions</code>, <code>grading</code> kèm <code>plugins/</code> &amp; <code>pipeline/</code>, <code>notifications</code>, thiếu <code>ADR-0023</code>) tái hiện trọn bộ phản mẫu Chương 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/lib/</code></div><div class="lz-nsub">Hợp đồng kiểu chung (<code>monolith-types.ts</code> gồm schema <code>node:sqlite</code>, <code>deepFreeze</code>, <code>satisfiesCaretRange</code>) và <code>event-bus.ts</code> (<code>DurableInProcessEventBus</code> dựa trên bảng <code>sys_event_publications</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/01-audit-monolith-gate.ts</code></div><div class="lz-nsub">Bộ kiểm toán CLI 6 cổng không phụ thuộc ngoài, kết hợp quét tĩnh (import, DAG, tiền tố SQL, móc nối bộ lọc, ADR-0023) và gọi kiểm thử chạy thật trên bất kỳ thư mục nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/04-run-hybrid-monolith.ts</code> &amp; <code>02-lab3-verify.test.ts</code></div><div class="lz-nsub">Kịch bản chạy đầu-cuối trên SQLite cộng bộ 6 test <code>node:test</code> kiểm chứng <code>starter</code> đỏ 0/6 và <code>LAB_TARGET</code> của bạn xanh 6/6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java</code></div><div class="lz-nsub">Trình kiểm toán tĩnh tệp đơn bằng JDK 21 (kiểm tĩnh G1–G5; G6 chạy bằng Node.js) dùng <code>record</code> và biểu thức <code>switch</code> (Java 14+) trên <code>starter</code>, <code>solution</code> hoặc <code>my-fix</code>.</div></div></div>
</div>

<p>Lưu ý phiên bản Node.js: mọi output dưới đây được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1</strong> — máy bạn sẽ có thời lượng hơi khác). Trên Node 22 LTS, chạy thẳng tệp <code>.ts</code> hoạt động mặc định từ Node 22.18+ / 23.6+ (bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>), và <code>node:sqlite</code> chạy không cần cờ từ Node 22.13+ / 23.4+. Hãy chạy kiểm toán bản khởi đầu ngay bây giờ:</p>

<pre><code class="language-bash"># Chạy bộ kiểm toán 6 cổng Kiến trúc Nguyên khối lai Chương 3 trên starter/
node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts starter</code></pre>

<div class="out">=== LabFlow Chapter 3 Hybrid Monolith Audit [starter] ===
[FAIL] G1_LAYERED_BOUNDARY_AND_SINKHOLE
  - LAYER_SKIP: SubmissionController imports SubmissionRepository directly (must route writes through SubmissionService)
  - BUSINESS_RULE_BYPASS: Late submission (after deadline) was accepted instead of throwing DEADLINE_EXCEEDED
  - SINKHOLE_ALERT: Pass-through sinkhole ratio is 80% (4/5 &gt;= 70% threshold; measured via SubmissionService proxy)
[FAIL] G2_MODULAR_MONOLITH_DAG_AND_SQL
  - INTERNAL_IMPORT_LEAK: src/modules/grading/internal/grade-store.ts imports internal file of module "submissions" (../../submissions/internal/submission-repo.ts)
  - CROSS_MODULE_SQL_ACCESS: src/modules/grading/internal/grade-store.ts touches foreign table via "FROM crs_experiments" (allowed prefix: grd_*)
  - CROSS_MODULE_SQL_ACCESS: src/modules/grading/internal/grade-store.ts touches foreign table via "FROM sub_entries" (allowed prefix: grd_*)
  - MODULE_CYCLE: Circular dependency detected: grading -&gt; submissions -&gt; grading
  - VOLATILE_EVENT_DISPATCH: notifications/index.ts does not subscribe via DurableInProcessEventBus (SMTP failures lose events permanently)
[FAIL] G3_MICROKERNEL_CONTRACT_AND_ISOLATION
  - EAGER_PLUGIN_BOOT: Expected 0 plugins loaded at boot (lazy activation), got 5
  - FORBIDDEN_PERMISSION_ACCEPTED: rogue-shell-grader (child_process.exec / fs.write) was allowed to execute
  - MISSING_N1_SHIM: UNSUPPORTED_V1_WITHOUT_SHIM:stm32-uart
  - KERNEL_CRASHED: Uncaught plugin exception crashed kernel (PLUGIN_CRASH_DIV_ZERO)
  - DTO_MUTATION_LEAK: tamper-crash-grader mutated caller DTO maxScore from 10 to 100
[FAIL] G4_PIPELINE_IMMUTABILITY_BOUNDED_STATE_BACKPRESSURE
  - FILTER_TO_FILTER_COUPLING: filter-normalize.ts imports sibling filter "./filter-validate.ts"
  - NO_STREAM_BACKPRESSURE: measurement-pipeline.ts does not compose filters via node:stream/promises pipeline()
  - PIPELINE_CRASHED_ON_POISON: POISON_PACKET:P-BAD-1
[FAIL] G5_HYBRID_ADR0023_AND_TRACEABILITY
  - MISSING_ADR_0023: docs/adr/20261206-hybrid-monolith-grading-architecture.md not found
[FAIL] G6_E2E_DURABLE_RECOVERY_AND_HYBRID_FLOW
  - MISSING_EVENT_DRIVEN_GRADING: GradingModuleApi lacks processSubmissionEvent() durable consumer
Summary: 0/6 gates passed</div>

<p>Hãy soi kỹ hai tệp lỗi điển hình trong <code>starter/</code> để thấy các lỗi này lén lọt vào repo lúc chạy deadline như thế nào. Thứ nhất, <code>starter/src/modules/grading/internal/grade-store.ts</code> đục thủng hai ranh giới cùng lúc (import thẳng <code>submissions/internal/</code> VÀ truy vấn trực tiếp <code>sub_entries</code> + <code>crs_experiments</code>):</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-3-5-lab/starter/src/modules/grading/internal/grade-store.ts (trích đoạn)
import type { DatabaseSync } from 'node:sqlite';
import { SubmissionRepository } from '../../submissions/internal/submission-repo.ts';

export class GradeStore {
  // LỖI: truy vấn SQL chéo bảng thẳng vào crs_experiments và sub_entries
  loadCrossModuleMetadata(submissionId: string, experimentId: string) {
    const subRow = this.db.prepare(&#96;SELECT student_id FROM sub_entries WHERE submission_id = ?&#96;).get(submissionId);
    const expRow = this.db.prepare(
      &#96;SELECT max_score, plugin_protocol FROM crs_experiments WHERE experiment_id = ?&#96;
    ).get(experimentId) as { max_score: number; plugin_protocol: string } | undefined;
    return { maxScore: expRow!.max_score, protocol: expRow!.plugin_protocol };
  }
}</code></pre>

<p>Thứ hai, <code>starter/src/modules/grading/internal/grader-kernel.ts</code> nạp sẵn toàn bộ plug-in lúc khởi động mà không kiểm SemVer hay quyền cấm, rồi ném thẳng đối tượng DTO có thể sửa đổi vào tay plug-in:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-3-5-lab/starter/src/modules/grading/internal/grader-kernel.ts (trích đoạn)
export class GraderKernel {
  constructor(plugins: readonly AnyGraderPlugin[]) {
    // LỖI: nạp sẵn mọi plug-in ngay lúc boot, bỏ qua kiểm tra SemVer và quyền cấm
    for (const plugin of plugins) {
      this.loaded.set(plugin.manifest.protocol, plugin);
    }
  }

  gradeWithProtocol(protocol: string, dto: GraderInputDto): GraderOutcome {
    const plugin = this.loaded.get(protocol);
    if (!plugin) throw new Error(&#96;PLUGIN_NOT_FOUND:&#36;{protocol}&#96;);
    if (plugin.manifest.contractVersion === 2) {
      // LỖI: truyền thẳng DTO gốc chưa đóng băng và không cô lập lỗi crash
      return (plugin as GraderPluginV2).grade(dto);
    }
    throw new Error(&#96;UNSUPPORTED_V1_WITHOUT_SHIM:&#36;{protocol}&#96;);
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Làm xanh CI giả bằng cách nới lỏng bộ kiểm, gom hết vào thư mục <code>shared/</code> khổng lồ hoặc dùng <code>EventEmitter</code> trần trong RAM.</strong> Khi gấp deadline, nhiều bạn sửa regex trong <code>01-audit-monolith-gate.ts</code> để tắt báo đỏ, quăng <code>SubmissionRepository</code> vào thư mục <code>shared/</code> để lách luật chu trình (biến <code>shared/</code> thành nguyên khối ẩn), hoặc nối <code>grading &rarr; notifications</code> bằng <code>EventEmitter</code> trần trong RAM. Một <code>EventEmitter</code> trần sẽ mất sạch sự kiện ngay khi SMTP lỗi hay container restart — hãy luôn ghi bảng công bố sự kiện bền bỉ ngay trong giao dịch cục bộ SQLite/PostgreSQL trước khi phát sau commit.</p></div>

<h3>3. Gợi ý 3 bậc — chỉ mở bậc tiếp theo khi thật sự bị kẹt</h3>
<p>Chép <code>chay/swarch-3-5-lab/starter/</code> sang <code>chay/swarch-3-5-lab/my-fix/</code> và tự sửa trước. Chỉ đọc xuống bậc tiếp theo nếu bạn bị kẹt quá mười phút.</p>

<div class="callout warn">
<p><strong>Gợi ý Bậc 1 — Hướng nghĩ (bài nào của Chương 3 mở khoá từng cổng):</strong></p>
<ul>
  <li><strong>Cổng 1:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">3.1 Kiến trúc phân tầng</a> — giữ đường ghi (write) đóng chặt qua <code>SubmissionService</code> để bất biến hạn nộp không bao giờ bị nhảy cóc, đồng thời tách các endpoint đọc đơn giản sang bộ truy vấn đọc mở để tầng Business không hoá thành hố sụt.</li>
  <li><strong>Cổng 2:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">3.2 Modular Monolith</a> — phá phụ thuộc vòng tròn bằng cách cho <code>submissions</code> phát sự kiện tự đủ <code>SubmissionAccepted</code> (mang sẵn <code>pluginProtocol</code>, <code>maxScore</code>, <code>rawPackets</code>) để <code>grading</code> không phải truy vấn <code>sub_entries</code>/<code>crs_experiments</code> và không import <code>submissions/internal/</code>.</li>
  <li><strong>Cổng 3:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">3.3 Microkernel</a> — lúc khởi tạo chỉ lưu hàm tạo lười (lazy factory) vào danh mục (0 plug-in nạp lúc boot), lọc manifest theo quyền cấm + SemVer (<code>satisfiesCaretRange</code> trong <code>lib/monolith-types.ts</code>), bọc plug-in <code>v1</code> bằng lớp cầu nối <code>N-1</code>, và bọc mọi lần gọi bằng <code>deepFreeze(structuredClone(dto))</code> + <code>try/catch</code> cách ly.</li>
  <li><strong>Cổng 4 &amp; Cổng 5:</strong> Xem lại <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">3.4 Đường ống</a> — giữ các bộ lọc độc lập và thuần hàm (trả bản sao bất biến mới + mảng phụ <code>DLQ</code>), đẩy khoá cũ nhất ra khi <code>Map</code> chạm trần <code>maxKeys = 32</code>, nối <code>Readable &rarr; Transform &rarr; Writable</code> bằng <code>node:stream/promises</code> <code>pipeline()</code>, và ghi lại đánh đổi trung thực trong <code>ADR-0023</code>.</li>
</ul>
</div>

<div class="callout warn">
<p><strong>Gợi ý Bậc 2 — Hợp đồng chính xác mà <code>01-audit-monolith-gate.ts</code> và <code>02-lab3-verify.test.ts</code> kiểm tra:</strong></p>
<ul>
  <li>Xuất (export) <code>SubmissionReadQuery</code> từ <code>submissions/index.ts</code>. Khi thấy lớp này, Cổng 1 sẽ khởi tạo <code>new SubmissionService(db, repo, coursesApi, bus)</code> và <code>new SubmissionController(service, new SubmissionReadQuery(db))</code>, gọi <code>postSubmission</code> (phải ném <code>DEADLINE_EXCEEDED</code> khi quá hạn) cộng <code>getSubmissionSummary</code>, <code>getStudentHistory</code>, <code>getSubmissionCount</code>.</li>
  <li>Trong <code>grading/internal/grader-kernel.ts</code>, trả kết quả có cấu trúc <code>{ ok: true, outcome }</code> (có <code>viaShim: true</code> cho <code>stm32-uart</code>) hoặc <code>{ ok: false, error, quarantined }</code> khi từ chối/cô lập lỗi, và đảm bảo <code>getLoadedCount() === 0</code> ngay sau khi gọi <code>new GraderKernel(...)</code>.</li>
  <li>Trong <code>grading/pipeline/measurement-pipeline.ts</code>, xuất <code>async function runMeasurementPipeline(packets, maxWindowKeys = 32, highWaterMark = 4)</code> dùng <code>pipeline()</code> từ <code>node:stream/promises</code> với nhịp tiêu thụ bất đồng bộ (<code>setImmediate</code>) sao cho <code>peakInFlight &lt; packets.length</code>, <code>retainedKeys &lt;= 32</code> và <code>dlq.length === 2</code> trên lô hỗn hợp của bộ kiểm.</li>
  <li>Trong <code>grading/index.ts</code>, xuất <code>GradingModuleApi(db, eventBus)</code> có hàm <code>async processSubmissionEvent(event)</code> trả về <code>{ pipeline, grade, dispatch }</code> và <code>findGrade(submissionId)</code>; trong <code>notifications/index.ts</code>, đăng ký nhận <code>SubmissionGraded</code> trên <code>DurableInProcessEventBus</code> và mở <code>setSmtpDown(boolean)</code> cùng <code>getDeliveredCount()</code>.</li>
</ul>
</div>

<div class="callout ok">
<p><strong>Gợi ý Bậc 3 — Danh mục sửa từng tệp sát lời giải:</strong></p>
<ol>
  <li><code>submissions/</code>: tạo <code>internal/submission-read-query.ts</code>; sửa <code>submission-controller.ts</code> chỉ import <code>SubmissionService</code> + <code>SubmissionReadQuery</code> (và <code>import type</code> cho <code>SubmissionRecord</code>); sửa <code>submission-service.ts</code> bỏ import <code>grading</code> và ghi <code>sub_entries</code> + <code>eventBus.stagePublications(event)</code> trong cùng một giao dịch <code>BEGIN ... COMMIT</code>.</li>
  <li><code>grading/internal/grade-store.ts</code>: xoá import <code>SubmissionRepository</code> và xoá hàm <code>loadCrossModuleMetadata()</code>; chỉ giữ các truy vấn trên bảng <code>grd_results</code> (<code>saveGrade</code>, <code>findBySubmissionId</code>).</li>
  <li><code>grading/internal/grader-kernel.ts</code>: kiểm <code>FORBIDDEN_PERMISSIONS</code>, đối chiếu <code>^2.0.0</code> với <code>2.3.0</code> và <code>^1.0.0</code> với <code>1.9.0</code> (cầu nối), lưu factory lười vào <code>this.catalog</code>, kích hoạt ở lần gọi đầu, truyền <code>deepFreeze(structuredClone(dto))</code>, và đưa giao thức văng lỗi vào <code>this.quarantined</code> trong nhánh <code>catch</code>.</li>
  <li><code>grading/pipeline/</code>: trả <code>{ ok: false, deadLetter }</code> ở <code>filter-validate.ts</code>; bỏ import bộ lọc ngang hàng và trả <code>Object.freeze(...)</code> ở <code>filter-normalize.ts</code>; thêm cơ chế loại khoá cũ nhất khi chạm <code>maxKeys = 32</code> ở <code>filter-window.ts</code>; ghép <code>Readable &rarr; 3 Transform &rarr; Writable</code> bằng <code>pipeline()</code> ở <code>measurement-pipeline.ts</code>.</li>
  <li><code>grading/index.ts</code> + <code>notifications/index.ts</code> + <code>docs/adr/20261206-hybrid-monolith-grading-architecture.md</code>: nối <code>processSubmissionEvent()</code> và <code>DurableInProcessEventBus</code>; viết <code>ADR-0023</code> chuẩn MADR 4.0 đủ mọi đề mục và &ge; 3 phương án phân tích.</li>
  <li>Kiểm chứng bằng: <code>node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts my-fix</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code> và <code>java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java my-fix</code>.</li>
</ol>
</div>

<h3>4. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm thư mục <code>my-fix/</code> thật nghiêm trước khi xem <code>solution/</code> — đây là cấu trúc điểm sát với các mốc đánh giá đồ án FPTU và buổi review kỹ thuật lúc thực tập OJT.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Tối đa</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Ranh giới phân tầng &amp; Hố sụt (Cổng 1)</strong></td><td>1,5</td><td><code>SubmissionController</code> đưa mọi thao tác ghi qua tầng đóng <code>SubmissionService</code> (chặn nộp trễ bằng <code>DEADLINE_EXCEEDED</code>) và đẩy GET nhẹ sang <code>SubmissionReadQuery</code> mở (tỉ lệ hố sụt &lt; 70% đo qua Proxy bọc <code>SubmissionService</code>; 70% là ngưỡng sư phạm của lab, chặt hơn mốc 80% của Richards &amp; Ford — số thật phải đo trên codebase của bạn).</td><td>Đã chặn nhảy cóc tầng nhưng tỉ lệ hố sụt vẫn &ge; 70% hoặc còn phụ thuộc ngược.</td><td>Controller vẫn import <code>SubmissionRepository</code> hoặc cho lọt bài nộp trễ.</td></tr>
    <tr><td><strong>2. Modular Monolith DAG, SQL &amp; Sự kiện bền bỉ (Cổng 2)</strong></td><td>2,0</td><td>Không lộ <code>internal/</code>, không SQL chạm tiền tố bảng module khác, đồ thị 4 module là DAG sạch vòng lặp, và <code>notifications</code> đăng ký qua <code>DurableInProcessEventBus</code>.</td><td>Đã phá vòng lặp nhưng còn câu SQL chéo bảng hoặc phát sự kiện dễ bay hơi.</td><td>Còn chu trình <code>grading &harr; submissions</code> hoặc rò import nội bộ.</td></tr>
    <tr><td><strong>3. Hợp đồng Microkernel &amp; Cô lập (Cổng 3)</strong></td><td>2,0</td><td>0 plug-in hoạt động lúc boot, SemVer chặn <code>^0.9.0</code> &amp; bắc cầu <code>^1.0.0</code> qua <code>N-1</code> shim, chặn quyền cấm, bảo vệ DTO bằng <code>deepFreeze</code>, và cách ly an toàn plug-in sập.</td><td>Nạp lười và SemVer chạy đúng nhưng DTO vẫn bị sửa hoặc crash làm chết lõi.</td><td>Vẫn nạp sẵn toàn bộ lúc boot hoặc cho <code>rogue-shell-grader</code> chạy.</td></tr>
    <tr><td><strong>4. Độc lập Đường ống, DLQ, Trần RAM &amp; Backpressure (Cổng 4)</strong></td><td>2,0</td><td>Không móc nối giữa các bộ lọc, chuẩn hoá bất biến, đẩy gói độc sang <code>DLQ</code>, giới hạn bộ đệm <code>&le; 32</code> khoá, và dùng <code>pipeline()</code> khống chế <code>peakInFlight</code>.</td><td>Có DLQ và trần khoá nhưng còn sửa gói tin tại chỗ hoặc gom nguyên lô vào RAM.</td><td>Gói độc làm sập cả lô hoặc <code>Map</code> phình vô hạn.</td></tr>
    <tr><td><strong>5. ADR-0023 Nguyên khối lai (Cổng 5)</strong></td><td>1,5</td><td>Đủ chuẩn MADR 4.0 cho <code>ADR-0023</code> với &ge; 3 phương án trung thực (<code>Good/Bad, because</code>), <code>Revisit Trigger</code> đo được, <code>When NOT to use</code>, <code>Confirmation</code> và nhắc đủ 4 module.</td><td>Có tệp ADR nhưng chỉ phân tích 1–2 phương án hoặc thiếu nhược điểm/ngưỡng xem lại.</td><td>Thiếu tệp <code>ADR-0023</code>.</td></tr>
    <tr><td><strong>6. Chạy đầu-cuối (G6 bằng Node) &amp; Kiểm tĩnh Java 21 (G1–G5)</strong></td><td>1,0</td><td>Luồng SQLite đầu-cuối chịu được <code>SMTP_DOWN_503</code> với <code>republishIncomplete()</code> chống trùng, 6/6 test <code>node:test</code> xanh (G1–G6), và <code>03-JavaChapter3MonolithGate.java my-fix</code> đạt 0 vi phạm tĩnh (Java kiểm G1–G5 tĩnh; G6 chạy bằng Node.js).</td><td>Xanh test Node (G1–G6) nhưng chưa chạy kiểm tĩnh Java 21 (G1–G5) trên <code>my-fix</code>.</td><td>Mất thông báo khi SMTP lỗi hoặc fail test.</td></tr>
  </tbody>
</table>

<h3>5. Đối chiếu bên Spring Boot &amp; Java 21 (chạy thật JDK 21 + minh hoạ Spring Modulith / ArchUnit)</h3>
<p>Ở các nhóm Java 21 / Spring Boot tại FPT Software, đúng bốn phong cách nguyên khối này cùng chung sống gọn gàng trong một gói triển khai Spring Boot duy nhất: <strong>Spring Modulith</strong> kiểm ranh giới module và sổ công bố sự kiện bền bỉ (<code>@ApplicationModuleListener</code> + bảng <code>event_publication</code>), <strong>ArchUnit</strong> khoá tầng đóng trong từng module, <strong><code>List&lt;GraderPlugin&gt;</code></strong> hoặc <strong><code>ServiceLoader</code></strong> hiện thực hợp đồng Microkernel, và <strong>Spring Batch</strong> chạy đường ống theo lô (chunk) có khả năng bỏ qua gói lỗi. Trước hết, hãy chạy thật trình kiểm toán tĩnh JDK 21 tệp đơn của bài (<code>chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java</code>) — lưu ý bản Java này <strong>kiểm G1–G5 (tĩnh)</strong>, còn G6 chạy đầu-cuối bằng Node.js — dùng <code>record</code> và biểu thức <code>switch</code> (switch expression, Java 14+) chạy trên JDK 21:</p>

<pre><code class="language-java">// Tệp: chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java (trích đoạn)
public record Violation(String gate, String code, String detail) {}
public record GateReport(String target, List&lt;Violation&gt; violations) {}

String verdict = switch (report.violations().size()) {
    case 0 -&gt; "PASS";
    default -&gt; "FAIL";
};
System.out.printf("[%s] Java 21 Chapter 3 Monolith Gate: %s (violations=%d)%n",
    verdict, report.target(), report.violations().size());</code></pre>

<pre><code class="language-bash"># Chạy bằng JDK 21 (mặc định kiểm starter + solution; truyền my-fix để kiểm thư mục của bạn)
java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java
# java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java my-fix</code></pre>

<div class="out">[FAIL] Java 21 Chapter 3 Monolith Gate: starter (violations=12)
  - [G1] LAYER_SKIP: SubmissionController imports SubmissionRepository directly
  - [G2] INTERNAL_IMPORT_LEAK: src/modules/grading/internal/grade-store.ts -&gt; ../../submissions/internal/submission-repo.ts
  - [G2] CROSS_MODULE_SQL: src/modules/grading/internal/grade-store.ts touches FROM crs_experiments
  - [G2] CROSS_MODULE_SQL: src/modules/grading/internal/grade-store.ts touches FROM sub_entries
  - [G2] MODULE_CYCLE: Circular module dependency detected in src/modules
  - [G2] VOLATILE_EVENT_BUS: notifications/index.ts does not use DurableInProcessEventBus
  - [G3] NO_DTO_FREEZE: grader-kernel.ts passes unfrozen DTO to plugins
  - [G3] NO_SEMVER_GATE: grader-kernel.ts skips SemVer range check
  - [G3] NO_FAULT_QUARANTINE: grader-kernel.ts lacks crash isolation/quarantine
  - [G4] FILTER_COUPLING: filter-normalize.ts imports sibling filter directly
  - [G4] NO_STREAM_PIPELINE: measurement-pipeline.ts lacks node:stream/promises backpressure
  - [G5] MISSING_ADR_0023: Missing docs/adr/20261206-hybrid-monolith-grading-architecture.md
[PASS] Java 21 Chapter 3 Monolith Gate: solution (violations=0)</div>

<p>Trong một dự án Spring Boot 3.4+ hoàn chỉnh, một lớp test JUnit 5 ghép ngay <strong>Spring Modulith</strong> (kiểm đồ thị module không vòng lặp và ẩn gói con <code>.internal.*</code>) với <strong>ArchUnit</strong> (khoá tầng đóng bên trong <code>submissions</code>) — (đoạn này không chạy trong bài vì môi trường soạn không cài sẵn gói Maven/Gradle Spring Boot, Spring Modulith và ArchUnit; hành vi kiểm đủ 6 cổng G1–G6 cả tĩnh lẫn chạy thật đã thực thi ở demo Node.js, còn bản JDK 21 phía trên kiểm tĩnh G1–G5):</p>

<pre><code class="language-java">// Minh hoạ Spring Boot 3.4+ JUnit 5 + Spring Modulith + ArchUnit kiểm nguyên khối lai
// (Chỉ minh hoạ, không chạy trong sandbox — cần phụ thuộc Maven/Gradle tương ứng)
package com.labflow.architecture;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

class Chapter3HybridMonolithFitnessTest {
    @Test
    void modulesMustBeAcyclicAndHideInternalPackages() {
        ApplicationModules.of(com.labflow.LabFlowApplication.class).verify();
    }

    @Test
    void submissionWebLayerMustNotBypassServiceLayer() {
        var classes = new ClassFileImporter().importPackages("com.labflow.submissions");
        noClasses().that().resideInAPackage("..submissions.web..")
            .should().dependOnClassesThat().resideInAPackage("..submissions.persistence..")
            .check(classes);
    }
}</code></pre>

<h3>6. 🛠 Mốc dự án 3: Thiết kế &amp; khoá ranh giới Kiến trúc Nguyên khối cho đề tài của bạn</h3>
<p>Bây giờ hãy áp dụng Chương 3 vào <strong>đề tài dự án xuyên suốt mà bạn đã đăng ký</strong> (chọn ở Bài <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">0.8</a>, lập hiến chương ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-6-lab">Mốc dự án 1</a> và đóng gói bộ tài liệu sống ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-6-lab">Mốc dự án 2</a>). Thay vì vội xé đồ án thành nhiều microservices khi chưa có lưu lượng thật, Mốc 3 tổ chức backend một tiến trình của bạn thành các ranh giới nguyên khối sắc nét, có cổng kiểm CI tự động và sẵn sàng tiến hoá.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Vỏ ngoài (3.2)</span><span class="lz-v">3–5 module miền trong <code>src/modules/&lt;mien&gt;/</code> có <code>index.ts</code> công khai (hoặc root package Java), ẩn <code>internal/</code>, tiền tố bảng SQL riêng, đồ thị DAG không vòng lặp và sự kiện bền bỉ trong tiến trình.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Ruột module (3.1)</span><span class="lz-v">Đường ghi đóng chặt <code>Controller &rarr; Service &rarr; Repository</code> bảo vệ bất biến nghiệp vụ + đường đọc mở cho các truy vấn GET nhẹ để tỉ lệ hố sụt luôn dưới 70% (70% là ngưỡng sư phạm của lab, chặt hơn mốc 80% của Richards &amp; Ford; số thật phải đo trên codebase của bạn).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Khớp cắm rời (3.3)</span><span class="lz-v">Ít nhất 1 khớp Microkernel (chỉ đặt nếu miền của bạn thật sự có nhiều định dạng/nhà cung cấp/bộ luật) kèm kiểm manifest, cổng SemVer, đóng băng DTO và tự cách ly lỗi.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Khớp chảy dòng (3.4)</span><span class="lz-v">Ít nhất 1 đường ống Pipes-and-Filters một chiều (chỉ đặt nếu miền nhận tệp, media hoặc lô dữ liệu cảm biến) kèm DLQ, biến đổi bất biến, bộ đệm RAM có trần và backpressure.</span></div>
  <div class="lz-layer"><span class="lz-k">5. ADR + Cổng CI</span><span class="lz-v">1 bản MADR 4.0 chốt phong cách nguyên khối Chương 3 (như <code>ADR-0023</code>) + bộ fitness test ranh giới (<code>node:test</code> hoặc Spring Modulith/ArchUnit) chạy dưới 1 giây (mốc ~147 ms trong lab chỉ là số đo một lần chạy trên máy soạn).</span></div>
</div>

<p><strong>Mốc dự án 3 nghĩa là gì với từng đề tài gợi ý (lưu ý: chỉ dùng Microkernel hay Pipeline ở chỗ nghiệp vụ thật sự cần — đừng gượng ép nhét cả bốn phong cách vào một ứng dụng CRUD thuần!):</strong></p>

<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Các module Modular Monolith &amp; Tiền tố bảng (3.2)</th><th>Chỗ nào Microkernel (3.3) hoặc Pipeline (3.4) thật sự hợp</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI (Mặc định)</strong></td><td><code>courses</code> (<code>crs_</code>), <code>submissions</code> (<code>sub_</code>), <code>grading</code> (<code>grd_</code>), <code>notifications</code> (<code>ntf_</code>)</td><td><strong>Hợp cả hai:</strong> Microkernel cho bộ chấm từng môn (<code>circuit-spice-v2</code>, <code>stm32-uart-v1</code>) + Pipeline cho dòng số đo IoT/thí nghiệm.</td></tr>
    <tr><td><strong>2. CT-Ticket (Đặt vé sự kiện)</strong></td><td><code>events</code> (<code>evt_</code>), <code>orders</code> (<code>ord_</code>), <code>payments</code> (<code>pay_</code>), <code>tickets</code> (<code>tkt_</code>)</td><td><strong>Hợp Microkernel:</strong> Các adapter cổng thanh toán (VNPay, MoMo, Stripe) sau một hợp đồng có phiên bản; bỏ qua streaming pipeline trừ khi cần nạp file CSV sơ đồ ghế đối tác rất lớn.</td></tr>
    <tr><td><strong>3. MediQueue (Đặt lịch phòng khám)</strong></td><td><code>patients</code> (<code>pat_</code>), <code>schedules</code> (<code>sch_</code>), <code>appointments</code> (<code>apt_</code>), <code>reminders</code> (<code>rem_</code>)</td><td><strong>Hợp Pipeline:</strong> Đường ống nhập kết quả xét nghiệm PDF/HL7 ban đêm và ẩn dữ liệu cá nhân (PII) có DLQ; phần đặt lịch giữ gọn bằng Phân tầng bên trong mỗi module (không chế Microkernel giả).</td></tr>
    <tr><td><strong>4. FreshRoute (Giao hàng chuỗi lạnh)</strong></td><td><code>fleet</code> (<code>flt_</code>), <code>shipments</code> (<code>shp_</code>), <code>telemetry</code> (<code>tel_</code>), <code>alerts</code> (<code>alt_</code>)</td><td><strong>Hợp cả hai:</strong> Microkernel cho bộ giải mã nhiều loại cảm biến GPS/nhiệt độ xe tải + Pipeline thu nhận số đo có trần RAM và DLQ.</td></tr>
    <tr><td><strong>5. FPT-PeerTutor (Gia sư 1-kèm-1)</strong></td><td><code>profiles</code> (<code>prf_</code>), <code>bookings</code> (<code>bkg_</code>), <code>escrow</code> (<code>esc_</code>), <code>payouts</code> (<code>pyo_</code>)</td><td><strong>Hợp Microkernel:</strong> Bộ luật tính phí/thuế chi trả hoặc nhà cung cấp phòng gọi video cắm rời; giữ ví ký quỹ <code>escrow</code> bằng Phân tầng + Modular Monolith (sổ cái giao dịch ACID tương tác KHÔNG phải Pipeline!).</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Chia 3–5 module miền gắn kết với tiền tố bảng nghiêm ngặt và không có import vòng tròn</td><td>Viết ADR phong cách Chương 3 nêu rõ phong cách nào chọn VÀ phong cách nào cố ý bỏ qua (kèm ngưỡng xem lại <code>Revisit Trigger</code> đo được).</td></tr>
  </tbody>
</table>

<p><strong>Mẫu <code>ADR-0023</code> sẵn sàng chép dùng (lấy nguyên từ <code>chay/swarch-3-5-lab/solution/docs/adr/20261206-hybrid-monolith-grading-architecture.md</code>):</strong></p>

<pre><code class="language-text">---
id: 20261206-hybrid-monolith-grading-architecture
status: accepted
date: 2026-12-06
topic: chapter3-monolithic-style-synthesis
related-adrs: ADR-0019, ADR-0020, ADR-0021, ADR-0022
---

# ADR-0023: Hybrid Monolithic Architecture (Modular Monolith + Microkernel + Pipeline) for LabFlow AI Submission &amp; Automated Grading

## Context and Problem Statement
LabFlow AI runs on a single 6 GB RAM VPS (Cloudflare -&gt; nginx -&gt; Docker Compose) maintained by a 4-student FPTU capstone squad. Our Experiment Submission &amp; Automated Grading subsystem must enforce strict deadline rules, isolate four domain modules (courses, submissions, grading, notifications) without cyclic dependencies or cross-table SQL, support diverse lab grading plugins (v2 and legacy v1 shims) without crashing or tampering with shared DTOs, and ingest raw lab measurement streams with dead-letter handling and bounded RAM.

## Decision Drivers
* Keep deployment to a single Node.js (or Spring Boot) unit to fit a 6 GB RAM VPS without network/distributed-tracing overhead.
* Enforce strict module boundaries (&#96;courses&#96;, &#96;submissions&#96;, &#96;grading&#96;, &#96;notifications&#96;) so each module owns its SQL table prefix and can be extracted later if needed.
* Allow course lecturers to add new lab grader plugins safely (SemVer gate, forbidden-permission block, deepFreeze DTO, crash quarantine).
* Process raw measurement batches with backpressure, dead-letter routing, and a hard RAM cap (&#96;maxKeys &lt;= 32&#96;).

## Considered Options
* Option A: Pure Layered Monolith (package by layer, shared DB tables, hard-coded if/else graders)
* Option B: Hybrid Monolithic Architecture (Modular Monolith outer shell + Layered/Read-Query split inside modules + Microkernel GraderKernel + Streaming Pipes-and-Filters pipeline)
* Option C: Four separate Microservices deployed on the 6 GB RAM VPS with a distributed message broker

## Decision Outcome
Chosen option: "Option B: Hybrid Monolithic Architecture", because it combines the low operational cost of one deployment unit with strict CI-verified module boundaries, safe plugin extensibility, and bounded-memory stream processing.

### Consequences
* Good, because the 4-student squad deploys one artifact on the 6 GB VPS while preventing layer skipping, cross-module SQL leaks, plugin crashes, and OOM spikes via a sub-1s CI gate.
* Bad, because developers must follow module export rules, write durable event listeners instead of calling internal repositories directly, and maintain N-1 compatibility shims for legacy grader plugins.

### Confirmation
Verified automatically on every pull request by &#96;chay/swarch-3-5-lab/01-audit-monolith-gate.ts&#96;, &#96;chay/swarch-3-5-lab/02-lab3-verify.test.ts&#96;, and &#96;chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java&#96;.

## Pros and Cons of the Options

### Option A: Pure Layered Monolith (package by layer, shared DB tables, hard-coded if/else graders)
* Good, because any beginner can start coding controllers and repositories in minutes with zero module manifests.
* Bad, because cross-table SQL joins and controller-to-repository shortcuts quickly rot the codebase into a Big Ball of Mud, and every new lab subject requires editing and redeploying core grading conditionals.

### Option B: Hybrid Monolithic Architecture (Modular Monolith + Microkernel + Pipeline)
* Good, because one process keeps RAM and deployment simple while delivering strict domain boundaries (&#96;crs_&#96;, &#96;sub_&#96;, &#96;grd_&#96;, &#96;ntf_&#96;), lazy fault-isolated plugins, and backpressured DLQ pipelines.
* Bad, because it introduces upfront structural discipline (module &#96;index.ts&#96; gates, durable &#96;sys_event_publications&#96; table, frozen DTO cloning, and stream transforms) compared to a naive CRUD app.

### Option C: Four separate Microservices deployed on the 6 GB RAM VPS with a distributed message broker
* Good, because each service can scale independently and choose a different runtime language.
* Bad, because four services plus a broker increase operational surface area and RAM pressure on a 6 GB VPS, adding deployment coordination, network latency, retries, and distributed consistency complexity that a 4-person squad does not need yet.

## More Information

### Revisit Trigger
Revisit extracting &#96;grading&#96; into an independent service (with a dedicated broker) once concurrent exam-week grading exceeds 500 submissions/minute, a third-party untrusted plugin requires OS/container sandboxing outside the Node.js process, or the engineering team grows past 2 independent squads.

### When NOT to use
Do not introduce Modular Monolith event registries, Microkernel SemVer shims, and streaming pipelines for a tiny 2-table CRUD admin tool with fewer than 5 endpoints and zero third-party grading formats — a clean 3-layer app is simpler and faster.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vội nhảy sang Microservices ở Mốc 3 trước khi chứng minh giữ sạch được ranh giới trong nguyên khối.</strong> Bằng chứng thực tế từ các đội kỹ thuật lớn rất rõ ràng: <strong>Shopify</strong> (2019, <em>Deconstructing the Monolith</em>) chọn chia module chặt ngay bên trong khối nguyên Rails để giữ năng suất lập trình; <strong>Segment</strong> (2018, <em>Goodbye Microservices</em>) gom hàng chục microservice quay lại một dịch vụ sau khi chi phí vận hành bóp nghẹt đội nhỏ; và đội kỹ thuật <strong>Amazon Prime Video</strong> (2023) cho biết đã giảm hơn 90% chi phí hạ tầng cho riêng một luồng giám sát âm thanh/video khi gộp các bước về cùng một tiến trình (lưu ý: con số này thuộc riêng luồng giám sát đó, không phải kết luận chung rằng microservices lúc nào cũng đắt hơn). Nếu bốn thư mục trong cùng một repo Git mà đội còn để dính chu trình, đặt mạng HTTP vào giữa chúng chỉ đẻ ra một "nguyên khối phân tán" (distributed monolith) chậm hơn và khó gỡ lỗi hơn.</p></div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 3 — Đạt khi &amp; Danh sách nộp bài:</strong></p>
  <ul>
    <li>Kho Git dự án của bạn có một commit hoặc tag sạch tên <code>milestone-3</code> chia mã backend thành 3–5 module miền gắn kết với tiền tố bảng SQL riêng, tầng ghi đóng chặt, không có import vòng tròn và phát sự kiện bền bỉ trong tiến trình cho các phản ứng liên module.</li>
    <li>Kho mã có bản ADR chốt phong cách nguyên khối Chương 3 (theo chuẩn MADR 4.0 như <code>ADR-0023</code>, ghi rõ phong cách chọn, phong cách cố ý không dùng, ưu/nhược trung thực và ngưỡng <code>Revisit Trigger</code> đo được) kèm bộ fitness test ranh giới tự động (<code>node --test</code> hoặc Spring Modulith/ArchUnit) chạy dưới 1 giây.</li>
    <li><strong>Nộp bài:</strong> đường dẫn kho Git + commit/tag <code>milestone-3</code> + ảnh chụp terminal hiện <code>Summary: 6/6 gates passed</code> (hoặc cổng kiểm ranh giới tương ứng của đề tài bạn) cùng lượt chạy test xanh.</li>
  </ul>
</div>

<h3>7. 🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Tách <code>notifications</code> sang adapter ngoài tiến trình mà sửa 0 dòng trong <code>grading</code>:</strong> Thêm một bản cài đặt thứ hai cho bên nghe <code>SubmissionGraded</code> chuyên ghi chuỗi JSON ra một hàng đợi giả lập thay vì gọi SMTP trực tiếp, chứng minh <code>submissions</code> và <code>grading</code> cần sửa đúng <strong>0 dòng mã</strong> khi một module lớn lên thành worker riêng.</li>
  <li><strong>Thử thách B — Gắn Cổng Kiến trúc Chương 3 vào GitHub Actions:</strong> Dựa theo <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3</a>, tạo tệp <code>.github/workflows/chapter3-monolith-gate.yml</code> tự động chạy <code>01-audit-monolith-gate.ts</code>, <code>02-lab3-verify.test.ts</code> và <code>03-JavaChapter3MonolithGate.java</code> trên mỗi pull request đụng vào <code>src/modules/**</code> hoặc <code>docs/adr/**</code>.</li>
  <li><strong>Thử thách C — Nâng cấp <code>GraderKernel</code> thành cách ly sau 2 lỗi + dò phục hồi có hạn giờ:</strong> Thay vì khoá vĩnh viễn plug-in ngay lần lỗi đầu tiên, hãy mô phỏng cơ chế cầu dao của <code>cuongthai.com</code> (Bài 3.3): cách ly sau 2 lỗi liên tiếp, cho phép một lượt gọi dò nửa mở (half-open probe) sau thời gian nghỉ, và tự mở lại nếu lượt dò thành công.</li>
</ul>

<h3>8. Ở công ty làm thế nào &amp; Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty làm thế nào (ghép nhiều phong cách nguyên khối trên dự án thật &amp; OJT FPT Software):</strong> Backend chạy thật ngoài đời hiếm khi mang đúng một nhãn duy nhất trong sách giáo khoa. Một khối nguyên Node.js hay Spring Boot trưởng thành thường lấy <strong>Modular Monolith</strong> làm bộ khung ngoài (chia thư mục, bảng dữ liệu và quyền sở hữu theo nhóm), dùng <strong>Phân tầng + tách truy vấn đọc</strong> bên trong các module CRUD, chỉ đặt khớp <strong>Microkernel</strong> ở đúng điểm nghiệp vụ mọc nhiều định dạng/nhà cung cấp (cổng thanh toán, bộ nối ERP, bộ chấm bài), và chỉ đặt <strong>Pipes-and-Filters</strong> trên luồng nạp dữ liệu theo dòng/lô (nhập CSV, xử lý media, cảm biến IoT). Khi làm dự án outsourcing tại FPT Software, đề xuất một Modular Monolith có cổng kiểm tự động ArchUnit / Spring Modulith / Node fitness test thể hiện tư duy kỹ sư chắc tay: giữ chi phí triển khai gọn nhẹ cho ngân sách khách hàng trong khi vẫn bảo toàn đường tách sạch sẽ khi lưu lượng tăng về sau.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ):</strong></p>
<ol>
  <li><strong>Cấp Intern / OJT:</strong> <em>"Trong khối nguyên của em, vì sao em cho <code>GET /api/submissions/:id/summary</code> đọc qua <code>SubmissionReadQuery</code> thay vì đi qua <code>SubmissionService</code>, nhưng lại cấm tuyệt đối <code>POST /api/submissions</code> chạm thẳng vào <code>SubmissionRepository</code>?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Các lệnh ghi (write) nắm những bất biến nghiệp vụ sống còn như kiểm tra hạn nộp và ghi sổ sự kiện nguyên tử, nên tầng Business bắt buộc phải <strong>đóng</strong> ở chiều ghi — nhảy cóc tầng này khiến bài nộp trễ lọt qua ngay trong <code>starter/</code>. Ngược lại, các API đọc thuần không chứa logic nghiệp vụ; ép chúng đi qua hàng loạt hàm rỗng trong Service sẽ sinh ra phản mẫu <strong>Hố sụt Kiến trúc (Architecture Sinkhole)</strong> (80% lượt gọi chỉ chuyền tay). Tách một lối đọc mở rõ ràng vừa giữ chặt bất biến chiều ghi vừa giúp chiều đọc gọn nhẹ."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Lối đọc mở có nguy cơ làm lộ cột nội bộ hoặc dữ liệu của sinh viên khác không?" — Có, nên bộ truy vấn đọc chỉ trả về hình chiếu (projection) tối thiểu định nghĩa sẵn (<code>submissionId</code>, <code>status</code>) và vẫn áp lọc phân quyền ở cửa API, tuyệt đối không trả nguyên dòng entity CSDL.
    <br><strong>Lỗi trả lời hay gặp:</strong> Khăng khăng "mọi endpoint đều bắt buộc đi qua Controller &rarr; Service &rarr; Repository không có ngoại lệ", hoặc ngược lại mở luôn chiều ghi bỏ qua tầng Service.</li>
  <li><strong>Cấp Fresher / 1–2 năm:</strong> <em>"Em phá phụ thuộc vòng tròn giữa <code>submissions</code> và <code>grading</code> như thế nào mà không gộp chung thành một module hay phải dựng thêm Kafka?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "Ở <code>starter/</code>, <code>submissions</code> gọi đồng bộ sang <code>grading</code> còn <code>grading</code> lại truy vấn thẳng bảng <code>sub_entries</code> và import <code>submissions/internal/</code>. Em phá chu trình bằng cách đổi sang sự kiện miền bền bỉ trong tiến trình: <code>submissions</code> lưu <code>sub_entries</code> và ghi sẵn bản công bố <code>SubmissionAccepted</code> tự đủ dữ liệu vào bảng <code>sys_event_publications</code> trong cùng một giao dịch CSDL cục bộ, rồi mới phát sau commit. <code>grading</code> lắng nghe sự kiện đó, chỉ sở hữu bảng <code>grd_results</code> và không bao giờ import <code>submissions</code> hay chạy SQL chéo bảng — chưa cần dựng Kafka trên VPS 6 GB RAM."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Nếu bên nghe bị lỗi ngay sau lúc commit, chẳng hạn SMTP trả <code>503</code> thì sao?" — Giao dịch của bên phát vẫn giữ nguyên đã commit (điểm của sinh viên không bị rollback chỉ vì máy chủ email trục trặc), dòng công bố giữ trạng thái <code>INCOMPLETE</code> kèm thông báo lỗi, và một vòng khôi phục chống trùng (<code>republishIncomplete()</code> + khoá duy nhất <code>event_id</code>) sẽ gửi bù an toàn khi SMTP sống lại.
    <br><strong>Lỗi trả lời hay gặp:</strong> Dùng <code>EventEmitter</code> thuần trong RAM của Node.js rồi nói hệ thống đã "hướng sự kiện và chịu lỗi tốt" — thực tế sự kiện trong RAM sẽ mất trắng khi lỗi hoặc restart.</li>
  <li><strong>Cấp Mid / Senior (3+ năm):</strong> <em>"Bài lab chạy plug-in chấm bài bên trong tiến trình Node.js bằng <code>deepFreeze</code> và <code>try/catch</code> cách ly. Khi nào ranh giới Microkernel đó hết an toàn, và ngưỡng xem lại (Revisit Trigger) của em là gì?"</em>
    <br><strong>Câu trả lời mẫu:</strong> "<code>deepFreeze</code> và <code>try/catch</code> trong cùng tiến trình chỉ chống lỗi lập trình vô ý và ngăn sửa trộm DTO từ các plug-in nội bộ hoặc plug-in đã được giảng viên duyệt mã. Chúng <strong>không phải</strong> hộp cát bảo mật (security sandbox): mã JavaScript ác ý chạy chung V8 isolate vẫn có thể lặp vô hạn treo CPU, đốt cạn bộ nhớ heap hoặc dò biến môi trường (chính tài liệu Node.js cũng cảnh báo <code>node:vm</code> không phải rào bảo mật). Vì vậy <code>ADR-0023</code> đặt sẵn ngưỡng xem lại rõ ràng: nếu cần chạy plug-in không tin cậy từ bên ngoài hoặc tải đỉnh tuần thi vượt 500 bài nộp/phút, ta chuyển plug-in ra tiến trình/container OS cô lập hoặc tách hẳn <code>grading</code> thành dịch vụ độc lập."
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> "Sao không cho mỗi plug-in chạy trong một Docker container ngay từ ngày đầu?" — Theo nhận định vận hành trong ngữ cảnh VPS 6 GB (không phải số liệu benchmark đo được), chạy container riêng cho từng plug-in sẽ tăng gánh nặng điều phối, chi phí khởi động container và áp lực RAM trong khi toàn bộ plug-in hiện tại đều do đội ngũ giảng viên viết và review mã; vì vậy ta chỉ chuyển sang cô lập bằng container khi chạm ngưỡng xem lại (có plug-in bên thứ ba không tin cậy hoặc nhu cầu tài nguyên vượt VPS hiện tại).
    <br><strong>Lỗi trả lời hay gặp:</strong> Nhầm lẫn giữa cô lập lỗi (<code>try/catch</code>) với hộp cát bảo mật, hoặc đề xuất dựng Kubernetes trên VPS sinh viên 6 GB "cho chắc ăn".</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu thư mục <code>my-fix/</code> của bạn với <code>chay/swarch-3-5-lab/solution/</code>. Dưới đây là bốn đoạn sửa tiêu biểu trải dài từ Cổng 1 tới Cổng 4 — thứ nhất, <code>solution/src/modules/submissions/internal/submission-controller.ts</code> đóng chặt đường ghi đồng thời mở lối đọc gọn (lưu ý: <code>routeTraces</code> và cờ <code>isSinkholePassThrough</code> trong controller chỉ là <em>metric mô phỏng</em> cho kịch bản chạy mẫu; bộ kiểm <code>01-audit-monolith-gate.ts</code> KHÔNG tin cờ tự khai này mà bọc <code>SubmissionService</code> bằng <code>Proxy</code> để tự đếm số route đọc đi qua tầng Service):</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-3-5-lab/solution/src/modules/submissions/internal/submission-controller.ts (trích đoạn)
import type { RawMeasurementPacket } from '../../../../../lib/monolith-types.ts';
import type { SubmissionRecord } from './submission-repo.ts';
import { SubmissionReadQuery } from './submission-read-query.ts';
import { SubmissionService } from './submission-service.ts';

export interface RouteTrace {
  readonly route: string;
  readonly isSinkholePassThrough: boolean; // metric mô phỏng cho kịch bản chạy mẫu (Cổng 1 đo bằng Proxy bọc Service)
}

export class SubmissionController {
  private readonly service: SubmissionService;
  private readonly readQuery: SubmissionReadQuery;
  private readonly routeTraces: RouteTrace[] = [];

  constructor(service: SubmissionService, readQuery: SubmissionReadQuery) {
    this.service = service;
    this.readQuery = readQuery;
  }

  postSubmission(submissionId: string, studentId: string, experimentId: string, submittedAtIso: string, rawPackets: RawMeasurementPacket[]): SubmissionRecord {
    this.routeTraces.push({ route: 'POST /api/submissions', isSinkholePassThrough: false });
    return this.service.submitExperiment(submissionId, studentId, experimentId, submittedAtIso, rawPackets).record;
  }

  getSubmissionSummary(submissionId: string) {
    this.routeTraces.push({ route: 'GET /api/submissions/:id/summary', isSinkholePassThrough: false });
    return this.readQuery.getSummary(submissionId);
  }
}</code></pre>

<p>Thứ hai, <code>solution/src/modules/grading/internal/grader-kernel.ts</code> kết hợp đăng ký lười lúc khởi động, cổng quyền hạn &amp; SemVer, cầu nối <code>N-1</code>, <code>deepFreeze(structuredClone(dto))</code> và tự cách ly khi crash:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-3-5-lab/solution/src/modules/grading/internal/grader-kernel.ts (trích đoạn)
const frozenInput = deepFreeze(structuredClone(dto));
try {
  if (plugin.manifest.contractVersion === 2) {
    const outcome = (plugin as GraderPluginV2).grade(frozenInput);
    return { ok: true, outcome };
  }
  const v1 = plugin as GraderPluginV1;
  const values = frozenInput.measurements.map((m) =&gt; m.valueSi);
  const legacy = v1.evaluateLegacy(frozenInput.studentId, values, frozenInput.maxScore);
  return {
    ok: true,
    outcome: {
      pluginId: v1.manifest.id,
      score: legacy.points,
      passed: legacy.points &gt;= frozenInput.maxScore * 0.6,
      summary: legacy.note,
      viaShim: true,
    },
  };
} catch (err) {
  this.quarantined.add(protocol);
  return { ok: false, error: &#96;ISOLATED_FAULT:&#36;{err instanceof Error ? err.message : String(err)}&#96;, quarantined: true };
}</code></pre>

<p>Thứ ba, <code>solution/src/modules/grading/pipeline/filter-window.ts</code> khoá chặt bộ nhớ RAM tại trần <code>maxKeys = 32</code>:</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-3-5-lab/solution/src/modules/grading/pipeline/filter-window.ts (trích đoạn)
export class BoundedWindowFilter {
  private readonly maxKeys: number;
  private readonly latestByKey = new Map&lt;string, NormalizedMeasurement&gt;();
  private evictedCount = 0;

  constructor(maxKeys = 32) {
    this.maxKeys = maxKeys;
  }

  ingest(item: NormalizedMeasurement): NormalizedMeasurement {
    const key = &#96;&#36;{item.studentId}:&#36;{item.sensorId}&#96;;
    if (this.latestByKey.has(key)) {
      this.latestByKey.delete(key);
    } else if (this.latestByKey.size &gt;= this.maxKeys) {
      const oldestKey = this.latestByKey.keys().next().value;
      if (oldestKey !== undefined) {
        this.latestByKey.delete(oldestKey);
        this.evictedCount++;
      }
    }
    this.latestByKey.set(key, item);
    return item;
  }
}</code></pre>

<p>Thứ tư, <code>solution/src/modules/grading/index.ts</code> lưu <code>grd_results</code> + ghi sổ <code>SubmissionGraded</code> nguyên tử trong một giao dịch trước khi phát sau commit (nhờ vậy lỗi SMTP không bao giờ làm rollback điểm):</p>

<pre><code class="language-typescript">// Tệp: chay/swarch-3-5-lab/solution/src/modules/grading/index.ts (trích đoạn)
this.db.exec('BEGIN');
try {
  this.store.saveGrade(grade);
  this.eventBus.stagePublications(gradedEvent);
  this.db.exec('COMMIT');
} catch (err) {
  this.db.exec('ROLLBACK');
  throw err;
}
const dispatch = this.eventBus.dispatchPostCommit(gradedEvent);</code></pre>

<p>Bây giờ hãy chạy cả ba lệnh kiểm chứng — kịch bản chạy đầu-cuối trên SQLite, bộ kiểm toán CLI 6 cổng trên <code>solution</code> và bộ 6 test tự động <code>node:test</code> (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy; máy bạn sẽ khác):</p>

<pre><code class="language-bash"># 1. Chạy kịch bản đầu-cuối Kiến trúc Nguyên khối lai trên SQLite
node --no-warnings chay/swarch-3-5-lab/04-run-hybrid-monolith.ts

# 2. Kiểm toán Kiến trúc Nguyên khối lai Chương 3 sau khi sửa
node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts solution

# 3. Chạy bộ 6 test tự động (truyền LAB_TARGET=my-fix để chấm thư mục của bạn)
node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code></pre>

<div class="out">=== LabFlow Chapter 3 Hybrid Monolith Runtime Walkthrough [solution] ===
[Boot] GraderKernel active plugins at startup: 0/5 (lazy activation)
  plugin=circuit-spice-v2 status=REGISTERED_V2 (compat core=2.3.0 range=^2.0.0)
  plugin=stm32-uart-v1 status=REGISTERED_V1_SHIM (N-1 shim active for range=^1.0.0 (deprecate in Core 3.0.0))
  plugin=legacy-v0-grader status=REJECTED (SEMVER_INCOMPATIBLE:^0.9.0)
  plugin=rogue-shell-grader status=REJECTED (FORBIDDEN_PERMISSION:child_process.exec,fs.write)
  plugin=tamper-crash-grader status=REGISTERED_V2 (compat core=2.3.0 range=^2.0.0)
[Flow 1 - Layered] Late submission blocked: DEADLINE_EXCEEDED:EXP-EE-01
[Flow 2 - Pipeline] input=42 clean=40 dlq=2 retainedKeys=32/32 evicted=8 peakInFlight=29
[Flow 2 - Grader v2] submission=SUB-1001 plugin=circuit-spice-v2 score=10/10 summary="avgV=5.00V (40 samples)"
[Flow 2 - SMTP Down] gradeSaved=true failedPublications=EVT-GRD-SUB-1001::notifications(SMTP_DOWN_503) deliveredEmails=0
[Flow 3 - N-1 Shim] submission=SUB-1002 plugin=stm32-uart-v1 score=10/10 summary="legacy-v1 student=SE180202 avg=3.31V"
[Flow 3 - Fault Isolation] ok=false quarantined=true callerMaxScoreIntact=10
[Flow 4 - Event Recovery] pass1Recovered=2 pass2Recovered=0 totalDeliveredEmails=2
[Flow 5 - Layered Metrics] routes=4 sinkhole=0 ratio=0% activePluginsNow=3</div>

<div class="out">=== LabFlow Chapter 3 Hybrid Monolith Audit [solution] ===
[PASS] G1_LAYERED_BOUNDARY_AND_SINKHOLE
[PASS] G2_MODULAR_MONOLITH_DAG_AND_SQL
[PASS] G3_MICROKERNEL_CONTRACT_AND_ISOLATION
[PASS] G4_PIPELINE_IMMUTABILITY_BOUNDED_STATE_BACKPRESSURE
[PASS] G5_HYBRID_ADR0023_AND_TRACEABILITY
[PASS] G6_E2E_DURABLE_RECOVERY_AND_HYBRID_FLOW
Summary: 6/6 gates passed</div>

<div class="out">✔ starter/ fails all 6 Chapter 3 gates (4 code defects + missing ADR-0023 + missing E2E flow) (12.952208ms)
✔ solution/ passes G1 Layered Boundary &amp; Sinkhole Gate (Lesson 3.1) (18.624ms)
✔ solution/ passes G2 Modular Monolith DAG, SQL Prefix &amp; Durable Event Gate (Lesson 3.2) (5.478958ms)
✔ solution/ passes G3 Microkernel Lazy Boot, SemVer, Permissions &amp; DTO Isolation Gate (Lesson 3.3) (5.073583ms)
✔ solution/ passes G4 Pipeline Independence, DLQ, Bounded RAM &amp; Backpressure Gate (Lesson 3.4) (5.162041ms)
✔ solution/ passes G5 ADR-0023 &amp; G6 End-to-End Durable Recovery Gate (4.311542ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 146.55725</div>

<p>Hãy nhìn ba khối kết quả chạy thật trên khớp với nhau chặt chẽ ra sao: lúc khởi động chỉ có <strong>0/5</strong> plug-in nạp vào RAM; bài nộp trễ bị chặn gọn; 42 gói đo thô chảy qua đường ống có áp lực ngược (2 gói độc sang <code>DLQ</code>, cửa sổ bị khoá chặt ở <code>32/32</code> khoá kèm 8 lần loại khoá cũ, <code>peakInFlight=29 &lt; 42</code>); cả <code>circuit-spice-v2</code> lẫn <code>stm32-uart-v1</code> (qua cầu nối <code>N-1</code>) đều chấm chính xác trong khi <code>tamper-crash-grader</code> bị cách ly gọn với <code>callerMaxScoreIntact=10</code>; máy chủ SMTP gặp sự cố vẫn giữ nguyên điểm và <code>republishIncomplete()</code> gửi bù đúng 2 email chống trùng (<code>pass1Recovered=2</code>, <code>pass2Recovered=0</code>); và toàn bộ 6 test tự động hoàn tất trong ~147 ms (số đo một lần chạy trên máy soạn).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node --no-warnings chay/swarch-3-5-lab/01-audit-monolith-gate.ts starter</code> và đọc từng lỗi ĐỎ từ Cổng G1 tới G6.</li>
    <li>Chép <code>chay/swarch-3-5-lab/starter/</code> sang <code>chay/swarch-3-5-lab/my-fix/</code> rồi tự chữa các Cổng G1 đến G6 (gồm cả việc viết <code>ADR-0023</code>) mà không làm yếu <code>01-audit-monolith-gate.ts</code>.</li>
    <li>Kiểm chứng đủ 6 cổng (G1–G6) bằng Node.js và kiểm tĩnh G1–G5 bằng Java 21 qua lệnh <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code> và <code>java chay/swarch-3-5-lab/03-JavaChapter3MonolithGate.java my-fix</code> — tuyệt đối không sửa cờ <code>isSinkholePassThrough</code> trong controller để lách Cổng 1 (hãy tách truy vấn đọc sang <code>SubmissionReadQuery</code>; bộ kiểm đã bọc <code>SubmissionService</code> bằng Proxy để tự đếm).</li>
    <li>Áp dụng Mốc dự án 3 vào chính kho Git đồ án của bạn: đặt tiền tố bảng cho từng module miền + đóng chặt tầng ghi + viết ADR phong cách nguyên khối Chương 3 + gắn fitness test ranh giới chạy dưới 1 giây, rồi gắn tag <code>milestone-3</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-audit-monolith-gate.ts my-fix</code> in ra <code>Summary: 6/6 gates passed</code>, <code>LAB_TARGET=my-fix node --no-warnings --test chay/swarch-3-5-lab/02-lab3-verify.test.ts</code> in <code>pass 6 / fail 0</code>, <code>03-JavaChapter3MonolithGate.java my-fix</code> báo <code>violations=0</code> (Java kiểm G1–G5 tĩnh; G6 chạy bằng Node.js), và kho đồ án của bạn có tag <code>milestone-3</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hybrid Monolithic Architecture (Kiến trúc nguyên khối lai)</span><span class="v">Một backend triển khai đơn khối nhưng kết hợp ranh giới Modular Monolith ở vỏ ngoài cùng Layered, Microkernel và Pipeline ở đúng khớp mà từng phong cách phát huy mạnh nhất.</span></div>
  <div class="kv"><span class="k">Architecture Sinkhole (Hố sụt kiến trúc)</span><span class="v">Phản mẫu khi đa số request đi xuyên qua nhiều tầng mà chẳng xử lý logic nào (vd 4/5 = 80% chuyền tay), được xử lý bằng lối truy vấn đọc mở cho các route GET gọn.</span></div>
  <div class="kv"><span class="k">Module DAG &amp; Table Prefix Ownership (Đồ thị module không vòng lặp &amp; quyền sở hữu tiền tố bảng)</span><span class="v">Quy tắc phụ thuộc giữa các module không tạo chu trình và mỗi module chỉ chạy SQL trên đúng tiền tố bảng của riêng mình (<code>crs_</code>, <code>sub_</code>, <code>grd_</code>, <code>ntf_</code>).</span></div>
  <div class="kv"><span class="k">Durable In-Process Event Publication / Transactional Outbox (Công bố sự kiện bền bỉ / Hộp thư đi gắn giao dịch)</span><span class="v">Mẫu Transactional Outbox: lưu dòng công bố sự kiện (<code>sys_event_publications</code>) ngay trong giao dịch CSDL cục bộ của bên phát trước khi gửi sau commit để bên nghe lỗi có thể gửi bù chống trùng bằng <code>republishIncomplete()</code>.</span></div>
  <div class="kv"><span class="k">Microkernel Compatibility Shim N-1 (Cầu nối tương thích plug-in N-1)</span><span class="v">Lớp chuyển đổi đặt trong lõi để dịch hợp đồng plug-in bản chính liền trước (<code>v1</code>) sang bản hiện hành (<code>v2</code>) trong khi từ chối các bản quá cũ (<code>v0</code>).</span></div>
  <div class="kv"><span class="k">Bounded Stateful Filter &amp; Backpressure (Bộ lọc trạng thái có trần &amp; áp lực ngược)</span><span class="v">Chặng đường ống đặt trần số khoá giữ trong RAM (<code>maxKeys</code>) đồng thời dùng cơ chế điều tiết <code>highWaterMark</code> để đầu phát nhanh không làm tràn bộ nhớ đầu tiêu thụ chậm.</span></div>
  <div class="kv"><span class="k">Revisit Trigger (Ngưỡng kích hoạt xem xét lại)</span><span class="v">Mốc định lượng ghi sẵn trong ADR (vd &gt; 500 bài nộp/phút hoặc xuất hiện plug-in không tin cậy) cho biết chính xác lúc nào cần mở lại quyết định kiến trúc nguyên khối.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bốn phong cách nguyên khối Chương 3 không loại trừ nhau — trong hệ thống thật như LabFlow AI chúng ghép khít bên trong <strong>một đơn vị triển khai</strong>: Modular Monolith làm vỏ ngoài (3.2), đường ghi đóng + đường đọc mở trong từng module (3.1), Microkernel ở khớp cắm mở rộng (3.3) và Đường ống có DLQ/backpressure ở luồng nạp dữ liệu (3.4).</li>
  <li>Các cổng kiểm tự động (fitness gate) chạy nhanh (mục tiêu dưới 1 giây cho đồ án thật; ~147 ms trong một lần chạy lab, dùng ngưỡng hố sụt 70% chặt hơn mốc 80% của Richards &amp; Ford — số thật luôn phải đo trên codebase của bạn) bắt gọn lỗi nhảy cóc tầng, SQL chéo bảng, chu trình module, plug-in thiếu an toàn và rò RAM trước khi mã chạm tới VPS 6 GB RAM.</li>
  <li>Ghi dòng công bố sự kiện bền bỉ ngay trong giao dịch SQLite/PostgreSQL cục bộ (mẫu <strong>Transactional Outbox</strong>) giúp tháo ghép nối giữa các module mà chưa cần dựng Kafka, bảo toàn điểm số ngay cả khi SMTP báo lỗi <code>503</code>.</li>
  <li><code>deepFreeze</code> và <code>try/catch</code> cách ly trong tiến trình chỉ chặn lỗi lập trình và sửa trộm DTO — tuyệt đối không thay thế hộp cát bảo mật cho mã bên thứ ba ác ý.</li>
  <li>Mốc dự án 3 mang lại cho đồ án của bạn một mã nguồn nguyên khối kỷ luật kèm bản quyết định MADR 4.0 vững vàng trước khi nghĩ tới kiến trúc phân tán.</li>
  <li>Bước tiếp theo: kiểm tra độ nắm chắc Chương 3 qua <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-6-quiz">3.6 — Kiểm tra Chương 3 (8 câu)</a>, rồi bước sang Chương 4 về các phong cách kiến trúc phân tán bắt đầu từ <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">4.1 — Kiến trúc dựa trên dịch vụ</a> (và theo dõi lộ trình tại <a href="/roadmap/software-architect">/roadmap/software-architect</a> cùng <a href="/roadmap/backend">/roadmap/backend</a>).</li>
</ul>

<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith — Dự án chính thức</span><span class="lc-sub">Tài liệu gốc về ranh giới module miền trong Java/Spring Boot, kiểm chứng tự động và sổ công bố sự kiện gắn giao dịch.</span></span>
</a>
<a class="link-card" href="https://www.archunit.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ArchUnit — Kiểm thử kiến trúc tự động cho Java</span><span class="lc-sub">Trang chính thức hướng dẫn khoá tầng đóng, ranh giới package và luật không chu trình ngay bên trong bài test JUnit 5.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith (2019)</span><span class="lc-sub">Bài viết kỹ thuật thật về cách Shopify chia module chặt ngay trong khối nguyên lớn để giữ năng suất phát triển thay vì vội tách microservices.</span></span>
</a>
<a class="link-card" href="https://segment.com/blog/goodbye-microservices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Segment Engineering — Goodbye Microservices (2018)</span><span class="lc-sub">Báo cáo thực tế giải thích vì sao chi phí vận hành đã khiến một đội kỹ thuật nhỏ gom microservices quay lại nguyên khối.</span></span>
</a>
<a class="link-card" href="https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Prime Video Tech — Chuyển luồng giám sát về một khối (2023)</span><span class="lc-sub">Blog kỹ thuật chính thức của đội Prime Video về việc gom một luồng giám sát cụ thể về một tiến trình giúp cắt mạnh chi phí và nút thắt truyền trạng thái.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Đặc tả Semantic Versioning 2.0.0</span><span class="lc-sub">Quy chuẩn chính thức cho đánh số phiên bản MAJOR.MINOR.PATCH làm nền cho cổng kiểm SemVer và cầu nối N-1 ở Cổng 3.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📬</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox (microservices.io)</span><span class="lc-sub">Tài liệu chuẩn giải thích cách ghi dữ liệu nghiệp vụ và bảng outbox trong cùng giao dịch CSDL cục bộ để phát sự kiện tin cậy sau commit.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (node:sqlite, node:stream/promises &amp; node:test)</span><span class="lc-sub">Nguồn tra cứu gốc cho trình điều khiển SQLite tích hợp, đường ống stream có backpressure và bộ chạy test dùng trong bài lab này.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3",
      slug: "swarch-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 3: tầng đóng/mở và phản mẫu hố sụt, package theo tầng vs tính năng, modular monolith và sự kiện trong tiến trình bền bỉ, microkernel có SemVer/cô lập lỗi, đường ống có backpressure/DLQ và giới hạn trạng thái, cùng kiểm toán 6 cổng nguyên khối lai Lab 3.5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Verify your Chapter 3 monolithic architecture judgment under real audit logs</h2>
<p class="lead">Eight scenario-based questions covering every lesson of Chapter 3 in order: closed vs. open layers, layer-skipping security breaches, and the architecture sinkhole (3.1), package-by-layer vs. package-by-feature and Java visibility limits (3.1), modular monolith domain boundaries, data ownership, and cycle breaking (3.2), durable in-process events, SMTP failure isolation, and zero-edit extraction (3.2), microkernel lazy activation, SemVer shims, frozen DTOs, and fault vs. security isolation (3.3), pipes-and-filters independence, DLQ, and stream backpressure (3.4), stateful pipeline caps, watermarks, and architectural fit (3.4), plus the six-gate Hybrid Monolith audit and Milestone 3 trade-offs (3.5).</p>

<div class="callout ok">
  <p><strong>Target score: 7/8 or higher.</strong> Every scenario comes directly from Chapter 3 audit logs, LabFlow AI repositories, and production lessons from <code>cuongthai.com</code>. If you miss any question, jump straight to its source lesson below before advancing to Chapter 4 (Distributed architecture styles and choosing one).</p>
  <p>↪ <strong>Review map (missed a question → revisit its lesson):</strong> Q1–2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Lesson 3.1 (Layered)</a> · Q3–4 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2 (Modular Monolith)</a> · Q5 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Lesson 3.3 (Microkernel)</a> · Q6–7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Lesson 3.4 (Pipeline)</a> · Q8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5 (Hybrid Monolith)</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can distinguish closed layers (Presentation, Business, Persistence) from an open Shared Services layer, explain why skipping Business causes security breaches like revoked student <code>SE180099</code> booking <code>LAB-EE-301</code>, and diagnose an Architecture Sinkhole using Richards &amp; Ford's 80/20 heuristic (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Lesson 3.1</a>).</li>
  <li>I can compare Package by Layer against Package by Feature, explain why Java <code>package-private</code> hides sibling features at compile time while intra-feature layer skips still need automated fitness tests, and spot <code>LAYER_SKIP</code> / <code>REVERSE_DEPENDENCY</code> violations (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Lesson 3.1</a>).</li>
  <li>I can enforce Modular Monolith boundaries — Public API, hidden <code>internal/</code>, exclusive table-prefix ownership (<code>inv_</code>, <code>lnd_</code>, <code>pen_</code>, <code>ntf_</code>), acyclic DAG via Dependency Inversion (DIP) — and explain why <code>javac</code> still compiles <code>public</code> classes inside <code>.internal</code> so Spring Modulith / CI auditors remain essential (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>).</li>
  <li>I can explain why bare <code>EventEmitter.emit()</code> loses events on crash, how a durable <code>sys_event_publications</code> table (Transactional Outbox / Spring Modulith Event Publication Registry) isolates SMTP failures from domain commits, how at-least-once <code>republishIncomplete()</code> paired with an idempotent consumer yields an effectively-once result without duplicate emails, and how clean event contracts enable zero-edit extraction (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Lesson 3.2</a>).</li>
  <li>I can design a Microkernel (Plug-in) core with lazy boot (<code>0/6</code> loaded at startup), least-privilege manifests, SemVer <code>N</code> + <code>N-1</code> compatibility shims (rejecting <code>N-2</code>), deep-frozen DTOs, and auto-quarantine — while distinguishing in-process fault isolation (<code>try/catch</code>, <code>node:vm</code>) and process-level UI/fault isolation (such as VS Code's Extension Host, which keeps the UI from freezing but runs with full user privileges and is NOT a security sandbox) from true security sandboxing like browser site isolation / sandboxed renderers, OS containers/microVMs, or WebAssembly (Wasm) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Lesson 3.3</a>).</li>
  <li>I can compose independent, immutable Pipes-and-Filters with Dead-Letter Queues (DLQ) and <code>node:stream/promises</code> <code>pipeline()</code> backpressure, cap stateful memory with event-time watermarks and late side outputs, recognize when interactive ACID transactions do NOT fit Pipeline, and pass all six Hybrid Monolith gates honestly (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Lesson 3.4</a> · <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing "tidy folders" or "quick workarounds" with real architectural boundaries.</strong> The most tempting wrong choices in Chapter 3 sound pragmatic on the surface: bypassing the Business layer for a "quick hotfix," writing a cross-module SQL <code>JOIN</code> "to save one function call," dumping cyclic code into a <code>shared/</code> catch-all folder, firing plain <code>EventEmitter.emit()</code> inside an active transaction, trusting <code>try/catch</code> or <code>node:vm</code> to sandbox untrusted third-party plug-ins, keeping an unbounded <code>Map</code> inside a stream filter, or splitting a messy monolith into four microservices on a 6 GB VPS before fixing internal boundaries. Check data ownership, failure isolation, memory bounds, and operational cost before answering.</p></div>

<h3>Chapter 3 recap map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">3.1 · Layered</span><span class="lz-t">Isolation &amp; sinkhole</span><span class="lz-d">Closed vs. open layers, layers of isolation, the 80/20 sinkhole heuristic, and Package by Layer vs. Package by Feature (ADR-0019).</span></div>
  <div class="lz-step"><span class="lz-k">3.2 · Modular</span><span class="lz-t">Boundaries &amp; durable events</span><span class="lz-d">Domain modules, exclusive SQL table prefixes, DAG via DIP, Spring Modulith verification, durable in-process event registry, and safe extraction path (ADR-0020).</span></div>
  <div class="lz-step"><span class="lz-k">3.3 · Microkernel</span><span class="lz-t">Core &amp; versioned plug-ins</span><span class="lz-d">Lean core, lazy activation, SemVer <code>N</code> + <code>N-1</code> shims, frozen DTOs, auto-quarantine, and real-world VS Code / Eclipse / browser isolation models (ADR-0021).</span></div>
  <div class="lz-step"><span class="lz-k">3.4 · Pipeline</span><span class="lz-t">Streams &amp; state limits</span><span class="lz-d">Producer/Tester/Transformer/Consumer filters, DLQ, <code>pipeline()</code> backpressure, bounded state caps, watermarks + late side output, and ACID fit limits (ADR-0022).</span></div>
  <div class="lz-step"><span class="lz-k">3.5 · Lab 3</span><span class="lz-t">Hybrid monolith &amp; Milestone 3</span><span class="lz-d">Six-gate hybrid monolith (G1 Layered, G2 Modular DAG/SQL, G3 Microkernel, G4 Pipeline, G5 ADR-0023, G6 E2E durable flow) combining all four styles before moving to <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Chapter 4 (Distributed styles)</a>.</span></div>
</div>

<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith (spring.io)</span><span class="lc-sub">Official documentation for verifying modular monolith boundaries, named interfaces, and the durable Event Publication Registry.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith</span><span class="lc-sub">Real-world engineering case study on modularizing a massive monolith with enforced component boundaries instead of rushing into microservices.</span></span>
</a>
<a class="link-card" href="https://code.visualstudio.com/api" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Visual Studio Code Extension API (code.visualstudio.com)</span><span class="lc-sub">Official reference for microkernel contribution points, lazy activationEvents, SemVer engines.vscode ranges, and the separate Extension Host process for UI/fault isolation.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Architecture Patterns</span><span class="lc-sub">Reference catalog covering Pipes and Filters, competing consumers, circuit breakers, and trade-offs for monolithic and distributed flows.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Kiểm tra tư duy kiến trúc nguyên khối Chương 3 qua các log kiểm toán thật</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn mọi bài học của Chương 3 theo đúng thứ tự: tầng đóng/mở, lỗ hổng nhảy cóc tầng và phản mẫu hố sụt (3.1), package theo tầng vs. package theo tính năng cùng giới hạn đóng gói Java (3.1), ranh giới module miền, quyền sở hữu dữ liệu và phá vòng lặp trong modular monolith (3.2), sự kiện trong tiến trình bền bỉ, cô lập lỗi SMTP và tách dịch vụ không sửa mã (3.2), microkernel nạp lười, cầu nối SemVer, DTO đóng băng và phân biệt cô lập lỗi với hộp cát bảo mật (3.3), đường ống độc lập, DLQ và backpressure (3.4), giới hạn trạng thái, watermark và độ hợp phong cách (3.4), cùng kiểm toán sáu cổng nguyên khối lai và đánh đổi Mốc dự án 3 (3.5).</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Mọi câu hỏi đều rút trực tiếp từ log kiểm toán chạy thật của Chương 3, kho mã LabFlow AI và bài học vận hành của <code>cuongthai.com</code>. Nếu làm sai câu nào, bạn bấm thẳng vào bài tương ứng bên dưới để ôn kỹ trước khi sang Chương 4 (Các phong cách kiến trúc phân tán và cách chọn).</p>
  <p>↪ <strong>Bản đồ ôn lại (sai câu nào → ôn bài nào):</strong> Câu 1–2 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Bài 3.1 (Phân tầng)</a> · Câu 3–4 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2 (Modular Monolith)</a> · Câu 5 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Bài 3.3 (Microkernel)</a> · Câu 6–7 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Bài 3.4 (Đường ống)</a> · Câu 8 → <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5 (Nguyên khối lai)</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi phân biệt rõ tầng đóng (Presentation, Business, Persistence) với tầng mở Shared Services (dịch vụ dùng chung), giải thích được vì sao nhảy cóc tầng Business gây lỗ hổng như sinh viên bị thu hồi <code>SE180099</code> đặt lọt <code>LAB-EE-301</code>, và chẩn đoán Phản mẫu Hố sụt (Architecture Sinkhole) theo quy tắc kinh nghiệm 80/20 của Richards &amp; Ford (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Bài 3.1</a>).</li>
  <li>Tôi so sánh được Package theo tầng (Package by Layer) với Package theo tính năng (Package by Feature), hiểu vì sao <code>package-private</code> của Java chặn được gọi xuyên tính năng lúc biên dịch nhưng nhảy cóc trong cùng tính năng vẫn cần fitness test tự động, và đọc ra các lỗi <code>LAYER_SKIP</code> / <code>REVERSE_DEPENDENCY</code> (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-1-layered">Bài 3.1</a>).</li>
  <li>Tôi giữ được đủ 4 trụ cột Modular Monolith (nguyên khối mô-đun) — Public API (giao diện công khai), ẩn <code>internal/</code>, quyền sở hữu tiền tố bảng riêng (<code>inv_</code>, <code>lnd_</code>, <code>pen_</code>, <code>ntf_</code>), đồ thị không chu trình DAG nhờ Đảo ngược phụ thuộc (DIP) — và hiểu vì sao <code>javac</code> vẫn biên dịch lớp <code>public</code> trong <code>.internal</code> nên vẫn bắt buộc có Spring Modulith / bộ kiểm CI (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>).</li>
  <li>Tôi giải thích được vì sao <code>EventEmitter.emit()</code> trần mất sự kiện khi sập tiến trình, bảng <code>sys_event_publications</code> bền bỉ (Transactional Outbox / Event Publication Registry của Spring Modulith) cô lập lỗi SMTP khỏi commit miền ra sao, <code>republishIncomplete()</code> giao phát ít nhất một lần (at-least-once) cộng bộ nhận idempotent để hiệu ứng chỉ xảy ra một lần thế nào, và vì sao hợp đồng sự kiện sạch giúp tách module không sửa bên gọi (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-2-modular-monolith">Bài 3.2</a>).</li>
  <li>Tôi thiết kế được lõi Microkernel (vi nhân / kiến trúc plug-in) nạp lười (<code>0/6</code> lúc khởi động), manifest quyền tối thiểu, cầu nối tương thích SemVer <code>N</code> + <code>N-1</code> (từ chối <code>N-2</code>), DTO đóng băng sâu và tự cách ly lỗi — đồng thời phân biệt rạch ròi cô lập lỗi cùng tiến trình (<code>try/catch</code>, <code>node:vm</code>) và tách tiến trình để UI không bị treo như Extension Host của VS Code (vẫn chạy với quyền đầy đủ của người dùng, KHÔNG phải sandbox bảo mật) với cách ly bảo mật thật sự như trình duyệt (site isolation, sandbox renderer), container/microVM hay WebAssembly (Wasm) (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-3-microkernel">Bài 3.3</a>).</li>
  <li>Tôi ghép được Đường ống (Pipes and Filters) độc lập, bất biến có Dead-Letter Queue (DLQ — hàng đợi gói lỗi) và backpressure (áp suất ngược) bằng <code>node:stream/promises</code> <code>pipeline()</code>, đặt trần RAM kèm watermark (mốc thời gian sự kiện) và nhánh dữ liệu trễ, nhận diện bài toán giao dịch ACID tương tác không hợp Pipeline, và vượt trọn 6 cổng nguyên khối lai một cách trung thực (<a href="/courses/software-architecture/learn?lessonSlug=swarch-3-4-pipeline">Bài 3.4</a> · <a href="/courses/software-architecture/learn?lessonSlug=swarch-3-5-lab">Lab 3.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm "thư mục nhìn gọn" hoặc "đường tắt tiện tay" với ranh giới kiến trúc thật sự.</strong> Những đáp án sai dễ chọn nhất ở Chương 3 nghe bề ngoài đều rất "thực dụng": nhảy cóc qua tầng Business cho "kịp hotfix", viết câu SQL <code>JOIN</code> xuyên bảng module khác "cho đỡ một lời gọi hàm", gom mã vòng lặp vào thư mục <code>shared/</code> dùng chung cho xong lỗi cycle, bắn <code>EventEmitter.emit()</code> trần trong giao dịch, tin rằng <code>try/catch</code> hay <code>node:vm</code> đủ chặn plug-in bên thứ ba độc hại, giữ <code>Map</code> không giới hạn kích thước trong bộ lọc stream, hoặc vội tách nguyên khối rối thành bốn microservice trên VPS 6 GB trước khi dọn sạch ranh giới nội bộ. Hãy kiểm quyền sở hữu dữ liệu, cô lập lỗi, trần bộ nhớ và chi phí vận hành trước khi chốt đáp án.</p></div>

<h3>Mạch kiến thức Chương 3</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">3.1 · Phân tầng</span><span class="lz-t">Cô lập &amp; hố sụt</span><span class="lz-d">Tầng đóng/mở, tầng cô lập, quy tắc kinh nghiệm hố sụt 80/20 và Package theo tầng vs. Package theo tính năng (ADR-0019).</span></div>
  <div class="lz-step"><span class="lz-k">3.2 · Modular</span><span class="lz-t">Ranh giới &amp; sự kiện bền bỉ</span><span class="lz-d">Module miền, tiền tố bảng SQL độc quyền, DAG qua DIP, kiểm chứng kiểu Spring Modulith, sổ công bố sự kiện và lộ trình tách dịch vụ (ADR-0020).</span></div>
  <div class="lz-step"><span class="lz-k">3.3 · Microkernel</span><span class="lz-t">Lõi &amp; plug-in có phiên bản</span><span class="lz-d">Lõi gọn, kích hoạt lười, cầu nối SemVer <code>N</code> + <code>N-1</code>, DTO đóng băng, tự cách ly và bài học thực tế từ VS Code / Eclipse / trình duyệt (ADR-0021).</span></div>
  <div class="lz-step"><span class="lz-k">3.4 · Đường ống</span><span class="lz-t">Luồng &amp; giới hạn trạng thái</span><span class="lz-d">4 vai bộ lọc Producer/Tester/Transformer/Consumer, DLQ, backpressure <code>pipeline()</code>, trần trạng thái, watermark + nhánh trễ và giới hạn ACID (ADR-0022).</span></div>
  <div class="lz-step"><span class="lz-k">3.5 · Lab 3</span><span class="lz-t">Nguyên khối lai &amp; Mốc 3</span><span class="lz-d">Nguyên khối lai 6 cổng (G1 Phân tầng, G2 Modular DAG/SQL, G3 Microkernel, G4 Đường ống, G5 ADR-0023, G6 Luồng bền bỉ E2E) ghép bốn phong cách trước khi sang <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-1-service-based">Chương 4 (Phong cách phân tán)</a>.</span></div>
</div>

<a class="link-card" href="https://spring.io/projects/spring-modulith" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Spring Modulith chính thức (spring.io)</span><span class="lc-sub">Tài liệu gốc về kiểm chứng ranh giới modular monolith, Named Interface và Event Publication Registry bền bỉ.</span></span>
</a>
<a class="link-card" href="https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Shopify Engineering — Deconstructing the Monolith</span><span class="lc-sub">Bài học kỹ thuật thực tế về việc mô-đun hoá nguyên khối khổng lồ với ranh giới chặt thay vì nhảy vội sang microservices.</span></span>
</a>
<a class="link-card" href="https://code.visualstudio.com/api" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu VS Code Extension API (code.visualstudio.com)</span><span class="lc-sub">Tham chiếu chính thức về kiến trúc microkernel ngoài đời: contribution points, activationEvents lười, engines.vscode SemVer và tiến trình Extension Host tách riêng để chống treo UI.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/patterns/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Azure Architecture Center — Mẫu kiến trúc</span><span class="lc-sub">Danh mục tham chiếu các mẫu Pipes and Filters, competing consumers, circuit breaker cùng đánh đổi giữa nguyên khối và phân tán.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Lesson 3.1, running 01-closed-vs-open-layers-and-sinkhole.ts on LabFlow's HIGH_VOLTAGE lab-booking slice prints two contrasting observations (excerpt):\n=== 2. Sinkhole Warning Demo (CRUD-heavy read traffic) ===\n  4/5 requests are pure pass-through (Presentation -> Business(CLOSED) -> Persistence) -> Sinkhole ratio: 4/5 requests (80%)\n=== 4. Layer-Skipping Security Bug (Presentation -> Persistence Shortcut) ===\n  Hops   : Presentation -> Persistence(node:sqlite (:memory:)) [SKIPPED BUSINESS!]\n  Result : HTTP 201 | DANGER! Revoked student SE180099 booked #2 (LAB-EE-301)!\n  Reason : SECURITY BREACH: bypassed Business revocation check & audit!\nA teammate suggests marking the Business layer OPEN so every controller can call Persistence directly and eliminate the 80% sinkhole overhead. What is the right architectural response?|||Ở Bài 3.1, chạy 01-closed-vs-open-layers-and-sinkhole.ts trên lát cắt đặt phòng điện áp cao HIGH_VOLTAGE của LabFlow in ra hai kết quả đối lập (trích đoạn):\n=== 2. Sinkhole Warning Demo (CRUD-heavy read traffic) ===\n  4/5 yêu cầu chỉ chuyển tiếp rỗng (Presentation -> Business(CLOSED) -> Persistence) -> Sinkhole ratio: 4/5 requests (80%)\n=== 4. Layer-Skipping Security Bug (Presentation -> Persistence Shortcut) ===\n  Hops   : Presentation -> Persistence(node:sqlite (:memory:)) [SKIPPED BUSINESS!]\n  Result : HTTP 201 | DANGER! Revoked student SE180099 booked #2 (LAB-EE-301)!\n  Reason : SECURITY BREACH: bypassed Business revocation check & audit!\nMột đồng đội đề xuất đổi tầng Business sang MỞ (OPEN) để mọi controller gọi thẳng Persistence nhằm triệt tiêu 80% chi phí hố sụt. Phản hồi kiến trúc nào ĐÚNG?",
            "options": [
              "Mark Business OPEN for both reads and writes so controllers query SQLite directly without extra hops, and rely on frontend UI validation to stop revoked student SE180099 from booking LAB-EE-301|||Đổi tầng Business sang MỞ cho cả đọc lẫn ghi để controller truy vấn SQLite trực tiếp bỏ qua bước trung gian, rồi dựa vào kiểm tra trên giao diện frontend để chặn sinh viên SE180099 đặt phòng LAB-EE-301",
              "Keep Business CLOSED for writes (preserving clearance, quota, and Open Audit checks), isolate read-heavy paths via a filtered DTO query, and reassess style via Richards & Ford's 80/20 heuristic|||Giữ tầng Business ĐÓNG cho lệnh ghi (bảo toàn kiểm chứng chỉ, hạn mức và Audit tầng MỞ), tách nhánh đọc riêng có lọc DTO, và cân nhắc lại phong cách theo quy tắc kinh nghiệm 80/20 của Richards & Ford",
              "Keep Business strictly CLOSED for 100% of reads and writes, convert SharedServices from an OPEN layer into a mandatory closed layer for every GET, and return raw SQLite rows to avoid DTO mapping code|||Giữ tầng Business ĐÓNG tuyệt đối cho cả 100% lệnh đọc lẫn ghi, đổi SharedServices từ tầng MỞ sang tầng đóng bắt buộc ở mọi lệnh GET, và trả thẳng nguyên dòng SQLite cho đỡ tốn mã ánh xạ DTO",
              "Ignore the 80% sinkhole ratio because any layered system below 100% pass-through is healthy, and split LabFlow immediately into four microservices so each endpoint avoids layered indirection overhead|||Bỏ qua tỉ lệ hố sụt 80% vì hệ phân tầng miễn dưới 100% chuyển tiếp là ổn, rồi tách ngay LabFlow thành bốn microservice riêng để từng endpoint thoát hẳn chi phí đi qua nhiều tầng trung gian"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 3.1): Closed layers establish Layers of Isolation and guarantee mandatory invariants — skipping Business on writes lets revoked student SE180099 book HIGH_VOLTAGE room LAB-EE-301 with HTTP 201 and bypasses the Open SharedAuditService. An Open layer works ONLY for genuinely optional cross-cutting services (like SharedServices/Audit), never for mandatory business rules. When read-heavy traffic hits ~80% pure pass-through (Richards & Ford's 80/20 diagnostic heuristic), the disciplined response is to keep write paths closed, allow a controlled read-query/DTO projection path (stripping internal columns like internalMaintenanceNote and still enforcing ownership checks to prevent BOLA — Broken Object Level Authorization, i.e., reading or modifying someone else's data just by changing an ID), or evaluate a better-fitting style / CQRS read-write split later (Chapter 9). Option A is the most tempting trap because opening Business looks like a one-line fix for sinkhole latency, yet turns the system into a Big Ball of Mud with direct Business-Rule Bypass vulnerabilities.|||Đáp án B đúng (Bài 3.1): Tầng đóng (Closed Layer) tạo ra Tầng cô lập (Layers of Isolation) và bảo đảm các bất biến bắt buộc — nhảy cóc tầng Business ở đường ghi khiến sinh viên bị thu hồi chứng chỉ SE180099 đặt lọt phòng điện áp cao LAB-EE-301 (HTTP 201) và bỏ qua cả SharedAuditService. Tầng mở (Open Layer) chỉ dùng cho dịch vụ cắt ngang không bắt buộc ở mọi luồng (như SharedServices/Audit), tuyệt đối không dùng để mở toang luật nghiệp vụ. Khi lưu lượng thiên về đọc chạm ~80% chuyển tiếp rỗng (quy tắc kinh nghiệm chẩn đoán 80/20 của Richards & Ford), hướng xử lý đúng là giữ đường ghi đóng chặt, tách đường đọc riêng có lọc DTO (bỏ cột nội bộ như internalMaintenanceNote và vẫn kiểm quyền sở hữu để tránh BOLA — Broken Object Level Authorization, tức lỗi đọc/sửa dữ liệu của người khác chỉ bằng cách đổi ID), hoặc cân nhắc tách riêng mô hình đọc/ghi kiểu CQRS (Chương 9). Phương án A là bẫy dễ dính nhất vì đổi Business sang MỞ nghe nhanh gọn để xử lý hố sụt, nhưng sẽ biến hệ thống thành Big Ball of Mud và mở toang lỗ hổng vượt luật nghiệp vụ."
          },
          {
            "question": "In Lesson 3.1, running 02-package-by-layer-vs-feature-audit.ts and 04-JavaLayerBoundaryChecker.java prints (excerpt):\n=== Layout: samples/by-layer (Package by Layer) -> FAIL (2 violations) ===\n  Public entry surface: 10 file(s) exposed across app | Folders touched per feature: 3 [controllers, repositories, services]\n  - [LAYER_SKIP] controllers/booking.controller.ts imports repositories/certification.repo.ts directly\n  - [REVERSE_DEPENDENCY] repositories/booking.repo.ts imports controllers/booking.controller.ts\n=== Layout: samples/by-feature (Package by Feature) -> PASS ===\n  Public entry surface: 4 file(s) exposed across app | Folders touched per feature: 1 [features/bookings]\n=== Real javac Package-Private Visibility Check (JDK 21) ===\n  Compiled: false — error: com.labflow.certifications.CertificationRepo is not public in com.labflow.certifications; cannot be accessed from outside package\nA Java/Spring teammate claims: \"Once we switch to Package by Feature and make repositories package-private, we no longer need ArchUnit or static boundary tests at all.\" What is accurate?|||Ở Bài 3.1, chạy 02-package-by-layer-vs-feature-audit.ts và 04-JavaLayerBoundaryChecker.java in ra (trích đoạn):\n=== Layout: samples/by-layer (Package by Layer) -> FAIL (2 violations) ===\n  Public entry surface: 10 file(s) exposed across app | Thư mục phải chạm khi sửa 1 tính năng: 3 [controllers, repositories, services]\n  - [LAYER_SKIP] controllers/booking.controller.ts import thẳng repositories/certification.repo.ts\n  - [REVERSE_DEPENDENCY] repositories/booking.repo.ts import ngược controllers/booking.controller.ts\n=== Layout: samples/by-feature (Package by Feature) -> PASS ===\n  Public entry surface: 4 file(s) exposed across app | Thư mục phải chạm khi sửa 1 tính năng: 1 [features/bookings]\n=== Real javac Package-Private Visibility Check (JDK 21) ===\n  Compiled: false — error: com.labflow.certifications.CertificationRepo is not public in com.labflow.certifications; cannot be accessed from outside package\nMột bạn làm Java/Spring khẳng định: \"Chỉ cần chuyển sang Package theo tính năng và đặt repository ở mức package-private là hết sạch nhu cầu dùng ArchUnit hay bài kiểm ranh giới tĩnh.\" Nhận định nào CHÍNH XÁC?",
            "options": [
              "The teammate is right: Java package-private automatically blocks both cross-feature repository leaks and intra-feature Controller -> Repository skips, making ArchUnit tests redundant in Spring Boot|||Bạn đó nói đúng: package-private của Java tự động chặn cả gọi trộm repository xuyên tính năng lẫn nhảy cóc Controller -> Repository trong cùng tính năng, khiến bài kiểm ArchUnit trở nên thừa ở Spring Boot",
              "Package by Layer actually gives tighter encapsulation than Package by Feature because separating controllers/ and repositories/ into distinct packages forces every repository to stay package-private by default|||Package theo tầng thật ra đóng gói chặt hơn Package theo tính năng vì việc tách controllers/ và repositories/ thành các package riêng tự động ép mọi repository phải ở mức package-private mặc định",
              "Adopt Package by Feature only in Java and keep Package by Layer in TypeScript/Node.js, because TypeScript cannot define barrel index.ts boundaries or run automated static import fitness checks in CI|||Chỉ nên dùng Package theo tính năng ở Java còn TypeScript/Node.js cứ giữ Package theo tầng, vì TypeScript không thể định nghĩa ranh giới qua index.ts hay chạy bài kiểm import tĩnh tự động trong CI",
              "Package by Feature shrinks surface (10 -> 4) and lets Java package-private block cross-feature leaks, but intra-feature layer skips still compile — so ArchUnit / CI import checks remain essential|||Package theo tính năng thu hẹp bề mặt (10 -> 4) và giúp package-private của Java chặn rò rỉ xuyên tính năng, nhưng nhảy cóc trong cùng tính năng vẫn biên dịch được — nên vẫn cần ArchUnit / bộ kiểm CI"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 3.1): Package by Feature (Domain Partitioning) gives Screaming Architecture, localizes edits to 1 folder instead of 3, shrinks the exposed entry surface (10 -> 4 files), and in Java allows repositories/internal helpers to be package-private so javac rejects cross-feature leaks (IllegalBookingImport -> CertificationRepo). However, package-private does NOT prevent BookingController from importing BookingRepo inside the SAME package com.labflow.bookings (nor does it stop reverse Persistence -> Presentation imports inside that package), and TypeScript/ESM has no compiler-enforced package-private modifier — so automated fitness tests (ArchUnit in Spring Boot, node:test static import scanners in Node.js) are still mandatory. Option A is the most tempting trap because developers see javac fail on cross-package access and mistakenly assume same-package layer boundaries are also protected.|||Đáp án D đúng (Bài 3.1): Package theo tính năng (Domain Partitioning) tạo kiến trúc biết tự kể nghiệp vụ (Screaming Architecture), gom việc sửa về 1 thư mục thay vì 3, thu hẹp bề mặt công khai (10 -> 4 tệp) và giúp Java đặt repository ở mức package-private để javac chặn gọi trộm xuyên tính năng ngay lúc biên dịch (IllegalBookingImport -> CertificationRepo). Tuy nhiên, package-private KHÔNG ngăn BookingController gọi thẳng BookingRepo nằm trong CÙNG package com.labflow.bookings (và cũng không chặn phụ thuộc ngược trong cùng package), còn TypeScript/ESM thì vốn không có từ khoá package-private ở trình biên dịch — vì vậy bộ kiểm tự động (ArchUnit ở Spring Boot, bộ quét import tĩnh node:test ở Node.js) vẫn bắt buộc. Phương án A là bẫy dễ mắc nhất vì thấy javac báo lỗi xuyên package rồi tưởng ranh giới tầng bên trong cùng package cũng đã an toàn."
          },
          {
            "question": "In Lesson 3.2, auditing bad-monolith/modules with 02-module-boundary-and-sql-auditor.ts and running 04-JavaModuleBoundaryVerifier.java prints (excerpt):\n=== Audit: bad-monolith/modules (Fake Modular Monolith) ===\n  Topological build/extraction order: NONE (cycle present) | Verdict: FAIL (6 violations)\n  - [INTERNAL_IMPORT_LEAK] lending/index.ts: imports inventory/internal/inventory.repo.ts directly (only index.ts or events.ts are public)\n  - [CROSS_MODULE_SQL_ACCESS] lending/index.ts: SQL accesses table 'inv_devices' (prefix 'inv_') and 'pen_fines' (prefix 'pen_')\n  - [MODULE_CYCLE] lending/index.ts: cyclic module dependency detected: lending -> penalties -> lending\n=== Real JDK 21 javac test #2: public class in .internal sub-package ===\n  Compiled: true (lending/LeakyLendingController.java imports com.labflow.inventory.internal.InventoryJdbcRepo)\nWhich fix builds a REAL Modular Monolith with an acyclic dependency graph?|||Ở Bài 3.2, kiểm toán bad-monolith/modules bằng 02-module-boundary-and-sql-auditor.ts và chạy 04-JavaModuleBoundaryVerifier.java in ra (trích đoạn):\n=== Audit: bad-monolith/modules (Fake Modular Monolith) ===\n  Thứ tự build/tách topo: NONE (có chu trình) | Verdict: FAIL (6 vi phạm)\n  - [INTERNAL_IMPORT_LEAK] lending/index.ts: import thẳng inventory/internal/inventory.repo.ts (chỉ index.ts hoặc events.ts là công khai)\n  - [CROSS_MODULE_SQL_ACCESS] lending/index.ts: SQL chạm thẳng bảng 'inv_devices' (tiền tố 'inv_') và 'pen_fines' (tiền tố 'pen_')\n  - [MODULE_CYCLE] lending/index.ts: phát hiện phụ thuộc vòng tròn: lending -> penalties -> lending\n=== Real JDK 21 javac test #2: lớp public trong sub-package .internal ===\n  Compiled: true (lending/LeakyLendingController.java import com.labflow.inventory.internal.InventoryJdbcRepo)\nCách sửa nào tạo ra một Modular Monolith THẬT với đồ thị phụ thuộc không chu trình (DAG)?",
            "options": [
              "Lock exclusive table prefixes, call inventory only via index.ts, invert lending -> penalties with a DIP port (BorrowerStandingPort), and keep Spring Modulith / CI checks because javac compiles public .internal classes|||Khoá tiền tố bảng SQL riêng, chỉ gọi inventory qua index.ts, đảo chiều lending -> penalties bằng cổng DIP (BorrowerStandingPort), và giữ Spring Modulith / bộ kiểm CI vì javac vẫn biên dịch lớp public trong .internal",
              "Move shared SQL queries and models from inventory, lending, and penalties into one src/modules/shared/ folder so every module imports shared/, eliminating the lending <-> penalties cycle without changing SQL queries|||Gom các câu SQL dùng chung và model của inventory, lending, penalties vào một thư mục src/modules/shared/ duy nhất để mọi module đều import shared/, xoá chu trình lending <-> penalties mà khỏi sửa câu truy vấn SQL",
              "Keep the SQL JOIN on inv_devices and pen_fines inside lending since all four modules share one PostgreSQL instance anyway, and rely solely on moving InventoryJdbcRepo into .internal so javac blocks external calls|||Giữ nguyên câu SQL JOIN vào inv_devices và pen_fines trong lending vì cả bốn module vốn dùng chung một máy chủ PostgreSQL, và chỉ cần đẩy InventoryJdbcRepo vào gói .internal là trình biên dịch javac tự chặn gọi từ ngoài",
              "Keep the circular dependency lending <-> penalties since Spring Boot can break bean cycles at runtime with @Lazy, and forbid public index.ts APIs by routing all cross-module reads and writes through SQL triggers|||Giữ nguyên vòng phụ thuộc lending <-> penalties vì Spring Boot gỡ được vòng bean lúc chạy bằng @Lazy, đồng thời cấm mở public index.ts mà đẩy toàn bộ giao tiếp đọc ghi xuyên module đi qua trigger trong cơ sở dữ liệu"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 3.2): A true Modular Monolith enforces four pillars: (1) Public API & event contracts only (never importing internal/ files), (2) Exclusive Data Ownership by table prefix/schema (no cross-module SQL JOIN/UPDATE on inv_devices or pen_fines), (3) an acyclic DAG (Directed Acyclic Graph — dependencies flow one way with no cycles) broken cleanly via DIP (Dependency Inversion Principle — the calling module defines an interface/port instead of depending on concrete code): lending defines BorrowerStandingPort and penalties implements it so dependency points penalties -> lending (yielding topological order inventory -> lending -> penalties -> notifications), and (4) Automated CI verification (Spring Modulith ApplicationModules.of(...).verify() or Node static SQL/import fitness gates) because Java packages are NOT hierarchical — javac compiles public classes inside com.labflow.inventory.internal just fine (Compiled: true). Option B is the most tempting trap (Trap 3 in Lesson 3.2): dumping cross-module models and SQL into shared/ merely hides the Big Ball of Mud inside a giant \"hidden monolith\" folder.|||Đáp án A đúng (Bài 3.2): Một Modular Monolith thật giữ đủ 4 trụ cột: (1) chỉ gọi qua Public API và hợp đồng sự kiện (không chọc vào internal/), (2) Sở hữu dữ liệu độc quyền theo tiền tố bảng/schema (cấm SQL JOIN/UPDATE chéo sang inv_devices hay pen_fines), (3) Đồ thị không chu trình DAG (Directed Acyclic Graph — phụ thuộc một chiều không tạo vòng lặp) nhờ DIP (Dependency Inversion Principle — Đảo ngược phụ thuộc: module gọi tự định nghĩa interface/cổng thay vì phụ thuộc lớp cài đặt cụ thể): lending định nghĩa cổng BorrowerStandingPort và penalties cài đặt để mũi tên chỉ một chiều penalties -> lending (ra thứ tự topo inventory -> lending -> penalties -> notifications), và (4) Kiểm chứng tự động trong CI (Spring Modulith ApplicationModules.of(...).verify() hoặc bộ quét SQL/import tĩnh trên Node) vì package Java không phân cấp quyền truy cập — javac vẫn biên dịch trơn tru lớp public trong .internal (Compiled: true). Phương án B là bẫy dễ dính nhất (Bẫy 3 Bài 3.2): gom hết sang shared/ thực chất chỉ giấu nguyên khối rối vào một thư mục \"nguyên khối ẩn\"."
          },
          {
            "question": "In Lesson 3.2, running 01-modular-monolith-runtime.ts demonstrates Flows B, D, and E on node:sqlite (excerpt):\n[Flow B] Return LN-001 with 4 overdue days while SMTP is DOWN:\n  returnResult=OK deviceStatus=AVAILABLE\n  pub EVT-0002::penalties | lending.loan_returned_overdue | status=COMPLETED | attempts=1 | err=-\n  pub EVT-0003::notifications | penalties.fine_assessed | status=INCOMPLETE | attempts=1 | err=SMTP_TIMEOUT_504\n[Flow D] SMTP recovers -> republishIncomplete() sweep #1 and #2 (idempotency check):\n  sweep#1 delivered=penalties.fine_assessed->notifications failed=0 | sweep#2 delivered=none | total notification rows=2\n[Flow E] Extracting notifications to an external-queue adapter (0 lines changed in lending):\n  checkout SE182045 result=OK loanId=LN-002 | externalQueueCount=1\nWhy did LabFlow stage events in sys_event_publications (like Spring Modulith's Event Publication Registry / @ApplicationModuleListener) instead of calling Node's bare EventEmitter.emit() or calling SMTP directly inside lending's transaction?|||Ở Bài 3.2, chạy 01-modular-monolith-runtime.ts minh hoạ các Luồng B, D và E trên node:sqlite (trích đoạn):\n[Flow B] Trả LN-001 trễ 4 ngày khi máy chủ SMTP đang sập:\n  returnResult=OK deviceStatus=AVAILABLE\n  pub EVT-0002::penalties | lending.loan_returned_overdue | status=COMPLETED | attempts=1 | err=-\n  pub EVT-0003::notifications | penalties.fine_assessed | status=INCOMPLETE | attempts=1 | err=SMTP_TIMEOUT_504\n[Flow D] SMTP sống lại -> republishIncomplete() lượt #1 và #2 (kiểm chống trùng):\n  sweep#1 delivered=penalties.fine_assessed->notifications failed=0 | sweep#2 delivered=none | total notification rows=2\n[Flow E] Tách notifications sang adapter hàng đợi ngoài (sửa 0 dòng trong lending):\n  checkout SE182045 result=OK loanId=LN-002 | externalQueueCount=1\nVì sao LabFlow ghi sự kiện vào bảng sys_event_publications (tương tự Event Publication Registry / @ApplicationModuleListener của Spring Modulith) thay vì bắn EventEmitter.emit() trần của Node hay gọi thẳng SMTP trong giao dịch của lending?",
            "options": [
              "Calling SMTP directly inside lending's DB transaction is safer because an SMTP_TIMEOUT_504 rolls back both the device return and the fine, preventing students from returning gear during an email outage|||Gọi thẳng SMTP trong giao dịch CSDL của lending an toàn hơn vì lỗi SMTP_TIMEOUT_504 sẽ rollback cả việc trả thiết bị lẫn phiếu phạt, ngăn sinh viên trả đồ trong lúc máy chủ email đang gặp sự cố",
              "Bare EventEmitter.emit() already persists undelivered in-memory events to disk automatically across crashes, so sys_event_publications is only added to throttle local throughput and satisfy audit logs|||EventEmitter.emit() trần vốn đã tự lưu sự kiện trên RAM xuống đĩa khi tiến trình sập, nên bảng sys_event_publications chỉ thêm vào để hãm tốc độ cục bộ và phục vụ nhật ký kiểm toán nội bộ",
              "Staging in the same local DB transaction isolates SMTP errors from domain commits, survives crashes for at-least-once + idempotent republishIncomplete() retries, and lets notifications extract with 0 edits in lending|||Ghi sổ trong cùng giao dịch CSDL cục bộ cô lập lỗi SMTP khỏi commit miền, sống sót qua lúc crash để republishIncomplete() gửi bù at-least-once chống trùng, và cho phép tách notifications sửa 0 dòng ở lending",
              "Using sys_event_publications replaces synchronous Public API calls completely, so lending should also check inventory stock and unpaid borrower fines exclusively through asynchronous background events|||Dùng bảng sys_event_publications thay thế hoàn toàn nhu cầu gọi Public API đồng bộ, nên lending cũng cần kiểm tra tồn kho thiết bị và tiền phạt chưa đóng hoàn toàn qua sự kiện chạy nền bất đồng bộ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lesson 3.2): Calling SMTP inside lending's DB transaction holds database locks across slow network timeouts and absurdly blocks a student from returning a physical oscilloscope just because email is down. Meanwhile, bare EventEmitter.emit() lives purely in RAM — if the Node process crashes or SMTP times out, EVT-0003 vanishes forever (Trap 2 in Lesson 3.2). Staging event publications in sys_event_publications inside the same local transaction — the Transactional Outbox pattern (saving an event record in a DB table inside the same local transaction as business writes so a background worker can retry after failures, matching Spring Modulith's Event Publication Registry + @ApplicationModuleListener) — guarantees durability, isolates SMTP_TIMEOUT_504 as INCOMPLETE without rolling back lending/penalties, and provides at-least-once delivery via republishIncomplete() paired with an idempotent consumer (re-processing the same event produces no duplicate effect, so sweep #2 returns none and total notification rows stays at 2), meaning the side effect happens only once. It also decouples producers so notifications extracts to an external queue with 0 edits in lending. Option A is the most tempting trap because developers often equate \"everything in one transaction\" with \"safer,\" forgetting that non-critical side effects like email must not take down core domain writes.|||Đáp án C đúng (Bài 3.2): Gọi SMTP ngay trong giao dịch CSDL của lending vừa giữ khoá CSDL chờ mạng timeout vừa gây nghịch lý không cho sinh viên trả máy hiện sóng chỉ vì máy chủ email đang hỏng. Còn EventEmitter.emit() trần chỉ nằm trên RAM — khi tiến trình sập hoặc SMTP lỗi, sự kiện EVT-0003 biến mất vĩnh viễn (Bẫy 2 Bài 3.2). Ghi sổ công bố vào sys_event_publications trong cùng giao dịch CSDL cục bộ — chính là mẫu Transactional Outbox (lưu bản ghi sự kiện vào bảng CSDL ngay trong cùng giao dịch với dữ liệu nghiệp vụ để tiến trình nền gửi bù an toàn khi sập hoặc lỗi mạng, tương đương Event Publication Registry + @ApplicationModuleListener của Spring Modulith) — vừa bảo đảm bền bỉ, vừa cô lập lỗi SMTP_TIMEOUT_504 ở trạng thái INCOMPLETE không làm rollback lending/penalties, vừa đảm bảo giao phát ít nhất một lần (at-least-once) qua republishIncomplete() cộng bộ nhận idempotent (xử lý lặp cùng một sự kiện không sinh hiệu ứng trùng — nên lượt #2 trả none và total notification rows giữ nguyên = 2) khiến hiệu ứng chỉ xảy ra một lần. Cơ chế này cũng tháo ghép nối để tách notifications ra hàng đợi ngoài mà sửa 0 dòng trong lending. Phương án A là bẫy dễ chọn nhất vì nhiều người nhầm \"nhét tất cả vào một transaction\" là an toàn hơn, quên rằng tác vụ phụ như gửi email không được làm chết nghiệp vụ chính."
          },
          {
            "question": "In Lesson 3.3, running 01-microkernel-runtime.ts and 02-plugin-boundary-auditor.ts on LabFlow's IoT Microkernel Core v2.1.0 prints (excerpt):\n=== FLOW A: Boot Microkernel Core v2.1.0 ===\n  - incompatible-v0 (range=^0.9.0) -> REJECTED (INCOMPATIBLE_CORE_API)\n  - legacy-serial-v1 (range=^1.0.0) -> REGISTERED_LAZY (mode=V1_SHIM, planned removal Core 3.0.0)\n  - rogue-fs-exfil (range=^2.0.0) -> REJECTED (FORBIDDEN_PERMISSION:fs.write)\n  Loaded into memory at boot: 0/6 (lazy activation!)\n=== FLOW D: Frozen DTO Tamper Guard, Fault Isolation & Auto-Quarantine ===\n  Call #1: error=\"Cannot assign to read only property 'tempC'\" | Original core payload intact? tempC = 92\n  Call #2: error=\"DECODER_CRASH\" -> Auto-quarantined \"flaky-tamper-plugin\" after 2 failures\n=== AUDIT bad-plugins -> FAIL (3 violations) ===\n  FORBIDDEN_PERMISSION (net.egress), PLUGIN_TO_PLUGIN_COUPLING, KERNEL_INTERNAL_LEAK\nNow a team wants to execute UNTRUSTED third-party student plug-ins on the VPS. Which architectural assessment is correct?|||Ở Bài 3.3, chạy 01-microkernel-runtime.ts và 02-plugin-boundary-auditor.ts trên lõi Microkernel IoT v2.1.0 của LabFlow in ra (trích đoạn):\n=== FLOW A: Khởi động Core v2.1.0 ===\n  - incompatible-v0 (range=^0.9.0) -> REJECTED (INCOMPATIBLE_CORE_API)\n  - legacy-serial-v1 (range=^1.0.0) -> REGISTERED_LAZY (mode=V1_SHIM, dự kiến gỡ ở Core 3.0.0)\n  - rogue-fs-exfil (range=^2.0.0) -> REJECTED (FORBIDDEN_PERMISSION:fs.write)\n  Đã nạp vào RAM lúc khởi động: 0/6 (kích hoạt lười!)\n=== FLOW D: Khoá DTO đóng băng, cô lập lỗi & tự cách ly ===\n  Lần #1: error=\"Cannot assign to read only property 'tempC'\" | Dữ liệu lõi còn nguyên? tempC = 92\n  Lần #2: error=\"DECODER_CRASH\" -> Tự cách ly \"flaky-tamper-plugin\" sau 2 lỗi liên tiếp\n=== AUDIT bad-plugins -> FAIL (3 vi phạm) ===\n  FORBIDDEN_PERMISSION (net.egress), PLUGIN_TO_PLUGIN_COUPLING, KERNEL_INTERNAL_LEAK\nNay đội muốn cho chạy các plug-in bên thứ ba KHÔNG ĐÁNG TIN từ sinh viên ngay trên VPS. Đánh giá kiến trúc nào ĐÚNG?",
            "options": [
              "Eagerly load all 6 plug-ins at boot so incompatibilities fail early, drop the N-1 V1_SHIM to shrink core code, and execute untrusted student plug-ins inside Node's node:vm with try/catch as a full OS security sandbox|||Nạp háo hức cả 6 plug-in ngay lúc khởi động cho lộ lỗi sớm, bỏ cầu nối N-1 V1_SHIM cho gọn lõi, và chạy plug-in sinh viên không đáng tin trong node:vm kèm try/catch như một hộp cát bảo mật cấp hệ điều hành hoàn chỉnh",
              "Keep lazy boot (0/6), SemVer N + N-1 shims, least-privilege manifests, frozen DTOs, zero plugin coupling, and auto-quarantine — and isolate untrusted code via browser-style sandboxing, OS containers/microVMs, or Wasm (NOT try/catch, node:vm, or plain process splits like VS Code's Extension Host)|||Giữ nạp lười (0/6), cầu nối SemVer N + N-1, manifest quyền tối thiểu, DTO đóng băng, cấm plug-in gọi nhau và tự cách ly — và cách ly mã không đáng tin bằng hộp cát trình duyệt, container/microVM hay Wasm (KHÔNG phải try/catch, node:vm hay chỉ tách tiến trình như Extension Host của VS Code)",
              "Allow plug-ins to import sibling plug-in helpers (PLUGIN_TO_PLUGIN_COUPLING) and read kernel/internal/secret-store.ts directly to prevent boilerplate, relying on SemVer ^2.0.0 and try/catch alone to contain faults and security leaks|||Cho phép plug-in import chéo tệp hỗ trợ của nhau (PLUGIN_TO_PLUGIN_COUPLING) và đọc thẳng kernel/internal/secret-store.ts cho đỡ lặp mã, chỉ dựa vào dải SemVer ^2.0.0 cùng try/catch để chặn cả sập lỗi lẫn rò rỉ bảo mật",
              "Keep DTOs mutable so plug-ins can enrich the core payload in place without structuredClone overhead, and turn off auto-quarantine so crashing plug-ins keep retrying every incoming sensor packet until an operator restarts the VPS|||Giữ DTO ở dạng sửa tại chỗ để plug-in bổ sung trường trực tiếp vào dữ liệu lõi khỏi tốn structuredClone, và tắt tự cách ly để plug-in lỗi tiếp tục thử lại ở mọi gói tin cảm biến cho tới khi vận hành khởi động lại VPS"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Lesson 3.3): A resilient Microkernel combines lazy activation (0/6 at boot to avoid slow startup and boot-time crashes), versioned contracts supporting N + N-1 shims while failing fast on N-2 (^0.9.0), least-privilege capability checks (rejecting fs.write / net.egress), DTO guards using structuredClone + deepFreeze (deep-copying and recursively locking every nested property read-only so plug-ins cannot mutate the core's tempC = 92), strict prohibition of plugin-to-plugin coupling and kernel internal leaks, and circuit-breaker auto-quarantine. Crucially (Trap 3 in Lesson 3.3), in-process try/catch and Node's official docs warn that node:vm is NOT a security boundary against untrusted code. Even VS Code's Extension Host only separates a process so extensions cannot freeze or crash the UI (fault and performance isolation) — extensions still run with full user OS privileges, so it is NOT a security sandbox. True security isolation for untrusted code requires browser-grade sandboxing (site isolation, sandboxed renderer processes), OS containers/microVMs, or WebAssembly (Wasm). Option A is the most tempting trap because developers frequently mistake Node's node:vm module for a safe sandbox for executing untrusted plug-ins.|||Đáp án B đúng (Bài 3.3): Một Microkernel vững vàng kết hợp nạp lười (0/6 lúc boot để tránh khởi động chậm/sập lúc boot), hợp đồng đánh phiên bản hỗ trợ N + N-1 shim và từ chối sớm N-2 (^0.9.0), kiểm quyền tối thiểu theo manifest (chặn fs.write / net.egress), khoá DTO bằng structuredClone + deepFreeze (sao chép sâu và khoá chỉ-đọc toàn bộ thuộc tính lồng nhau để plug-in không sửa được tempC = 92 của lõi), cấm tuyệt đối plug-in gọi chéo nhau hay chọc vào nội bộ lõi, và cầu dao tự cách ly sau lỗi liên tiếp. Đặc biệt quan trọng (Bẫy 3 Bài 3.3): try/catch cùng tiến trình và chính tài liệu Node.js cảnh báo node:vm KHÔNG phải hàng rào bảo mật cho mã không đáng tin. Ngay cả Extension Host của VS Code cũng chỉ tách tiến trình để UI không bị treo (cô lập lỗi và hiệu năng) — extension vẫn chạy với đầy đủ quyền người dùng, KHÔNG phải sandbox bảo mật. Để cách ly bảo mật thật sự cho mã không đáng tin, phải dùng cơ chế như trình duyệt (site isolation, sandbox renderer), container/microVM hoặc WebAssembly (Wasm). Phương án A là bẫy hay dính nhất vì lập trình viên rất dễ nhầm mô-đun node:vm là hộp cát bảo mật an toàn để chạy mã lạ."
          },
          {
            "question": "In Lesson 3.4, running 01-labflow-sensor-pipeline.ts and 02-stateful-limits-and-backpressure.ts (Experiment 3) prints (excerpt):\n=== FLOW A: 4-Stage Sensor Telemetry Pipeline (with DLQ + SQLite) ===\n  Input packets: 7 | Archived clean rows: 4 | DLQ rejected: 3 (PKT-03 MISSING_DEVICE_ID, PKT-04 -999.0C, PKT-06 9999.0C) | Alerts: 3\n=== FLOW B: Zero-Edit Filter Reuse (Lab CSV Export) ===\n  ETL exported 4 rows (DLQ diverted: 3) — reused Validate & Calibrate filters with 0 edits\n=== FLOW C: Node.js stream/promises pipeline() Backpressure ===\n  Total items=40 | highWaterMark=4 | peakInFlight=15 | pauseEvents=37 | processed=40\n=== AUDIT bad-pipeline -> FAIL (3 violations) ===\n  FILTER_TO_FILTER_COUPLING | UNBOUNDED_GLOBAL_STATE | IN_PLACE_INPUT_MUTATION\nWhich design choice preserves Pipes-and-Filters independence, memory safety, and error propagation?|||Ở Bài 3.4, chạy 01-labflow-sensor-pipeline.ts và 02-stateful-limits-and-backpressure.ts (Thí nghiệm 3) in ra (trích đoạn):\n=== FLOW A: Đường ống telemetry cảm biến 4 chặng (có DLQ + SQLite) ===\n  Input packets: 7 | Archived clean rows: 4 | DLQ rejected: 3 (PKT-03 MISSING_DEVICE_ID, PKT-04 -999.0C, PKT-06 9999.0C) | Alerts: 3\n=== FLOW B: Tái sử dụng bộ lọc không sửa dòng nào (xuất CSV ETL) ===\n  ETL exported 4 rows (DLQ diverted: 3) — dùng lại bộ lọc Validate & Calibrate với 0 dòng sửa\n=== FLOW C: Đo Backpressure bằng Node.js stream/promises pipeline() ===\n  Total items=40 | highWaterMark=4 | peakInFlight=15 | pauseEvents=37 | processed=40\n=== AUDIT bad-pipeline -> FAIL (3 vi phạm) ===\n  FILTER_TO_FILTER_COUPLING | UNBOUNDED_GLOBAL_STATE | IN_PLACE_INPUT_MUTATION\nLựa chọn thiết kế nào bảo toàn tính độc lập, an toàn bộ nhớ và lan truyền lỗi của kiến trúc Đường ống (Pipes and Filters)?",
            "options": [
              "Have each filter directly import and call the next concrete filter, mutate incoming packet objects in place to avoid allocations, and throw an uncaught error on PKT-04 (-999.0C) to abort the entire batch immediately|||Cho từng bộ lọc import và gọi thẳng bộ lọc kế tiếp, sửa trực tiếp trên đối tượng gói tin đầu vào cho đỡ cấp phát bộ nhớ, và ném ngoại lệ không bắt khi gặp PKT-04 (-999.0C) để dừng ngay toàn bộ lô dữ liệu",
              "Chain streams via legacy .pipe() without error handlers (assuming .pipe() forwards errors and destroys upstream stages), raise highWaterMark to 10000 so pauseEvents hits 0, and buffer all packets in RAM before CSV export|||Nối các luồng bằng .pipe() cũ không gắn bộ bắt lỗi (tưởng .pipe() tự lan truyền lỗi và huỷ chặng đầu nguồn), nâng highWaterMark lên 10000 để pauseEvents về 0, và gom hết gói tin vào RAM trước khi xuất CSV",
              "Split every single filter stage into its own separate serverless function exchanging files through S3 and Step Functions so each transformation pays extra network and storage round-trips for strict physical separation|||Tách từng chặng bộ lọc thành một hàm serverless riêng trao đổi tệp trung gian qua S3 và Step Functions để mỗi bước biến đổi chịu thêm chi phí mạng cùng lưu trữ đổi lấy sự tách biệt vật lý tuyệt đối",
              "Keep filters decoupled and immutable, divert poison packets (PKT-03/04/06) to a Dead-Letter Queue (DLQ), and wire streams via stream/promises pipeline() with bounded highWaterMark backpressure|||Giữ bộ lọc độc lập và bất biến, rẽ gói tin độc (PKT-03/04/06) sang Hàng đợi gói lỗi (DLQ), và ghép luồng bằng stream/promises pipeline() với áp suất ngược highWaterMark có trần rõ ràng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (Lesson 3.4): Pipes-and-Filters delivers zero-edit reuse (Flow B reusing Validate & Calibrate for CSV ETL) ONLY when filters stay decoupled (no FILTER_TO_FILTER_COUPLING) and treat inputs as immutable (no IN_PLACE_INPUT_MUTATION). Routing poison packets like PKT-03/04/06 to a DLQ (Dead-Letter Queue — a separate holding queue for malformed records so bad packets do not crash the healthy stream) keeps clean telemetry flowing, and composing streams with node:stream/promises pipeline() propagates errors and cleans up all stages while backpressure (flow control that pauses a fast producer once a slow consumer's buffer hits its highWaterMark limit — here highWaterMark=4, pauseEvents=37) caps peakInFlight=15 << 40 so a slow sink cannot OOM (Out of Memory) the 6 GB VPS. Option B is the most tempting trap (Trap 2 in Lesson 3.4): legacy readable.pipe(writable) does NOT automatically forward errors or destroy upstream/downstream streams on failure, leading to silent hangs and memory/FD leaks — and raising highWaterMark to 10000 defeats backpressure.|||Đáp án D đúng (Bài 3.4): Kiến trúc Đường ống chỉ cho khả năng tái sử dụng với 0 dòng sửa (Luồng B dùng lại Validate & Calibrate để xuất CSV ETL) khi bộ lọc độc lập (không FILTER_TO_FILTER_COUPLING) và không sửa trực tiếp gói đầu vào (không IN_PLACE_INPUT_MUTATION). Rẽ gói độc (PKT-03/04/06) sang DLQ (Dead-Letter Queue — hàng đợi tách riêng các gói tin lỗi/độc để luồng dữ liệu sạch tiếp tục chảy) ngăn một gói cảm biến hỏng đánh sập cả luồng, còn nối bằng node:stream/promises pipeline() bảo đảm lan truyền lỗi, dọn sạch mọi chặng và áp suất ngược backpressure (cơ chế tự tạm dừng nguồn phát nhanh khi bộ đệm đích chậm chạm ngưỡng highWaterMark — ở đây highWaterMark=4, pauseEvents=37) giữ peakInFlight=15 << 40 để đích chậm không gây OOM (Out of Memory — tràn RAM) trên VPS 6 GB. Phương án B là bẫy dễ dính nhất (Bẫy 2 Bài 3.4): .pipe() cũ KHÔNG tự chuyển tiếp lỗi hay huỷ các chặng đầu nguồn khi gặp lỗi, gây treo âm thầm và rò bộ nhớ/file descriptor — còn nâng highWaterMark lên 10000 sẽ vô hiệu hoá hoàn toàn backpressure."
          },
          {
            "question": "In Lesson 3.4, running 02-stateful-limits-and-backpressure.ts (Experiments 1 & 2) prints (excerpt):\n=== EXPERIMENT 1: Unbounded Stateful Filter vs Bounded Capacity Cap (2,000 events) ===\n  Unbounded filter: accepted=1600 | retainedKeysInRAM=1600 (grows forever -> OOM risk!)\n  Bounded filter:   accepted=1600 | retainedKeysInRAM=64 (capped <= 64) | evictedOldKeys=1536\n=== EXPERIMENT 2: Out-of-Order Late Events & Watermarked 60s Tumbling Window ===\n  [E-03] eventTime=10:01:10 temp=50C watermark=10:00:40 -> ACCEPTED_INTO_WINDOW\n  [E-04] eventTime=10:00:25 temp=48C watermark=10:00:40 -> ACCEPTED_INTO_WINDOW\n  [E-05] eventTime=10:01:35 temp=52C watermark=10:01:05 -> ACCEPTED_INTO_WINDOW\n  [E-06] eventTime=10:00:12 temp=99C watermark=10:01:05 -> ROUTED_TO_LATE_SIDE_OUTPUT\n  Emitted: [10:00:00, 10:01:00) count=3 avg=44C max=48C | [10:01:00, 10:02:00) count=2 avg=51C max=52C\n(Note: a 60s tumbling window groups events into fixed, non-overlapping 1-minute buckets by event time — when the sensor generated the reading; watermark = the timestamp before which the system assumes all events have arrived, computed here as max eventTime minus 30s; lateSideOutput is a side branch for events arriving after their window closed.)\nMeanwhile, a teammate also proposes rebuilding LabFlow's interactive lab-room booking (which needs ACID rollback and cross-table quota checks) as a Pipeline. What is the right architectural verdict?|||Ở Bài 3.4, chạy 02-stateful-limits-and-backpressure.ts (Thí nghiệm 1 & 2) in ra (trích đoạn):\n=== THÍ NGHIỆM 1: Bộ lọc trạng thái không trần vs có trần dung lượng (2.000 sự kiện) ===\n  Unbounded filter: accepted=1600 | retainedKeysInRAM=1600 (tăng mãi -> nguy cơ OOM!)\n  Bounded filter:   accepted=1600 | retainedKeysInRAM=64 (chặn <= 64) | evictedOldKeys=1536\n=== THÍ NGHIỆM 2: Sự kiện đến trễ lệch thứ tự & Cửa sổ cố định (tumbling) 60s có Watermark ===\n  [E-03] eventTime=10:01:10 temp=50C watermark=10:00:40 -> ACCEPTED_INTO_WINDOW\n  [E-04] eventTime=10:00:25 temp=48C watermark=10:00:40 -> ACCEPTED_INTO_WINDOW\n  [E-05] eventTime=10:01:35 temp=52C watermark=10:01:05 -> ACCEPTED_INTO_WINDOW\n  [E-06] eventTime=10:00:12 temp=99C watermark=10:01:05 -> ROUTED_TO_LATE_SIDE_OUTPUT\n  Kết quả phát: [10:00:00, 10:01:00) count=3 avg=44C max=48C | [10:01:00, 10:02:00) count=2 avg=51C max=52C\n(Ghi chú: cửa sổ cố định 60s [tumbling window] gom dữ liệu theo từng khung 1 phút không chồng lấn dựa trên event time — thời điểm cảm biến phát sinh số đo; watermark = mốc \"tin rằng đã nhận hết sự kiện trước thời điểm này\", ở đây tính bằng max eventTime trừ 30 giây; lateSideOutput là nhánh phụ tách riêng gói đến sau khi cửa sổ đã đóng.)\nCùng lúc, một bạn đề xuất viết lại luôn luồng đặt phòng lab tương tác (cần rollback ACID và kiểm tra hạn mức nhiều bảng) sang phong cách Đường ống. Phán quyết kiến trúc nào ĐÚNG?",
            "options": [
              "Cap stateful RAM (<= 64 keys), tap raw archives early before stateful stages, use event-time watermarks (accept E-04; route E-06 to lateSideOutput), and REJECT Pipeline for interactive ACID booking|||Đặt trần RAM (<= 64 khoá), lưu kho thô sớm trước chặng trạng thái, dùng watermark theo event time (nhận E-04; rẽ E-06 sang lateSideOutput), và TỪ CHỐI dùng Đường ống cho đặt phòng ACID tương tác",
              "Remove the 64-key cap so deduplication remembers every packet forever in a module-level Map, force E-06 (99C) back into the emitted [10:00:00, 10:01:00) window, and move ACID room booking to a Pipeline|||Bỏ trần 64 khoá để khử trùng lặp nhớ vĩnh viễn mọi gói tin trong một Map cấp module, nhồi ngược E-06 (99C) vào cửa sổ [10:00:00, 10:01:00) đã phát, và chuyển luôn đặt phòng ACID sang Đường ống",
              "Switch to processing time (wall clock) so out-of-order packets E-04 and E-06 are simply dropped on arrival, and keep tumbling windows exclusively in Node RAM without archiving raw packets beforehand|||Đổi sang thời gian xử lý (giờ máy chủ) để vứt bỏ luôn các gói lệch thứ tự E-04 và E-06 khi đến, và giữ cửa sổ cố định hoàn toàn trên RAM Node mà không cần nhánh lưu kho thô trước đó",
              "Let every filter execute one SQL SELECT/UPDATE per sensor packet (N+1 queries inside the filter) to avoid RAM state, and convert interactive room booking into a 5-stage unidirectional pipeline with rollback filters|||Cho mỗi bộ lọc chạy riêng một lệnh SQL SELECT/UPDATE cho từng gói cảm biến (truy vấn N+1 trong bộ lọc) để khỏi giữ RAM, rồi biến đặt phòng tương tác thành đường ống một chiều 5 chặng có bộ lọc hoàn tác"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (Lesson 3.4): Stateful filters hit hard limits if left unchecked — an unbounded Map grows linearly (1,600 keys and counting -> OOM on a 6 GB VPS), and in-RAM tumbling windows (fixed non-overlapping 60s buckets) vanish on restart unless an early raw-archive tap persists clean data first (Trap 3 in Lesson 3.4). Here, watermark = max eventTime - 30s marks the point before which the system assumes all earlier events have arrived: when E-03 arrives at eventTime=10:01:10, watermark advances to 10:00:40, so window [10:00:00, 10:01:00) is still open (windowEnd 10:01:00 > watermark 10:00:40) and E-04 (10:00:25) is accepted. Once E-05 arrives at 10:01:35, watermark moves to 10:01:05 (>= 10:01:00), closing and emitting [10:00:00, 10:01:00); therefore E-06 (10:00:12) arrives after close and is cleanly isolated into lateSideOutput (a side branch for late records) without corrupting the already-published avg=44C window. Finally, one-way Pipelines are a POOR architectural fit for interactive, two-way ACID transactions (all-or-nothing DB writes with rollback) and cross-table quotas like lab-room booking — keep those in Modular Monolith / Hexagonal modules. Option B is the most tempting trap because keeping an unbounded Map and trying to \"fix\" past emitted windows sounds more exact, yet guarantees OOM crashes and broken downstream reports.|||Đáp án A đúng (Bài 3.4): Bộ lọc có trạng thái rất dễ gãy nếu buông lỏng — một Map không trần phình tuyến tính (1.600 khoá và tăng mãi -> tràn RAM OOM trên VPS 6 GB), còn cửa sổ cố định (tumbling window — khung 60 giây không chồng lấn) trên RAM mất sạch khi container khởi động lại nếu thiếu nhánh lưu kho thô sớm (Bẫy 3 Bài 3.4). Trong thí nghiệm này, watermark (mốc \"tin rằng đã nhận hết sự kiện trước thời điểm này\", tính bằng max eventTime trừ 30 giây) quyết định khi nào đóng cửa sổ: khi E-03 đến với eventTime=10:01:10 thì watermark=10:00:40, cửa sổ [10:00:00, 10:01:00) vẫn mở (windowEnd 10:01:00 > watermark 10:00:40) nên E-04 (10:00:25) vẫn được nhận. Tới khi E-05 (10:01:35) đẩy watermark lên 10:01:05 (>= 10:01:00), cửa sổ [10:00:00, 10:01:00) đã đóng và phát kết quả — vì vậy E-06 (10:00:12) bị rẽ gọn sang lateSideOutput (nhánh phụ cho gói đến quá trễ) để không phá hỏng kết quả avg=44C đã phát. Cuối cùng, Đường ống một chiều KHÔNG hợp cho giao dịch ACID tương tác hai chiều (ghi CSDL theo kiểu tất cả cùng thành công hoặc rollback toàn bộ) cần kiểm hạn mức nhiều bảng như đặt phòng lab — hãy giữ chúng ở Modular Monolith / Hexagonal. Phương án B là bẫy dễ dính nhất vì giữ Map không trần và sửa lại cửa sổ cũ nghe có vẻ \"chính xác hơn\", nhưng chắc chắn gây tràn RAM OOM và làm lệch báo cáo phía sau."
          },
          {
            "question": "In Lab 3.5, the 6-gate Hybrid Monolith auditor checks G1 (Layered boundaries & sinkhole), G2 (Modular Monolith DAG, SQL prefixes & durable events), G3 (Microkernel contract, lazy boot, N-1 shim & frozen DTO), G4 (Pipeline decoupling, DLQ, backpressure & Lab 3.5's 32-key RAM cap — tighter than Lesson 3.4 demo's 64-key cap), G5 (ADR-0023 decision record), and G6 (End-to-end hybrid flow & durable recovery). Running node chay/swarch-3-5-lab/01-audit-monolith-gate.ts starter fails all 6/6 gates (excerpt):\n- [G1] LAYER_SKIP: SubmissionController imports SubmissionRepository directly | BUSINESS_RULE_BYPASS (late submission accepted) | SINKHOLE_ALERT: 80% (4/5 >= 70%)\n- [G2] INTERNAL_IMPORT_LEAK & CROSS_MODULE_SQL_ACCESS (grading touches crs_experiments, sub_entries) | MODULE_CYCLE (grading <-> submissions) | VOLATILE_EVENT_DISPATCH\n- [G3] EAGER_PLUGIN_BOOT: 5 | FORBIDDEN_PERMISSION_ACCEPTED (rogue-shell-grader) | MISSING_N1_SHIM | KERNEL_CRASHED | DTO_MUTATION_LEAK (maxScore 10 -> 100)\n- [G4] FILTER_TO_FILTER_COUPLING | NO_STREAM_BACKPRESSURE | PIPELINE_CRASHED_ON_POISON\n- [G5/G6] MISSING_ADR_0023 | MISSING_EVENT_DRIVEN_GRADING\nA teammate proposes two shortcuts: (1) splitting grading/submissions/courses/notifications into 4 separate microservices on the 6 GB VPS right now \"to make module cycles impossible,\" or (2) tweaking the audit thresholds and moving cyclic files into shared/ so CI turns green tonight. What is the honest Chapter 3 fix?|||Trong Lab 3.5, bộ kiểm toán 6 cổng Nguyên khối lai kiểm tra G1 (ranh giới Phân tầng & hố sụt), G2 (Modular Monolith: đồ thị DAG, tiền tố SQL & sự kiện bền bỉ), G3 (hợp đồng Microkernel, nạp lười, cầu nối N-1 & DTO đóng băng), G4 (Đường ống độc lập, DLQ, backpressure & trần 32 khoá RAM của Lab 3.5 — chặt hơn trần 64 khoá ở demo Bài 3.4), G5 (tài liệu ADR-0023) và G6 (luồng lai đầu-cuối & phục hồi sự kiện bền bỉ). Chạy node chay/swarch-3-5-lab/01-audit-monolith-gate.ts starter báo đỏ cả 6/6 cổng (trích đoạn):\n- [G1] LAYER_SKIP: SubmissionController import thẳng SubmissionRepository | BUSINESS_RULE_BYPASS (nhận bài nộp trễ) | SINKHOLE_ALERT: 80% (4/5 >= 70%)\n- [G2] INTERNAL_IMPORT_LEAK & CROSS_MODULE_SQL_ACCESS (grading chạm crs_experiments, sub_entries) | MODULE_CYCLE (grading <-> submissions) | VOLATILE_EVENT_DISPATCH\n- [G3] EAGER_PLUGIN_BOOT: 5 | FORBIDDEN_PERMISSION_ACCEPTED (rogue-shell-grader) | MISSING_N1_SHIM | KERNEL_CRASHED | DTO_MUTATION_LEAK (maxScore 10 -> 100)\n- [G4] FILTER_TO_FILTER_COUPLING | NO_STREAM_BACKPRESSURE | PIPELINE_CRASHED_ON_POISON\n- [G5/G6] MISSING_ADR_0023 | MISSING_EVENT_DRIVEN_GRADING\nMột đồng đội đề xuất hai lối tắt: (1) tách ngay grading/submissions/courses/notifications thành 4 microservice riêng trên VPS 6 GB \"cho hết hẳn vòng phụ thuộc\", hoặc (2) nới ngưỡng bộ kiểm và gom tệp bị vòng lặp vào shared/ để tối nay CI báo xanh. Cách sửa trung thực đúng tinh thần Chương 3 là gì?",
            "options": [
              "Split the broken starter into four separate Docker microservices on the 6 GB VPS right away so network hops enforce isolation, because microservices automatically eliminate coupling and lower operational deployment risk|||Tách ngay mã khởi đầu đang rối thành bốn Docker microservice riêng trên VPS 6 GB để lời gọi mạng ép cô lập, vì microservices tự động triệt tiêu ghép nối xuyên module và làm giảm rủi ro vận hành deploy",
              "Keep the Hybrid Monolith, turn CI green by raising the sinkhole ceiling to 95% and moving cyclic files into shared/, switch notifications to plain EventEmitter, and backfill ADR-0023 after Milestone 3 submission|||Giữ nguyên khối lai, làm CI xanh bằng cách nâng ngưỡng hố sụt lên 95% và gom tệp vòng lặp vào shared/, đổi notifications sang EventEmitter trần, rồi nộp xong Mốc dự án 3 mới viết bổ sung ADR-0023",
              "Fix all 6 gates inside ONE Hybrid Monolith: G1 closed writes + read query, G2 table prefixes + DAG + DurableInProcessEventBus, G3 lazy/permissions/N-1 shim/deepFreeze/quarantine, G4 DLQ + pipeline() + Lab's 32-key cap, and G5 ADR-0023|||Sửa trọn 6 cổng trong MỘT Nguyên khối lai: G1 ghi đóng + tách đọc, G2 tiền tố bảng + DAG + DurableInProcessEventBus, G3 nạp lười/quyền/N-1 shim/deepFreeze/tự cách ly, G4 DLQ + pipeline() + trần 32 khoá của lab, và G5 ADR-0023",
              "Require every capstone project — even a small CRUD app with no plug-ins or telemetry streams — to implement all four Chapter 3 styles (Layered, Modular Monolith, Microkernel, Pipeline) so the defense looks comprehensive|||Bắt buộc mọi đề tài đồ án — kể cả ứng dụng CRUD nhỏ không có plug-in hay luồng cảm biến — phải cài đủ cả bốn phong cách Chương 3 (Layered, Modular Monolith, Microkernel, Pipeline) để buổi bảo vệ trông thật đồ sộ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (Lab 3.5 & Milestone 3): Real systems combine monolithic styles inside one deployable unit where each style actually fits — G1 Layered for controller/service write discipline + separate read queries, G2 & G6 Modular Monolith with exclusive table prefixes, an acyclic DAG (one-way dependency graph via DIP — Dependency Inversion Principle), and durable outbox/in-process events (Transactional Outbox: saving event rows in the same DB transaction for safe retries), G3 Microkernel for pluggable grading engines with lazy boot, SemVer N-1 shims, deepFreeze DTOs (recursively locking cloned object properties read-only), and auto-quarantine, G4 Pipeline with DLQ (Dead-Letter Queue for poison packets), stream/promises pipeline() backpressure, and bounded RAM state (32 keys is Lab 3.5's gate ceiling, tighter than the 64-key ceiling used in Lesson 3.4's standalone demo — both enforce a finite cap instead of an unbounded Map), all anchored by G5 ADR-0023 with explicit trade-offs and revisit triggers. Rushing a tangled codebase into 4 microservices on a 6 GB VPS multiplies deployment surface (echoing cuongthai.com's deploy race, OOM exit 137, disk-full, and Alpine/musl incidents, as well as Shopify 2019, Segment 2018, and Prime Video 2023 lessons) without fixing the underlying coupling — creating a distributed monolith. Option A is the most tempting trap because developers believe physical network separation magically fixes messy module boundaries, when in reality a team that cannot keep boundaries clean inside one process will only build a slower, harder-to-debug distributed monolith.|||Đáp án C đúng (Lab 3.5 & Mốc dự án 3): Hệ thống thực tế ghép các phong cách nguyên khối trong cùng một đơn vị triển khai tại đúng nơi mỗi phong cách hợp — G1 Phân tầng giữ kỷ luật tầng đóng cho ghi + tách nhánh đọc; G2 & G6 Modular Monolith khoá tiền tố bảng SQL, đồ thị không chu trình DAG (phá vòng bằng DIP — Đảo ngược phụ thuộc) và sổ sự kiện bền bỉ kiểu Transactional Outbox (ghi sự kiện cùng giao dịch CSDL để gửi bù an toàn); G3 Microkernel cho bộ chấm bài gắn ngoài có nạp lười, cầu nối SemVer N-1, DTO deepFreeze (khoá chỉ-đọc toàn bộ thuộc tính lồng nhau sau khi sao chép) và tự cách ly; G4 Đường ống có DLQ (hàng đợi gói lỗi), áp suất ngược pipeline() và trần bộ nhớ hữu hạn (32 khoá là ngưỡng cổng G4 của Lab 3.5, chặt hơn ngưỡng 64 khoá ở demo Bài 3.4 — cả hai đều nhằm chặn Map phình vô hạn); tất cả neo bằng G5 ADR-0023 nêu rõ đánh đổi cùng ngưỡng xem xét lại. Vội tách mã đang rối thành 4 microservice trên VPS 6 GB chỉ nhân bề mặt lỗi vận hành (gợi nhắc các sự cố đua deploy, OOM exit 137, đầy đĩa và Alpine/musl của cuongthai.com cùng bài học Shopify 2019, Segment 2018, Prime Video 2023) mà không chữa gốc rễ ghép nối — sinh ra nguyên khối phân tán (distributed monolith). Phương án A là bẫy dễ dính nhất vì nhiều người tin ranh giới mạng sẽ tự chữa hộ ranh giới module rối, trong khi đội chưa giữ sạch được ranh giới trong một tiến trình sẽ chỉ tạo ra một distributed monolith chậm hơn và khó gỡ lỗi hơn."
          }
        ]
      },
    },
  ],
};
